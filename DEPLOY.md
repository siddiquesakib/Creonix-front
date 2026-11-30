# Deploy notes

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind v4,
shadcn/Base UI, TanStack Query, `motion`.

## Environment

Copy `.env.example` to `.env.local` for local work, and set the same variables
in your host (Vercel → Project → Settings → Environment Variables).

| Variable | Required | Example | Notes |
| --- | --- | --- | --- |
| `BACKEND_URL` | yes | `https://creionix.vercel.app` | Origin only, no `/api/v1`. Used by server components and the rewrite. |
| `NEXT_PUBLIC_BACKEND_PROXY` | no | `/backend` | Same-origin prefix for browser API calls. Defaults to `/backend`. |
| `NEXT_PUBLIC_SITE_URL` | yes | `https://creonix.studio` | Absolute URL for `metadataBase`, sitemap, robots and OG. No trailing slash. |

`SMTP_*` / `CONTACT_TO_EMAIL` are not required by the current build: the contact
and start-project forms post to the backend, which handles storage and email.
They are reserved for a future direct-SMTP fallback route.

## Backend reachability

Browser requests go to `/backend/api/v1/*` and are rewritten by `next.config.ts`
to `${BACKEND_URL}/api/v1/*`, so the backend needs no CORS change and the
frontend can be hosted on any domain.

Server Components call `${BACKEND_URL}/api/v1/*` directly. They are given a
6-second `AbortSignal.timeout`, and every public data getter falls back to the
static catalogue if the backend is down or returns an empty list — a backend
outage degrades content, it does not blank the site.

If the backend is not publicly reachable from your host, the rewrite will 502 and
the site will render static fallbacks. Check the deployment logs for `/backend/*`
failures.

## Build commands

```bash
npm install
npm run typecheck
npm run lint
npm run build
npm run start   # production server on :3000
```

Deploying to Vercel: import the repo, set the three env vars above, use the
default Next.js build settings. No `output: "standalone"` is configured.

## Images

`next.config.ts` allows remote images from `res.cloudinary.com`,
`images.unsplash.com` and `images.pexels.com`. If you add another host for
static content, add it to `images.remotePatterns` or `next/image` will throw.

## Post-deploy checklist

- [ ] `BACKEND_URL` points at the production API (not localhost).
- [ ] `NEXT_PUBLIC_SITE_URL` matches the live domain; `/sitemap.xml` and
      `/robots.txt` show that domain.
- [ ] `/admin/login` works and `/admin` redirects to login without a token.
- [ ] Create a service and a project in `/admin`; confirm they appear on
      `/services` and `/portfolio` after the 60-second revalidation window.
- [ ] Submit the contact form and the start-project form; confirm the rows appear
      in `/admin/messages`.
- [ ] Open `/portfolio/<id>` for a live project and for an unknown id (404).
- [ ] Check the OG preview (`/opengraph-image`) in a social debugger.
