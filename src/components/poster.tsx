import Image from "next/image";
import { Film } from "lucide-react";
import { cn } from "@/lib/utils";
import { BACKDROP_SIZE, POSTER_SIZE, isTmdbImage, resolveImage } from "@/lib/images";

type PosterProps = {
  /** The stored reference: a TMDb path, a full URL, or nothing. */
  src: string | null | undefined;
  /** Film title — used verbatim for alt text (PRD §20). */
  title: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/**
 * A 2:3 poster.
 *
 * TMDb images go through next/image; manually entered films can point at any
 * host, so those fall back to a plain <img> rather than widening the optimizer
 * allowlist to the whole internet.
 */
export function Poster({
  src,
  title,
  sizes = "(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px",
  priority = false,
  className,
}: PosterProps) {
  const url = resolveImage(src, POSTER_SIZE);

  return (
    <div
      className={cn(
        "bg-secondary relative aspect-[2/3] w-full overflow-hidden rounded-lg",
        className,
      )}
    >
      {url === null ? (
        <PlaceholderArt label={title} />
      ) : isTmdbImage(src) ? (
        <Image
          src={url}
          alt={`${title} poster`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-supplied host
        <img
          src={url}
          alt={`${title} poster`}
          loading={priority ? "eager" : "lazy"}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}

type BackdropProps = {
  src: string | null | undefined;
  className?: string;
};

/**
 * Wide hero image behind the movie detail page (PRD §11).
 * Purely decorative — the title is already an <h1> on top of it — so it carries
 * an empty alt rather than repeating the film name to screen readers.
 */
export function Backdrop({ src, className }: BackdropProps) {
  const url = resolveImage(src, BACKDROP_SIZE);
  if (url === null) return null;

  return isTmdbImage(src) ? (
    <Image
      src={url}
      alt=""
      aria-hidden
      fill
      sizes="100vw"
      priority
      className={cn("object-cover object-top", className)}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-supplied host
    <img
      src={url}
      alt=""
      aria-hidden
      className={cn("absolute inset-0 size-full object-cover object-top", className)}
    />
  );
}

function PlaceholderArt({ label }: { label: string }) {
  return (
    <div className="text-[var(--faint)] absolute inset-0 flex flex-col items-center justify-center gap-2 px-3 text-center">
      <Film className="size-8" strokeWidth={1.25} />
      <span className="line-clamp-3 text-xs font-medium">{label}</span>
    </div>
  );
}
