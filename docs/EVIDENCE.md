# Template evidence reports

Run from the repository root with the pinned Playwright, Chromium and axe-core packages from [browser checks](BROWSER-CHECKS.md). Use trusted source only. The runner evaluates the site's own scripts and opens a temporary loopback server. It makes no changes to templates.

```sh
node scripts/evidence.mjs --browser chromium --ids 7,35,166 --out reports/probe
node scripts/evidence.mjs --sample 12
node scripts/evidence.mjs
```

Without a selection the runner measures every live ID in catalogue order. It lists retired IDs separately. A sample takes the first N live rows after ID filtering. Resume by repeating the same command. A browser record is reusable only with a matching engine hash, browser version, OS and graphics probe. For a fresh independent measurement choose an empty output directory. Keep separate directories for concurrent runs.

Exit 0 indicates all measured checks passed. Exit 1 means findings are available for inspection. An invocation or infrastructure error stops the run. Always check for missing records before interpreting totals. The PR sample includes a 3D object, a shader, an interaction and nine slow 2D templates. The gate checks that timings could be collected. No elapsed-time threshold fails a PR.

## What the checks mean

- **Pixels.** Two fresh document loads use the same seeded random sequence, Inter font, manual renderer clock and fixed scroll progress. Compare SHA-256 hashes of the full RGBA canvas at 0.25, 1.25 and 2.25 seconds. Only compare the two loads within each browser.
- **Reduced motion.** A standalone export is loaded with the OS preference, then independently with the document motion attribute. Each must render non-uniform pixels and remain identical over 500 ms. For WebGL the check samples the displayed canvas against a solid background with playback controls and posters hidden, since the drawing buffer can be discarded after composition. For 2D it reads the canvas directly. This can detect blank or moving frames. Human review is still needed to judge a meaningful composition or an awkward transition.
- **Playback and errors.** The Library export runs for three seconds with console, uncaught error, request and HTTP failure monitoring. Keyboard focus and playback are checked on its actual control.
- **Spec and round trip.** In this checkout metadata supplies catalogue tags and retirement status. The config comes from setup and registry defaults. The runtime spec reader validates it. The Library JSON export and the editable settings blocks in HTML and embed exports are parsed, imported and compared in normalized spec form. Weight is UTF-8 bytes before transport compression for the standalone HTML and embed.
- **Accessibility.** axe-core checks the generated landing page with WCAG A and AA tags through 2.2 under reduced motion. Automated rules do not replace manual keyboard and screen-reader testing.
- **Timing.** A 390 × 240 CSS pixel card uses DPR 3 and Chromium CDP 4× CPU slowdown. A 1280 × 720 desktop uses DPR 1 without slowdown. Three fresh mounts per profile use a manual clock. After three warm-up intervals each records 12 animation-frame gaps. A gap above 20 ms counts as a missed interval. A percentile is a frame interval, including scheduling and display cadence. It is not isolated GPU or script time. The p95 of 12 intervals is the largest interval. Report the median of the three runs, retaining all three. Short runs are sensitive to scheduling. Do not read headless results as phone measurements.
- **Graphics.** Pinned headless Chromium uses the same software fallbacks as visual CI, with WebGL disabled. The report distinguishes an absent context from an identifiable software renderer, known hardware or an unknown renderer. Template class describes the intended renderer.

### Result contract

Each `dist/evidence/data/<id>.json` follows [evidence.v1.json](../schema/evidence.v1.json). The file identifies the template by ID, slug, name, group and renderer class (`kind`). `engineHash` is a SHA-256 digest. A non-empty `browsers` map holds only measured browsers, keyed by Playwright name. Each entry records the browser name and version, OS, ISO timestamp, WebGL classification and reported renderer. An absent browser has no result.

Every browser entry requires nine checks. Each has a boolean `pass`. A check unable to measure must return `pass: false` and an `error` message. Failures belong in the data. Unavailable measurements never count as zero.

