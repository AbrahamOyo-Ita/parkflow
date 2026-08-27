# ParkFlow deployment guide

> **Want the “do this, then click that” version?**  
> Use **[deploy-for-beginners.md](./deploy-for-beginners.md)** first. This file is the shorter technical reference.

This document covers how to deploy **all** ParkFlow surfaces:

| Surface | App | Default local port |
| --- | --- | --- |
| API | `apps/api` (NestJS) | `43120` |
| Driver web | `apps/web` (Next.js) | `43123` |
| Operator / admin | `apps/admin` (Next.js) | `43124` |
| Driver mobile | `apps/mobile` (Expo) | Expo Go / EAS |
| Database | PostgreSQL 16 | `5432` |

The demo locale is **Istanbul, Turkey (Türkiye)**. Money is **Turkish Lira (`TRY` / `₺`)**.  
**Note:** Istanbul is *not* the capital of Turkey — the capital is **Ankara**. Istanbul is the largest city and the POC market.

---

## 0. What you are deploying

```
Browser ──► Driver web (Next)  ──rewrite /api/*──┐
Browser ──► Admin web (Next)   ──rewrite /api/*──┼──► NestJS API ──► PostgreSQL
Mobile  ──► Expo app ──► NEXT_PUBLIC / EXPO API URL ┘
```

In development, Next.js rewrites `/api/:path*` to the API so the browser stays same-origin.  
In production you can keep that pattern (recommended) **or** point `NEXT_PUBLIC_API_URL` at a public API host and allow CORS via `WEB_ORIGIN` / `ADMIN_ORIGIN`.

---

## 1. Prerequisites

- Node.js **22+**
- pnpm **10** (`corepack enable && corepack prepare pnpm@10.12.1 --activate`)
- Docker (for Postgres) **or** a managed Postgres (Neon, RDS, Supabase, …)
- A Linux VPS **or** PaaS accounts (Vercel / Railway / Render / Fly.io)
- Domain names (optional but recommended), e.g.:
  - `api.yourdomain.com`
  - `app.yourdomain.com` (driver)
  - `ops.yourdomain.com` (operator)

---

## 2. Secrets and environment

Copy `.env.example` → `.env` (and into each deploy target).

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | `postgresql://USER:PASS@HOST:5432/DB` |
| `JWT_ACCESS_SECRET` | Yes | Long random string (prod ≠ demo value) |
| `JWT_REFRESH_SECRET` | Yes | Different from access secret |
| `WEB_ORIGIN` | Yes | Public driver URL, e.g. `https://app.yourdomain.com` |
| `ADMIN_ORIGIN` | Yes | Public admin URL, e.g. `https://ops.yourdomain.com` |
| `API_BASE_URL` | Yes | Public API URL or internal URL used by Next rewrites |
| `NEXT_PUBLIC_API_URL` | Driver/admin | Browser-facing API base. Prefer empty/`""` same-origin if using rewrites |
| `EXPO_PUBLIC_API_URL` | Mobile | Must be a **public HTTPS** API URL phones can reach |
| `DEMO_MODE` | Optional | `true` for investor demos; set `false` in real ops |
| `HARDWARE_API_KEY` | If using hardware webhooks | Protects `POST /api/v1/hardware/events` |
| `COOKIE_SECURE` | Prod | Set `true` behind HTTPS |
| `PORT` | API | Default `43120` |
| `API_INTERNAL_URL` | Next rewrites | Server-side URL Next uses to proxy `/api/*` (e.g. `http://api:43120` in Docker) |

Generate secrets:

```bash
openssl rand -hex 32   # JWT_ACCESS_SECRET
openssl rand -hex 32   # JWT_REFRESH_SECRET
```

---

## 3. Database setup (always first)

### Option A — Docker Compose (included)

```bash
cd /path/to/parkflow
docker compose up -d postgres
```

Default (from `docker-compose.yml` / `.env.example`):

```text
postgresql://parkflow:parkflow_dev@127.0.0.1:5432/parkflow
```

Change the password before any public deploy.

### Option B — Managed Postgres

Create a database, copy the connection string into `DATABASE_URL`, allow your API host’s IP.

### Migrate + seed

```bash
pnpm install
pnpm --filter @parkflow/database generate
pnpm db:migrate
pnpm db:seed          # demo Istanbul sites + users
```

Seeded password for all demo users: `ParkFlow!2026`

| Email | Role |
| --- | --- |
| `driver@smartparking.demo` | DRIVER |
| `operator@smartparking.demo` | OPERATOR |
| `admin@smartparking.demo` | ADMIN |
| `support@smartparking.demo` | SUPPORT |

---

## 4. Build the monorepo

From the repo root:

```bash
pnpm install
pnpm --filter @parkflow/database generate
pnpm build
```

That builds shared packages, compiles the Nest API (`apps/api/dist`), and builds Next apps.

---

