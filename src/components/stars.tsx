import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRating } from "@/lib/format";

const SIZES = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-6",
} as const;

type StarRowProps = {
  /** 0 – 5, in any fraction. */
  value: number;
  size?: keyof typeof SIZES;
  className?: string;
};

/**
 * Five stars with a partial fill clipped to `value`.
 *
 * The PHP build approximated halves with the `⯨` character, which most fonts
 * don't ship — clipping a real star icon renders identically everywhere.
 */
export function StarRow({ value, size = "md", className }: StarRowProps) {
  const clamped = Math.min(5, Math.max(0, value));
  const starClass = SIZES[size];

  return (
    <span aria-hidden className={cn("relative inline-flex shrink-0", className)}>
      <span className="flex gap-0.5">
        {[0, 1, 2, 3, 4].map((index) => (
          <Star key={index} className={cn(starClass, "text-[var(--faint)]")} strokeWidth={1.5} />
        ))}
      </span>
      <span
        className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${(clamped / 5) * 100}%` }}
      >
        <span className="flex gap-0.5">
          {[0, 1, 2, 3, 4].map((index) => (
            <Star
              key={index}
              className={cn(starClass, "fill-[var(--brand)] text-[var(--brand)]")}
              strokeWidth={1.5}
            />
          ))}
        </span>
      </span>
    </span>
  );
}

type StarsProps = {
  rating: number | null | undefined;
  size?: keyof typeof SIZES;
  /** Copy shown when nothing has been rated yet. */
  emptyLabel?: string;
  showValue?: boolean;
  className?: string;
};

/** Read-only rating display, safe to render from a server component. */
export function Stars({
  rating,
  size = "md",
  emptyLabel = "Not rated",
  showValue = true,
  className,
}: StarsProps) {
  if (rating === null || rating === undefined) {
    return <span className={cn("text-[var(--faint)] text-sm", className)}>{emptyLabel}</span>;
  }

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <StarRow value={rating} size={size} />
      {showValue && (
        <span className="text-muted-foreground text-sm tabular-nums">
          {formatRating(rating)}
          <span className="sr-only"> out of 5</span>
        </span>
      )}
      {!showValue && <span className="sr-only">{formatRating(rating)} out of 5</span>}
    </span>
  );
}