| Key | Recorded value |
| --- | --- |
| `determinism` | Three frame SHA-256 hashes for each of two loads, in `hashes` and `repeat` |
| `reducedMotion` | Separate preference and attribute outcomes |
| `pause` | Result of the exported playback control test |
| `spec` | Default configuration validation |
| `frameCost` | Card and desktop, each with CPU throttle factor, p50 and p95 milliseconds, dropped ratio from 0 to 1, and at least three individual runs including frame counts, actual backing canvas dimensions and device pixel ratio |
| `errors` | Messages captured during the run |
| `axe` | Reported rule violations |
| `weight` | HTML and embed byte counts |
| `roundTrip` | Config equality after import |

Run `node scripts/check-evidence.mjs` for the committed files, or supply the result directory as a positional argument to require and validate measurements. This offline check also verifies filenames, live catalogue identity, throttle settings and basic consistency between pass flags and measurements. It does not run a browser. Run `node scripts/evidence-negative.mjs` with Chromium installed to exercise nine deliberate failures in a disposable copy.
## Frame budgets and comparisons

Run `node scripts/evidence-summary.cjs dist/evidence/data` to count passes, list failures and missing IDs, and see the budget status for each measured browser. Different engine hashes cannot be aggregated. Each performance class has its own limits for each browser and profile. An unmeasured browser or profile stays unrated. A budget miss never changes the result of a functional check or fails CI.

The reference metric is elapsed time between animation frame callbacks. A gap longer than 20 ms counts as a late frame. The dropped ratio estimates late intervals, not the number of display refreshes physically missed. Each run has three warm-up gaps followed by twelve observed gaps. The nearest-rank p95 of twelve is the slowest gap, so one stall can skew a single run. The report retains all three runs and shows their median. A budget breach requires **the same metric on the same profile to exceed its limit in all three runs**. A missing run, different frame count or throttle makes that profile unrated. Exact equality is within budget.

For each metric take the median per template, then the 90th percentile across the class, interpolating between adjacent sorted values at index `0.9 × (n − 1)`. This targets the slowest tenth of each population for review while limiting the influence of any single outlier. Round the time up to whole milliseconds with a 20 ms floor to avoid flagging refresh jitter. Cap the late-frame threshold at 25%, the earlier speed review's 30 of 120 trigger. Even a class with many slow templates should flag a persistent miss rate above one in four. These are review thresholds for this automated setup. The 8 and 12 ms laptop rendering targets in LISSOME-GRADE.md measure draw work, a different quantity.

Essentials are separate DOM snippets with no template IDs. Run `node scripts/evidence-essentials.cjs reports/essentials-cost.json` using the same Playwright environment as the Chromium runner. Each of the 98 snippets loads in isolation three times per profile. Only initial display and automatic animation are measured. An idle control may do very little until activated. These numbers cannot establish interaction latency. Essentials never enter the template pass counts.

To propose new limits for review, run `node scripts/evidence-summary.cjs dist/evidence/data --essentials reports/essentials-cost.json --calibrate reports/candidate.json`. The optional Essentials file must match both current source files. The template results must cover every live ID in each supplied browser with successful frame measurements. Calibration rejects mixed browser versions, OS values and WebGL types. The command creates a new candidate file and prints the summary using the existing limits. Review measured changes before updating `scripts/evidence-budgets.json` and this table in a PR. No nightly job changes limits.

## 18 December 2026 run

