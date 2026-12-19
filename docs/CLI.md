# Lissome CLI

Same engine as the MCP server, so the CLI, local MCP and hosted MCP give identical results. No dependencies; Node 20 or later.

From a checkout: `node bin/lissome.mjs help`, or `npm link` once and then `lissome help`.

| Command | What it does |
| --- | --- |
| `lissome list [query]` | Search the 154 templates (`--limit`, `--offset`) |
| `lissome show <template>` | Defaults, supported settings, preview link |
| `lissome init` | Detects React, Vue, Svelte or plain HTML from package.json and saves `lissome.config.json` (format and folder). `lissome add` then uses them when you leave `--format` and `--out` out |
| `lissome init --pages ... --hero liquid-knot` | Add a 3D hero with still poster to the kits that have a hero slot |
| `lissome kits` | List the eight page kits |
| `lissome init --pages home,about,work` | Pro: multi-page plain-HTML starter (`--site`, `--brand`, `--dir`) |
| `lissome list --free` / `--pro` | Filter templates by plan; Pro ones are marked |
| `lissome add <name> --brand brand.json` | Pro: apply a brand kit (colours, radius, headings). See docs/LICENCE-TIERS.md |
| `lissome licence [key]` | Checks a licence key offline. `add --licence <key>` (or `LISSOME_LICENCE`) refuses to write if the key is not valid; with no key everything works as before |
| `lissome add <template>` | Write a component into your project. `--format` html, embed, module, react, preset, vue, svelte, webflow, framer, wordpress, shopify. React also writes its companion module |
| `lissome brand <logo.svg\|png>` | Pro: build `brand.json` from a logo. Palette comes from the logo (SVG paint or PNG pixels, clustered in OKLab, anti-aliasing and the background ignored); a typeface is added when the SVG names one. Page, ink, muted, line, card, success and danger are derived with WCAG contrast checks (ink 12:1, muted 4.5:1, accent 3:1 against page and card, status colours 4.5:1). The logo's own accent is kept unless it fails on the page, in which case it moves along the same hue, or the kit goes dark. `--mode auto\|light\|dark`, `--accent #hex`, `--name`, `--out`, `--json` (kit plus contrast report). Offline; JPEG and WebP go through the Library import. |
| `lissome poster <template>` | Pro, opt-in: render a still of the template in your colours (`--brand kit.json`, `--set tint=#hex`) as `<template>.jpg` and `-600.jpg`, and print the `data-poster` or `posterImage` wiring. Needs Playwright with a WebGL-capable Chromium (`npm i -D playwright && npx playwright install chromium`; `LISSOME_CHROME` points at your own browser). The CLI never installs it, and `add` never needs it. |
| `lissome social <template>` | 1200×630 social card as `<template>-social.svg`, built offline from the template's shipped still (hero templates), with title, `--subtitle` and the template colour. `--png` renders `<template>-social.png` and needs Playwright with Chromium, but not WebGL (the CLI never installs it). Prints the Open Graph and Twitter meta tags; pass `--url https://yoursite.com` for the absolute image link networks require. A `--set tint` or `--brand` colour skips the still (it is in the default colours) and uses a colour wash; pass your own image with `--image file`. Free plan cards carry a small credit line; Pro does not. |
| `lissome favicon [template]` | Animated SVG favicon plus `favicon-static.svg`, `favicon.ico`, `apple-touch-icon.png` and `icon-192.png` in the template colour (`--set tint=#hex`, `--brand kit.json`, `--out`). Offline, no dependencies. The SVG turns once every 12 seconds at 2 frames a second and stops under reduced motion; the SVG also stops itself under reduced motion, and the printed head tags offer a still SVG for that preference where the browser honours `media` on icons. Browsers that never animate SVG favicons show it still. The 180 px touch icon is a full-bleed square, as iOS expects. |
| `lissome variations <template>` | Reproducible mixes, printed as ready-to-run `lissome add` commands (`--count`, `--seed`) |
| `lissome compose <t1> <t2>…` | One to six templates as a spec v1 scene for Composer and builder (`--name`, `--driver`, `--background`) |
| `lissome tokens` | Motion tokens as CSS variables or W3C Design Tokens JSON (`--format css|dtcg`, `--personality`). Browser and MCP downloads use `lissome-motion-<personality>.css` or `lissome-motion-<personality>.tokens.json` when a personality is selected. |
| `lissome validate <file>` | Check a preset, template config, scene or page against Lissome spec v1. Exit code 1 if invalid |
| `lissome mcp` | Run the local MCP server on stdio |

Shared options: `--set key=value` (repeatable), `--personality calm|luxury|playful|bold`, `--recipe quiet-studio|clear-clinic|launch-night|weekend-club`, `--out`, `--force`, `--json`.

Examples:

```sh
lissome add liquid-knot --format react --recipe quiet-studio --out src/motion
lissome add echo-press --format html --set tint=#ff7a6b --set speed=1.3
lissome compose liquid-knot spiral-galaxy magnetic-cta --name "Launch" --driver Scroll
lissome tokens --format css --out styles/motion.css
```

Files are never overwritten without `--force`. Nothing is sent over the network.

## Packaging

`node scripts/pack-cli.mjs` stages `build/cli` and packs a tarball; `--check` installs it into a scratch project and runs list, init, add and mcp. It never publishes. The package name comes from `npmPackage` in dist/brand.json (default `lissome-motion`).

## Email banner GIF

The 600×200 email banner is made in the library, not the CLI, because it needs WebGL frames: Export, then Video or GIF, Canvas: Email banner. It writes an 8 fps GIF (3 seconds is about 0.25 MB) that starts 0.75 s in so the first frame, the only one Outlook desktop shows, is a real picture, and gives the `img` HTML with width, height and alt. Put the message in the text around it.
