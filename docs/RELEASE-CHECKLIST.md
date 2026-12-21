# Lissome release and rollback

Keep the public website and private MCP releases separate. A repository merge does not authorise publication. Record the approved target, commit, time, owner and previous working release for each change.

## Prepare the candidate

- [ ] Confirm the release commit is on main and its checks passed. Review unresolved grades in docs/3d-review.md and docs/grade-audit.md. Record any accepted exceptions.
- [ ] In a clean checkout with Node 20+, Python 3 and ImageMagick available, run the following commands in order. Use the tracked covers. Verify the generated modules, template pages and MCP snapshot match the candidate. ZIP timestamps may differ.

```sh
npm run build
npm run sync:mcp
npm test
(cd mcp && bash scripts/build.sh && node scripts/validate-artifact.mjs)
```

- [ ] Run the **Release bundle** workflow (Actions tab, or push a `v*` tag). It scans for secrets, runs `npm test` and uploads `dist/` with SHA-256 checksums as an artifact. It deploys nothing. Then archive the complete dist directory and the separate MCP build with their commit IDs and SHA-256 checksums. Keep the last good production artifacts available independently. Never include the worker, private configuration, credentials, local uploads or personal drafts in the public bundle.
- [ ] Confirm the target origin in canonical links, share cards, sitemap and robots matches the approved site. Test 404 routing, nested template routes, module MIME types, fonts, image loading and both current ZIP downloads.
- [ ] Check desktop and 390 px previews in Chromium, Firefox and WebKit. Exercise Tab, Enter, arrows, reduced motion, pointer and scroll. Test a saved preset from the previous build, a scene, a page, a shared mix, model import, a GIF and an offline HTML export. Confirm that a private upload never appears in a share URL. Record browser and device gaps.
- [ ] Review the licence, privacy and accessibility release gates with the owner. Record the release decision and rollback contact.

## Rehearse before publication

Use two separate intact dist directories from trusted builds. From the candidate project root run the following, substituting the real previous directory.

```sh
node scripts/rollback-test.mjs ../previous/dist ./dist
```

The test serves eight core files on a temporary loopback port and switches from previous to candidate and back. It checks response hashes, stable IDs and slug order. The first and last fingerprints must match and the candidate must differ. This cannot verify a hosting provider, CDN cache, production authentication or real user data. If a historic release lacks these routes, use its archived smoke tests and record the difference.

## Release and recovery

1. Obtain explicit approval for the exact deployment target and version. For the site, publish the tested static bundle as one version. For a separately approved MCP update, retain the existing private access controls and protected settings. Verify an unauthorised client is denied and a permitted client can list, preview and export.
2. Check existing deep links, the homepage, Library, Composer, Builder, one template page and one copied embed against the approved build. Record the release identifier and time.
3. If pages are missing, IDs shift, a saved project fails to load, exports fail, or access controls regress, halt rollout. Follow the agreed rollback authorisation. Restore the last known good version of the affected surface, including its matching renderer and catalogue. Avoid overwriting browser drafts or rewriting Git history.
4. Refresh the affected caches if necessary. Repeat the previous version’s smoke checks and compare with the saved checksums. Record the incident, observed impact, restoration time and follow-up owner. Schedule a new rehearsal before the next major release.

## 1.0 go/no-go

Nothing below is done by the repository merge. Each item needs a named owner and a recorded decision before anything is published.

### Sully
- [ ] **Version** Confirm the release number before changing CLI, MCP or package metadata. Record the selected version and target together.
- [ ] **Trademark search** for Lissome in classes 9 and 42 before release.
- [ ] **Licence key.** On a desktop run `node scripts/licence-keygen.mjs <path outside the repo>`, keep the private key offline, and paste only the public key into `dist/licence.js` (`LICENCE_PUBLIC_KEY`, currently null so gating is OFF). Never commit the private key.
- [ ] **Licence terms** reviewed by a professional.
- [ ] **Real devices:** Safari on iPhone and Chrome on Android (S2-A2). Automated tests cover Chromium, Firefox and WebKit engines only.
- [ ] **Checkout** (S2-A3): merchant-of-record account, if Pro is sold at launch.
- [ ] **Analytics** provider chosen or left off (currently off).
- [ ] Approve the exact deploy target and version.

### Build
- [ ] Main is green, then run the Prepare the candidate commands above.
- [ ] Downloads: confirm the Release downloads workflow ran on the release commit (and on the version tag), then download all three ZIPs from the release URL on the live site and test them. Check `SHA256SUMS`. Nothing is committed to the repo (`docs/DOWNLOADS.md`).
- [ ] Rollback rehearsal (S2-A6) with the previous production dist.
- [ ] Secret scan of the release commit: no private keys, tokens, .env or .pem files. Last scan of main was clean; the repository is public.
- [ ] Hosted MCP stays private. Verify an unauthorised client is denied.

### Go/no-go
Go only if every box above is ticked or has a recorded exception. Known open item: the intermittent WebKit `spec-roundtrip` timeout. Re-run once; if it fails twice, treat it as no-go.
