# ParkFlow

Investor-ready proof of concept for a **smart parking platform** aimed at Istanbul first, then Turkey.

**Locale:** money is **Turkish Lira (`TRY` / `₺`)**. The demo city is **Istanbul**; Turkey’s capital is **Ankara** (Istanbul is not the capital).

ParkFlow lets drivers discover demonstration parking sites, see live availability, reserve with a 5-minute hold, pay with a mock card, check in/out, and receive transparent AI recommendations. Operators watch occupancy, bookings, devices, LED signage, and revenue in real time.

This repository is a **demonstration**. Named sites (Taksim Smart Park, Beşiktaş Central Parking, and others) are fictional seed data, not live commercial facilities.

## How to use the demo

Password for every seeded account: `ParkFlow!2026`

1. **Driver website** (port 43123) — start at `/` for the walkthrough, or `/login` as `driver@smartparking.demo`. Search Taksim → open Taksim Smart Park → Reserve → Visa 4242 → Simulate arrival / exit.
2. **Operator website** (port 43124) — `/login` as `operator@smartparking.demo`. You should see the dark **Istanbul command** dashboard. Menu: Live floor, Reservations, Hardware, Demo desk.
3. **Phone UI** — open `/m` on the driver site (phone frame). The real Expo app: `pnpm --filter @parkflow/mobile dev` then Expo Go.

The browser talks to the API through the same website origin (`/api/v1/...`) so previews work without calling `127.0.0.1:43120` directly.


## Architecture

pnpm + Turborepo modular monolith:

- `apps/api` — NestJS REST + Socket.IO + OpenAPI (`/api/docs`)
- `apps/web` — Next.js driver web (port **43123**)
- `apps/admin` — Next.js operator / admin portal (port **43124**)
- `apps/mobile` — Expo (React Native) driver app
- `packages/database` — Prisma / PostgreSQL
- `packages/shared` — pricing, forecast, ranking, booking state machine
- `packages/demo-api` — in-memory `/api/v1` used by web/admin when frontend-only
- `packages/types`, `validation`, `api-client`, `config`

See [docs/architecture.md](docs/architecture.md).

## Deploy (presentation — frontend only)

**For investor demos, deploy web + admin on Vercel alone.** No Nest, Neon, Railway, or Docker.

→ **[docs/frontend-only.md](docs/frontend-only.md)**

Each Next app serves `/api/v1` with in-memory Istanbul demo data. Same passwords as above.

## Full-stack deploy (optional)

Click-by-click with Neon / Railway / Vercel: [docs/deploy-for-beginners.md](docs/deploy-for-beginners.md) · [docs/neon.md](docs/neon.md) · [docs/deployment.md](docs/deployment.md).

Private codebase: https://cursor.com/codebase/amani-kanu/parkflow

```bash
# Install the Origin CLI
curl -fsSL https://downloads.cursor.com/origin/install.sh | sh

# Sign in (also sets up git credentials)
origin auth login

# Clone the repository
origin repo clone amani-kanu/parkflow
```

If `origin` is not found after install:

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Origin CLI docs: https://cursor.com/docs/origin/cli

## Prerequisites

- Node.js 22+
- pnpm 10
- For **frontend-only** demo: nothing else
- For full Nest API: PostgreSQL 16 (`docker compose` or Neon); Redis optional

## Environment

Copy `.env.example` to `.env`. Important variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection |
| `REDIS_URL` | Optional |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Token signing |
| `NEXT_PUBLIC_API_URL` / `EXPO_PUBLIC_API_URL` | Browser / mobile API origin |
| `DEMO_MODE` | Enables admin demo controls and hardware simulator |
| `HARDWARE_API_KEY` | Protects `POST /api/v1/hardware/events` |

## Database

```bash
docker compose up -d   # if you use Compose
pnpm install
pnpm --filter @parkflow/database generate
pnpm db:migrate
pnpm db:seed
```

## Development

```bash
pnpm dev
```

Or individually:

```bash
pnpm dev:api    # http://127.0.0.1:43120
pnpm dev:web    # http://127.0.0.1:43123
pnpm dev:admin  # http://127.0.0.1:43124
```

API docs: http://127.0.0.1:43120/api/docs  
Health: http://127.0.0.1:43120/health

## Demo credentials

Password for all seeded users: `ParkFlow!2026`

| Email | Role |
| --- | --- |
| driver@smartparking.demo | DRIVER |
| operator@smartparking.demo | OPERATOR |
| admin@smartparking.demo | ADMIN |
| support@smartparking.demo | SUPPORT |

## Demo mode

With `DEMO_MODE=true`, the admin portal **Demo controls** page can reset seed data, change occupancy, fail devices, and fire barrier/LED events. These routes return `DEMO_DISABLED` when the flag is false.

Investor walkthrough: [docs/demo-script.md](docs/demo-script.md).

## Testing

```bash
pnpm test          # unit + API domain tests
pnpm typecheck
pnpm lint
pnpm build
pnpm test:e2e      # Playwright (web running)
```

## Known POC limitations

- Payments are mocked (`MockPaymentProvider`). No Turkish acquiring, Apple Pay, or Google Pay.
- Hardware is simulated. Webhook + provider interfaces are the extension point.
- Maps use OpenStreetMap (no paid map key).
- AI is deterministic scoring + weighted moving-average forecast, not a trained model.
- Redis is optional; booking holds live in PostgreSQL with a 5-minute TTL.
- Expo mobile covers the driver journey; push notifications are abstracted, not wired to APNs/FCM.
