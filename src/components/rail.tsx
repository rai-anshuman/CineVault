"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type RailProps = {
  title: string;
  /** Small count or qualifier under the title. */
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  children: React.ReactNode;
};

/** How much of the visible width one arrow press travels. */
const PAGE_FRACTION = 0.85;

/**
 * A horizontally scrolling row of posters.
 *
 * Scroll position drives three things at once: which arrow is live, which edge
 * is faded, and — because the fades and arrows are the only cue that a row
 * continues past the viewport — whether the row looks scrollable at all. All
 * three read from the same measurement so they can never disagree.
 */
export function Rail({ title, subtitle, href, linkLabel, children }: RailProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    // A pixel of slack: sub-pixel layout means scrollLeft rarely lands exactly
    // on 0 or on the maximum, and an arrow that never fully disables looks broken.
    const measure = () => {
      const remaining = scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft;
      setEdges({ start: scroller.scrollLeft > 1, end: remaining > 1 });
    };

    measure();
    scroller.addEventListener("scroll", measure, { passive: true });

    // Posters load late and the viewport resizes; both change what fits.
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);

    return () => {
      scroller.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, []);

  function page(direction: -1 | 1) {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    // Smoothness lives in CSS (`.cv-rail`), where reduced motion can turn it off.
    scroller.scrollBy({ left: direction * scroller.clientWidth * PAGE_FRACTION });
  }

  return (
    <section className="cv-rail-shell relative">
      <div className="mb-3 flex items-end justify-between gap-4 px-5">
        <div className="min-w-0">
          <h2 className="font-display text-2xl leading-[1.05] tracking-[0.01em] sm:text-3xl">
            {title}
          </h2>
          {subtitle && <p className="text-[var(--faint)] mt-0.5 text-xs">{subtitle}</p>}
        </div>
        {href && linkLabel && (
          <Link
            href={href}
            className="text-muted-foreground hover:text-[var(--brand)] shrink-0 rounded-md text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
          >
            {linkLabel} <span aria-hidden>→</span>
          </Link>
        )}
      </div>

      <div className="relative">
        <div ref={scrollerRef} className="cv-rail gap-3 px-5 sm:gap-4">
          {children}
        </div>

        <RailEdge side="start" visible={edges.start} />
        <RailEdge side="end" visible={edges.end} />

        <RailArrow side="start" enabled={edges.start} onClick={() => page(-1)} label={title} />
        <RailArrow side="end" enabled={edges.end} onClick={() => page(1)} label={title} />
      </div>
    </section>
  );
}

function RailEdge({ side, visible }: { side: "start" | "end"; visible: boolean }) {
  return (
    <div
      aria-hidden
      data-visible={visible}
      className={cn(
        "cv-rail-edge pointer-events-none absolute inset-y-0 w-16 sm:w-24",
        side === "start"
          ? "left-0 bg-gradient-to-r from-[var(--background)] to-transparent"
          : "right-0 bg-gradient-to-l from-[var(--background)] to-transparent",
      )}
    />
  );
}

function RailArrow({
  side,
  enabled,
  onClick,
  label,
}: {
  side: "start" | "end";
  enabled: boolean;
  onClick: () => void;
  label: string;
}) {
  const Icon = side === "start" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      data-enabled={enabled}
      // Hidden from assistive tech on purpose: the row is already reachable by
      // tabbing through the posters, which scrolls it. These are a pointer
      // convenience, and announcing them adds two stops that lead nowhere new.
      aria-hidden
      tabIndex={-1}
      className={cn(
        "cv-rail-arrow absolute inset-y-0 z-10 hidden w-12 items-center justify-center pb-16 md:flex",
        "text-white/90 hover:text-white focus-visible:outline-none",
        side === "start"
          ? "left-0 bg-gradient-to-r from-black/70 to-transparent"
          : "right-0 bg-gradient-to-l from-black/70 to-transparent",
      )}
    >
      <span className="sr-only">
        Scroll {label} {side === "start" ? "left" : "right"}
      </span>
      <Icon className="size-8" strokeWidth={1.5} />
    </button>
  );
}

/**
 * Fixes the width of one item in a rail. Posters need a definite width or flex
 * will shrink them to fit, which is exactly what a scrolling row must not do.
 */
export function RailItem({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div
      // Past the first handful the stagger is invisible anyway — off-screen
      // items would just sit blank waiting for a turn that nobody sees.
      style={{ "--cv-index": Math.min(index, 8) } as React.CSSProperties}
      className="cv-reveal w-[42vw] shrink-0 sm:w-44 lg:w-48"
    >
      {children}
    </div>
  );
}
