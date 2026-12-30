---
name: broloop-ink-studio
description: Direct, write, animate, voice, score, QA-check, and render razor-sharp 60-second vertical (1080x1920 @ 30fps) Ink Stickman comedy-explainer Shorts with expressive acting, real comedic timing, crisp sound design, and zero AI slop.
---

# BroLoop Ink Studio

Build **60-second vertical (`1080×1920`, `30 fps`) Ink Stickman comedy & explainer Shorts** that feel hand-directed—never stiff, templated, or "AI slop."

## Non-Negotiable Principles

1. **Comedy before animation.** A weak joke with smooth graphics still flops. Draft a sharp, specific 60s script using [`references/comedy-writing.md`](references/comedy-writing.md) *before* touching code.
2. **No AI slop.** Ban filler intros (*"In today's world…"*, *"Hey guys!"*, *"Let's dive in"*), generic moralizing (*"And that teaches us…"*), flat monotone reads, unseeded randomness, muddy neon gradients, and overlapping text.
3. **Acting rules every frame.** Follow [`references/visual-craft.md`](references/visual-craft.md): **eyes move first** (4–8 frames ahead of the head and shoulders), **2-frame blinks**, **anticipation → contact pause (6–10 frames) → overshoot/settle**, squash & stretch on impacts, and independent props/hats/glasses.
4. **Silence sells punchlines.** Follow [`references/sound-design.md`](references/sound-design.md): cut the music bed for **0.4–0.7 s** right before the punchline or crash, land foley on the *exact* frame, and master to **-14 to -16 LUFS** with **peak ≤ -1.0 dBTP**.
5. **Never skip the preview gate.** Render **12–16 keyframes** (`--preview --safe-zones`), visually inspect the contact sheet against [`references/qa-checklist.md`](references/qa-checklist.md), fix **every** overlap or weak silhouette, and only then run the full parallel render + `qa_check.py`.

## Standard 60-Second Pipeline

### 1. Define the Episode (`episode.json`)
Copy [`examples/episode-60s-template.json`](examples/episode-60s-template.json) and write **8 crisp beats** (`~1,800 frames` total):
- `0.0–3.0s`: **Cold-Open Hook** — visible conflict on frame 1, zero greeting.
- `3.0–11.0s`: **The Absurd Rule / Promise** — specific numbers, named props.
- `11.0–20.0s`: **Escalation 1** — character tries the honest path; friction appears.
- `20.0–29.0s`: **Escalation 2** — stakes peak; arrogant foil doubles down (Rule of Three).
- `29.0–37.0s`: **Betrayal / Lowest Point** — physical **contact pause** + dust/shake.
- `37.0–46.0s`: **The Clever Turn** — eyes narrow first, cheeky smirk, single decisive flip.
- `46.0–54.5s`: **Karma Payoff** — music cut → boom/reveal → held reaction (hat/glasses pop!).
- `54.5–60.0s`: **Button Tag** — one unforgettable line + crisp end-card + clean loop hook back to frame 0!

### 2. Synthesize Narration, Silence Drops & Foley
```bash
python3 engine/audio_builder.py path/to/episode.json path/to/project/audio
```
Outputs `audio/master.wav` (48 kHz stereo) and `audio/timeline.json` with verified non-overlapping line timings, caption chunks, ducking curves, and punchline silence windows.

### 3. Build the Visual Stage
Copy [`templates/stage.html`](templates/stage.html), import `engine/palette.js`, `engine/rig.js`, and `engine/props-fx.js`, and choreograph each beat deterministically as a pure function of `frame` (`t = frame / 30`). Never use `Math.random()`, `Date.now()`, or timers.

### 4. Preview & Critique Gate (Mandatory)
```bash
node engine/render.mjs --project path/to/project --preview --safe-zones
```
Inspect **every** keyframe against [`references/qa-checklist.md`](references/qa-checklist.md):
- Top `140 px`, bottom `360 px`, and right `130 px` clear of YouTube Shorts UI chrome.
- Zero badges, props, smoke, or dust puffs covering eyes, mouths, or key text.
- Distinct readable silhouettes even at quarter-screen thumbnail size.
- Captions max **2 short lines** centered cleanly around `70–73%` frame height.

### 5. Full Parallel Render & Encode
```bash
node engine/render.mjs --project path/to/project --workers 8 --encode
```
Uses pure 2D Canvas across parallel headless Chromium shards (no slow CPU WebGL) and encodes TV-range `yuv420p` / `bt709` / `+faststart` H.264 + 192k AAC stereo.

### 6. Automated MP4 QA Gate
```bash
python3 engine/qa_check.py path/to/project/renders/final.mp4
```
Verifies codec, resolution, exact FPS & frame count, color range, loudness/peak clipping, black-frame gaps, and generates a contact sheet of frames extracted directly from the encoded MP4. Visually inspect that contact sheet before shipping.

## Directory Map
- `references/comedy-writing.md` — Humor mechanics, banned AI phrases, 60s beat sheet, punchline craft
- `references/visual-craft.md` — Ink Stickman proportions, acting rules, palette discipline, 9:16 safe zones
- `references/sound-design.md` — Music drops, foley timing, voice direction, mobile loudness specs
- `references/qa-checklist.md` — Pre-render & post-encode pass/fail scorecard
- `engine/palette.js` — Base colors, contrast checks, and deterministic PRNG
- `engine/rig.js` — Reusable parametric Ink Stickman rig with acting helpers & hand sockets
- `engine/props-fx.js` — Stamps, toggles, smoke, dust, confetti, spotlights, badges, office/street sets
- `engine/audio_builder.py` — Episode-JSON-driven narration, ducking, silence drop & foley mixer
- `engine/render.mjs` — Multi-worker deterministic renderer & `ffmpeg` encoder
- `engine/qa_check.py` — Automated stream, loudness, silence & frame-sheet verifier