## 5. Deploy path A — Single VPS (all services)

Good for a private investor demo on one DigitalOcean / Hetzner / AWS EC2 box.

### 5.1 Provision

1. Create an Ubuntu 22.04+ VM (2 vCPU / 4 GB RAM minimum).
2. Point DNS A records at the VM IP:
   - `api.yourdomain.com`
   - `app.yourdomain.com`
   - `ops.yourdomain.com`
3. Install Docker, Node 22, pnpm, nginx, certbot.

```bash
# example Node via nodesource or nvm, then:
corepack enable
sudo apt install -y nginx certbot python3-certbot-nginx
```

### 5.2 Clone and configure

```bash
git clone <YOUR_REPO_URL> parkflow
cd parkflow
cp .env.example .env
# edit .env with production secrets + public origins
```

Production-oriented `.env` sketch:

```env
DATABASE_URL=postgresql://parkflow:STRONG_PASSWORD@127.0.0.1:5432/parkflow
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
WEB_ORIGIN=https://app.yourdomain.com
ADMIN_ORIGIN=https://ops.yourdomain.com
API_BASE_URL=https://api.yourdomain.com
NEXT_PUBLIC_API_URL=
EXPO_PUBLIC_API_URL=https://api.yourdomain.com
API_INTERNAL_URL=http://127.0.0.1:43120
DEMO_MODE=true
COOKIE_SECURE=true
HARDWARE_API_KEY=...
PORT=43120
```

Ensure `apps/web/next.config.ts` and `apps/admin/next.config.ts` use `API_INTERNAL_URL` (already defaulted) so `/api/*` proxies to the Nest process.

Also copy env into Next apps if needed:

```bash
# root .env is fine for API; for Next, set env in process manager or apps/*/.env.production
```

### 5.3 Start Postgres + migrate

```bash
docker compose up -d postgres
pnpm install
pnpm --filter @parkflow/database generate
pnpm db:migrate
pnpm db:seed
pnpm build
```

### 5.4 Run processes (systemd or PM2)

Example with PM2:

```bash
npm i -g pm2

# API
cd apps/api
pm2 start dist/main.js --name parkflow-api --cwd /path/to/parkflow/apps/api

# Driver web
cd ../web
pm2 start "pnpm start" --name parkflow-web --cwd /path/to/parkflow/apps/web

# Admin
cd ../admin
pm2 start "pnpm start" --name parkflow-admin --cwd /path/to/parkflow/apps/admin

pm2 save
pm2 startup
```

`apps/web` / `apps/admin` `start` scripts bind to `43123` / `43124`. Ensure firewall allows nginx only (80/443), not those ports publicly if you prefer.

### 5.5 Nginx reverse proxy + TLS

`/etc/nginx/sites-available/parkflow`:

```nginx
# Driver
server {
  server_name app.yourdomain.com;
  location / {
    proxy_pass http://127.0.0.1:43123;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}

# Operator
server {
  server_name ops.yourdomain.com;
  location / {
    proxy_pass http://127.0.0.1:43124;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}

# API (needed for mobile + optional direct OpenAPI)
server {
  server_name api.yourdomain.com;
  location / {
    proxy_pass http://127.0.0.1:43120;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    # Socket.IO
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/parkflow /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d app.yourdomain.com -d ops.yourdomain.com -d api.yourdomain.com
```

### 5.6 Verify

1. `https://api.yourdomain.com/health` (or `/api/docs`)
2. `https://app.yourdomain.com/login` → driver demo account
3. `https://ops.yourdomain.com/login` → operator → Command dashboard
4. Book a bay on driver → see it under admin Reservations / Live floor

---

## 6. Deploy path B — Split PaaS (recommended for demos)

### 6.1 Postgres

1. Create Neon / Supabase / Railway Postgres.
2. Put `DATABASE_URL` in the API service.
3. Run migrate + seed from CI or your laptop against that URL:

```bash
DATABASE_URL="postgresql://..." pnpm --filter @parkflow/database generate
DATABASE_URL="postgresql://..." pnpm db:migrate
DATABASE_URL="postgresql://..." pnpm db:seed
```

### 6.2 API (Railway / Render / Fly.io)

1. Root directory: monorepo (or `apps/api` with workspace install).
2. Build command example:

```bash
pnpm install --frozen-lockfile
pnpm --filter @parkflow/database generate
pnpm --filter @parkflow/api build
```

3. Start: `node apps/api/dist/main.js` (from repo root) or `node dist/main.js` from `apps/api`.
4. Set env: `DATABASE_URL`, JWT secrets, `WEB_ORIGIN`, `ADMIN_ORIGIN`, `COOKIE_SECURE=true`, `DEMO_MODE`, `PORT`.
5. Expose HTTPS URL → `https://api.yourdomain.com`.

### 6.3 Driver web (Vercel)

