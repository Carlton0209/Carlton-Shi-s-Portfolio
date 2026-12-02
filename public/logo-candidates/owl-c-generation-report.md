# Owl C Candidates — Generation Report

## Provider and mode

- Provider/tool: built-in ImageGen tool (underlying model identifier was not exposed by the runtime)
- Use case: `logo-brand`
- Constraint delivery: `main-prompt constraints`
- Execution: one independent initial call per candidate, followed by one permitted targeted correction per candidate
- Final files: `owl-c1.png`, `owl-c2.png`
- Final native outputs: 1254 × 1254 PNG, 24-bit RGB, opaque backgrounds (`owl-c1.png`, `owl-c2.png`)
- Preserved initial outputs: 1254 × 1254 PNG, 32-bit ARGB, transparent backgrounds (`iterations/owl-c1-first.png`, `iterations/owl-c2-first.png`)
- C1 color mapping: background `#101018`; dominant owl silhouette `#F4A261`; facial/secondary owl region `#FFF1D6`
- C2 color mapping: background `#FFF3E6`; dominant owl silhouette/eyes `#17213A`; facial panel/mouth `#E76F51`

## C1 initial prompt

```text
Use case: logo-brand
Asset type: website favicon candidate
Primary request: Create one complete full-bleed 1:1 square IP mascot logo artwork for direction C1, “Night Director Owl”, communicating acute observation and restrained story tension.
Backdrop: cover the entire canvas with one visible, fully opaque solid #101018. Keep #101018 clearly visible in all four square corners and every open area surrounding the mascot; the background must be absolutely flat and uniform.
Subject: one highly simplified upright owl mascot, reduced to one compact symmetric rounded continuous head-and-upper-body silhouette. Its defining feature is one broad, low, rounded brow mass spanning both eyes like a calm film director watching a scene. Show both eyes fully, large and evenly weighted beneath the brow, plus one tiny blunt rounded mouth/beak centered below them. The face contains exactly two eyes and one mouth. No pointed ears, no horn tufts, no sharp beak.
Geometry: use 6–10 broad basic shapes total. Use thick, weighty, rounded forms and broad negative spaces. Organize the owl into exactly two base colors: warm amber #F4A261 for the dominant outer silhouette and creamy #FFF1D6 for one continuous binocular-like facial region around both eyes; reuse only these two owl colors for the eye and mouth marks. Keep all ends visibly blunt and rounded.
Composition: the single owl emerges from the lower-left corner, cropped intentionally only at the lower/left body edge, upright and unrotated, filling 75–85% of the square. Preserve the complete paired eye feature. Keep enough #101018 visible around the silhouette and in all four square corners.
Style/medium: ultra-clean Flat-first vector-friendly logo mark, minimal graphic masses, strong black-silhouette readability at 32 × 32. Add only 8–12% extremely subtle internal tonal modeling inside the owl, barely neo-skeuomorphic; keep the first read flat. The background remains perfectly solid.
Color behavior: use exactly three semantic colors in the entire artwork: #101018 background, #F4A261 owl, and #FFF1D6 owl. Closely related barely visible tonal variants are allowed only for the subtle internal modeling within the owl.
Finish: one owl only over the full-canvas backdrop, clean geometric surfaces, normal square outer corners.
Constraints: Use no text or watermark. Add no borders, frames, cards, or App-icon masks. Include one mascot only, with no extra subjects, props, film equipment, hats, clothing, or scenery. Use no pointed ears, horn tufts, sharp beak, eyebrows as separate marks, highlights, nostrils, texture, feather details, decorative marks, thin lines, narrow gaps, fragile contours, or sharp tips. Add no photorealistic material, dramatic bevel, glossy hotspot, deep occlusion, extrusion, strong three-dimensional rendering, or external cast shadow. Keep the background flat with no gradient, texture, vignette, halo, spotlight, or lighting variation.
```

## C1 targeted correction prompt

