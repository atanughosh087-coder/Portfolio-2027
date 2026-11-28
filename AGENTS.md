# AGENTS.md: read this first

This is the working agreement for any AI agent (or human) touching this repo.
It holds the context you need to continue exactly where the last agent stopped.

## Mandatory: log every change

1. **Before you finish any task**, add an entry at the top of `CHANGES.md`. Give
   the date, what changed, the files touched, and *why*, including the user's
   request or decision that led to it.
2. If a decision from the conversation changes how the site should look or
   behave, also update **Design rules** or **Current state** below. Do this
   even if no code changed.
3. Keep entries factual. Say what was verified (for example "screenshotted at
   1440px, no console errors") and what was not.
4. Commit `CHANGES.md` and `AGENTS.md` in the same commit as the code they
   describe.

## What this is

The personal portfolio of **Atanu**, a visual designer (currently at
Flipkart, previously at Represent Media, based in India). It is a static
one-page site with one signature interaction per section, plus an optional
Payload CMS for project content.

```
index.html               page markup (sections: #home, #projects, #testimonials, #contact)
assets/css/main.css      all styles, grouped by section, design tokens at the top
assets/js/data.js        static content (PROJECTS, CONTACT, CMS_URL)
assets/js/cursor.js      global custom cursor + rubber-band dot trail (window.cursor API)
assets/js/nav.js         Lenis smooth scroll, scrollspy pill, nav CTA (window.site API)
assets/js/hero.js        clock, ruler, selection-square reveal, magnetic stickers
assets/js/shelf.js       scroll-driven 3D book shelf + 3D opening book viewer
assets/js/testimonials.js hanging cards on a wire (sway, shimmer, flip)
assets/js/owl-world.js   footer three.js world (ES module, loaded via importmap)
cms/                     Payload 3 CMS on Neon (neon.ts, functions/, see cms/README.md)
docs/IDEAS.md            library research + suggestions (done / proposed / risky)
CHANGES.md               change log, newest first
```

## Run it

The page uses an ES module (`owl-world.js`), so it must be served over HTTP,
not opened as a file:

```bash
python3 -m http.server 5500
```

Then open http://localhost:5500. For the CMS, see `cms/README.md`.

External scripts are pinned: three@0.160.0 (importmap) and lenis@1.1.13, both
from jsdelivr. Fonts are Inter Tight, Newsreader, Space Mono, Caveat and
Silkscreen (Google Fonts).

## Design rules (from the owner, keep them)

- **Minimal and premium.** Every section is calm, with **one** distinctive
  visual element. Do not add decoration for its own sake.
- **White background** everywhere except the footer world. No black section
  backgrounds and no dotted patterns. The faint 100px grid in the hero is
  wanted.
- **Green is the accent:** `--green #3f7a55`, a soft sage that must stay
  clearly different from the near-black text `#161616`. Each project
  temporarily sets `--accent` to its own colour.
- **Typography:** Inter Tight for UI, headings and body. Newsreader serif only
  for bookish details (book covers, inside pages, quotes). Silkscreen only for
  the hero name. Caveat only for "Hi, my name is".
- **Shapes:** every button, CTA, tab and pill is **fully rounded** (`border-radius:99px`).
- **No AI-slop text.** Never add eyebrow labels or dots before headings ("•
  KIND WORDS"), filler stats ("06 brands, one standard") or extra helper text.
  Copy is precise and minimal. Let interactions do the talking.
- **The name appears once**, in the hero. Do not add a logo or name in the nav.
- **No copyright line.** The footer bar is only Back to top + section links.
- Respect `prefers-reduced-motion` (every module checks it) and touch devices.
  The custom cursor is for fine pointers only.

## Current state (update when it changes)

- **Nav:** Home / Projects / Testimonials, with a black pill that slides to
  the section in view. On the right, "Available for thoughtful projects" is
  text plus a pulsing dot. "Get in touch" slides in once the hero has
  scrolled away. The nav stays on top of everything, including the book
  viewer.
- **Hero:** "Hi, my name is", ATANU in a green Figma-style bounding box, two
  floating tags (Flipkart / Represent Media), the headline with a spinning
  flower, a pill pair of CTAs, and Visual Designer / India stickers that float
  and are pulled toward the cursor. Near the name, a selection square reveals
  an inverted green copy.
- **Cursor:** a dot, an optional label pill and an 18-dot spring chain (the
  rubber-band trail), across the whole site. Any element with
  `data-cursor="Label"` shows that label.
- **Projects:** six books, with Flipkart at the front. The order comes from
  `order` in data/CMS and should be chronological, newest first; the other
  years are not confirmed yet.
  - **Scrolling:** vertical scroll walks through the books (a sticky stage,
    one step per book). There is no horizontal hijacking.
  - **Covers:** the art is generated SVG with an aged-paper CSS overlay.
  - **Opening a book:** clicking the open cover flies it to the centre, the
    hard cover swings open, and two leaves turn. Inside are the chapter
    number, name, pills, summary and "Read the case study". The case study
    link is a placeholder.
- **Testimonials:** four hanging ID cards that flip to the quote. The names,
  quotes and photos are placeholders.
- **Footer:** a 100vh three.js valley (hills, lake, pines, wind in the grass,
  mist, owls carrying letters) behind a glass "Send an owl" card with
  LinkedIn / Instagram / Email.
- **CMS:** Payload 3 on **Neon** (project `square-feather-32546079`, branch
  `production`, declared in `cms/neon.ts`). Projects and Testimonials
  collections, the six projects already in the database, and CORS for the
  site. The site uses the CMS only when `window.CMS_URL` is set. Testimonials
  are **not yet** read from the CMS.
  - **Postgres:** `@payloadcms/db-postgres` with the pooled `DATABASE_URL`.
    Dev push is off; schema changes are migrations in `cms/src/migrations`,
    applied with `npm run migrate` over `DATABASE_URL_UNPOOLED`.
  - **Object Storage:** media uploads go to the private `uploads` bucket via
    `@payloadcms/storage-s3` (`forcePathStyle`).
  - **Auth:** Neon Auth (Managed Better Auth) at `/api/auth/*`, with `/api/me`
    protected. It is separate from Payload's own `/admin` login.
  - **AI Gateway:** `POST /api/ai/summary` (signed-in only). The account has
    no AI credits yet, so it returns `paid_plan_required` (403 from the
    gateway).
  - **Functions:** `projects` serves a public read-only shelf API at
    `https://br-divine-mountain-betplbp4-projects.compute.c-9.us-east-2.aws.neon.tech/`.
  - **Realtime:** `POST /api/live/projects` returns a sealed live query of the
    shelf. The site does not subscribe to it yet.

## Open TODOs (owner to supply)

- Real LinkedIn and Instagram URLs, and the real email (in `assets/js/data.js` → `CONTACT`).
- Each project's year, its real order, summary, tags and, ideally, real cover art.
- Real testimonial names, roles, quotes and photos.
- A case study page per project. "Read the case study" currently goes nowhere.
- Hosting decision for the site and the CMS (see `cms/README.md`).
- Buy AI Gateway credits on the Neon Billing page if the AI summary should work.
- Optional next steps: the site subscribes to the shelf live query, or
  reads from the `projects` Function instead of the CMS server.

## Testing notes

- Playwright and Chromium are available in the agent container. Serve with
  `python3 -m http.server 5500`, then screenshot at 1440×900. Check the hero,
  the shelf at several scroll positions, the book open/close (`Escape`
  closes), the testimonials and the footer.
- Chromium flags containing "unsafe" are blocked in this environment. The
  default headless launch renders WebGL fine.
- `cms/AGENTS.md` is written by `next dev`. Leave it alone.
- **Neon from the agent container:** the egress proxy blocks raw TCP to
  Postgres (5432) and WebSocket upgrades. Payload routes that touch the
  database, and Realtime subscriptions, cannot be exercised from here; they
  work on a normal host. Neon's HTTPS APIs (Auth, S3, AI Gateway, Function
  URLs, the `/sql` HTTP endpoint) do work. Run Node with
  `NODE_USE_ENV_PROXY=1` so `fetch` and the AWS SDK use the proxy.
- Neon CLI auth in the container uses an API key injected by the proxy for
  `console.neon.tech`. The local profile holds only a placeholder.
