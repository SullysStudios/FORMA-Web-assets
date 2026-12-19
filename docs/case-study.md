# Case study: Atelier Nine, a complete site from the Lissome CLI

**What this is.** A five-section studio site for an invented tailor, built so that every moving or interactive piece comes from `lissome add`. Source and build script: [examples/atelier-nine](../examples/atelier-nine). Run it yourself with `bash examples/atelier-nine/build.sh`.

![Atelier Nine on desktop](case-study/atelier-nine-desktop.webp)

## The numbers

| | |
| --- | --- |
| Command-line time, empty folder to finished `site/` | **2.3 seconds** (`init` 0.2 s, hero scene 0.1 s, 12 components 2.0 s, assemble 0.0 s; measured by `build.sh`) |
| Page weight | **about 26 KB gzipped** (HTML 8.8, hero module 14.8, CSS 1.9, JS 0.8) and no image requests: the hero shows a gold gradient until the first frame |
| Network requests | The page itself, its CSS, one script and one module. No fonts, no libraries, no analytics, no external URLs |
| Frameworks, build tools, dependencies | None. `site/` is static files |
| Accessibility | axe-core (WCAG 2.2 AA tags) found **0 violations** at 1440 and 390 px, with and without reduced motion |

What the CLI produced: one 3D hero (`silk-canopy`, luxury personality) and twelve working components: scroll progress, shrinking header, split-word headings, marquee with pause, count-up numbers, staggered reveal, tilt cards, accordion, validating fields, submit states, magnetic button and a reduce-motion switch.

What a person wrote: [page.html](../examples/atelier-nine/page.html) (105 lines: the copy and structure), [site.css](../examples/atelier-nine/site.css) (66 lines: palette, type, layout) and [site.js](../examples/atelier-nine/site.js) (29 lines: mount the hero, wire the form). The 2.3 seconds is the CLI only. **Writing the copy, layout and glue is the real effort and is not in that number**; the claim is that no motion, validation, keyboard or reduced-motion code had to be written.

## What was verified (Chromium, scripted)

- **Keyboard:** the tab order runs skip link, header, hero buttons, hero pause control, marquee pause, cards, accordion, form. Focus rings are visible.
- **Form:** empty submit marks both fields ("Please fill in this field"), a bad email shows the browser's message, a valid one goes loading, then done, and the status line announces it. The form is a demonstration, nothing is sent, and the page says so.
- **Reduced motion:** with the system setting on, the hero draws one still frame. The on-page switch freezes the running hero and restarts it when switched off; both were checked by comparing frames. Text components skip their entrance animations.
- **Layouts:** no horizontal overflow at 390 or 1440 px. Screenshots below.

![Mobile](case-study/atelier-nine-mobile.webp)
![Full page, desktop](case-study/atelier-nine-full.webp)

## What this exposed, and what we fixed

The first build of this site (see the git history of this file) needed four workarounds. Each was a product gap, not a site problem, so each was fixed in the product and the site was rebuilt without the workaround:

1. **Components brought their own sizes and surfaces.** The split heading, tilt card and reveal list forced `!important` overrides. Essentials now read optional variables with the old values as defaults: `--fx-heading-size`, `--fx-heading-max`, `--fx-heading-font`, `--fx-card-bg`, `--fx-card-ink`, `--fx-card-pad`, `--fx-card-width`, `--fx-card-ratio`, `--fx-radius`, `--fx-reveal-width`, `--fx-reveal-gap`, `--fx-reveal-min` and `--fx-weight`. `site.css` now sets them; two `!important` remain (the translucent header and the form button, where a component sets its own colours).
2. **No poster for the hero.** Exports now paint a tint gradient straight away, and for the 22 hero templates `lissome add` copies a real rendered still next to the module (600 and 1440 px, picked by `srcset`) and wires it in. It crossfades to the live canvas and is then removed. The still is rendered in the template's default colours, so if the page asks for a different tint (as this site does, in gold) the module skips it and keeps a gradient in your colour: no wrong-coloured flash. This site therefore ships no stills; leave the default tint and you get the real image.
3. **The pause button could not be placed or styled.** `mount(canvas,{controls:"#slot"})` places it, `controls:false` removes it, and `--forma-pause-*` variables style it. Here it sits beside the two hero links as a quiet pill.
4. **No usage for a full-bleed hero.** `lissome add` now prints a short "Hero layout" guide for hero templates: container, headline layering, poster, reduced motion and the pause button.

Building the refreshed site also found two bugs in the first poster implementation (the still sat above a `z-index:-1` canvas, and it showed through a transparent canvas in the wrong colours). Both are fixed. Verified again after the rebuild: axe 0 violations at 1440 and 390 px, with and without reduced motion, no console errors, no external requests.

What is still open: a retinted hero gets the gradient, not a true rendered poster in its own colours. Rendering one needs a browser with WebGL, which the CLI cannot assume. `posterImage` accepts your own screenshot.

## Limits of this study

- Screenshots and checks come from headless Chromium on Linux **without a GPU**. The hero ran its software path; look on a real phone before quoting frame rates. No Safari or Firefox run, no screen reader, no phone.
- Only the 32 Essentials in the current MCP snapshot were available; 98 exist in the site and #50 syncs them.
- It is a fictional studio. Prices, places and mills are invented.
