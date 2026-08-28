# ParkFlow — Super detailed deploy guide (click by click)

> **Presentation shortcut:** skip Neon / Railway / Docker. Deploy only web + admin on Vercel with the built-in demo API — **[frontend-only.md](./frontend-only.md)**.

This guide is written so you can follow it like a recipe.  
Do **one step at a time**. Do not skip. If something fails, stop and read the “If it breaks” box under that step.

**What you will put on the internet** (full stack — optional)

1. A **database** (Neon) — stores users, parking sites, bookings  
2. An **API** (Railway) — the brain (`apps/api`)  
3. A **driver website** (Vercel) — what drivers use (`apps/web`)  
4. An **operator website** (Vercel) — the dark command portal (`apps/admin`)  
5. (Optional later) the **phone app** (Expo)

**Currency in the app:** Turkish Lira (`TRY` / `₺`)  
**City in the demo:** Istanbul, Turkey  
**Capital of Turkey:** Ankara (Istanbul is *not* the capital)

**Your private codebase page:** https://cursor.com/codebase/amani-kanu/parkflow  
**Origin CLI docs:** https://cursor.com/docs/origin/cli

---

## Before you start — open a blank notes file

On your computer, open Notes / Notepad / Google Doc.  
Title it: `ParkFlow secrets`.

You will paste passwords and URLs here. Keep this file private.

Make these empty lines ready to fill:

```text
NEON_DATABASE_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
HARDWARE_API_KEY=
RAILWAY_API_URL=
VERCEL_DRIVER_URL=
VERCEL_ADMIN_URL=
```

---

## Part 0 — Create free accounts (do this first)

You need four websites. Use the **same email** for all if you can.

### 0.1 Neon (database)

1. Open your browser.  
2. Go to: **https://neon.tech**  
3. Click **Sign up**.  
4. Sign up with Google/GitHub/email.  
5. Finish signup until you see a Neon dashboard (home page after login).  
6. Leave this tab open.

### 0.2 Railway (API host)

1. New tab.  
2. Go to: **https://railway.app**  
3. Click **Login** / **Start a New Project**.  
4. Sign in (GitHub login is easiest).  
5. If it asks to install Railway on GitHub, you can skip for now — we will deploy from your computer with the Railway CLI.  
6. Leave this tab open.

### 0.3 Vercel (websites)

1. New tab.  
2. Go to: **https://vercel.com**  
3. Click **Sign Up**.  
4. Sign up (GitHub is easiest).  
5. Leave this tab open.

### 0.4 Cursor Origin (your code)

You already have the private repo. You only need the Origin CLI on your computer.

---

## Part 1 — Put the ParkFlow code on your computer

### 1.1 Open Terminal

