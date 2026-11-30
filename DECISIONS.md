# Decisions Log

Ambiguities resolved during the autonomous build. Each entry: decision + why.

## Branding

- **Site name is `Creonix`** in all UI copy and metadata (title `Creonix: We Animate Ideas Into Reality`,
  logo `Creonix`, footer `© 2026 Creonix Studio`), per the explicit build brief. The backend's email
  templates use `Creionix`; that string lives server-side and is out of scope (backend frozen).

## Phase 0 — Setup

- **`motion`** installed instead of `framer-motion`: `framer-motion` is now published as `motion`
  (same package, current official name). Imports use `motion/react`.
- **`form` shadcn component skipped**: the `base-nova` registry entry exists but has no files.
  Forms use the `field` primitives (`Field`, `FieldLabel`, `FieldError`, `FieldGroup`) with
  `react-hook-form`, matching the existing codebase.
- Removed obsolete app routes from the earlier scaffold (`app/page.tsx`, `app/projects`, `app/services`,
  `app/contact`, `components/public/*`, `app/favicon.ico`) because the new structure uses an
  `app/(site)` route group and the generated favicon/icon.

## Phase 3 — API layer

- **Proxy prefix `/backend`**: browser calls go to `/backend/api/v1/*`, rewritten to
  `${BACKEND_URL}/api/v1/*`. Same-origin, so the backend's single-origin CORS never applies.
  Server Components call `BACKEND_URL/api/v1/*` directly.
- **Auth via Bearer, not cookies**: the backend sets unusable `SameSite=None; Secure=false` cookies.
  Admin token is stored client-side and sent as `Authorization: Bearer`.
- **Static fallbacks**: testimonials, stats, the start-project request and any portfolio "video"
  are static (backend has no endpoint). `getServices()`/`getPortfolio()` try the API first and fall
  back to static data on failure or empty result.
- **Portfolio videos have no backend field**: API projects get a deterministic stock placeholder
  video URL; static portfolio items carry their own. Documented in DATA_SOURCES.md.
- **Start-project form**: the backend has no inquiry endpoint. The form posts directly to
  `POST /api/v1/contacts` with a structured `subject` (`New project · <type>`) and a message body
  containing project type, budget, timeline and the brief, so the lead lands in the admin inbox.
  No extra Next route handler is needed.
- **Contact form**: posts directly to the backend `POST /api/v1/contacts` via the proxy, using the
  exact backend field names (`name`, `email`, `subject?`, `message`).

## Phase 4 — Home page

- **Section set** (in order): Hero → platform marquee → stats → services → about → portfolio bento
  → YouTube reels → 3-step process → testimonials → final CTA. Matches the requested narrative and
  gives every nav destination a home-page anchor.
- **Portfolio previews**: the backend has no video field, so tiles play a deterministic stock MP4 on
  hover and in the lightbox. Clicking a tile opens a Dialog; the Dialog links to the full case study.
- **Stats/testimonials are static**: no backend endpoints exist. Numbers use a count-up that respects
  `prefers-reduced-motion` and renders the final value immediately when motion is reduced.
- **Dark-only theme**: `defaultTheme="dark"` + `forcedTheme="dark"`, system theme disabled. There is
  no visible light mode because the visual direction is intentionally dark; the provider remains so
  toaster/theme consumers resolve correctly.

## Phase 5 — Inner pages

- **Services live on one `/services` page** rather than nested `/services/[slug]` routes: the backend
  has no slug field and only one pricing tier per detail request, so a single rich page with tiers +
  FAQ is the honest representation.
- **Portfolio detail is `/portfolio/[id]`** using the project `id`. `generateMetadata` and
  `notFound()` handle unknown ids. Related projects are ranked by category then featured flag.
- **`/start` reuses the contacts endpoint** (see Phase 3) and collects type/budget/timeline as
  structured fields. The message is composed client-side; no backend schema change required.
- **Server pages revalidate every 60s** (`export const revalidate = 60`) so admin-created content
  appears without a redeploy while keeping pages statically renderable.

## Phase 6 — Admin

- **Admin is a client-side guarded route group**: `app/admin/(dashboard)/layout.tsx` checks the JWT
  expiry and calls `/admin/me`. There is no Next `proxy.ts`/middleware guard because the token lives
  in `localStorage` (not readable by middleware) and the backend is the real authority. If `/me`
  returns 404 on an older deployment, the verified, non-expired token payload is trusted.
- **No update/delete UI for services and projects**: the frozen backend only exposes create + list
  for those resources. The admin surfaces create flows, list views and supported contact-status
  updates rather than fake unsupported buttons.
- **Admin API calls use the resource modules** in `lib/api/*` (which include `/api/v1`), not raw
  strings, so every path stays in sync with the contract.

## Phase 7 — Polish

- **Error/loading/not-found** are global (`app/error.tsx`, `app/loading.tsx`, `app/not-found.tsx`)
  and portfolio detail uses `notFound()` so unknown ids hit the designed 404.
- **`sitemap.ts` / `robots.ts` / `opengraph-image.tsx`** are generated from `NEXT_PUBLIC_SITE_URL`.
  Admin and the `/backend` proxy are disallowed for crawlers.
- **Remote images** are limited to Cloudinary, Unsplash and Pexels in `next.config.ts`; the UI never
  uses `imagePublicUrl` as a URL (it is a Cloudinary public id).
