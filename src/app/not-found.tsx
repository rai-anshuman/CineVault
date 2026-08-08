import { ButtonLink } from "@/components/ui/button-link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center">
      <span aria-hidden className="mb-5 text-6xl">
        🎬
      </span>
      <h1 className="font-display text-4xl leading-[0.98] tracking-[-0.01em]">This reel is missing.</h1>
      <p className="text-muted-foreground mt-3 text-sm">
        The page you were looking for isn&apos;t in your vault.
      </p>
      <div className="mt-8 flex gap-3">
        <ButtonLink href="/movies">Back to library</ButtonLink>
        <ButtonLink variant="secondary" href="/">
          Home
        </ButtonLink>
      </div>
    </main>
  );
}