```text
Use case: logo-brand
Asset type: website favicon candidate
Primary request: Correct only the most recent C1 “Night Director Owl” logo. Preserve the same single owl identity, lower-left emergence, compact symmetric broad rounded director-brow geometry, two complete eyes, tiny blunt mouth, and exact palette #101018, #F4A261, #FFF1D6.
Targeted correction: remove every external glow, aura, cast shadow, ambient edge shading, halo, and backdrop lighting variation. Make the #101018 background a perfectly uniform opaque solid field from edge to edge, including all four square corners. Flatten the owl substantially: retain only 8–12% barely perceptible internal tonal modeling within the owl color masses. Remove glossy eye highlights and any dimensional bulb-like rendering. Make the result read first and decisively as an ultra-clean flat vector-friendly mark at 32 × 32.
Geometry and composition invariants: one upright owl only, broad low rounded brow mass spanning both eyes, no pointed ears or horn tufts, one tiny blunt rounded mouth/beak, 6–10 broad shapes, continuous rounded silhouette, thick forms, both eyes visible, filling 75–85%, emerging from the lower-left.
Color invariants: exactly three semantic colors total: solid #101018 background, #F4A261 dominant owl silhouette, #FFF1D6 continuous facial region; reuse these only for facial marks.
Constraints: Use no text or watermark. Add no borders, frames, cards, or App-icon masks. Add no extra subjects, props, scenery, pointed ears, sharp beak, separate eyebrows, highlights, nostrils, texture, feather details, decorative marks, thin lines, fragile gaps, or sharp tips. Add no photorealistic material, bevel, glossy hotspot, deep occlusion, extrusion, strong three-dimensional rendering, or external shadow. Keep the background flat with no gradient, texture, vignette, halo, spotlight, glow, or lighting variation.
```

## C2 initial prompt

```text
Use case: logo-brand
Asset type: website favicon candidate
Primary request: Create one complete full-bleed 1:1 square IP mascot logo artwork for direction C2, “Night Director Owl”, communicating precise observation and quiet cinematic tension. This must be an independent design, not a recolored version of another owl.
Backdrop: cover the entire canvas with one visible, fully opaque solid #FFF3E6. Keep #FFF3E6 clearly visible in all four square corners and every open area surrounding the mascot; the background must be absolutely flat and uniform.
Subject: one highly simplified upright owl mascot, reduced to one compact symmetric rounded continuous head-and-upper-body silhouette. Give it an independent face geometry: a smooth navy domed head with a single broad flattened rounded visor-brow integrated across the upper face, and beneath it a continuous coral double-oval face panel whose top edge tucks under the visor. Show both eyes fully as two tall rounded navy oval marks inside the coral panel, plus one tiny blunt coral mouth/beak centered below them. The face contains exactly two eyes and one mouth. No pointed ears, no horn tufts, no sharp beak.
Geometry: use 6–10 broad basic shapes total. Use thick, weighty, rounded forms and broad negative spaces. Organize the owl into exactly two base colors: deep navy #17213A for the dominant outer silhouette, visor-brow, and eye marks; coral #E76F51 for one continuous facial panel and the blunt tiny mouth. No separate pupils or highlights. Keep all ends visibly blunt and rounded.
Composition: the single owl emerges from the lower-right corner, cropped intentionally only at the lower/right body edge, upright and unrotated, filling 75–85% of the square. Preserve both complete eyes and the visor-brow. Keep enough #FFF3E6 visible around the silhouette and in all four square corners.
Style/medium: ultra-clean Flat-first vector-friendly logo mark, minimal graphic masses, strong black-silhouette readability at 32 × 32. Add only 8–12% extremely subtle internal tonal modeling inside the owl, barely neo-skeuomorphic; keep the first read flat. The background remains perfectly solid.
Color behavior: use exactly three semantic colors in the entire artwork: #FFF3E6 background, #17213A owl, and #E76F51 owl. Closely related barely visible tonal variants are allowed only for the subtle internal modeling within the owl.
Finish: one owl only over the full-canvas backdrop, clean geometric surfaces, normal square outer corners.
Constraints: Use no text or watermark. Add no borders, frames, cards, or App-icon masks. Include one mascot only, with no extra subjects, props, film equipment, hats, clothing, or scenery. Use no pointed ears, horn tufts, sharp beak, separate eyebrows, highlights, pupils, nostrils, texture, feather details, decorative marks, thin lines, narrow gaps, fragile contours, or sharp tips. Add no photorealistic material, dramatic bevel, glossy hotspot, deep occlusion, extrusion, strong three-dimensional rendering, or external cast shadow. Keep the background flat with no gradient, texture, vignette, halo, spotlight, or lighting variation.
```

