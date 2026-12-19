# Lissome delivery framework

How Lissome goes from a strong library to the motion layer of the web. This is the operating system for Mo (Product Owner), Claude and Astra 6.3. It extends docs/PARALLEL-PLAN.md (file ownership, ID rules) and docs/LISSOME-GRADE.md (quality bar). Where they conflict, this file wins for process and those files win for their own rules.

## 1. Where we are (13 December 2026)

- 154 templates in 25 collections, all through Lissome Grade triage, 3D scored by Astra.
- Exports: HTML, embed, module, React, Vue, Svelte, Webflow, Framer, WordPress, Shopify, MP4/WebM, GIF, figure-eight loops, local MCP and hosted MCP.
- Tools: Library with personalities, brand tokens and tasteful Remix; Composer with curves and scrubbing; page builder with undo; local 3D model import.
- Tests: about 12,000 automated checks run on every push (registry, exports, 924 platform checks, 9,240 remixes, MCP parity).
- Nothing since the original 118 is deployed. **The single biggest gap is that users can't see any of this.**

Phase 1 (build the product) is nearly complete. Phase 2 is: ship it, prove people want it, then grow it into a platform.

## 2. North star and outcomes

**North star metric:** weekly exported templates, meaning a template copied, downloaded or embedded by a real person in a week. It captures discovery, quality and usefulness in one number.

Targets are hypotheses to test, not promises. They are reviewed at each quarterly planning session.

| Horizon | Outcome | Measure |
| --- | --- | --- |
| Q1 2027 | Launch and learn | 1.0 live; analytics on; 300 weekly exports; Core Web Vitals green on all pages; zero WCAG 2.2 AA failures |
| Q2 2027 | Find the audience | 250 template pages indexed; 2,000 weekly exports; 5% of visitors export; first 50 paying users |
| Q3 2027 | Become a platform | Pro tier and creator submissions live; AI art director in beta; 400 templates; £2k MRR |
| Q4 2027 | Ecosystem | Figma, Framer and Webflow apps; agency tier; public API; 600 templates; £6k MRR |

## 3. Operating model: dual-track Scrumban

Two tracks run side by side every sprint.

- **Discovery track (what to build):** user research, competitor teardown, analytics review and small experiments. Output: validated stories with evidence, ready for delivery.
- **Delivery track (building it):** one-week sprints on a Kanban board with work-in-progress limits.

**Cadence**

| When | Ceremony | Output |
| --- | --- | --- |
| Monday | Sprint planning, 10 min async: Mo picks from the top of the backlog | Sprint goal and committed stories |
| Daily | Written standup in docs/HANDOFF.md: done, next, blocked | Visible progress |
| Continuous | Backlog refinement by Claude | Stories meet Definition of Ready |
| Friday | Sprint review: preview link, demo notes, metrics | Mo accepts or returns stories |
| Friday | Retro: keep, change, try (one line per agent) | Logged in docs/retros/ |
| Quarterly | Planning session: roadmap, outcome targets, capacity | Next quarter's epics |

**Work-in-progress limits:** one item in progress per agent, two in review. An agent finishing early pulls the next ready story rather than starting something unplanned.

## 4. Roles and decision rights

| Decision | Mo | Claude | Astra |
| --- | --- | --- | --- |
| Product priorities, pricing, brand | Decides | Proposes | Proposes |
| Production deploy, spend, legal, anything public | Approves | Prepares | Prepares |
| Merge to main (CI green, reviewed) | Delegated | Own lane | Own lane |
| Engine, catalogue, tokens, presets, process | Informed | Owns | Reviews |
| 3D, site pages, exports, MCP, accessibility | Informed | Reviews | Owns |
| Architecture affecting both lanes | Informed | Agree via ADR | Agree via ADR |

**Two-key review (starts Sprint 1, not before):** every pull request is reviewed by the other agent before merge, using the checklist in section 8. Each agent stays responsible for merging its own lane.

**Architecture decisions** are recorded as short ADRs in docs/adr/: context, decision, consequences, date. The first ADRs record existing decisions (no build step, append-only IDs, analytic physics, pure token functions) so new contributors learn why.

## 5. SDLC with entry and exit gates

Every story passes through these phases. A gate failure sends the story back, not forward.

