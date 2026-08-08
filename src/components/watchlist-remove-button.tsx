"use client";

import { useTransition } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { removeFromWatchlist } from "@/lib/actions/watchlist";

export function WatchlistRemoveButton({ movieId, title }: { movieId: number; title: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="secondary"
      size="sm"
      className="mt-3 w-full"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const result = await removeFromWatchlist(movieId);
          toast[result.ok ? "success" : "error"](
            result.ok ? `${title} was removed from your watchlist.` : result.message,
          );
        })
      }
    >
      <X />
      {isPending ? "Removing…" : "Remove from watchlist"}
    </Button>
  );
}
