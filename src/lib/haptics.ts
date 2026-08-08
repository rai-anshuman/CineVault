/**
 * Haptic feedback.
 *
 * Three rules govern where this gets used (Apple, *Designing Audio-Haptic
 * Experiences*):
 *
 *  - **Causality** — fire on the actual causal event, so it is obvious what
 *    produced the sensation. A tick belongs on the half-star crossing, not on
 *    the pointer moving.
 *  - **Harmony** — fire on the same frame as the matching visual change, or the
 *    two read as separate events.
 *  - **Utility** — only at moments that mean something. Feedback on everything
 *    trains people to ignore all of it, so this is reserved for crossing a
 *    rating step and committing a rating.
 *
 * Support is uneven (Android yes, iOS Safari no), so this is a progressive
 * enhancement: it never gates behaviour, it only adds a sense.
 */

/** A single step was crossed — the lightest tick available. */
export const HAPTIC_TICK = 8;

/** A value was committed. */
export const HAPTIC_COMMIT = 16;

export function haptic(durationMs: number = HAPTIC_TICK): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;

  try {
    navigator.vibrate(durationMs);
  } catch {
    // Some browsers throw when the page hasn't been interacted with yet.
    // Feedback is a bonus here, never a requirement.
  }
}
