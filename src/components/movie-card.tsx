import Link from "next/link";
import { Check, Play, Star } from "lucide-react";
import { Poster } from "@/components/poster";
import { Stars } from "@/components/stars";
import { ViewTransition } from "@/components/view-transition";
import { cn } from "@/lib/utils";
import type { MovieRecord } from "@/lib/queries";

type MovieCardProps = {
  movie: MovieRecord;
  /** Extra controls rendered under the metadata (e.g. "Remove from watchlist"). */
  children?: React.ReactNode;
  priority?: boolean;
  /**
   * View transition name for the poster, from the page's `createPosterClaim()`.
   * Null when another tile on the page already claimed this film.
   */
  morphName?: string | null;
  className?: string;
};

/** Library card — the fields are fixed by PRD §10. */
export function MovieCard({
  movie,
  children,
  priority = false,
  morphName = null,
  className,
}: MovieCardProps) {
  return (
    <article className={cn("cv-tile group flex flex-col", className)}>
      <Link
        href={`/movies/${movie.id}`}
        className="cv-tile-media relative block overflow-hidden rounded-xl ring-1 ring-white/10 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
      >
        <PosterArt movie={movie} priority={priority} morphName={morphName} />

        {movie.tmdbRating !== null && (
          <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-xs font-semibold backdrop-blur-sm">
            <Star className="size-3 fill-amber-400 text-amber-400" />
            <span className="tabular-nums">{movie.tmdbRating.toFixed(1)}</span>
          </span>
        )}

        {movie.watched && (
          <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-[var(--brand)] px-2 py-1 text-[11px] font-bold tracking-wide text-[#06130a] uppercase">
            <Check className="size-3" strokeWidth={3} />
            Watched
          </span>
        )}

        <TileOverlay />
      </Link>

      <div className="flex flex-1 flex-col gap-1 pt-3">
        <h3 className="leading-snug font-semibold">
          <Link
            href={`/movies/${movie.id}`}
            className="line-clamp-1 rounded transition-colors hover:text-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
          >
            {movie.title}
          </Link>
        </h3>

        <p className="text-muted-foreground line-clamp-1 text-sm">
          {movie.director ?? "Unknown director"}
          {movie.releaseYear !== null && ` · ${movie.releaseYear}`}
        </p>

        <p className="text-[var(--faint)] line-clamp-1 text-xs">{movie.genre ?? "Unknown genre"}</p>

        <div className="mt-auto pt-2">
          <Stars rating={movie.userRating} size="sm" />
        </div>

        {children}
      </div>
    </article>
  );
}

/** Compact tile used by "Recently Watched", which leads with the date. */
export function DiaryMovieCard({
  movie,
  watchedLabel,
  rating,
  morphName = null,
}: {
  movie: MovieRecord;
  watchedLabel: string;
  rating: number | null;
  morphName?: string | null;
}) {
  return (
    <article className="cv-tile group flex flex-col">
      <Link
        href={`/movies/${movie.id}`}
        className="cv-tile-media relative block overflow-hidden rounded-xl ring-1 ring-white/10 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
      >
        <PosterArt movie={movie} morphName={morphName} />
        <TileOverlay />
      </Link>

      <div className="space-y-1 pt-3">
        <p className="text-[var(--faint)] text-xs font-medium tracking-wide uppercase">
          {watchedLabel}
        </p>
        <h3 className="text-sm leading-snug font-semibold">
          <Link
            href={`/movies/${movie.id}`}
            className="line-clamp-1 rounded transition-colors hover:text-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
          >
            {movie.title}
          </Link>
        </h3>
        {/* Stars already renders an sr-only "x out of 5" for the rated case. */}
        {rating === null ? (
          <p className="text-[var(--faint)] text-xs">Not rated</p>
        ) : (
          <Stars rating={rating} size="sm" showValue={false} />
        )}
      </div>
    </article>
  );
}

/**
 * The poster half of the morph pair. Unnamed posters render bare rather than
 * inside an inert wrapper, so only the tiles that can actually pair up carry
 * the cost of being tracked across a navigation.
 */
function PosterArt({
  movie,
  priority = false,
  morphName,
}: {
  movie: MovieRecord;
  priority?: boolean;
  morphName: string | null;
}) {
  const poster = (
    <Poster
      src={movie.posterPath}
      title={movie.title}
      priority={priority}
      sizes="(max-width: 640px) 45vw, 200px"
    />
  );

  if (morphName === null) return poster;

  return (
    <ViewTransition name={morphName} share="cv-morph" default="none">
      {poster}
    </ViewTransition>
  );
}

/**
 * What a tile reveals once you settle on it: a scrim so the affordance reads
 * over any poster, and the one thing clicking it does.
 */
function TileOverlay() {
  return (
    <span
      aria-hidden
      className="cv-tile-overlay absolute inset-0 flex items-end bg-gradient-to-t from-black/85 via-black/25 to-transparent p-3"
    >
      <span className="flex items-center gap-2 text-sm font-semibold">
        <span className="flex size-7 items-center justify-center rounded-full bg-[var(--brand)] text-[#06130a]">
          <Play className="size-3.5 fill-current" />
        </span>
        View details
      </span>
    </span>
  );
}
