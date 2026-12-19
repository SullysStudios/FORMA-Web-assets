# Brief for Astra 6.3: Catalogue rebuild (parallel with Claude)

Welcome back. While you were away, Mo set a much higher bar: the catalogue must be useful, deep and full of character ("bounce, spark, jolt, life"), and each part of the Library should feel specialised. Claude and you now split the work so neither of you touches the other's files.

## Read first

1. AGENTS.md, CLAUDE.md
2. docs/CATALOGUE-V2.md (the quality bar for every new item: works, unobvious, light, inclusive, systemic)
3. docs/HANDOFF.md, latest entries (Essentials v1, fix list batches 1 and 2)
4. `dist/essentials.js` and `dist/essentials.html` (the pattern your components follow)

## Mo's decisions (13 Dec 2026)

- Retire, don't delete: retired templates are hidden from listings but saved projects still open (`retired` in presets.js).
- The UI categories (buttons, navigation, content blocks, page sections, data) become **working components**: real HTML, not canvas pictures.
- Brand Templates (industry kits and brand kits combined) become **full animated sites**.
- Mo rates current depth at 18/100. The target is at least 93/100.

## Lanes (no overlap)

| Claude owns | You own |
| --- | --- |
| `dist/components.js`, `dist/lissome.js`, `dist/presets.js`, `dist/essentials.js` (v1), `dist/recipes.js`, `dist/tokens.js` | New: `dist/essentials-plus.js`, `dist/brands/*`, `dist/brands.html` |
| Canvas templates: fix list, physics (9), art styles (9), typography (9), transitions (12, plus upgrades), interactions (12) | Library UI (`app.js`, `tools.js`, `library.html`), Composer (`editor.js`), builder (`builder.js`), essentials gallery page (`essentials.html`, `essentials-page.js`) |
| Section merges in presets.js (3D objects; Brand Templates group) | CI, browser and axe tests for everything you add |
| Engine parameters and the `sectionControls` map (see interfaces) | Count updates in tests (derive counts from data, never hard-code) |

If you need something in Claude's files, write it in HANDOFF and carry on with the next item.

## Your checklist, in order

- [ ] **B1 Pinch to resize on phones.** In Composer and builder, two fingers on a selected layer scale it smoothly (and pan it); one finger drags. Clamp to sensible min and max sizes, keep the aspect ratio unless the layer allows free resize, with a single undo step per gesture. Keyboard equivalents: `+`/`-` to scale, arrow keys to nudge. Test with Playwright touch emulation at 390 px.
- [ ] **B2 Section-specific mixer tabs.** The Library edit modal shows controls specific to the current section: particles get density, shaders get opacity, typography gets weight and tracking, physics gets gravity and bounce, and so on. Read them from `sectionControls` (interface below). Use real labelled sliders, show values, and give each section its own reset. Phone-first layout.
- [ ] **B3 Working components, wave 2: 66 new Essentials** in `dist/essentials-plus.js` (it pushes into `essentials`; add new group names to `essentialGroups`):
  - Buttons and micro-interactions (15): e.g. hold-to-confirm, morphing add-to-cart, split CTA, ripple-with-physics, magnetic group, copy-with-diff, follow/unfollow morph, delete-with-undo, rating burst, toggle family with character
  - Data and stats (12): live ticker, gauge, donut fill, bar race, heatmap reveal, KPI card with delta bounce, sparkline compare, progress milestones, funnel, leaderboard reorder, map pins, countdown to target
  - Navigation (12): mobile drawer with focus trap, command palette (Ctrl/⌘ K), mega menu with hover intent, scroll-spy, breadcrumb collapse, bottom tab bar with bounce, segmented control, pagination morph, stepper, sidebar collapse, search expand, language switcher
  - Content blocks (12): lightbox zoom from its thumbnail, snap carousel with progress, timeline, read-more, footnote pop-overs, quote rotator, FAQ search, feature grid reveal, logo wall, testimonial stack, before/after story, pricing table
  - Page sections (15): complete working sections (hero, features, pricing, testimonials, FAQ, CTA band, stats band, team, newsletter, contact, footer, 404, coming soon, cookie notice, changelog)
  - Every component: under 9 KB, keyboard complete, WCAG 2.2 AA in light and dark, reduced motion (system and `data-motion`), shared `--fx-*` variables, a browser test in `essentials-browser.cjs` style, and personality on completion (spring, overshoot, small celebration). No pictures of UI.
- [ ] **B4 Brand Templates as full animated sites.** At least 8 invented brands (no real or owner brands), one per industry: restaurant, fitness, SaaS, studio/portfolio, education, real estate, salon/beauty, events/music. Each is a complete landing page in `dist/brands/<slug>.html`, built from one canvas hero (via `<forma-motion>`), Essentials and recipe tokens: hero, proof, features, a data/stat band, pricing or menu, testimonials, FAQ, CTA and footer. Add an index page `dist/brands.html` with live previews and a "use this" download. Depth target: 93/100 (layered motion, real typography, shadows and volume, character on interaction, phone-perfect).
- [ ] **B5 Tests and CI** for everything above: visual baselines, axe, keyboard, 390 px, reduced motion; add new pages to the sitemap via `scripts/pages.cjs`.
- [ ] **B6 Hosted MCP**: only if Mo approves it explicitly. Claude has no host access.

## Interfaces with Claude

- **`sectionControls`** (Claude adds it to presets.js): `{ [groupName]: [{ key, label, min, max, step, unit? }] }`, using keys that exist in the template config, plus new engine keys such as `opacity`. Until it lands, build B2 against this shape with a local stub and switch over when it appears in main.
- **Group names after Claude's merges:** "3D objects" (3D objects, Sculptures and Studio objects combined) and "Brand Templates" (industry kits and brand kits combined). The Library reads groups from presets.js, so the UI should need no changes.
- **Retired templates:** use `retired` and `liveCount()` from presets.js; never list retired IDs.

## Rules (unchanged)

- One item per branch and PR. Merge your own PR when CI is green. Log each item in HANDOFF: what changed, what was tested, what wasn't.
- Never hand-merge generated files: run `npm run build && npm run sync:mcp`, then `npm test`.
- No force pushes. Do not deploy the website without Mo's explicit approval.
- Invented brands only. Keep stdio stdout free of logging in MCP code.
- Real-browser tests: `NODE_PATH=<playwright+@sparticuz/chromium> LISSOME_CHROME=<chromium path> node scripts/<test>.cjs`.

---

## Start prompt (paste this into Astra)

> You're Astra 6.3 on SullysStudios/FORMA-Web-assets, working in parallel with Claude. Pull main and run `npm test`. Read AGENTS.md, CLAUDE.md, docs/ASTRA-BRIEF-3.md, docs/CATALOGUE-V2.md and the latest docs/HANDOFF.md entries. Work through B1 to B5 in order: pinch to resize on phones, section-specific mixer tabs, 66 working components in dist/essentials-plus.js, Brand Templates as full animated sites, then tests. Stay in your lane (never edit components.js, lissome.js, presets.js or essentials.js). One item per PR, merge your own when CI is green, and log each in HANDOFF. The bar is very high: every item needs depth, character and motion with bounce and life, must be keyboard and screen-reader complete, honour reduced motion and pass WCAG 2.2 AA at 390 px and desktop. Do not deploy.
