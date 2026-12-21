# Free and Pro

**Decision (14 Dec 2026):** Sully delegated the Pro split; Claude decided. Principle: **free is genuinely great so it spreads; Pro sells rights, polish and speed, never a crippled core.**

## Free
- All 98 Essentials, every template except the 31 marked Pro, the Library, Composer and builder, `lissome init`, every export format, the local MCP.
- Personal and non-commercial use.
- Exports in `html`, `embed` and `webflow` carry a small "Made with Lissome" credit; `module` and `react` files carry a comment. Other formats are untouched.

## Pro (one-time licence, £79 founding then £99, from STRATEGY section 5)
1. **Commercial and client use** (the licence terms; draft below).
2. **No credit** in exports.
3. **Brand kits:** `lissome add <name> --brand brand.json` applies your colours, radius and heading style to a component or template. Keys: accent, ink, muted, line, paper, success, danger, radius, cardPad, cardBg, cardInk, headingSize, headingFont, headingMax. Values are checked (colours, lengths, font names only), so a kit cannot inject markup or CSS. `lissome brand logo.svg` builds a kit from a logo (see docs/CLI.md); the Library's Brand panel has Import from logo, which applies the colour and typeface for free and offers the kit file as a download (a Pro note is shown once licensing is live; the Library holds the file back only when the Pro unlock (S2-A3) defines `window.lissomeProUnlocked()` and it returns false; until that exists nothing is blocked). `headingFont` reaches a template only when that template has a text setting; other templates ignore it (before, a kit with headingFont made `add` fail on them). One validator, `dist/brandkit.js`, serves the CLI, the Library and the tests.
4. **31 showcase templates** (15%): 3D products and objects, six full brand sites, the heaviest physics, art-style, environment, transition and logo pieces. `dist/tiers.json` is edited by hand; `npm run build` copies it into a `tier` field on every template in `registry.json`, which the CLI, the MCP (`search_templates` returns `tier`) and the site read. `lissome list --pro` shows them.
5. **Multi-page scaffolding:** `lissome init --pages home,about,work --site "Name" --brand kit.json` writes a plain-HTML starter with one shared nav, one theme, scroll progress, split headings, reveal and the reduce-motion switch. Names are validated and the site name is sanitised. Plain HTML only for now.
6. **Brand-coloured posters:** `lissome poster <template> --brand kit.json` renders a hero still in your colours (needs Playwright; see docs/CLI.md).

## How it works
- **Offline and honour-based.** `verifyLicence()` checks an Ed25519 signature. No account, no network, no obfuscation. Anyone can delete a credit from a file; the licence is the permission, not a lock.
- **Preview mode.** Gating only switches on when a licence public key is set in `dist/licence.js`. Until Mo generates the keypair (`scripts/licence-keygen.mjs`), CLI and site exports remain open and credit-free, with a note on Pro templates ("free while licensing is in preview"). `lissome licence` says so.
- **Once live:** a Pro template or `--brand` without a valid licence stops with a plain message and `lissome list --free`. A bad key never silently downgrades: it errors. Exported code keeps working forever after a licence ends.
- The prebuilt packs (`Lissome-Templates.zip`, `Lissome-Scenes.zip`, `Lissome-icons.zip`, release assets, see `docs/DOWNLOADS.md`) are one static build for everyone. They carry the free-plan credit in HTML, embed and module files, including during preview. Pro users can export credit-free files from the Library or CLI.
- The site (Library, Composer, Builder) applies the same credit through `dist/pro.js` and `dist/credit.js` (S2-A3 PR 1).
- Not enforced in the hosted MCP yet. The site's Pro unlock is S2-A3 (Astra) and should read `dist/tiers.json` and `verifyLicence()`.

## Draft terms (needs a professional review before sale; the full draft is the LICENSE file at the repo root)
Pro: one named holder, any number of personal and client projects, commercial use of exports, 12 months of new templates, exports usable after the licence ends. Free: personal and non-commercial use only. Resale of the templates themselves, or of a library built from them, is not allowed on either plan. UK VAT and consumer rights need advice (STRATEGY section 5).

## Why this split
- Rights and the credit are what agencies and companies pay for; they cost hobbyists nothing.
- Brand kits are a time-saver that matters at client scale, not a feature a first project needs.
- Pro templates are showcase pieces, not basics, so a free user can build a complete site (the Atelier Nine case study uses none).

## Selling Pro: how the pieces connect (owner steps)
1. **Keypair.** On a trusted desktop run `node scripts/licence-keygen.mjs <path outside the repo>`, back the private key up offline, paste the printed public key into `LICENCE_PUBLIC_KEY` in `dist/licence.js`. That switches licensing on: free exports gain the credit, Pro templates and brand kit files lock until a key is added. Then run `npm run build` (the prebuilt packs gain the credit) and `npm test`.
2. **Checkout.** Choose a merchant of record. Nothing is wired. The only switch is `checkoutUrl` at the top of `dist/pricing.js` (empty today, so the page shows "not on sale"). Set it to a hosted `https` checkout link: the page then shows the Buy button (`data-fx-event="checkout_start"`) instead. No provider SDK is needed.
3. **Keys.** After a purchase, mint a key with `node scripts/licence-issue.mjs <private-key-file> --holder "Buyer name or email"` and email it. The buyer pastes it into the Library's Licence panel (`library.html#licence`) or passes it to the CLI (`--licence`, or `LISSOME_LICENCE`). Nothing is stored on a server.
4. **Before sale.** The draft terms on the pricing page are marked `[LEGAL REVIEW NEEDED]`: get them reviewed, and get UK VAT and consumer-rights advice. Update the FAQ line "Is Pro on sale today?".
