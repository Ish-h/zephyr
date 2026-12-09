# Zephyr Lead Portal

A full-stack mini CRM built to learn and demonstrate the complete request cycle:
**Next.js form → Express API → Prisma → database → admin dashboard.**

The public side collects quote requests. The admin side (staff login) lists every
lead and lets staff update its status, add notes, filter, or delete it.

## Screenshots

| Public site | Staff login |
|---|---|
| ![Landing page](docs/screenshots/landing-page.png) | ![Staff login](docs/screenshots/staff-login.png) |

![Admin dashboard](docs/screenshots/admin-dashboard.png)

---

## Stack

| Layer | Technology | Port |
|---|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4 | 3000 |
| Backend | Node.js, Express 5, JWT, bcryptjs | 5000 |
| Database | SQLite via Prisma (MySQL-ready) | file |
| Tooling | ESLint, nodemon, Prisma Studio | — |

---

## Project structure

```
spiderworks-lead-portal/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      User + Lead models
│   │   ├── seed.js            creates the admin account
│   │   └── dev.db             local database (gitignored)
│   ├── routes/
│   │   ├── authRoutes.js      POST /api/auth/login, GET /api/auth/me
│   │   └── leadsRoutes.js     CRUD for leads
│   ├── middleware/
│   │   └── authMiddleware.js  JWT checkpoint
│   ├── lib/prisma.js          shared Prisma client
│   ├── scripts/               test and debugging utilities
│   ├── .env                   secrets (gitignored)
│   ├── .env.example           template for a fresh machine
│   └── server.js              Express entry point
├── frontend/
│   ├── src/app/
│   │   ├── layout.js          shared shell
│   │   ├── page.js            public landing page
│   │   ├── login/             staff login form
│   │   ├── admin/             protected dashboard
│   │   ├── icon.svg           wind mark used as the favicon
│   │   └── globals.css        Tailwind + global styles
│   ├── src/components/
│   │   ├── SiteHeader.js
│   │   ├── SiteFooter.js
│   │   ├── QuoteForm.js
│   │   └── admin/             dashboard + app shell
│   ├── src/lib/
│   │   ├── api.js             fetch wrapper + token storage
│   │   └── constants.js       services, statuses, badge colors
│   ├── .env.local             NEXT_PUBLIC_API_URL (gitignored)
│   ├── .env.example           template for a fresh machine
│   └── package.json
└── docs/                      step guides, index, and screenshots
```

---

## Brand palette

The UI uses a cherry-inspired palette, defined once as Tailwind v4 theme tokens in
`frontend/src/app/globals.css`.

| Token | Hex | Used for |
|---|---|---|
| Cocoa | `#2C120D` | headings, footer, hero background, dark cards |
| Mulberry | `#630625` | deep accents, qualified status, success banners |
| Cherry Rose | `#A43255` | primary buttons, links, new-lead status, logo gradient |
| Linen | `#EFEADC` | warm section background, admin page background |
| Porcelain | `#FEFDFB` | cards, inputs, page surface |

Each colour has a 50–950 scale (`bg-cherry-50`, `text-cocoa-800`, and so on) so
hover, focus, border, and badge states stay consistent. To change the brand
later, edit the tokens in `globals.css`; every screen updates at once.

---

## Prerequisites

- **Node.js 20.9 or newer** (we used 22.14)
- **npm** (comes with Node.js)
- **Git** (for the repository; optional to run the app)

Check:

```powershell
node -v
npm -v
```

---

## First-time setup

Run these once after cloning or downloading the project.

### 1. Backend

```powershell
cd "C:\Users\Isha Hussain\Documents\Default Project\spiderworks-lead-portal\backend"
npm install
npx prisma migrate dev
npm run db:seed
```

What each does:

- `npm install` — downloads Express, Prisma, JWT, bcrypt, etc.
- `npx prisma migrate dev` — creates `prisma/dev.db` and the tables from
  `schema.prisma`.
- `npm run db:seed` — creates the admin account from `ADMIN_EMAIL` and
  `ADMIN_PASSWORD` in `.env`.

Expected output of the seed:

```
✅ Admin ready: admin@zephyr.in
```

### 2. Frontend

```powershell
cd "C:\Users\Isha Hussain\Documents\Default Project\spiderworks-lead-portal\frontend"
npm install
```

The file `frontend/.env.local` must contain:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

> **Fresh machine?** Create both local config files from the templates:
>
> ```powershell
> cd backend
> Copy-Item .env.example .env
> cd ..\frontend
> Copy-Item .env.example .env.local
> ```
>
> Then change `JWT_SECRET` and `ADMIN_PASSWORD` in `backend/.env`.
> `.env` and `.env.local` are intentionally not committed.

