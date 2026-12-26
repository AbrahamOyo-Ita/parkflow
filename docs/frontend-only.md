# Frontend-only deploy (presentation)

ParkFlow **driver** (`apps/web`) and **operator** (`apps/admin`) ship as self-contained **static** Next.js exports. The `/api/v1/*` demo API (`@parkflow/demo-api`) runs **in the browser** — **no Nest, Neon, Railway, Docker, database, or Vercel Functions**. Nothing executes on Vercel's servers, so these projects use no Function invocations or Active CPU and cannot trip the Hobby plan's CPU limit.

## Demo accounts

Password for all: `ParkFlow!2026`

| Role | Email |
| --- | --- |
| Driver | `driver@smartparking.demo` |
| Operator | `operator@smartparking.demo` |
| Admin | `admin@smartparking.demo` |
| Support | `support@smartparking.demo` |

## Local (no backend)

```bash
pnpm install
pnpm --filter @parkflow/web dev      # http://127.0.0.1:43123
pnpm --filter @parkflow/admin dev    # http://127.0.0.1:43124
```

Do **not** set `API_INTERNAL_URL`. Frontend-only is the default (`FRONTEND_ONLY` unset or not `false`).

## Vercel (two projects)

Create **two** Vercel projects from the same GitHub repo.

### Driver — `parkflow-web`

| Setting | Value |
| --- | --- |
| Root Directory | `apps/web` |
| Install Command | `cd ../.. && pnpm install` |
| Build Command | `cd ../.. && pnpm --filter @parkflow/web build` |
| Output | Next.js default |

Env vars: **none required**. Leave `API_INTERNAL_URL` unset. Do not set `FRONTEND_ONLY=false`.

### Operator — `parkflow-admin`

Same as above with Root `apps/admin` and filter `@parkflow/admin`.

Redeploy after pushing. Open the Vercel URLs and log in with the demo accounts above.

## Notes

- Demo data lives in each visitor's browser (`localStorage`), so it survives reloads but is not shared between people or between the driver and operator sites. Use **Demo desk → Reset demo data** on the operator site anytime.
- Detail pages use query strings (`/parking?id=…`, `/book?id=…`, `/bookings/view?id=…`) so they can be static. `apps/web/vercel.json` redirects the old `/parking/<id>`-style links.
- Do not add `app/**/route.ts`, `middleware.ts`, server actions or `force-dynamic` pages to the frontend-only build: they would bring back server-side execution (and `output: "export"` will fail the build).
- To wire a real Nest API again: set `FRONTEND_ONLY=false` and `API_INTERNAL_URL` to that API origin. This turns the static export off and runs the apps as server apps on Vercel again (which uses Active CPU).
