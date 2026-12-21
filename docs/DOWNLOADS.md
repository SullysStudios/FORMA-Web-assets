# Downloads (release assets)

The offline downloads are **not committed**. GitHub rejects any pushed file over 100 MB, and the template pack grows with every template (about 76 MB at 240 templates, with more coming). Release assets can be up to 2 GB each, so CI builds the ZIPs and attaches them to a GitHub Release.

| File | What it holds | Built by |
| --- | --- | --- |
| `Lissome-Templates.zip` | Every template as HTML, embed, module and JSON, plus an offline gallery | `scripts/build-pack.cjs` |
| `Lissome-Scenes.zip` | The eight starter scenes | `scripts/scenes-pack.cjs` |
| `Lissome-icons.zip` | The 200 motion icons, catalogue and offline editor | `scripts/icon-pack.cjs` |

The template pack no longer has the template count in its name, so the link on the site never changes when templates are added.

## Where the site links

`dist/brand.json` holds `downloads`, currently `https://github.com/SullysStudios/FORMA-Web-assets/releases/download/downloads/`. The homepage, Library, Composer and Icons pages link to `<downloads><file name>`. The URL points at a rolling pre-release tagged `downloads`, not at `releases/latest`, because `latest` ignores pre-releases and moves whenever a version is published. The rolling release is rebuilt on every push to main, so the links work as soon as the first run after merge finishes. Before that first run they return 404.

## Build locally

```
node scripts/build-downloads.mjs
```

This writes the three ZIPs and `SHA256SUMS` to `build/downloads/` (ignored by git). It needs Node 20 or newer and Python 3 as `python`. It changes no tracked file. The ZIPs are reproducible: entries are sorted with fixed timestamps, so the same source gives the same SHA-256.

## Publish

`.github/workflows/release-downloads.yml` builds and attaches the files. A push to main refreshes the rolling `downloads` pre-release. A pushed `v*` tag (or a manual run with an existing tag) also publishes a release for that version with the same files, so versions stay downloadable. Re-running replaces the files. Tagging a version is a release decision for a person; see `docs/RELEASE-CHECKLIST.md`.

The Test workflow also builds the ZIPs on every push (a `downloads` job) and fails if the build breaks or changes a tracked file. Nothing is published.

## Guard

`node scripts/check-downloads.mjs` runs in `npm test`. It fails if:

- any archive (`.zip`, `.tar`, `.gz`, `.7z`, `.rar`) is tracked, or any tracked file is over 50 MB
- a page links to a ZIP that is not on the release URL from `brand.json`, or to an unknown file name
- a build script or the workflow does not mention one of the three names

`*.zip` is also in `.gitignore`. Use `git add -f` only to see the guard fail.

## History

Older commits still contain the earlier ZIPs, so a full clone stays large. Rewriting history is not planned. The `legacy-packs` release holds the older numbered packs.
