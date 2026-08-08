"use client";

import { useId, useRef, useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRating } from "@/lib/format";
import { HAPTIC_COMMIT, HAPTIC_TICK, haptic } from "@/lib/haptics";

type StarRatingInputProps = {
  value: number | null;
  onValueChange?: (value: number) => void;
  /** When set, the widget also posts its value as a form field. */
  name?: string;
  disabled?: boolean;
  className?: string;
};

/** Movement required before a press is treated as a drag rather than a tap. */
const DRAG_THRESHOLD_PX = 10;

/**
 * Interactive 0.5 → 5.0 rating (PRD §12).
 *
 * Two input paths share one control, and neither is a reimplementation of the
 * other:
 *
 *  - **Tap and keyboard** run on ten real radio inputs, one per half-star, so
 *    arrow-key navigation, focus order, and form submission come from the
 *    platform rather than from event handlers.
 *  - **Drag** tracks the pointer 1:1 across the row, which is how a rating
 *    actually wants to be set — you sweep to the value you mean instead of
 *    aiming at a 16px target.
 *
 * Both are recognised in parallel from the first movement, and the loser is
 * cancelled once intent is clear: under the threshold it stays a tap and the
 * label handles it; past the threshold it becomes a drag and the click it would
 * otherwise produce is suppressed.
 */
export function StarRatingInput({
  value,
  onValueChange,
  name,
  disabled = false,
  className,
}: StarRatingInputProps) {
  const groupName = useId();
  const [hovered, setHovered] = useState<number | null>(null);
  const [dragValue, setDragValue] = useState<number | null>(null);

  const rowRef = useRef<HTMLDivElement>(null);
  const starRefs = useRef<(HTMLDivElement | null)[]>([]);
  const gestureRef = useRef({ startX: 0, startY: 0, dragging: false, suppressClick: false });

  const isDragging = dragValue !== null;
  const shown = dragValue ?? hovered ?? value ?? 0;

  /** The causal event for the commit haptic: the value actually changing. */
  function commit(next: number) {
    if (disabled) return;
    haptic(HAPTIC_COMMIT);
    onValueChange?.(next);
  }

  /**
   * Map a viewport x to a rating by asking the stars where they actually are.
   * Deriving it from the row's width instead would drift, because the flex gaps
   * between stars are dead space that the arithmetic would count as star.
   */
  function valueFromClientX(clientX: number): number {
    const stars = starRefs.current.filter(Boolean) as HTMLDivElement[];
    if (stars.length === 0) return 0.5;

    if (clientX <= stars[0].getBoundingClientRect().left) return 0.5;

    for (let index = 0; index < stars.length; index++) {
      const rect = stars[index].getBoundingClientRect();
      if (clientX <= rect.right) {
        return index + (clientX < rect.left + rect.width / 2 ? 0.5 : 1);
      }
    }

    return 5;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (disabled || event.button !== 0) return;
    gestureRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      dragging: false,
      suppressClick: false,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (disabled) return;
    const gesture = gestureRef.current;

    if (!gesture.dragging) {
      // Nothing is pressed, so this is a hover — let the labels report it.
      if (event.buttons !== 1) return;

      const dx = Math.abs(event.clientX - gesture.startX);
      const dy = Math.abs(event.clientY - gesture.startY);
      if (dx < DRAG_THRESHOLD_PX || dx <= dy) return;

      // Horizontal intent is now unambiguous: claim the pointer so tracking
      // survives the finger leaving the row.
      gesture.dragging = true;
      rowRef.current?.setPointerCapture(event.pointerId);
    }

    const next = valueFromClientX(event.clientX);
    setDragValue((current) => {
      if (current !== next) haptic(HAPTIC_TICK);
      return next;
    });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    if (!gesture.dragging) return;

    gesture.dragging = false;
    gesture.suppressClick = true;
    rowRef.current?.releasePointerCapture(event.pointerId);

    const next = valueFromClientX(event.clientX);
    setDragValue(null);
    commit(next);
  }

  function handlePointerCancel() {
    gestureRef.current.dragging = false;
    setDragValue(null);
  }

  /**
   * A drag that finishes over a label would otherwise also fire that label's
   * click and commit whatever happens to sit under the finger.
   */
  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (!gestureRef.current.suppressClick) return;
    gestureRef.current.suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <fieldset
        disabled={disabled}
        className="w-fit disabled:opacity-50"
        onMouseLeave={() => setHovered(null)}
      >
        <legend className="sr-only">Your rating</legend>

        <div
          ref={rowRef}
          className={cn(
            "flex gap-1",
            // Vertical scrolling still belongs to the page; only horizontal
            // movement is ours to claim.
            "touch-pan-y",
            isDragging && "cursor-grabbing select-none",
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onClickCapture={handleClickCapture}
        >
          {[1, 2, 3, 4, 5].map((star, index) => {
            // How much of this particular star should be filled: 0, 50% or 100%.
            const fill = Math.min(1, Math.max(0, shown - (star - 1)));
            // The star under the finger grows toward it, so the in-between
            // frames telegraph the value you are about to land on.
            const isActive = isDragging && Math.ceil(shown) === star;

            return (
              <div
                key={star}
                ref={(node) => {
                  starRefs.current[index] = node;
                }}
                className={cn(
                  "relative size-8 transition-transform duration-150 ease-out",
                  "has-focus-visible:rounded-sm has-focus-visible:ring-2 has-focus-visible:ring-[var(--brand)] has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-[var(--card)]",
                  isActive && "scale-110",
                )}
              >
                <Star
                  aria-hidden
                  className="absolute inset-0 size-8 text-[var(--faint)]"
                  strokeWidth={1.5}
                />
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-y-0 left-0 overflow-hidden",
                    // While dragging, the fill is glued to the finger. It only
                    // eases when the change came from a tap or the keyboard.
                    !isDragging && "transition-[width] duration-150 ease-out",
                  )}
                  style={{ width: `${fill * 100}%` }}
                >
                  <Star
                    className="size-8 fill-[var(--brand)] text-[var(--brand)]"
                    strokeWidth={1.5}
                  />
                </span>

                {[star - 0.5, star].map((ratingValue, half) => (
                  <label
                    key={ratingValue}
                    className={cn(
                      "absolute inset-y-0 w-1/2",
                      half === 0 ? "left-0" : "right-0",
                      disabled ? "cursor-not-allowed" : "cursor-pointer",
                    )}
                    onMouseEnter={() => !isDragging && setHovered(ratingValue)}
                  >
                    <input
                      type="radio"
                      name={name ?? groupName}
                      value={ratingValue}
                      checked={value === ratingValue}
                      onChange={() => commit(ratingValue)}
                      disabled={disabled}
                      className="sr-only"
                    />
                    <span className="sr-only">{formatRating(ratingValue)} stars</span>
                  </label>
                ))}
              </div>
            );
          })}
        </div>
      </fieldset>

      {/* The visible readout follows the finger; the live region only
          announces committed values, so hovering the row doesn't narrate ten
          ratings to a screen reader on the way past. */}
      <p aria-hidden className="text-muted-foreground text-sm">
        {shown === 0 ? (
          "Not rated yet"
        ) : (
          <span className="tabular-nums">{formatRating(shown)} / 5</span>
        )}
      </p>
      <span aria-live="polite" className="sr-only">
        {value === null ? "Not rated yet" : `Rated ${formatRating(value)} out of 5`}
      </span>
    </div>
  );
}
