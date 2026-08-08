"use server";

import { prisma } from "@/lib/prisma";
import { getMovieDetails } from "@/lib/tmdb";
import { MAX_NOTES_LENGTH, snapRating } from "@/lib/format";
import { type ActionResult, type FormState, formError } from "@/lib/actions/types";
import { isUniqueViolation, revalidateLibrary } from "@/lib/actions/internal";

const DUPLICATE_MESSAGE = "This movie is already in CineVault.";

/**
 * Import a TMDb film into the library (PRD §9).
 * One TMDb request fetches details and credits together.
 */
export async function importMovieFromTmdb(tmdbId: number): Promise<ActionResult<{ id: number }>> {
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    return { ok: false, message: "Invalid movie selected." };
  }

  const existing = await prisma.movie.findUnique({
    where: { tmdbId },
    select: { id: true },
  });
  if (existing) {
    return { ok: false, message: DUPLICATE_MESSAGE };
  }

  const details = await getMovieDetails(tmdbId);
  if (!details.ok) {
    return { ok: false, message: details.error };
  }

  try {
    const movie = await prisma.movie.create({
      data: { ...details.data, userRating: null, watched: false },
      select: { id: true },
    });

    revalidateLibrary(movie.id);
    return { ok: true, message: `${details.data.title} was added to CineVault.`, data: movie };
  } catch (error) {
    // Two rapid clicks can slip past the findUnique check above.
    if (isUniqueViolation(error)) {
      return { ok: false, message: DUPLICATE_MESSAGE };
    }
    return { ok: false, message: "Could not save this movie. Please try again." };
  }
}

export async function rateMovie(movieId: number, rating: number): Promise<ActionResult> {
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return { ok: false, message: "Invalid movie." };
  }
  if (!Number.isFinite(rating) || rating < 0.5 || rating > 5) {
    return { ok: false, message: "Ratings run from 0.5 to 5 stars." };
  }

  const snapped = snapRating(rating);

  try {
    await prisma.movie.update({
      where: { id: movieId },
      data: { userRating: snapped },
    });
  } catch {
    return { ok: false, message: "Movie not found." };
  }

  revalidateLibrary(movieId);
  return { ok: true, message: `Rated ${snapped.toFixed(1)} stars.`, data: undefined };
}

export async function clearRating(movieId: number): Promise<ActionResult> {
  try {
    await prisma.movie.update({ where: { id: movieId }, data: { userRating: null } });
  } catch {
    return { ok: false, message: "Movie not found." };
  }

  revalidateLibrary(movieId);
  return { ok: true, message: "Rating cleared.", data: undefined };
}

/**
 * Toggle watched state. Marking a watchlisted film as watched also drops it
 * from the watchlist — the optional behaviour sketched in PRD §13.
 */
export async function setWatched(movieId: number, watched: boolean): Promise<ActionResult> {
  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
    select: { id: true },
  });
  if (!movie) {
    return { ok: false, message: "Movie not found." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.movie.update({ where: { id: movieId }, data: { watched } });
    if (watched) {
      await tx.watchlistEntry.deleteMany({ where: { movieId } });
    }
  });

  revalidateLibrary(movieId);
  return {
    ok: true,
    message: watched ? "Marked as watched." : "Marked as not watched.",
    data: undefined,
  };
}

export async function deleteMovie(movieId: number): Promise<ActionResult> {
  try {
    // Watchlist and diary rows cascade via the schema's onDelete: Cascade.
    await prisma.movie.delete({ where: { id: movieId } });
  } catch {
    return { ok: false, message: "Movie not found." };
  }

  revalidateLibrary(movieId);
  return { ok: true, message: "Removed from CineVault.", data: undefined };
}

// ---------------------------------------------------------------------------
// Manual entry + editing (PRD §15, §11)
// ---------------------------------------------------------------------------

const CURRENT_YEAR = new Date().getUTCFullYear();

type ParsedMovieForm = {
  values: {
    title: string;
    director: string | null;
    releaseYear: number | null;
    genre: string | null;
    runtime: number | null;
    overview: string | null;
    posterPath: string | null;
    backdropPath: string | null;
    userRating: number | null;
  };
  fieldErrors: Record<string, string>;
};

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optionalUrl(
  raw: string,
  field: string,
  fieldErrors: Record<string, string>,
): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      fieldErrors[field] = "Must be an http:// or https:// address.";
      return null;
    }
    return url.toString();
  } catch {
    fieldErrors[field] = "That doesn't look like a valid URL.";
    return null;
  }
}

