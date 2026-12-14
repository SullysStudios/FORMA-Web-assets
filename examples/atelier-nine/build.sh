#!/usr/bin/env bash
# Atelier Nine: an invented studio site built from Forma CLI output only.
# Every motion piece and working component below comes from `forma add`; page.html, site.css and site.js are the glue.
# Usage: bash examples/atelier-nine/build.sh [work-dir]   (prints the wall-clock time of each stage)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; FORMA="node $HERE/../../bin/forma.mjs"
WORK="${1:-$(mktemp -d)}"; mkdir -p "$WORK"; cd "$WORK"; rm -rf site parts motion forma.config.json
t0=$(date +%s.%N); lap(){ printf '%-34s %5.1fs\n' "$1" "$(echo "$(date +%s.%N) - $t0" | bc)"; }
echo '{"name":"atelier-nine","private":true}' > package.json
$FORMA init >/dev/null;                                                   lap "forma init"
$FORMA add silk-canopy --format module --personality luxury --out motion >/dev/null; lap "hero scene (silk-canopy)"
PARTS="scroll-progress shrink-header split-heading marquee count-up reveal tilt-card accordion field-validate submit-states magnetic motion-toggle"
for p in $PARTS; do $FORMA add "$p" --out parts >/dev/null; done;       lap "12 working components"
node "$HERE/assemble.mjs" "$HERE" "$WORK" $PARTS;                         lap "assembled site/"
echo "site: $WORK/site ($(du -sk site | cut -f1) KB)"
