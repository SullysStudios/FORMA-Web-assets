# Case study: Atelier Nine, a complete site from the Forma CLI

**What this is.** A five-section studio site for an invented tailor, built so that every moving or interactive piece comes from `forma add`. Source and build script: [examples/atelier-nine](../examples/atelier-nine). Run it yourself with `bash examples/atelier-nine/build.sh`.

![Atelier Nine on desktop](case-study/atelier-nine-desktop.webp)

## The numbers

| | |
| --- | --- |
| Command-line time, empty folder to finished `site/` | **2.3 seconds** (`init` 0.2 s, hero scene 0.1 s, 12 components 2.0 s, assemble 0.0 s; measured by `build.sh`) |
| Page weight, gzipped | **about 25 KB** (HTML 8.7, hero module 13.5, CSS 1.8, JS 0.8) |
| Network requests | The page itself, its CSS, one script and one module. No fonts, no libraries, no analytics, no external URLs |
| Frameworks, build tools, dependencies | None. `site/` is static files |
| Accessibility | axe-core (WCAG 2.2 AA tags) found **0 violations** at 1440 and 390 px, with and without reduced motion |

What the CLI produced: one 3D hero (`silk-canopy`, luxury personality) and twelve working components: scroll progress, shrinking header, split-word headings, marquee with pause, count-up numbers, staggered reveal, tilt cards, accordion, validating fields, submit states, magnetic button and a reduce-motion switch.

What a person wrote: [page.html](../examples/atelier-nine/page.html) (105 lines: the copy and structure), [site.css](../examples/atelier-nine/site.css) (62 lines: palette, type, layout) and [site.js](../examples/atelier-nine/site.js) (28 lines: mount the hero, wire the form). The 2.3 seconds is the CLI only. **Writing the copy, layout and glue is the real effort and is not in that number**; the claim is that no motion, validation, keyboard or reduced-motion code had to be written.

## What was verified (Chromium, scripted)

- **Keyboard:** the tab order runs skip link, header, hero buttons, hero pause control, marquee pause, cards, accordion, form. Focus rings are visible.
- **Form:** empty submit marks both fields ("Please fill in this field"), a bad email shows the browser's message, a valid one goes loading, then done, and the status line announces it. The form is a demonstration, nothing is sent, and the page says so.
- **Reduced motion:** with the system setting on, the hero draws one still frame. The on-page switch freezes the running hero and restarts it when switched off; both were checked by comparing frames. Text components skip their entrance animations.
- **Layouts:** no horizontal overflow at 390 or 1440 px. Screenshots below.

![Mobile](case-study/atelier-nine-mobile.webp)
![Full page, desktop](case-study/atelier-nine-full.webp)

## What this exposed (the useful part)

The site works, but I had to fight the components in four places. These are product gaps, not site problems:

1. **Components bring their own sizes and surfaces.** The split heading sets its own font size and the tilt card and reveal list set light backgrounds, so a dark editorial design needs `!important` and a specificity bump. Fix: read `--fx-heading-size` and `--fx-surface` variables, like the colour ones already do.
2. **No poster for the hero module.** Reduced motion works (one still frame), but there is no static image export to use before the script loads. The roadmap lists this under Wave 3.
3. **The hero's pause button is placed by the module** (bottom right of the parent, fixed dark pill). It is accessible, but it cannot be restyled or moved without CSS that targets `[data-forma-playback]`.
4. **`forma add --format module` prints no usage for a full-bleed hero.** Mounting, sizing the canvas and layering text over it were figured out by hand. The CLI should offer `--format html-hero` or a usage snippet.

## Limits of this study

- Screenshots and checks come from headless Chromium on Linux **without a GPU**. The hero ran its software path; look on a real phone before quoting frame rates. No Safari or Firefox run, no screen reader, no phone.
- Only the 32 Essentials in the current MCP snapshot were available; 98 exist in the site and #50 syncs them.
- It is a fictional studio. Prices, places and mills are invented.
