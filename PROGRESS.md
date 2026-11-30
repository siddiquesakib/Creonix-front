# Build Progress

Autonomous build of the Creonix site. Tick a phase only when its checks pass.

- [x] Phase 0 — Setup (boilerplate removed, deps installed, shadcn added, folders created)
- [x] Phase 1 — Theme + fonts (globals.css, layout.tsx, utilities, gradient button, glow card, metadata)
- [x] Phase 2 — Layout (navbar, footer, (site) route group, lib/site.ts)
- [x] Phase 3 — API layer (client, resources, static data, providers, DATA_SOURCES.md)
- [x] Phase 4 — Home page (10 sections)
- [x] Phase 5 — Inner pages (services, about, contact, portfolio, portfolio/[id], start)
- [x] Phase 6 — Admin (login, client-guarded dashboard, resource create/list, ADMIN_NOTES.md)
- [x] Phase 7 — Polish (responsive, loading/error/not-found, sitemap, robots, OG, DEPLOY.md)

Verification gates: `npm run typecheck && npm run lint && npm run build` — all pass.

Notes:
- Services/projects update + delete are not offered because the frozen backend
  exposes create/list only (see ADMIN_NOTES.md).
- Testimonials, stats, team and FAQ content are static (no backend endpoint);
  services and portfolio prefer live API data and fall back to static.
