# Page kits

Eight complete pages for `forma init --pages`, each designed to look like its own thing and built from Essentials plus scoped CSS. Offline, no dependencies, no external requests.

```
forma kits
forma init --pages home,404,coming-soon,event --site "Halden Studio" --brand brand.json --dir site
```

A name that matches a kit gets that kit's page. Any other name still gets the plain placeholder page, so kits and ordinary pages mix freely. `home` is always added first. `--brand` and `--force` behave as before, and the licence rules are the same as multi-page scaffolding.

| Kit | File | Nav | Look |
| --- | --- | --- | --- |
| 404 | 404.html | yes, hidden from nav | Dark dot grid, oversized 404 with an orbiting zero, links to the site's pages |
| coming-soon | coming-soon.html | no | Dark, huge live countdown, rising sun, notify form |
| maintenance | maintenance.html | no | Blueprint sheet in monospace, progress ring, step list, return time |
| link-in-bio | link-in-bio.html | no | Sticker cards with hard shadows, spinning avatar ring, copy link |
| event | event.html | no | Poster dates, ticket-stub RSVP, tabbed schedule, line-up, calendar download |
| menu | menu.html | no | Serif QR menu, sticky tabs, dotted leaders, dietary badges, allergen notes |
| case-study | case-study.html | yes | Editorial long form, count-up results, before and after slider, quote |
| waitlist | waitlist.html | no | Headline, email capture, queue position and share link, floating phone |

## How a kit is built

`kits/<slug>.mjs` exports `{slug, title, blurb, chrome, inNav, dark, essentials, css, body(ctx), js?, forms?, root?}`.
`ctx` is `{site, until, pages}`. `site` is already sanitised. `until` is a date 45 days out for countdowns. Text you add yourself must go through `esc()` from `kits/util.mjs`.

- Colour comes only from `--fx-ink`, `--fx-paper`, `--fx-muted`, `--fx-line` and `--fx-accent`, so a brand kit themes every page. Dark kits swap ink and paper from the brand rather than hard-coding a palette.
- `chrome: 'bare'` pages have no site nav (they are standalone destinations). `inNav: false` keeps a page out of the shared nav.
- `root: true` (404 only) uses root-relative `/site.css` so the page works at any depth. Deploy it at the site root. Under a sub-path, edit those two URLs.
- Motion: every kit stops its own animation under `prefers-reduced-motion` and under the site switch (`data-motion="reduce"`) through one shared rule in `kits/index.mjs`.

## Forms

The notify, RSVP and waitlist forms run in preview mode until you set `data-endpoint="https://..."` on the `<form>`. They then POST the fields with `fetch` and show the thank-you or an error. In preview mode the page says so. Nothing is sent anywhere by default.

## Checks

`scripts/check-kits.mjs` (part of `npm test`) checks structure, ids, links, escaping and the brand kit. `scripts/kits-browser.cjs` (browser CI) runs axe at 1440 and 390 px with motion on and reduced, watches the console, and drives forms, tabs, keyboard and the motion switch.
