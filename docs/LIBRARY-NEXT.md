# Lissome Library · what to build next

**Start with a task people recognise.** An agency building a checkout needs a basket, a voucher, a payment state and a receipt that feel related. Give the designer a way to preview that sequence in a real checkout, tune it once and leave with working files. The new icon library supplies those individual pieces. The next step is to connect them.

## What the new collection covers

The Library now links to 200 original animated SVGs across 20 collections. Each entry has its own silhouette, animation and specific reason for use. Search “backup”, for instance, to see the difference between moving a file back from the cloud and keeping recovery codes offline. The three export behaviours are options for each drawing and count only once.

- Try **Delivery** in sequence. Dispatch shows departure, Live tracking follows the route, Locker pickup identifies a destination and Handover confirms receipt. This could become a reusable order tracker.
- Try **Developer tools**. Branch off, Resolve conflict, Test suite and Deploy build give a release dashboard four different states. Animate each only when the real job changes state.
- Try **Access preferences**. Reading ruler, Focus outline and Colour cues show the change a preference makes before a reader commits to it. Pair the illustration with a labelled, working control.

## Recommended order

| Priority | Change | Why it earns its place | First test |
| --- | --- | --- | --- |
| 1 | Set one production origin | The Vercel homepage advertises a chatgpt.site canonical. The sitemap and robots file also use that older host. This splits search and sharing signals. | Confirm the intended long-term domain. Generate the canonical, social URLs, robots and sitemap from one value. Crawl the outputs for competing origins. |
| 2 | Search all asset types together | Today a designer searching “checkout” has to move between templates, Essentials and motion icons. One set of results could show a working cart control alongside its feedback animation. | Return separate labelled groups for templates, working controls and icons. Have five designers find and export a cart action without help. |
| 3 | Preview real interface states | An icon looks different at 18 px in a button than at 96 px in an editor. A small test bench would expose unreadable details and badly timed feedback early. | Add button, toast, navigation and compact table previews at 16, 20, 24 and 32 px. Include dark, light, keyboard and reduced-motion modes. |
| 4 | Export a branded shortlist | Saved icons are local references. Applying an existing brand kit to a shortlist and downloading it in one go would remove repeated manual exports. | Export the four delivery icons as one ZIP, with dark and light colour pairs, a manifest and a contrast warning against the chosen surface. |
| 5 | Build complete state sequences | A successful payment can take seconds, fail or be retried. Designing only the success animation leaves a developer to improvise the rest. | Ship one checkout example with idle, pending, failed, retry and paid states. Drive it with explicit events, keep the status text in HTML and test interruption midway. |
| 6 | Show motion cost before export | A phone can handle a small SVG and a layered scene very differently. The existing mobile complexity estimate is a useful starting point. | Show bytes, number of moving layers and reduced-motion fallback. Report measured frame times separately with device, browser and date. |
| 7 | Bring icons into Composer | A designer could align a small confirmation mark with the exact moment a headline lands. | Add a validated icon slug, palette and cue time as a layer. Regenerate from bundled artwork instead of importing raw SVG. Round-trip a saved scene and test seek, pause and replay. |
| 8 | Offer searchable icon metadata to agents | The current MCP catalogue covers numbered templates. A dedicated icon search could use the same use-case reasons as the site and return compact code. | Add a separate, versioned icon index. Check a query such as “show that a parcel was signed for” returns Handover and matches the website export. |

**Success measure.** In a moderated test, time the path from “I need a checkout confirmation” to a working, labelled button in a blank page. Count wrong turns and verify the result with keyboard focus and reduced motion. Use the current path as a baseline before expanding the experiment. No new analytics or tracking is needed.
