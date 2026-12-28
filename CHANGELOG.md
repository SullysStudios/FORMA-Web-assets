# Changelog

Lissome (pending trademark clearance). Nothing here has been published; Sully approves each release. The version is 1.0.0 everywhere (package, CLI, MCP).

## 1.0.0 (unreleased, pending Sully's go/no-go)

### Export and trust fixes
- Composer and Page builder downloads: the pause button no longer covers the scene.
- Exported scenes on phones: a vertical swipe scrolls the page. Sideways drags and taps still reach the scene; vertical touch drags no longer rotate it.
- Site commands use `node bin/lissome.mjs` from a checkout. The npm package called `lissome` belongs to someone else.
- Page kits no longer ship invented sign-up counts, results or a client quote.

### Downloads
- The template, scene and icon ZIPs are now GitHub release assets built in CI and served from a rolling `downloads` release (`Lissome-Templates.zip`, `Lissome-Scenes.zip`, `Lissome-icons.zip`), not files in the repo. GitHub rejects pushes over 100 MB and the template pack was near that. The template pack name no longer carries the count. See `docs/DOWNLOADS.md`.

### Library
- Added 200 motion icons in 20 collections, with per-icon design notes, local favourites, mix links and an offline SVG editor. These use their own slugs and do not change template IDs.
- Pro lock: Pro templates show locked states in Library, Composer and Builder once a licence public key is set.
- 240 templates (228 live), stable IDs and slugs. 22 hero templates have poster stills (`dist/posters/`), wired into the CLI.
- 31 Pro templates. Gating is OFF until a licence public key is set in `dist/licence.js`.
- Adaptive quality: the engine lowers detail on slow devices and respects reduced motion.
- Spec v1 (`forma/1`) writers for saved scenes and presets.
- Data & stats: all 12 stat templates redrawn (glass dashboard cards, isometric columns, dotted globe, funnel, donut, heatmap, waterfall, goal tracker, stepped ladder). Posters and reduced motion show the finished figures; charts idle gently and follow the pointer. Same IDs and the same `Title|values|labels` content format.

### Essentials (working components)
- 126 real HTML/CSS/JS components in 14 groups, each under 9 KB, with automated keyboard and accessibility checks.
- New groups: Forms & app states, Commerce & media.
- New: stacking sections (`section-stack`) and parallax layers (`parallax-layers`), both still under reduced motion.
- The reading bar runs on a CSS scroll timeline where the browser has one, and the image lightbox grows out of its thumbnail and back.
- 11 canvas "UI picture" templates now point to their working Essentials (`dist/pairs.json`); template pages, `lissome show` and the MCP `get_template` show the working version.

### Tooling
- CLI commands: list, show, essentials, init (with `--pages` and `--hero`), kits, add (html, embed, module, react, preset, vue, svelte, webflow, framer, wordpress, shopify), brand, poster, social, favicon, variations, compose, tokens, validate, licence, mcp.
- 8 page kits (`kits/`).
- Pages from `init --pages` cross-fade between each other where the browser supports it; reduced motion gets a normal page load.
- MCP: 11 tools (search_templates, get_template, preview_template, mix_template, generate_variations, get_motion_tokens, compose_scene, validate_file, search_essentials, get_essential, export_component).
- Social card and favicon exports.
- "See it on your site" preview (`dist/site-preview.html`): try a template or component over a screenshot or sample page, locally, with no upload.

### Quality gates
- Conflict-marker guard in `npm test`.
- Browser suites in CI: Chromium, Firefox and WebKit round trips, essentials gallery/forms/states, axe accessibility, site preview.
- Fixed: `hold-confirm` no longer fires when released outside the button.

### Known issues
- A WebKit `spec-roundtrip` Library-import timeout has failed once or twice in CI and passed on re-run. It has not been reproduced locally.
- The candidate name is provisional until the trademark search clears.
