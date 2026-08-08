import type { Metadata } from "next";
import { Search } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { MovieCard } from "@/components/movie-card";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PosterGrid, PosterGridItem } from "@/components/poster-grid";
import { WatchlistRemoveButton } from "@/components/watchlist-remove-button";
import { createPosterClaim } from "@/components/view-transition";
import { getWatchlist } from "@/lib/queries";
import { pluralize } from "@/lib/format";

export const metadata: Metadata = {
  title: "Watchlist",
};

export const dynamic = "force-dynamic";

export default async function WatchlistPage() {
  const entries = await getWatchlist();
  const claim = createPosterClaim();

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-12">
      <PageHeader
        title="Watchlist"
        subtitle={
          entries.length > 0 ? `${pluralize(entries.length, "movie")} queued up` : undefined
        }
        actions={
          <ButtonLink href="/search">
            <Search />
            Find something to watch
          </ButtonLink>
        }
      />

      {entries.length === 0 ? (
        <EmptyState
          icon="🍿"
          title="Your watchlist is empty."
          description="Add films you intend to watch from any movie page."
          action={{ href: "/search", label: "Find something to watch" }}
        />
      ) : (
        <PosterGrid>
          {entries.map((entry, index) => (
            <PosterGridItem key={entry.id} index={index}>
              <MovieCard
                movie={entry.movie}
                priority={index < 6}
                morphName={claim(entry.movie.id)}
              >
                <WatchlistRemoveButton movieId={entry.movie.id} title={entry.movie.title} />
              </MovieCard>
            </PosterGridItem>
          ))}
        </PosterGrid>
      )}
    </main>
  );
}
