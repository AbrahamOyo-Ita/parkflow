# Frontend-only deploy (presentation)

ParkFlow **driver** (`apps/web`) and **operator** (`apps/admin`) ship as self-contained Next.js apps. Each includes an in-memory `/api/v1/*` demo API — **no Nest, Neon, Railway, Docker, or database required**.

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

- Demo data lives in server memory. Cold starts / new instances reset to the Istanbul seed. Use **Demo desk → Reset demo data** on the operator site anytime.
- To wire a real Nest API again: set `FRONTEND_ONLY=false` and `API_INTERNAL_URL` to that API origin (server-side rewrite).
