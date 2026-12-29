<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Neba Precious Portfolio

Full-stack Next.js 16 App Router site: a public portfolio plus a private admin
dashboard. See `README.md` for setup, and `docs/redesign/` for the design direction
and decisions.

## Commands

- `npm run dev`: dev server on **http://localhost:3005**
- `npm run check`: lint → typecheck → build. Run before committing. The build reads
  the database, so `DATABASE_URL` must be reachable.
- `npm run db:generate` / `db:migrate` / `db:seed` / `admin:create`
- Use npm (there is a `package-lock.json`) and Node 24 (`nvm use 24`).

## Architecture

- **Cache Components are on** (`cacheComponents: true`).
  - Public reads live in `src/server/dal/public.ts` as `'use cache'` functions with
    `cacheTag`. Admin server actions call `updateTag(TAGS.x)`.
  - Anything that reads cookies, headers or searchParams must be inside Suspense.
  - Admin pages and layouts export `instant = false`.
- **Single responsive render tree.** The old dual desktop/mobile trees were removed;
  don't reintroduce them.
- **Two languages.** English lives at clean URLs (`/work`), French at `/fr/work`.
  - The root layout is `src/app/[lang]/layout.tsx`; the admin has its own root
    layout (`src/app/admin/layout.tsx`). Unmatched URLs use `src/app/global-not-found.tsx`.
  - `src/proxy.ts` rewrites unprefixed paths to `/en/*`, redirects `/en/*` back to
    the clean URL, and remembers the choice in the `lang` cookie.
  - Interface text: `src/i18n/dictionaries/{en,fr}.ts`. Server components use
    `getLocale()` / `dictionaryFor()`; client components use `useI18n()`. Build
    links with `localePath(locale, path)`.
  - Content has `*Fr` columns; the DAL takes a `locale` and falls back to English.
  - French copy is gender-neutral. Keep it that way.
- **Styling is hand-written CSS** in `src/styles/*`: tokens, base, components, plus
  per-area files imported by the pages that use them.
  - One font everywhere: Sora (`src/app/shell.ts`), labels included.
  - Every inner page starts with `PageIntro` (kicker, title, one line); sections
    use `SectionTitle`, and nothing in a section may be bigger than its title.
  - Tailwind is imported for preflight only. Don't use utility classes.
  - Theme is set with `data-theme` on `<html>`, applied before paint by the inline
    script in `src/app/layout.tsx` and stored in the `theme` cookie.
  - `.screen` forces the dark "screening room" palette (used by the Studio).
- **Mobile first-class:** `src/styles/mobile.css` (loaded globally). Below 860px
  the site uses `MobileDock` for navigation and a header that hides on scroll.
  Selectors there are prefixed with `:root` so they beat page stylesheets, which
  load later. Phone tilt and shake feed the 3D scenes through
  `src/components/play/motion.ts`.
- **Server code** lives in `src/server/`:
  - `db/` holds the schema and client. `client.ts` has no `server-only` so CLI
    scripts can use it.
  - `dal/` holds data access, `actions/` holds server actions, and `auth/` holds
    sessions and passwords.
  - `media.ts` handles Cloudinary and local dev uploads, `mail.ts` sends through
    Resend, and `env.ts` holds optional service config.
- **Auth:** call `requireAdmin()` at the top of every admin page, action, DAL
  function and route handler. `src/proxy.ts` is only an optimistic cookie check.
- **3D stages:** `src/components/play/`. `PlayHero` renders a framed stage placed
  *under* the page title (never behind text), and gates and lazy-loads one scene,
  chosen by `SceneSpec.type` (`types.ts`):
  - `toybox` (`Playground.tsx`): contact (large screens only) and 404
  - `devices`, `orbit` and `lanyard` (`scenes/*`): work, studio, about
  - The home page has no WebGL: a calm portrait hero with a CSS cube.
  - Colours come from CSS tokens through `readPalette()`; don't hard-code them.
    Keep the static `.play-fallback` working for reduced-motion and no-WebGL
    visitors. No entrance drops or intro animations.
- **Projects without screenshots** get an auto-designed `ProjectCover` (name,
  stack, colour from the slug). It must always read as a title card, never as a
  fake screen. Code links follow `codeAccess` (`public` / `on_request` / `private`)
  through `CodeLinks`.
- **Content authenticity:** never seed or insert placeholder or stock media as
  Neba's work. The studio shows an honest "in the edit" slate until real work is
  published.
- `@/*` maps to `src/*`.

## Gotchas

- React 19 resets `<form action>` fields after an action. Admin forms use
  `useFormAction` (onSubmit + transition) from `src/components/admin/ui.tsx` so
  input survives validation errors.
- Drizzle renders bare column names inside raw `sql` subqueries. Qualify them
  explicitly (see `listMediaWithUsage`).
- Local uploads (`public/uploads/dev`) work only in development. Production needs
  Cloudinary.
- The `/cv` route is dynamic on purpose (`connection()`), so a newly published CV
  is served immediately.
