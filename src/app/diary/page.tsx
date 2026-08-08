import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Poster } from "@/components/poster";
import { Stars } from "@/components/stars";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { DiaryEntryDialog } from "@/components/diary-entry-dialog";
import { DeleteDiaryEntryButton } from "@/components/delete-diary-entry-button";
import { getDiaryEntries, getMovieOptions } from "@/lib/queries";
import { formatWatchedDate, pluralize } from "@/lib/format";

export const metadata: Metadata = {
  title: "Diary",
};

export const dynamic = "force-dynamic";

export default async function DiaryPage() {
  const [entries, movies] = await Promise.all([getDiaryEntries(), getMovieOptions()]);

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <PageHeader
        title="Diary"
        subtitle={
          entries.length > 0
            ? `${pluralize(entries.length, "entry", "entries")} · newest first`
            : undefined
        }
        actions={
          movies.length > 0 ? (
            <DiaryEntryDialog
              movies={movies}
              trigger={
                <Button>
                  <CalendarPlus />
                  Log a film
                </Button>
              }
            />
          ) : (
            <ButtonLink href="/search">Add a movie first</ButtonLink>
          )
        }
      />

      {entries.length === 0 ? (
        <EmptyState
          icon="📖"
          title="You haven't logged any movies yet."
          description={
            movies.length === 0
              ? "Import a film into your library first, then log when you watched it."
              : "Record when you watched a film, how you rated it, and what you thought."
          }
          action={
            movies.length === 0
              ? { href: "/search", label: "Search for your first movie" }
              : { href: "/movies", label: "Go to library" }
          }
        />
      ) : (
        <ol className="space-y-4">
          {entries.map((entry, index) => (
            <li
              key={entry.id}
              style={{ "--cv-index": Math.min(index, 8) } as React.CSSProperties}
              className="cv-reveal cv-tile bg-card border-border hover:border-[color-mix(in_oklab,var(--brand)_35%,transparent)] flex gap-4 rounded-2xl border p-4 transition-colors sm:gap-5 sm:p-5"
            >
              <Link
                href={`/movies/${entry.movieId}`}
                className="cv-tile-media w-20 shrink-0 overflow-hidden rounded-lg focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none sm:w-24"
              >
                <Poster
                  src={entry.movie.posterPath}
                  title={entry.movie.title}
                  sizes="96px"
                  priority={index < 3}
                />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="text-[var(--faint)] text-xs font-medium tracking-wide uppercase">
                  {formatWatchedDate(entry.watchedDate)}
                </p>

                <h2 className="mt-0.5 text-lg leading-snug font-semibold">
                  <Link href={`/movies/${entry.movieId}`} className="hover:text-[var(--brand)]">
                    {entry.movie.title}
                  </Link>
                  {entry.movie.releaseYear !== null && (
                    <span className="text-muted-foreground ml-2 text-sm font-normal">
                      {entry.movie.releaseYear}
                    </span>
                  )}
                </h2>

                <div className="mt-1.5">
                  <Stars rating={entry.rating} size="sm" />
                </div>

                {entry.notes && (
                  <p className="text-muted-foreground mt-3 text-sm leading-relaxed whitespace-pre-line">
                    {entry.notes}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1 self-start">
                <DiaryEntryDialog
                  movies={movies}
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
                <DeleteDiaryEntryButton entryId={entry.id} title={entry.movie.title} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
