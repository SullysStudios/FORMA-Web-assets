# Application architecture

## Website

The static host serves dist directly. Scripts are classic browser scripts and share globals in the order defined by each HTML entry point.

| Entry point | Responsibilities |
| --- | --- |
| index.html, home.js, home.css | Liquid Knot morph, mood selection, collection reel, code example and concept showcase |
| library.html, app.js, tools.js, style.css, studio.css | Template browsing, motion mixer, live canvas, uploads, presets, PNG capture and exports |
| composer.html, editor.js, composer.css, icons.js | Layer stack, timeline, saved projects and responsive layout |
| builder.html, builder.js | Section ordering, industry kits, brand overrides and page HTML or JSON export |

The homepage hands a demo scene to Composer through sessionStorage. Normal drafts live in a separate localStorage slot. Composer can send a scene to the builder. The builder uses the section index on a return edit and applies brand overrides to a copy during preview and export. Keep the saved originals editable.

## Rendering and portability

dist/presets.js defines 154 templates across 25 groups. setup supplies defaults and usesMesh selects a rendering path. dist/lissome.js contains the parametric mesh and particle renderer with WebGL and a software fallback. dist/components.js draws interactive Canvas effects, including projected device shells and rasterised logo artwork. dist/spectra.js handles scene lighting effects. dist/tokens.js holds the four motion personalities and brand tokens as pure functions over a template config; interface and content templates get capped, readable motion. remixConfig(config, seed, locks) powers the Library's Remix with a curated palette and weighted materials; the same seed always gives the same mix. dist/scenes.js builds layers and starter scenes. dist/player.js evaluates poses and mounts a shadow-root player, handling input, playback, visibility and reduced motion.

dist/tools.js packages individual assets. dist/portable.js validates scene files and serialises the required renderers into HTML, embed code or a module. dist/font.js embeds font data for portable outputs. Individual presets use Lissome v2 JSON. Composer scenes use version 3. The builder wraps an ordered list of scenes plus page-level colour settings.

## Generated files

scripts/build-pack.cjs writes dist/registry.json, one ES module per template and builds the offline template archive. scripts/scenes-pack.cjs builds the eight-scene download and scripts/icon-pack.cjs the icon set. The archives go to build/downloads/ (not tracked) and are published as GitHub release assets by .github/workflows/release-downloads.yml; see docs/DOWNLOADS.md. Archives are reproducible (scripts/zip-dir.py). The earlier 29 and 51 packs are historical downloads. The 162 WebP files cover 154 templates and eight scenes. scripts/studies.cjs renders newer template thumbnails. scripts/posters.cjs draws scene posters and refers to font paths on the original build machine. Adjust font paths for other installations. Existing previews are bundled.

## Page kits

kits/ holds eight designed pages (404, coming soon, maintenance, link-in-bio, event, menu, case study, waitlist) that `lissome init --pages` writes beside the shared nav and theme. Each kit is a plain module of HTML and scoped CSS built on Essentials. See [Page kits](docs/PAGE-KITS.md).

## MCP

mcp/scripts/sync.mjs reads the site registry and deduplicates renderer code into mcp/snapshot/catalogue.json together with thumbnail previews. mcp/worker/core.js implements search_templates, get_template, preview_template, mix_template, generate_variations and export_component. The source export can span multiple parts. Join them in numerical order without separators.

The local adapter mcp/scripts/local.mjs combines the snapshot, core and worker/stdio.js. The hosted build combines the same logic with worker/http.js and worker/page.html. It serves POST /mcp and a downloadable /lissome-mcp.mjs. Hosting access controls are external to the Worker. Keep it behind the private host. See [MCP notes](mcp/README.md).

## Source baseline

The site was imported from published revision fddca0a366babd4517ed9655e9a331472bfff997. The MCP baseline was 280b75ab00bdd875f2c911a7fdfe5d883bd7faab. Local setup scripts, documentation and integrity tests accompany the import. The two .openai/hosting.json manifests describe different deployments.

## Site files

robots.txt, sitemap.xml and social.jpg support search and link previews. 404.html reuses the Lost in Space renderer with real links home; the local server returns it for missing paths. GitHub Actions runs npm test on every push and pull request.
