# Portfolio — Full-stack (Next.js + Prisma + SQLite)

Dark, high-contrast technical portfolio with an animated intro, a dot-matrix portrait hero, a tech stack grid, an expandable services list, project case studies, an interactive "Break it if you can" playground and a working contact form, all served from a real backend API and database.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Prisma 6 · SQLite · Zod · Nodemailer (optional)

---

## Quick start

Requires **Node.js 20+**.

```powershell
cd portfolio
npm install                         # installs deps + generates the Prisma client
Copy-Item .env.example .env         # (macOS/Linux: cp .env.example .env)
npm run db:setup                    # creates prisma/dev.db and seeds it from src/data/seed.ts
npm run dev                         # http://localhost:3000
```

Production:

```powershell
npm run build
npm start
```

Test every API endpoint while the server is running (in a second terminal):

```powershell
npm run test:api
```

> Each run of `test:api` stores one test inquiry in the database.

---

## Replacing the content with your own

**Everything lives in one file: [`src/data/seed.ts`](src/data/seed.ts).** That includes name, role, bio, email, location, socials, stats, section headings (`profile.copy`), the education/internship/leadership timeline, tech stack, services, projects and the playground headline. Lines marked `// REVIEW` are placeholders to confirm.

1. Edit `src/data/seed.ts`.
2. Images live in `public/images/`:
   ```
   public/images/
   ├── portrait/
   │   ├── dharaneesh-original.jpg   ← untouched original photo
   │   └── dharaneesh-portrait.jpg   ← dark-theme version shown in the hero
   └── projects/
       ├── foodwise.svg              ← placeholder preview: swap for a screenshot (16:10)
       ├── pitchbridge.svg           ← placeholder preview: swap for a screenshot (16:10)
       └── placeholder.svg           ← automatic fallback if any image is missing
   ```
   Resume: `public/resume/Dharaneesh_TR_Resume.pdf`
3. Run `npm run db:seed`, then refresh the page. No rebuild is needed because pages read the database on every request.

Tips:
- **Portrait:** the hero shows the photo in monochrome with its edges faded into the background, plus an interactive dot layer that only appears under the cursor. To use a new photo with a plain background, regenerate the dark-theme version:
  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts\make-portrait.ps1 -In "C:\path\to\photo.jpg" -Out "$PWD\public\images\portrait\dharaneesh-portrait.jpg"
  ```
  The silhouette outline in that script is tuned to the current photo, so edit the `$pts` coordinates for a new pose, or supply a photo whose background is already removed.
- **Project images:** a missing or broken image falls back to `placeholder.svg`, so nothing shows as broken.
- **Favicon:** replace `src/app/icon.svg`.
- **Colors / fonts:** all design tokens are at the top of [`src/app/globals.css`](src/app/globals.css) (`--color-accent: #ff4d2d`, etc.).
- **Nav labels:** `NAV_LINKS` in [`src/components/Navbar.tsx`](src/components/Navbar.tsx).

---

## API reference

| Method | Endpoint | Description | Status codes |
|---|---|---|---|
| `GET` | `/api/health` | Liveness + DB check (`db`, `seeded`, `uptimeSeconds`) | 200 · 503 |
| `GET` | `/api/portfolio` | Profile, timeline, tech stack categories, services, projects | 200 · 503 (not seeded) · 500 |
| `GET` | `/api/projects` | Project list without long descriptions. Optional `?tag=Agents` filter | 200 · 500 |
| `GET` | `/api/projects/:slug` | Full project detail | 200 · 400 · 404 |
| `POST` | `/api/contact` | Validate and store an inquiry, then notify by webhook/SMTP if configured | 201 · 400 · 415 · 422 · 429 · 500 |
| `GET` | `/api/contact` | List stored inquiries. Needs `Authorization: Bearer $ADMIN_TOKEN` | 200 · 401 · 404 (no token set) |

### Contact payload

```json
{
  "name": "Ada Lovelace",          // required, 2–100 chars
  "email": "ada@example.com",      // required, valid email
  "company": "Analytical Engines", // optional
  "budget": "$15k – $50k",         // optional: "< $5k" | "$5k – $15k" | "$15k – $50k" | "$50k+" | "Not sure yet"
  "message": "We'd like to build…" // required, 10–5000 chars
}
```

