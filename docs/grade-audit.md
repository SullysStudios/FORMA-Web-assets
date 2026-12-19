# Lissome Grade audit · December 2026

First pass over all 130 templates against [the standard](LISSOME-GRADE.md). Grades come from a visual review of each cover frame plus `scripts/grade-audit.cjs`. Full 0–2 scoring per area happens as each template is reworked.

**74 Keep · 48 Polish · 8 Rebuild**

## Shared problems (fix once, lift many)

1. **Placeholder scene collides with text.** The default landscape puts its sun under the headline in transitions, device mockups and story templates (8, 9, 10, 18, 48, 49, 50, 88, 90, 93 and others). One fix in the shared scene() helper.
2. **Canvas type defaults to Arial.** Every template with text uses Arial unless edited. Moving the default to Inter, the site's own face, lifts typography across around 60 templates.
3. **Logo reveals use a plain Arial F.** The whole collection needs a designed default mark.
4. **Micro-interactions and cursors are too small and still.** They fill under 6% of the frame and do nothing until touched, so they look empty in the grid and in videos.
5. **Section dividers are flat fills.** They need layered depth, gradients and a second motion layer.
6. **Per-pixel backgrounds are slow.** Silk Noise, Plasma Rings and Light Caustics compute every pixel in JavaScript (about 20 ms a frame in the audit). Move them to the WebGL path used by Aurora Drift, Oil Slick and Ripple Glass.

## Progress

- [x] Shared scene: sun moved clear of headlines, soft bloom, stars on the night variant (lifts 8, 9, 10, 18, 48–50, 88–93 and others)
- [x] Default canvas face is Inter instead of Arial; saved presets keep their font
- [x] Star Tunnel no longer blanks at detail 0
- [x] Split Compare sways when idle
- [x] Micro-interactions 45% larger and demo their states until pressed
- [x] Cursor trails larger when idle
- [x] Logo reveals (94–99) rebuilt: designed tile mark and wordmark, staged assembly with overshoot, shaded extrusion, dust dissolve, reveal with light sweep, tile ripples, coin flip with edge depth
- [x] Section dividers (106–111): two translucent back layers, front with soft shadow and lit edge, solid tint at the seam; Paper Tear rebuilt as torn paper with a fibre edge, Pulse Edge rebuilt as an equaliser with travelling pulses, Folded Peak shaded facets
- [x] Silk Noise, Plasma Rings and Light Caustics render through the WebGL shader at 820 × 490 (was 240 × 144 on the CPU); the CPU path remains as a fallback
- [x] Rebuilt Chapter Rail (58: depth cards and progress rail), Ribbon Tabs (65: segmented tabs with sliding indicator and content panel, click and keyboard) and Neon Avenue (69: neon street with signs and wet-road reflections)
- [x] Owner brand names removed from defaults: kits now Ironwell, Kestrel Academy and Atelier Nine; Logo Marquee uses Calder
- [x] Polish batch: Glyph Storm depth, Magnetic CTA scale, Oil Slick softened, Ripple Glass angular refraction, larger Orbit Menu and Globe Links labels, Orbit Type back letters recede, Ripple Touch centred, Floating Label clear of the art, Spotlight Reveal base tone, device screen text below the sun, Growth Line area and value, Dot Ledger wave and percentage
- [ ] Remaining: Elastic Mesh shading, Rolling Fog colour, Compass Dial labels, 3D items in Astra's lane (Ripple Disc colour, Firefly Drift density)

## Automated findings

- Blank at detail 0: Star Tunnel (27), Pixel Wake (86).
- Still between frames without input: Split Compare, Success Check, Spring Toggle, Slide Confirm, Cloud Desk, Travel Journal. Countdown, Compare Table and Rating Summary are slow by design.
- Frame cost is measured on a software canvas at 500 × 305, so treat it as relative. 3D templates are excluded.

## Templates

ms = frame cost in the audit, fill = share of frame covered, motion = change between frames 0.1 s apart.

