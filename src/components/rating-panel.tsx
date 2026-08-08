"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StarRatingInput } from "@/components/star-rating-input";
import { clearRating, rateMovie } from "@/lib/actions/movies";

type RatingPanelProps = {
  movieId: number;
  initialRating: number | null;
};

/** Personal rating on the movie page — saves on click, no form submit. */
export function RatingPanel({ movieId, initialRating }: RatingPanelProps) {
  const [rating, setRating] = useState(initialRating);
  const [isPending, startTransition] = useTransition();

  function handleChange(next: number) {
    const previous = rating;
    setRating(next); // optimistic — the stars fill immediately

    startTransition(async () => {
      const result = await rateMovie(movieId, next);
      if (!result.ok) {
        setRating(previous);
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
    });
  }

  function handleClear() {
    const previous = rating;
    setRating(null);

    startTransition(async () => {
      const result = await clearRating(movieId);
      if (!result.ok) {
        setRating(previous);
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="space-y-3">
      <StarRatingInput value={rating} onValueChange={handleChange} disabled={isPending} />
      {rating !== null && (
        <Button variant="ghost" size="sm" onClick={handleClear} disabled={isPending}>
          Clear rating
        </Button>
      )}
    </div>
  );
}
