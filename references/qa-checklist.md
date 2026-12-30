# Mandatory QA Checklist (Pass / Revise)

Run BOTH gates before publishing any Short. Never skip a gate because "it's probably fine."

## Gate 1 — Preview Keyframes (`--preview --safe-zones`)
Check 12–16 keyframes covering every beat, transition, contact pose, and ending:

- [ ] **Frame 0 hook:** Conflict/premise is visually obvious *muted* within 1 second.
- [ ] **Zero text collisions:** No head, hand, smoke puff, or dust circle blocks ANY letter of ANY badge, board, stamp, or caption.
- [ ] **Shorts UI safe zones:** Faces, key props, and badges stay out of the top `140 px`, bottom `360 px`, and lower-right `130 px` button rail.
- [ ] **Eye-line & acting:** Eyes move first on turn beats; blinks are crisp 2-frame lines; contact poses hold 6–10 frames.
- [ ] **Silhouette test:** Squint (or view at 25% scale). Can you instantly tell who is talking, who is confident, and who just lost?
- [ ] **Caption readability:** Max 2 lines, thick dark stroke, high contrast over *every* background color, zero clipping at left/right edges.
- [ ] **No AI slop:** Script passes every banned-phrase check in `references/comedy-writing.md`.
- [ ] **No floating props:** Coins, phones, notes, cups, and switches align directly with hand sockets or desk surfaces.

## Gate 2 — Encoded Final MP4 (`python3 engine/qa_check.py`)
- [ ] **Codec & container:** `h264`, `yuv420p`, `color_range=tv`, `bt709`, `+faststart`
- [ ] **Dimensions & frame rate:** exact `1080×1920`, exact `30/1 fps`, expected frame count (`duration × 30`)
- [ ] **Audio stream:** `aac`, `48000 Hz`, stereo (`2 channels`)
- [ ] **Loudness & clipping:** `mean_volume` between `-22 dB` and `-14 dB`; `max_volume <= -0.8 dB` (no clipping!)
- [ ] **Zero unintended black frames** or frozen accidental gaps
- [ ] **Muted watch-through:** Story reads clearly without audio
- [ ] **Audio-on watch-through:** Foley lands tightly on contact frames; silence drop precedes punchline; ending fades cleanly with no abrupt cut
- [ ] **Thumbnails:** Both `9:16` Shorts cover (`1080×1920`) and optional `16:9` thumbnail (`1280×720`) verified visually
- [ ] **Credits:** All external fonts/images/music properly licensed and credited in description
