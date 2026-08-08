import { DiaryMovieCard, MovieCard } from "@/components/movie-card";
import { EmptyState } from "@/components/empty-state";
import { HeroBillboard } from "@/components/hero-billboard";
import { Rail, RailItem } from "@/components/rail";
import { createPosterClaim } from "@/components/view-transition";
import {
  getFeaturedMovie,
  getLibraryStats,
  getRecentlyAdded,
  getRecentlyWatched,
  getTopRated,
  getWatchlist,
} from "@/lib/queries";
import { formatShortDate, pluralize } from "@/lib/format";

// Read straight from SQLite on every request. Prerendering these pages would
// freeze the dashboard at build-time data until something mutated it.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // One round of parallel queries rather than six sequential waterfalls.
  const [featured, stats, recentlyWatched, recentlyAdded, watchlist, topRated] = await Promise.all([
    getFeaturedMovie(),
    getLibraryStats(),
    getRecentlyWatched(12),
    getRecentlyAdded(12),
    getWatchlist(12),
    getTopRated(12),
  ]);

  // A film can appear in several rails at once; only the first one to ask gets
  // the poster morph, because view transition names must be unique per page.
  const claim = createPosterClaim();

  return (
    <>
      <HeroBillboard featured={featured} />

      {/* The five figures required by PRD §8, all computed from the database. */}
      <section aria-label="Library statistics" className="mx-auto max-w-[1280px] px-5 pb-14">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[var(--border)] sm:grid-cols-3 lg:grid-cols-5">
          <Stat label="Total Movies" value={stats.totalMovies} index={0} />
          <Stat label="Movies Watched" value={stats.moviesWatched} index={1} />
          <Stat label="Watchlist" value={stats.watchlistCount} index={2} />
          <Stat label="Diary Entries" value={stats.diaryEntries} index={3} />
          <Stat
            label="Average Rating"
            value={stats.averageRating === null ? "—" : stats.averageRating.toFixed(1)}
            index={4}
          />
        </dl>
      </section>

      <main className="mx-auto max-w-[1280px] space-y-14 pb-20">
        {recentlyWatched.length === 0 ? (
          <div className="px-5">
            <SectionHeading title="Recently Watched" />
            <EmptyState
              icon="🎞️"
              title="You haven't logged any movies yet."
              description="Mark a film as watched and log the date to start building your diary."
              action={{ href: "/movies", label: "Log your first movie" }}
            />
          </div>
        ) : (
          <Rail
            title="Recently Watched"
            subtitle={pluralize(stats.diaryEntries, "entry", "entries")}
            href="/diary"
            linkLabel="View diary"
          >
            {recentlyWatched.map((entry, index) => (
              <RailItem key={entry.id} index={index}>
                <DiaryMovieCard
                  movie={entry.movie}
                  watchedLabel={formatShortDate(entry.watchedDate)}
                  rating={entry.rating}
                  morphName={claim(entry.movie.id)}
                />
              </RailItem>
            ))}
          </Rail>
        )}

        {recentlyAdded.length === 0 ? (
          <div className="px-5">
            <SectionHeading title="Recently Added" />
            <EmptyState
              icon="📼"
              title="Your CineVault is empty."
              description="Search The Movie Database and import your first film."
              action={{ href: "/search", label: "Search for your first movie" }}
            />
          </div>
        ) : (
          <Rail
            title="Recently Added"
            subtitle={pluralize(stats.totalMovies, "movie")}
            href="/movies"
            linkLabel="View library"
          >
            {recentlyAdded.map((movie, index) => (
              <RailItem key={movie.id} index={index}>
                <MovieCard movie={movie} priority={index < 4} morphName={claim(movie.id)} />
              </RailItem>
            ))}
          </Rail>
        )}

        {watchlist.length > 0 && (
          <Rail
            title="Waiting In Your Watchlist"
            subtitle={pluralize(stats.watchlistCount, "movie")}
            href="/watchlist"
            linkLabel="View watchlist"
          >
            {watchlist.map((entry, index) => (
              <RailItem key={entry.id} index={index}>
                <MovieCard movie={entry.movie} morphName={claim(entry.movie.id)} />
              </RailItem>
            ))}
          </Rail>
        )}

        {topRated.length > 0 && (
          <Rail
            title="Your Highest Rated"
            subtitle="Ranked by the stars you gave them"
            href="/movies"
            linkLabel="View library"
          >
            {topRated.map((movie, index) => (
              <RailItem key={movie.id} index={index}>
                <MovieCard movie={movie} morphName={claim(movie.id)} />
              </RailItem>
            ))}
          </Rail>
        )}
      </main>
    </>
  );
}

function Stat({
  label,
  value,
  index,
}: {
  label: string;
  value: number | string;
  index: number;
}) {
  return (
    <div
      style={{ "--cv-index": index } as React.CSSProperties}
      className="cv-reveal bg-card flex flex-col px-5 py-6 text-center"
    >
      <dt className="text-[var(--faint)] order-2 mt-1.5 text-[11px] font-medium tracking-[0.12em] uppercase">
        {label}
      </dt>
      <dd className="font-display text-[var(--brand)] text-4xl leading-none tracking-[-0.01em] tabular-nums">
        {value}
      </dd>
    </div>
  );
}

/** Section title for the empty-state variants, which have no rail to carry one. */
function SectionHeading({ title }: { title: string }) {
  return (
    <h2 className="font-display mb-3 text-2xl leading-[1.05] tracking-[0.01em] sm:text-3xl">
      {title}
    </h2>
  );
}
