"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Bookmark, BookmarkCheck, Check, Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteMovie, setWatched } from "@/lib/actions/movies";
import { addToWatchlist, removeFromWatchlist } from "@/lib/actions/watchlist";

/**
 * Translucent over artwork. The hero's buttons sit on a film still, where a
 * solid surface would read as a panel dropped on top of the image.
 */
const GLASS =
  "h-12 border border-white/15 bg-white/10 px-6 text-base backdrop-blur-md hover:bg-white/20";

type WatchActionsProps = {
  movieId: number;
  watched: boolean;
  inWatchlist: boolean;
};

/**
 * The two decisions worth making from the hero (PRD §11): have I seen it, and
 * do I intend to. Both reflect current state rather than firing blind — "Add to
 * Watchlist" becomes "In Watchlist".
 */
export function WatchActions({ movieId, watched, inWatchlist }: WatchActionsProps) {
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: boolean; message: string }>) {
    startTransition(async () => {
      const result = await action();
      toast[result.ok ? "success" : "error"](result.message);
    });
  }

  return (
    <>
      <Button
        size="lg"
        variant={watched ? "secondary" : "default"}
        className={watched ? GLASS : "h-12 px-7 text-base"}
        disabled={isPending}
        onClick={() => run(() => setWatched(movieId, !watched))}
      >
        {watched ? <Check /> : <Eye />}
        {watched ? "Watched" : "Mark as Watched"}
      </Button>

      <Button
        size="lg"
        variant="secondary"
        className={GLASS}
        disabled={isPending}
        onClick={() =>
          run(() => (inWatchlist ? removeFromWatchlist(movieId) : addToWatchlist(movieId)))
        }
      >
        {inWatchlist ? <BookmarkCheck /> : <Bookmark />}
        {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
      </Button>
    </>
  );
}

/**
 * Editing and deleting live in the sidebar rather than the hero — destructive
 * actions don't belong beside the one the user came to press.
 */
export function ManageActions({ movieId, title }: { movieId: number; title: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteMovie(movieId);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(`${title} was removed from CineVault.`);
      router.push("/movies");
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <ButtonLink variant="outline" href={`/movies/${movieId}/edit`}>
        <Pencil />
        Edit Details
      </ButtonLink>

      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" disabled={isPending} />}>
          <Trash2 />
          Remove from CineVault
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {title}?</AlertDialogTitle>
            <AlertDialogDescription>
              This also deletes its watchlist entry and every diary entry for this film. It cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
