import type { Metadata } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Condensed display face for headings — the "cinema poster" voice (PRD §18).
const bebasNeue = Bebas_Neue({
  variable: "--font-bebas",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "CineVault — Track Every Movie You Watch",
    template: "%s — CineVault",
  },
  description:
    "Build your personal movie diary, rate films, create watchlists, and never forget what you've seen.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // `dark` is unconditional: CineVault is a dark-only product (PRD §18).
      className={`dark ${inter.variable} ${bebasNeue.variable} h-full antialiased`}
      // globals.css sets scroll-behavior: smooth; this tells Next to suppress it
      // during route transitions so navigation still jumps to the top instantly.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground flex min-h-full flex-col">
        {/* A faint brand wash at the top of every page, so the bar has something
            to sit on where there's no hero artwork. Heroes paint over it. */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[26rem] bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,color-mix(in_oklab,var(--brand)_16%,transparent),transparent_72%)]"
        />
        <SiteNav />
        <div className="flex-1">{children}</div>
        <footer className="border-border text-muted-foreground mt-20 border-t px-6 py-8 text-center text-sm">
          CineVault — a personal archive of your relationship with cinema.
        </footer>
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
