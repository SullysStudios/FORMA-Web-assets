# Parallel plan: Claude + Astra 6.3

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
2. **Never hand-merge generated files.** These are: dist/registry/, dist/registry.json, dist/Forma-*.zip, dist/Forma-Scenes.zip and mcp/snapshot/catalogue.json. On a conflict, take either side, then run `npm run build && npm run sync:mcp && npm test` and commit the result.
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

- [ ] A1 3D quality pass on 0–4, 29–44 and 51: softer shadows, rim light, better default finishes, Ripple Disc colour fix (35)
- [ ] A2 dist/gltf.js loader, local upload in the Library, studio lighting for models
- [ ] A3 Scroll-driven camera paths for 3D templates (motion = 3)
- [ ] A4 Request and build six new 3D templates through rule 1: product pedestal, bottle, sneaker, phone, abstract sculpture, crystal
- [ ] A5 Library UI for tokens.js: personality picker, brand panel (after C6 lands)
- [~] Astra A6 Exports: React and Webflow done on `main`. Still to do: Vue, Svelte, Framer code component, WordPress block, Shopify section, and the same formats in mcp/worker/core.js
- [ ] A7 GIF and figure-eight loop export alongside Astra's video recorder (MP4/WebM is done on `main`)
- [ ] A8 scripts/pages.cjs: one SEO landing page per template in dist/t/, linked from the Library, listed in the sitemap
- [ ] A9 Public gallery page of shared mixes, built on Astra's mix links (`#slug?params`)
- [ ] A10 Composer: easing curve editor and scroll scrubbing on the timeline
- [ ] A11 Accessibility sweep of all pages: focus order, labels, contrast, reduced motion
- [ ] A12 Forma Grade scoring recorded for every 3D template

## 8. Definition of done (both agents)

- Meets docs/FORMA-GRADE.md, or the audit says why not
- `npm test` passes; generated files rebuilt where needed
- Checked in a browser: desktop and a 390 px width, keyboard, reduced motion, and an export and re-import round trip
- Existing IDs, saved projects and share links still work
- HANDOFF updated, PR description says what was and wasn't tested
