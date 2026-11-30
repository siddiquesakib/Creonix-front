# Data sources

The site is built against a frozen Express backend. Anything the backend does
not expose is served from a typed static catalogue so the UI never breaks.

| Content | Source | Endpoint / file |
| --- | --- | --- |
| Services | API first, static fallback | `GET /api/v1/service` → `lib/data/static.ts` |
| Portfolio / projects | API first, static fallback | `GET /api/v1/projects` → `lib/data/static.ts` |
| Single project | API list, static fallback | `GET /api/v1/projects/:id`, `GET /api/v1/projects` |
| Testimonials | Static only | `lib/data/static.ts` |
| Studio stats | Static only | `lib/data/static.ts` |
| Process steps, values, team, FAQs | Static only | `lib/data/static.ts` |
| YouTube reels | Static only | `lib/data/static.ts` |
| Portfolio video previews | Static placeholder MP4s | `lib/data/media.ts` |

## How the fallback works

`lib/data/index.ts` is the only module the pages import. Each getter calls the
API through `lib/api/*`; if the request fails, times out, or returns an empty
list, it returns the static catalogue instead. This keeps the marketing site
fully rendered even when the backend is down.

The `source` field on `ServiceCardData` / `PortfolioItem` records whether a
given record came from `"api"` or `"static"`.

## Backend quirks handled here

- `Project.imageUrl` is the Cloudinary `secure_url` (real image). `imagePublicUrl`
  is the Cloudinary `public_id`, not a URL — the UI never uses it as `src`.
- The backend has **no** `videoUrl` field on projects. `lib/api/mappers.ts`
  assigns a deterministic placeholder video so hover previews and the detail
  player still work.
- `GET /api/v1/service/:id` returns only the pricing tier requested via
  `?type=BASIC|STANDARD|PREMIUM`. The service list endpoint returns no pricing
  at all, so live services are shown with "custom quote" and static services
  keep their sample tiers.
- There is no project-inquiry endpoint. The start-project form posts to
  `POST /api/v1/contacts` with a structured `subject` and message body.
- No pagination, search or sorting on the backend. Filtering is done in the
  browser after a single list request.

## Session + auth

- Browser API calls go to same-origin `/backend/api/v1/*`, rewritten to
  `${BACKEND_URL}/api/v1/*` in `next.config.ts`. This avoids the backend's
  single-origin CORS policy.
- Server Components call `${BACKEND_URL}/api/v1/*` directly.
- Admin JWTs are stored in `localStorage` and sent as
  `Authorization: Bearer <accessToken>`. The backend's cookies are
  `SameSite=None; Secure=false`, which browsers reject over plain HTTP and
  which are not reliable for a separate frontend origin.
