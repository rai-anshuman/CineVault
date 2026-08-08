/**
 * Image reference helpers.
 *
 * Deliberately free of `server-only` (unlike src/lib/tmdb.ts) so client
 * components can resolve poster URLs too. There is no secret here — just
 * string manipulation over a public CDN host.
 */

export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/";

export const POSTER_SIZE = "w500";
export const BACKDROP_SIZE = "original";

/**
 * Turn a stored image reference into a renderable URL.
 *
 * Imported films store a TMDb path (`/abc.jpg`); manually added films store a
 * full URL the user typed in. Discriminating on the leading slash keeps both
 * working without needing a second column.
 */
export function resolveImage(
  reference: string | null | undefined,
  size: string = POSTER_SIZE,
): string | null {
  if (!reference) return null;
  if (reference.startsWith("http://") || reference.startsWith("https://")) return reference;
  if (reference.startsWith("/")) return `${TMDB_IMAGE_BASE}${size}${reference}`;
  return null;
}

/** True when the reference points at TMDb, and so can go through next/image. */
export function isTmdbImage(reference: string | null | undefined): boolean {
  if (!reference) return false;
  return reference.startsWith("/") || reference.startsWith(TMDB_IMAGE_BASE);
}
