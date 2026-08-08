import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { MovieForm } from "@/components/movie-form";
import { getMovieById } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Edit movie",
};

export default async function EditMoviePage({ params }: PageProps<"/movies/[id]/edit">) {
  const { id } = await params;
  const movieId = Number.parseInt(id, 10);
  if (!Number.isInteger(movieId) || movieId <= 0) notFound();

  const movie = await getMovieById(movieId);
  if (!movie) notFound();

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <PageHeader
        title="Edit movie"
        subtitle={`Correcting the details for ${movie.title}`}
      />

      <MovieForm
        movie={{
          id: movie.id,
          title: movie.title,
          director: movie.director,
          releaseYear: movie.releaseYear,
          genre: movie.genre,
          runtime: movie.runtime,
          overview: movie.overview,
          posterPath: movie.posterPath,
          backdropPath: movie.backdropPath,
          userRating: movie.userRating,
        }}
      />
    </main>
  );
}
