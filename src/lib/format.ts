/**
 * Display + parsing helpers shared by server and client components.
 */

/** The full 0.5 → 5.0 scale from PRD §12. */
export const RATING_VALUES = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5] as const;

export const MAX_NOTES_LENGTH = 5000;

/** Snap any number onto the nearest valid half-star, clamped to 0.5–5. */
export function snapRating(value: number): number {
  return Math.min(5, Math.max(0.5, Math.round(value * 2) / 2));
}

/** "4.5" — trailing `.0` is kept so ratings line up in a column. */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

/** 114 → "1h 54m"; 45 → "45m" */
export function formatRuntime(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (hours === 0) return `${remaining}m`;
  if (remaining === 0) return `${hours}h`;
  return `${hours}h ${remaining}m`;
}

/**
 * Watched dates are calendar dates, not instants. They're stored at UTC
 * midnight and formatted back in UTC — formatting in local time would show
 * "August 7" to anyone west of Greenwich.
 */
export function formatWatchedDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** "Aug 8, 2026" — the compact form used on cards. */
export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Date → the `YYYY-MM-DD` string an `<input type="date">` expects. */
export function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Today, as a `YYYY-MM-DD` string in the viewer's own timezone. */
export function todayInputValue(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

/**
 * Parse a `YYYY-MM-DD` form value into UTC midnight.
 * Returns null for anything malformed or non-existent (e.g. 2026-02-30).
 */
export function parseDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));

  // Rejects rolled-over dates: Date.UTC(2026, 1, 30) silently becomes March 2.
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    return null;
  }

  return date;
}

/** "1 movie" / "2 movies" */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
