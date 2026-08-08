import "server-only";

import { prisma } from "@/lib/prisma";

/** The five dashboard figures from PRD §8. */
export async function getLibraryStats() {
  const [totalMovies, moviesWatched, watchlistCount, diaryEntries, ratingAggregate] =
    await Promise.all([
      prisma.movie.count(),
      prisma.movie.count({ where: { watched: true } }),
      prisma.watchlistEntry.count(),
      prisma.diaryEntry.count(),
      prisma.movie.aggregate({
        _avg: { userRating: true },
        where: { userRating: { not: null } },
      }),
    ]);

  const average = ratingAggregate._avg.userRating;

  return {
    totalMovies,
    moviesWatched,
    watchlistCount,
    diaryEntries,
    averageRating: average === null ? null : Math.round(average * 10) / 10,
  };
}

/**
 * "Recently Watched" is driven by the diary rather than `movies.created_at`,
 * because PRD §8 asks each row to show the date watched — which only the diary
 * actually knows.
 */
export async function getRecentlyWatched(take = 6) {
  return prisma.diaryEntry.findMany({
    take,
    orderBy: [{ watchedDate: "desc" }, { createdAt: "desc" }],
    include: { movie: true },
  });
}

export async function getRecentlyAdded(take = 6) {
  return prisma.movie.findMany({
    take,
    orderBy: { createdAt: "desc" },
  });
}

/** Your own highest-rated films, for the home page's "Best of your vault" rail. */
export async function getTopRated(take = 12) {
  return prisma.movie.findMany({
    take,
    where: { userRating: { not: null } },
    orderBy: [{ userRating: "desc" }, { createdAt: "desc" }],
  });
}

/**
 * The film the home page leads with.
 *
 * Preference order is what a streaming service would promote, narrowed to what
 * this app actually knows: something you've queued up and haven't seen, then
 * the best-reviewed thing in the vault, then simply the newest arrival. Each
 * step needs a backdrop to fill the billboard — the last one doesn't, because
 * by then a gradient is the only option left anyway.
 */
export async function getFeaturedMovie() {
  const queued = await prisma.movie.findFirst({
    where: { watchlistEntry: { isNot: null }, backdropPath: { not: null } },
    orderBy: [{ tmdbRating: "desc" }, { createdAt: "desc" }],
  });
  if (queued) return { movie: queued, reason: "watchlist" as const };

  const acclaimed = await prisma.movie.findFirst({
    where: { backdropPath: { not: null } },
    orderBy: [{ tmdbRating: "desc" }, { createdAt: "desc" }],
  });
  if (acclaimed) return { movie: acclaimed, reason: "acclaimed" as const };

  const newest = await prisma.movie.findFirst({ orderBy: { createdAt: "desc" } });
  return newest ? { movie: newest, reason: "newest" as const } : null;
}

export async function getAllMovies() {
  return prisma.movie.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getMovieById(id: number) {
  return prisma.movie.findUnique({
    where: { id },
    include: {
      watchlistEntry: true,
      diaryEntries: { orderBy: [{ watchedDate: "desc" }, { createdAt: "desc" }] },
    },
  });
}

export async function getWatchlist(take?: number) {
  return prisma.watchlistEntry.findMany({
    take,
    orderBy: { addedAt: "desc" },
    include: { movie: true },
  });
}

/** Newest → oldest, the default ordering required by PRD §14. */
export async function getDiaryEntries() {
  return prisma.diaryEntry.findMany({
    orderBy: [{ watchedDate: "desc" }, { createdAt: "desc" }],
    include: { movie: true },
  });
}

/** Titles for the diary page's movie picker. */
export async function getMovieOptions() {
  return prisma.movie.findMany({
    orderBy: { title: "asc" },
    select: { id: true, title: true, releaseYear: true },
  });
}

export type MovieRecord = Awaited<ReturnType<typeof getAllMovies>>[number];
export type DiaryEntryWithMovie = Awaited<ReturnType<typeof getDiaryEntries>>[number];
export type WatchlistEntryWithMovie = Awaited<ReturnType<typeof getWatchlist>>[number];
export type MovieDetail = NonNullable<Awaited<ReturnType<typeof getMovieById>>>;
