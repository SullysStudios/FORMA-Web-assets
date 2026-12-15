# Changelog

Forma (preferred new name: Swayform, pending trademark clearance) is versioned by release candidate. Nothing here has been published; Sully approves each release.

## 1.0 (release candidate, unpublished)

### Library
- 205 templates (202 live), stable IDs and slugs. 22 hero templates have poster stills (`dist/posters/`), wired into the CLI.
- 31 Pro templates. Gating is OFF until a licence public key is set in `dist/licence.js`.
- Adaptive quality: the engine lowers detail on slow devices and respects reduced motion.
- Spec v1 (`forma/1`) writers for saved scenes and presets.

### Essentials (working components)
- 119 real HTML/CSS/JS components in 14 groups, each under 9 KB, keyboard and screen-reader tested, reduced-motion safe.
- New groups: Forms & app states, Commerce & media.
- 11 canvas "UI picture" templates now point to their working Essentials (`dist/pairs.json`); template pages, `forma show` and the MCP `get_template` show the working version.

### Tooling
- CLI commands: list, show, essentials, init (with `--pages` and `--hero`), kits, add (html, embed, module, react, preset, vue, svelte, webflow, framer, wordpress, shopify), brand, poster, social, favicon, variations, compose, tokens, validate, licence, mcp.
- 8 page kits (`kits/`).
- MCP: 11 tools (search_templates, get_template, preview_template, mix_template, generate_variations, get_motion_tokens, compose_scene, validate_file, search_essentials, get_essential, export_component).
- Social card and favicon exports.
- "See it on your site" preview (`dist/site-preview.html`): try a template or component over a screenshot or sample page, locally, with no upload.

### Quality gates
- Conflict-marker guard in `npm test`.
- Browser suites in CI: Chromium, Firefox and WebKit round trips, essentials gallery/forms/states, axe accessibility, site preview.
- Fixed: `hold-confirm` no longer fires when released outside the button.

### Known issues
- A WebKit `spec-roundtrip` Library-import timeout has failed once or twice in CI and passed on re-run. It has not been reproduced locally.
- Version set to 1.0.0 everywhere (CLI, MCP, npm tarball). The package was never published, so no one is stepping backwards.
