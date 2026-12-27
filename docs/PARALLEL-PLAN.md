Renamed Forma -> Lissome on 19 Dec 2026; entries below use the old names.

# Parallel plan: Claude + Astra 6.3

Current priorities and ownership are in the 27 Dec 2026 roadmap at the end of [HANDOFF.md](HANDOFF.md). The lanes and rules below still apply.

Two agents work on Forma at the same time. This file is the contract between them. Read it with AGENTS.md, ARCHITECTURE.md and docs/FORMA-GRADE.md before starting.

Goal for this phase: lift every template to Forma Grade, add design tokens and motion personalities, real 3D, more collections, and export to every platform.

## 1. Lanes: who owns which files

Each file has one owner. The owner edits freely. The other agent edits it only with a note in docs/HANDOFF.md first, and keeps the change small.

| Claude: engine and catalogue | Astra 6.3: 3D, site and exports |
| --- | --- |
| dist/components.js (all 2D templates) | dist/forma.js (3D mesh and particle renderer) |
| dist/presets.js (IDs, metadata, groups) | dist/spectra.js, dist/player.js, dist/scenes.js |
| dist/tokens.js (new: brand tokens, motion personalities) | dist/gltf.js (new: glTF model loader) |
| scripts/studies.cjs, scripts/grade-audit.cjs | dist/app.js, dist/tools.js, dist/editor.js, dist/builder.js, dist/home.js, dist/portable.js |
| docs/FORMA-GRADE.md, docs/grade-audit.md | All .html and .css in dist, dist/og.jpg, sitemap.xml, robots.txt, 404.html |
| Test count assertions (scripts/check-*.mjs, mcp/scripts/test.mjs) | mcp/worker/* (export formats), scripts/pages.cjs (new), dist/t/ (new) |
| Cover images for 2D templates | Cover images for 3D templates (0–4, 29–44, 51 and new 3D) |

Shared, small edits only, note in HANDOFF: ARCHITECTURE.md, AGENTS.md, README.md, package.json, .github/.

## 2. Three hard rules

1. **Template IDs are positions in the presets list, so only Claude appends to presets.js.** Astra requests a new 3D template in HANDOFF (name, tint, detail label, interaction tip). Claude appends it, replies with the ID, and adds it to usesMesh. Astra then builds `case <ID>` in forma.js. Never reorder, remove or renumber.
2. **Never hand-merge generated files.** These are: dist/registry/, dist/registry.json, mcp/snapshot/catalogue.json. On a conflict, take either side, then run `npm run build && npm run sync:mcp && npm test` and commit the result.
3. **CI must be green before merge.** Run `npm test` locally before every push. Renderer or preset changes need `npm run build` and `npm run sync:mcp` first, in that order.

## 3. Branches and merging

- `main` is the integration branch. Branch from the latest `main`: `claude/<topic>` or `astra/<topic>`.
- Keep pull requests small: one checklist item or one closely related group. Rebase on `main` before asking for merge.
- Mo (the owner) merges. Pushing and merging do not deploy the site or the MCP server. Deployment is a separate step and needs Mo's explicit go-ahead.
- **Starting point:** Claude's work is three stacked pull requests: `catalogue/page-sections` (#1, base `main`), `site/improvements` (base #1) and `quality/forma-grade` (base `site/improvements`). Each already contains the latest `main`, including Astra's mix links, video, React and Webflow export. Merge them in that order; GitHub retargets each base to `main` as the one below merges. After that, both agents branch from `main`.

## 4. Coordination

- docs/HANDOFF.md is the shared log. Add a dated line when you claim an item, finish it, need something from the other lane, or touch a file you don't own.
- Claim an item by changing `[ ]` to `[~] Claude` or `[~] Astra`. Mark it `[x]` when merged.
- If you need a change in the other lane, write the request in HANDOFF and carry on with something else. Don't wait.

## 5. Interfaces agreed up front

These let both lanes build in parallel.

**dist/tokens.js** (Claude builds it, Astra builds the UI for it)
```js
const personalities = { calm: {...}, playful: {...}, luxury: {...}, bold: {...} } // speed, damping, physics, blend, ease
function applyPersonality(config, name) // returns a new config
function applyBrand(config, { tint, accent, font, radius }) // returns a new config
```
Both functions are pure: no DOM access and no globals beyond presets.js, so exports can serialise them.

**dist/gltf.js** (Astra builds it, Claude wires the presets)
```js
async function loadModel(url) // returns { positions, normals, indices, bounds }
```
forma.js takes the result through `config.model` and renders it with the existing materials and finishes. Uploads stay local, as AGENTS.md requires.

**Template landing pages** (Astra builds them)
scripts/pages.cjs reads dist/registry.json and writes dist/t/<slug>.html, one page per template, then adds them to sitemap.xml. They regenerate whenever the catalogue changes, so they count as generated files under rule 2.

## 6. Claude's checklist: engine and catalogue

- [x] C0 Forma Grade standard, audit, and the first shared-engine polish
- [x] C1 Rebuild the logo reveals (94–99): a designed default mark, staged assembly, extrude with real bevel light
- [x] C2 Section dividers (106–111): layered depth, gradients, a second motion layer; rebuild Paper Tear and Pulse Edge
- [x] C3 Move Silk Noise, Plasma Rings and Light Caustics to the WebGL fragment path, with the CPU fallback kept
- [~] Claude C4 Remaining 2D Polish items in docs/grade-audit.md (navigation, cursors, data, Glyph Storm, Oil Slick, Ripple Glass)
- [x] C5 Rebuild Chapter Rail (58), Ribbon Tabs (65) and Neon Avenue (69)
- [x] C6 dist/tokens.js: four motion personalities and brand tokens, with tests
- [x] C7 Seeded remix: `remixConfig(config, seed, locks)` in tokens.js; the Library's existing Remix uses it
- [x] C8 Industry kits with invented brands only (no owner brands): clinic, property, restaurant, legal, music, charity (one collection, 6 IDs)
- [x] C9 Art styles 142–147: Swiss Grid, Brutalist Stack, Y2K Chrome, Risograph, Glass Panels, Girih Tiles
- [x] C10 Physics 148–153: Cloth Sheet, Ink Flow, Murmuration, Ball Cradle, Magnetic Field, Jelly Bounce (analytic, deterministic)
- [x] C11 Append Astra's requested 3D presets: 130–135, with first-pass geometry by Claude while Astra was offline
- [ ] C12 Full Forma Grade scoring (0–2 per area) recorded for every 2D template

## 7. Astra 6.3's checklist: 3D, site and exports

- [x] A1 3D quality pass on 0–4, 29–44 and 51: softer shadows, rim light, better default finishes, Ripple Disc colour fix (35)
- [x] A2 dist/gltf.js loader, local upload in the Library, studio lighting for models
- [x] A3 Scroll-driven camera paths for 3D templates (motion = 3)
- [x] A4 Request and build six new 3D templates through rule 1: product pedestal, bottle, sneaker, phone, abstract sculpture, crystal
- [x] A5 Library UI for tokens.js: personality picker, brand panel (after C6 lands)
- [x] A6 Library and MCP exports for React, Vue, Svelte, Webflow, Framer, WordPress and Shopify (PR #5)
- [x] A7 GIF and figure-eight loop export alongside Astra's video recorder (MP4/WebM is done on `main`)
- [x] A8 scripts/pages.cjs: one SEO landing page per template in dist/t/, linked from the Library, listed in the sitemap
- [x] A9 Public gallery page of shared mixes, built on Astra's mix links (`#slug?params`)
- [x] A10 Composer: easing curve editor and scroll scrubbing on the timeline
- [x] A11 Accessibility sweep of all pages: focus order, labels, contrast, reduced motion
- [x] A12 Forma Grade scoring recorded for every 3D template

## 8. Definition of done (both agents)

- Meets docs/FORMA-GRADE.md, or the audit says why not
- `npm test` passes; generated files rebuilt where needed
- Checked in a browser: desktop and a 390 px width, keyboard, reduced motion, and an export and re-import round trip
- Existing IDs, saved projects and share links still work
- HANDOFF updated, PR description says what was and wasn't tested

## 9. Sprint 1 (G1 core system): parallel checklists

Source: docs/STRATEGY.md. Same lanes, rules and definition of done as above. Each item is one small PR. Claude merges its own PRs once CI is green; Astra merges hers the same way. Nothing is deployed without Mo.

### Claude: engine, spec and catalogue

- [x] S1-C1 Forma spec v1: `schema/forma-spec.v1.json` (JSON Schema) covering template config, scene and project, with a `spec` version field; `dist/spec.js` validate + migrate; fixtures from today's presets and saved projects; wired into `npm test`
- [x] S1-C2 Compatibility matrix: per-template `controls` list in registry.json (which of speed, intensity, colour, personality, brand, shape apply), generated from presets.js; validated by the spec
- [x] S1-C3 Motion tokens: DTCG 2025.10 export (`duration`, `cubicBezier`, `color`) from tokens.js personalities, plus CSS custom properties; recipes = named token bundles in `dist/recipes.js`
- [x] S1-C7 MCP 1.2: personality and recipe options on mix, variation and export tools; new `get_motion_tokens`, `compose_scene` and `validate_file`; parity tests against the app engine
- [x] S1-C8 Forma CLI (`bin/forma.mjs`): list, show, add, variations, compose, tokens, validate, mcp; shares the MCP engine; end-to-end tests
- [x] S1-C4 Swappable 3D shapes: one shape-source interface in forma.js so 3D presets can take another shape (primitive, studio object or uploaded model) without new IDs
- [ ] S1-C5 Brand kit from logo colours: extract palette from an uploaded SVG or PNG in the browser, map to `applyBrand`, deterministic and tested
- [ ] S1-C6 Close C4 and C12 (remaining polish and 2D grade scores)

### Astra 6.3: site, exports, quality evidence

- [x] S1-A1 `<forma-motion>` web component (`dist/element.js`): attributes `template`, `config` (spec JSON), `paused`; honours reduced motion; built-in pause button; works from one script tag; demo page and test
- [x] S1-A2 Visible pause control in every auto-playing export (HTML, embed, all framework exports), keyboard reachable, labelled; export tests updated (WCAG 2.2.2)
- [x] S1-A3 Visual regression in CI: Playwright, deterministic time, one still per template at fixed seconds, baseline images, diff threshold, report as CI artifact
- [x] S1-A4 Accessibility checks in CI: axe-core on Library, Composer, builder, template pages and an exported page; reduced-motion still verified
- [~] Astra S1-A5 Readable exports: settings block at the top of each exported file (spec JSON with comments), unchanged runtime behaviour, round-trip test
- [ ] S1-A6 shadcn-compatible `registry.json` for React and vanilla items (generated, private for now); `npx shadcn add` tested locally against a sample app
- [ ] S1-A7 Evidence report v0: `scripts/evidence.mjs` writes per-template JSON (determinism, frame-cost p50/p95 in Chromium, reduced-motion still, pause control present) and a summary page

### Interfaces agreed before work starts

- Spec v1 shape is Claude's (S1-C1). Astra builds S1-A1 and S1-A5 against the draft in `schema/forma-spec.v1.json` once Claude's first PR lands; until then she uses `metadata()` output as is.
- `controls` (S1-C2) is read-only for Astra; she hides unsupported controls in the UI using it.
- Token export (S1-C3) lands in `dist/recipes.js`; Astra surfaces it in exports and pages.
- Evidence (S1-A7) reads the spec validator from `dist/spec.js`; if it is not merged yet, she stubs the check and marks it pending.

### Sprint 1 exit (G1)

Spec v1 validates every template, scene and saved-project fixture; web component and pause control are in every export; visual regression and axe run in CI on every PR; token export and compatibility matrix are generated; HANDOFF has one entry per merged PR.

## 10. Sprint 2 (G2 production candidate): starts when Sprint 1 closes

Goal: a release-ready 1.0 that a paying customer could buy, install and trust. Ends with Mo's go/no-go on the 1.0 deploy. Sources: STRATEGY.md sections 5 and 7.

### Claude: engine, product and licence

- [ ] S2-C1 Adaptive quality: measured frame time (not device guesses) steps detail and resolution down and back up, with hysteresis; deterministic in tests
- [x] S2-C2 Spec v1 writers: Library, Composer and builder save and export the `forma/1` envelope; older bare files still import; round-trip tests
- [ ] S2-C3 Licence keys: offline signed keys (Ed25519 via WebCrypto), `verifyLicence()` shared by site, CLI and MCP; key-issuing script kept out of the repo's public paths; no accounts
- [ ] S2-C4 Brand constants: one file holds product name, domains and package names, so the Swayform switch is a single PR after the trademark filing
- [ ] S2-C5 CLI 1.1: `forma init` (detects React, Vue, Svelte or plain HTML and picks the export format), `--licence` support, packaging ready for npm under the new name (not published)
- [ ] S2-C6 Vertical slice: an invented-brand site (Atelier Nine) built only from CLI exports, timed from empty folder to deploy-ready; write-up in docs/case-study.md

### Astra 6.3: release, evidence and storefront

- [ ] S2-A1 Evidence reports v1: Firefox and WebKit join Chromium; frame-cost budgets per template; a public-ready report page per template
- [ ] S2-A2 Real-device pass: Safari on iPhone and Chrome on Android with hardware WebGL; record failures in docs/3d-review.md
- [ ] S2-A3 Pricing and checkout page: one-time Pro licence (£79 founding, then £99), hosted checkout, licence entry and Pro unlock in the Library using `verifyLicence()`
- [ ] S2-A4 Cookieless analytics on the site (provider chosen by Mo); events: template view, export, CLI copy, checkout start
- [ ] S2-A5 Surface recipes and motion tokens in the Library and exports (CSS download, recipe picker)
- [ ] S2-A6 1.0 release pipeline: tagged build, release notes, rollback rehearsal against the real host; deploy only after Mo approves

### Mo

- [ ] Brief a trademark adviser on **Swayform** (classes 9 and 42, UK first; then EU and US)
- [ ] Open a merchant-of-record checkout account (handles UK VAT) so S2-A3 can go live
- [ ] Choose analytics: Plausible (paid, hosted) or Umami (free, self-hosted)
- [ ] List 10–20 people to interview (web developers, designers, small agencies) for G3
- [ ] Go/no-go on the 1.0 deploy at the end of the sprint

### Sprint 2 exit (G2)

Evidence report for every template in three browsers; adaptive quality on; spec v1 written everywhere; licence check working offline in site, CLI and MCP; checkout tested end to end in test mode; vertical slice published as a case study; release pipeline rehearsed on the real host.

## 11. Catalogue v2 (Claude, while Astra is away)

Plan and quality bar: docs/CATALOGUE-V2.md. Claude temporarily covers Astra's lane (pages, CI browser checks) and logs everything in HANDOFF.

- [x] V2-1 Essentials v1: 32 working components (`dist/essentials.js`), gallery (`dist/essentials.html`), CLI and MCP 1.3 support, static checks, real-browser and axe checks in CI
- [ ] V2-2 Essentials v2: the next 30 (forms, app states, navigation, content, data, commerce, social)
- [ ] V2-3 Brand kit from logo (was S1-C5) wired into Essentials and templates
- [x] V2-4 Page kits: 404, coming soon, maintenance, link-in-bio, event, menu, case study, waitlist
- [x] V2-5 Practical exports: social card PNG, animated favicon, poster stills, email GIF banner (dist/social.js, forma social, forma favicon, library export buttons; 600x200 email banner GIF in the Video or GIF dialog, library only because it needs WebGL)
- [ ] V2-6 Link canvas "UI pictures" to their working Essentials
