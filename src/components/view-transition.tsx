import * as React from "react";

type ViewTransitionProps = {
  name?: string;
  share?: string;
  enter?: string;
  exit?: string;
  default?: string;
  children: React.ReactNode;
};

function Passthrough({ children }: ViewTransitionProps) {
  return <>{children}</>;
}

/**
 * React's `<ViewTransition>` ships in the canary React that the App Router
 * vendors, but `@types/react` (19.2) doesn't declare it — hence the cast. The
 * passthrough fallback means a React without it renders the children plainly
 * instead of crashing; browsers without the View Transitions API already
 * degrade to an instant swap on their own.
 *
 * Drop both once the types catch up.
 */
export const ViewTransition: React.ComponentType<ViewTransitionProps> =
  (React as unknown as { ViewTransition?: React.ComponentType<ViewTransitionProps> })
    .ViewTransition ?? Passthrough;

/**
 * A view transition name has to be unique across the page, and a movie can
 * legitimately appear in several rails at once — the same film can be recently
 * watched, on the watchlist, and top rated. Each page builds one claim and the
 * first tile to ask for an id gets the morph; later duplicates render plainly.
 */
export function createPosterClaim(): (movieId: number) => string | null {
  const claimed = new Set<number>();

  return (movieId) => {
    if (claimed.has(movieId)) return null;
    claimed.add(movieId);
    return posterTransitionName(movieId);
  };
}

/** The other half of the pair, on the movie's own page. */
export function posterTransitionName(movieId: number): string {
  return `poster-${movieId}`;
}