## C2 targeted correction prompt

```text
Use case: logo-brand
Asset type: website favicon candidate
Primary request: Correct only the most recent C2 “Night Director Owl” logo. Preserve its independent single-owl identity, lower-right emergence, smooth domed silhouette, broad flattened rounded visor-brow, coral double-oval face panel, two tall complete navy oval eyes, tiny blunt coral mouth, and exact owl colors #17213A and #E76F51.
Targeted correction: replace the entire black or transparent-looking backdrop with a fully opaque, edge-to-edge, perfectly uniform solid #FFF3E6 field. The background must visibly read as warm cream #FFF3E6 in every open area and all four square corners, never black, navy, transparent, or gradient. Flatten the owl substantially: retain only 8–12% barely perceptible internal tonal modeling within the owl; remove layered dome bands, strong highlights, deep shading, shiny or dimensional rendering.
Geometry and composition invariants: one upright owl only, 6–10 broad basic shapes, one continuous rounded navy silhouette, wide blunt integrated visor-brow, no pointed ears, no horn tufts, two eyes and one blunt tiny mouth only, thick forms, both eyes fully visible, filling 75–85%, emerging from the lower-right. Preserve the coral face panel as one broad continuous region.
Color invariants: exactly three semantic colors total: solid #FFF3E6 background, #17213A dominant owl silhouette/visor/eyes, and #E76F51 facial panel/mouth.
Constraints: Use no text or watermark. Add no borders, frames, cards, App-icon masks, extra subjects, props, scenery, pointed ears, sharp beak, separate eyebrows, highlights, pupils, nostrils, texture, feather details, decorative marks, thin lines, narrow fragile gaps, or sharp tips. Add no photorealistic material, bevel, glossy hotspot, deep occlusion, extrusion, strong three-dimensional rendering, external shadow, glow, or halo. Keep the background flat with no gradient, texture, vignette, halo, spotlight, or lighting variation.
```

## Evaluation

### C1

- Strong points: unmistakably owl-like at full size and 32 × 32; broad rounded brow mass creates the intended vigilant/directorial expression; both eyes and blunt mouth are cleanly legible; no text, extra subject, sharp ear, or sharp beak.
- Deviations: the lower-left corner is occupied by the cropped owl instead of showing background; background samples are approximately `#0D0D15–#0E0D16` rather than exact `#101018` and retain a subtle vignette; dark eye marks reuse the backdrop family instead of staying strictly within the two owl base colors; the cream belly introduces a second separate cream region.
- Verdict: strong concept and favicon-readable, but not strict production compliance without deterministic cleanup after selection.

### C2

- Strong points: independent geometry from C1; wide cinema-visor brow and tall eye apertures are clearly legible at 32 × 32; two-color owl system is coherent; clean, rounded, compact silhouette.
- Deviations: the lower-right corner is occupied by the cropped owl; warm background samples are near but not exactly `#FFF3E6` and show slight tonal variation; navy body retains more internal modeling than the requested nearly-flat 8–12%; silhouette can read somewhat like a helmeted watcher before it reads as an owl.
- Verdict: distinct, favicon-readable concept, but not strict production compliance without deterministic cleanup after selection.