1. Import monorepo; set **Root Directory** to `apps/web`.
2. Install: `cd ../.. && pnpm install` (or Vercel pnpm monorepo settings).
3. Build: `pnpm --filter @parkflow/web build`
4. Env:
   - `API_INTERNAL_URL=https://api.yourdomain.com` (server-side rewrite target)
   - `NEXT_PUBLIC_API_URL=` empty if using rewrites
5. Domain: `app.yourdomain.com`

### 6.4 Admin web (Vercel — second project)

Same as driver, Root Directory `apps/admin`, domain `ops.yourdomain.com`, same `API_INTERNAL_URL`.

### 6.5 CORS checklist

On the API, `WEB_ORIGIN` and `ADMIN_ORIGIN` must exactly match the browser origins (scheme + host, no trailing slash mismatch).

---

## 7. Deploy path C — Dockerize everything (outline)

`docker-compose.yml` today only ships Postgres (+ Redis). For a full stack container image set you would add:

1. **api** image — Node, `pnpm --filter @parkflow/api build`, `CMD node dist/main.js`
2. **web** / **admin** images — `next build` + `next start`
3. Shared Docker network; web/admin `API_INTERNAL_URL=http://api:43120`
4. Optional Traefik / Caddy for TLS

Steps remain: compose up → migrate → seed → hit public hostnames.

---

## 8. Mobile app (`apps/mobile`)

The Expo app talks to a **public** API (`EXPO_PUBLIC_API_URL`). It cannot use `127.0.0.1` on a physical phone.

### Local device testing

```bash
# API must be reachable on your LAN IP, e.g. http://192.168.1.20:43120
EXPO_PUBLIC_API_URL=http://192.168.1.20:43120 pnpm --filter @parkflow/mobile dev
```

Scan the QR code with Expo Go.

### Production / TestFlight / Play (EAS)

1. Install EAS CLI: `npm i -g eas-cli && eas login`
2. In `apps/mobile`:

```bash
eas init
eas build:configure
```

3. Set production env in `eas.json` / EAS secrets:

```json
{
  "build": {
    "production": {
      "env": {
        "EXPO_PUBLIC_API_URL": "https://api.yourdomain.com"
      }
    }
  }
}
```

4. Build:

```bash
eas build --platform ios
eas build --platform android
```

5. Submit with `eas submit` to App Store / Play Console (accounts required).

Push notifications (APNs/FCM) are **not** wired in this POC — leave them for a later phase.

---

## 9. Production hardening checklist

- [ ] Rotate all JWT secrets and DB passwords
- [ ] `DEMO_MODE=false` if you do not want reset/simulate routes
- [ ] `COOKIE_SECURE=true` with HTTPS
- [ ] Restrict Postgres to private network
- [ ] Firewall: only 80/443 public
- [ ] Backups for Postgres
- [ ] Change or disable seeded demo users
- [ ] Review `HARDWARE_API_KEY` before exposing hardware webhooks
- [ ] Confirm OpenAPI `/api/docs` is acceptable to expose (or block in nginx)

---

## 10. Smoke test after deploy

1. Health / docs: API up  
2. Driver login → Explore map → Taksim → Reserve → mock Visa 4242  
3. Operator login → Command shows occupancy / TRY revenue  
4. Live floor grid updates; Hardware simulator events (if `DEMO_MODE=true`)  
5. Mobile (optional): login against public API and list nearby sites  

Investor script: [demo-script.md](./demo-script.md).

---

## 11. Local “production mode” (no cloud)

Useful before shipping:

```bash
docker compose up -d postgres
pnpm install
pnpm --filter @parkflow/database generate
pnpm db:migrate && pnpm db:seed
pnpm build

# terminals:
cd apps/api && set -a && source ../../.env && set +a && node dist/main.js
cd apps/web && pnpm start
cd apps/admin && pnpm start
```

Open:

- Driver: http://127.0.0.1:43123  
- Admin: http://127.0.0.1:43124  
- API docs: http://127.0.0.1:43120/api/docs  

---

## 12. Common deploy failures

| Symptom | Likely cause |
| --- | --- |
| Browser `401` on dashboard | Expired token / wrong JWT secrets between deploys — clear storage and re-login |
| `Failed to fetch` / CORS | `WEB_ORIGIN` / `ADMIN_ORIGIN` mismatch |
| Web works, mobile blank | Phone cannot reach `EXPO_PUBLIC_API_URL` (still pointing at localhost) |
| Map tiles missing | Network blocks OpenStreetMap tile CDN |
| Migrate fails | Bad `DATABASE_URL` or DB not reachable from build machine |

---

## Currency & locale reminder

- **Currency:** Turkish Lira — ISO `TRY`, displayed as `₺` via `Intl.NumberFormat("tr-TR")` in `@parkflow/config`
- **Country:** Turkey (Türkiye)
- **Capital:** Ankara  
- **POC city:** Istanbul (Europe/Istanbul timezone in seed data)
