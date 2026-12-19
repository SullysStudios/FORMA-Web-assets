# Atelier Nine

An invented tailoring studio, built from Lissome CLI output to show what a complete site takes. Write-up: [docs/case-study.md](../../docs/case-study.md).

```sh
bash examples/atelier-nine/build.sh /tmp/atelier   # runs lissome init and lissome add, assembles /tmp/atelier/site
npx http-server /tmp/atelier/site                    # or any static server; ES modules need http, not file://
```

`page.html`, `site.css` and `site.js` are the hand-written part. Everything else is generated.
