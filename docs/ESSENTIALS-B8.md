# Essentials 3.0 research and implementation

14 December 2026 · Base 409db4f · Browser gallery and dependency-free HTML snippets

## Design decisions

The B7 review identified widgets that responded to a click without completing the underlying task. This pass keeps the same public slugs. Sixteen components change. The catalogue still has 98 entries. The goal was to make a choice meaningful, preserve the visitor’s place when something goes wrong and make the visible state match the underlying state.

| Evidence | Design decision | How to verify |
| --- | --- | --- |
| [WAI button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) and [React Aria toggle](https://react-spectrum.adobe.com/react-aria/ToggleButton.html) | Keep the accessible name stable. Pressed state, icon movement and text communicate the outcome. | Activate twice during a pending save. Only one request should start. Reject it and check that focus and original choice survive. |
| [React optimistic UI](https://react.dev/reference/react/useOptimistic) and [MDN fetch responses](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) | Apply the change immediately, allow one pending change and roll back on a rejected promise, false or a response with ok set to false. No framework dependency. | Test both a rejected promise and a resolved HTTP 503. A retry should succeed without reloading. |
| [WAI rating example](https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio-rating/) and [Motion accessibility](https://motion.dev/docs/react-accessibility) | One tab stop per group, arrow selection with wraparound and filled stars as the persistent indicator. Use eight temporary particles for a single selection. | Switch quickly between stars. Check the previous particles are removed. Confirm zero particles under either motion preference. |
| [WAI complex images](https://www.w3.org/WAI/tutorials/images/complex/) and [WCAG dragging alternatives](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | Keep exact counts, elapsed time and waiting-time changes in HTML. Tap or press a button to compare. | Choose Monday and Friday. The result should show six more visits on Friday. Select Mill and check elapsed time and bridge information. |
| [Radix Navigation Menu](https://www.radix-ui.com/primitives/docs/components/navigation-menu), [WAI disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) and [WAI modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Use anchors, native details and a modal dialog. Separate mouse preview from intentional activation. | Follow each local path. Use Escape from a link and check the trigger gets focus. |
| [GOV.UK pagination](https://design-system.service.gov.uk/components/pagination/) | Mark the current page, use named controls and reset the page on filtering. The snippet pages an in-memory list. | Move to the second page, search for an absent item, then clear the query. The first page should return. |
| [WAI form notifications](https://www.w3.org/WAI/tutorials/forms/notifications/) | Separate client validation, draft creation, sending, failure and acknowledgement. Preserve input on failure. | Trigger a 503, check every field and retry with the same payload. |

These sources informed interaction design. No third-party code or client services are required. The 320 ms hover delay and burst count are design choices, not usability study results.

## Use the exports

Open Essentials, copy the component or download its HTML. Paste the whole snippet. Run the optional setup below after the snippet script. With multiple copies, query inside the relevant container. Each element owns its state. The gallery's fx-change event bubbles with a human-readable message in event.detail. Avoid parsing that message as application data.

### Saving a preference

```js
const follow = document.querySelector('[data-fx="follow-morph"]')
follow.fxSave = enabled => savePreference({ enabled })
```

Supply savePreference in the host application. The same hook works with pin-toggle and watch-toggle. Without it the component changes local state only. Set aria-pressed in the initial markup to reflect a previously saved choice. fxSave handles rejected promises and unsuccessful response objects. Save functions should resolve only once the server accepts the change.

### Connecting a form

```js
const signup = document.querySelector('[data-fx="mail-signup"]')
signup.fxConnect(fields => subscribe(fields.email, fields.frequency))
```

Supply subscribe in the host. Return a promise that rejects on failure or resolves with the actual response. A resolved undefined value means success. Resolve after the server acknowledges the request. A connected contact-panel supplies email and message. An opening-list supplies email and preview. Client validation is for convenience. Enforce your own server rules and handle repeat requests on the server.

Without a handler, these forms prepare drafts using studio@example.invalid. Replace that reserved address before publishing. The team enquiry link also uses a placeholder. The examples do not automatically send, subscribe or book anyone.

### Changing the example data

- Edit the figure buttons in trail-pins to change stop names, minutes and access notes. The SVG is an illustrative path, not geographic routing.
- Edit the seven week-heat buttons, including each count and its decorative --heat height. Totals and comparison values read the visible counts.
- Replace the relative links in mobile-drawer and intent-menu with your site's routes. Keep the trigger and Escape behaviour.
- Edit the list items in page-morph before initialisation. The number of pages is derived from the list. This example has no server pagination or URL history.
- Edit FAQ disclosures in faq-filter. Terms match across the question and answer in any order. A cleared filter preserves open disclosures.
- Replace sample marks and project descriptions in partner-wall, the case figures in story-shift and staff availability in people-band. The team selector filters example schedules, without checking a live calendar.

## Experiments and results

The original follow, pin and alert controls used the same plus rotation. The revised controls each have a separate SVG and a distinct pressed transform. The first rating implementation accumulated 16 particles on two quick selections. Cancelling the previous burst before starting another capped the observed count at eight. The first content revision also showed identical text in the panel and status output. The live status remains available to assistive technology while the duplicate line is visually hidden.

| Export | B7 bytes | B8 bytes |
| --- | ---: | ---: |
| Follow | 4282 | 5353 |
| Rating | 4755 | 6722 |
| Pin | 4217 | 5254 |
| Stock alert | 4288 | 5345 |
| Week heatmap | 4289 | 5412 |
| Route pins | 4233 | 5054 |
| Drawer | 5446 | 4798 |
| Product menu | 4199 | 5213 |
| Pagination | 4502 | 5464 |
| FAQ | 3941 | 4675 |
| Partner wall | 4610 | 5046 |
| Before and after | 4540 | 4494 |
| Team | 4438 | 5030 |
| Newsletter | 4423 | 5985 |
| Contact | 4566 | 6054 |
| Waiting list | 4438 | 6037 |

Sizes are UTF-8 byte lengths of essentialSource, including scoped CSS and installer. Recalculate them when editing shared markup.

Run node scripts/essentials-states.cjs with the project's Chromium environment. At 390 px it exercises the gallery with the system setting reduced. At 320 px it assembles standalone snippets with the site motion switch. At 1440 px it checks normal motion in that same standalone assembly. A duplicate rating tests isolation. No application traffic should leave the examples during these tests. The wider suite checks each individual snippet, dark and light surfaces, responsive layout and navigation.

Limitations include Chromium emulation, simulated responses, no physical phone, no manual screen reader session and no conversion or field performance study. The CLI and MCP snapshot currently read essentials.js alone. The new snippet changes are available through the gallery.