- **Mac:** press `Cmd + Space`, type `Terminal`, press Enter.  
- **Windows:** install [Windows Terminal](https://aka.ms/terminal) or use PowerShell. Prefer **Git Bash** or **WSL (Ubuntu)** for these commands.  
- **Linux:** open Terminal.

You should see a blinking cursor. That means you can type commands.

### 1.2 Install the Origin CLI

Copy **all** of this, paste into Terminal, press Enter:

```bash
curl -fsSL https://downloads.cursor.com/origin/install.sh | sh
```

Wait until it finishes.

### 1.3 If it says `origin: command not found`

Copy and paste this (Mac/Linux/zsh):

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

If you use bash instead of zsh:

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

Check it works:

```bash
origin --version
```

You should see a version number. If not, reopen Terminal and try again.

### 1.4 Sign in to Origin

```bash
origin auth login
```

1. It will open a browser or show a link.  
2. Sign in with your Cursor account.  
3. Come back to Terminal when it says success.

### 1.5 Clone ParkFlow

Go to your home folder first:

```bash
cd ~
```

Then clone:

```bash
origin repo clone amani-kanu/parkflow
```

Enter the folder:

```bash
cd parkflow
```

Check files are there:

```bash
ls
```

You should see folders like `apps`, `packages`, `docs`, and a file `README.md`.

**If it breaks:** wrong folder → run `pwd`. You must be inside `parkflow` for later steps.

---

## Part 2 — Install Node.js tools on your computer

### 2.1 Install Node.js 22

1. Go to: **https://nodejs.org**  
2. Download the **LTS** version (22.x or newer).  
3. Install it like a normal app (Next, Next, Install).  
4. **Quit and reopen Terminal** after install.

Check:

```bash
node -v
```

You want something like `v22...` (v20+ may work; v22 is best).

### 2.2 Turn on pnpm

```bash
corepack enable
corepack prepare pnpm@10.12.1 --activate
pnpm -v
```

You should see `10.12.1` or similar.

### 2.3 Install project packages

Make sure you are in the project folder:

```bash
cd ~/parkflow
pnpm install
```

This can take a few minutes. Wait for it to finish with no red errors.

---

## Part 3 — Create the database on Neon (click by click)

### 3.1 Create a project

1. Go back to the Neon tab: **https://console.neon.tech**  
2. Click **Create project** (or **New Project**).  
3. Project name: type `parkflow`  
4. Region: pick one close to you (example: `Europe (Frankfurt)` is fine for Turkey demos).  
5. Postgres version: leave default (16 if offered).  
6. Click **Create project**.

### 3.2 Copy the connection string

1. On the project page, find **Connection string** / **Connection details**.  
2. Choose the connection that looks like:

```text
postgresql://something:something@ep-xxxxx.region.aws.neon.tech/neondb?sslmode=require
```

3. Click **Copy**.  
4. Paste it into your notes file next to `NEON_DATABASE_URL=`.

**Important:** keep the `?sslmode=require` part if Neon shows it.

### 3.3 Put the database URL into a local env file

In Terminal:

```bash
cd ~/parkflow
cp .env.example .env
```

Open `.env` in a text editor:

```bash
# Mac:
open -e .env

# Linux:
nano .env

# Or open the file in Cursor / VS Code from the parkflow folder
```

Find this line:

```env
DATABASE_URL=postgresql://parkflow:parkflow_dev@127.0.0.1:5432/parkflow
```

Replace **everything after the `=`** with your Neon URL. Example:

```env
DATABASE_URL=postgresql://USER:PASSWORD@ep-xxxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
```

Save the file.

---

## Part 4 — Make secret keys (do not invent weak ones)

In Terminal:

```bash
cd ~/parkflow
openssl rand -hex 32
```

Copy the long string → paste into notes as `JWT_ACCESS_SECRET`.

Run again:

```bash
openssl rand -hex 32
```

Paste into notes as `JWT_REFRESH_SECRET`.

Run again:

```bash
openssl rand -hex 32
```

Paste into notes as `HARDWARE_API_KEY`.

Now edit `.env` and set:

```env
JWT_ACCESS_SECRET=paste_first_secret_here
JWT_REFRESH_SECRET=paste_second_secret_here
HARDWARE_API_KEY=paste_third_secret_here
DEMO_MODE=true
COOKIE_SECURE=true
```

Leave `WEB_ORIGIN` and `ADMIN_ORIGIN` for later (after Vercel gives you URLs).  
You can temporarily keep:

```env
WEB_ORIGIN=http://127.0.0.1:43123
ADMIN_ORIGIN=http://127.0.0.1:43124
```

Save `.env`.

---

## Part 5 — Create tables + demo data in Neon

Still in `~/parkflow`:

```bash
pnpm --filter @parkflow/database generate
pnpm db:migrate
pnpm db:seed
```

**What success looks like**

- `generate` finishes without error  
- `migrate` says migrations applied  
- `seed` finishes (creates Istanbul sites + demo users)

**Demo logins after seed**

Password for all: `ParkFlow!2026`

| Email | Role |
| --- | --- |
| driver@smartparking.demo | Driver website |
| operator@smartparking.demo | Operator website |
| admin@smartparking.demo | Admin features |
| support@smartparking.demo | Support |

**If it breaks**

- `P1001` / can’t reach database → Neon URL wrong, or missing `?sslmode=require`  
- Auth failed → password in URL has special characters; copy again from Neon, or reset DB password in Neon UI  
- Re-run seed only after migrate succeeded

---

## Part 6 — Deploy the API on Railway (the brain)

### 6.1 Install Railway CLI

```bash
npm install -g @railway/cli
railway --version
```

### 6.2 Login

```bash
railway login
```

1. Browser opens.  
2. Click approve / log in.  
3. Return to Terminal.

### 6.3 Create a Railway project from this folder

```bash
cd ~/parkflow
railway init
```

1. Choose **Create a new project**.  
2. Name it `parkflow-api` (or accept default).  
3. When asked about a service, create/link a service for this repo.

If the CLI asks which directory to deploy, choose the **repo root** (`parkflow`), not a subfolder.

### 6.4 Add environment variables in Railway website

1. Open **https://railway.app/dashboard**  
2. Click your `parkflow` / `parkflow-api` project.  
3. Click the **service** (the box that will run the API).  
4. Click the **Variables** tab.  
5. Click **New Variable** / **Raw Editor** and add these one by one (paste from your notes):

| Name | Value |
| --- | --- |
| `DATABASE_URL` | your Neon URL |
| `JWT_ACCESS_SECRET` | first secret |
| `JWT_REFRESH_SECRET` | second secret |
| `HARDWARE_API_KEY` | third secret |
| `DEMO_MODE` | `true` |
| `COOKIE_SECURE` | `true` |
| `PORT` | `43120` |
| `WEB_ORIGIN` | `https://placeholder.vercel.app` (we fix later) |
| `ADMIN_ORIGIN` | `https://placeholder-admin.vercel.app` (we fix later) |
| `API_BASE_URL` | leave blank for now, or set after public URL exists |

Click **Save** / wait for Railway to acknowledge variables.

### 6.5 Tell Railway how to build and start

In the same Railway service:

1. Open **Settings**.  
2. Find **Build** section.  
3. Set **Build Command** exactly to:

```bash
pnpm install --frozen-lockfile && pnpm --filter @parkflow/database generate && pnpm --filter @parkflow/types build && pnpm --filter @parkflow/validation build && pnpm --filter @parkflow/shared build && pnpm --filter @parkflow/api build
```

4. Set **Start Command** exactly to:

```bash
node apps/api/dist/main.js
```

5. Set **Root Directory** to `/` (repo root), if that option exists.  
6. Watch paths / install: leave pnpm if offered.

### 6.6 Generate a public HTTPS URL

1. In Railway service → **Settings** → **Networking** / **Public Networking**.  
2. Click **Generate Domain**.  
3. Railway gives you something like:

```text
https://parkflow-api-production-xxxx.up.railway.app
```

4. Copy that URL into your notes as `RAILWAY_API_URL`.  
5. Also add/update variable:

| Name | Value |
| --- | --- |
| `API_BASE_URL` | your Railway HTTPS URL (no trailing slash) |

### 6.7 Deploy

From your computer:

```bash
cd ~/parkflow
railway up
```

Or press **Deploy** in the Railway UI if it auto-deploys from Git.

Wait until status is **Active** / **Success**.

### 6.8 Test the API

In browser open:

```text
YOUR_RAILWAY_API_URL/api/docs
```

Example:

```text
https://parkflow-api-production-xxxx.up.railway.app/api/docs
```

You should see Swagger/OpenAPI docs for ParkFlow.

Also try health-style routes if docs load. If docs load, the API is alive.

**If it breaks**

- Build failed on `pnpm` → in Railway Settings enable pnpm / Node 22  
- App crashes on boot → check **Deployments → View Logs**; almost always bad `DATABASE_URL` or missing JWT secret  
- Blank page on `/api/docs` → wait 1–2 minutes and refresh; cold start

---

## Part 7 — Deploy the driver website on Vercel

### 7.1 Install Vercel CLI

```bash
npm install -g vercel
vercel --version
```

### 7.2 Login

```bash
vercel login
```

Follow the email/browser login.

### 7.3 Deploy `apps/web`

```bash
cd ~/parkflow/apps/web
vercel
```

Answer the questions roughly like this:

1. Set up and deploy? → **Y**  
2. Which scope? → your personal account  
3. Link to existing project? → **N** (first time)  
4. Project name? → `parkflow-web`  
5. In which directory is your code? → `./` (you are already in `apps/web`)  
6. Want to modify settings? → **Y** if offered, then set:
   - Framework: **Next.js**
   - Build command: override to:

```bash
cd ../.. && pnpm install && pnpm --filter @parkflow/web build
```

   - Output: leave default  
   - Install command override (if asked):

```bash
cd ../.. && pnpm install
```

If the simple `vercel` flow fights the monorepo, use:

```bash
cd ~/parkflow/apps/web
vercel --yes
```

Then open the Vercel dashboard and fix Build & Development Settings manually:

1. Go to **https://vercel.com/dashboard**  
2. Click **parkflow-web**  
3. **Settings → General → Root Directory** → set to `apps/web`  
   - If you deployed from inside `apps/web` already, root may already be correct.  
4. **Settings → Build & Development Settings**
   - Framework Preset: Next.js  
   - Build Command:

```bash
cd ../.. && pnpm --filter @parkflow/web build
```

   - Install Command:

```bash
cd ../.. && pnpm install
```

5. **Settings → Environment Variables** → Add:

| Name | Value | Environments |
| --- | --- | --- |
| `API_INTERNAL_URL` | your `RAILWAY_API_URL` (https://…railway.app) | Production, Preview |
| `NEXT_PUBLIC_API_URL` | leave empty, or set to same Railway URL | Production, Preview |

6. Click **Deployments → … → Redeploy**.

### 7.4 Copy the driver URL

After success, Vercel shows a URL like:

```text
https://parkflow-web.vercel.app
```

Paste into notes as `VERCEL_DRIVER_URL`.

Open it in the browser. You should see the ParkFlow driver site (login / how-to page).

---

## Part 8 — Deploy the operator website on Vercel

Same idea, second project.

```bash
cd ~/parkflow/apps/admin
vercel
```

Name it `parkflow-admin`.

In Vercel dashboard for `parkflow-admin`:

1. Root Directory: `apps/admin` (or deploy-from-folder equivalent)  
2. Install Command:

```bash
cd ../.. && pnpm install
```

3. Build Command:

```bash
cd ../.. && pnpm --filter @parkflow/admin build
```

4. Environment variables:

| Name | Value |
| --- | --- |
| `API_INTERNAL_URL` | your Railway API HTTPS URL |
| `NEXT_PUBLIC_API_URL` | empty or Railway URL |

5. Redeploy.

Copy URL like:

```text
https://parkflow-admin.vercel.app
```

into notes as `VERCEL_ADMIN_URL`.

---

## Part 9 — Connect the doors (CORS / origins)

The API only trusts certain website addresses.

1. Open Railway → your API service → **Variables**.  
2. Edit:

| Name | New value |
| --- | --- |
| `WEB_ORIGIN` | your `VERCEL_DRIVER_URL` (example `https://parkflow-web.vercel.app`) |
| `ADMIN_ORIGIN` | your `VERCEL_ADMIN_URL` (example `https://parkflow-admin.vercel.app`) |
| `API_BASE_URL` | your `RAILWAY_API_URL` |
| `COOKIE_SECURE` | `true` |

**No trailing slash.**  
Wrong: `https://parkflow-web.vercel.app/`  
Right: `https://parkflow-web.vercel.app`

3. Redeploy the API (Railway will often auto-restart when variables change).  
4. Also update your local `~/parkflow/.env` the same way so future deploys match.

---

## Part 10 — Final “does it work?” checklist

Do these in order.

### 10.1 API docs

Open:

```text
RAILWAY_API_URL/api/docs
```

Must load.

### 10.2 Driver login

1. Open `VERCEL_DRIVER_URL/login`  
2. Email: `driver@smartparking.demo`  
3. Password: `ParkFlow!2026`  
4. Click the eye icon if you want to see the password.  
5. Click **Sign in**.  
6. You should reach Explore.  
7. Search `Taksim`.  
8. Open **Taksim Smart Park**.  
9. Click reserve / book and finish mock payment if you want.

### 10.3 Operator login

1. Open `VERCEL_ADMIN_URL/login`  
2. Email: `operator@smartparking.demo`  
3. Password: `ParkFlow!2026`  
4. You should see **Istanbul command** dashboard with occupancy / ₺ revenue.  
5. Click **Live floor** — bay grid should load.  
6. Click **Reservations** — custom filters should work.

### 10.4 If login works but data fails

- Open browser DevTools → Network.  
- Look for red `/api/v1/...` calls.  
- `401` → clear site data for that Vercel URL, login again.  
- `Failed to fetch` / CORS → `WEB_ORIGIN` / `ADMIN_ORIGIN` do not match the exact Vercel URL.  
- `502` from rewrite → `API_INTERNAL_URL` on Vercel is wrong (must be Railway HTTPS URL).

---

## Part 11 — Optional: custom domains (pretty names)

Only after the `.vercel.app` and `.railway.app` URLs work.

### Driver domain example `app.yourdomain.com`

1. Buy/manage domain in Namecheap / Cloudflare / Google Domains.  
2. Vercel → parkflow-web → **Settings → Domains** → Add `app.yourdomain.com`.  
3. Vercel shows DNS records (A / CNAME).  
4. In your domain DNS panel, create exactly those records.  
5. Wait 5–30 minutes.  
6. Update Railway `WEB_ORIGIN` to `https://app.yourdomain.com`.

### Operator domain `ops.yourdomain.com`

Same on parkflow-admin; update `ADMIN_ORIGIN`.

### API domain `api.yourdomain.com`

Railway → Networking → Custom Domain → add `api.yourdomain.com` → create DNS CNAME as shown → update `API_BASE_URL` and both Vercel `API_INTERNAL_URL` values → redeploy all three.

---

## Part 12 — Optional: phone app (Expo)

Phones cannot use `localhost`. They need the public Railway API.

### 12.1 Install Expo tooling

```bash
npm install -g expo-cli eas-cli
```

### 12.2 Set API URL for mobile

```bash
cd ~/parkflow
```

Edit `.env`:

```env
EXPO_PUBLIC_API_URL=https://YOUR-RAILWAY-API-URL
```

### 12.3 Run on your phone (Expo Go)

1. Install **Expo Go** from App Store / Play Store.  
2. Computer and phone on the **same Wi‑Fi** (for LAN), or use tunnel mode.  
3. Terminal:

```bash
cd ~/parkflow
pnpm --filter @parkflow/mobile dev
```

4. Scan the QR code with Expo Go (Android) or Camera (iPhone).  
5. Login with `driver@smartparking.demo` / `ParkFlow!2026`.

### 12.4 Real store builds (advanced)

```bash
cd ~/parkflow/apps/mobile
eas login
eas init
eas build:configure
eas build --platform android
eas build --platform ios
```

You need Apple Developer / Google Play accounts for store submit.  
Push notifications are **not** fully wired in this POC.

---

## Part 13 — Local-only mode (no cloud websites)

Use this if you only want it on your laptop first.

### 13.1 Start Postgres with Docker

1. Install Docker Desktop: **https://www.docker.com/products/docker-desktop/**  
2. Open Docker Desktop and wait until it says running.  
3. Terminal:

```bash
cd ~/parkflow
docker compose up -d postgres
```

4. Put local DB in `.env`:

```env
DATABASE_URL=postgresql://parkflow:parkflow_dev@127.0.0.1:5432/parkflow
COOKIE_SECURE=false
WEB_ORIGIN=http://127.0.0.1:43123
ADMIN_ORIGIN=http://127.0.0.1:43124
API_BASE_URL=http://127.0.0.1:43120
NEXT_PUBLIC_API_URL=http://127.0.0.1:43120
```

5. Migrate + seed:

```bash
pnpm --filter @parkflow/database generate
pnpm db:migrate
pnpm db:seed
```

6. Start API (Terminal window 1):

```bash
cd ~/parkflow/apps/api
set -a && source ../../.env && set +a
pnpm build
node dist/main.js
```

7. Start driver (Terminal window 2):

```bash
cd ~/parkflow
pnpm --filter @parkflow/web dev
```

8. Start admin (Terminal window 3):

```bash
cd ~/parkflow
pnpm --filter @parkflow/admin dev
```

9. Open:

- Driver: http://127.0.0.1:43123/login  
- Admin: http://127.0.0.1:43124/login  
- API docs: http://127.0.0.1:43120/api/docs  

---

## Part 14 — Your filled cheat sheet (example shape)

When finished, your notes should look like this (fake values):

```text
NEON_DATABASE_URL=postgresql://user:pass@ep-abc.eu-central-1.aws.neon.tech/neondb?sslmode=require
JWT_ACCESS_SECRET=aaaaaaaa...
JWT_REFRESH_SECRET=bbbbbbbb...
HARDWARE_API_KEY=cccccccc...
RAILWAY_API_URL=https://parkflow-api-production-xxxx.up.railway.app
VERCEL_DRIVER_URL=https://parkflow-web.vercel.app
VERCEL_ADMIN_URL=https://parkflow-admin.vercel.app
```

Railway variables must use the Vercel URLs for `WEB_ORIGIN` / `ADMIN_ORIGIN`.  
Vercel variables must use the Railway URL for `API_INTERNAL_URL`.

---

## Part 15 — Order of operations (memory card)

Print this mentally:

1. Create Neon DB → copy URL  
2. Clone repo with Origin → `pnpm install`  
3. Put secrets in `.env`  
4. `generate` → `migrate` → `seed`  
5. Deploy API on Railway → copy API URL → open `/api/docs`  
6. Deploy driver on Vercel → copy URL  
7. Deploy admin on Vercel → copy URL  
8. Set `WEB_ORIGIN` + `ADMIN_ORIGIN` on Railway to those Vercel URLs  
9. Set `API_INTERNAL_URL` on both Vercel apps to Railway URL  
10. Redeploy everything once  
11. Login driver + operator and click around  

---

## Part 16 — Common “I am stuck” fixes

| What you see | What to do |
| --- | --- |
| `origin: command not found` | Add `~/.local/bin` to PATH (Part 1.3), new Terminal |
| Neon migrate error | Recopy connection string with `sslmode=require` |
| Railway build can’t find pnpm | Set Node 22 + pnpm in Railway settings; use the build command from Part 6.5 |
| Vercel build fails on workspace package | Install/build from monorepo root with the `cd ../.. && pnpm ...` commands |
| Website loads, login fails | Seed not run, or API URL wrong |
| Login works, dashboard 401 | Clear cookies/localStorage for that site, login again |
| CORS / blocked by browser | Origins must match **exactly** (https, no slash) |
| Map empty / crash | Hard refresh; map needs browser internet to OpenStreetMap |
| Phone can’t login | `EXPO_PUBLIC_API_URL` still points to localhost |
| `origin repo clone …` returns **403** | See **Part 1.6** below |

### 1.6 If `origin repo clone` says 403

Your login worked, but Origin refused **git** access to that repo. Do these in order:

1. Confirm you are on the **same Cursor account** that owns  
   https://cursor.com/codebase/amani-kanu/parkflow  
   (wrong Google/GitHub login is the #1 cause of 403 after a “successful” `origin auth login`).

2. Upgrade and re-login:

```bash
origin update
origin auth logout
origin auth login
origin auth status
```

3. Try an explicit git clone (note the `/git/` in the URL):

```bash
git clone https://origin.cursor.com/git/amani-kanu/parkflow.git
```

4. If that still 403s, open the codebase page → check **Settings / Access / Collaborators** and make sure your user can read the private repo. Visibility is Private by default.

5. Fallback: on https://cursor.com/codebase/amani-kanu/parkflow use **Download / Open in Cursor** if shown, or ask the repo owner to invite your Cursor account.

6. Origin CLI docs: https://cursor.com/docs/origin/cli

---

## Part 17 — Security reminder (even for demos)

Before showing investors on a public URL:

- Do not post your Neon URL or JWT secrets in Slack/screenshots  
- You may keep `DEMO_MODE=true` for the demo desk  
- Change demo passwords later if the link is widely shared  
- Visibility of the codebase is **Private** at https://cursor.com/codebase/amani-kanu/parkflow (change in settings there if you want)

---

## More technical reference

Shorter / more advanced notes: [deployment.md](./deployment.md)  
Architecture: [architecture.md](./architecture.md)  
Investor click-path inside the apps: [demo-script.md](./demo-script.md)
