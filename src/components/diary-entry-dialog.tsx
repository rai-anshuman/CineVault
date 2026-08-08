"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StarRatingInput } from "@/components/star-rating-input";
import { createDiaryEntry, updateDiaryEntry } from "@/lib/actions/diary";
import { type FormState, IDLE_FORM_STATE } from "@/lib/actions/types";
import { todayInputValue, toDateInputValue } from "@/lib/format";

export type DiaryMovieOption = {
  id: number;
  title: string;
  releaseYear: number | null;
};

export type DiaryEntryDefaults = {
  id: number;
  movieId: number;
  watchedDate: Date;
  rating: number | null;
  notes: string | null;
};

type DiaryEntryDialogProps = {
  movies: DiaryMovieOption[];
  /** Present in edit mode; omit to create a new entry. */
  entry?: DiaryEntryDefaults;
  /** Pre-selects and locks the film, used from a movie's own page. */
  lockedMovieId?: number;
  trigger: React.ReactNode;
};

export function DiaryEntryDialog({
  movies,
  entry,
  lockedMovieId,
  trigger,
}: DiaryEntryDialogProps) {
  const router = useRouter();
  const isEdit = entry !== undefined;

  const [open, setOpen] = useState(false);
  const [movieId, setMovieId] = useState<string>(
    String(entry?.movieId ?? lockedMovieId ?? movies[0]?.id ?? ""),
  );
  const [rating, setRating] = useState<number | null>(entry?.rating ?? null);

  const action = isEdit ? updateDiaryEntry.bind(null, entry.id) : createDiaryEntry;
  const [state, setState] = useState<FormState>(IDLE_FORM_STATE);
  const [isPending, startTransition] = useTransition();

  /**
   * Submitted by hand rather than through `useActionState` so success handling
   * (close, reset, refresh) happens in the transition callback instead of an
   * effect that reacts to state — no cascading renders.
   */
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await action(IDLE_FORM_STATE, formData);
      setState(result);

      if (result.status !== "success") return;

      toast.success(result.message);
      setOpen(false);
      if (!isEdit) setRating(null);
      // The action already revalidated on the server; refresh pulls the new tree.
      router.refresh();
    });
  }

  // Re-open with clean values rather than whatever the last attempt left behind.
  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setMovieId(String(entry?.movieId ?? lockedMovieId ?? movies[0]?.id ?? ""));
      setRating(entry?.rating ?? null);
      setState(IDLE_FORM_STATE);
    }
  }

  const selectedMovie = movies.find((movie) => String(movie.id) === movieId);
  const showPicker = lockedMovieId === undefined;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger as React.ReactElement<Record<string, unknown>>} />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl leading-[1.1] tracking-[0.01em]">
            {isEdit ? "Edit diary entry" : "Log a film"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update when you watched it, how you rated it, and what you thought."
              : "Record when you watched it, how you rated it, and what you thought."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Base UI's Select isn't a native form control, so the chosen id
              travels in a hidden field alongside it. */}
          <input type="hidden" name="movieId" value={movieId} />

          {showPicker ? (
            <div className="space-y-2">
              <Label htmlFor="diary-movie">Movie</Label>
              <Select value={movieId} onValueChange={(value) => setMovieId(String(value))}>
                <SelectTrigger id="diary-movie" className="w-full">
                  <SelectValue placeholder="Choose a movie…">
                    {selectedMovie
                      ? `${selectedMovie.title}${
                          selectedMovie.releaseYear ? ` (${selectedMovie.releaseYear})` : ""
                        }`
                      : "Choose a movie…"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {movies.map((movie) => (
                    <SelectItem key={movie.id} value={String(movie.id)}>
                      {movie.title}
                      {movie.releaseYear ? ` (${movie.releaseYear})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {state.fieldErrors.movieId && <FieldError message={state.fieldErrors.movieId} />}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="diary-date">Watched on</Label>
            <Input
              id="diary-date"
              name="watchedDate"
              type="date"
              required
              max={todayInputValue()}
              defaultValue={
                entry ? toDateInputValue(entry.watchedDate) : todayInputValue()
              }
              aria-invalid={Boolean(state.fieldErrors.watchedDate)}
            />
            {state.fieldErrors.watchedDate && (
              <FieldError message={state.fieldErrors.watchedDate} />
            )}
          </div>

          <div className="space-y-2">
            <span className="text-sm font-medium">My rating</span>
            {/* StarRatingInput renders real radios named `rating`, so the value
                reaches the server action without a hidden mirror. */}
            <StarRatingInput name="rating" value={rating} onValueChange={setRating} />
            {rating !== null && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setRating(null)}>
                Clear rating
              </Button>
            )}
            {state.fieldErrors.rating && <FieldError message={state.fieldErrors.rating} />}
          </div>

          <div className="space-y-2">
            <Label htmlFor="diary-notes">Notes</Label>
            <Textarea
              id="diary-notes"
              name="notes"
              rows={4}
              placeholder="What did you think?"
              defaultValue={entry?.notes ?? ""}
            />
            {state.fieldErrors.notes && <FieldError message={state.fieldErrors.notes} />}
          </div>

          {state.status === "error" && Object.keys(state.fieldErrors).length === 0 && (
            <p className="text-destructive text-sm">{state.message}</p>
          )}

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={isPending || movieId === ""}>
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Add entry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FieldError({ message }: { message: string }) {
  return <p className="text-destructive text-sm">{message}</p>;
}
