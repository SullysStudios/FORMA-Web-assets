# Lissome Grade

The quality bar every template must pass before it ships. A template that misses an item is graded **Polish** (fixable in place) or **Rebuild** (the idea or construction needs replacing). IDs never change: a rebuild keeps its ID, name and saved settings.

## 1. Composition
- One clear focal point. The eye knows where to land within one second.
- Content sits in a balanced frame at 1000 × 610 and still reads when cropped to 16:9, 4:5 and 9:16.
- Nothing important within 4% of an edge. Nothing clipped unless clipping is the effect.
- Negative space is deliberate, not leftover.

## 2. Motion
- No raw linear or plain sine loops for primary motion. Use eased curves, overshoot, anticipation or spring where the idea allows.
- One primary motion and at most two secondary motions at any moment.
- Loops are seamless: no visible jump at the loop point.
- Speed feels intentional at 1×. Nothing reads as jittery or sluggish.
- Pointer response is damped and immediate (under 100 ms to visibly react).
- Scroll templates make sense at every scroll position, including 0 and 1.

## 3. Depth and light
- At least two depth cues: shadow, highlight, parallax, occlusion, atmospheric fade or blur.
- Flat 2D templates still carry a light direction: soft shadow, inner highlight or glow consistent with it.
- Colour comes from one tint plus neutrals. No unrelated hues unless the template is about colour.

## 4. Type
- Text is set, not just placed: tracking adjusted at large sizes, line length under 60 characters, no orphans in multi-line text.
- Minimum 14 px equivalent at 1000 px wide for any readable text. Labels in caps use positive tracking.
- Text survives edits: long and short words, 1 to 7 items, non-English characters.

## 5. Editability
- Every visible word that a client would change is editable through Edit content.
- Defaults look finished. Changing tint, material or detail never breaks the layout.
- The detail slider changes something meaningful and visible across its full range.

## 6. Performance
- 2D canvas templates draw a frame in under 8 ms on a mid-range laptop; 3D under 12 ms.
- No per-frame allocation of large buffers, gradients built once where possible.
- Stops drawing when off screen or paused.

## 7. Accessibility
- Reduced motion starts paused with a complete, attractive still frame.
- Interactive templates work with keyboard: Tab to focus, arrows to move, Enter to activate, visible focus ring.
- The canvas has a meaningful aria-label. Text contrast at least 4.5:1 against its local background.

## 8. Originality
- The template is not a recolour of another template in the catalogue.
- It would not embarrass us next to the best work on Awwwards or Codrops.

## Scoring
Each area scores 0–2 (0 fails, 1 acceptable, 2 excellent). Maximum 16.

| Grade | Score | Action |
| --- | --- | --- |
| Keep | 13–16, no zeros | Ship as is |
| Polish | 9–12, or one zero | Fix in place |
| Rebuild | 8 or below, or two zeros | Replace the construction, keep the ID |

Automated checks (scripts/grade-audit.cjs) cover blank frames, loop seams, motion amount, frame cost and edge clipping. Composition, depth, type and originality need a human look.
