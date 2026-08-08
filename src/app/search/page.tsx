import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, Star } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { Skeleton } from "@/components/ui/skeleton";
import { Poster } from "@/components/poster";
import { SearchForm } from "@/components/search-form";
import { AddToLibraryButton } from "@/components/add-to-library-button";
import { hasTmdbKey, searchMovies } from "@/lib/tmdb";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Search Movies",
};

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const params = await searchParams;
  const raw = params.q;
  const query = (Array.isArray(raw) ? raw[0] : (raw ?? "")).trim();

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-12">
      <section className="mx-auto mb-10 max-w-2xl text-center">
        <h1 className="font-display text-4xl leading-[0.98] tracking-[-0.01em] sm:text-5xl">Find your next movie.</h1>
        <p className="text-muted-foreground mx-auto mt-3 mb-7 max-w-md text-sm">
          Search The Movie Database and add anything straight to your CineVault library.
        </p>
        <SearchForm initialQuery={query} />
      </section>

      {!hasTmdbKey() && <MissingKeyNotice />}

      {query === "" ? (
        <p className="text-[var(--faint)] py-10 text-center text-sm">
          Start typing a title above to search TMDb.
        </p>
      ) : (
        // `key` restarts the boundary on every new query so the skeleton
        // reappears instead of the previous results sitting there stale.
        <Suspense key={query} fallback={<ResultsSkeleton />}>
          <SearchResults query={query} />
        </Suspense>
      )}
    </main>
  );
}

async function SearchResults({ query }: { query: string }) {
  const result = await searchMovies(query);

  if (!result.ok) {
    return (
      <div className="border-destructive/40 bg-destructive/10 mx-auto flex max-w-xl items-start gap-3 rounded-xl border p-5">
        <AlertTriangle className="text-destructive mt-0.5 size-5 shrink-0" />
        <div>
          <p className="font-medium">We couldn&apos;t search TMDb</p>
          <p className="text-muted-foreground mt-1 text-sm">{result.error}</p>
        </div>
      </div>
    );
  }

  if (result.data.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="font-display text-2xl leading-[1.1] tracking-[0.01em]">No movies found.</p>
        <p className="text-muted-foreground mt-2 text-sm">
          Nothing on TMDb matches &ldquo;{query}&rdquo;. Try a different spelling, or add it by hand.
        </p>
        <ButtonLink variant="secondary" className="mt-6" href="/movies/new">
          Add it manually
        </ButtonLink>
      </div>
    );
  }

  // Resolve which results are already in the library so the button can say so
  // up front rather than failing after the click (PRD §9).
  const existing = await prisma.movie.findMany({
    where: { tmdbId: { in: result.data.map((movie) => movie.tmdbId) } },
    select: { id: true, tmdbId: true },
  });
  const idByTmdbId = new Map(existing.map((movie) => [movie.tmdbId, movie.id]));

  return (
    <>
      <p className="text-muted-foreground mb-5 text-sm">
        {result.data.length} result{result.data.length === 1 ? "" : "s"} for &ldquo;{query}&rdquo;
      </p>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {result.data.map((movie, index) => (
          <article
            key={movie.tmdbId}
            style={{ "--cv-index": Math.min(index, 8) } as React.CSSProperties}
            className="cv-reveal cv-tile bg-card border-border hover:border-[color-mix(in_oklab,var(--brand)_35%,transparent)] flex gap-4 rounded-2xl border p-4 transition-colors"
          >
            <div className="cv-tile-media w-24 shrink-0 overflow-hidden rounded-lg sm:w-28">
              <Poster src={movie.posterPath} title={movie.title} sizes="112px" />
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              <h2 className="leading-snug font-semibold">{movie.title}</h2>

              <p className="text-muted-foreground mt-0.5 flex items-center gap-2 text-sm">
                <span>{movie.releaseYear ?? "Year unknown"}</span>
                {movie.tmdbRating !== null && (
                  <span className="flex items-center gap-1">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    <span className="tabular-nums">{movie.tmdbRating.toFixed(1)}</span>
                  </span>
                )}
              </p>

              <p className="text-[var(--faint)] mt-2 line-clamp-3 text-xs leading-relaxed">
                {movie.overview || "No overview available."}
              </p>

              <div className="mt-auto pt-3">
                <AddToLibraryButton
                  tmdbId={movie.tmdbId}
                  title={movie.title}
                  existingMovieId={idByTmdbId.get(movie.tmdbId) ?? null}
                />
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function MissingKeyNotice() {
  return (
    <div className="border-border bg-card mx-auto mb-8 max-w-2xl rounded-xl border p-5 text-sm">
      <p className="mb-1 font-medium">TMDb isn&apos;t connected yet</p>
      <p className="text-muted-foreground">
        Add <code className="bg-secondary rounded px-1.5 py-0.5 text-xs">TMDB_API_KEY</code> to your{" "}
        <code className="bg-secondary rounded px-1.5 py-0.5 text-xs">.env</code> file and restart
        the dev server. You can grab a free key from your{" "}
        <a
          className="text-[var(--brand)] underline"
          href="https://www.themoviedb.org/settings/api"
          target="_blank"
          rel="noreferrer noopener"
        >
          TMDb account settings
        </a>
        . In the meantime you can still{" "}
        <Link className="text-[var(--brand)] underline" href="/movies/new">
          add movies manually
        </Link>
        .
      </p>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="bg-card border-border flex gap-4 rounded-xl border p-4">
          <Skeleton className="h-40 w-24 shrink-0 sm:w-28" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
