# Page kits

Eight complete pages for `lissome init --pages`, each designed to look like its own thing and built from Essentials plus scoped CSS. Offline, no dependencies, no external requests.

```
lissome kits
lissome init --pages home,404,coming-soon,event --site "Halden Studio" --brand brand.json --dir site
```

Pages cross-fade into each other as visitors move between them, using cross-document view transitions. It is progressive: browsers without support, and anyone who asks for reduced motion (system setting or the site switch), get a normal page load.

A name that matches a kit gets that kit's page. Any other name still gets the plain placeholder page, so kits and ordinary pages mix freely. `home` is always added first. `--brand` and `--force` behave as before, and the licence rules are the same as multi-page scaffolding.

| Kit | File | Nav | Look |
| --- | --- | --- | --- |
| 404 | 404.html | yes, hidden from nav | Dark dot grid, oversized 404 with an orbiting zero, links to the site's pages |
| coming-soon | coming-soon.html | no | Dark, huge live countdown, rising sun, notify form |
| maintenance | maintenance.html | no | Blueprint sheet in monospace, progress ring, step list, return time |
| link-in-bio | link-in-bio.html | no | Sticker cards with hard shadows, spinning avatar ring, copy link |
| event | event.html | no | Poster dates, ticket-stub RSVP, tabbed schedule, line-up, calendar download |
| menu | menu.html | no | Serif QR menu, sticky tabs, dotted leaders, dietary badges, allergen notes |
| case-study | case-study.html | yes | Editorial long form, count-up result placeholders, before and after slider, quote |
| waitlist | waitlist.html | no | Headline, email capture, confirmation and share link, floating phone |

## 3D hero (`--hero`)

```
lissome init --pages home,coming-soon,event,case-study --hero liquid-knot --brand brand.json --dir site
```

Adds one hero template to the kits that have a hero slot: **coming-soon, event and case-study**. Other kits ignore it, and plain scaffolds stay fully offline and 3D-free.

- The hero is the same self-contained embed that `lissome add <template> --format embed` writes, with its still poster (`<template>.webp`, `-600.webp`) copied beside the pages. The still shows first, crossfades to the live canvas, and under reduced motion (OS setting or the site switch) the hero stays paused on the still.
- It sits in a bounded rounded stage with the template's built-in pause button, never behind text, so headlines and forms keep their contrast.
- The canvas keeps the template's `aria-label` and stays keyboard reachable like any Lissome embed.
- Only hero templates that ship a still are accepted (`lissome list hero`). `--brand` sets its tint, and `--personality` and `--recipe` work as in `add`. Pro templates follow the usual licence rules.
- Each page that has the hero carries its own copy of the renderer (about 35 KB), so pages stay independent files.

## How a kit is built

`kits/<slug>.mjs` exports `{slug, title, blurb, chrome, inNav, dark, essentials, css, body(ctx), js?, forms?, root?, hero?}`. Set `hero: true` and place `ctx.hero` inside a `<div class="k-stage">` to give a kit a hero slot.
`ctx` is `{site, until, pages, base, hero}`. `site` is already sanitised. `until` is a date 45 days out for countdowns. Text you add yourself must go through `esc()` from `kits/util.mjs`.

- Colour comes only from `--fx-ink`, `--fx-paper`, `--fx-muted`, `--fx-line` and `--fx-accent`, so a brand kit themes every page. Dark kits swap ink and paper from the brand rather than hard-coding a palette.
- `chrome: 'bare'` pages have no site nav (they are standalone destinations). `inNav: false` keeps a page out of the shared nav.
- `root: true` (404 only) uses absolute paths so the page works at any URL depth, because a host serves it for missing paths like `/a/b/c`. The default base is `/`. If the site lives under a sub-path, scaffold with `--base /my-site/`.
- Motion: every kit stops its own animation under `prefers-reduced-motion` and under the site switch (`data-motion="reduce"`) through one shared rule in `kits/index.mjs`.

## Forms

The notify, RSVP and waitlist forms are wired to nothing by default. Set `data-endpoint="https://..."` on the `<form>` and they POST the fields with `fetch` (10 second timeout, no redirects) and show the thank-you or an error. Until then:

- On localhost or a file, the form runs in preview mode and says so, so you can see every state.
- On a real host without an endpoint, or with a non-https endpoint, the form shows an honest error and logs a console warning. It never claims a submission was received when nothing was sent.

The endpoint must allow cross-origin POSTs from your site (CORS).

## Brand kits and contrast

Kits use accent colour only for decoration (rules, rings, shadows, underlines, bars). Text is always ink on paper or paper on ink, so any brand kit with readable ink and paper stays readable. Muted and line colours are derived from ink and paper unless the brand sets them. The browser check scans a light accent, a gold brand and a dark brand as well as the default.

## Known limits

The event kit's calendar download is a `data:` URL, which Safari on iOS handles inconsistently. The sample copy, times and addresses are placeholders to replace.

## Checks

`scripts/check-kits.mjs` (part of `npm test`) checks structure, ids, links, escaping and the brand kit. `scripts/kits-browser.cjs` (browser CI) runs axe at 1440 and 390 px with motion on and reduced, watches the console, and drives forms, tabs, keyboard and the motion switch.
