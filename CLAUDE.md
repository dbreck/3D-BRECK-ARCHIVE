# 3D•BRECK ARCHIVE

A skeuomorphic 3D Blu-Ray movie collection manager. The UI renders a personal
library of stereoscopic ("3D") Blu-Ray films as glossy disc cases standing on
wooden shelves, with sort/filter controls and a "Discovery Scanner" modal for
marking titles as **owned**, **wanted** (wishlist), or **none**.

Originally scaffolded as a Google AI Studio app (hence `metadata.json`,
`.env.example` with `GEMINI_API_KEY`, and the `@google/genai` dependency), but
the current app is a **purely client-side React SPA** — there is no live
Gemini/server integration in the running app.

## Stack

- **React 19** + **TypeScript** (strict-ish, `noEmit`; bundler module resolution)
- **Vite 6** — dev server on port 3000, host `0.0.0.0`
- **Tailwind CSS v4** via `@tailwindcss/vite` (config-less; `src/index.css` is just `@import "tailwindcss";`)
- **lucide-react** icons, **motion** (Framer Motion) available, **clsx** + **tailwind-merge** (`cn()` helper lives in `BluRayCase.tsx`)
- `@/*` path alias → repo root (see `tsconfig.json` + `vite.config.ts`)

## Commands

```bash
npm install         # deps are NOT committed; install first
npm run dev         # vite dev server on :3000
npm run build       # vite production build
npm run preview     # preview the build
npm run lint        # tsc --noEmit  (this is the ONLY check — no test suite)
npm run clean       # rm -rf dist server.js
```

There is **no test framework** and no linter beyond `tsc`. Use `npm run lint`
to type-check after changes.

## Architecture / data flow

- **`src/main.tsx`** → mounts `<App />` in `StrictMode`.
- **`src/App.tsx`** — the whole app. Holds:
  - `collection`: `Record<string, CollectionState>` mapping movie `id` → `'owned' | 'wanted' | 'none'`.
  - **Source of truth is Supabase** (see below). On mount, App fetches `archive_collection` and reconciles. `localStorage` key `'3d-collection'` is now just a **local cache** for instant first paint / offline read.
  - **Curator mode:** editing is gated by a passphrase. The header lock button opens `UnlockModal`; a valid passphrase is stored in `localStorage` key `'3d-edit-secret'` (that device only) and enables writes. Without it the UI is read-only.
  - `sortOption` (title/year/status) and `genreFilter` state.
  - Derives `displayMovies` (owned + wanted, filtered/sorted), chunks into shelves of 6 (min 3 shelves shown).
- **`src/data/movies.ts`** — the catalog: a large static `MOVIES: Movie[]` array (~500+ entries) sorted by title. This is the source of truth for available films. **Generated/edited by `addMovies.ts`, not by hand** (see below).
- **`src/types.ts`** — `Movie` (`id, title, posterPath, year, genre[]`) and `CollectionState`.
- **Components** (`src/components/`):
  - `Shelf.tsx` — one shelf row; renders `BluRayCase`s, shows "Empty Shelf" placeholder.
  - `BluRayCase.tsx` — a single disc case (poster, Blu-ray 3D banner, glossy overlay, wanted = dashed/greyed). Also exports the shared `cn()` util.
  - `AddMovieModal.tsx` — "Discovery Scanner": search all `MOVIES`, toggle owned/wanted state.

## Backend / persistence (Supabase)

The collection syncs to a **shared Supabase project** (`worldcup-2026-fantasy`,
ref `evwpfhvzdayzuexytmwp`) that also hosts an unrelated World Cup fantasy app.
**Never touch the World Cup tables** (`leagues`, `league_secrets`,
`live_matches`, `recaps`, `bracket_picks`). Our objects are all `archive_*` in
the `public` schema:

- `archive_collection (movie_id text pk, state text, updated_at)` — RLS on;
  **anon = SELECT only**. `state` is `'owned' | 'wanted'`; `'none'` = row absent.
- `archive_config (id, edit_secret)` — RLS on with **no policies**, so the anon
  key can never read it. Holds the curator passphrase.
- `archive_set_state(movie_id, state, secret)` — `SECURITY DEFINER` RPC; the
  only write path. Checks the secret, then upserts/deletes.
- `archive_verify_secret(secret) → bool` — `SECURITY DEFINER` RPC for the
  unlock UI to validate a passphrase without writing.

Client wiring lives in **`src/lib/supabase.ts`**. The Supabase URL + publishable
(anon) key are **committed there on purpose** — they're public by design; all
writes are secret-gated and every table is protected by RLS. Overridable via
`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` env vars. `src/vite-env.d.ts`
provides the `import.meta.env` types.

To change the passphrase: `update public.archive_config set edit_secret = '…' where id = 1;`

## Adding movies (`addMovies.ts`)

One-off Node script (run with `tsx`, e.g. `npx tsx addMovies.ts`) — **not** part
of the app bundle. It:
1. Reads `new_movies.json` (array of `{title, year}`).
2. Parses existing `src/data/movies.ts` to find current titles + highest id.
3. For each new title, fetches poster + genres from the **OMDb API**
   (`omdbapi.com`, `apikey=trilogy`) and assigns the next id.
4. Rewrites `src/data/movies.ts` (regenerates the whole `MOVIES` array, sorted by title).

So: to add films, append to `new_movies.json` and run the script — don't
hand-edit `movies.ts` unless making a small correction. Note the script does
text-based regex parsing of `movies.ts`, so keep that file's format intact.

## Conventions / notes

- Styling is **Tailwind utility classes inline**, heavy skeuomorphic theme:
  sky-blue accents, dark radial-gradient bg, carbon-fibre texture, monospace
  accents. Match this aesthetic when adding UI.
- Movie ids are **strings**.
- Posters are remote Amazon/OMDb image URLs; cases fall back to a text tile when
  `posterPath` is empty. `referrerPolicy="no-referrer"` is used on poster imgs.
- No router, no global state lib — single-component state in `App.tsx`.

## Git

- Default branch: `main`. Active dev branch for this work: `claude/repo-exploration-setup-phmvr8`.
- Deps (`node_modules`), `dist/`, and `.env*` (except `.env.example`) are gitignored.