[Run 50254942160](https://github.com/SullysStudios/FORMA-Web-assets/actions/runs/50254942160) (the nightly sweep) measured all 228 live templates in each of three browser engines at commit `d721f3b`. Its engine hash is `19573b2c`, and the checked-in JSON and pages come from its evidence-report artifact. These Linux runs used simulated viewports. They do not establish hardware phone performance. This run replaces the earlier ones as the published evidence. The sections below are dated history.

| Check | Chromium | Firefox | WebKit |
| --- | ---: | ---: | ---: |
| Two-load pixel repeatability | 228/228 | 228/228 | 227/228 |
| Both reduced-motion modes | 228/228 | 228/228 | 226/228 |
| Keyboard playback, spec, runtime errors, automated axe rules and import round trip, each | 228/228 | 228/228 | 228/228 |
| Timing and export sizes recorded, each | 228/228 | 228/228 | 228/228 |

Both reduced-motion modes now pass for every Chromium export. That includes the document `data-motion="reduce"` setting, which standalone templates ignored until `mountTemplate` learned to honour it (PR 95). WebKit still fails the reduced-motion check for IDs 5 and 6 and the pixel repeatability check for ID 172. The report retains those failures. Chromium exceeded the configured budgets for 32 templates. Firefox and WebKit have no calibrated limits for this run. Capturing timings does not imply a budget pass.

## 15 December 2026 run

[Run 49502539527](https://github.com/SullysStudios/FORMA-Web-assets/actions/runs/49502539527) measured all 202 live templates in each of three browser engines at commit `33e9b2d`. The checked-in JSON comes from its evidence-report artifact. These Linux runs used simulated viewports. They do not establish hardware phone performance.

| Check | Chromium | Firefox | WebKit |
| --- | ---: | ---: | ---: |
| Two-load pixel repeatability | 202/202 | 202/202 | 201/202 |
| Both reduced-motion modes | 202/202 | 202/202 | 172/202 |
| Keyboard playback, spec, runtime errors, automated axe rules and import round trip, each | 202/202 | 202/202 | 202/202 |
| Timing and export sizes recorded, each | 202/202 | 202/202 | 202/202 |

WebKit recorded different first-frame hashes for ID 172. Its reduced-motion check failed on 28 3D and two 2D templates. This check requires a nonblank, unchanged canvas. A failure alone does not distinguish a blank readback from continued animation. The report retains all failures.

Chromium exceeded the configured budgets for 26 templates. Firefox and WebKit have no calibrated limits for this run. Capturing timings does not imply a budget pass.

## 14 December 2026 run

Chromium 138.0.7204.0 on Linux, WebGL unavailable. Of 205 registry positions, 202 were live and IDs 21, 22 and 73 were retired. The sweep used the exports after #30 and the linked landing pages in the report stack. Its engine hash is `19378e8be23fe549dc54879f6edcfb3a2b66fc9e1d60e2fff7930d1b558efb86`. Active time was approximately 20 minutes 57 seconds across two sessions. The workspace paused after ID 41. The second session reused the 40 records with matching fingerprints and measured the remaining 162.

| Check | Chromium | Firefox | WebKit |
| --- | ---: | ---: | ---: |
| Two-load pixel repeatability | 202/202 | 3/3 | 3/3 |
| Both reduced-motion modes | 14/202 | 0/3 | 0/3 |
| Keyboard playback | 202/202 | 3/3 | 3/3 |
| Spec | 202/202 | 3/3 | 3/3 |
| Both timing profiles recorded | 202/202 | 3/3 | 3/3 |
| No runtime errors | 202/202 | 3/3 | 3/3 |
| Automated axe rules | 202/202 | 3/3 | 3/3 |
| Export sizes recorded | 202/202 | 3/3 | 3/3 |
| Import round trip | 202/202 | 3/3 | 3/3 |

Firefox and WebKit columns are only the [CI probes](https://github.com/SullysStudios/FORMA-Web-assets/actions/runs/49350532434) on IDs 0, 5 and 20. The local download proxy returned HTTP 403 for both engines. CI job annotations confirmed counts. The artifact host also returned 403 here, so no per-template Firefox or WebKit records have been transcribed or inferred. These probes do not establish performance budgets.

### Finding for Claude

_Resolved in PR 95: standalone templates now honour `data-motion="reduce"`. The 18 December run shows every Chromium export passing both modes._

All 202 Chromium exports stayed still under the system preference. With the page setting alone, only IDs 17, 18, 19, 58, 59, 60, 65, 99, 119, 122, 126, 129, 141 and 180 stayed still. **Every other live ID failed**, including Liquid Knot (0), Liquid Type (5) and Aurora Drift (20). A naturally static frame can pass this observation. It does not establish support for the setting. In `dist/tools.js`, `mountTemplate` listens to the media query and has no equivalent for the document's `data-motion` setting. Please review this in the renderer/export lane. The sample stays red on these failures.

The nine deliberate-break controls run against disposable copies. They introduce random pixels, forced movement, a hidden playback control, invalid defaults, a timing error, a logged error, missing page language, an empty embed and a changed preset. The harness checks the resulting failures and validates the result files. It never modifies tracked templates.

### Chromium review limits

| Class | Population | Card p95 | Card late | Desktop p95 | Desktop late |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2D canvas | 170 | 51 ms | 25% | 20 ms | 0% |
| Shader, software fallback | 4 | 140 ms | 25% | 34 ms | 25% |
| 3D, software fallback | 28 | 89 ms | 25% | 34 ms | 16.67% |
| Essentials | 98 | 20 ms | 0% | 20 ms | 0% |

A zero threshold means the 90th percentile of template medians had no late intervals. A breach still needs late intervals in every run. The small shader population is a particularly weak predictor of other environments. The separate isolated Essentials sweep found no repeat breaches. The following 58 templates exceeded at least one limit in all three runs for the same metric and profile.

| ID | Template | Repeated breach |
| ---: | --- | --- |
| 0 | Liquid Knot | card late ratio |
| 1 | Helix Stack | card late ratio |
| 2 | Tidal Field | card p95, card late ratio |
| 3 | Ribbon Bloom | card late ratio |
| 4 | Orbital Core | card late ratio |
| 5 | Liquid Type | card p95, card late ratio, desktop p95, desktop late ratio |
| 7 | Cascade | card late ratio |
| 12 | Elastic Mesh | card late ratio |
| 15 | Tilt Showcase | card late ratio |
| 16 | Split Compare | card late ratio |
| 19 | Story Stack | card late ratio, desktop p95, desktop late ratio |
| 20 | Aurora Drift | card late ratio |
| 24 | Depth Deck | card late ratio |
| 25 | Globe Links | card late ratio |
| 26 | Ridge Flight | card late ratio |
| 27 | Star Tunnel | card late ratio |
| 31 | Solar Flare | card late ratio |
| 33 | Bellows | card late ratio |
| 35 | Ripple Disc | card late ratio |
| 36 | Gyroscope | card late ratio |
| 37 | Spindle | card late ratio |
| 39 | Spiral Galaxy | card p95, card late ratio |
| 40 | Ion Shell | card late ratio |
| 41 | Gravity Well | card late ratio |
| 42 | Firefly Drift | card late ratio |
| 43 | Lorenz Wings | card late ratio |
| 44 | Wave Loom | card late ratio |
| 46 | Echo Press | card late ratio |
| 51 | Torus Tide | card late ratio |
| 55 | Gallery Fan | card late ratio |
| 56 | Floating Label | card late ratio |
| 61 | Silk Noise | card late ratio |
| 62 | Plasma Rings | card late ratio |
| 63 | Light Caustics | card late ratio |
| 67 | Solar Horizon | card late ratio |
| 68 | Mist Forest | card late ratio |
| 69 | Neon Avenue | card late ratio, desktop p95, desktop late ratio |
| 70 | Mesh Gradient | card p95, card late ratio, desktop p95, desktop late ratio |
| 71 | Rolling Fog | card late ratio |
| 72 | Slow Terrain | card late ratio, desktop p95, desktop late ratio |
| 74 | Light Folds | card p95, card late ratio, desktop p95, desktop late ratio |
| 89 | Laptop Lift | card late ratio |
| 90 | Twin Screens | card late ratio |
| 91 | Tablet Float | card late ratio |
| 92 | Desktop Stage | card late ratio |
| 93 | Pocket Stack | card late ratio |
| 95 | Logo Extrude | card p95, card late ratio, desktop p95, desktop late ratio |
| 106 | Wave Edge | card p95, card late ratio, desktop p95, desktop late ratio |
| 107 | Paper Tear | card p95, card late ratio, desktop p95, desktop late ratio |
| 108 | Liquid Divide | card late ratio |
| 109 | Folded Peak | card late ratio |
| 110 | Pulse Edge | card late ratio |
| 130 | Product Pedestal | card late ratio |
| 132 | Airflow Sneaker | card late ratio |
| 133 | Glass Phone | card late ratio |
| 149 | Ink Flow | card late ratio |
| 152 | Magnetic Field | card late ratio |
| 158 | Spinning Top | card late ratio |

### Comparison with the earlier speed pass

All five previously slow 2D templates ranked in the slowest nine cards by late ratio, breaking ties with p95. Logo Extrude ranked first (216.7 ms), Liquid Type second (149.9 ms), Mesh Gradient third (133.3 ms), Paper Tear sixth (99.9 ms) and Wave Edge ninth (83.3 ms). Each had a median late ratio of 100%.

The fixed-clock pass flagged more slow cards than the earlier 120-frame pass. In both engines, adaptFrame exits early for manual clock and forced renders. A 12-interval sample is also shorter than the first 30-frame adaptation window. To investigate, run `node scripts/evidence-live.cjs` in the same Chromium environment. This diagnostic counts intervals above 20 ms between actual draw callbacks in a live preview, recording backing width changes. It does not affect the budget. The earlier pass did not specify its exact dropped-frame estimator, so these counts are not interchangeable.

| ID | Live preview | Late / 120 | First 30 | Last 30 | Canvas widths in pixels |
| ---: | --- | ---: | ---: | ---: | --- |
| 5 | Liquid Type | 116 | 29 | 29 | 780 → 624 → 499 → 399 |
| 70 | Mesh Gradient | 118 | 30 | 28 | 780 → 624 → 499 → 399 |
| 106 | Wave Edge | 117 | 29 | 30 | 780 → 624 → 780 |
| 107 | Paper Tear | 118 | 30 | 29 | 780 → 624 → 499 → 624 |
| 95 | Logo Extrude | 115 | 29 | 29 | 780 → 624 → 499 → 624 |
| 12 | Elastic Mesh | 44 | 30 | 7 | 780 → 624 |
| 28 | Light Room | 3 | 2 | 1 | 780 |
| 74 | Light Folds | 96 | 30 | 21 | 780 → 624 |
| 89 | Laptop Lift | 31 | 24 | 0 | 780 → 624 |
| 92 | Desktop Stage | 48 | 28 | 5 | 780 → 624 |

Elastic Mesh improved after scaling, but still had 44 late intervals here versus zero drops in the earlier report. Desktop Stage improved from 28 late intervals in the first 30 to five in the last 30. The five known slow templates still had 115–118 late intervals each. Hardware, scheduling, sample duration and the timing method all limit comparisons.

## Generate the pages

Run `node scripts/evidence-pages.cjs` for all live reports and the summary in `dist/evidence/`. This is part of `npm run build`. The JSON files in `dist/evidence/data` are dated measurement inputs. Building HTML never measures templates. Missing browser results stay empty and retired IDs appear only in the retired list. Never hand-edit an HTML report or a generated template link. Update the generator and run build, sync and tests. For a new snapshot, run the full sweep in a clean directory, validate it, review the engine hash and findings, and regenerate. The generator rejects mixed hashes.

Run `node scripts/evidence-pages-test.cjs` to test missing and failed records, retirement and escaping. Use `node scripts/evidence-pages-browser.cjs` with the pinned browser to test navigation, reduced motion, axe, narrow and wide viewports, light and dark modes. `scripts/pages.cjs` adds report URLs to the sitemap and links from live template pages.

The nightly artifact includes a downloadable copy of the report. Open `evidence/index.html` after unzipping it. The offline generator omits links back to the live site, includes the necessary local assets, and reads only the workflow's fresh output directory.
