"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // The user gets friendly copy; the detail belongs in the server log.
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center">
      <span aria-hidden className="mb-5 text-6xl">
        🎞️
      </span>
      <h1 className="font-display text-4xl leading-[0.98] tracking-[-0.01em]">Something jammed the projector.</h1>
      <p className="text-muted-foreground mt-3 text-sm">
        CineVault hit an unexpected error. Trying again usually clears it.
      </p>
      <Button className="mt-8" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
