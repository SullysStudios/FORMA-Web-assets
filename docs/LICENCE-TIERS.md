# Free and Pro

**Decision (14 Dec 2026):** Sully delegated the Pro split; Claude decided. Principle: **free is genuinely great so it spreads; Pro sells rights, polish and speed, never a crippled core.**

## Free
- All 98 Essentials, every template except the 31 marked Pro, the Library, Composer and builder, `forma init`, every export format, the local MCP.
- Personal and non-commercial use.
- Exports in `html`, `embed` and `webflow` carry a small "Made with Forma" credit; `module` and `react` files carry a comment. Other formats are untouched.

## Pro (one-time licence, £79 founding then £99, from STRATEGY section 5)
1. **Commercial and client use** (the licence terms; draft below).
2. **No credit** in exports.
3. **Brand kits:** `forma add <name> --brand brand.json` applies your colours, radius and heading style to a component or template. Keys: accent, ink, muted, line, paper, success, danger, radius, cardPad, cardBg, cardInk, headingSize, headingFont, headingMax. Values are checked (colours, lengths, font names only), so a kit cannot inject markup or CSS. `forma brand logo.svg` builds a kit from a logo (see docs/CLI.md); the Library's Brand panel has Import from logo, which applies the colour and typeface for free and offers the kit file as a download (a Pro note is shown once licensing is live; the Library holds the file back only when the Pro unlock (S2-A3) defines `window.formaProUnlocked()` and it returns false; until that exists nothing is blocked). `headingFont` reaches a template only when that template has a text setting (122 of 205); other templates ignore it (before, a kit with headingFont made `add` fail on them). One validator, `dist/brandkit.js`, serves the CLI, the Library and the tests.
4. **31 showcase templates** (15%): 3D products and objects, six full brand sites, the heaviest physics, art-style, environment, transition and logo pieces. `dist/tiers.json` is edited by hand; `npm run build` copies it into a `tier` field on every template in `registry.json`, which the CLI, the MCP (`search_templates` returns `tier`) and the site read. `forma list --pro` shows them.
5. **Multi-page scaffolding:** `forma init --pages home,about,work --site "Name" --brand kit.json` writes a plain-HTML starter with one shared nav, one theme, scroll progress, split headings, reveal and the reduce-motion switch. Names are validated and the site name is sanitised. Plain HTML only for now.
6. **Brand-coloured posters:** `forma poster <template> --brand kit.json` renders a hero still in your colours (needs Playwright; see docs/CLI.md).

## How it works
- **Offline and honour-based.** `verifyLicence()` checks an Ed25519 signature. No account, no network, no obfuscation. Anyone can delete a credit from a file; the licence is the permission, not a lock.
- **Preview mode.** Gating only switches on when a licence public key is set in `dist/licence.js`. Until Mo generates the keypair (`scripts/licence-keygen.mjs`), nothing can be sold or verified, so **everything stays open**: no credit, no refusals, just a note on Pro templates ("free while licensing is in preview"). `forma licence` says so.
- **Once live:** a Pro template or `--brand` without a valid licence stops with a plain message and `forma list --free`. A bad key never silently downgrades: it errors. Exported code keeps working forever after a licence ends.
- The prebuilt packs (`Forma-205.zip`, `Forma-Scenes.zip`) are one static build for everyone. Once a public key is set and `npm run build` is run, they carry the credit (html, embed, module files), as free exports do; Pro users get credit-free files from the Library or CLI. Until a key is set they stay clean. **After setting the key, rebuild before publishing.**
- The site (Library, Composer, Builder) applies the same credit through `dist/pro.js` and `dist/credit.js` (S2-A3 PR 1).
- Not enforced in the hosted MCP yet. The site's Pro unlock is S2-A3 (Astra) and should read `dist/tiers.json` and `verifyLicence()`.

## Draft terms (needs a professional review before sale)
Pro: one named holder, any number of personal and client projects, commercial use of exports, 12 months of new templates, exports usable after the licence ends. Free: personal and non-commercial use only. Resale of the templates themselves, or of a library built from them, is not allowed on either plan. UK VAT and consumer rights need advice (STRATEGY section 5).

## Why this split
- Rights and the credit are what agencies and companies pay for; they cost hobbyists nothing.
- Brand kits are a time-saver that matters at client scale, not a feature a first project needs.
- Pro templates are showcase pieces, not basics, so a free user can build a complete site (the Atelier Nine case study uses none).
