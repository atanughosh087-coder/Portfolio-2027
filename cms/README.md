# Portfolio CMS (Payload 3)

Holds the content of the portfolio's **Projects** shelf (and, next, the
testimonials). The site keeps working without it, because it falls back to
`../assets/js/data.js`.

- Payload 3.94 on Next.js 16, SQLite database (a single local file).
- Collections: `projects`, `testimonials`, `media`, `users` (admin login).
- Public read API: `GET /api/projects?sort=order` and `GET /api/testimonials`.

## First run and creating your login

You need Node.js 20.9 or newer.

```bash
cd cms
```

```bash
cp .env.example .env
```

Open `.env` and set `PAYLOAD_SECRET` to a long random string. One way to get
one is `openssl rand -hex 32`. Leave `DATABASE_URL=file:./cms.db` as it is.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000/admin. The first time, Payload shows
**Create first user**. The email and password you enter there become your
admin login. There is no default account.

## Import the current projects

This copies the six books from `../assets/js/data.js` into the CMS. It is safe
to run again, because matching slugs are updated, not duplicated.

```bash
npm run seed
```

## Point the site at the CMS

1. In `../assets/js/data.js`, set `window.CMS_URL = 'http://localhost:3000'`.
2. Serve the site from a local server, for example `python3 -m http.server 5500`
   in the repo root. Then open http://localhost:5500.
3. `SITE_ORIGINS` in `.env` must list that origin. It already includes
   `http://localhost:5500`.

Edits in the admin panel now show up on the shelf after a reload. Lower
**order** puts a book nearer the front. **Book design** controls the cover
colours and pattern. Uploading a **Cover image** replaces the generated cover.

## Project fields

| Field | Used for |
|---|---|
| name, slug | Book title and id |
| order | Shelf position (1 = front) |
| year | Shown inside the book |
| industry | Highlighted pill |
| tags | The other pills |
| summary | One or two lines on the inside page |
| content | Full case study, for future project pages |
| coverImage | Optional real cover art |
| box.bg / fg / accent / motif | Generated cover colours and pattern |

## Deploying later

SQLite is fine for local use and a single small server. For hosting (Vercel,
Railway, a VPS), switch to Postgres with `@payloadcms/db-postgres`. Set
`DATABASE_URL`, `PAYLOAD_SECRET` and `SITE_ORIGINS` (your live site URL) as
environment variables, then run `npm run build` and `npm start`.