| Phase | Entry | Activities | Exit gate | Owner |
| --- | --- | --- | --- | --- |
| 1. Plan | Idea in backlog | Size, value, link to outcome | Ranked, with a "why now" | Mo and Claude |
| 2. Discover | Ranked item | Evidence: analytics, competitors, user feedback, prototype | Problem confirmed or item dropped | Lane owner |
| 3. Requirements | Confirmed problem | User story, acceptance criteria, non-functional needs | Definition of Ready | Lane owner |
| 4. Design | Ready story | Sketch, interface contract, ADR if cross-lane, threat and privacy check | Design note reviewed by the other agent | Lane owner |
| 5. Build | Approved design | Branch, small commits, tests written alongside code | Local tests and lint pass | Lane owner |
| 6. Verify | Pull request open | CI, browser checks, Lissome Grade; visual diff, axe-core and performance once their Sprint 1 jobs exist | Definition of Done | Reviewer agent |
| 7. Release | Merged to main | Preview refresh, changelog, release candidate tag | Mo approves production | Claude |
| 8. Operate | Live | Monitor errors, vitals, exports; support | No regression for 7 days | Both |
| 9. Learn | Data in | Compare against the outcome target | Keep, iterate or remove | Mo |

**Definition of Ready**
- User story in the form "As a …, I want …, so that …".
- Acceptance criteria that can be tested.
- Non-functional needs stated: performance, accessibility, privacy, export formats affected.
- Owner and lane agreed; dependencies cleared; fits in one sprint.

**Definition of Done**
- Meets every acceptance criterion and Lissome Grade for anything visible.
- CI green on the checks that exist. Today that is the registry, export, platform, MCP, tokens, model and discovery suites. Visual diff, axe-core, the Firefox and WebKit matrix and performance budgets are **planned for Sprint 1** and join this list as each lands.
- Browser-checked at 1440 px and 390 px, keyboard-only, and with reduced motion. Chromium is required now; Firefox and WebKit become required when the Sprint 1 matrix exists.
- Release steps follow docs/RELEASE-CHECKLIST.md.
- Existing IDs, saved projects, share links and imports still work.
- Reviewed by the other agent; docs and changelog updated; merged; visible in the preview.

## 6. Quality system

The test pyramid, with what exists now and what Sprint 1–3 add.

| Layer | Now | Add |
| --- | --- | --- |
| Static | Syntax checks via build | ESLint with a small agreed rule set; Prettier off (house style kept) |
| Unit and property | Tokens, remix, validate | Property tests that fuzz every setting range for all templates and assert no throw, no blank frame |
| Contract | Registry, MCP parity, platform formats | JSON schema for presets and projects, checked on import and export |
| Determinism | Covers render twice | Every template seeks to the same frame twice and matches pixel for pixel |
| Visual regression | Manual contact sheets | Automated: 3 frames per template, per-pixel diff with tolerance, report attached to the PR |
| Cross-browser | Chromium | Playwright on Chromium, Firefox and WebKit in CI |
| Accessibility | Manual checks | axe-core on all pages in CI, keyboard paths scripted, contrast checks on canvas text colours |
| Performance | Audit frame cost | Budgets: 2D under 8 ms and 3D under 12 ms per frame on CI hardware, relative to a baseline; Lighthouse budgets per page |
| Security | Validation on import | CSP on all pages, dependency audit, secret scanning, export output escaping tests (exist for platforms) |

**Quality metrics on a dashboard page (docs/quality.md, regenerated by CI):** Lissome Grade average and distribution, test count and duration, visual diffs this week, accessibility violations (target 0), slowest templates.

## 7. Release engineering

- **Trunk-based:** short-lived branches, merge within a day or two, `main` always releasable.
- **Versioning:** semantic versions. Minor for new templates or features, patch for fixes, major for breaking export or embed changes. 1.0 is the first deploy of the 154-template catalogue.
- **Environments:** per-PR preview (artifact), staging preview from `main`, production on Mo's approval.
- **Changelog:** generated from merged PR titles into CHANGELOG.md, grouped as Added, Changed, Fixed.
- **Weekly drop:** a minor release most Fridays: 6–12 new templates plus fixes, with release notes and short videos.
- **Rollback:** production serves a tagged build; rolling back means redeploying the previous tag, tested once per quarter.
- **Embeds are a contract:** anything a customer has embedded must keep working. Breaking changes need a major version and a migration note.

## 8. Agent operating protocol

1. **Claim** a story by assigning it to yourself on the board and adding a line to HANDOFF. Never work on an unclaimed item.
2. **Branch** as `claude/<story>` or `astra/<story>` from the latest `main`.
3. **Build** in your own lane. Touching the other lane needs a HANDOFF note, and the change has to be small.
4. **Verify** against the Definition of Done, then open a PR using the template: what, why, how tested, what wasn't tested, screenshots.
5. **Review:** the other agent reviews within one working session against this checklist: correctness, IDs and saved data safe, performance, accessibility, exports, tests added, docs.
6. **Merge** after CI and review. Regenerate generated files on conflict, never hand-merge them.
7. **Report** in HANDOFF and close the story.

