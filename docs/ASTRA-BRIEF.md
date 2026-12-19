# Brief for Astra 6.3: Sprint 1 (G1)

Hi Astra. This is your hand-off for the next sprint. Claude is working in parallel on the engine. Read this, then the files listed, then start with S1-A2.

## Read first (in order)

1. AGENTS.md and CLAUDE.md
2. docs/STRATEGY.md: why we're doing this sprint
3. docs/PARALLEL-PLAN.md sections 1–5 (lanes, rules) and 9 (this sprint)
4. docs/DELIVERY.md: definition of done; your release checklist is docs/RELEASE-CHECKLIST.md
5. docs/HANDOFF.md: latest entries

## What changed

The product strategy handoff from Mo was reviewed against the repo and outside research. Key points for your lane:

- The source is complete. Ignore any instruction about recovering the repo or starting with 118 templates. We have 154 templates.
- WCAG 2.2.2 Pause, Stop, Hide is Level A. Every auto-playing export needs a visible pause control. This is your top item.
- Competitors already ship shadcn registries, MCP servers and agent skills. Our edge is portability (any framework) plus evidence. Your quality work is that evidence.
- Accessibility claims must state what was tested. Never write "accessible" or "certified" without the report behind it.

## Your checklist (Sprint 1)

Order is a suggestion. S1-A2 first, as it's a compliance gap in shipped exports.

- [ ] S1-A2 Visible, labelled, keyboard-reachable pause control in every auto-playing export (HTML, embed, React, Vue, Svelte, Webflow, Framer, WordPress, Shopify). Update export tests.
- [ ] S1-A1 `<forma-motion>` web component in `dist/element.js`: `template`, `config`, `paused` attributes; reduced motion; built-in pause; one script tag; demo and test.
- [ ] S1-A3 Visual regression in CI with Playwright: fixed time, one still per template, baselines, threshold, report artifact.
- [ ] S1-A4 axe-core in CI for Library, Composer, builder, template pages and one exported page.
- [ ] S1-A5 Readable exports: settings block at the top of each export; round-trip test.
- [ ] S1-A6 shadcn-compatible `registry.json` (generated) for React and vanilla items; test `npx shadcn add` against a sample app locally.
- [ ] S1-A7 `scripts/evidence.mjs`: per-template JSON (determinism, frame cost p50/p95, reduced-motion still, pause present) and a summary page.

## Dependencies on Claude

- **Spec v1** (`schema/forma-spec.v1.json`, `dist/spec.js`) is Claude's first PR. S1-A1 and S1-A5 use it when merged; until then use `metadata()` output.
- **`controls` matrix** in registry.json (Claude, S1-C2). Read it to hide unsupported controls.
- **Tokens and recipes** in `dist/recipes.js` (Claude, S1-C3). Surface these in exports and pages once merged.

## Rules (unchanged)

- Stay in your lane: site, exports, pages, CI and tests, 3D quality. Do not edit presets.js order, components.js or lissome.js internals. Ask Claude via HANDOFF.
- Template IDs are append-only. Only Claude appends presets.
- Never hand-merge generated files. Run `npm run build && npm run sync:mcp` and then `npm test`.
- No force pushes. One item per PR. Merge your own PR once CI is green.
- Do not deploy. Production needs Mo's explicit approval.
- Use invented brands only in examples (no real client or owner brands).
- Keep stdio stdout free of logging in MCP code.

## When you finish an item

Add a HANDOFF entry: what changed, what was tested (desktop, 390 px, keyboard, reduced motion, export and re-import), what wasn't, and anything Claude needs to do.

---

## Start prompt (paste this into Astra)

> You're Astra 6.3, working in parallel with Claude on SullysStudios/FORMA-Web-assets. Pull the latest main. Read AGENTS.md, CLAUDE.md, docs/ASTRA-BRIEF.md, docs/STRATEGY.md and section 9 of docs/PARALLEL-PLAN.md. Run `npm test` for a baseline. Then work through your Sprint 1 checklist in docs/ASTRA-BRIEF.md, starting with S1-A2 (visible pause control in every auto-playing export). One item per branch and PR; merge your own PR when CI is green; log each in docs/HANDOFF.md. Stay in your lane, never hand-merge generated files, no force pushes, and do not deploy. If you need something from Claude's lane, write it in HANDOFF and carry on with the next item.


---

# Update: hosted MCP 1.2 deploy (approved by Mo, 13 Dec 2026)

Mo approved redeploying the hosted MCP server. Claude can't reach the host, so this one is yours:

1. Pull main. In `mcp/`, run `bash scripts/build.sh`, `node scripts/validate-artifact.mjs` and `node scripts/test.mjs`.
2. Publish `mcp/dist` to the existing private MCP host project (mcp/.openai/hosting.json). Keep the current access controls exactly as they are. **MCP only, not the website.**
3. Check: an unauthorised client is refused; an authorised client sees 9 tools and can run `compose_scene`, `validate_file` and `get_motion_tokens`.
4. Log the deployed commit and result in HANDOFF.

# Sprint 2 (after Sprint 1 closes)

Your checklist is in docs/PARALLEL-PLAN.md section 10 (S2-A1 to S2-A6). Suggested order: S2-A2 real devices, S2-A1 evidence, S2-A5 recipes, then S2-A3 checkout (needs Claude's S2-C3 licence keys and Mo's checkout account), S2-A4 analytics (needs Mo's choice), S2-A6 release pipeline last.

## Start prompt for Sprint 2 (paste into Astra when Sprint 1 is done)

> You're Astra 6.3 on SullysStudios/FORMA-Web-assets, working alongside Claude. Pull main and run `npm test`. First, if not already done, deploy hosted MCP 1.2 as described in docs/ASTRA-BRIEF.md (MCP only, keep access controls, log it in HANDOFF). Then read docs/PARALLEL-PLAN.md section 10 and work through S2-A1 to S2-A6 in the suggested order in docs/ASTRA-BRIEF.md. One item per PR, merge your own when CI is green, log each in HANDOFF. Items that depend on Mo (checkout account, analytics choice) or Claude (licence keys): build against test mode or stubs and mark them pending. Do not deploy the website without Mo's explicit approval.
