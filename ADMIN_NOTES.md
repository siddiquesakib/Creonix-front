# Admin notes

The admin dashboard lives at `/admin` (login at `/admin/login`). It talks to the
frozen backend through the same `/backend/api/v1/*` proxy as the public site.

## Auth model

1. `POST /api/v1/admin/login` with `{ email, password }` returns
   `{ accessToken, refreshToken }`.
2. Both tokens are stored in `localStorage` (`accessToken`, `refreshToken`).
3. Every API call adds `Authorization: Bearer <accessToken>`.
4. `app/admin/(dashboard)/layout.tsx` decodes the JWT, checks `exp`, then calls
   `GET /api/v1/admin/me` before rendering. Invalid/expired sessions are sent
   back to `/admin/login`.
5. Logout clears the tokens locally. `POST /api/v1/admin/logout` exists but the
   UI does not depend on it, because the token (not a cookie) is the session.

Why not cookies: the backend issues `SameSite=None; Secure=false` cookies,
which browsers reject over plain HTTP and which are unreliable across a
separate frontend origin. Bearer tokens are the only reliable option here.

## Screens

| Route | What it does | Backend calls |
| --- | --- | --- |
| `/admin` | Counts for messages, services, projects | `GET /contacts`, `/service`, `/projects` |
| `/admin/messages` | Filter by status, search, open detail, update status, reply via mailto | `GET /contacts`, `GET /contacts/:id`, `PATCH /contacts/:id` |
| `/admin/services` | List services, create a service with 3 pricing tiers | `GET /service`, `POST /service` |
| `/admin/projects` | List projects, create with image upload | `GET /projects`, `GET /service`, `POST /projects` (multipart) |
| `/admin/settings` | Change password | `POST /admin/reset-password` |

## What is intentionally missing

The frozen backend has no update or delete endpoints for services and projects,
so the UI does not offer them. Adding buttons that always 404 would be worse
than explaining the limitation here. Contact messages support status updates
(`UNREAD`, `READ`, `ARCHIVED`) but not editing the message body or deleting.

`Project.imageUrl` is the real Cloudinary URL; `Project.imagePublicUrl` is the
Cloudinary **public id** and is never used as an `<img src>`.

`Pricing.prices` is a Prisma `Decimal` serialized as a string (e.g. `"1250"`),
so format it with `formatPrice()` rather than treating it as a number.

## Local admin account

Create/reset an admin directly in the backend's database or via its seed. The
frontend does not provision accounts. Set `BACKEND_URL` in `.env.local` to the
backend you want the dashboard to manage.
