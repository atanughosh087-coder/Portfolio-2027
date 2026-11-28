# Libraries, inspiration and suggestions

Star counts come from GitHub search on 2026-11-28.

## Libraries worth using

| Library | ★ | What it would give this site | Status |
|---|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) | 119.6k | Real-time 3D. Powers the footer valley. | **In use** (footer) |
| [Lenis](https://github.com/darkroomengineering/lenis) | 17.5k | Buttery smooth scrolling that keeps native scroll and works with the sticky shelf. | **In use** |
| [GSAP + ScrollTrigger](https://github.com/greensock/GSAP) | 31.4k | Timeline choreography and scroll-scrubbed animation. GSAP is now free, SplitText included. Would replace the hand-written scroll math in `shelf.js` and the book timeline. | Suggested, safe |
| [Motion](https://github.com/motiondivision/motion) | 35.7k | Small spring-based animation for UI micro-interactions (pills, cards, nav). | Suggested, safe |
| [Theatre.js](https://github.com/theatre-js/theatre) | 13.1k | A visual timeline editor for three.js scenes. You could art-direct the owl flight paths and camera by hand. | Suggested, medium effort |
| [Matter.js](https://github.com/liabru/matter-js) | 18.7k | 2D physics. The hero stickers and tags could be thrown around and collide. | Suggested, fun, medium risk |
| [Barba.js](https://github.com/barbajs/barba) / View Transitions API | 13k | Seamless page transitions into future case study pages (the book could open *into* the case study page). | Suggested once case studies exist |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | 34k | three.js in React. Only worth it if the site moves to Next.js alongside the CMS. | Later |
| [OGL](https://github.com/oframe/ogl) | 4.8k | A tiny WebGL alternative to three for single effects (e.g. a shader background). | Not needed now |
| [Rive](https://github.com/rive-app/rive-wasm) | 1k (runtime) | Hand-animated, interactive vector characters, e.g. a hero owl that reacts to the cursor. | Suggested, needs design work in Rive |

## Implemented in this pass

- A rubber-band cursor trail across the whole site, with contextual cursor
  labels (Open, Flip, project names on spines).
- Scroll-driven shelf: vertical scroll walks the books, with a progress bar
  under the tabs.
- A 3D book that opens (cover hinge plus turning leaves) instead of a white
  sheet.
- An aged-paper texture on every book.
- A nav scrollspy pill, and the nav CTA that appears after the hero.
- The three.js owl valley footer.

## Suggested next (safe)

1. **Case study pages:** `/work/<slug>` pages from the CMS `content` field.
   The book's "Read the case study" turns the last page and transitions into
   the page using the View Transitions API.
2. **Real cover art:** upload a cover image per project in the CMS (the
   field already exists) so the books show your actual work.
3. **Testimonials from the CMS:** the collection exists; wire
   `testimonials.js` to it the way `shelf.js` reads projects.
4. **Hero split text:** headline words rise in one by one on load, with
   GSAP SplitText.
5. **Footer sound (off by default):** a soft wind loop and an owl hoot
   behind a small speaker toggle.

## Suggested, but I'm less sure. Your call.

- **Owl delivers a letter on click:** clicking the 3D world sends the nearest
  owl to the camera, and it drops the connect card. Memorable, but it adds a
  lot of scene code and can feel slow if overdone.
- **Physics stickers (Matter.js):** fun, but it competes with the
  selection-square interaction. That breaks the "one signature per section"
  rule.
- **Page-flip through all projects inside the open book:** instead of
  closing and choosing another book, you keep turning pages. Elegant, but it
  duplicates the shelf.
- **Dark "night" variant of the footer** (moonlight, fireflies), chosen by
  time of day. Lovely, but it breaks the white, calm feel if it bleeds upward.
- **Higher-fidelity 3D:** a real Hogwarts-grounds look needs glTF trees and
  owls and HDRI lighting, which means downloads and load time. The current
  procedural scene loads instantly. A middle ground: one hero owl model (glTF,
  around 300 KB) with the rest procedural.
