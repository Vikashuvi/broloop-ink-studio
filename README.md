# BroLoop Ink Studio

A zero-slop, reusable **Antigravity / AI Agent skill + 60-second 2D animation engine** for directing, voicing, scoring, QA-checking, and rendering vertical **`1080×1920` @ 30 fps Ink Stickman** comedy-explainer Shorts.

Built to render **fast** (pure 2D Canvas across parallel Chromium workers—no slow CPU WebGL bottleneck!) while enforcing real animation craft: **eyes-first acting, 2-frame blinks, contact pauses, silence beats before punchlines, strict Shorts UI safe zones, and automated MP4 QA.**

## Install as a Skill
Copy this repo into your agent's skills directory:
```bash
git clone https://github.com/<your-username>/broloop-ink-studio.git .agents/skills/broloop-ink-studio
```

## Quickstart (Make a 60s Episode)
Requirements: `node >= 20`, `python >= 3.10`, `ffmpeg`, `ffprobe`, `playwright-core` (with Chromium), `numpy`, `scipy`, `edge-tts`, `pillow`.

```bash
# 1. Create a new episode folder from the template
mkdir -p my-episode/{audio,renders,out}
cp examples/episode-60s-template.json my-episode/episode.json
cp templates/stage.html my-episode/index.html

# 2. Build narration, ducked comedy music bed, silence drops & foley
python3 engine/audio_builder.py my-episode/episode.json my-episode/audio

# 3. Preview 12 keyframes with YouTube Shorts UI safe-zone guides (MANDATORY!)
node engine/render.mjs --project my-episode --preview --safe-zones

# 4. Render all frames in parallel & encode universal bt709 yuv420p MP4
node engine/render.mjs --project my-episode --workers 8 --encode

# 5. Run automated MP4 QA gate (codecs, loudness, clipping, black frames + sheet)
python3 engine/qa_check.py my-episode/renders/final.mp4
```

## What's Inside
- [`SKILL.md`](SKILL.md) — Agent workflow, hard quality gates, and exact 60s pipeline
- [`references/comedy-writing.md`](references/comedy-writing.md) — Rule of Three, hyper-specificity, banned AI-slop clichés, 60s beat sheet
- [`references/visual-craft.md`](references/visual-craft.md) — Proportions, eyes-first acting, hatching, color hierarchy, Shorts UI safe zones
- [`references/sound-design.md`](references/sound-design.md) — Silence drops, frame-synced foley, voice direction, mobile LUFS targets
- [`references/qa-checklist.md`](references/qa-checklist.md) — Pre-render & post-encode pass/fail scorecard
- `engine/` — `palette.js`, `rig.js`, `props-fx.js`, `audio_builder.py`, `render.mjs`, `qa_check.py`

## License
MIT
