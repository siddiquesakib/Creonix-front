# Crionix API Contract

Describes the backend **exactly as it exists** (`crionix_backend-main`: Express 5, Prisma 7, PostgreSQL). No backend changes are proposed. Source of truth: `src/app.ts`, `src/modules/**`, `src/middlewares/**`, `src/utility/**`, `src/config/config.ts`, `prisma/schema/*.prisma`, `.env.example`, `vercel.json`.

---

## 1. Base URL, env, CORS, auth

### Base URL & port

| Item | Value |
| --- | --- |
| Port | `process.env.PORT`; falls back to `5000` if unset (`src/server.ts`). `.env.example` uses `5000`. |
| Local base | `http://localhost:5000` |
| Deployed base | `https://creionix.vercel.app` (`BACKEND_URL` in `.env.example`) |
| Route prefix | **`/api/v1`** for every business route |
| Health route | **`GET /`** — at the server root, *not* under `/api/v1` |
| Build/deploy | Vercel runs `dist/server.js` (built by `tsup` from `src/server.ts`); `vercel.json` routes all paths to it. |

Mount points (`src/app.ts`):

```
/api/v1/contacts  -> ContactRouter
/api/v1/admin     -> AdminRouter
/api/v1/service   -> ServiceRouter
/api/v1/projects  -> ProjectRouter
```

### Required env vars

Read by `src/config/config.ts` and used at boot (`src/server.ts` must connect DB, pass `transporter.verify()`, then seed the admin, or the process exits):

