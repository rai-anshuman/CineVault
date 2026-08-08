import "server-only";

/**
 * TMDb integration (PRD §17).
 *
 * `server-only` above is the enforcement mechanism for "the API key must never
 * be exposed in frontend JavaScript" — importing this module from a client
 * component is a build error, not a code-review catch.
 *
 * Every function returns a discriminated result instead of throwing, so callers
 * can render the friendly copy from PRD §23 rather than a stack trace.
 */

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export type TmdbResult<T> = { ok: true; data: T } | { ok: false; error: string };

export type TmdbSearchResult = {
  tmdbId: number;
  title: string;
  releaseYear: number | null;
  tmdbRating: number | null;
  overview: string;
  posterPath: string | null;
};

export type TmdbMovieDetails = {
  tmdbId: number;
  title: string;
  director: string | null;
  releaseYear: number | null;
  genre: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  runtime: number | null;
  overview: string | null;
  tmdbRating: number | null;
};

export const TMDB_ERRORS = {
  missingKey:
    "TMDb API key is missing. Add TMDB_API_KEY to your .env file and restart the dev server.",
  invalidKey: "Your TMDb API key was rejected. Check TMDB_API_KEY in your .env file.",
  unreachable: "We couldn't connect to TMDb right now. Please try again.",
  notFound: "That movie could not be found on TMDb.",
} as const;

export function hasTmdbKey(): boolean {
  const key = process.env.TMDB_API_KEY?.trim();
  return Boolean(key) && key !== "YOUR_API_KEY_HERE";
}

type RequestOptions = {
  /** Seconds to cache the response for. TMDb metadata is effectively static. */
  revalidate: number;
};

const MAX_ATTEMPTS = 5;

/**
 * Fetch with a retry on connection-level failures.
 *
 * Keep-alive sockets to api.themoviedb.org get reset fairly often (Node
 * surfaces it as `TypeError: fetch failed` / `ECONNRESET`), and a reset on a
 * reused socket is a race, not a real outage — the immediate retry opens a
 * fresh connection and succeeds. Only thrown errors are retried; an HTTP error
 * status is a real answer from TMDb and is returned as-is.
 *
 * Returns null once every attempt has failed.
 */
async function fetchWithRetry(
  url: URL,
  revalidate: number,
  endpoint: string,
): Promise<Response | null> {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await fetch(url, {
        headers: { Accept: "application/json" },
        next: { revalidate },
        signal: AbortSignal.timeout(10_000),
      });
    } catch (error) {
      if (attempt === MAX_ATTEMPTS) {
        // The user gets friendly copy; the cause belongs in the server log.
        console.error(
          `[tmdb] ${endpoint} failed after ${MAX_ATTEMPTS} attempts:`,
          (error as { cause?: unknown })?.cause ?? error,
        );
        return null;
      }
      // Back off enough for the pool to drop the dead socket before retrying.
      await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
    }
  }

  return null;
}

async function tmdbRequest<T>(
  endpoint: string,
  params: Record<string, string>,
  { revalidate }: RequestOptions,
): Promise<TmdbResult<T>> {
  const key = process.env.TMDB_API_KEY?.trim();

  if (!key || key === "YOUR_API_KEY_HERE") {
    return { ok: false, error: TMDB_ERRORS.missingKey };
  }

  const url = new URL(TMDB_BASE_URL + endpoint);
  url.searchParams.set("api_key", key);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }

  const response = await fetchWithRetry(url, revalidate, endpoint);
  if (response === null) {
    return { ok: false, error: TMDB_ERRORS.unreachable };
  }

  if (response.status === 401 || response.status === 403) {
    return { ok: false, error: TMDB_ERRORS.invalidKey };
  }
  if (response.status === 404) {
    return { ok: false, error: TMDB_ERRORS.notFound };
  }
  if (!response.ok) {
    return { ok: false, error: TMDB_ERRORS.unreachable };
  }

  try {
    return { ok: true, data: (await response.json()) as T };
  } catch {
    return { ok: false, error: TMDB_ERRORS.unreachable };
  }
}

/** Year from a TMDb `release_date`, which is often an empty string. */
function yearFrom(releaseDate: unknown): number | null {
  if (typeof releaseDate !== "string" || releaseDate.length < 4) return null;
  const year = Number.parseInt(releaseDate.slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
}

type RawSearchResponse = {
  results?: Array<{
    id: number;
    title?: string;
    release_date?: string;
    vote_average?: number;
    overview?: string;
    poster_path?: string | null;
  }>;
};

export async function searchMovies(query: string): Promise<TmdbResult<TmdbSearchResult[]>> {
  const trimmed = query.trim();
  if (!trimmed) return { ok: true, data: [] };

  const result = await tmdbRequest<RawSearchResponse>(
    "/search/movie",
    {
      query: trimmed,
      include_adult: "false",
      language: "en-US",
      page: "1",
    },
    { revalidate: 60 * 60 },
  );

  if (!result.ok) return result;

  const movies = (result.data.results ?? [])
    // A handful of TMDb rows carry no title at all; they'd render as blanks.
    .filter((movie): movie is typeof movie & { title: string } => Boolean(movie.title))
    .map((movie) => ({
      tmdbId: movie.id,
      title: movie.title,
      releaseYear: yearFrom(movie.release_date),
      tmdbRating: movie.vote_average ? Number(movie.vote_average.toFixed(1)) : null,
      overview: movie.overview ?? "",
      posterPath: movie.poster_path ?? null,
    }));

  return { ok: true, data: movies };
}

type RawDetailsResponse = {
  id: number;
  title?: string;
  release_date?: string;
  vote_average?: number;
  overview?: string;
  runtime?: number | null;
  poster_path?: string | null;
  backdrop_path?: string | null;
  genres?: Array<{ name: string }>;
  credits?: { crew?: Array<{ job?: string; name?: string }> };
};

/** Full details plus credits in a single request, so importing costs one call. */
export async function getMovieDetails(tmdbId: number): Promise<TmdbResult<TmdbMovieDetails>> {
  const result = await tmdbRequest<RawDetailsResponse>(
    `/movie/${tmdbId}`,
    { append_to_response: "credits", language: "en-US" },
    { revalidate: 60 * 60 * 24 },
  );

  if (!result.ok) return result;

  const details = result.data;
  const title = details.title;
  if (!title) return { ok: false, error: TMDB_ERRORS.notFound };

  const director = details.credits?.crew?.find((person) => person.job === "Director")?.name ?? null;
  const genres = (details.genres ?? []).map((genre) => genre.name).filter(Boolean);

  return {
    ok: true,
    data: {
      tmdbId: details.id,
      title,
      director,
      releaseYear: yearFrom(details.release_date),
      genre: genres.length > 0 ? genres.join(", ") : null,
      posterPath: details.poster_path ?? null,
      backdropPath: details.backdrop_path ?? null,
      runtime: details.runtime || null,
      overview: details.overview?.trim() || null,
      tmdbRating: details.vote_average ? Number(details.vote_average.toFixed(1)) : null,
    },
  };
}
