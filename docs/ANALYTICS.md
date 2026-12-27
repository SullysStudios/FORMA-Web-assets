# Analytics (S2-A4)

Cookieless, privacy-first usage events. **Off by default.** Nothing is sent until the owner sets a provider in `CONFIG` (or registers `use()`) at the top of `dist/analytics.js`. No provider has been chosen or signed up for.

## What the code guarantees
- `LissomeAnalytics.track(name, props)` is the only way out. Unknown event names are dropped. Each prop must be declared for that event and carry a value from a fixed list (or an integer template id 0 to 9999). Free text, scene data, file names and form fields cannot be sent.
- No cookies, no `localStorage` or `sessionStorage`. Screen, language, referrer, user agent, canvas and fonts are never read. `scripts/check-analytics.mjs` fails if the source mentions them.
- The URL sent is origin plus path. Query strings and hashes (mix links, shared settings) are stripped.
- Do Not Track (`navigator.doNotTrack`, `msDoNotTrack`) and Global Privacy Control (`navigator.globalPrivacyControl`) are checked on every call, so a change mid-session takes effect at once.
- Requests use `fetch` with `credentials: 'omit'`, `referrerPolicy: 'no-referrer'` and `keepalive`. `sendBeacon` is avoided because it carries ambient credentials.
- The endpoint must be `https` with no embedded credentials (plain `http` only for localhost). Localhost, `.local` and `file:` pages never send unless `allowLocal` is set.
- `fetch` uses `redirect:'error'`, so a redirecting endpoint cannot forward events to another host.
- Markup hooks (`data-fx-event`) can only fire `pricing_view`, `checkout_start` and `waitlist_join`; user HTML rendered into a page cannot forge template views or exports.
- Hard cap of 100 events per page load; `template_view` is sent once per template per load.

## Events
| Event | Props | Fired from |
| --- | --- | --- |
| `template_view` | `template` (id), `surface` | Library `loadPreset` |
| `composer_open` | `source`: direct or home-demo | Composer start |
| `export` | `format`, `action`: download or copy, `surface` | Library export dialog, PNG, GIF and video, motion tokens; Composer export; Builder HTML and JSON; homepage snippet |
| `cli_copy` | `command`: add, init, list, mcp, licence or other | Manual copy of an `node bin/lissome.mjs ...` or `lissome ...` command anywhere on the site (only the sub-command is classified) |
| `pricing_view` | `plan` | Call `LissomeAnalytics.track('pricing_view',{plan:'pro'})` from the pricing page (S2-A3) |
| `checkout_start` | `plan` | `<a data-fx-event="checkout_start" data-fx-plan="pro">` |
| `waitlist_join` | `plan` | `<button data-fx-event="waitlist_join" data-fx-plan="pro">` |

The standalone pricing page emits a Pro pricing view. Its waitlist button records interest on the current device while the mailing list is pending. When checkout is configured, the checkout link uses the same markup hook. Analytics remains off by default.

## Configuring a provider (owner action)
Edit `CONFIG`, or call `LissomeAnalytics.configure({...})` from a tiny inline script.
```js
{provider:'plausible', domain:'example.com', endpoint:'https://plausible.io/api/event'}   // or your self-hosted URL
{provider:'umami', website:'<website id>', endpoint:'https://<your umami>/api/send'}
{provider:'endpoint', endpoint:'https://collect.example/lissome'}                          // your own receiver: {name,url,props}
```
Any other tool: `LissomeAnalytics.use(e => ...)` receives the same sanitised `{name,url,props}`.
Then update `dist/privacy.html` ("Counting is off today") to name the provider, and confirm the provider's CORS settings accept the site origin.

## Provider options
| Option | Fit | Notes |
| --- | --- | --- |
| Plausible Cloud or self-hosted CE | Best fit for events with props | `POST /api/event` takes `name`, `url`, `domain`, `props` (max 30). Cookieless; counts uniques from a salted hash of IP and user agent on its server. Custom events need a goal, and recent versions also require each prop key (`format`, `surface`, ...) to be allow-listed in site settings. We send no `pageview`, so it shows custom events only, not visitor or page totals. Paid cloud tier. |
| Umami (cloud or self-hosted) | Good, free to self-host | `POST /api/send` with `type:'event'` and a `website` id. Cookieless. Its docs list `language`, `screen` and `referrer` as fields; we send none of them, so verify against your instance on first use. It derives browser, OS, device and country from the User-Agent and IP on the server, and receives `hostname` (the page host only). |
| Own receiver (`endpoint`) | Most control, most work | A small Worker that counts and discards. No third party, nothing to disclose beyond yourself. |

Server-side, every provider necessarily sees the request's IP and user agent. Plausible and Umami derive coarse location, browser, OS and device from them and keep a rotating hash or aggregates, not the raw IP, but the IP is still personal data in transit under GDPR. Name the provider and its retention on `dist/privacy.html` before enabling. This is engineering guidance, not legal advice: PECR and the ePrivacy rules are about storing or reading information on the device, which this design avoids, but get the owner's own review before enabling.

## Tests
`scripts/check-analytics.mjs` (in `npm test`) covers the adapter, hooks and page wiring. `scripts/analytics-browser.cjs` drives Chromium (default silence, DNT, GPC, cookie and storage checks, real Library, Composer and Builder events) and runs in the browser workflow.
