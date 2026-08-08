import Link from "next/link";
import { Library, Search, Star } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { Backdrop, Poster } from "@/components/poster";
import { formatRuntime } from "@/lib/format";
import type { MovieRecord } from "@/lib/queries";

/** Why this particular film is the one on the billboard. */
const REASON_LABEL = {
  watchlist: "Up next from your watchlist",
  acclaimed: "Best reviewed in your vault",
  newest: "Newest in your vault",
} as const;

type HeroBillboardProps = {
  featured: { movie: MovieRecord; reason: keyof typeof REASON_LABEL } | null;
};

/**
 * The opening billboard.
 *
 * The headline, supporting copy and both CTAs are fixed by PRD §8 — what
 * changes here is that they sit on a frame from a film you actually own rather
 * than on flat colour. An empty vault has no frame to show, so it falls back to
 * the gradient underneath and the same words still land.
 */
export function HeroBillboard({ featured }: HeroBillboardProps) {
  const movie = featured?.movie ?? null;
  const runtime = formatRuntime(movie?.runtime ?? null);

  return (
    <section className="cv-under-nav relative isolate flex min-h-[34rem] items-end overflow-hidden sm:min-h-[80svh]">
      <div aria-hidden className="absolute inset-0 -z-10">
        {/* Sits under the still so a film with no backdrop — or one still
            loading — never shows bare page background behind the type. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_0%,color-mix(in_oklab,var(--brand)_16%,transparent),transparent_62%)]" />
        {movie && (
          <div className="cv-hero-media absolute inset-0">
            <Backdrop src={movie.backdropPath} />
          </div>
        )}
        <div className="cv-billboard-scrim absolute inset-0" />
      </div>

      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-10 px-5 pt-32 pb-14 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div className="max-w-xl">
          <p
            style={{ "--cv-index": 0 } as React.CSSProperties}
            className="cv-reveal text-[var(--brand)] text-xs font-semibold tracking-[0.22em] uppercase"
          >
            Your personal cinema
          </p>

          <h1
            style={{ "--cv-index": 1 } as React.CSSProperties}
            className="cv-reveal font-display mt-4 text-5xl leading-[0.9] tracking-[-0.015em] sm:text-7xl lg:text-8xl"
          >
            Track Every Movie
            <br />
            You Watch.
          </h1>

          <p
            style={{ "--cv-index": 2 } as React.CSSProperties}
            className="cv-reveal text-muted-foreground mt-5 max-w-lg text-base sm:text-lg"
          >
            Build your personal movie diary, rate films, create watchlists, and never forget what
            you&apos;ve seen.
          </p>

          <div
            style={{ "--cv-index": 3 } as React.CSSProperties}
            className="cv-reveal mt-8 flex flex-wrap gap-3"
          >
            <ButtonLink size="lg" className="h-12 px-7 text-base" href="/search">
              <Search />
              Search Movies
            </ButtonLink>
            <ButtonLink
              size="lg"
              variant="secondary"
              className="h-12 border border-white/12 bg-white/10 px-7 text-base backdrop-blur-md hover:bg-white/18"
              href="/movies"
            >
              <Library />
              My Library
            </ButtonLink>
          </div>
        </div>

        {featured && movie && (
          <div
            style={{ "--cv-index": 4 } as React.CSSProperties}
            className="cv-reveal hidden lg:block"
          >
            <Link
              href={`/movies/${movie.id}`}
              className="cv-pressable group flex w-[22rem] items-center gap-4 rounded-2xl border border-white/10 bg-black/45 p-3 backdrop-blur-xl focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              <div className="cv-zoom w-16 shrink-0 overflow-hidden rounded-lg">
                <Poster src={movie.posterPath} title={movie.title} sizes="64px" />
              </div>

              <div className="min-w-0">
                <p className="text-[var(--brand)] text-[11px] font-semibold tracking-[0.14em] uppercase">
                  {REASON_LABEL[featured.reason]}
                </p>
                <p className="mt-1 truncate font-semibold group-hover:text-[var(--brand)]">
                  {movie.title}
                </p>
                <p className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
                  {movie.releaseYear !== null && <span>{movie.releaseYear}</span>}
                  {runtime && <span>{runtime}</span>}
                  {movie.tmdbRating !== null && (
                    <span className="flex items-center gap-1">
                      <Star className="size-3 fill-amber-400 text-amber-400" />
                      <span className="tabular-nums">{movie.tmdbRating.toFixed(1)}</span>
                    </span>
                  )}
                </p>
              </div>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
