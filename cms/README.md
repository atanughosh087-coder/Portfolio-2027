# Portfolio CMS (Payload 3 on Neon)

Holds the content of the portfolio's **Projects** shelf (and, next, the
testimonials). The site keeps working without it, because it falls back to
`../assets/js/data.js`.

- Payload 3.94 on Next.js 16.
- Backend: Neon project `square-feather-32546079`, branch `production`.
  Everything is declared in [`neon.ts`](neon.ts).

| Neon service | Used for | Code |
|---|---|---|
| Lakebase Postgres | Payload's database (node-postgres, pooled `DATABASE_URL`) | `src/payload.config.ts`, `src/migrations/` |
| Object Storage | Media uploads (private bucket `uploads`) | `s3Storage()` in `src/payload.config.ts` |
| Auth (Managed Better Auth) | Visitor/member login, separate from Payload's admin login | `src/lib/neon/auth.ts`, `/api/auth/*`, `/api/me` |
| AI Gateway | Draft a one-line book summary (signed-in only) | `POST /api/ai/summary` |
| Functions | Public read-only shelf API next to the database | `functions/projects.ts` |
| Realtime | Live query of the shelf | `src/lib/neon/realtime.ts`, `POST /api/live/projects` |

## First run and creating your admin login

You need Node.js 20.9 or newer and the Neon CLI (`npm i -g neon`).

```bash
cd cms
```

```bash
neon login
```

```bash
neon env pull
```

That writes the Neon values into `.env.local`. Then add `PAYLOAD_SECRET` and
`NEON_AUTH_COOKIE_SECRET` to `.env.local` (see `.env.example`).

```bash
npm install
```

```bash
npm run migrate
```

On a fresh Neon branch, that creates the tables. It runs over the direct
(unpooled) connection.

```bash
npm run dev
```

Open http://localhost:3000/admin. The first time, Payload shows **Create first
user**, and that becomes your admin login. There is no default account.

`npm run seed` copies the six books from `../assets/js/data.js` into the CMS
(the production branch already has them). Re-running it updates matching
slugs.

## Changing the schema

After editing a collection, run `npm run migrate:create -- <name>`, then
`npm run migrate`. Dev auto-push is off, so the database only changes through
committed migrations.

## Neon commands you'll use

- `neon deploy`: apply `neon.ts` (services and Functions) to the linked branch, then refresh `.env.local`.
- `neon config plan`: preview what `deploy` would change.
- `neon checkout dev --create`: a throwaway branch (7-day TTL) with its own data, files and auth users.
- `neon functions list`: shows the Projects API URL.

## Endpoints

| Route | Auth | Purpose |
|---|---|---|
| `/admin` | Payload login | Edit projects, testimonials, media |
| `GET /api/projects?sort=order` | public | Payload REST |
| `/api/auth/*` | public | Neon Auth proxy (sign-up, sign-in, sign-out, session) |
| `GET /api/me` | Neon Auth session | Current user, otherwise 401 |
| `POST /api/ai/summary {slug}` | Neon Auth session | AI Gateway summary. Needs AI credits on the Neon account |
| `POST /api/live/projects` | public | Sealed Realtime query for the shelf (public data) |
| Function `projects` | public | `GET /` all projects, `GET /:slug` one |

## Point the site at the CMS

In `../assets/js/data.js`, set `window.CMS_URL` to this app's URL (for example
`http://localhost:3000`). `SITE_ORIGINS` must include the site's origin.

## Deploying

Host this Next.js app on Vercel (or any Node host). Copy the env vars with
`neon env pull`, plus your app secrets, into the host. On Vercel, keep
node-postgres with Fluid compute, as Neon recommends. Then add the live site
origin to `SITE_ORIGINS` and to Neon Auth trusted domains:

```bash
neon neon-auth domain add https://your-site.example
```
