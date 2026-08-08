"use server";

import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/actions/types";
import { isUniqueViolation, revalidateLibrary } from "@/lib/actions/internal";

/** PRD §13: a movie can never appear on the watchlist twice. */
export async function addToWatchlist(movieId: number): Promise<ActionResult> {
  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
    select: { id: true },
  });
  if (!movie) {
    return { ok: false, message: "Movie not found." };
  }

  try {
    await prisma.watchlistEntry.create({ data: { movieId } });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, message: "This movie is already in your watchlist." };
    }
    return { ok: false, message: "Could not update your watchlist." };
  }

  revalidateLibrary(movieId);
  return { ok: true, message: "Added to watchlist.", data: undefined };
}

export async function removeFromWatchlist(movieId: number): Promise<ActionResult> {
  const removed = await prisma.watchlistEntry.deleteMany({ where: { movieId } });

  if (removed.count === 0) {
    return { ok: false, message: "That movie wasn't in your watchlist." };
  }

  revalidateLibrary(movieId);
  return { ok: true, message: "Removed from watchlist.", data: undefined };
}
