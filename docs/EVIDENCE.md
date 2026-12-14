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
- **Reduced motion.** A standalone export is loaded with the OS preference, then independently with the document motion attribute. Each must render non-uniform pixels and remain identical over 500 ms. This can detect blank or moving frames. Human review is still needed to judge a meaningful composition or an awkward transition.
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
