# Lissome rebrand: hand-off to Astra 6.3

Written 19 Dec 2026 by Claude. Read this file top to bottom, then work from the branch `claude/rebrand-lissome`. Everything you need is in the repository.

Sully (the owner) makes every decision. Do not merge, deploy, spend money or open a pull request unless Sully says so.

## What you have and don't have

You can see only this repository. You have no access to Sully's desktop, so these are out of reach and are NOT your tasks. List each in your report as "needs Sully":

- Real-device tests (Safari on iPhone, Chrome on Android).
- Generating the licence keypair and any private key.
- Buying or configuring a domain, hosting or a merchant-of-record account.
- Trade mark searches on the official UKIPO, EUIPO and USPTO sites, and instructing a solicitor or attorney.
- Anything in Sully's other tools or accounts.

Claude's earlier scratch files (logo drafts, the rename script) are not in the repo. Everything you need from them is described below. The final logo files are committed.

## Where everything is

- Repo: SullysStudios/FORMA-Web-assets. The repo name stays, because it cannot be changed from here.
- Branch: `claude/rebrand-lissome`, based on origin/main `5db521c` (which includes PR #120). First commit: `3179218` "WIP: rename Forma to Lissome (untested, not release-ready)". Push only to this branch.
- Commit trailers, last lines of every commit:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  `Claude-Session: https://claude.ai/code/session_01Mq5E8tscQXSuVrUs15K15X`
- Read first: AGENTS.md, ARCHITECTURE.md, CLAUDE.md, docs/PARALLEL-PLAN.md (file lanes and generated-file rules), docs/DELIVERY.md. Log progress in docs/HANDOFF.md. The rename touched files in both lanes, so write a dated HANDOFF entry as soon as you start.
- Baseline: `npm test` exited 0 on main before the rename (about 10 minutes). Needs Node 20+ and ImageMagick. Playwright and Chromium are preinstalled in Claude's environment; check what your environment has and say so if a browser suite cannot run.

## Why Lissome

Autodesk owns AUTODESK FORMA, and a US company already sells software called SwayForm, so both names were dropped. Sully chose **Lissome** ("LISS-um"). A preliminary screen on 19 Dec 2026 found no live US marks in classes 9 or 42, and UK and EU matches only in other fields (cosmetics, paint, machinery). The `lissome` npm package and GitHub account are already taken. This is NOT trade mark clearance. An attorney must still search. Sully wants no money spent. The launch domain is undecided and will be a free host subdomain.

## Done so far (commit 3179218)

1. 798 replacements across 136 files. Display text "Forma" became "Lissome", "FORMA" became "LISSOME", and lowercase `forma` became `lissome` in non-contract identifiers. Examples: the CLI command, the FormaPro and FormaAnalytics globals, the credit badge class, the FORMA_LICENCE and FORMA_CHROME env vars, the licence key prefix `FORMA1` -> `LISSOME1`, and the `forma:controls` event. The licence prefix change is safe: no keys have been issued, because `LICENCE_PUBLIC_KEY` is null.
2. Files renamed: `bin/forma.mjs` -> `bin/lissome.mjs`, `dist/forma.js` -> `dist/lissome.js`, `docs/FORMA-GRADE.md` -> `docs/LISSOME-GRADE.md`. `dist/Forma-240.zip` and `dist/Forma-Scenes.zip` were deleted. `npm run build` must regenerate them as `Lissome-<n>.zip` and `Lissome-Scenes.zip`.
3. New logo: a tapered "L" ribbon with two fading echoes, lavender `#bca5ff` to `#6f7bff`.
   - `dist/mark.svg`: flat favicon mark, replaces the old one.
   - `dist/logo.svg`: lockup for dark backgrounds, wordmark outlined to paths.
   - `dist/logo-on-light.svg`: lockup for light backgrounds.

## Frozen public contracts: kept on purpose, do NOT rename

These are listed as "frozen" in `dist/brand.json`. They live in saved files, exports and users' browsers, so changing them breaks existing saved work.

- `forma/1` (spec envelope), `forma:2` (preset marker; also the `forma` key in spec.js and element-config.mjs), the `.forma.json` extension, `forma.local` schema ids, and the file `schema/forma-spec.v1.json` (name unchanged).
- The `<forma-motion>` element, its events `forma:select`, `forma-ready` and `forma-error`, and the `canvas.forma` / `c.forma` / `x.forma` property.
- The `--forma-*` CSS variable prefix. The storage keys `forma.book.*`, `forma-transfer`, `forma-page-add`, `forma-licence`, `forma-demo`, `forma.demo.draft`, `forma-motionclip`, `forma-pro-interest`. The pause-control names `forma-playback`, `data-forma-playback`, `formaPlayback`.
- The engine functions `Forma(...)`, `Studio`, `startForma`, `Forma:Studio`.
- The hostnames `forma-motion-lab-ka57` and `forma-motion-mcp-ka57` (the temporary chatgpt.site address) and the repo name. The domain is undecided.

Open question for Sully: whether to migrate the frozen names later, with the old ones still read. Do not migrate unless Sully says so.

The rename script was not committed. Its rules: protect everything above, then replace `Forma` -> `Lissome` (not followed by a lowercase letter), `FORMA` -> `LISSOME`, and lowercase `forma` -> `lissome` (not preceded by a letter or digit, not followed by a lowercase letter). It skipped these, which still need hand work: `dist/t/`, `dist/registry/`, `dist/evidence/`, `mcp/snapshot/`, `dist/registry.json`, `dist/sitemap.xml`, `dist/robots.txt`, `dist/brand.json`, `dist/tiers-data.js`, `scripts/rebrand.mjs`, `scripts/check-brand.mjs`, the package-lock files, and docs/NAMING.md, STRATEGY.md, HANDOFF.md, PARALLEL-PLAN.md. The generated ones (t, registry, evidence, snapshot, registry.json, sitemap, tiers-data) are rebuilt by `npm run build` and `npm run sync:mcp`; never hand-edit them.

## Your tasks, in order

1. **Hand edits.**
   - `dist/brand.json`: name "Lissome", legacyName "Forma", drop the Swayform candidate, rewrite `_comment` and `status`. Keep the frozen block.
   - `scripts/check-brand.mjs`: change the path `dist/forma.js` to `dist/lissome.js`, stop requiring `candidateName`, fix the console message.
   - `scripts/rebrand.mjs`: comments only.
   - `LICENSE` line 3, `CHANGELOG.md` line 3 and `docs/RELEASE-CHECKLIST.md` line 45 still say "Swayform". Edit them to say Lissome. Do not rewrite the licence terms; they are still pending legal review.
2. **Known mismatch.** The tokens download filename is built in `dist/tools.js` as `'forma-motion'+personality`, which the rename protected. But `scripts/token-browser.cjs` now expects `lissome-motion-<personality>.css` and `.tokens.json`. Make the code produce `lissome-motion-*` (it is a download name, not a contract) and check `scripts/check-token-ui.mjs` and the docs agree.
3. **Credit detection.** The badge is now class and data attribute `lissome-credit` / `data-lissome-credit`. Make the code that detects an existing credit (`dist/credit.js`, `dist/pro.js` and tests) also accept the legacy `forma-credit`, so files exported before the rename are not double-credited. Add a test.
4. **Share card.** `dist/social.jpg` (1200x630) still shows the serif "Forma" wordmark top-left, about x 60-215, y 70-115, on a near-black background. Replace only that wordmark with the new logo lockup (or mark plus the text "Lissome"), leaving the headline, tagline and the Liquid Knot art untouched. Render it with Playwright: an HTML page that uses the old JPEG as the background, then a screenshot, written back to `dist/social.jpg`. Do not use ImageMagick or rsvg for SVG; the SVG delegate is not installed in Claude's environment. Check each page's header brand looks right with the new mark.
5. **Historical docs.** Add one note at the top of docs/NAMING.md, STRATEGY.md, HANDOFF.md and PARALLEL-PLAN.md: "Renamed Forma -> Lissome on 19 Dec 2026; entries below use the old names." Do not rewrite their history, because it also holds correct references to Autodesk's Forma. Add a short outcome section to NAMING.md for Lissome and the screen above.
6. **Rebuild and test**, in this order:
   `npm run build`, `npm run sync:mcp`, `npm test`, then `(cd mcp && bash scripts/build.sh && node scripts/validate-artifact.mjs)`.
   Run `node scripts/rollback-test.mjs ../previous/dist ./dist` only if a previous dist is available; otherwise say so. Fix every failure by understanding it, never by weakening or skipping a test.
7. **Browser checks.** Chromium, Firefox and WebKit, desktop and 390 px, keyboard, reduced motion, and a full export/import round trip. Include a project saved before the rename: import an old `*.forma.json` and confirm it opens and re-exports. Record anything you cannot run. Known pre-existing WebKit issues, not caused by the rename: evidence failures on IDs 5, 6 and 172, and an intermittent `spec-roundtrip` timeout.
8. **Final audit.** Run:
   `git ls-files | grep -v '^dist/t/\|^dist/evidence/\|\.webp$\|\.zip$\|\.jpg$\|\.png$\|\.woff2$' | xargs grep -nIiE 'forma|swayform' | grep -viE 'format|perform|inform|platform|transform|conform|formal|formul|uniform|reform'`
   Every remaining hit must be on the frozen list, a historical note, an Autodesk reference, the hostname or repo name, or legacy-compat code. Put the classified list in docs/HANDOFF.md.
9. **Commit in small steps and push** to `claude/rebrand-lissome`. Report to Sully: what passed, exactly what you could not test, what needs Sully, and the remaining old names.

## Other things in flight

- PR #121 (branch `claude/release-decisions`, file `docs/RELEASE-DECISIONS.md`) is Claude's owner decision pack. It predates the Lissome choice and is open and unmerged. Its text about Swayform and Forma is correct history. Ask Sully before editing it. It later needs a "chosen name: Lissome" update, deploy-target rows updated for the renamed files, and a Lissome trade mark brief in section 2.
- The deploy-target decision is still open. Do not change any origin or canonical URL yet.
- Do not run `scripts/rebrand.mjs --apply`. The rename was applied by hand and the script would double-handle it.

## Rules

- Preserve template IDs and previously saved projects. Keep generated files generated. Keep the hosted MCP private. Never commit credentials or personal drafts.
- Do not claim anything is verified unless you ran it. State what you did not test.
