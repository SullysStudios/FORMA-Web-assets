# Forma 1.0: owner decision pack

**For:** Sully (owner). Sully makes every decision in this file.
**Prepared by:** Claude, 19 Dec 2026, against `main` at `5f3f4e9`.
**Covers:** the open owner items under "1.0 go/no-go" in [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md).

Nothing in this file is legal advice and nothing in it is trade mark clearance. It prepares the questions for the professionals and records what the repository and CI show today. No product code, version, domain or brand name was changed to write it.

The questions only you can answer are collected at the end: [Questions for Sully](#questions-for-sully).

Contents

1. [Legal review of the licence terms](#1-legal-review-of-the-licence-terms)
2. [Trade mark: Swayform](#2-trade-mark-swayform-nice-classes-9-and-42)
3. [Deploy target](#3-deploy-target)
4. [Final go/no-go record](#4-final-gono-go-record)
5. [Questions for Sully](#questions-for-sully)

A note on the current host: the address is written here as `forma-motion-lab-ka57.<…>.chatgpt.site`. The middle label is left out on purpose because it is personal to the account that owns the deployment. It appears in full in the files listed in section 3.

---

## 1. Legal review of the licence terms

### 1.1 Brief for a UK solicitor (software/IP and consumer law)

**What Forma is.** Forma is a browser-based motion design library made by SullysStudios in the UK. It offers 240 template IDs (228 live) of animated web visuals, 124 working HTML/CSS/JS interface components ("Essentials"), a scene Composer and page Builder, a command-line tool (`forma`) and a local MCP server that lets AI coding assistants search and export templates. Users customise a template in the browser and export it as self-contained code (HTML, embed snippet, JavaScript module, React, Vue, Svelte, Webflow, Framer, WordPress, Shopify and others). Exported files run on the user's own website with no connection back to us. Everything runs on the user's device; there are no accounts and uploads never leave the browser. The candidate new name is Swayform (see section 2); until a trade mark professional clears it, the product ships as Forma.

**Free and Pro.**

| | Free | Pro |
| --- | --- | --- |
| Price | £0 | One-time payment: £79 founding price, then £99 |
| Use | Personal and non-commercial projects | Personal, commercial and client projects, any number |
| Who | Anyone | One named holder |
| Templates | All except 31 marked Pro | All 240, including the 31 Pro showcase templates |
| Credit | A small "Made with Forma" label in HTML, embed and Webflow exports; a one-line comment in JavaScript module and React files; other formats untouched | Credit-free exports |
| Extras | | Brand kits, multi-page CLI scaffolding, brand-coloured posters |
| Updates | | 12 months of new templates from purchase |
| After it ends | | Code already exported keeps working |

Resale, sublicensing or redistribution of the templates themselves, or of a library, pack or tool built from them, is not allowed on either plan.

**How licence keys work.** There are no accounts and no licence server. After a purchase we mint a key on an offline machine (`scripts/licence-issue.mjs`). The key is a small signed token (Ed25519) that holds a key ID, the tier, the holder's name or email, the issue date and, optionally, an expiry date. The buyer pastes it into the Library's licence panel (it is kept in that browser's local storage) or passes it to the CLI. The software checks the signature on the user's own device and sends nothing anywhere. The key cannot be revoked remotely. Anyone technically able to edit a file can remove a credit; the licence is the permission, not a lock. Licensing is switched off today (no public key is set in `dist/licence.js`), so every feature is currently open and site and CLI exports are credit-free. The prebuilt download packs already carry the free credit.

**The credit line on free exports.** Free exports carry "Made with Forma" in the corner of the page (hidden when printed) or a one-line code comment. The draft licence makes removing it without a valid key a breach.

**Where and how it is sold.** Online only, from the Forma website. Checkout will be a hosted page from a merchant of record (MoR) chosen later (none is wired yet). The MoR takes payment and handles sales tax; we then email the key. UK first; buyers elsewhere can reach the page. Buyers will be both consumers (hobbyists, freelancers) and businesses (agencies, companies).

**Documents to review** (all in the repository at commit `5f3f4e9`):

- `LICENSE`: the draft licence, marked "DRAFT LICENCE: PENDING LEGAL REVIEW. NOT YET IN FORCE."
- `docs/LICENCE-TIERS.md`: the Free/Pro split and how keys work.
- `dist/pricing.html`: the public pricing page with FAQ and a "Draft licence terms [LEGAL REVIEW NEEDED]" section.
- `dist/privacy.html`: the public privacy page.

**What we want from you:** advice on the questions below, a reviewed licence (or a recommendation to restructure it, for example as separate consumer and business terms), the consumer information and cancellation wording needed at checkout, and a view on whether the pricing and privacy pages need changes before Pro goes on sale.

### 1.2 Questions for the solicitor

**A. Who the licensor is**

1. The draft names "SullysStudios" as copyright holder. What legal entity should be the licensor and seller-of-record of the licence (sole trader, limited company), and what trader identity and address details must appear on the pricing page and at checkout?
2. Much of the code was written with AI assistance. Does this affect our copyright claim in the software and templates under the Copyright, Designs and Patents Act 1988 (including the computer-generated works provision), and does the licence need to account for it?

**B. Free vs commercial use**

3. Is "personal and non-commercial use" enforceable as drafted? It is not defined. How should we define it, and how are edge cases treated: a freelancer's own portfolio, a charity or school site, a non-profit campaign, a hobby site with ads or affiliate links, an internal company prototype that is never published?
4. Is a contractual attribution requirement (keep the credit; removing it without a key is a breach) enforceable against free users who never click "I agree"? What is the right way to bind them: notice on the site, a header in each export, a clickwrap before download?
5. Licensing is currently in "preview": everything is open and site and CLI exports are credit-free, while the public site and README link to a LICENSE marked "NOT YET IN FORCE". What terms govern files exported during preview, and how should we handle them when licensing switches on? Can new terms apply to exports made before?

**C. Client work, agencies and the named holder**

6. Pro "names one holder". Can the holder be a company or agency, and if so may all its staff use the key? Or is it one individual? Do we need a team or seat model?
7. An agency builds a site for a client with a Pro export. The client then owns and edits that site. Does the client need its own licence? May the agency hand over the exported code? What happens if the agency's licence lapses?
8. Section 3 of the draft forbids redistributing "the templates themselves", but every export is self-contained code that includes the template's renderer, and publishing a website distributes that code. How do we draw the line between allowed use in a finished site and forbidden redistribution of the templates, for example a client receiving a theme, a WordPress or Shopify theme sold on a marketplace, or a template inside an open-source repository?

**D. Duration, expiry and termination**

9. Pro is sold as a "one-time licence" with "12 months of new templates", and "exports keep working after a Pro licence ends". The key format supports an expiry date; the issue script defaults to no expiry but accepts `--days 365`, and an expired key stops validating, which re-enables the credit and locks Pro templates. Please advise how to word this so it is unambiguous: is the commercial-use right perpetual while only new templates stop after 12 months, or does the whole Pro licence end? What exactly "ends"?
10. The draft has no termination clause. What should it say on breach (for example credit removal, resale), on refund or chargeback, and on the holder's death or the dissolution of their company? Because keys are offline and cannot be revoked, can termination still be effective, and what happens to the holder's existing exports after termination? The pricing page says existing exports remain usable "after the licence ends" without distinguishing ending by expiry from ending by termination.
11. Licence transfer: the draft is silent. Should Pro be transferable (sale of a business, change of agency, a buyer who gave a personal email but bought for an employer), and on what terms?

**E. Consumer law (Consumer Rights Act 2015; Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013; and any later changes such as the Digital Markets, Competition and Consumers Act 2024)**

12. The 14-day cancellation right for digital content not supplied on a tangible medium: what express consent and acknowledgement must the buyer give at checkout for us to supply the key immediately, and what wording and confirmation (durable medium) are required? Does the answer change because the key is emailed after the MoR's payment page?
13. Refunds: what refund policy should we offer beyond the statutory minimum (for example a voluntary 14-day refund), and how does a refund interact with an offline key we cannot revoke?
14. Which pre-contract information must the pricing page or checkout show (total price including VAT, main characteristics, functionality and compatibility of digital content, trader identity and contact details, complaints handling)?
15. Do the statutory quality, fitness and "as described" rights for digital content mean the draft "as is, without warranty of any kind" clause must be reworded for consumers? Should we have separate consumer and business terms?
16. Is the "founding price, then £99" framing compliant with pricing rules on reference prices and time-limited offers?

**F. Liability**

17. What liability cap is appropriate and enforceable for consumers and for business buyers (for example the price paid)? The draft says only "liability is limited to the fullest extent the law allows". What must be carved out (death and personal injury from negligence, fraud, statutory consumer rights)?
18. Exports run on third-party websites we do not control. Should the licence address loss caused by an export (for example a site performance or accessibility issue, or a conflict with a client's code)?
19. Governing law and jurisdiction: England and Wales? How should it work for consumers in Scotland, Northern Ireland, the EU and the US?

**G. Consistency between documents**

20. Are LICENSE, the pricing page and the privacy page consistent with each other? The specific inconsistencies we found are listed in 1.3. Which document should be the single source of truth, and should the pricing page summary link to the full licence?

**H. Merchant of record and VAT**

21. With a merchant of record, who is the seller to the customer for consumer-law and VAT purposes: the MoR or SullysStudios? The customer will agree to the MoR's terms (including its refund policy) and to our licence. How do the two fit, and which refund policy prevails?
22. Please confirm the VAT treatment: whether the MoR accounts for UK VAT and for VAT on digital services sold to consumers in other countries, whether SullysStudios needs its own VAT registration (and how MoR sales count towards the UK registration threshold), and whether the displayed price must include VAT (the pricing page shows £79 and £99 with no VAT statement).
23. Anything we must check in the MoR's contract before signing (for example permitted products, payout terms, chargeback handling, data sharing).

**I. Data protection (UK GDPR)**

24. A licence key contains the holder's name or email, is emailed to them and is stored in their browser. Buying through a MoR also involves personal data. The privacy page covers only optional usage counting. What must it add for sales (controller identity and contact, lawful basis, the MoR as controller or processor, the emailed key, retention of the key register, international transfers, data subject rights) and do we need to pay the ICO data protection fee?
25. The pricing page has a "Save Pro interest on this device" button (a flag in local storage) and mentions a pending mailing list. What is needed before a mailing list goes live?

**J. Third-party material**

26. The only bundled third-party component is the Inter typeface (`dist/Inter-LICENSE.txt`). Does the licence need anything more to pass its terms on correctly, for example in every export that embeds the font?

### 1.3 Inconsistencies found between the documents

Each row is a fact from the documents, not a judgement about which wording is legally correct. The solicitor decides that.

| # | Topic | LICENSE (draft) | docs/LICENCE-TIERS.md | dist/pricing.html | dist/privacy.html |
| --- | --- | --- | --- | --- | --- |
| 1 | Product name | "Forma (Swayform)" in the header | "Forma" | "Forma" | "Forma" |
| 2 | Which exports carry the credit | "Exports carry a small credit line" (all exports, always) | Only `html`, `embed`, `webflow` (label) and `module`, `react` (comment); other formats untouched; only once licensing is live; prebuilt ZIPs carry it now | Same as LICENCE-TIERS, "once licensing is live" | Not mentioned |
| 3 | Current status | "NOT YET IN FORCE"; "Until then nothing is released" | Preview: everything open, credit-free from site and CLI | "Is Pro on sale today? No … everything in Forma is open" | Not mentioned |
| 4 | What "ends" after purchase | "Exports keep working after a Pro licence ends" (no term stated) | "Exported code keeps working forever after a licence ends"; keys may carry an expiry | "One-time" price; "Code you have exported keeps working after any licence ends"; "Without a valid licence, new exports carry the credit again" | Not mentioned |
| 5 | Start of 12 months of templates | "12 months of new templates" (no start) | "12 months of new templates" | "from the day you buy" | Not mentioned |
| 6 | Price and VAT | Not stated | £79 founding then £99, "UK VAT … need advice" | £79 then £99; no VAT statement | Not mentioned |
| 7 | Pro templates in Free | Free covers "templates and Essentials" (no Pro exclusion); Pro adds "use of Pro templates" (undefined) | Free is "every template except the 31 marked Pro" | Free has "the free templates" | Not mentioned |
| 8 | Brand kits | Pro includes "brand kits" | Applying a kit is Pro, but the Library's "Import from logo" applies colour and typeface for free | Pro includes "Brand kits" | Brand colours stay on the device |
| 9 | Termination, transfer, refunds, governing law | Absent; "Consumer rights, VAT and governing law are to be added" | "UK VAT and consumer rights need advice" | Absent | Absent |
| 10 | Licence data and privacy | Keys "checked offline" | Key holds holder name or email; stored in the browser; emailed after purchase | "Licence checks run offline … See Forma's privacy policy"; "we email you a key"; key "stored in this browser only" | Says nothing about keys, the holder's name or email, the emailed key, the merchant of record or the mailing list. Its "No personal data: no names, emails" refers to usage events only, but a reader may take it as a statement about Forma as a whole. It names no controller or contact |
| 11 | Pro interest flag and mailing list | Absent | Absent | Saves an interest flag on the device; "The Pro mailing list is pending" | Lists "someone showed interest in Pro or the waitlist" as a countable event; says nothing about a mailing list |
| 12 | Who the seller is | "SullysStudios" (copyright line) | Merchant of record to be chosen | No seller identity, address or contact | No controller identity or contact |
| 13 | Where the full terms are | Is the full draft | Points to LICENSE | Shows a summary "[LEGAL REVIEW NEEDED]" with no link to LICENSE | Not mentioned |
| 14 | Wording of the pricing summary | Prohibits redistributing templates or "a library, pack or tool built from them" | Same | "Resale of the templates or a library built from them is prohibited" (narrower: omits pack, tool, sublicensing and presenting as your own) | |

Also noted (not an inconsistency between these four documents, but relevant): `docs/LICENCE-TIERS.md` and `docs/NAMING.md` refer to "Mo" as the person who generates the keypair and chose Swayform, while this checklist names Sully as owner.

Nothing above has been rewritten. The LICENSE stays as it is until the solicitor reviews it.

---

## 2. Trade mark: Swayform (Nice classes 9 and 42)

**This is not clearance.** It is a preliminary knockout screen made by Claude on 19 Dec 2026 to decide whether Swayform is worth paying a professional to clear. Until a trade mark attorney clears it, the product ships as Forma. The rename procedure is already in `dist/brand.json` and `scripts/rebrand.mjs`; it was not run.

### 2.1 What was searched, and how

| Source | Route | Result |
| --- | --- | --- |
| UKIPO (trademarks.ipo.gov.uk) | Direct: **blocked** by this workspace's network | Not searched directly. UK records were searched through the WIPO Global Brand Database (office `GB`) instead |
| EUIPO / TMview (euipo.europa.eu, tmdn.org) | Direct: **blocked** | Not searched directly. EU trade marks were searched through the WIPO Global Brand Database (office `EM`) instead |
| USPTO (tmsearch.uspto.gov) | Direct: **blocked**. Searched through a data provider that queries USPTO Trademark Search | Searched |
| WIPO Global Brand Database (branddb.wipo.int) | Through a data provider; offices GB, EM, US and WO (Madrid) | Searched |
| Domains (WHOIS/RDAP) | Direct RDAP **blocked**; checked through whois.com | Searched |
| npm registry | Direct (registry.npmjs.org) | Searched |
| GitHub | GitHub search API | Searched |
| General web | Web search | Searched |

The WIPO Global Brand Database mirrors national registers with some delay and its fuzzy and phonetic matching differs from the offices' own tools, so an attorney must repeat the UK and EU searches on the official registers.

### 2.2 Findings (all checked 19 Dec 2026)

**Registers: no identical mark found.**

| Search | Result |
| --- | --- |
| USPTO, word mark `swayform` | 0 records, live or dead ([search](https://tmsearch.uspto.gov/search/search-results?q=swayform)) |
| USPTO, phrase `sway form` | 0 records ([search](https://tmsearch.uspto.gov/search/search-results?q=sway%20form)) |
| USPTO, `swayforms` | 0 records ([search](https://tmsearch.uspto.gov/search/search-results?q=swayforms)) |
| USPTO, `swaeform` | 0 records ([search](https://tmsearch.uspto.gov/search/search-results?q=swaeform)) |
| WIPO Brand DB, `swayform`, fuzzy, GB/EM/US/WO | 120 hits, none for SWAYFORM. Nearest below |
| WIPO Brand DB, `swayform`, phonetic, GB/EM/US/WO | 460 hits, none for SWAYFORM or SWAY FORM; nearest are distant (SVEFORM, SUITFORM) |

**Nearest marks to show the attorney** (from the WIPO Global Brand Database, [branddb.wipo.int](https://branddb.wipo.int/)):

| Mark | Office, number | Status | Classes | Owner | Why it matters |
| --- | --- | --- | --- | --- | --- |
| WAYFORM | EM 018607865 (filed 23 Nov 2021) | Registered | 35, 36, 42 | Trane International Inc. | One letter different; class 42 |
| WAYFORM | GB UK00003725737 (filed 25 Nov 2021) | Registered | 35, 36, 42 | Trane International Inc. | Same, in the UK |
| WAYFORM | US 97134762 | Ended | 35, 36, 42 | Trane International Inc. | Dead in the US |
| WAYFORM | US 50129017 (filed 25 Sep 2026) | Pending | 6 | Vision Graphics LLC | Different class |
| SWAY | GB UK00801233862; US 86305963; WO (2014) | Registered | 9, 42 | Microsoft Corporation | Microsoft Sway is presentation software; "Sway" is the dominant element of Swayform |
| SWAY (and SWAY-prefixed marks) | Many in GB, EM and US class 9, e.g. GB UK00004434680 (pending), EM 019433710 (pending), US 85964044, 87789687, 97913309, 98535007, 99104474 | Mixed | 9 (some 42) | Various | Crowded field for "SWAY" in class 9 |
| SWAY SCORE | US 99674670 | Pending | 9, 35, 42 | Sway LLC | Class 42 |
| SWAY ME GOOD | GB UK00003795743; US 79396659; WO | Registered | 9, 35, 42 | Sway Me Good Media Group Ltd | Class 9 and 42 |
| Slayford | GB UK00003243240 | Registered | 9, 42 | Slayford Ltd | Visually close; same classes |
| STARFORM | EM 017906508; GB UK00003199322 | Registered | 9 | Rockwell Automation Ltd; ODOS Imaging Ltd | "-FORM" mark in class 9 |
| Scanform | WO (2022) | Registered | 9 | Scanform LLC | "-FORM" mark in class 9 |

**Unregistered use of the same name (the most important finding).**

| What | Where | Notes |
| --- | --- | --- |
| **SwayForm**, an educational robotics and AI platform for schools in the US (Atlanta) | [swayform.net](https://www.swayform.net/); [learning.swayform.net](https://learning.swayform.net/learn/activity/welcome) (a browser-based learning portal with a code editor); press: [Hypepotamus](https://www.hypepotamus.com/swayform-robotics-atlanta-startup/), [Atlanta Tech News](https://www.atlantatech.news/latest/swayform-robotics-atlanta-schools/) | Same name, also software delivered in the browser. Reported as running a free pilot, with paid subscriptions planned for Fall 2027. No US registration found, but US common-law rights can arise from use, and they may file |
| SwayForm LLC | [F6S profile](https://www.f6s.com/member/daniel-payne1) | Company name; activity unclear |
| SWAYFORM music channel | [YouTube](https://www.youtube.com/channel/UCoCDMXhtuW-qyKH5-5gQzHA/about) | Music playlists; different field |
| "SwayForm" chaise lounge | [retailer page](https://menagerieintimates.com/products/swayform-sex-chaise-lounge-chair) | Furniture product name; different field |
| @swayform | [Instagram](https://www.instagram.com/swayform/) | Taken, empty profile |

**Domains** (whois.com, 19 Dec 2026):

| Domain | Status |
| --- | --- |
| swayform.com | **Registered** (registrar NameCheap, expires 17 Aug 2027). Owner not shown |
| swayform.net | **Registered** (Squarespace Domains, expires 28 May 2027): used by the US robotics company above |
| swayform.co.uk | Available |
| swayform.io | Available |
| swayform.app | Available |
| swayform.dev | Available |

Availability comes from registry lookups, not a registrar check, so a name shown as available may still be premium or reserved.

**npm** (registry.npmjs.org, 19 Dec 2026): `swayform`, `sway-form`, `swayforms` and `swaeform` are all unused (404).

**GitHub** (search API, 19 Dec 2026): the login **`swayform` is taken by an organisation** ([github.com/swayform](https://github.com/swayform)), and `swayformbot` and `swayform-net` are taken by users (likely the US robotics company). No public repositories are named `swayform`.

### 2.3 Reading of the screen (for discussion with the attorney, not a conclusion)

- The registers look clean for SWAYFORM itself in the UK, EU and US.
- The risk has risen since the 13 Dec screen in `docs/NAMING.md`, which found "no product or mark of that name". A US company now uses **SwayForm** for browser-based educational software, holds swayform.net and the GitHub organisation, and has had press coverage. If Forma launches in the US as Swayform, that is a likely conflict; in the UK it matters less today but could matter if they file or expand.
- The .com and the GitHub organisation are not available, which weakens Swayform as a brand even before legal risk.
- "SWAY" is crowded in class 9 and Microsoft holds SWAY in classes 9 and 42; the attorney should judge whether SWAYFORM is distinct enough, especially against Microsoft Sway (both are tools for making visual web content).
- WAYFORM (Trane) in class 42 in the UK and EU is one letter away.

### 2.4 Brief for a trade mark attorney

> We make a UK software product currently called Forma and plan to rename it **Swayform** (one word; stylised as Swayform). Autodesk's registered AUTODESK FORMA mark for 3D design software is the reason for the change. Swayform is a browser-based motion-design library: users customise animated web templates and interface components and export them as code for their own websites. It is sold as downloadable software and a command-line tool, used through a website, and offered as a local and hosted MCP server for AI coding assistants. We sell a one-time Pro licence online through a merchant of record, UK first, then EU and US.
>
> Please: (1) run full clearance searches for SWAYFORM in the UK, EU and US in classes 9 and 42, including phonetic and visual variants (SWAY FORM, SWAYFORMS, SWAEFORM, SWEYFORM, SWAY-FORM) and unregistered use; (2) advise on the risk from the marks and uses in our knockout screen (attached: section 2.2 of this file), in particular the US company SwayForm (swayform.net), WAYFORM (Trane; EM 018607865, UK00003725737) and SWAY (Microsoft; UK00801233862, US 86305963); (3) recommend a filing strategy and specifications; (4) give fees and timings for a UK application, then an EU trade mark and US coverage (directly or through the Madrid Protocol); (5) say whether we should instead take forward a different name from our shortlist (`docs/NAMING.md`: Arcmotion, Kinora, Movara).

**Classes and specifications to ask about** (draft wording for the attorney to correct; check it against the UKIPO's pre-approved term list and TMclass):

- **Class 9:** downloadable computer software for creating, editing, animating and exporting graphics, motion graphics and web page elements; downloadable software templates for websites; downloadable software development kits; downloadable command-line software; downloadable computer software in the nature of a server for connecting software applications to artificial intelligence assistants.
- **Class 42:** software as a service (SaaS) featuring software for creating, editing, animating and exporting graphics, motion graphics and web page elements; providing temporary use of online non-downloadable software for web design; platform as a service (PaaS) featuring software for integrating motion design tools with artificial intelligence assistants; design and development of website templates; hosting of an online library of design templates.
- **Ask whether to add:** class 35 (online retail of downloadable software) and class 41 (online tutorials on motion design), and whether a later figurative (logo) mark is worth filing.

**Order of steps for Sully:** attorney clearance → decision to proceed or change name → UK filing (classes 9 and 42) → domains and handles (swayform.co.uk, an alternative to the .com, a GitHub organisation name) → only then the rename PR using `scripts/rebrand.mjs`.

---

## 3. Deploy target

### 3.1 Where the site origin is set or generated

Every canonical link, `og:url`, share image, sitemap URL and robots entry currently points at `https://forma-motion-lab-ka57.<…>.chatgpt.site/`. The old host appears 1,512 times across tracked files (plus 75 times inside `dist/Forma-240.zip`). Every place is listed below.

| # | Location | What it holds | Source or generated | Written by |
| --- | --- | --- | --- | --- |
| 1 | `dist/index.html` | `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image` | **Source** (hand-edited) | `scripts/pages.cjs` reads its `og:url` as the base for every generated URL, so this is the master value |
| 2 | `dist/library.html`, `dist/composer.html`, `dist/builder.html`, `dist/gallery.html` | canonical, `og:url`, `og:image`, `twitter:image` (4 each; gallery 3) | **Source** | |
| 3 | `dist/essentials.html`, `dist/site-preview.html` | canonical and share tags (2 and 3) | **Source** | |
| 4 | `dist/robots.txt` | `Sitemap:` line | **Source** (no script writes it) | |
| 5 | `dist/presets.js` line 49 | Hard-coded host in `destinationPaths` for navigation templates 64, 234, 235 and 236 (their default button links) | **Source** | |
| 6 | `mcp/worker/core.js` line 1 | `const home=…` used for every `preview`, `module` and `download` URL the MCP returns | **Source** | |
| 7 | `mcp/worker/page.html` line 7 | "Motion library" link on the hosted MCP's page | **Source** | |
| 8 | `mcp/worker/http.js` line 7 | Allowed browser origin for the **hosted MCP**: `https://forma-motion-mcp-ka57.<…>.chatgpt.site` (the MCP host, not the site host) | **Source** | Change only if the hosted MCP moves; it stays private either way |
| 9 | `README.md` line 3 | "Live demo", Library, Composer and Builder links | **Source** | |
| 10 | `dist/t/*.html` (240 pages) | canonical, `og:url`, `og:image`, `twitter:image` | **Generated** | `scripts/pages.cjs` (in `npm run build`), from row 1 |
| 11 | `dist/sitemap.xml` (475 URLs) | Every `<loc>` | **Generated** | `scripts/pages.cjs`, from row 1 |
| 12 | `dist/registry/index-rail.mjs`, `waypoint-line.mjs`, `filmstrip-index.mjs`, `modular-launchpad.mjs` | Default link URLs | **Generated** | `scripts/build-pack.cjs` (in `npm run build`), from row 5 |
| 13 | `dist/registry.json` (15 occurrences) | Same default links | **Generated** | `scripts/build-pack.cjs`, from row 5 |
| 14 | `dist/Forma-240.zip` (75 occurrences inside) | Packed registry modules | **Generated** | `scripts/build-pack.cjs`, from row 5. `dist/Forma-Scenes.zip` has none |
| 15 | `mcp/snapshot/catalogue.json` (15 occurrences) | Same default links | **Generated** | `mcp/scripts/sync.mjs` (in `npm run sync:mcp`), from rows 12–13 |
| 16 | `mcp/worker/index.js` | Bundled worker | **Generated, not tracked** (in `mcp/.gitignore`) | `mcp/scripts/assemble.mjs` (in `npm run sync:mcp` and `npm test`), from rows 6–8 and 15 |

Corrections to the list we started from: there is no tracked `mcp/worker/index.js` (it is generated, row 16), and `mcp/worker/page.html` (row 7) was missing.

Gaps to decide at the same time: `dist/pricing.html`, `dist/privacy.html`, `dist/brands.html`, `dist/brands/*.html` and `dist/evidence/*.html` are in the sitemap but have no canonical link or share tags, and `dist/404.html` and `dist/element.html` have none either. They would share without a card. Adding them is a small presentation change for the site lane (`dist/*.html` belongs to Astra under `docs/PARALLEL-PLAN.md`).

### 3.2 Steps to switch to a new domain

Do this after PR #120 merges, because step 3 regenerates both ZIPs and would conflict with it. Use a new branch from the latest `main`. `NEW` is the approved origin with `https://` and a trailing slash, for example `https://example.com/`.

1. **Edit the source rows only** (rows 1–7 and 9; row 8 only if the hosted MCP also moves). Do not edit generated files by hand. One way, with `OLD` set to the current origin from `dist/index.html`:

   ```bash
   grep -rlF "$OLD" dist/index.html dist/library.html dist/composer.html dist/builder.html dist/gallery.html dist/essentials.html dist/site-preview.html dist/robots.txt dist/presets.js mcp/worker/core.js mcp/worker/page.html README.md | xargs sed -i "s#$OLD#$NEW#g"
   ```

2. **Check the master value:** `grep -o 'property="og:url" content="[^"]*"' dist/index.html` must print the new origin.
3. **Rebuild the site:** `npm run build` (regenerates rows 10–14 and both ZIPs).
4. **Rebuild the MCP snapshot:** `npm run sync:mcp` (rows 15–16).
5. **Test:** `npm test` (includes `scripts/discovery-test.cjs`, which checks that every template page's canonical matches its sitemap entry).
6. **Confirm nothing is left:** `git grep -c "chatgpt.site"` should list only `mcp/worker/http.js` (if the MCP host is unchanged), and `unzip -p dist/Forma-240.zip | grep -ac chatgpt.site` should print 0.
7. **MCP build:** `(cd mcp && bash scripts/build.sh && node scripts/validate-artifact.mjs)`.
8. Commit the source and generated files together; let CI pass; deploy only with Sully's separate approval of the exact target (section 4).

Also note that the Forma rename (section 2) will need the same rebuild if it happens later; `dist/brand.json` has a `site` field (currently `null`) for the final domain.

### 3.3 The decision

> **Is `forma-motion-lab-ka57.<…>.chatgpt.site` the real launch domain? If not, which domain will Forma 1.0 launch on?**

Why it matters: canonical links tell search engines which address is the real one. If 1.0 launches with a temporary-looking host in its canonicals, search ranking builds up on an address you later abandon, and moving means redirects and lost ranking. Share cards (`og:url`, `og:image`) on social sites and chat apps will show and link to that host. A personal subdomain on someone else's platform also looks less trustworthy on a page that asks for payment, and the domain is outside your control. If the launch domain is not settled yet, a domain you own (for example forma-branded now, with a redirect to the Swayform domain later) avoids moving twice.

---

## 4. Final go/no-go record

Fill in the blanks. Status is **done**, **exception** (accepted and recorded, with reason) or **open**. Evidence is a link, commit or run ID. Rows marked "Claude, 19 Dec" were checked against the repository and GitHub Actions while writing this file; rows marked "reported" restate what Sully's brief gave as of 19 Dec and were not re-run here.

### 4.1 Sully's items

| Item | Owner | Status | Evidence | Date |
| --- | --- | --- | --- | --- |
| Version: confirm the release number | Sully | open (set, awaiting confirmation) | 1.0.0 is set in package, CLI, MCP and packed CLI in `6cd444d` (#115); `package.json` reads 1.0.0 at `5f3f4e9` | |
| Trade mark search for Swayform, classes 9 and 42 | Sully (with attorney) | open | Knockout screen in section 2 (Claude, 19 Dec). Ships as Forma until cleared | |
| Licence key: keypair generated, public key in `dist/licence.js` | Sully | open, or exception if Pro is not sold at launch | `LICENCE_PUBLIC_KEY=null` at `dist/licence.js:7` (Claude, 19 Dec): gating is off | |
| Licence terms reviewed by a professional | Sully (with solicitor) | open | `LICENSE` is a draft "NOT YET IN FORCE"; brief and questions in section 1 | |
| Real devices: Safari on iPhone, Chrome on Android (S2-A2) | Sully | open | No device results in the repository; CI covers engines only | |
| Checkout: merchant-of-record account (S2-A3) | Sully | open, or exception if Pro is not sold at launch | `checkoutUrl = ''` at `dist/pricing.js:5` (Claude, 19 Dec): page shows "not on sale" | |
| Analytics provider chosen or left off | Sully | open (currently off) | `dist/analytics.js` provider is `'none'`; privacy page says "Counting is off today" (Claude, 19 Dec) | |
| Approve the exact deploy target and version | Sully | open | Section 3.3 | |

### 4.2 Build items

| Item | Owner | Status | Evidence | Date |
| --- | --- | --- | --- | --- |
| Main is green | _____ | done | `5f3f4e9`: Test run 50351534476 and Browser checks run 50351534730 (18 Dec, push), Browser evidence run 50462255540 and Controls matrix run 50470840621 (19 Dec, schedule), all success (Claude, 19 Dec) | 19 Dec 2026 |
| Prepare-the-candidate commands: clean `npm run build` matches main | _____ | done, with the ZIP exception below | Reported: a clean build matches main except `dist/Forma-240.zip` and `dist/Forma-Scenes.zip`. Not re-run for this file | 19 Dec 2026 |
| MCP build validates (`build.sh` + `validate-artifact.mjs`) | _____ | done | Reported 19 Dec. Not re-run for this file | 19 Dec 2026 |
| Regenerate both ZIPs and test both downloads | _____ | open | [PR #120](https://github.com/SullysStudios/FORMA-Web-assets/pull/120) regenerates both ZIPs; open, not merged (Claude, 19 Dec). Downloads not yet tested from the release build | |
| Rollback rehearsal (S2-A6) with the previous production dist | _____ | exception (local only) | Reported: the local rehearsal from `33e9b2d` passes. `33e9b2d` is a repository baseline, not a production artifact (`docs/HANDOFF.md`). Repeat against the final candidate and the real previous production dist once one is named | |
| Secret scan of the release commit | _____ | open | The Release bundle workflow (`.github/workflows/release-bundle.yml`, includes the secret scan) has never run: 0 runs (Claude, 19 Dec). Run it on the final candidate commit | |
| Hosted MCP stays private; unauthorised client denied | _____ | open | Cannot be verified from the repository; needs a live check against the hosted MCP | |

### 4.3 Release decision

| Field | Value |
| --- | --- |
| Version | 1.0.0 |
| Release commit | _____ (final candidate on `main`, after PR #120) |
| Deploy target (site) | _____ (section 3.3) |
| Deploy target (hosted MCP) | _____ (or "not updated in 1.0") |
| Release owner | _____ |
| Rollback contact: name | _____ |
| Rollback contact: how to reach them (and a backup) | _____ |
| Previous known-good artifact (commit, Release bundle run ID, SHA-256 of the archive) | _____ (if the current chatgpt.site deployment is production, record what is deployed there before replacing it) |
| Pro on sale at launch? | yes / no |
| Accepted exceptions (each with reason) | _____ |
| **Decision** | **GO / NO-GO** |
| Decided by | Sully |
| Date and time | _____ |

### 4.4 Known open risks

| # | Risk | Effect | Current handling | Suggested decision |
| --- | --- | --- | --- | --- |
| 1 | WebKit evidence failures: IDs 5 and 6 fail under reduced motion; ID 172 fails repeatability | Three templates may misbehave in Safari, including for users who ask for reduced motion | Recorded in the nightly evidence (`docs/HANDOFF.md`, 18 Dec) | Accept as exception for 1.0 with a follow-up, or hold until fixed |
| 2 | Intermittent WebKit `spec-roundtrip` Library-import timeout | Possible flaky import in Safari, or a CI flake | Checklist rule: re-run once; if it fails twice, no-go. Not reproduced locally (`CHANGELOG.md`) | Keep the rule; record the re-run result for the release commit |
| 3 | No real-device tests yet (iPhone Safari, Android Chrome) | Touch, performance and layout issues on phones may be missed; mobile complexity tags are not device benchmarks | CI covers Chromium, Firefox and WebKit engines only | Test at least one iPhone and one Android phone before go, or accept as exception |
| 4 | `dist/Forma-240.zip` is 76 MB (79,660,474 bytes) | GitHub warns above 50 MB and refuses files above 100 MB; slow clones and downloads; it will grow with the catalogue | Tracked in git; PR #120 regenerates it | Decide whether to keep it in git for 1.0 or serve it from release assets or the host later |
| 5 | Licence and sale terms not reviewed | Selling Pro before review risks unenforceable or non-compliant terms | Licensing off; pricing says not on sale | Launch Free-only if review is not done in time |
| 6 | Swayform name conflict found (section 2) | Rename may need to change | Ships as Forma | Attorney clearance before any rename |
| 7 | Temporary host in canonicals | SEO and share cards tied to an address you may abandon | Section 3 | Decide the launch domain before deploy |

---

## Questions for Sully

1. Is `forma-motion-lab-ka57.<…>.chatgpt.site` the real launch domain, and if not, which domain do you want?
2. Is the current chatgpt.site deployment "production" today, and if so, which build is on it (the previous known-good artifact)?
3. Do you confirm 1.0.0 as the release version?
4. Will Pro be on sale at launch, or does 1.0 launch Free-only until the licence review, keypair and checkout are done?
5. Which UK solicitor and which trade mark attorney will you instruct, and by when?
6. Which legal entity sells Forma and owns the copyright (is "SullysStudios" a sole trader name or a company)?
7. Should a Pro licence's commercial-use right be perpetual, with only new templates stopping after 12 months, or should the whole licence end?
8. Can a Pro holder be a company or agency with several staff, or one person only?
9. Given the US company SwayForm (swayform.net) and the taken swayform.com, do you still want Swayform cleared, or should the attorney also clear a second name?
10. Is the `swayform` GitHub organisation, or swayform.com, yours?
11. Which merchant of record will you use, if Pro is sold at launch?
12. Do you keep analytics off for 1.0, or which provider do you choose?
13. Who is the release owner and who is the rollback contact, and how are they reached?
14. Do you accept the WebKit failures on IDs 5, 6 and 172 as a 1.0 exception?
15. Will you test on a real iPhone and Android phone before go, or accept that gap as an exception?
16. Keep the 76 MB Forma-240.zip in git for 1.0, or move it to release assets?
17. Are "Mo" in the docs and Sully the same owner, so the "Mo" steps (keypair, naming) are yours?
