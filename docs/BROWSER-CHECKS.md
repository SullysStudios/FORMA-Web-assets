# Browser checks

Run from the repository root with Node 22. The browser workflow lists the pinned npm packages and sets LISSOME_CHROME to the test executable. Install the same versions locally and use the same environment setting for comparable results.

- Run `node scripts/pause-test.cjs` and `node scripts/element-test.cjs` for interaction and spec imports at 1440 and 390 CSS pixels.
- Run `node scripts/visual.cjs` to compare all default presets with the committed PNG references. A fresh instance uses a manual clock at 1.25 seconds, scroll 0.38 and 600 × 366 CSS pixels. The comparison uses 160 × 98 samples on a dark background. More than 1.2% of pixels with an RGB channel difference above 26 causes a failure.
- Inspect reports/visual/results.json, the current PNGs and the red difference images in the browser-reports artifact. Review changes before refreshing references. To approve an intentional change, run `node scripts/visual.cjs --update` locally, review the changed images and commit the baseline files. CI cannot refresh them. Keep each ID paired with its name.
- These checks use the 2D software path. They do not cover hardware WebGL, full motion sequences or physical devices.

Run `node scripts/axe.cjs` for WCAG-tagged axe-core rules on the main tools, every template page, gallery, demo, home, 404 and a standalone Liquid Knot export. Both widths start with reduced motion. The export must be paused with identical canvas data 180 ms apart. The browser-reports artifact contains reports/axe/report.json with violation targets, help links and incomplete rule IDs for manual inspection. Automated scans do not test all success criteria, keyboard paths or screen readers. The --sample flag limits generated pages to the first for development.

## Evidence browsers

Use Node 22, Playwright 1.55.1, axe-core 4.10.3 and @sparticuz/chromium 138.0.2. The pinned Playwright package selects Firefox 141 (revision 1490) and WebKit 26 (revision 2203). In a disposable Linux CI environment run the following from the project root.

```sh
npm install --no-save --ignore-scripts --no-audit playwright@1.55.1 @sparticuz/chromium@138.0.2 axe-core@4.10.3
npx --no-install playwright install --with-deps firefox webkit
export LISSOME_CHROME=$(node -e "require('@sparticuz/chromium').executablePath().then(console.log)")
node scripts/evidence.mjs --browser all --out reports/data
node scripts/check-evidence.mjs reports/data
node scripts/evidence-summary.cjs reports/data
```

See [Evidence](EVIDENCE.md) for methodology. Never compare the 4× Chromium card against unthrottled Firefox or WebKit as equivalent environments. The nightly and manual browser workflow runs eight shards per browser, validates each and assembles a fresh artifact. It rejects duplicates, missing browser rows and mixed engine hashes. The summary lists missing IDs when partial data is available. No results are committed or published automatically. Changes to the runner or workflow also exercise Firefox and WebKit on three IDs as non-blocking probes. Only the Chromium PR sample gates template evidence.
