# 3D review · 13 December 2026

Provisional review of the 1000 × 610 software renders and source. The eight scores follow LISSOME-GRADE.md in order. Type gets 2 for a text-free object with no overlapping labels. Performance gets 1 pending representative GPU timings. Accessibility gets 1 pending device testing. Motion gets 1 because continuous deformations have no universal loop period. The frame checks below supplement the scores. They do not establish GPU performance.

| ID | Template | Composition | Motion | Depth | Type | Editability | Performance | Accessibility | Originality | Total | Grade | Observation |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | Liquid Knot | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Clear knot silhouette |
| 1 | Helix Stack | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Strong rib spacing |
| 2 | Tidal Field | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Wide wave needs a portrait crop check |
| 3 | Ribbon Bloom | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Petals overlap along the centre |
| 4 | Orbital Core | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Thin orbital edges |
| 29 | Mobius Fold | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Smooth continuous band |
| 30 | Nautilus | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Deep spiral highlights |
| 31 | Solar Flare | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Spectral default needs a quieter finish |
| 32 | Twin Strand | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Thin strands lose contrast when small |
| 33 | Bellows | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Translucent layers overlap |
| 34 | Lattice Bloom | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Open centre and rim |
| 35 | Ripple Disc | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Disc follows tint, inspect edge-on poses |
| 36 | Gyroscope | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Clear ring separation |
| 37 | Spindle | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Soft lobes read distinctly |
| 38 | Silk Canopy | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Foil ridges catch light |
| 39 | Spiral Galaxy | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Fine particles need higher contrast |
| 40 | Ion Shell | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Point field loses detail when small |
| 41 | Gravity Well | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Depth cue from swirl |
| 42 | Firefly Drift | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Denser field, inspect at phone scale |
| 43 | Lorenz Wings | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Wing edges remain faint |
| 44 | Wave Loom | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 2 | 11 | Polish | Wave is shallow in the frame |
| 51 | Torus Tide | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Strong central orbit |
| 130 | Product Pedestal | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 1 | 12 | Polish | Step edges separate, but the central sphere is generic |
| 131 | Studio Bottle | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 1 | 12 | Polish | Neck ring frames the cap, but the profile lacks a distinct shoulder |
| 132 | Airflow Sneaker | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 1 | 10 | Polish | Laces visible but collar needs shaping |
| 133 | Glass Phone | 1 | 1 | 1 | 2 | 2 | 1 | 1 | 1 | 10 | Polish | Dark front panel needs brighter reflections |
| 134 | Folded Continuum | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 2 | 13 | Keep | Pleats separate in profile |
| 135 | Prism Crystal | 2 | 1 | 2 | 2 | 2 | 1 | 1 | 1 | 12 | Polish | Facet contrast separates three peaks, but the cluster silhouette is conventional |

## Chrome software fallback checks

For each default, a clock-controlled renderer sought to 0, 1.25 and 3 seconds at 1000 × 610, 960 × 540, 480 × 600 and 390 × 693 CSS pixels. All 336 frames had visible pixels. Coverage counts pixels with alpha above 20 out of 255 at the fallback renderer's own resolution. Margins are rounded to the nearest percent of the corresponding axis. The lowest margins occurred on two background fields, Tidal Field and Firefly Drift. Keep their important content away from the edges.

Time is the median of seven synchronous seek calls after one warm-up at 1000 × 610. This measures software draw time, excluding display presentation and pixel readback. No WebGL timing, physical phone test or sustained frame rate claim.

| ID | Median ms | Smallest margin | Minimum visible pixels |
|---|---|---|---|
| 0 | 9.0 | 9% | 67918 |
| 1 | 9.9 | 11% | 53564 |
| 2 | 2.7 | 0% | 27124 |
| 3 | 10.5 | 8% | 45168 |
| 4 | 8.1 | 15% | 36166 |
| 29 | 3.6 | 17% | 23528 |
| 30 | 3.8 | 15% | 28502 |
| 31 | 7.7 | 6% | 51150 |
| 32 | 5.1 | 10% | 26574 |
| 33 | 9.4 | 9% | 48142 |
| 34 | 4.8 | 17% | 22023 |
| 35 | 5.0 | 10% | 69599 |
| 36 | 7.9 | 13% | 40302 |
| 37 | 7.6 | 11% | 46231 |
| 38 | 4.2 | 16% | 52457 |
| 39 | 1.3 | 16% | 12447 |
| 40 | 1.1 | 12% | 13841 |
| 41 | 1.5 | 12% | 11370 |
| 42 | 3.0 | 2% | 17744 |
| 43 | 1.1 | 10% | 13416 |
| 44 | 1.2 | 7% | 13185 |
| 51 | 6.4 | 14% | 48006 |
| 130 | 7.7 | 6% | 47240 |
| 131 | 3.6 | 13% | 29477 |
| 132 | 8.0 | 14% | 33617 |
| 133 | 8.4 | 14% | 36282 |
| 134 | 2.0 | 18% | 25019 |
| 135 | 4.2 | 14% | 34446 |
