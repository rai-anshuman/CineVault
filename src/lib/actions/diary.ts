"use server";

import { prisma } from "@/lib/prisma";
import { MAX_NOTES_LENGTH, parseDateInput, snapRating } from "@/lib/format";
import { type ActionResult, type FormState, formError } from "@/lib/actions/types";
import { revalidateLibrary } from "@/lib/actions/internal";

type ParsedDiaryForm = {
  movieId: number;
  watchedDate: Date;
  rating: number | null;
  notes: string | null;
};

function parseDiaryForm(
  formData: FormData,
): { ok: true; data: ParsedDiaryForm } | { ok: false; state: FormState } {
  const fieldErrors: Record<string, string> = {};

  const movieId = Number.parseInt(String(formData.get("movieId") ?? ""), 10);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    fieldErrors.movieId = "Choose a movie.";
  }

  const watchedDate = parseDateInput(String(formData.get("watchedDate") ?? ""));
  if (!watchedDate) {
    fieldErrors.watchedDate = "Choose a valid date.";
  }

  let rating: number | null = null;
  const rawRating = String(formData.get("rating") ?? "").trim();
  if (rawRating) {
    const parsed = Number.parseFloat(rawRating);
    if (!Number.isFinite(parsed) || parsed < 0.5 || parsed > 5) {
      fieldErrors.rating = "Ratings run from 0.5 to 5 stars.";
    } else {
      rating = snapRating(parsed);
    }
  }

  const rawNotes = String(formData.get("notes") ?? "").trim();
  if (rawNotes.length > MAX_NOTES_LENGTH) {
    fieldErrors.notes = "Notes are too long.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, state: formError("Please fix the highlighted fields.", fieldErrors) };
  }

  return {
    ok: true,
    data: {
      movieId,
      watchedDate: watchedDate as Date,
      rating,
      notes: rawNotes || null,
    },
  };
}

/**
 * Logging a film also marks it watched and, when a rating was given, copies
 * that rating onto the movie so the library card reflects it.
 */
export async function createDiaryEntry(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseDiaryForm(formData);
  if (!parsed.ok) return parsed.state;

  const { movieId, watchedDate, rating, notes } = parsed.data;

  const movie = await prisma.movie.findUnique({ where: { id: movieId }, select: { id: true } });
  if (!movie) {
    return formError("That movie is no longer in your library.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.diaryEntry.create({ data: { movieId, watchedDate, rating, notes } });
    await tx.movie.update({
      where: { id: movieId },
      data: { watched: true, ...(rating !== null ? { userRating: rating } : {}) },
    });
    // Watching it fulfils the watchlist entry (PRD §13).
    await tx.watchlistEntry.deleteMany({ where: { movieId } });
  });

  revalidateLibrary(movieId);
  return { status: "success", message: "Diary entry added.", fieldErrors: {} };
}

export async function updateDiaryEntry(
  entryId: number,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseDiaryForm(formData);
  if (!parsed.ok) return parsed.state;

  const { movieId, watchedDate, rating, notes } = parsed.data;

  const existing = await prisma.diaryEntry.findUnique({
    where: { id: entryId },
    select: { id: true },
  });
  if (!existing) {
    return formError("That diary entry no longer exists.");
  }

  await prisma.diaryEntry.update({
    where: { id: entryId },
    data: { movieId, watchedDate, rating, notes },
  });

  revalidateLibrary(movieId);
  return { status: "success", message: "Diary entry updated.", fieldErrors: {} };
}

export async function deleteDiaryEntry(entryId: number): Promise<ActionResult> {
  try {
    const entry = await prisma.diaryEntry.delete({
      where: { id: entryId },
      select: { movieId: true },
    });
    revalidateLibrary(entry.movieId);
  } catch {
    return { ok: false, message: "That diary entry no longer exists." };
  }

  return { ok: true, message: "Diary entry deleted.", data: undefined };
}
