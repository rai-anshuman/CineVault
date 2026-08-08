import { cn } from "@/lib/utils";

/** The shared poster grid — library and watchlist lay out identically. */
export function PosterGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * One cell of the grid, staggered into view.
 *
 * The index is clamped because a large library would otherwise put the last row
 * on a delay measured in seconds — the stagger is there to keep the grid from
 * appearing as one flat block, and about ten steps is all it takes to read that
 * way.
 */
export function PosterGridItem({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{ "--cv-index": Math.min(index, 10) } as React.CSSProperties}
      className="cv-reveal"
    >
      {children}
    </div>
  );
}
