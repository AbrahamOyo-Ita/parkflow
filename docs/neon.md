# Neon setup (ParkFlow)

ParkFlow’s only Neon service today is **Lakebase Postgres** (via Prisma).

| Neon service | Used by ParkFlow? |
| --- | --- |
| Lakebase Postgres | Yes — `DATABASE_URL` (pooled) + `DATABASE_URL_UNPOOLED` (migrations) |
| Auth / Data API / Functions / Object Storage / AI Gateway | Not used in this POC |

## Project link

- Organization: **Amani** (`org-broad-lab-10223498`)
- Project: **parkflow** (`cool-king-76262898`)
- Region: `us-east-2`

Local link file (git-ignored): `.neon`

## Local `.env` (Mac / laptop)

1. Copy `.env.example` → `.env`
2. In the Neon console → project **parkflow** → **Connection details**, copy:
   - **Pooled** → `DATABASE_URL`
   - **Direct** → `DATABASE_URL_UNPOOLED` (hostname **without** `-pooler`)
3. Keep `sslmode=require` (you can omit `channel_binding=require` for Prisma/Node)

```bash
cd ~/parkflow
cp .env.example .env
# edit DATABASE_URL and DATABASE_URL_UNPOOLED
ln -sf ../../.env packages/database/.env   # so Prisma sees it
pnpm --filter @parkflow/database generate
pnpm db:migrate
pnpm db:seed
```

## Agent skills

Installed from Neon:

```bash
npx skills add neondatabase/agent-skills -s neon -s neon-postgres -y
```

## Neon CLI / MCP (optional)

```bash
npx neon@latest auth          # browser login, or set NEON_API_KEY
npx neon@latest link          # link org/project → writes .neon
npx neon@latest env pull      # refresh .env from the linked branch
```

MCP remote server URL: `https://mcp.neon.tech/mcp` (install with `npx add-mcp` for your editor).

## Security

Never commit `.env` or `.neon`. If a connection string was pasted into chat, **rotate the database password** in the Neon console afterward.