| ID | Name | Collection | Grade | Note | ms | fill | motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Liquid Knot | 3D objects | **Keep** |  |  | 0.236 | 0.0185 |
| 1 | Helix Stack | 3D objects | **Keep** |  |  | 0.19 | 0.0394 |
| 2 | Tidal Field | 3D objects | **Keep** |  |  | 0.132 | 0.0922 |
| 3 | Ribbon Bloom | 3D objects | **Keep** |  |  | 0.171 | 0.0365 |
| 4 | Orbital Core | 3D objects | **Keep** |  |  | 0.137 | 0.0431 |
| 5 | Liquid Type | Typography | **Keep** |  | 1 | 0.099 | 0.0098 |
| 6 | Glyph Storm | Typography | **Polish** | Flat teal particles; needs depth and light. | 4.1 | 0.074 | 0.0355 |
| 7 | Cascade | Typography | **Keep** |  | 0.4 | 0.11 | 0.0417 |
| 8 | Iris Portal | Transitions | **Polish** | Placeholder sun sits under the headline. | 2.1 | 0.532 | 0.0073 |
| 9 | Concertina | Transitions | **Polish** | Placeholder sun collides with the headline. | 1.8 | 0.532 | 0.0057 |
| 10 | Pixel Dissolve | Transitions | **Polish** | Placeholder sun collides with the headline. | 2 | 0.532 | 0.0042 |
| 11 | Magnetic CTA | Interactions | **Polish** | Button too small in frame; needs presence. | 0.3 | 0.07 | 0.0132 |
| 12 | Elastic Mesh | Interactions | **Polish** | Thin grid lines; add depth shading. | 4.2 | 0.242 | 0.1511 |
| 13 | Spotlight Lens | Interactions | **Polish** | Text crop under the lens reads as broken. | 1 | 0.508 | 0.0104 |
| 14 | Exploded Lens | Products | **Keep** |  | 0.9 | 0.194 | 0.0314 |
| 15 | Tilt Showcase | Products | **Keep** |  | 0.5 | 0.233 | 0.0085 |
| 16 | Split Compare | Products | **Polish** | Static until dragged; needs an idle hint. | 2 | 0.508 | 0 |
| 17 | Depth Journey | Scroll | **Keep** |  | 0.5 | 0.148 | 0.1765 |
| 18 | Tile Assembly | Scroll | **Polish** | Sun overlaps the word. | 19.5 | 0.167 | 0.0304 |
| 19 | Story Stack | Scroll | **Keep** |  | 1.6 | 0.435 | 0.0462 |
| 20 | Aurora Drift | Shaders | **Keep** |  | 33.2 | 1 | 0.038 |
| 21 | Oil Slick | Shaders | **Polish** | Garish contour bands. | 32.8 | 1 | 0.1543 |
| 22 | Ripple Glass | Shaders | **Polish** | Plain concentric rings; needs refraction. | 24.6 | 1 | 0.0547 |
| 23 | Orbit Menu | Navigation | **Polish** | Labels small. | 0.3 | 0.107 | 0.0222 |
| 24 | Depth Deck | Navigation | **Keep** |  | 1.4 | 0.32 | 0.0074 |
| 25 | Globe Links | Navigation | **Polish** | Labels small; globe faint. | 3.8 | 0.081 | 0.0336 |
| 26 | Ridge Flight | Environments | **Keep** |  | 15.9 | 1 | 0.0455 |
| 27 | Star Tunnel | Environments | **Polish** | Blank with detail at 0. | 9.5 | 0.054 | 0.0909 |
| 28 | Light Room | Environments | **Keep** |  | 0.6 | 0.118 | 0.1062 |
| 29 | Mobius Fold | Sculptures | **Keep** |  |  | 0.1 | 0.026 |
| 30 | Nautilus | Sculptures | **Keep** |  |  | 0.101 | 0.0179 |
| 31 | Solar Flare | Sculptures | **Keep** |  |  | 0.171 | 0.0252 |
| 32 | Twin Strand | Sculptures | **Keep** |  |  | 0.094 | 0.0222 |
| 33 | Bellows | Sculptures | **Keep** |  |  | 0.174 | 0.0288 |
| 34 | Lattice Bloom | Sculptures | **Keep** |  |  | 0.082 | 0.0362 |
| 35 | Ripple Disc | Sculptures | **Polish** | Default colour clashes. |  | 0.204 | 0.02 |
| 36 | Gyroscope | Sculptures | **Keep** |  |  | 0.141 | 0.0506 |
| 37 | Spindle | Sculptures | **Keep** |  |  | 0.159 | 0.0204 |
| 38 | Silk Canopy | Sculptures | **Keep** |  |  | 0.195 | 0.0262 |
| 39 | Spiral Galaxy | Particles | **Keep** |  |  | 0.047 | 0.0447 |
| 40 | Ion Shell | Particles | **Keep** |  |  | 0.053 | 0.06 |
| 41 | Gravity Well | Particles | **Keep** |  |  | 0.044 | 0.0382 |
| 42 | Firefly Drift | Particles | **Polish** | Too sparse in frame. |  | 0.031 | 0.0558 |
| 43 | Lorenz Wings | Particles | **Keep** |  |  | 0.051 | 0.0292 |
| 44 | Wave Loom | Particles | **Keep** |  |  | 0.05 | 0.0503 |
| 45 | Orbit Type | Typography | **Polish** | Mirrored back letters read as errors. | 0.4 | 0.026 | 0.0246 |
| 46 | Echo Press | Typography | **Keep** |  | 0.2 | 0.113 | 0.0247 |
| 47 | Split Flap | Typography | **Keep** |  | 0.3 | 0.275 | 0.0039 |
| 48 | Torn Edge | Transitions | **Polish** | Sun collides with the headline. | 1.9 | 0.532 | 0.0046 |
| 49 | Radial Sweep | Transitions | **Polish** | Sun collides with the headline. | 1.9 | 0.532 | 0.0048 |
| 50 | Diamond Grid | Transitions | **Polish** | Sun collides with the headline. | 1.9 | 0.532 | 0.0107 |
| 51 | Torus Tide | 3D objects | **Keep** |  |  | 0.173 | 0.0143 |
| 52 | Lens Array | Interactions | **Keep** |  | 1.1 | 0.112 | 0.0226 |
| 53 | Gravity Tiles | Interactions | **Keep** |  | 1.1 | 0.376 | 0.0327 |
| 54 | Ripple Touch | Interactions | **Polish** | Off-centre and cropped at the right edge. | 0.3 | 0.086 | 0.1271 |
| 55 | Gallery Fan | Products | **Keep** |  | 1.4 | 0.399 | 0.016 |
| 56 | Floating Label | Products | **Polish** | Label covers the art. | 0.7 | 0.341 | 0.0094 |
| 57 | Colour Carousel | Products | **Keep** |  | 0.5 | 0.323 | 0.061 |
| 58 | Chapter Rail | Scroll | **Rebuild** | Sparse: three dots and labels on a line. Needs a real chapter navigator with progress and depth. | 0.4 | 0.016 | 0.004 |
| 59 | Aperture Zoom | Scroll | **Keep** |  | 0.3 | 0.132 | 0.1532 |
| 60 | Layer Ascent | Scroll | **Keep** |  | 0.4 | 0.304 | 0.0195 |
| 61 | Silk Noise | Shaders | **Polish** | Slow per-pixel loop; heavy stripes. | 22.1 | 1 | 0.0721 |
| 62 | Plasma Rings | Shaders | **Keep** |  | 20.6 | 1 | 0.143 |
| 63 | Light Caustics | Shaders | **Keep** |  | 19.5 | 1 | 0.0555 |
| 64 | Index Rail | Navigation | **Polish** | Small, plain pills. | 0.2 | 0.146 | 0.0057 |
| 65 | Ribbon Tabs | Navigation | **Rebuild** | Pills overlap and drift without a clear selected state. | 0.2 | 0.052 | 0.0034 |
| 66 | Compass Dial | Navigation | **Polish** | Small labels. | 0.2 | 0.074 | 0.02 |
| 67 | Solar Horizon | Environments | **Keep** |  | 0.8 | 1 | 0.0092 |
| 68 | Mist Forest | Environments | **Keep** |  | 1.4 | 1 | 0.0073 |
| 69 | Neon Avenue | Environments | **Rebuild** | Near-duplicate of Light Room (28). Needs its own idea, e.g. a street of neon signs in perspective. | 0.6 | 1 | 0.0541 |
| 70 | Mesh Gradient | Hero backgrounds | **Keep** |  | 0.5 | 1 | 0.0222 |
| 71 | Rolling Fog | Hero backgrounds | **Polish** | Muddy colour. | 0.6 | 1 | 0.0072 |
| 72 | Slow Terrain | Hero backgrounds | **Keep** |  | 2 | 1 | 0.0071 |
| 73 | Polar Haze | Hero backgrounds | **Keep** |  | 0.4 | 1 | 0.025 |
| 74 | Light Folds | Hero backgrounds | **Keep** |  | 10.6 | 1 | 0.0346 |
| 75 | Orbital Glow | Hero backgrounds | **Keep** |  | 0.5 | 1 | 0.0085 |
| 76 | Press Bloom | Buttons & micro-interactions | **Keep** |  | 0.2 | 0.164 | 0.0231 |
| 77 | Success Check | Buttons & micro-interactions | **Polish** | Small and still until pressed. | 0.2 | 0.059 | 0.0011 |
| 78 | Spring Toggle | Buttons & micro-interactions | **Polish** | Small and still until pressed. | 0.2 | 0.039 | 0.0015 |
| 79 | Orbit Loader | Buttons & micro-interactions | **Polish** | Small; spinner lacks character. | 0.2 | 0.014 | 0.0022 |
| 80 | Progress Pill | Buttons & micro-interactions | **Polish** | Small. | 0.1 | 0.059 | 0.0024 |
| 81 | Slide Confirm | Buttons & micro-interactions | **Polish** | Small and still until pressed. | 0.1 | 0.059 | 0.0013 |
| 82 | Comet Trail | Cursors | **Polish** | Fills under 2% of the frame idle. | 0.3 | 0.019 | 0.008 |
| 83 | Magnetic Blobs | Cursors | **Keep** |  | 0.2 | 0.215 | 0.0335 |
| 84 | Spotlight Reveal | Cursors | **Polish** | Muddy brown text. | 0.1 | 0.167 | 0.0262 |
| 85 | Ribbon Ink | Cursors | **Polish** | Fills under 2% of the frame idle. | 0.3 | 0.015 | 0.0083 |
| 86 | Pixel Wake | Cursors | **Polish** | Tiny; blank with detail at 0. | 0.3 | 0.007 | 0.0031 |
| 87 | Orbit Halo | Cursors | **Polish** | Tiny. | 0.1 | 0.006 | 0.0089 |
| 88 | Phone Tilt | Device mockups | **Polish** | Placeholder sun covers the screen text. | 0.5 | 0.172 | 0.0076 |
| 89 | Laptop Lift | Device mockups | **Keep** |  | 0.8 | 0.28 | 0.0178 |
| 90 | Twin Screens | Device mockups | **Polish** | Placeholder sun covers the screen text. | 0.7 | 0.29 | 0.0134 |
| 91 | Tablet Float | Device mockups | **Keep** |  | 0.6 | 0.306 | 0.0156 |
| 92 | Desktop Stage | Device mockups | **Keep** |  | 0.7 | 0.396 | 0.0248 |
| 93 | Pocket Stack | Device mockups | **Polish** | Placeholder sun covers the screen text. | 1 | 0.366 | 0.0135 |
| 94 | Logo Assembly | Logo reveals | **Rebuild** | Flat Arial "F". Needs a designed default mark and a staged assembly. | 0.4 | 0.023 | 0.0044 |
| 95 | Logo Extrude | Logo reveals | **Polish** | Flat Arial "F". | 0.3 | 0.058 | 0.0021 |
| 96 | Logo Dissolve | Logo reveals | **Rebuild** | Flat Arial "F" with little visible dissolve. | 2.3 | 0.023 | 0.0077 |
| 97 | Logo Sweep | Logo reveals | **Polish** | Flat Arial "F". | 0.2 | 0.051 | 0.008 |
| 98 | Logo Echo | Logo reveals | **Polish** | Flat Arial "F". | 0.2 | 0.064 | 0.0078 |
| 99 | Logo Spin | Logo reveals | **Rebuild** | Spin reads as a thin sliver for most of the loop. | 0.2 | 0.016 | 0.0071 |
| 100 | Stat Counter | Data & stats | **Keep** |  | 0.2 | 0.041 | 0.0124 |
| 101 | Column Rise | Data & stats | **Keep** |  | 0.2 | 0.159 | 0.0099 |
| 102 | Globe Routes | Data & stats | **Keep** |  | 1.9 | 0.03 | 0.0334 |
| 103 | Growth Line | Data & stats | **Polish** | Sparse line. | 0.2 | 0.015 | 0.0088 |
| 104 | Radial Target | Data & stats | **Keep** |  | 0.2 | 0.054 | 0.0055 |
| 105 | Dot Ledger | Data & stats | **Polish** | Flat dot grid. | 0.6 | 0.114 | 0.0028 |
| 106 | Wave Edge | Section dividers | **Polish** | Flat fill; add layered depth. | 0.3 | 0.501 | 0.0235 |
| 107 | Paper Tear | Section dividers | **Rebuild** | Jagged noise edge looks like an error, not paper. | 0.3 | 0.48 | 0.0095 |
| 108 | Liquid Divide | Section dividers | **Polish** | Flat fill; add layered depth. | 0.3 | 0.501 | 0.0239 |
| 109 | Folded Peak | Section dividers | **Polish** | Flat fill; add layered depth. | 0.3 | 0.537 | 0.013 |
| 110 | Pulse Edge | Section dividers | **Rebuild** | Flat fill with a single spike at the edge. | 0.3 | 0.502 | 0.0068 |
| 111 | Scallop | Section dividers | **Polish** | Flat fill; add layered depth. | 0.3 | 0.392 | 0.0092 |
| 112 | Supper Club | Industry kits | **Keep** |  | 0.2 | 0.625 | 0.003 |
| 113 | Training Studio | Industry kits | **Keep** |  | 0.2 | 0.625 | 0.0054 |
| 114 | Course Finder | Industry kits | **Keep** |  | 0.3 | 0.625 | 0.0026 |
| 115 | Cloud Desk | Industry kits | **Keep** |  | 0.3 | 0.625 | 0.0012 |
| 116 | Design Practice | Industry kits | **Keep** |  | 0.3 | 0.625 | 0.0056 |
| 117 | Travel Journal | Industry kits | **Keep** |  | 0.6 | 0.625 | 0.0012 |
| 118 | Pricing Lift | Page sections | **Keep** |  | 0.5 | 0.517 | 0.0535 |
| 119 | Quote Stack | Page sections | **Keep** |  | 0.5 | 0.381 | 0.0098 |
| 120 | Logo Marquee | Page sections | **Keep** |  | 0.3 | 0.027 | 0.0214 |
| 121 | Bento Glow | Page sections | **Keep** |  | 0.6 | 0.571 | 0.0052 |
| 122 | Launch Countdown | Page sections | **Keep** |  | 0.4 | 0.186 | 0.0018 |
| 123 | Lost in Space | Page sections | **Keep** |  | 0.5 | 0.08 | 0.004 |
| 124 | FAQ Accordion | Content blocks | **Keep** |  | 0.4 | 0.421 | 0.0031 |
| 125 | Newsletter Signup | Content blocks | **Keep** |  | 0.3 | 0.226 | 0.0077 |
| 126 | Compare Table | Content blocks | **Keep** |  | 0.4 | 0.088 | 0.0002 |
| 127 | Team Grid | Content blocks | **Keep** |  | 0.5 | 0.357 | 0.0066 |
| 128 | Roadmap Line | Content blocks | **Keep** |  | 0.4 | 0.036 | 0.0061 |
| 129 | Rating Summary | Content blocks | **Keep** |  | 0.5 | 0.11 | 0.0006 |