/**
 * Resolve a poster/backdrop field.
 *
 * Imported films store a TMDb *path*, which isn't a valid URL and so can't be
 * shown in the URL input. An empty input therefore means "leave the imported
 * artwork alone", not "delete it" — the hidden `*Existing` field carries the
 * current path through. Clearing a URL the user typed themselves still clears.
 */
function resolveArtwork(
  formData: FormData,
  urlField: string,
  existingField: string,
  fieldErrors: Record<string, string>,
): string | null {
  const typed = text(formData, urlField);
  if (typed) return optionalUrl(typed, urlField, fieldErrors);

  const existing = text(formData, existingField);
  return existing.startsWith("/") ? existing : null;
}

function parseMovieForm(formData: FormData): ParsedMovieForm {
  const fieldErrors: Record<string, string> = {};

  const title = text(formData, "title");
  if (!title) fieldErrors.title = "A title is required.";
  if (title.length > 255) fieldErrors.title = "Title is too long (255 characters max).";

  const director = text(formData, "director") || null;
  const genre = text(formData, "genre") || null;
  const overview = text(formData, "overview") || null;

  if (overview && overview.length > MAX_NOTES_LENGTH) {
    fieldErrors.overview = "Overview is too long.";
  }

  let releaseYear: number | null = null;
  const rawYear = text(formData, "releaseYear");
  if (rawYear) {
    const parsed = Number.parseInt(rawYear, 10);
    // 1888 is Roundhay Garden Scene, the oldest surviving film.
    if (!Number.isInteger(parsed) || parsed < 1888 || parsed > CURRENT_YEAR + 10) {
      fieldErrors.releaseYear = `Enter a year between 1888 and ${CURRENT_YEAR + 10}.`;
    } else {
      releaseYear = parsed;
    }
  }

  let runtime: number | null = null;
  const rawRuntime = text(formData, "runtime");
  if (rawRuntime) {
    const parsed = Number.parseInt(rawRuntime, 10);
    if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 2000) {
      fieldErrors.runtime = "Enter a runtime in minutes.";
    } else {
      runtime = parsed;
    }
  }

  let userRating: number | null = null;
  const rawRating = text(formData, "userRating");
  if (rawRating) {
    const parsed = Number.parseFloat(rawRating);
    if (!Number.isFinite(parsed) || parsed < 0.5 || parsed > 5) {
      fieldErrors.userRating = "Ratings run from 0.5 to 5 stars.";
    } else {
      userRating = snapRating(parsed);
    }
  }

  const posterPath = resolveArtwork(formData, "posterUrl", "posterPathExisting", fieldErrors);
  const backdropPath = resolveArtwork(
    formData,
    "backdropUrl",
    "backdropPathExisting",
    fieldErrors,
  );

  return {
    values: {
      title,
      director,
      releaseYear,
      genre,
      runtime,
      overview,
      posterPath,
      backdropPath,
      userRating,
    },
    fieldErrors,
  };
}

/** Manual movie entry for films TMDb doesn't have (PRD §15). */
export async function createManualMovie(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const { values, fieldErrors } = parseMovieForm(formData);

  if (Object.keys(fieldErrors).length > 0) {
    return formError("Please fix the highlighted fields.", fieldErrors);
  }

  const movie = await prisma.movie.create({
    // tmdbId stays null — that's what makes manual entry possible at all.
    data: { ...values, watched: false },
    select: { id: true },
  });

  revalidateLibrary(movie.id);
  return {
    status: "success",
    message: `${values.title} was added to CineVault.`,
    fieldErrors: {},
    redirectTo: `/movies/${movie.id}`,
  };
}

export async function updateMovie(
  movieId: number,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const { values, fieldErrors } = parseMovieForm(formData);

  if (Object.keys(fieldErrors).length > 0) {
    return formError("Please fix the highlighted fields.", fieldErrors);
  }

  try {
    await prisma.movie.update({ where: { id: movieId }, data: values });
  } catch {
    return formError("That movie no longer exists.");
  }

  revalidateLibrary(movieId);
  return {
    status: "success",
    message: "Movie updated.",
    fieldErrors: {},
    redirectTo: `/movies/${movieId}`,
  };
}
