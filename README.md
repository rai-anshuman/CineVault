# 🎬 CineVault

A personal movie-tracking web app: discover films through TMDb, keep a library, rate them, maintain a watchlist, and log every viewing in a diary.

> **Discover → Save → Watch → Rate → Log → Remember**

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, and Prisma on SQLite.

---

## Getting started

```bash
npm install
cp .env.example .env      # then paste your TMDb key into .env
npm run db:migrate        # creates prisma/dev.db
npm run dev
```

Open <http://localhost:3000>.

### TMDb API key

Search and import need a free TMDb v3 API key from your
[TMDb account settings](https://www.themoviedb.org/settings/api). Put it in `.env`:

```env
TMDB_API_KEY="your key here"
```

The variable is deliberately **not** prefixed with `NEXT_PUBLIC_`. `src/lib/tmdb.ts` imports
`server-only`, so importing it from a client component is a build error rather than a
silent key leak.

Without a key the app still runs — the search page explains what's missing, and you can add
films by hand at `/movies/new`.

---

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply/create migrations |
| `npm run db:studio` | Browse the database in Prisma Studio |
| `npm run db:reset` | Drop and recreate the database |

---

## Project layout

```
prisma/
  schema.prisma          Movie / WatchlistEntry / DiaryEntry
  dev.db                 local SQLite file (gitignored)
src/
  app/
    page.tsx             Home — stats, recently watched, recently added
    movies/              library, detail, edit, manual entry
    search/              TMDb search (server-rendered)
    watchlist/  diary/
  components/            UI, cards, star rating, dialogs
  lib/
    tmdb.ts              TMDb client (server-only)
    prisma.ts            Prisma client singleton
    queries.ts           read paths
    actions/             server actions (mutations)
legacy-php/              the original PHP implementation, kept for reference
```

---

## Notable decisions

**Server Actions over API routes.** Every mutation is a server action that revalidates the
affected pages. The only "endpoint-shaped" thing left is TMDb search, which is a server
component reading `?q=` — so results are shareable, refreshable, and never expose the key.

**`tmdbId` is nullable.** The PHP schema declared it `NOT NULL UNIQUE`, which left no way to
store a film TMDb doesn't have — even though the PRD asks for manual entry. SQLite allows
repeated `NULL`s in a unique index, so imports stay de-duplicated while hand-entered films
simply carry no TMDb id.

**Artwork stores a path, not a URL.** Imported films store the TMDb path (`/abc.jpg`) so the
image size is chosen at render time instead of being frozen into the database. Manual entries
store a full URL. `resolveImage()` handles both, and `<Poster>` routes TMDb images through
`next/image` while arbitrary hosts fall back to a plain `<img>` — the optimizer allowlist stays
narrow.

**Watched dates are calendar dates.** They're stored at UTC midnight and formatted in UTC.
Formatting in local time would show "August 7" to anyone west of Greenwich.

**TMDb requests retry.** Keep-alive sockets to `api.themoviedb.org` get reset intermittently;
Node surfaces this as `TypeError: fetch failed`. A reset on a reused socket is a race, not an
outage, so connection-level failures retry up to five times with backoff. HTTP error statuses
are real answers and are never retried.

**Half-star ratings.** The 0.5–5.0 scale is built from ten real radio inputs, two invisible hit
areas per star. Arrow-key navigation, focus order, and form submission all come from the
platform rather than being reimplemented.

**The home page leads with a film, not a colour.** PRD §8 fixes the headline, supporting copy
and both CTAs; what varies is the frame behind them. `getFeaturedMovie()` picks the film a
streaming service would promote, narrowed to what this app knows: something queued and unseen,
then the best-reviewed thing in the vault, then the newest arrival. An empty vault falls back to
the gradient and the same words still land.

**Posters morph across navigations.** A poster is the same object on a tile and on the film's
own page, so React's `<ViewTransition>` names both halves and the browser animates between them
(380ms, with a blur at the midpoint to hide the interpolation). Names must be unique per page and
a film can appear in several rails at once, so each page builds one `createPosterClaim()` and the
first tile to ask for an id gets the morph. The bar is anchored with `view-transition-name:
site-header` so it stays put while the content travels.

**Tile hover waits 160ms.** Sweeping a pointer across a rail would otherwise set off every tile
it crosses. The delay lives in the `:hover` rule only, so arriving is deliberate and retracting
is instant.

**Reduced motion is a gentler animation, not none.** Entrances keep their opacity and lose the
travel, the scale and the stagger; rails jump by a page instead of sliding; hover scales are
dropped. `prefers-reduced-transparency` and `prefers-contrast` are handled separately — a user
who wants less motion has not asked for less transparency.

---

## Migrating from the PHP version

The original app lives in `legacy-php/`. There is no automatic data migration — the schemas
differ (notably `poster_url` held fully-resolved URLs, where `poster_path` now holds TMDb
paths). If you have existing data worth keeping, the simplest route is to re-import the films
through search; ratings and diary entries can then be re-entered, or moved across with a short
script against `prisma/dev.db`.
