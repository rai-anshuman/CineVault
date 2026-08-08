import type { Metadata } from "next";
import { Plus, Search } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { MovieCard } from "@/components/movie-card";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PosterGrid, PosterGridItem } from "@/components/poster-grid";
import { createPosterClaim } from "@/components/view-transition";
import { getAllMovies } from "@/lib/queries";
import { pluralize } from "@/lib/format";

export const metadata: Metadata = {
  title: "My Library",
};

export const dynamic = "force-dynamic";

export default async function MoviesPage() {
  const movies = await getAllMovies();
  const claim = createPosterClaim();

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-12">
      <PageHeader
        title="My Library"
        subtitle={
          movies.length > 0
            ? `${pluralize(movies.length, "movie")} in your collection`
            : undefined
        }
        actions={
          <>
            <ButtonLink variant="secondary" href="/movies/new">
              <Plus />
              Add manually
            </ButtonLink>
            <ButtonLink href="/search">
              <Search />
              Search TMDb
            </ButtonLink>
          </>
        }
      />

      {movies.length === 0 ? (
        <EmptyState
          icon="📼"
          title="Your CineVault is empty."
          description="Import a film from The Movie Database, or add one by hand if TMDb doesn't have it."
          action={{ href: "/search", label: "Search for your first movie" }}
        />
      ) : (
        <PosterGrid>
          {movies.map((movie, index) => (
            <PosterGridItem key={movie.id} index={index}>
              <MovieCard movie={movie} priority={index < 6} morphName={claim(movie.id)} />
            </PosterGridItem>
          ))}
        </PosterGrid>
      )}
    </main>
  );
}
