import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { MovieForm } from "@/components/movie-form";

export const metadata: Metadata = {
  title: "Add a movie",
};

export default function NewMoviePage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <PageHeader
        title="Add a movie"
        subtitle="For films TMDb doesn't have — shorts, home movies, obscure prints."
      />

      <p className="border-border bg-card text-muted-foreground mb-8 rounded-xl border p-4 text-sm">
        Looking for something mainstream? Importing from{" "}
        <Link href="/search" className="text-[var(--brand)] underline">
          TMDb search
        </Link>{" "}
        fills in the poster, backdrop, director, genres and runtime for you.
      </p>

      <MovieForm />
    </main>
  );
}
