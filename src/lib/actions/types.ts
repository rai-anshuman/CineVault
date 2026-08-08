/**
 * Shared action shapes.
 *
 * Kept free of any `next/cache` import: client components need `FormState` and
 * `IDLE_FORM_STATE` for `useActionState`, and importing `revalidatePath` here
 * would drag a server-only API into the browser bundle. The server-side
 * helpers live in ./internal instead.
 */

/** Result of a one-shot mutation triggered from a button. */
export type ActionResult<T = undefined> =
  | { ok: true; message: string; data: T }
  | { ok: false; message: string };

/** State threaded through `useActionState` for the real forms. */
export type FormState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors: Record<string, string>;
  /** Where to send the user after a successful submit, when that applies. */
  redirectTo?: string;
};

export const IDLE_FORM_STATE: FormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

export function formError(message: string, fieldErrors: Record<string, string> = {}): FormState {
  return { status: "error", message, fieldErrors };
}
