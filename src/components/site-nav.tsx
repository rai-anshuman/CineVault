"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/** Primary navigation, fixed by PRD §7. */
const LINKS = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/search", label: "Search" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/diary", label: "Diary" },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Distance from each edge of the nav to the active link, in pixels. */
type Indicator = { left: number; right: number };

export function SiteNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  /**
   * Scroll edge effect: the bar is invisible chrome until content actually
   * passes beneath it, at which point it materialises into glass. A permanent
   * divider draws a line across the page before there is anything to separate.
   */
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const navRef = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState<Indicator | null>(null);

  /**
   * Measure where the active link sits so the pill can travel to it. Reading
   * the DOM rather than tracking an index keeps it honest when the labels
   * change width — at a different font size, or in another language.
   */
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const measure = () => {
      const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active) {
        setIndicator(null);
        return;
      }
      const navBox = nav.getBoundingClientRect();
      const activeBox = active.getBoundingClientRect();
      setIndicator({
        left: activeBox.left - navBox.left,
        right: navBox.right - activeBox.right,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <header
      data-scrolled={scrolled}
      className="cv-chrome sticky top-0 z-50 border-b"
      // Anchors the bar during a view transition: it's the fixed reference that
      // tells the eye the content moved rather than the whole viewport.
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="relative mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-4 px-5">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
        >
          <span aria-hidden className="text-xl">
            🎬
          </span>
          <span className="font-display text-[var(--brand)] text-2xl leading-none tracking-[0.04em]">
            CineVault
          </span>
        </Link>

        <nav ref={navRef} aria-label="Primary" className="relative hidden items-center md:flex">
          {/*
           * One pill that slides, rather than a background per link. Clipping
           * it is what makes that possible without animating width or left:
           * the element already spans the whole nav, so travelling and
           * resizing are the same single clip-path change — no layout, and the
           * corner radius stays round instead of being stretched by a scale.
           */}
          <span
            aria-hidden
            className="bg-secondary absolute inset-y-1 inset-x-0 rounded-lg"
            style={
              indicator
                ? {
                    clipPath: `inset(0 ${indicator.right}px 0 ${indicator.left}px round 0.5rem)`,
                    opacity: 1,
                    transition:
                      "clip-path 320ms var(--ease-move-cv), opacity 200ms var(--ease-out-cv)",
                  }
                : { opacity: 0 }
            }
          />

          {LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-3.5 py-2 text-sm font-medium transition-colors",
                  "focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none",
                  active ? "text-[var(--brand)]" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <ButtonLink
            href="/search"
            aria-label="Search movies"
            variant="ghost"
            size="icon"
            className="md:hidden"
          >
            <Search className="size-5" />
          </ButtonLink>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <SheetHeader>
                <SheetTitle className="font-display text-[var(--brand)] text-2xl leading-[1.1] tracking-[0.04em]">
                  CineVault
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Primary" className="flex flex-col gap-1 px-4">
                {LINKS.map((link) => {
                  const active = isActive(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-md px-3 py-2.5 text-base font-medium transition-colors",
                        active
                          ? "bg-secondary text-[var(--brand)]"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
