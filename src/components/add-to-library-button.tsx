"use client";

import { useState, useTransition } from "react";
import { Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { importMovieFromTmdb } from "@/lib/actions/movies";

type AddToLibraryButtonProps = {
  tmdbId: number;
  title: string;
  /** Already imported — resolved on the server before render (PRD §9). */
  existingMovieId: number | null;
};

export function AddToLibraryButton({ tmdbId, title, existingMovieId }: AddToLibraryButtonProps) {
  const [addedId, setAddedId] = useState<number | null>(existingMovieId);
  const [isPending, startTransition] = useTransition();

  if (addedId !== null) {
    return (
      <ButtonLink variant="secondary" size="sm" className="w-full" href={`/movies/${addedId}`}>
        <Check />
        In CineVault
      </ButtonLink>
    );
  }

  function handleAdd() {
    startTransition(async () => {
      const result = await importMovieFromTmdb(tmdbId);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setAddedId(result.data.id);
      toast.success(`${title} was added to CineVault.`);
    });
  }

  return (
    <Button size="sm" className="w-full" onClick={handleAdd} disabled={isPending}>
      <Plus />
      {isPending ? "Adding…" : "Add to CineVault"}
    </Button>
  );
}
