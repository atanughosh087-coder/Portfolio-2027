# CHANGES

Newest first. Every agent adds an entry before finishing (see AGENTS.md).
Each entry says what changed, the files, why (the request or decision behind
it), and what was verified.

---

## 2026-11-28 · Big redesign pass: structure, shelf, book viewer, owl world, CMS

**Why:** the owner's long review asked for the following.
- **Nav:** remove the name from the nav. "Available for thoughtful projects"
  moves to the nav as plain text. The Let's talk button goes. "Get in touch"
  joins the nav after the hero. The nav should show the current section.
- **Hero:** smaller name box and tags. More motion. Fill the empty space with
  a rubber-band cursor trail. Better CTAs. Everything rounded.
- **Projects:** books that feel old (texture, shadows), Flipkart in front,
  chronological order, pills instead of "Consumer Tech / 3 projects".
  Vertical scrolling walks through all the books. A real 3D book opening
  replaces the white sheet.
- **Testimonials:** no dot eyebrows or filler text. Keep "click or tap to flip".
- **Footer:** 100vh, a live three.js world (curved grassy grounds, a lake, a
  forest, owls carrying letters, Deathly Hallows mood, no castle), with a
  connect card. No copyright line, only Back to top and the section links.
- **Process:** add AGENTS.md and CHANGES.md, research libraries and suggest
  ideas, and scaffold Payload CMS so the owner can create a login.

**What changed**
- **Restructure:** the single `index.html` was split into `index.html`,
  `assets/css/main.css` and `assets/js/{data,cursor,nav,hero,shelf,testimonials,owl-world}.js`.
- **Nav (`nav.js`):** Lenis smooth scroll, a scrollspy with a sliding black
  pill, and the "Get in touch" pill that appears with `body.past-hero`. The
  wordmark and Let's talk button are removed.
- **Cursor (`cursor.js`):** a new global cursor, a dot plus a label pill
  driven by `data-cursor`, and an 18-dot spring chain trail that stretches,
  overshoots and fades. The label is re-checked on scroll so it never goes
  stale.
- **Hero (`hero.js`, CSS):**
  - The name box and tags are smaller, and the tags sit outside the box and
    float.
  - The stickers bob and are still magnetic.
  - The availability line moved to the nav.
  - The CTAs are a rounded pill pair: green "Get in touch" and plain "See
    selected work".
- **Projects (`shelf.js`):**
  - The sticky stage is driven by vertical scroll, with a hold on each book.
    Tabs, spines and arrow keys scroll to a book. Wheel and drag hijacking
    are removed.
  - Spines are thinner (0.12·H).
  - New book art: a bordered cover with "CHAPTER 0X", a serif title, the
    motif and the industry; the spine has gilt bands, an emblem, a serif
    title and the chapter number.
  - An aged-paper overlay adds grain, foxing and a vignetted edge, with a
    floor shadow under the shelf.
  - The caption is the name plus pills: the industry is highlighted, then the
    tags.
  - New 3D book viewer: the cover flies from the shelf to the centre, the
    hard cover opens on its spine, and two leaves turn. Inside are the
    chapter number, name, pills, summary and a case study CTA. Escape, the
    backdrop or Close reverses it all back into the shelf.
- **Data (`data.js`):** the project data moved here in a CMS-shaped format
  (`slug, name, order, year, industry, tags, summary, box{bg,fg,accent,motif}`).
  The order is now Flipkart, Acerpure, Jhulki, PCPA, IICF, Nation with Namo.
  Only Flipkart's position is confirmed; the rest await the owner's years.
- **Testimonials:** removed the "Kind words" eyebrow, the "06 brands" line,
  "The people make the work" and "Hover to shimmer". Kept "Click or tap a
  card to flip it". The cards show only their number at the top.
- **Footer (`owl-world.js`):**
  - **Scene:** a procedural three.js scene with fbm hills and a curved
    foreground slope, a carved lake with a fresnel/ripple water shader,
    1,300 instanced pines, 52k wind-animated grass blades, mist sprites, a
    gradient sky with a sun glow, and 11 low-poly owls flapping and gliding
    along loops with letters in their beaks.
  - **Behaviour:** it renders only while the footer is visible, draws one
    static frame for reduced motion, and falls back to a CSS gradient. A
    glass connect card sits on top (LinkedIn / Instagram / Email from
    `CONTACT`), with a bottom bar of Back to top and the section links.
- **CMS (`cms/`):**
  - Scaffolded with `create-payload-app` (blank, SQLite).
  - Added `Projects` and `Testimonials` collections with public read, CORS
    from `SITE_ORIGINS`, and an `npm run seed` script that imports
    `data.js`.
  - Fixed `.env.example`, ignored `*.db`, and wrote `cms/README.md` with the
    first-login steps.
  - The site fetches `CMS_URL/api/projects` when `CMS_URL` is set, and falls
    back to static data otherwise.
- **Docs:** `AGENTS.md`, this file and `docs/IDEAS.md`.

**Verified**
- **Site:** served over HTTP and screenshotted at 1440×900 in headless
  Chromium with no page errors. The checks covered the hero (trail, selection
  square), the shelf at the top and 40% scroll, the book open, open state and
  close, the testimonials, and the footer world.
- **CMS:** `tsc` passes. `next dev` serves `/admin` (200),
  `/admin/create-first-user` (200) and `/api/projects` with a CORS header for
  `http://localhost:5500`. The seed imported all six projects. The site
  rendered tab names from the CMS when `CMS_URL` was set.
- **Phone (iPhone 13 emulation):** the hero, shelf and open book were
  checked. On phones the nav "Get in touch" now shows only its arrow icon,
  and the Flipkart tag no longer covers "Hi, my name is".
- **Not verified:** Safari and Firefox, the footer on a phone, and real-GPU
  frame rate of the footer.

---

## 2026-11-26 · Owner brief round 1 (before this log existed, reconstructed)

- Hero: "Hi, my name is" and a green ATANU. Tags changed to Flipkart /
  Represent Media and the stickers to Visual Designer / India. The flower was
  kept. The AB pins, the EM/PH pills and the yellow avatar were removed.
- A lighter green `#3f7a55`, black text `#161616` and Inter Tight across the
  site.
- Projects reduced to six (Atlas Concorde and Kalyani removed). The Vasari
  VHS art was replaced with generated covers, and the Project 1/2/3 labels and
  descriptions were removed.
- First footer version: an SVG owl with an envelope that opens to the links.
  It was replaced on 2026-11-28 by the three.js world.

## 2026-11-25 to 26 · Earlier sessions (reconstructed)

- The first single-file site: a hero recreating the Nudge Folio template's
  interactions (selection-square reveal, YOU cursor, magnetic stickers,
  ruler), a book shelf of clients, testimonials and a footer.
- Projects rebuilt to the "Leon Vasari VHS shelf" spec, which supplied the 3D
  shelf, tilt, caption masks and ink-reveal detail. The background was then
  made white and the shelf stopped looping. Jhulki (fashion, Gujarat) was
  added.
- The testimonials became hanging ID cards from the owner's Pinterest
  reference. Facebook was removed from the footer.
- The repo got a `main` branch with a README and PR #1 from `claude/great-rubin-paebd7`.