| Var | Used for |
| --- | --- |
| `PORT` | HTTP port (default `5000`) |
| `NODE_ENV` | `development` exposes `error`/`stack` in error JSON; anything else masks 5xx text |
| `BACKEND_URL` | Backend's own public URL (in `.env.example`) |
| `FRONTEND_URL` | **CORS allowed origin** (default `http://localhost:3000`) |
| `DATABASE_URL` | Postgres URL for Prisma (`@prisma/adapter-pg`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seed credentials for the single admin |
| `BCRYPT_SALT_ROUND` | bcrypt salt rounds (`Number(...)`) |
| `SMTP_USER`, `SMTP_PASSWORD` | Gmail SMTP; `transporter.verify()` must succeed at boot |
| `JWT_ACCESS_SECRET`, `JWT_ACCESS_EXPIRATION` | Access token signing + lifetime (fallback name `JWT_EXPIRATIION`) |
| `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRATION` | Refresh token signing + lifetime (fallback name `JWT_EXPIRATION`) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_SECRET_KEY` | Image upload for projects |

### CORS (as configured)

```ts
app.use(cors({
  origin: config.frontendUrl || "http://localhost:3000", // single origin string
  credentials: true,                                     // sets Access-Control-Allow-Credentials
}))
```

- Allowed origin is the single value of **`FRONTEND_URL`** (`.env.example`: `http://localhost:3000`).
- Note: `credentials` is the `cors` package's `credentials` option, so credentialed cross-origin requests are permitted — but see cookie quirks in §5.
- Only one origin is allowed (a string, not a list).

### Auth model

Two accepted transports, checked in this order by `checkAuth` (`src/middlewares/checkAuth.ts`):

1. **Cookie** `accessToken` (read via `cookie-parser`), else
2. **Header** `Authorization: Bearer <token>` — if the header does **not** start with `Bearer `, the entire header value is treated as the token.

Details:

| Item | Value |
| --- | --- |
| Token type | JWT (`jsonwebtoken`), signed with `JWT_ACCESS_SECRET` |
| Access token lifetime | `JWT_ACCESS_EXPIRATION` (`.env.example`: `1d`) |
| Refresh token lifetime | `JWT_REFRESH_EXPIRATION` (`.env.example`: `7d`) |
| Cookie names | `accessToken`, `refreshToken` |
| Cookie attrs (login) | `accessToken`: `httpOnly`, `sameSite: "none"`, `secure: false`, `maxAge: 24h`. `refreshToken`: same but `maxAge: 7d`. |
| JWT payload | `{ userId: number, email: string, role: "ADMIN" }` (+ `iat`, `exp`) |
| Verification | On every protected call the admin row `id === userId` must still exist; role must satisfy the route's required roles (`ADMIN`). |
| Refresh endpoint | **None.** `refreshToken` is issued but no route consumes it. |

Protected routes use `checkAuth(AdminRole.ADMIN)`. Public routes have no `checkAuth`.

### How to log in

`POST /api/v1/admin/login` with `{ email, password }`:

- Validates the body (zod).
- Looks up `Admin` by email → `404` if not found, `401 "Invalid Credentials"` if bcrypt mismatch.
- Returns `{ accessToken, refreshToken }` in `response.data`.
- Also sets the `accessToken` / `refreshToken` cookies described above.

Use the returned `accessToken` as `Authorization: Bearer <accessToken>` on protected calls (see cookie quirks in §5).

### How an admin user is created

There is **no registration endpoint**. `src/utility/seed.ts#seedAdmin` runs once at server startup:

- Looks up `Admin` with `id = 1`.
- If it exists → `"Admin Already Exists"` (no update).
- If not → creates one row with `email = ADMIN_EMAIL`, `password = bcrypt(ADMIN_PASSWORD, BCRYPT_SALT_ROUND)`.
- `Admin.id` is `Int @default(1)`; the system is single-admin (`role` always `ADMIN`). No create/update/delete admin endpoints.

---

## 2. Routes

**Response envelope (success):** `{ "response": { "success": true, "statusCode": <code>, "message": "...", "data": ... } }`. `data` is omitted when a handler passes none. Real HTTP status always equals `statusCode`.

`Auth` legend: `public` = no middleware; `admin` = `checkAuth(ADMIN)`.

| # | Method | Full path | Auth | Success | `response.data` |
| --- | --- | --- | --- | --- | --- |
| 1 | GET | `/` | public | 200 | flat object (not enveloped) |
| 2 | POST | `/api/v1/contacts` | public | **200** | `ContactMessage` |
| 3 | GET | `/api/v1/contacts` | **admin** | 200 | `ContactMessage[]` |
| 4 | GET | `/api/v1/contacts/:messageId` | **public** | 200 | `ContactMessage` |
| 5 | PATCH | `/api/v1/contacts/:messageId` | **admin** | 200 | `ContactMessage` |
| 6 | POST | `/api/v1/admin/login` | public | 200 | `{ accessToken, refreshToken }` |
| 7 | GET | `/api/v1/admin/me` | **admin** | 200 | `AuthUser` |
| 8 | POST | `/api/v1/admin/reset-password` | **admin** | 200 | `Admin` (no password) |
| 9 | POST | `/api/v1/admin/logout` | public | 200 | *(none)* |
| 10 | GET | `/api/v1/service` | public | 200 | `Service[]` (no pricing) |
| 11 | GET | `/api/v1/service/:serviceId` | public | 200 | `Service & { pricing: Pricing[] }` (one tier) |
| 12 | POST | `/api/v1/service` | **admin** | 201 | `Service & { pricing: Pricing[] }` |
| 13 | GET | `/api/v1/projects` | public | 200 | `Project[]` + `service: { id, title }` |
| 14 | GET | `/api/v1/projects/:projectId` | public | 200 | `Project` + `service: { id, title, subTitle }` |
| 15 | POST | `/api/v1/projects` | **admin** | 201 | `Project` (no `service` relation) |

There are **no** `PUT`/`DELETE`/`PATCH` routes for services or projects, and no `ProjectInquiry` routes.

---

### 1. `GET /` — health

Public, unwrapped (the only non-enveloped JSON).

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Server is Running Successfully",
  "data": { "name": "Crionix - Backend API's", "environment": "Development" },
  "author": { "name": "Saniul Alam", "role": "Full Stack web Developer", "email": "alam2305101576@diu.edu.bd" }
}
```

`environment` is hard-coded to `"Development"` regardless of `NODE_ENV`.

---

### 2. `POST /api/v1/contacts` — create contact message

- **Auth:** public. **No validation middleware** (`contact.validation.ts` is empty).
- **Body (JSON):**

```ts
{
  name: string;     // required
  email: string;    // required
  subject?: string; // optional -> stored as null when omitted
  message: string;  // required
}
```

Prisma enforces `name`, `email`, `message` as non-null. Missing/wrong types surface as `400` "You have provided incorrect field type or missing fields".

- **Side effect:** inserts the row, then **synchronously** renders `src/templates/send-contact-me-email.ejs` and sends mail via Gmail SMTP to `SMTP_USER`. If email fails, the API returns `500` *after* the row is already stored.
- **Success:** **HTTP 200** (not 201), message `"Your Message Send Successfully"`, `data` = created `ContactMessage`.
- **Errors:** `400` invalid/missing fields (Prisma), `500` SMTP/config failure.

Request:

```json
{ "name": "Jane Doe", "email": "jane@example.com", "subject": "Reel edit", "message": "Need a 30s brand reel." }
```

Response (200):

```json
{
  "response": {
    "success": true,
    "statusCode": 200,
    "message": "Your Message Send Successfully",
    "data": {
      "id": "5f0c8e1a-8b8e-4a6f-9d7c-1b2a3c4d5e6f",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "subject": "Reel edit",
      "message": "Need a 30s brand reel.",
      "status": "UNREAD",
      "createdAt": "2026-11-30T10:15:00.000Z",
      "updatedAt": "2026-11-30T10:15:00.000Z"
    }
  }
}
```

---

### 3. `GET /api/v1/contacts` — list messages

- **Auth:** admin.
- **Query params:**
  - `status` — comma-separated, case-insensitive, e.g. `status=unread,read`; each must be `UNREAD|READ|ARCHIVED|REPLIED` (else `400` listing valid values).
  - `searchTerm` — case-insensitive `contains` over `name`, `email`, `subject`, `message`.
- **Ordering:** `createdAt` desc. **No pagination.**
- **Success:** `200`, `"Fetched Messages Successfully"`, `data` = `ContactMessage[]`.
- **Errors:** `400` invalid status, `401` no/invalid token, `403` not admin.

Response (200):

```json
{
  "response": {
    "success": true,
    "statusCode": 200,
    "message": "Fetched Messages Successfully",
    "data": [
      { "id": "5f0c8e1a-...", "name": "Jane Doe", "email": "jane@example.com",
        "subject": "Reel edit", "message": "Need a 30s brand reel.", "status": "UNREAD",
        "createdAt": "2026-11-30T10:15:00.000Z", "updatedAt": "2026-11-30T10:15:00.000Z" }
    ]
  }
}
```

---

### 4. `GET /api/v1/contacts/:messageId` — get one message

- **Auth:** **public** (no middleware).
- **Path param:** `messageId` — trimmed; blank → `400 "Message ID is required"`.
- **Success:** `200`, `"Particular message fetched successfully"`, `data` = `ContactMessage`.
- **Errors:** `404 "Contact message not found"`, `400` blank id.

---

### 5. `PATCH /api/v1/contacts/:messageId` — update status

- **Auth:** admin.
- **Body (JSON):**

```ts
{ status: "UNREAD" | "READ" | "ARCHIVED" | "REPLIED" } // trimmed, uppercased
```

- **Behavior:**
  - Unknown status → `400` listing valid values.
  - Same status as current → returns the record unchanged (no write).
  - If the record is **already `REPLIED`** and you send any other status → `400 "Cannot change the status of an already replied message"`. (`REPLIED` is a terminal state; setting `REPLIED` once is allowed.)
- **Success:** `200`, `"Contact message status updated successfully"`, `data` = updated `ContactMessage`.
- **Errors:** `400` blank/invalid status or replied-locked, `404` not found, `401`/`403` auth.

Request: `{ "status": "READ" }`

Response (200):

```json
{
  "response": {
    "success": true,
    "statusCode": 200,
    "message": "Contact message status updated successfully",
    "data": { "id": "5f0c8e1a-...", "name": "Jane Doe", "email": "jane@example.com",
      "subject": "Reel edit", "message": "Need a 30s brand reel.", "status": "READ",
      "createdAt": "2026-11-30T10:15:00.000Z", "updatedAt": "2026-11-30T10:20:00.000Z" }
  }
}
```

---

### 6. `POST /api/v1/admin/login`

- **Auth:** public.
- **Body (JSON), zod `AdminValidation.loginValidationSchema`:**

```ts
{
  email: string;    // trimmed, non-empty, must be a valid email
  password: string; // non-empty after trim
}
```

- **Success:** `200`, `"Admin Login Successfull"`, `data` = `{ accessToken, refreshToken }`; also sets cookies.
- **Errors:** `400` zod, `404 "Admin with the email not found."`, `401 "Invalid Credentials"`.

Response (200):

```json
{
  "response": {
    "success": true,
    "statusCode": 200,
    "message": "Admin Login Successfull",
    "data": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

---

### 7. `GET /api/v1/admin/me`

- **Auth:** admin.
- **Success:** `200`, `"Admin profile fetched successfully"`, `data` = **`AuthUser`** (from the verified token, not a DB row):

```json
{ "userId": 1, "email": "admin@example.com", "role": "ADMIN" }
```

- **Errors:** `401`, `403`, `404 "Admin not found!"`.

---

### 8. `POST /api/v1/admin/reset-password`

- **Auth:** admin.
- **Body (JSON), zod `AdminValidation.resetPasswordValidationSchema`:**

```ts
{
  currentPassword: string; // non-empty
  newPassword: string;     // trimmed length >= 6, must differ from currentPassword
}
```

- **Behavior:** verifies `currentPassword` with bcrypt (`401 "Current password is incorrect."` on mismatch), hashes `newPassword`, updates row.
- **Success:** `200`, `"Admin Password Reset Successfully"`, `data` = `{ id, email, role, createdAt, updatedAt }` (no `password`).
- **Errors:** `400` zod, `401` wrong current password / unauthenticated, `403` not admin, `404 "Admin not found."`.

---

### 9. `POST /api/v1/admin/logout`

- **Auth:** public (no `checkAuth`).
- **Behavior:** clears `accessToken` and `refreshToken` cookies.
- **Success:** `200`, `"Admin Logged Out Successfully"`, **no `data` key**.

```json
{ "response": { "success": true, "statusCode": 200, "message": "Admin Logged Out Successfully" } }
```

---

### 10. `GET /api/v1/service` — list services

- **Auth:** public. **No query params.**
- **Success:** `200`, `"Services fetched successfully"`, `data` = `Service[]` **without `pricing`**, ordered `createdAt` desc.

---

### 11. `GET /api/v1/service/:serviceId` — service detail (one pricing tier)

- **Auth:** public. **Rate-limit:** none.
- **Path param:** `serviceId` — must be a UUID (zod `uuid`), else `400 "Invalid service ID format."`.
- **Query params:** `type` **or** `pricingType` = `BASIC|STANDARD|PREMIUM` (case-insensitive; uppercased). If both are sent and differ → `400 "Conflicting pricing types provided in query parameters."`. Default when absent: `BASIC`.
- **Behavior:** returns the service with `pricing` filtered to **exactly that one tier** (`take: 1`), so `pricing` is a 0- or 1-element array.
- **Success:** `200`, `"Service fetched successfully"`, `data` = `Service & { pricing: Pricing[] }`.
- **Errors:** `400` bad uuid/query, `404 "Service not found"`.

Response (200, `?type=PREMIUM`):

```json
{
  "response": {
    "success": true, "statusCode": 200, "message": "Service fetched successfully",
    "data": {
      "id": "0b7d2c4e-1f2a-4b8c-9d3e-5a6b7c8d9e0f",
      "title": "Motion Design", "subTitle": "Story-driven animation",
      "description": "Full motion package.",
      "whatsIncluded": ["Concept board", "Storyboard"], "projectExamples": ["Brand reel"],
      "createdAt": "2026-11-01T08:00:00.000Z", "updatedAt": "2026-11-01T08:00:00.000Z",
      "pricing": [
        { "id": "9c8b7a6d-...", "serviceId": "0b7d2c4e-...", "type": "PREMIUM",
          "prices": "2400", "description": "Full package", "deliveryTime": 21,
          "revision": -1, "createdAt": "2026-11-01T08:00:00.000Z", "updatedAt": "2026-11-01T08:00:00.000Z" }
      ]
    }
  }
}
```

> `prices` is a Prisma `Decimal` serialized to JSON as a **string** with trailing zeros trimmed (`"1250.00"` → `"1250"`).

---

### 12. `POST /api/v1/service` — create service

- **Auth:** **admin.**
- **Body (JSON), zod `ServiceValidation.createServiceValidationSchema`:**

```ts
{
  title: string;              // non-empty, trimmed
  subTitle: string;           // non-empty, trimmed
  description: string;        // non-empty, trimmed
  whatsIncluded: string[];    // min 1; each non-empty
  projectExamples: string[];  // min 1; each non-empty
  pricing: {                  // min 1; `type` must be unique per array
    type: "BASIC" | "STANDARD" | "PREMIUM";
    prices: number;           // finite, > 0, <= 99999999.99
    description: string;      // non-empty
    deliveryTime: number;     // integer, > 0
    revision: number;         // integer, >= -1  (-1 = unlimited)
  }[]
}
```

- **Success:** `201`, `"Service created successfully"`, `data` = `Service & { pricing: Pricing[] }` (all tiers).
- **Errors:** `400` zod (incl. duplicate pricing `type`), `401`/`403` auth.

Request:

```json
{
  "title": "Motion Design", "subTitle": "Story-driven animation",
  "description": "Full motion package.",
  "whatsIncluded": ["Concept board", "Storyboard"],
  "projectExamples": ["Brand reel"],
  "pricing": [
    { "type": "BASIC", "prices": 800, "description": "Starter", "deliveryTime": 7, "revision": 1 },
    { "type": "PREMIUM", "prices": 2400, "description": "Full package", "deliveryTime": 21, "revision": -1 }
  ]
}
```

---

### 13. `GET /api/v1/projects` — list projects

- **Auth:** public.
- **Query params:**
  - `category` — non-empty; case-insensitive **exact** match.
  - `isFeatured` — `"true"` / `"false"`; other values → `400 "isFeatured must be a boolean (true or false)."`
  - `serviceId` — UUID, else `400 "Invalid service ID format."`
  - `searchTerm` — case-insensitive `contains` over `title`, `category`, `description`.
- **Ordering:** `createdAt` desc. **No pagination.**
- **Success:** `200`, `"Projects fetched successfully"`, `data` = `Project[]`, each with `service: { id, title }`.

---

### 14. `GET /api/v1/projects/:projectId` — project detail

- **Auth:** public.
- **Path param:** `projectId` — UUID, else `400 "Invalid project ID format."`.
- **Success:** `200`, `"Project fetched successfully"`, `data` = `Project` with `service: { id, title, subTitle }`.
- **Errors:** `400` bad uuid, `404 "Project not found"`.

---

### 15. `POST /api/v1/projects` — create project (**multipart**)

- **Auth:** **admin.**
- **Content-Type:** `multipart/form-data`.
- **Multipart fields:**
  - `image` — **File**, required. Mimetype must start with `image/` (`400 "Uploaded file must be an image."` if not; `400 "Project image is required."` if absent). Uploaded to Cloudinary folder `projects` (`imageUrl` = `secure_url`, `imagePublicUrl` = `public_id`). No multer size/type limit is configured; it uses memory storage.
  - `data` — **string** = `JSON.stringify(CreateProjectBody)`. `parseFormDataJson` replaces `req.body` with `JSON.parse(req.body.data)` (invalid JSON → `400 "Invalid JSON in 'data' field."`).
- **`data` JSON shape, zod `ProjectValidation.createProjectValidationSchema`:**

```ts
{
  title: string;       // non-empty, trimmed
  category: string;    // non-empty, trimmed
  description: string; // non-empty, trimmed
  duration: number;    // number OR numeric string -> positive integer (> 0)
  isFeatured: boolean; // boolean OR "true"/"false"; optional, default false
  serviceId: string;   // UUID of an existing Service
}
```

- **Success:** `201`, `"Project created successfully"`, `data` = `Project` (no `service` relation).
- **Errors:** `400` missing/non-image `image`, invalid JSON/body, bad `serviceId` uuid; `404 "Service not found."`; `502` Cloudinary upload failure; `401`/`403` auth.

FormData:

```ts
const fd = new FormData()
fd.append("image", file)
fd.append("data", JSON.stringify({
  title: "Nike Launch Reel", category: "Brand", description: "30s hero reel.",
  duration: 30, isFeatured: true, serviceId: "0b7d2c4e-1f2a-4b8c-9d3e-5a6b7c8d9e0f",
}))
// do NOT set Content-Type manually
```

Response (201):

```json
{
  "response": {
    "success": true, "statusCode": 201, "message": "Project created successfully",
    "data": {
      "id": "7a1b2c3d-4e5f-4a6b-8c9d-0e1f2a3b4c5d",
      "title": "Nike Launch Reel", "category": "Brand", "description": "30s hero reel.",
      "duration": 30,
      "imageUrl": "https://res.cloudinary.com/demo/image/upload/v173.../projects/abc123.jpg",
      "imagePublicUrl": "projects/abc123",
      "isFeatured": true,
      "serviceId": "0b7d2c4e-1f2a-4b8c-9d3e-5a6b7c8d9e0f",
      "createdAt": "2026-11-30T11:00:00.000Z", "updatedAt": "2026-11-30T11:00:00.000Z"
    }
  }
}
```

---

## 3. Prisma models & enums as TypeScript

Source: `prisma/schema/{schema,admin,contact,pricing,project,projectInquiry,service,enum}.prisma`. `schema.prisma` uses `generator client (provider "prisma-client", output "../../generated/prisma")` and `datasource db (provider "postgresql")` with the URL from `prisma7.config.ts` (`DATABASE_URL`).

On the wire, `DateTime` fields are ISO **strings**, `Decimal` fields are **strings**, and relations appear only when the query `include`s them. Below: DB model types first, then the exact JSON shapes.

```ts
// ── Enums ────────────────────────────────────────────────
export type AdminRole = "ADMIN"
export type PricingType = "BASIC" | "STANDARD" | "PREMIUM"
export type ContactMessageStatus = "UNREAD" | "READ" | "ARCHIVED" | "REPLIED"
export type ProjectInquiryStatus =
  | "PENDING" | "CONTACTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"

// ── Admin ────────────────────────────────────────────────
// No @@map. Single-admin: id is Int with @default(1), role always ADMIN.
export interface Admin {
  id: number
  email: string
  password: string        // bcrypt hash; NEVER returned by any route
  role: AdminRole
  createdAt: string       // DateTime @default(now())
  updatedAt: string       // DateTime @updatedAt
}

/** Returned by GET /admin/me (req.user, not the DB row). */
export interface AuthUser {
  userId: number
  email: string
  role: AdminRole
}

// ── Service ──────────────────────────────────────────────
// @@map("services")
export interface Service {
  id: string              // uuid
  title: string
  subTitle: string
  description: string
  whatsIncluded: string[] // @default([])
  projectExamples: string[] // @default([])
  createdAt: string
  updatedAt: string
  // relations (only when included):
  projects?: Project[]
  pricing?: Pricing[]
  projectInquiries?: ProjectInquiry[]
}

// ── Pricing ──────────────────────────────────────────────
// @@map("pricing")
export interface Pricing {
  id: string              // uuid
  serviceId: string       // uuid FK -> Service.id (onDelete: Cascade)
  type: PricingType
  prices: string          // Decimal(10,2) -> JSON string, e.g. "1250"
  description: string
  deliveryTime: number    // Int (days)
  revision: number        // Int; -1 = unlimited
  createdAt: string
  updatedAt: string
  service?: Service
}

// ── Project ──────────────────────────────────────────────
// @@map("projects")
export interface Project {
  id: string              // uuid
  title: string
  category: string
  description: string
  duration: number        // Int
  imageUrl: string        // Cloudinary secure_url (the real image URL)
  imagePublicUrl: string  // actually Cloudinary public_id (NOT a URL)
  isFeatured: boolean     // @default(false)
  serviceId: string       // uuid FK -> Service.id (onDelete: Cascade)
  createdAt: string
  updatedAt: string
  service?: { id: string; title: string; subTitle?: string }
}

// ── ContactMessage ───────────────────────────────────────
// @@map("contactMessage")
export interface ContactMessage {
  id: string              // uuid
  name: string
  email: string
  subject: string | null  // String? ; null when omitted
  message: string
  status: ContactMessageStatus // @default(UNREAD)
  createdAt: string
  updatedAt: string
}

// ── ProjectInquiry ───────────────────────────────────────
// @@map("projectInquiry") — MODEL EXISTS, NO ROUTES/ENDPOINTS.
export interface ProjectInquiry {
  id: string              // uuid
  clientName: string
  clientEmail: string
  serviceId: string       // uuid FK -> Service.id (onDelete: Restrict)
  budget: bigint          // BigInt
  timeline: bigint        // BigInt
  referenceUrl: string | null // String?
  status: ProjectInquiryStatus // @default(PENDING)
  createdAt: string
  updatedAt: string
  service?: Service
}
```

Indexes (for awareness, not API-visible): `ContactMessage` on `status`, `createdAt`; `Pricing` on `serviceId`; `Project` on `category`, `isFeatured`, `serviceId`; `ProjectInquiry` on `serviceId`, `status`, `createdAt`; `Admin.email` unique.

---

## 4. Not available

Assessed against the actual source. "Not available" means there is no route/model for it (or a partial gap).

| Capability | Status | Detail |
| --- | --- | --- |
| **Services list** | PROVIDED | `GET /api/v1/service` (no pricing) and `GET /api/v1/service/:serviceId` (one pricing tier). |
| **Portfolio items** (`title, category, thumbnail, video, duration, featured`) | **PARTIAL** | `Project` provides `title`, `category`, thumbnail (`imageUrl`), `duration`, `isFeatured`. **`video` is NOT available** — no video field exists on any model and no video upload/route. |
| **Testimonials** | **NOT available** | No model, route, or field anywhere. |
| **Contact form** | PROVIDED | `POST /api/v1/contacts` (+ admin list/read/status-update). |
| **Start-project request form** | **NOT available** | `ProjectInquiry` model + `ProjectInquiryStatus` enum exist, but there is **no module, route, or controller** for them. No endpoint to submit an inquiry. |
| **Stats** | **NOT available** | No aggregate/count/summary endpoint. Dashboard counts must be derived from the list endpoints. |
| **Admin login** | PROVIDED | `POST /api/v1/admin/login` (+ `GET /admin/me`, `POST /admin/reset-password`, `POST /admin/logout`). |
| **Admin CRUD** | **PARTIAL** | Single admin seeded from env (`Admin.id` fixed to `1`). No create/update/delete-admin endpoints, no registration. Services/projects are **create-only** (no update/delete). |
| **Refresh-token exchange** | **NOT available** | `refreshToken` is issued but no route accepts it. |

Also missing: **pagination**, **sorting controls**, **service/project edit & delete**, **contact delete** (`deleteContactMessage` is an empty stub, not routed), and any `/api/v1` root index (only server-root `GET /`).

---

## 5. Frontend integration notes

### Response envelope

- **Success** is wrapped **one level** under `response`:
  `json.response.data` (and `json.response.success/statusCode/message`). `data` is omitted when a handler returns none (`POST /admin/logout`).
- **Errors are flat** at the top level (no `response` key): `{ success: false, statusCode, name, message, error?, stack? }`.
- **Unknown route** is a third shape: `{ message: "Route not found", path, date }` with no `success` field.
- **`GET /`** (health) is **not enveloped** at all.
- Real HTTP status always equals the body `statusCode`.

### Error format

```json
{ "success": false, "statusCode": 401, "name": "AppError", "message": "You are not authorized! Please login first." }
```

- Zod failures: `statusCode: 400`, `name: "ZodError"`, `message` = all issue messages joined by `", "`.
- In `NODE_ENV=development`, `error` (raw) and `stack` are included.
- **4xx** always carry real `name`/`message`. **5xx** are masked to `name: "Internal Server Error"`, `message: "Internal Server Error"` unless in development.
- Useful messages: `401` no/invalid token, `403` wrong role, `404 "Admin/Service/Project/Contact message not found"`, `404 "Admin with the email not found."`, `401 "Invalid Credentials"`.

### Pagination format

**None.** `GET /contacts`, `GET /projects`, `GET /service` return the full array (records ordered `createdAt` desc). No `page`/`limit`/`total`/`meta` fields. Paginate/filter client-side.

### Quirks

- **Cookies are effectively unusable in browsers.** Login sets `accessToken`/`refreshToken` with `sameSite: "none"` **and** `secure: false`; browsers reject `SameSite=None` cookies that are not `Secure`. Use the returned `accessToken` with `Authorization: Bearer <token>`. Cookies also require the request to be same-origin/credentialed.
- **Bare Authorization header accepted.** If the header doesn't start with `Bearer `, the whole value is used as the token. Always send `Bearer `.
- **CORS origin is `FRONTEND_URL`.** Allowed only for that single origin, with `credentials: true`. Cross-origin browser calls from any other origin are blocked. Same-origin proxying (e.g. a Next.js rewrite of `/api/v1/*` to the backend) avoids CORS entirely.
- **`imageUrl` vs `imagePublicUrl`.** On `Project`, `imageUrl` = Cloudinary `secure_url` (use as `<img src>`); `imagePublicUrl` = Cloudinary `public_id` (an identifier, **not** a URL).
- **`prices` is a string.** Prisma `Decimal(10,2)` serializes to JSON as a string with trailing zeros trimmed (`"1250.00"` → `"1250"`, `"19.99"` → `"19.99"`). Parse with `Number()`, never do string arithmetic. Body input for `pricing.prices` is a real `number`.
- **`POST /contacts` has no validation and returns `200`** (not 201). Missing fields fail at Prisma with a generic `400`. Validate client-side.
- **Contact email is sent synchronously.** If SMTP fails the request returns `500` **after** the message row is saved — a retry can create a duplicate. No idempotency key.
- **`REPLIED` is terminal on `PATCH /contacts/:id`.** Any status change away from an already-`REPLIED` message returns `400 "Cannot change the status of an already replied message"`. Setting `REPLIED` once is allowed.
- **Admin write routes are protected.** `POST /api/v1/service` and `POST /api/v1/projects` require an admin token; `GET /api/v1/contacts` and `PATCH /api/v1/contacts/:id` require admin. `GET /api/v1/contacts/:messageId` is **public** (anyone can read a message by id).
- **`GET /service/:id` returns one pricing tier only** (default `BASIC`; `[]` if that tier doesn't exist). There is no endpoint returning all tiers of a service; `GET /service` returns none.
- **`GET /admin/me` returns `{ userId, email, role }`**, not a full `Admin` record. Decode the JWT for `exp` as the session end; there is no refresh flow.
- **`GET /projects` and `GET /contacts` accept only the documented filters**; UUID path/query params that are malformed yield `400` (not `404`). `:messageId` is **not** UUID-validated (malformed id → `404`).
- **Trailing slashes:** Express routes are declared with a leading `/` under their mount, so `/api/v1/service` and `/api/v1/service/` both resolve; `/api/v1/` (prefix root) is **not** the health route — the health route is the server-root `/`.
- **Server boot requires working DB and SMTP.** `src/server.ts` awaits `prisma.$connect()` and `transporter.verify()` before listening; if either fails the process exits. `BCRYPT_SALT_ROUND` and admin env vars must be set or the seed errors.
- **Root health hard-codes `environment: "Development"`** regardless of `NODE_ENV`.
- **`ProjectInquiry.budget`/`timeline` are `BigInt`.** If ever exposed via `res.json`, `JSON.stringify` throws on `BigInt` (they currently have no route).
