# Crionix Frontend

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4, with shadcn/ui built on
Base UI (`@base-ui/react`, not Radix).

## Getting started

```bash
npm install
npm run dev
```

Set the backend origin in `.env.local`:

```
BACKEND_URL=https://creionix.vercel.app          # used by next.config.ts rewrites + server fetches
NEXT_PUBLIC_API_BASE_URL=/api/v1                 # browser calls go through the same-origin rewrite
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

## Structure

```
app/                  routes (public pages + /admin dashboard)
components/
  layout/             shared layout shells
  sections/           page sections
  admin/              admin-only components
  public/             public site components
  ui/                 shadcn/ui components (generated)
lib/
  api.ts              browser HTTP client (envelope unwrapping)
  server-api.ts       server-side fetch helper
  api/                per-resource API modules
  data/               static/derived data helpers
  types.ts            API + domain types
types/                shared TypeScript types
hooks/                reusable hooks
```

## UI components

Add components with the shadcn CLI so they match the `base-nova` (Base UI) style:

```bash
npx shadcn@latest add <component>
```

Base UI primitives compose through a `render` prop instead of Radix's `asChild`:

```tsx
<SheetTrigger render={<Button variant="outline" />}>Open</SheetTrigger>
```

Note: `form` is not published for the `base-nova` style. Use the `field` primitives
(`Field`, `FieldLabel`, `FieldError`, `FieldGroup`) with `react-hook-form` instead.

## API contract

See `../API_CONTRACT.md` for routes, request/response shapes, auth, and backend quirks.
