# Visual Craft & Acting Bible — Ink Stickman 9:16

What separates a charming hand-directed cartoon from cheap AI stickmen is **discipline in proportions, staging, ink weight, lighting, and UI-safe framing.**

## 1. Exact Character Proportions
Keep ratios consistent across every scene so recurring characters stay instantly recognizable:
- **Torso width:** `0.77 × head diameter`
- **Torso height:** `1.02–1.12 × head diameter` (larger for older/boss characters)
- **Leg length:** `1.10 × head diameter`
- **Boss / authority scale:** `~1.18–1.24 ×` hero's head diameter
- **Limb stroke:** `~5.2–6.2%` of head diameter with round line caps/joins
- **Ink contour:** Uniform warm near-black **`#1B1517`**, never sterile `#000000` pure black

## 2. Acting Principles (What Makes Them Feel Alive)
- **Eyes first, body second.** Whenever a character notices something, shift `eyeX`/`eyeY` **4–8 frames before** `headTurn`, `headTilt`, or `bodyLean`.
- **Anticipation → Action → Contact Pause → Overshoot.**
  - Before a slam or jump, wind up slightly in the opposite direction (`4–6 frames`).
  - **Pause at contact** for **`6–10 frames`** with dust puffs and a quick camera shake (`18–24 px` decaying over `10 frames`).
  - Land bouncy things (hats, stamps, badges) with `easeOutBack` overshoot.
- **2-frame blinks.** Full closed horizontal ink curve for exactly `2 frames` at `30 fps` (`67 ms`) every `2.5–4.0 s`—never slow mushy fades.
- **Independent secondary motion.** Hats, glasses, badges, ties, and sweat drops animate separately from the head so reactions sell twice as hard (`hatLift`, `hatTilt`, `glassesDrop`).
- **Mouth shapes.** Cycle `talkOpen` cleanly on vowel energy when speaking; swap abruptly on expression beats (`neutral`, `smug`, `worried`, `tired`, `grin`, `shock`).
- **Squash & stretch.** Subtle volume-preserving `scaleX/scaleY` (`1.12 / 0.89` on impact, `0.90 / 1.11` on jump).

## 3. Texture, Lighting & Color Hierarchy
- **Warm face `#F7F5F0` + shadow crescent `#DECFC2` + rosy blush `#EA9B8E`.**
- **Surface craft:** Subtle ink hatching ticks on shadow sides (`alpha 0.14–0.24`), stubble/freckles, wood plank seams, paving grout lines, and a low-opacity (`~0.08–0.12`) static paper-grain tile.
- **One warm vs. one cool light source.** Pair warm amber/gold highlights (`#FFD447`, `#F8C582`) against deep indigo/teal shadows (`#13223B`, `#135155`). Never use muddy rainbow neon gradients.
- **Silhouette separation.** Every hero wears a high-contrast signature color (e.g., mustard `#FFB017` + denim `#136DAE`) while foils wear contrasting colors (brick red `#E03825`, navy `#253147`).

## 4. YouTube Shorts 9:16 Safe Zones (`1080×1920`)
Real phone screens overlay UI buttons on top of your Short! Keep **ALL critical faces, badges, props, and captions** inside the safe box:
- **Top margin:** keep clear above `y = 140 px` (progress bar & system status).
- **Bottom margin:** keep clear below `y = 1560 px` (channel handle, title, audio ticker).
- **Right margin:** keep clear right of `x = 950 px` between `y = 920–1600 px` (Like, Dislike, Comment, Share, Remix icons!).
- **Captions anchor:** centered horizontally around `y = 1350–1390 px` (`70.3–72.4%` height), max **2 lines**, max **`~26 chars/line`**, **Montserrat ExtraBold `54–68 px`**, crisp **`#1B1517` outer stroke** + soft drop shadow.

## 5. Layer Order (Zero Accidental Overlaps)
Always paint back-to-front in this exact order:
1. Sky / wall / room architecture + lighting pools
2. Whiteboards, calendars, server racks, desk props
3. Background smoke / dust puffs (strictly behind foreground text!)
4. Character shadows → characters → world-tracked hand props
5. Foreground badges, stamps, error popups (always readable ON TOP!)
6. Subtle vignette + static paper grain
7. Top progress bar + captions (highest z-layer!)
