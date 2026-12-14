# B7 catalogue review · 14 December 2026

Review base 0e067ef. Chromium, 390 × 844 and 1440 × 844. Reviewed a stage capture of every wave two component and a full page capture of each brand at each width. The review covered 148 initial views. Separate interaction tests covered keyboard input, reduced motion, light and dark surfaces, downloaded pages and targeted pointer paths. A screenshot does not establish motion quality or assistive technology support. No numerical design grade assigned.

## What the first pass changed

- Buttons. A long press could commit after leaving the target. Archive now waits for release on target. Moving out, losing focus, a cancelled pointer or Escape disarms it. The second keyboard activation has to be deliberate. A partial hold is distinct from a quick tap.
- Data. The regional race, league and sales funnel previously used identical sorted bars. Regions keep proportional bars. League entries show rank. Conversion stages taper around a common centre. The period label and action now identify different months.
- Navigation. Profile broke across lines at 390 px. The bottom dock now sizes to its labels. A view switch announces the new content without a duplicate visible caption.
- Content. A string containing two prices became a real comparison table. Both billing options expose amount due and annual savings per plan.
- Sections. Forms now have a primary action, sections a vertical accent, and content disclosures a lighter hierarchy. Regenerated embedded FAQs and quotes in the eight sites.

## Remaining component work

| Family | Keep and refine | Rebuild next | Acceptance test |
| --- | --- | --- | --- |
| Buttons | Basket, delete, copy and quantity have visible recovery paths | Follow, pin and alerts share the same plus animation. Rating has no burst. | Each outcome is recognisable from shape and text. Failed async updates roll back. |
| Data | Rings, comparison sparkline and milestones convey values | Route pins use an abstract background. The heatmap needs clearer day boundaries and a useful summary. | A keyboard user can identify a stop and compare two days without colour. |
| Navigation | Dialog, search and dock provide native controls | Drawer options only announce labels. Pagination changes sample text. The mega menu lacks real destinations. | Every choice opens a destination or changes real result data. Preserve focus on return. |
| Content | Keep the snap rail, expandable text and pricing table | Partner wall and before/after are text switches. FAQ matches a short list. | Give each example meaningful visual material and a useful empty state. |
| Sections | Retain the email draft flow as a fallback | The newsletter and opening list share a form. The team section uses the quote layout. | Expose separate submit, wait, error and retry states. Team entries need roles and availability. |

## Brand direction for B9

Each site currently moves from proof to a three item list, a number band, an offer, quotes and FAQ, then an email link. The hero variations help, but the underlying journeys remain interchangeable. Keep the standalone download and the fictional nature of the examples explicit.

| Site | Highest priority change | Verify |
| --- | --- | --- |
| Cinderfig | Lead with the evening menu and a sitting selector | Party size and time reach the draft |
| Repflint | Show a weekly training timetable | Filter by level and select a class |
| Relayfern | Demonstrate a shift handover with unresolved tasks | Acknowledge an item and see the count change |
| Odd Pleat | Lead with three visual case studies | Open a project and return to the same work |
| Little Orbitry | Pair a family activity with a class calendar | Age guidance and weather fallback are visible before choosing |
| Reed Mews | Compare floor plans with room dimensions | Switching homes updates area, rent and viewing request |
| Velvet Chalk | Organise services by time and appointment needs | Quiet appointment preference reaches the draft |
| Phase Quay | Put the timetable beside the ticket desk | Selected ticket shows last entry and total |

## Reference checks

[Motion gestures](https://motion.dev/docs/react-gestures) informed cancellation checks. [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) informed focus containment. [WAI carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) informed explicit previous and next controls. [Linear pricing](https://linear.app/pricing) was a comparison reference for plan hierarchy. [Pentagram](https://www.pentagram.com/) was a reference for browsing work by discipline and sector. [Framer templates](https://www.framer.com/marketplace/templates/) provided a category benchmark. These were documentation and content comparisons. No measured competitor performance comparison was made.
