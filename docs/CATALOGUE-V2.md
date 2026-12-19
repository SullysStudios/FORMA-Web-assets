# Catalogue v2: from impressive to indispensable

**Date:** 13 December 2026 · **Owner:** Claude (Astra away) · **Status:** Wave 1 shipped

## 1. The honest diagnosis

- All 154 templates are canvas drawings. Even "FAQ Accordion", "Newsletter Signup", "Success Check" and "Floating Label" are pictures of interface elements: no real text, no keyboard use, nothing a search engine can read. They look good in a demo but nobody can ship them as their FAQ.
- About 60% of the catalogue is backgrounds, heroes, sculptures and environments. Striking, but a site needs one hero and dozens of working parts.
- Nothing connects the pieces. A site built from Lissome today would have a beautiful hero and stock buttons, forms and loaders.

## 2. The bar for every new item

An item earns its place only if it passes all five:

1. **Works:** real HTML that does the job on a live site, not an illustration of it.
2. **Unobvious:** solves something people usually leave out or get wrong (state changes, empty states, waiting, errors, motion preference).
3. **Light:** no dependencies; a few KB; motion runs on transform and opacity.
4. **Inclusive:** keyboard and screen reader complete; reduced motion handled; WCAG 2.2 AA in light and dark.
5. **Systemic:** reads the shared variables (`--fx-*`) so one feel setting changes the whole site.

## 3. The WOAH moments we are designing for

| Moment | What the visitor sees | Status |
| --- | --- | --- |
| One switch, whole site | Change Feel, Accent or Surface and every component restyles live | Shipped (Essentials page) |
| Calm mode for visitors | A visitor-facing "Reduce motion" switch that calms every component at once and is remembered | Shipped |
| Paste and it works | Copy one block, paste it into any site, it runs: no install, no build step | Shipped (snippets, CLI, MCP) |
| Your brand, in motion | Drop in a logo; palette, feel and a matching hero appear | Next (S1-C5 brand kit) |
| See it on your site | Upload a screenshot or URL capture; the hero and components preview in place | Wave 3 |
| Same name, same art | Type a company name; a deterministic generative background unique to it appears | Wave 3 |

## 4. Roadmap

### Wave 1: Essentials v1 (shipped)
32 working components in 8 groups: feedback and forms, loading, numbers and data, navigation, reveals, shop and social, pointer and attention, site-wide. Gallery page, CLI (`lissome add <essential>`), MCP (`search_essentials`, `get_essential`), static checks, real-browser and axe checks in CI.

### Wave 2: Essentials v2 (next 30, the unobvious ones)
- **Forms:** one-time code input (auto-advance, paste whole code), file drop zone with per-file progress, multi-step form progress, inline edit-in-place, address autocomplete shell, undo snackbar ("Deleted. Undo").
- **App states:** empty states with a call to action, offline and back-online banner, optimistic save indicator, session-expiry warning, drag-to-reorder list with spring settle, swipe-to-dismiss.
- **Navigation:** mobile drawer with focus trap, command palette (Ctrl/⌘ K), mega menu with hover intent, section scroll-spy, breadcrumb collapse.
- **Content:** lightbox with image zoom from its thumbnail, scroll-snap carousel with progress and pause, timeline, read-more expander, footnote pop-overs.
- **Data:** live-updating number ticker, gauge, comparison bars, table row highlight on sort.
- **Commerce:** variant swatch morph, size picker, low-stock pulse, checkout steps, discount reveal.
- **Social and media:** reaction bar, follow button morph, audio player with waveform scrubber.

### Wave 3: Page kits and brand engine
- **Page kits:** complete working pages built only from Essentials plus one hero: 404, coming soon, maintenance, link-in-bio, event and RSVP, restaurant menu (QR), portfolio case study, app waitlist. Each themed by a recipe.
- **Brand engine:** logo to palette (S1-C5), name-seeded generative backgrounds, "see it on your site" overlay preview.
- **Practical exports from the visual catalogue:** social card PNG (1200×630) from any template frame, animated favicon, email-safe GIF banner, poster image fallback for every hero.

### Wave 4: Make the canvas catalogue useful
- Replace the pictures of interface elements (FAQ, newsletter, success check, floating label, compare table, rating summary, team grid, pricing) with links to their working Essentials, keeping the canvas versions as decorative variants.
- Every hero gets: poster still, reduced-motion still, pause control (done), and a "pairs with" list of Essentials.

## 5. How we will know it is working

- A visitor can build a complete, accessible landing page from Lissome alone (vertical slice, S2-C6).
- Each Essential: under 9 KB, zero axe violations in light and dark, keyboard-complete, a browser test, and a snippet that runs on a blank page.
- Install time from "found it" to "running on my site": under one minute (copy, CLI or MCP).
