# Sound Design & Voice Direction Guide

Viewers will forgive simple drawings. They will **never** forgive bad audio.

## 1. Voiceover Rules
- **Pacing beats speed.** Leave **0.35–0.90 s** of air between story beats so jokes land and captions breathe.
- **No overlapping narration.** Enforce automatic overlap checks in `engine/audio_builder.py` (`gap >= 0.25 s`).
- **Level up past basic TTS when ready:**
  - *Free/Fast Baseline:* `edge-tts` (`en-US-AndrewNeural` or `en-US-GuyNeural`, `rate="+4%" to "+7%"`).
  - *Pro Creator Upgrade:* **ElevenLabs / Cartesia** expressive voices (with sarcasm/whisper/deadpan tags) OR **your own microphone voice** recorded in a quiet room (instant authenticity—kills the "AI channel" feel overnight!).
- **Voice EQ chain:** gentle `85–95 Hz` high-pass filter, peak normalize each line cleanly before mixing, keep voice sitting **`~6–9 dB`** above the music bed.

## 2. Music & The Golden Silence Beat
- Keep the music bed **light, bouncy, and sparse** (pizzicato bass, muted marimba, brushed shaker)—never thick cinematic brass that fights speech clarity.
- **Ducking:** automatically drop music by **45–55%** whenever narration is active.
- **Punchline silence drop:** mute the music completely for **`0.4–0.9 s`** right before the biggest reveal, stamp, or crash (`silence_windows` in `episode.json`). The sudden stop makes the foley hit like a freight train.

## 3. Foley Library (Timed to Exact Frame!)
Every visible physical event gets a matching crisp sound on the **exact frame** (`frame / 30` seconds):
- Walk steps → subtle pitched heel taps
- Sign flip / toggle switch → mechanical click + short pitch sweep
- Money / stipend gag → metallic coin ting (or sad descending pluck!)
- Architecture / diagram pop → soft wood pop
- Rejection / bad idea → dry buzzer or scratch
- Stamp slam (`FIRED`, `DENIED`) → low sub thud + crisp paper snap
- Explosion / crash → sub drop + filtered noise crunch + alarm beeps
- Hat / glasses launch → spring pitch-bent boing!
- Walk-off victory → bright major chord chime

## 4. Mastering Targets (Mobile Shorts)
- **Sample rate:** `48,000 Hz`, stereo, `192 kbps` AAC
- **Mean volume / Integrated loudness:** `-19 dB to -15 dB` RMS (`~-14 to -16 LUFS`)
- **True peak ceiling:** **`-1.0 dB` to `-2.5 dB`** (never `0.0 dB` clipping!)
- Soft `tanh` limiter on master bus so sudden booms/boings stay punchy without distorting phone speakers.
