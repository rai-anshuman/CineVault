"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StarRatingInput } from "@/components/star-rating-input";
import { createManualMovie, updateMovie } from "@/lib/actions/movies";
import { IDLE_FORM_STATE } from "@/lib/actions/types";

export type MovieFormValues = {
  id: number;
  title: string;
  director: string | null;
  releaseYear: number | null;
  genre: string | null;
  runtime: number | null;
  overview: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  userRating: number | null;
};

type MovieFormProps = {
  /** Present in edit mode; omit for manual creation. */
  movie?: MovieFormValues;
};

/**
 * Manual movie entry (PRD §15) and movie editing (PRD §11) share one form —
 * the fields are identical, only the action differs.
 */
export function MovieForm({ movie }: MovieFormProps) {
  const router = useRouter();
  const isEdit = movie !== undefined;

  const action = isEdit ? updateMovie.bind(null, movie.id) : createManualMovie;
  const [state, formAction, isPending] = useActionState(action, IDLE_FORM_STATE);
  const [rating, setRating] = useState<number | null>(movie?.userRating ?? null);

  useEffect(() => {
    if (state.status !== "success" || !state.redirectTo) return;

    toast.success(state.message);
    router.push(state.redirectTo);
  }, [state, router]);

  // Poster/backdrop live in the DB as TMDb paths for imported films; the form
  // only ever deals in absolute URLs, so imported paths surface as empty and
  // are left alone unless the user types a replacement.
  const posterUrl = toEditableUrl(movie?.posterPath);
  const backdropUrl = toEditableUrl(movie?.backdropPath);

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="userRating" value={rating ?? ""} />
      {/* Carries the imported TMDb path through an edit so leaving the URL
          field blank preserves the artwork instead of wiping it. */}
      <input type="hidden" name="posterPathExisting" value={movie?.posterPath ?? ""} />
      <input type="hidden" name="backdropPathExisting" value={movie?.backdropPath ?? ""} />

      <section className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="title">
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            name="title"
            required
            maxLength={255}
            defaultValue={movie?.title ?? ""}
            placeholder="Taxi Driver"
            aria-invalid={Boolean(state.fieldErrors.title)}
            aria-describedby={state.fieldErrors.title ? "title-error" : undefined}
          />
          <FieldError id="title-error" message={state.fieldErrors.title} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="director">Director</Label>
            <Input
              id="director"
              name="director"
              defaultValue={movie?.director ?? ""}
              placeholder="Martin Scorsese"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="releaseYear">Release year</Label>
            <Input
              id="releaseYear"
              name="releaseYear"
              type="number"
              inputMode="numeric"
              min={1888}
              defaultValue={movie?.releaseYear ?? ""}
              placeholder="1976"
              aria-invalid={Boolean(state.fieldErrors.releaseYear)}
              aria-describedby={state.fieldErrors.releaseYear ? "releaseYear-error" : undefined}
            />
            <FieldError id="releaseYear-error" message={state.fieldErrors.releaseYear} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="genre">Genre</Label>
            <Input
              id="genre"
              name="genre"
              defaultValue={movie?.genre ?? ""}
              placeholder="Crime, Drama"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="runtime">Runtime (minutes)</Label>
            <Input
              id="runtime"
              name="runtime"
              type="number"
              inputMode="numeric"
              min={1}
              defaultValue={movie?.runtime ?? ""}
              placeholder="114"
              aria-invalid={Boolean(state.fieldErrors.runtime)}
              aria-describedby={state.fieldErrors.runtime ? "runtime-error" : undefined}
            />
            <FieldError id="runtime-error" message={state.fieldErrors.runtime} />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="overview">Overview</Label>
          <Textarea
            id="overview"
            name="overview"
            rows={5}
            defaultValue={movie?.overview ?? ""}
            placeholder="A lonely taxi driver descends into violence…"
          />
          <FieldError message={state.fieldErrors.overview} />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-xl leading-[1.15] tracking-[0.02em]">Artwork</h2>

        <div className="space-y-2">
          <Label htmlFor="posterUrl">Poster URL</Label>
          <Input
            id="posterUrl"
            name="posterUrl"
            type="url"
            defaultValue={posterUrl}
            placeholder="https://example.com/poster.jpg"
            aria-invalid={Boolean(state.fieldErrors.posterUrl)}
            aria-describedby={state.fieldErrors.posterUrl ? "posterUrl-error" : undefined}
          />
          <FieldError id="posterUrl-error" message={state.fieldErrors.posterUrl} />
          {movie && posterUrl === "" && movie.posterPath && (
            <p className="text-[var(--faint)] text-xs">
              Currently using the poster imported from TMDb. Enter a URL to override it.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="backdropUrl">Backdrop URL</Label>
          <Input
            id="backdropUrl"
            name="backdropUrl"
            type="url"
            defaultValue={backdropUrl}
            placeholder="https://example.com/backdrop.jpg"
            aria-invalid={Boolean(state.fieldErrors.backdropUrl)}
            aria-describedby={state.fieldErrors.backdropUrl ? "backdropUrl-error" : undefined}
          />
          <FieldError id="backdropUrl-error" message={state.fieldErrors.backdropUrl} />
          {movie && backdropUrl === "" && movie.backdropPath && (
            <p className="text-[var(--faint)] text-xs">
              Currently using the backdrop imported from TMDb. Enter a URL to override it.
            </p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl leading-[1.15] tracking-[0.02em]">My rating</h2>
        <StarRatingInput value={rating} onValueChange={setRating} />
        {rating !== null && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setRating(null)}>
            Clear rating
          </Button>
        )}
        <FieldError message={state.fieldErrors.userRating} />
      </section>

      {state.status === "error" && (
        <p className="text-destructive text-sm" role="alert">
          {state.message}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "Saving…" : isEdit ? "Save changes" : "Add to CineVault"}
        </Button>
        <ButtonLink size="lg" variant="outline" href={isEdit ? `/movies/${movie.id}` : "/movies"}>
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}

/** TMDb paths start with `/` and aren't editable as URLs; show them as blank. */
function toEditableUrl(reference: string | null | undefined): string {
  if (!reference) return "";
  return reference.startsWith("http://") || reference.startsWith("https://") ? reference : "";
}

function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-destructive text-sm">
      {message}
    </p>
  );
}
