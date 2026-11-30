# Crionix Frontend Plan

Source of truth: `crionix_backend-main` (Express 5 + Prisma 7 + TypeScript).
Target: `crionix-frontend` (Next.js 16.4.6 App Router, React 19, shadcn `base-nova` / Base UI, Tailwind v4).
**This document is a schema/route contract only — no app code is written yet.**

---

## 0. Backend fundamentals

| Item | Value |
| --- | --- |
| Base URL | `/api/v1` |
| Content type | `application/json` for all routes except `POST /projects` (multipart) |
| Success envelope | `{ "response": { "success": true, "statusCode": 200, "message": "...", "data": ... } }` |
| Error envelope (flat) | `{ "success": false, "statusCode": 401, "name": "AppError", "message": "...", "error"?: ..., "stack"?: ... }` |
| Unknown route | `{ "message": "Route not found", "path": "/api/v1/foo", "date": "2026-..." }` |
| Auth transport | `accessToken` cookie **or** `Authorization: Bearer <token>` |
| Protected routes | **Only** `POST /api/v1/admin/reset-password` |
| Real HTTP status | Every response's real HTTP status equals the `statusCode` in the body |

Backend CORS is configured as `origin: config.backendUrl` (the `BACKEND_URL` env var, which is the *backend's own* deployed URL) with `credentials: true` — **not** the frontend origin. See quirk Q3.

---

## 1. Full API table

`Auth` column: `public` = no middleware, reachable by anyone (`checkAuth` is absent).

| # | Method | Path | Body / Query | Auth | Success | `response.data` shape |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/api/v1/` | — | public | 200 | **Unwrapped/flat** health object `{ success, statusCode, message, data: { name, environment }, author }` |
| 2 | GET | `/api/v1/service` | — | public | 200 | `Service[]` (no `pricing`) |
| 3 | GET | `/api/v1/service/:serviceId` | query: `type` or `pricingType` = `BASIC\|STANDARD\|PREMIUM` (case-insensitive, default `BASIC`) | public | 200 | `Service & { pricing: Pricing[] }` — `pricing` filtered to **exactly one** tier (`[]` if that tier doesn't exist) |
| 4 | POST | `/api/v1/service` | `CreateServiceBody` | **public** | 201 | `Service & { pricing: Pricing[] }` (all tiers created) |
| 5 | GET | `/api/v1/projects` | query: `category?` (case-insensitive exact), `isFeatured?` (`"true"\|"false"`), `serviceId?` (uuid), `searchTerm?` (title/category/description contains) | public | 200 | `Project[]` with `service: { id, title }`, ordered `createdAt` desc |
| 6 | GET | `/api/v1/projects/:projectId` | — | public | 200 | `Project & { service: { id, title, subTitle } }` |
| 7 | POST | `/api/v1/projects` | **multipart/form-data**: file field `image` + text field `data` = JSON string of `CreateProjectBody` | **public** | 201 | `Project` (no `service` relation) |
| 8 | POST | `/api/v1/contacts` | `CreateContactBody` | public | **200** (not 201) | `ContactMessage` |
| 9 | GET | `/api/v1/contacts` | query: `status?` (comma-separated, e.g. `UNREAD,READ`), `searchTerm?` (name/email/subject/message) | **public** | 200 | `ContactMessage[]`, ordered `createdAt` desc |
| 10 | GET | `/api/v1/contacts/:messageId` | — | public | 200 | `ContactMessage` |
| 11 | PATCH | `/api/v1/contacts/:messageId` | `{ status: "UNREAD"\|"READ"\|"ARCHIVED" }` | **public** | 200 | `ContactMessage` (idempotent: same status returns unchanged record) |
| 12 | POST | `/api/v1/admin/login` | `{ email, password }` | public | 200 | `LoginData = { accessToken, refreshToken }` + sets `accessToken` / `refreshToken` cookies |
| 13 | POST | `/api/v1/admin/reset-password` | `{ currentPassword, newPassword }` | **protected** `ADMIN` | 200 | `Admin` (`{ id, email, role, createdAt, updatedAt }`, no password) |

Routes that **do not exist** (do not call them):
- `DELETE /contacts/:id` — controller stub with empty body, not registered.
- `PATCH/PUT/DELETE /service/:id`, `/projects/:id` — no update/delete routes.
- `GET /admin/me`, `POST /admin/logout`, `POST /admin/refresh` — none.
- Any `/project-inquiry` route — `ProjectInquiry` Prisma model exists with **no module/route**.

### Request bodies

```ts
// 4) POST /api/v1/service
interface CreateServiceBody {
  title: string;              // non-empty, trimmed
  subTitle: string;           // non-empty, trimmed
  description: string;        // non-empty, trimmed
  whatsIncluded: string[];    // min 1, each non-empty
  projectExamples: string[];  // min 1, each non-empty
  pricing: {
    type: PricingType;        // unique per array
    prices: number;           // > 0, <= 99999999.99
    description: string;      // non-empty
    deliveryTime: number;     // int, >= 1
    revision: number;         // int, >= -1  (-1 = unlimited)
  }[];                        // min 1
}

// 7) POST /api/v1/projects — JSON goes inside form field `data`
interface CreateProjectBody {
  title: string;              // non-empty
  category: string;           // non-empty
  description: string;        // non-empty
  duration: number;           // positive int (accepts numeric string)
  isFeatured: boolean;        // accepts "true"/"false"; defaults false
  serviceId: string;          // uuid of existing Service
}
// multipart fields: `image` (File, mimetype must start with "image/"), `data` (JSON.stringify of above)

// 8) POST /api/v1/contacts
interface CreateContactBody {
  name: string;
  email: string;
  subject?: string;           // optional; stored as null when omitted
  message: string;
}
// NOTE: no validation middleware on this route (contact.validation.ts is empty)

// 11) PATCH /api/v1/contacts/:messageId
interface UpdateContactStatusBody {
  status: "UNREAD" | "READ" | "ARCHIVED";  // NEVER send REPLIED (see Q6)
}

// 12) POST /api/v1/admin/login
interface LoginBody { email: string; password: string; }

// 13) POST /api/v1/admin/reset-password
interface ResetPasswordBody {
  currentPassword: string;
  newPassword: string;        // >= 6 chars, must differ from currentPassword
}
```

### Validation error behavior

Zod validation failures produce a **flat error** with `statusCode: 400`, `name: "ZodError"`, and `message` = all issue messages joined by `", "`. Non-UUID `serviceId`/`projectId` params also yield 400, not 404.

Specific error codes per route:
- `POST /admin/login`: 404 `"Admin with the email not found."` (unknown email) / 401 `"Invalid Credentials"` (wrong password).
- `GET /service/:id`, `GET /projects/:id`: 404 when the record is missing.
- `GET /contacts/:id`: 404 when missing.
- `PATCH /contacts/:id`: 400 for unknown status; **400 "Cannot change the status of an already replied message"** when `REPLIED` is sent (misleading; it is not about an already-replied message).
- `POST /projects`: 400 if `image` missing (`"Project image is required."`), 400 if mimetype is not `image/*`, 404 if `serviceId` doesn't exist.
- All 5xx in production are masked to `name: "Internal Server Error"`, `message: "Internal Server Error"`.

---

## 2. Exact TypeScript interfaces

Put these in `lib/types.ts` (or `types/api.ts`). Dates are JSON strings; `Pricing.prices` is a string.

```ts
// ---------- Enums (string unions mirror prisma/schema/enum.prisma) ----------
export type PricingType = "BASIC" | "STANDARD" | "PREMIUM";
export const PRICING_TYPES = ["BASIC", "STANDARD", "PREMIUM"] as const;

export type ContactMessageStatus = "UNREAD" | "READ" | "ARCHIVED" | "REPLIED";
/** Statuses the UI may offer in PATCH /contacts/:id (REPLIED is rejected — see Q6). */
export const EDITABLE_CONTACT_STATUSES = ["UNREAD", "READ", "ARCHIVED"] as const;

export type AdminRole = "ADMIN";
export const ADMIN_ROLES = ["ADMIN"] as const;

// ---------- Pricing ----------
export interface Pricing {
  id: string;
  serviceId: string;
  type: PricingType;
  /** Prisma Decimal(10,2) serialized as a string. Use Number(prices). */
  prices: string;
  description: string;
  deliveryTime: number; // days
  revision: number;     // -1 = unlimited
  createdAt: string;
  updatedAt: string;
}

// ---------- Service ----------
/** Shape returned by GET /service (list) — no pricing. */
export interface Service {
  id: string;
  title: string;
  subTitle: string;
  description: string;
  whatsIncluded: string[];
  projectExamples: string[];
  createdAt: string;
  updatedAt: string;
}

/** GET /service/:id and POST /service include pricing (exactly what was created / one requested tier). */
export interface ServiceWithPricing extends Service {
  pricing: Pricing[];
}

// ---------- Project ----------
/** Minimal service ref on GET /projects (list). */
export interface ProjectServiceRef {
  id: string;
  title: string;
}

/** Richer service ref on GET /projects/:id. */
export interface ProjectServiceDetailRef extends ProjectServiceRef {
  subTitle: string;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  duration: number;
  /** Cloudinary secure_url — use this as <img src>. */
  imageUrl: string;
  /** MISNAMED: actually the Cloudinary public_id, NOT a URL (see Q4). */
  imagePublicUrl: string;
  isFeatured: boolean;
  serviceId: string;
  createdAt: string;
  updatedAt: string;
  service?: ProjectServiceRef | ProjectServiceDetailRef;
}

/** POST /projects returns a bare Project with no `service` relation. */
export type CreatedProject = Omit<Project, "service">;

// ---------- ContactMessage ----------
export interface ContactMessage {
  id: string;            // uuid
  name: string;
  email: string;
  subject: string | null; // null when omitted on create
  message: string;
  status: ContactMessageStatus;
  createdAt: string;
  updatedAt: string;
}

// ---------- Admin ----------
export interface Admin {
  id: number;            // Int, not uuid (single-admin model, default 1)
  email: string;
  role: AdminRole;
  createdAt: string;
  updatedAt: string;
}

/** Payload returned by POST /admin/login. */
export interface LoginData {
  accessToken: string;
  refreshToken: string;
}

/** Decoded JWT payload (access token) — client-side session only. */
export interface AccessTokenPayload {
  userId: number;
  email: string;
  role: AdminRole;
  iat: number;
  exp: number;
}

// ---------- Envelope helpers ----------
export interface ApiSuccessResponse<T> {
  response: {
    success: true;
    statusCode: number;
    message: string;
    data?: T;             // omitted when the handler passes no data
  };
}

export interface ApiErrorResponse {
  success: false;         // NOTE: flat, NOT wrapped in `response`
  statusCode: number;
  name: string;           // "AppError" | "ZodError" | "Internal Server Error" | Prisma error name
  message: string;
  error?: unknown;        // dev only
  stack?: string;         // dev only
}

export interface RouteNotFoundResponse {
  message: string;        // "Route not found"
  path: string;
  date: string;
}

export type ApiEnvelope<T> = ApiSuccessResponse<T> | ApiErrorResponse | RouteNotFoundResponse;
```

---

## 3. Response-envelope unwrapping rule

Every `/api/v1` business response is **double-keyed**: the payload lives under the top-level `response` key. Errors are the exception — they are **flat** at the top level; the unknown-route 404 is a third shape.

Canonical `lib/api/client.ts` rule:

```ts
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public name: string,
    message: string,
    public detail?: unknown,
  ) { super(message); }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: { Accept: "application/json", ...(init?.headers ?? {}) },
  });

  const body = await res.json().catch(() => null);

  // 1) Success: unwrap exactly one level.
  if (body && typeof body === "object" && "response" in body) {
    const env = (body as ApiSuccessResponse<T>).response;
    if (env.success) return env.data as T;          // may be undefined
    throw new ApiError(env.statusCode, "Error", env.message);
  }

  // 2) Flat error: { success:false, statusCode, name, message }
  if (body && body.success === false) {
    throw new ApiError(body.statusCode, body.name, body.message, body.error);
  }

  // 3) Unknown route: { message, path, date } with no success field
  if (body && "path" in body && "date" in body) {
    throw new ApiError(404, "NotFound", body.message ?? "Route not found");
  }

  // 4) Non-JSON / empty response.
  if (!res.ok) throw new ApiError(res.status, "HttpError", `Request failed (${res.status})`);
  return undefined as T;
}
```

Rules in words:
1. **Never** read `data` from the top level on success — it is always `json.response.data`.
2. `json.response.data` may be **absent** for endpoints that pass no data (none of the current ones do, but the helper omits it).
3. On failure, **do not** look inside `response` — read `json.message` / `json.statusCode` / `json.name` at the top level.
4. `json.response.success === false` is effectively unreachable because `sendResponse` is only used on success paths; still handle it defensively.
5. Unknown-route responses have **no `success` field**: detect them by `message` + `path` + `date`.
6. Use the body `statusCode`, falling back to `res.status`; they normally match.
7. `GET /api/v1/` (root health) is **not** wrapped — the only exception. Don't route it through the unwrapper, or special-case it.

---

## 4. Proposed file/folder tree

No `src/`; `@/*` → `./*`. shadcn aliases: `@/components`, `@/components/ui`, `@/lib`, `@/hooks`. Only `components/ui/button.tsx` exists today; all other `ui/*` components must be added via the shadcn CLI.

```
crionix-frontend/
├── app/
│   ├── layout.tsx                       # exists (ThemeProvider already wired)
│   ├── globals.css                      # exists
│   ├── page.tsx                         # landing (replace placeholder)
│   ├── error.tsx                        # global error boundary
│   ├── not-found.tsx                    # 404 page
│   ├── loading.tsx
│   ├── (public)/
│   │   ├── layout.tsx                   # SiteHeader + SiteFooter
│   │   ├── services/
│   │   │   ├── page.tsx                 # GET /service
│   │   │   └── [serviceId]/page.tsx     # GET /service/:id (tier tabs)
│   │   ├── projects/
│   │   │   ├── page.tsx                 # GET /projects (+ filters)
│   │   │   └── [projectId]/page.tsx     # GET /projects/:id
│   │   └── contact/
│   │       └── page.tsx                 # POST /contacts
│   └── admin/
│       ├── layout.tsx                   # admin chrome; NO auth guard (client gate is inside)
│       ├── login/page.tsx               # POST /admin/login
│       ├── (dashboard)/
│       │   ├── layout.tsx               # AdminGate + AdminNav (client component)
│       │   ├── page.tsx                 # dashboard overview (compose count queries)
│       │   ├── contacts/
│       │   │   ├── page.tsx             # GET /contacts + status filter
│       │   │   └── [messageId]/page.tsx # GET /contacts/:id + PATCH status
│       │   ├── services/
│       │   │   └── new/page.tsx         # POST /service (multi-tier form)
│       │   ├── projects/
│       │   │   └── new/page.tsx         # POST /projects (multipart)
│       │   └── settings/
│       │       └── page.tsx             # POST /admin/reset-password
│       └── …                            # no /admin/me, no logout route
├── components/
│   ├── theme-provider.tsx               # exists
│   ├── ui/                              # shadcn base-nova components
│   │   ├── button.tsx                   # exists
│   │   ├── input.tsx / textarea.tsx
│   │   ├── card.tsx / badge.tsx
│   │   ├── dialog.tsx / sheet.tsx
│   │   ├── select.tsx / tabs.tsx
│   │   ├── table.tsx
│   │   ├── form.tsx (or field primitives)
│   │   ├── skeleton.tsx / sonner.tsx
│   │   └── alert.tsx
│   ├── public/
│   │   ├── site-header.tsx
│   │   ├── site-footer.tsx
│   │   ├── hero.tsx
│   │   ├── service-card.tsx
│   │   ├── pricing-tiers.tsx            # Number(prices) + revision -1 handling
│   │   ├── project-card.tsx             # uses imageUrl only
│   │   ├── project-filters.tsx
│   │   └── contact-form.tsx
│   └── admin/
│       ├── admin-gate.tsx               # client auth guard
│       ├── admin-nav.tsx
│       ├── stat-card.tsx
│       ├── contact-table.tsx
│       ├── contact-status-select.tsx    # only UNREAD/READ/ARCHIVED
│       ├── service-form.tsx             # repeatable pricing tiers
│       ├── project-form.tsx             # FormData + JSON `data`
│       └── reset-password-form.tsx
├── hooks/
│   ├── use-auth.ts                      # token in localStorage, hydrate, exp check
│   ├── use-debounce.ts                  # searchTerm inputs
│   └── use-mounted.ts
├── lib/
│   ├── utils.ts                         # exists (cn)
│   ├── types.ts                         # §2 interfaces + enums (single source)
│   ├── constants.ts                     # nav items, status labels, tier order
│   ├── format.ts                        # currency, date, revision/-1, decimal
│   ├── validators.ts                    # zod schemas mirroring backend
│   └── api/
│       ├── client.ts                    # §3 envelope unwrap + ApiError
│       ├── auth.ts                      # token store, Authorization header, JWT decode
│       ├── services.ts                  # listServices, getService, createService
│       ├── projects.ts                  # listProjects, getProject, createProject
│       ├── contacts.ts                  # createContact, listContacts, getContact, patchStatus
│       └── admin.ts                     # login, resetPassword
├── next.config.ts                       # add rewrites() proxy (see Q3)
├── components.json                      # exists
└── .env.local                           # NEXT_PUBLIC_API_BASE_URL / BACKEND_URL (not committed)
```

Server vs client:
- Public pages are **server components** fetching on the server (no CORS, no token).
- `admin/*` are **client components** (token lives in `localStorage` / memory).
- Use `next/navigation` (`useRouter`, `redirect`) and `next/link`.
- Before writing UI, read `node_modules/next/dist/docs/` per `AGENTS.md` — Next 16.4.6 differs from older App Router docs (params/searchParams are async, `revalidate`/caching changes, etc.).

Suggested `next.config.ts` addition (does not modify the backend):

```ts
async rewrites() {
  return [
    { source: "/api/v1/:path*", destination: `${process.env.BACKEND_URL}/api/v1/:path*` },
  ];
}
```
Then the browser hits same-origin `/api/v1/*`, which sidesteps the backend's incorrect CORS origin.

---

## 5. Known backend quirks / bugs to work around

**Q1 — Login cookies are effectively unusable.**
`admin.controller.ts` sets both cookies with `sameSite: "none", secure: false`. Browsers reject `SameSite=None` cookies that aren't `Secure`, so the cookie `checkAuth` path will likely never work in a real browser. **Workaround:** take `accessToken` from `response.data.accessToken`, persist it yourself, and send `Authorization: Bearer <token>` on every protected call. Treat the cookie as a bonus only.

**Q2 — No session endpoints.**
There is no `/me`, `/logout`, or `/refresh`. The only protected call (`reset-password`) is the only way to prove a token is valid. **Workaround:** decode the JWT client-side for `userId`/`email`/`role`/`exp`, treat `exp` as the session end, and on any 401 clear the stored token and redirect to `/admin/login`. `refreshToken` is issued but there is **no endpoint to use it** — ignore it (or store it, unused).

**Q3 — CORS origin points at the wrong app.**
`cors({ origin: config.backendUrl })` uses `BACKEND_URL` (the backend's own deployed URL, per `.env.example` `https://creionix.vercel.app`), not the frontend origin. With `credentials: true`, cross-origin calls from the frontend will be blocked. **Workaround:** use the Next.js rewrite proxy above and call same-origin `/api/v1/*`, or set `BACKEND_URL` to the frontend origin on the server (config change, out of scope here). Never rely on credentialed cross-origin fetches.

**Q4 — `imageUrl` and `imagePublicUrl` are swapped.**
On `Project`, `imageUrl` = Cloudinary `secure_url` (the real image URL) and `imagePublicUrl` = Cloudinary `public_id` (an identifier). **Workaround:** always render `project.imageUrl`; never use `imagePublicUrl` as an `<img src>`. Type comments in §2 mark this.

**Q5 — `Pricing.prices` is a Decimal serialized as a string.**
It arrives as `"1250.00"`, not a number. **Workaround:** keep `prices: string` in the type and wrap display with `Number(pricing.prices)` / `Intl.NumberFormat`. Never do arithmetic on the raw string. Also handle `revision === -1` as "Unlimited".

**Q6 — `PATCH /contacts/:id` rejects `REPLIED`.**
`REPLIED` is in the enum and passes the "valid status" check, but the service then throws `400 "Cannot change the status of an already replied message"` (misleading text — it forbids *setting* REPLIED). **Workaround:** never render or submit `REPLIED`. UI status options = `UNREAD | READ | ARCHIVED` only (see `EDITABLE_CONTACT_STATUSES`). Display an existing `REPLIED` value read-only if any row has it.

**Q7 — `POST /contacts` has no validation and returns 200.**
`contact.validation.ts` is empty and the route has no `validateRequest`. Missing fields cause a Prisma error (`400 "You have provided incorrect field type or missing fields"`), and the success status is 200, not 201. **Workaround:** validate the form client-side (zod) before submitting, and don't branch UI on `status === 201`.

**Q8 — Contact email is sent synchronously after insert; failures leave an orphan record.**
`createContactMessage` inserts first, then `sendEmail`. If SMTP fails, the API returns 500 **but the message is already saved**. **Workaround:** on a 5xx from `POST /contacts`, show a "message may have been received, but the email notification failed" state rather than inviting a blind resend that duplicates rows. No idempotency key exists.

**Q9 — `POST /projects` is multipart with a JSON string field.**
It requires `multer` field `image` plus `data` = `JSON.stringify({...})`. A plain JSON or `application/json` request fails validation. **Workaround:**
```ts
const fd = new FormData();
fd.append("image", file);
fd.append("data", JSON.stringify({ title, category, description, duration, isFeatured, serviceId }));
// do NOT set Content-Type; the browser adds the multipart boundary
```
`duration` may be sent as a number; the backend also accepts a numeric string. `isFeatured` accepts a real boolean or `"true"/"false"`.

**Q10 — Write endpoints are unauthenticated.**
`POST /service`, `POST /projects`, all contact routes, and `GET /projects`/`GET /service` have no `checkAuth`; anyone can create services/projects or read all messages. **Workaround:** gate the admin UI client-side and document this as a backend security gap. Do not assume the API enforces admin-only behavior.

**Q11 — `GET /service/:id` returns only one pricing tier.**
It filters `pricing` to `type=<tier>` (default `BASIC`) and `take: 1`, so `pricing` is a single-element array (or empty if that tier is missing). It is **not** the full price list. `GET /service` returns no pricing at all. **Workaround:** for a full pricing table, call the detail endpoint up to three times (`?type=BASIC|STANDARD|PREMIUM`) in parallel and merge, or only show the selected tier via a tab UI. There is no "all pricing" endpoint.

**Q12 — No pagination or server-side sorting controls.**
`GET /contacts` and `GET /projects` return all rows (fixed `createdAt desc`). **Workaround:** paginate/filter client-side; keep `searchTerm` optional and debounced. With large data, this will get heavy — flag for a backend enhancement.

**Q13 — Error shapes are inconsistent.**
Success is nested (`response.*`), application errors are flat (`success:false`, no `response`), and unknown routes are `{message,path,date}`. **Workaround:** exactly the three-branch parsing in §3. Also note 5xx messages are masked to `"Internal Server Error"` in production, so don't parse specific 5xx text.

**Q14 — UUID params are validated but record IDs aren't uniformly.**
`/service/:serviceId` and `/projects/:projectId` validate UUID (400 on malformed). `/contacts/:messageId` does **not** validate — a malformed id just yields 404. **Workaround:** still validate UUIDs client-side before fetching; map 400 and 404 to the same "not found" UI for detail pages.

**Q15 — Single-admin model.**
`Admin.id` is `Int @default(1)` and seeding is hard-coded to id `1`; role is always `ADMIN`. There is no registration or multi-user management. **Workaround:** no "create admin" UI; only login + reset password. `Admin.id` in the frontend type is `number`.

**Q16 — `ProjectInquiry` is dead schema.**
The model and `ProjectInquiryStatus` enum exist, but no module/route/controller references them. **Workaround:** do not build an inquiry form against a nonexistent endpoint; omit it from scope or ship it as UI-only with a clear TODO.

**Q17 — Root health route is not enveloped and reports a hard-coded "Development".**
`GET /` returns a flat object (no `response` wrapper) and always says `environment: "Development"`. **Workaround:** don't use it as a readiness probe in the client beyond a connectivity check; special-case it in the API client.

**Q18 — `checkAuth` accepts a bare Authorization header.**
If the header doesn't start with `Bearer `, the whole header value is used as the token. **Workaround:** always send the `Bearer ` prefix, or tokens containing odd values could be misparsed.

---

## 6. Environment & integration notes

- Add `.env.local` (gitignored):
  - `BACKEND_URL=http://localhost:5000` — used by `next.config.ts` rewrites and server-side fetches.
  - `NEXT_PUBLIC_API_BASE_URL=/api/v1` — used by the browser client (same-origin, proxied).
- Client calls always use the same-origin base (`/api/v1`) so cookies/credentials work and CORS is bypassed.
- Server components call `BACKEND_URL + "/api/v1"` directly (no proxy needed server-side).
- `cache: "no-store"` for admin data; for public pages choose an appropriate Next 16 cache policy (read the bundled docs first).
- All `shadcn` components must be added with the CLI to match `base-nova` / Base UI (do not hand-write Base UI wrappers).
- Money: format `Number(pricing.prices)`; dates: format `createdAt`/`updatedAt` ISO strings with `Intl.DateTimeFormat`.