A validation failure returns `422` with per-field messages:

```json
{ "error": { "status": 422, "message": "Please fix the highlighted fields.",
             "fields": { "email": "Please enter a valid email address." } } }
```

Extra protections: a hidden honeypot field (`website`) and an in-memory rate limit of 5 submissions per 10 minutes per IP.

### Try it manually (PowerShell)

```powershell
Invoke-RestMethod http://localhost:3000/api/health
Invoke-RestMethod http://localhost:3000/api/portfolio | ConvertTo-Json -Depth 6
Invoke-RestMethod http://localhost:3000/api/projects
Invoke-RestMethod http://localhost:3000/api/projects/foodwise
Invoke-RestMethod -Method Post http://localhost:3000/api/contact -ContentType 'application/json' -Body '{"name":"Ada","email":"ada@example.com","message":"Hello there, testing the form."}'
```

curl (macOS/Linux/Git Bash):

```bash
curl -s localhost:3000/api/health
curl -s -X POST localhost:3000/api/contact -H 'Content-Type: application/json' \
  -d '{"name":"Ada","email":"ada@example.com","message":"Hello there, testing the form."}'
```

Browse stored inquiries with `npm run db:studio` (Prisma Studio), or set `ADMIN_TOKEN` in `.env` and call `GET /api/contact`.

---

## Environment variables

See [`.env.example`](.env.example).

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLite file (default `file:./dev.db`) |
| `NEXT_PUBLIC_SITE_URL` | Base URL for metadata |
| `CONTACT_WEBHOOK_URL` | Optional. POSTs `{ text, content, inquiry }`, which works with Slack, Discord, Zapier and n8n |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` | Optional email notification |
| `ADMIN_TOKEN` | Enables `GET /api/contact` |

Inquiries are **always** saved to the database. Notifications are best-effort and never fail the request.

---

## Project structure

```
portfolio/
├── prisma/
│   ├── schema.prisma          # Profile, TimelineItem, SkillCategory, Service, Project, Inquiry
│   └── seed.ts                # loads src/data/seed.ts into the DB
├── public/images/             # portrait + project previews (replace these)
├── scripts/test-api.mjs       # endpoint smoke tests
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── contact/route.ts
│   │   │   ├── health/route.ts
│   │   │   ├── portfolio/route.ts
│   │   │   └── projects/route.ts, [slug]/route.ts
│   │   ├── globals.css        # design tokens + utilities
│   │   ├── icon.svg           # favicon
│   │   ├── layout.tsx
│   │   └── page.tsx           # server component, reads from the DB
│   ├── components/            # Intro, Navbar, Hero, DotPortrait, About, Services,
│   │                          # Projects, Playground, Contact, ContactForm, Modal, Footer, ui
│   ├── data/seed.ts           # ← ALL CONTENT LIVES HERE
│   ├── lib/                   # prisma client, data access, validation, notify, http helpers
│   └── types/portfolio.ts
├── .env.example
└── package.json
```

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run db:setup` | Create tables + seed |
| `npm run db:push` | Sync schema → DB |
| `npm run db:seed` | Re-load content from `src/data/seed.ts` (inquiries are kept) |
| `npm run db:studio` | Browse the DB in Prisma Studio |
| `npm run test:api` | Smoke-test all endpoints |
| `npm run lint` | Type-check |

## Deploying

SQLite works on any host with a persistent disk (a VPS, Railway or Fly.io with a volume). For serverless hosts like Vercel, switch to Postgres:

1. In `prisma/schema.prisma` set `provider = "postgresql"`.
2. Set `DATABASE_URL` to your Postgres connection string (Neon, Supabase, RDS…).
3. Run `npm run db:setup` once against it.

## Accessibility & motion

- The intro is skippable (button, Esc, Enter or Space), plays once per browser session, and is skipped entirely under `prefers-reduced-motion`.
- All canvas effects pause when scrolled off-screen and fall back to static rendering when reduced motion is on.
- Modals trap Escape, restore focus and lock background scroll.