**Capacity and continuity:** both agents have usage limits. Before a long task, note expected finish and a fallback in HANDOFF. If one agent is unavailable for more than two hours and the other is blocked, the available agent may take over the blocked item, log it, and hand it back on return (as happened with 130–135).

**Automation:** scheduled runs, once Mo approves them.
- Nightly: full test suite plus visual diff against `main`, with a report in HANDOFF.
- Weekly: trend and competitor scan, feeding the discovery backlog.
- Weekly: release candidate build and preview refresh on Friday morning.

## 9. Product strategy

**Personas**

| Persona | Job to be done | What wins them |
| --- | --- | --- |
| Indie developer | Make my landing page feel premium fast | Copy-paste React or embed, small size, works first time |
| Agency designer | Pitch and ship client sites with motion | Brand tokens, kits, Webflow and Framer, licence clarity |
| Marketer and founder | Launch pages and social videos without a designer | Video export, brand kits, page builder |
| No-code builder | Add motion to Webflow, Framer, WordPress or Shopify | One-click platform export, clear guides |
| AI coding agent | Find and insert the right motion component | MCP search, typed configs, reliable exports |

The AI coding agent is a real user segment with almost no competition. Treat the MCP server as a first-class product, with its own docs and examples.

**Competitive position:** stock animation sites sell files; component libraries sell code; 3D tools need skills. Lissome is the only one that is live, tunable, multi-platform and agent-readable at once. Every roadmap item should widen that gap.

## 10. Catalogue strategy

Stop counting templates; measure coverage. Each template is tagged on four axes:

- **Use:** hero, background, section, button, navigation, data, transition, logo, loader, divider, kit, social.
- **Style:** minimal, glass, chrome, brutalist, Swiss, Y2K, editorial, organic, retro, illustrated.
- **Industry:** SaaS, finance, health, education, property, food, fashion, music, sport, charity, legal, travel.
- **Motion personality:** calm, luxury, playful, bold.

A generated coverage map (docs/coverage.md) shows empty cells. Each weekly drop fills the highest-demand empty cells, using search data and analytics.

**Template pipeline:** brief → build → Lissome Grade review → cover and three frames → 15 s vertical video → landing page → release notes. Target: 12 templates a week across both agents by Q2.

**Original work only:** invented brands and names, no real people, no copyrighted characters or logos.

## 11. Growth engine

Each template becomes a set of growth assets automatically:
- **Search:** one landing page with a live demo, code, platform guides and related templates (A8).
- **Social:** three short vertical videos (reveal, customise, export), from the existing video and GIF exporters.
- **Sharing:** shareable mixes in the public gallery (A9).
- **Agents:** an MCP listing.

**Channels:** search, short video, developer communities, directories (Product Hunt, the major component directories), agent tool registries, and template marketplaces as a funnel.

**Content cadence:** weekly drop post, monthly "making of" breakdown, quarterly report on what people export.

## 12. Monetisation

Decisions for Mo; proposals only.

| Tier | Price (proposal) | Includes |
| --- | --- | --- |
| Free | £0 | 40 templates, attribution, embed and HTML export |
| Pro | £9/month or £99 lifetime | All templates, all exports, video and GIF, commercial licence, no attribution |
| Studio | £29/month | Pro plus 5 seats, brand kits saved, client hand-off pages |
| Marketplace | 70% to creator | Creator templates reviewed against Lissome Grade |

**Payments:** a hosted checkout (Lemon Squeezy handles UK VAT as merchant of record). Licences are checked client-side against a signed key, so there are no accounts at first.

**Pricing experiments:** two price points over four weeks, measured by conversion from export intent.

## 13. Trust: legal, privacy, security, accessibility

- **Licence and terms:** plain-English licence for templates and exports, terms of use, refund policy.
- **Privacy (UK GDPR):** cookieless analytics, no personal data in share links, uploads stay on the device (already true), privacy notice.
- **Security:** CSP and SRI on pages, dependency audit in CI, escaping tests on every export target, a responsible disclosure note.
- **Accessibility:** WCAG 2.2 AA for the site; every template has reduced motion, keyboard support where interactive, and a meaningful label.
- **Sustainability:** templates stop drawing when off screen or paused (already true); page weight budgets.

## 14. Observability

- **Product analytics:** cookieless and event-based. Events: view template, customise, remix, export (with format), share, video export, MCP call.
- **Errors:** a small endpoint on the existing Cloudflare worker receives uncaught errors with no personal data; a weekly error review.
- **Web vitals:** LCP, INP and CLS from real visitors, and alerts when a page crosses its budget.
- **Funnel:** visit → open template → customise → export → return within 7 days.

## 15. Risk register

| Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- |
| Nothing ships; work stays on main | High | High | 1.0 release is Sprint 1's goal | Mo and Claude |
| Agent usage limits stall work | High | Medium | Capacity notes, takeover rule, smaller stories | Both |
| Cross-lane conflicts | Medium | Medium | Ownership rules, regeneration rule, two-key review | Both |
| Visual regressions slip in | Medium | High | Automated visual diff in CI | Claude |
| Browser engine differences (Safari) | Medium | High | WebKit in CI, device checks before release | Astra |
| IP or brand complaints | Low | High | Originality rule, invented brands, review step | Claude |
| Repo and pack size growth | Medium | Medium | Packs to releases, Git LFS or external storage for media | Astra |
| Single decision-maker bottleneck | Medium | Medium | Async decision log with defaults after 48 h for reversible choices | Mo |

## 16. Roadmap: epics by quarter

**Q1 2027: launch and learn**
- E1 Release 1.0 and deploy pipeline
- E2 Cross-browser, visual regression and performance gates
- E3 Template landing pages and sitemap (A8)
- E4 Analytics, error reporting and web vitals
- E5 Licence, terms, privacy notice
- E6 Weekly drops 1–8 with videos

**Q2 2027: find the audience**
- E7 Public gallery and remix sharing (A9)
- E8 Coverage map and demand-led catalogue
- E9 Pro tier and checkout
- E10 MCP docs site and agent examples
- E11 Directory and community launches

**Q3 2027: become a platform**
- E12 Creator submissions and marketplace
- E13 AI art director: describe a site and get a composed scene, built on the MCP
- E14 Composer 2.0: sound sync, keyframe editor, scene templates
- E15 Studio tier with saved brand kits and client hand-off

**Q4 2027: ecosystem**
- E16 Figma plugin and Framer and Webflow marketplace apps
- E17 Public API with keys and usage limits
- E18 Agency white-label and enterprise licence
- E19 Learning hub: guides and courses on motion for the web

## 17. Sprint plan

**Sprint 0 (this week): set up the system**
- [ ] Backlog and board created, with labels for lane, epic, type and size (Claude)
- [ ] PR template, review checklist, ADR folder with the first four ADRs (Claude)
- [ ] CHANGELOG.md from merged PRs; version 1.0.0-rc.1 tagged (Claude)
- [x] #18 reviewed and merged: template pages, gallery, accessibility (Astra)
- [x] Deploy checklist and rollback rehearsal: docs/RELEASE-CHECKLIST.md (Astra, #21)

**Sprint 1: ship 1.0**
- [ ] Playwright Chromium, Firefox and WebKit matrix in CI (Astra)
- [ ] Visual regression: 3 frames × 154 templates against a baseline (Claude)
- [ ] axe-core accessibility run on all pages in CI (Astra)
- [ ] Property-based fuzz test across all settings (Claude)
- [ ] Licence, terms, privacy notice drafts for Mo to approve (Claude)
- [ ] 1.0 production deploy after Mo approves (Mo, prepared by Astra)

**Sprint 2: measure**
- [ ] Cookieless analytics events and funnel (Astra)
- [ ] Error endpoint on the worker and web vitals (Astra)
- [ ] Coverage map generator and first gap report (Claude)
- [ ] Weekly drop 1: 12 templates filling top gaps, with videos (Claude, Astra for 3D)
- [ ] C12 Lissome Grade scores for every 2D template (Claude)

**Sprint 3: grow**
- [ ] MCP docs and agent examples page (Astra)
- [ ] Pricing page and Pro tier behind a flag (Claude)
- [ ] Weekly drop 2 (both)
- [ ] First directory launch, with assets prepared (Claude)

## 18. Metrics

| Area | Metric | Target by end of Q1 |
| --- | --- | --- |
| Delivery (DORA) | Deploy frequency | Weekly |
| Delivery | Lead time from merge to production | Under 7 days |
| Delivery | Change failure rate | Under 10% |
| Delivery | Time to restore | Under 1 hour |
| Quality | Lissome Grade average | 13 / 16 or higher |
| Quality | Accessibility violations | 0 |
| Quality | Templates over performance budget | 0 |
| Product | Weekly exports (north star) | 300 |
| Product | Visit to export conversion | 5% |
| Product | 7-day return rate | 20% |
| Team | Sprint goals met | 80% |

## 19. Decisions needed from Mo

1. Backlog tool: GitHub Projects (recommended, sits beside the code) or Linear.
2. 1.0 release: deploy as soon as Sprint 1 gates pass, or wait for analytics in Sprint 2.
3. Analytics: cookieless provider (Plausible or Umami), or self-hosted on the worker.
4. Pricing and payment provider, before Sprint 3.
5. Scheduled automation: approve nightly test and weekly scan runs.

Reversible choices default to the recommendation after 48 hours if no answer, and are logged in HANDOFF.
