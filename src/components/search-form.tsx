"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Pushes the query into the URL and lets the server component do the search,
 * so the TMDb key never leaves the server and results are shareable/refreshable.
 */
export function SearchForm({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = value.trim();
    startTransition(() => {
      router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-xl gap-2" role="search">
      <div className="relative flex-1">
        <Search
          aria-hidden
          className="text-[var(--faint)] pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
        />
        <Input
          type="search"
          name="q"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Search for a movie..."
          aria-label="Search for a movie"
          autoComplete="off"
          className="h-11 pl-9 text-base"
        />
      </div>
      <Button type="submit" size="lg" className="h-11 px-6" disabled={isPending}>
        {isPending ? "Searching…" : "Search"}
      </Button>
    </form>
  );
}
