import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarPlus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Backdrop, Poster } from "@/components/poster";
import { Stars } from "@/components/stars";
import { ManageActions, WatchActions } from "@/components/movie-actions";
import { RatingPanel } from "@/components/rating-panel";
import { DiaryEntryDialog } from "@/components/diary-entry-dialog";
import { DeleteDiaryEntryButton } from "@/components/delete-diary-entry-button";
import { ViewTransition, posterTransitionName } from "@/components/view-transition";
import { getMovieById } from "@/lib/queries";
import { formatRuntime, formatWatchedDate } from "@/lib/format";

function parseId(raw: string): number | null {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({ params }: PageProps<"/movies/[id]">): Promise<Metadata> {
  const { id } = await params;
  const movieId = parseId(id);
  if (movieId === null) return { title: "Movie" };

  const movie = await getMovieById(movieId);
  return { title: movie?.title ?? "Movie" };
}

export default async function MoviePage({ params }: PageProps<"/movies/[id]">) {
  const { id } = await params;
  const movieId = parseId(id);
  if (movieId === null) notFound();

  const movie = await getMovieById(movieId);
  if (!movie) notFound();

  const runtime = formatRuntime(movie.runtime);
  const movieOption = {
    id: movie.id,
    title: movie.title,
    releaseYear: movie.releaseYear,
  };

  return (
    <>
      {/*
       * Hero: the backdrop runs edge to edge and up under the bar, with the
       * type sitting on a scrim rather than on a panel — so the film is the
       * page and the metadata is on it, not next to it (PRD §11).
       */}
      <section className="cv-under-nav relative isolate flex min-h-[32rem] items-end overflow-hidden sm:min-h-[70svh]">
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_40%_0%,color-mix(in_oklab,var(--brand)_10%,transparent),transparent_60%)]" />
          <div className="cv-hero-media absolute inset-0">
            <Backdrop src={movie.backdropPath} />
          </div>
          <div className="cv-billboard-scrim absolute inset-0" />
        </div>

        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-7 px-5 pt-28 pb-12 sm:flex-row sm:items-end sm:gap-9">
          <div
            style={{ "--cv-index": 0 } as React.CSSProperties}
            className="cv-reveal w-32 shrink-0 sm:w-52"
          >
            {/* The other half of the tile's morph: the same poster, arriving at
                its destination size instead of cutting to it. */}
            <ViewTransition name={posterTransitionName(movie.id)} share="cv-morph" default="none">
              <Poster
                src={movie.posterPath}
                title={movie.title}
                priority
                sizes="(max-width: 640px) 128px, 208px"
                className="shadow-2xl ring-1 ring-white/15"
              />
            </ViewTransition>
          </div>

          <div className="min-w-0 flex-1">
            <h1
              style={{ "--cv-index": 1 } as React.CSSProperties}
              className="cv-reveal font-display text-5xl leading-[0.92] tracking-[-0.015em] sm:text-7xl"
            >
              {movie.title}
            </h1>

            <div
              style={{ "--cv-index": 2 } as React.CSSProperties}
              className="cv-reveal text-muted-foreground mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm"
            >
              {movie.releaseYear !== null && <span>{movie.releaseYear}</span>}
              {movie.director && <Dot />}
              {movie.director && <span>Dir. {movie.director}</span>}
              {runtime && <Dot />}
              {runtime && <span>{runtime}</span>}
              {movie.genre && <Dot />}
              {movie.genre && <span>{movie.genre}</span>}
            </div>

            <div
              style={{ "--cv-index": 3 } as React.CSSProperties}
              className="cv-reveal mt-5 flex flex-wrap items-center gap-x-8 gap-y-3"
            >
              <div>
                <p className="text-[var(--faint)] text-xs font-medium tracking-wide uppercase">
                  TMDb
                </p>
                {movie.tmdbRating === null ? (
                  <p className="text-muted-foreground mt-1 text-sm">Not available</p>
                ) : (
                  <p className="mt-1 flex items-center gap-1.5 text-lg font-semibold">
                    <Star className="size-4 fill-amber-400 text-amber-400" />
                    <span className="tabular-nums">{movie.tmdbRating.toFixed(1)}</span>
                  </p>
                )}
              </div>

              <div>
                <p className="text-[var(--faint)] text-xs font-medium tracking-wide uppercase">
                  My Rating
                </p>
                <div className="mt-1.5">
                  <Stars rating={movie.userRating} emptyLabel="Not rated yet" />
                </div>
              </div>
            </div>

            <div
              style={{ "--cv-index": 4 } as React.CSSProperties}
              className="cv-reveal mt-7 flex flex-wrap gap-3"
            >
              <WatchActions
                movieId={movie.id}
                watched={movie.watched}
                inWatchlist={movie.watchlistEntry !== null}
              />
              <DiaryEntryDialog
                movies={[movieOption]}
                lockedMovieId={movie.id}
                trigger={
                  <Button
                    size="lg"
                    variant="secondary"
                    className="h-12 border border-white/15 bg-white/10 px-6 text-base backdrop-blur-md hover:bg-white/20"
                  >
                    <CalendarPlus />
                    Log a viewing
                  </Button>
                }
              />
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-[1280px] gap-8 px-5 pt-10 pb-16 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Panel title="Overview">
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {movie.overview ?? "No overview available for this movie."}
            </p>
          </Panel>

          <Panel title="Details">
            <dl className="divide-border divide-y text-sm">
              <DetailRow label="Director" value={movie.director} />
              <DetailRow label="Release year" value={movie.releaseYear} />
              <DetailRow label="Genre" value={movie.genre} />
              <DetailRow label="Runtime" value={runtime} />
              <DetailRow
                label="TMDb rating"
                value={movie.tmdbRating === null ? null : `★ ${movie.tmdbRating.toFixed(1)}`}
              />
              <DetailRow label="Watched" value={movie.watched ? "Yes" : "Not yet"} />
            </dl>
          </Panel>

          {/* The hero already carries "Log a viewing", so this panel doesn't
              repeat it — one dialog per action, one action per page. */}
          <Panel title="Diary">
            {movie.diaryEntries.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                You haven&apos;t logged a viewing of this film yet.
              </p>
            ) : (
              <ul className="divide-border divide-y">
                {movie.diaryEntries.map((entry) => (
                  <li key={entry.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{formatWatchedDate(entry.watchedDate)}</p>
                      <div className="mt-1">
                        <Stars rating={entry.rating} size="sm" />
                      </div>
                      {entry.notes && (
                        <p className="text-muted-foreground mt-2 text-sm whitespace-pre-line">
                          {entry.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <DiaryEntryDialog
                        movies={[movieOption]}
                        lockedMovieId={movie.id}
                        entry={{
                          id: entry.id,
                          movieId: entry.movieId,
                          watchedDate: entry.watchedDate,
                          rating: entry.rating,
                          notes: entry.notes,
                        }}
                        trigger={
                          <Button variant="ghost" size="sm">
                            Edit
                          </Button>
                        }
                      />
                      <DeleteDiaryEntryButton entryId={entry.id} title={movie.title} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="My Rating">
            <RatingPanel movieId={movie.id} initialRating={movie.userRating} />
          </Panel>

          <Panel title="Manage">
            <ManageActions movieId={movie.id} title={movie.title} />
          </Panel>
        </aside>
      </main>
    </>
  );
}

function Dot() {
  return (
    <span aria-hidden className="bg-[var(--faint)] size-1 rounded-full" />
  );
}

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-card border-border rounded-2xl border p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl leading-[1.1] tracking-[0.01em]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: string | number | null }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value ?? "Unknown"}</dd>
    </div>
  );
}
