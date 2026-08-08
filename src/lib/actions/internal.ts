import "server-only";

import { revalidatePath } from "next/cache";

/**
 * Every page reads from the same three tables, and this is a single-user app
 * with a local database — revalidating the whole set after a mutation costs
 * almost nothing and removes a whole class of stale-UI bugs.
 */
export function revalidateLibrary(movieId?: number): void {
  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath("/watchlist");
  revalidatePath("/diary");
  if (movieId !== undefined) {
    revalidatePath(`/movies/${movieId}`);
  }
}

/** Prisma's unique-constraint failure, without importing runtime internals. */
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === "P2002"
  );
}