---

## Run the project

Use **two terminals**. Keep both running.

### Terminal 1 — backend

```powershell
cd "C:\Users\Isha Hussain\Documents\Default Project\spiderworks-lead-portal\backend"
npm run dev
```

Wait for:

```
✅ API listening on http://localhost:5000
```

### Terminal 2 — frontend

```powershell
cd "C:\Users\Isha Hussain\Documents\Default Project\spiderworks-lead-portal\frontend"
npm run dev
```

Wait for:

```
Local: http://localhost:3000
```

### Open

| URL | What |
|---|---|
| http://localhost:3000 | Public landing page + quote form |
| http://localhost:5000 | API health check (JSON) |
| http://localhost:3000/login | Staff login |
| http://localhost:3000/admin | Protected lead dashboard |

### Admin credentials

```
Email:    admin@zephyr.in
Password: Admin@123
```

These are defined in `backend/.env`. Change them before any public deployment.

---

## Test the public flow

1. Open http://localhost:3000.
2. Scroll to **Request a quote**.
3. Submit with empty fields → red messages appear under each field.
4. Fill valid details → click **Send request**.
5. The button shows **Sending...**, then a green confirmation banner appears.
6. Check the database:

```powershell
cd "C:\Users\Isha Hussain\Documents\Default Project\spiderworks-lead-portal\backend"
node scripts/check-db.js
```

The lead should be listed.

---

## Test the admin flow

1. Open http://localhost:3000/login.
2. The demo credentials are pre-filled. Click **Sign in**.
3. You land on `/admin` and see the lead you just submitted.
4. Change its **status** in the dropdown → a green “Status updated…” banner appears.
5. Click **Details** → read the full message, type an internal note, click **Save notes**.
6. Use the status cards or the search box to filter the list.
7. Turn on **Auto** to poll for new leads every 30 seconds. The label under the
   buttons shows when the last successful refresh happened.
8. With more than eight matches, use **Show 8 more** to page through the list.
9. Click **Delete lead** and confirm → the row disappears.
10. Click **Log out** → you return to `/login`. Visiting `/admin` now redirects
    back to `/login`.

What is happening under the hood:

- Login returns a JWT, stored in `localStorage` as `zephyr_token`.
- Every admin request adds `Authorization: Bearer <token>`.
- A `401` response clears the token and redirects to `/login`.
- The dashboard guard is client-side. The real protection is still the API:
  without a valid token, `GET/PUT/DELETE /api/leads` return `401`.

> **Security note:** `localStorage` is easy to learn with, but any XSS on the
> page could read the token. A production build should use an httpOnly cookie
> set by the server instead. See `docs/STEP-07-EXPLAINED.md`.

---

## Useful commands

Run from the `backend/` folder unless noted.

| Command | Purpose |
|---|---|
| `npm run dev` | start API with auto-restart |
| `npm start` | start API without nodemon |
| `npm run db:migrate` | apply schema changes |
| `npm run db:seed` | create/reset the admin account |
| `npm run db:clear-leads` | delete every lead after a demo (asks first) |
| `npm run db:studio` | open Prisma Studio at :5555 |
| `node scripts/check-db.js` | print users and leads |
| `node scripts/add-test-lead.js` | insert one sample lead |
| `npm run test:auth` | 6 auth checks |
| `npm run test:leads` | 13 lead endpoint checks (cleans up) |

From `frontend/`:

| Command | Purpose |
|---|---|
| `npm run dev` | start Next.js on :3000 |
| `npm run lint` | check code quality |
| `npm run build` | production build |
| `npm start` | run the production build |

---

## API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | public | email + password → JWT |
| GET | `/api/auth/me` | admin | current user from token |
| POST | `/api/leads` | public | create a lead |
| GET | `/api/leads` | admin | list leads (`?status=New` optional) |
| PUT | `/api/leads/:id` | admin | update `status` / `notes` |
| DELETE | `/api/leads/:id` | admin | delete a lead |

Admin requests need:

```
Authorization: Bearer <token>
```

---

## Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| `EADDRINUSE :5000` or `:3000` | Port already in use | Stop the other process, or change `PORT` / run `npm run dev -- -p 3001` |
| Form says "Could not reach the server" | Backend not running | Start terminal 1; confirm http://localhost:5000 |
| CORS error in browser console | The frontend origin is not in `CORS_ORIGIN` | Add the exact frontend URL to `CORS_ORIGIN` and restart the API; leave it empty for local development |
| `Environment variable not found: DATABASE_URL` | Running from the wrong folder | `cd backend`, check `.env` exists |
| Login always fails | Seed not run or password changed | `npm run db:seed` |
| Dashboard sends you back to login | No token, expired token, or token secret changed | Sign in again; keep `JWT_SECRET` stable |
| Dashboard says "Could not reach the API" | Backend stopped or wrong `NEXT_PUBLIC_API_URL` | Start the backend; check `frontend/.env.local`, then restart Next |
| Status or notes do not save | Token expired (401) or backend error | Read the banner; sign in again; check the backend terminal |
| Lead deleted but row stays | Delete request failed | Press Refresh; check the error banner and backend logs |
| `P1001` (MySQL later) | Database server unreachable | Start MySQL; check `DATABASE_URL` |
| Frontend ignores `.env.local` | Env files load at startup | Stop and restart `npm run dev` |
| Tables missing | Migration not run | `npx prisma migrate dev` |
| Prisma client out of date | Schema changed | `npx prisma generate` |

---

## Reset the database

This deletes all data and rebuilds the tables. Safe during learning.

```powershell
cd backend
Remove-Item prisma\dev.db
npx prisma migrate dev
npm run db:seed
```

---

## Switch to MySQL later

The application code does not change. Only the connection and one schema line.

1. Install MySQL and create a database, for example `zephyr`.
2. In `backend/.env`:

```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/zephyr"
```

3. In `backend/prisma/schema.prisma`, change:

```prisma
provider = "mysql"
```

4. Delete the SQLite migration history and database:

```powershell
Remove-Item -Recurse -Force prisma\migrations
Remove-Item prisma\dev.db
```

5. Rebuild and seed:

```powershell
npx prisma migrate dev --name init
npm run db:seed
```

All API and frontend code stays exactly the same.

---

## Deploy

Two pieces: the Express API and the Next.js site. They can run on the same server
or on different hosts. Each needs its production environment variables.

> New to Git or hosting? The full walkthrough (Git, GitHub, MySQL, Render,
> Vercel) is kept in the local `docs/` folder and is not published with the
> repository. This section is the short version.

### 1. Database

SQLite is fine for a demo. For a real deployment use MySQL with a managed host,
then follow [Switch to MySQL later](#switch-to-mysql-later). Run:

```powershell
npx prisma migrate deploy
npm run db:seed
```

`migrate deploy` applies existing migrations and never prompts. Use it in
production instead of `migrate dev`.

### 2. Backend environment

| Variable | Production value |
|---|---|
| `PORT` | port given by your host (often `8080`) |
| `DATABASE_URL` | MySQL connection string |
| `JWT_SECRET` | a new 96-character random string |
| `ADMIN_EMAIL` | your real admin email |
| `ADMIN_PASSWORD` | a strong password, not `Admin@123` |
| `CORS_ORIGIN` | the deployed frontend URL, e.g. `https://zephyr.vercel.app` |

Generate a secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Frontend environment

Set the API URL **before building**; `NEXT_PUBLIC_` values are baked into the
bundle at build time.

```env
NEXT_PUBLIC_API_URL=https://your-api-host.example.com
```

Then:

```powershell
cd frontend
npm run build
npm start
```

### 4. Start the API

```powershell
cd backend
npm start
```

### 5. Pre-launch checklist

- [ ] `JWT_SECRET` is fresh and long
- [ ] `ADMIN_PASSWORD` is not the demo password
- [ ] `CORS_ORIGIN` lists only your real frontend origin
- [ ] `NEXT_PUBLIC_API_URL` points at the deployed API
- [ ] HTTPS is enabled on both hosts
- [ ] Backups are set up for the database
- [ ] You accept the `localStorage` token trade-off, or switch to httpOnly cookies

---

## Current status

| Step | Feature | Status |
|---|---|---|
| 1 | Express server | ✅ |
| 2 | Database + Prisma | ✅ |
| 3 | Auth API + JWT | ✅ |
| 4 | Leads API | ✅ |
| 5 | Next.js landing page | ✅ |
| 6 | Quote form → API | ✅ |
| 7 | Login + admin dashboard | ✅ |
| 8 | Polish, docs, deploy prep | ✅ |

Each step has a written guide (`.md`) and an offline Word copy (`.docx`). They
are study material and are kept in the local `docs/` folder only; the repository
ships the app, not the tutorial. The `docs/screenshots/` images above are the
exception, because the README displays them.
