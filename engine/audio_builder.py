#!/usr/bin/env python3
"""Data-driven BroLoop Ink Studio audio engine.

Usage:
    python3 engine/audio_builder.py episode.json path/to/audio_out
"""
import asyncio
import json
import os
import subprocess
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
import edge_tts

SR = 48000


def bp(sig, lo, hi, order=3):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), sig)


def lp(sig, cut, order=3):
    return sosfilt(butter(order, cut, btype="low", fs=SR, output="sos"), sig)


def hp(sig, cut, order=2):
    return sosfilt(butter(order, cut, btype="high", fs=SR, output="sos"), sig)


def noise(dur, rng):
    return rng.standard_normal(int(SR * dur)).astype(np.float32)


def add_st(mix, t_sec, mono, gain=1.0, pan=0.0):
    i0 = int(t_sec * SR)
    if i0 < 0 or i0 >= len(mix):
        return
    i1 = min(len(mix), i0 + len(mono))
    if i1 <= i0:
        return
    seg = mono[: i1 - i0] * gain
    mix[i0:i1, 0] += seg * np.cos((pan + 1.0) * np.pi / 4.0)
    mix[i0:i1, 1] += seg * np.sin((pan + 1.0) * np.pi / 4.0)


def make_sfx(kind, rng):
    if kind == "pop":
        t = np.linspace(0, 0.16, int(SR * 0.16), endpoint=False)
        f = np.minimum(260 * np.exp(t * 9.5), 1180)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26) * 0.55).astype(np.float32)
    if kind == "stamp":
        t = np.linspace(0, 0.30, int(SR * 0.30), endpoint=False)
        thud = np.sin(2 * np.pi * (120 * np.exp(-t * 16) + 52) * t) * np.exp(-t * 20)
        snap = bp(noise(0.30, rng), 800, 4800) * np.exp(-t * 58) * 0.9
        return (thud * 0.9 + snap * 0.6).astype(np.float32)
    if kind == "key":
        t = np.linspace(0, 0.045, int(SR * 0.045), endpoint=False)
        return (np.sin(2 * np.pi * 1500 * t) * np.exp(-t * 140) * 0.35 + bp(noise(0.045, rng), 2500, 7600) * np.exp(-t * 180) * 0.55).astype(np.float32)
    if kind == "coin":
        t = np.linspace(0, 0.42, int(SR * 0.42), endpoint=False)
        return ((np.sin(2 * np.pi * 1975 * t) * 0.45 + np.sin(2 * np.pi * 2637 * t) * 0.35) * np.exp(-t * 9.0)).astype(np.float32)
    if kind == "click":
        t = np.linspace(0, 0.08, int(SR * 0.08), endpoint=False)
        return (np.sin(2 * np.pi * 980 * t) * np.exp(-t * 90) * 0.6 + np.sin(2 * np.pi * 420 * t) * np.exp(-t * 55) * 0.4).astype(np.float32)
    if kind == "powerdown":
        t = np.linspace(0, 0.55, int(SR * 0.55), endpoint=False)
        f = 620 * np.exp(-t * 4.2) + 85
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.8) * 0.48).astype(np.float32)
    if kind == "boom":
        t = np.linspace(0, 0.72, int(SR * 0.72), endpoint=False)
        sub = np.sin(2 * np.pi * (110 * np.exp(-t * 6.5) + 38) * t) * np.exp(-t * 4.5)
        crunch = lp(noise(0.72, rng), 920) * np.exp(-t * 5.2) * 0.85
        return (sub * 0.85 + crunch * 0.65).astype(np.float32)
    if kind == "boing":
        t = np.linspace(0, 0.68, int(SR * 0.68), endpoint=False)
        f = 230 + 460 * np.exp(-t * 5.4) + 90 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 3.6)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.008, 1.0) * np.exp(-t * 4.5) * 0.48).astype(np.float32)
    if kind == "alarm":
        t = np.linspace(0, 0.19, int(SR * 0.19), endpoint=False)
        env = np.minimum(t / 0.008, 1.0) * np.minimum((0.19 - t) / 0.02, 1.0)
        return ((np.sin(2 * np.pi * 880 * t) + 0.35 * np.sin(2 * np.pi * 1320 * t)) * env * 0.25).astype(np.float32)
    if kind == "buzzer":
        t = np.linspace(0, 0.32, int(SR * 0.32), endpoint=False)
        return (np.sign(np.sin(2 * np.pi * 165 * t)) * np.exp(-t * 5.0) * 0.16).astype(np.float32)
    if kind == "chime":
        t = np.linspace(0, 1.1, int(SR * 1.1), endpoint=False)
        sig = np.zeros_like(t)
        for st, f, a in [(0.0, 523.25, 0.32), (0.08, 659.25, 0.35), (0.16, 783.99, 0.38), (0.24, 1046.5, 0.30)]:
            m = t >= st
            lt = t[m] - st
            sig[m] += np.sin(2 * np.pi * f * lt) * np.exp(-lt * 4.2) * a
        return sig.astype(np.float32)
    if kind == "sad_horn":
        t = np.linspace(0, 0.9, int(SR * 0.9), endpoint=False)
        f = np.where(t < 0.28, 220.0, np.where(t < 0.56, 207.65, 196.0 - (t - 0.56) * 45.0))
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) * 0.34).astype(np.float32)
    if kind == "whoosh":
        n = int(SR * 0.48)
        t = np.linspace(0, 0.48, n, endpoint=False)
        return (bp(noise(0.48, rng), 200, 1600, order=2) * (np.sin(np.pi * t / 0.48) ** 1.5) * 0.55).astype(np.float32)
    if kind == "footstep":
        t = np.linspace(0, 0.08, int(SR * 0.08), endpoint=False)
        return (np.sin(2 * np.pi * 125 * t * np.exp(-t * 18)) * np.exp(-t * 48) * 0.55).astype(np.float32)
    raise ValueError(f"Unknown SFX kind: {kind}")


async def synth_lines(lines, out_dir, voice, fallback, rate):
    for item in lines:
        mp3 = os.path.join(out_dir, f"{item['id']}.mp3")
        wav = os.path.join(out_dir, f"{item['id']}.wav")
        if not (os.path.exists(mp3) and os.path.getsize(mp3) > 3000):
            last_err = None
            for attempt in range(6):
                try:
                    v = voice if attempt < 3 else fallback
                    await edge_tts.Communicate(item["text"], v, rate=rate).save(mp3)
                    if os.path.exists(mp3) and os.path.getsize(mp3) > 3000:
                        break
                except Exception as e:
                    last_err = e
                    await asyncio.sleep(0.8 * (attempt + 1))
            else:
                raise last_err
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", mp3,
                "-af", "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,areverse",
                "-ar", str(SR), "-ac", "1", wav,
            ],
            check=True,
        )
        _, data = wavfile.read(wav)
        item["duration"] = round(len(data) / SR, 3)
        item["end"] = round(item["start"] + item["duration"], 3)
        print(f"  {item['id']:8s} {item['start']:5.2f}s -> {item['end']:5.2f}s ({item['duration']:.2f}s)")
        await asyncio.sleep(0.25)


def build_music(total_dur, bpm, silence_windows, rng):
    n = int(SR * total_dur)
    bed = np.zeros((n, 2), dtype=np.float32)
    beat = 60.0 / bpm
    bass = [110.0, 130.81, 146.83, 164.81, 146.83, 130.81, 98.0, 123.47]
    for b in range(int(total_dur / beat)):
        tb = b * beat
        if any(a <= tb <= c for a, c in silence_windows):
            continue
        t = np.linspace(0, 0.30, int(SR * 0.30), endpoint=False)
        env = np.minimum(t / 0.008, 1.0) * np.exp(-t * 8.0)
        pl = (np.sin(2 * np.pi * bass[b % len(bass)] * t) + 0.30 * np.sin(4 * np.pi * bass[b % len(bass)] * t)) * env
        add_st(bed, tb, pl.astype(np.float32), gain=0.068, pan=-0.12)
        if b % 2 == 1 and tb < total_dur - 1.2:
            sh = bp(noise(0.05, rng), 4000, 9200) * np.exp(-np.linspace(0, 0.05, int(SR * 0.05)) * 65)
            add_st(bed, tb + beat * 0.5, sh, gain=0.015, pan=0.30)
    t_all = np.linspace(0, total_dur, n, endpoint=False)
    bed *= (np.minimum(t_all / 0.2, 1.0) * np.minimum((total_dur - t_all) / 0.6, 1.0))[:, None]
    return bed


def main():
    if len(sys.argv) < 3:
        print("Usage: python3 engine/audio_builder.py episode.json out_audio_dir")
        sys.exit(1)
    ep_path, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    with open(ep_path) as f:
        ep = json.load(f)

    voice_name = ep.get("voice", "en-US-AndrewNeural")
    fallback = ep.get("fallback_voice", "en-US-GuyNeural")
    rate = ep.get("rate", "+5%")
    lines = ep["lines"]
    asyncio.run(synth_lines(lines, out_dir, voice_name, fallback, rate))

    # Strict overlap guard
    for i in range(len(lines) - 1):
        gap = lines[i + 1]["start"] - lines[i]["end"]
        tag = "[OK]" if gap >= 0.25 else "[WARN: TIGHT/OVERLAP]"
        print(f"  gap {lines[i]['id']} -> {lines[i+1]['id']}: {gap:.2f}s {tag}")

    total_dur = max(float(ep.get("duration", 60.0)), round(lines[-1]["end"] + 0.8, 1))
    n = int(SR * total_dur)
    rng = np.random.default_rng(int(ep.get("seed", 2026)))
    voice = np.zeros((n, 2), dtype=np.float32)
    speech_env = np.zeros(n, dtype=np.float32)
    captions = []

    for it in lines:
        _, data = wavfile.read(os.path.join(out_dir, f"{it['id']}.wav"))
        mono = data.astype(np.float32) / (32768.0 if data.dtype == np.int16 else 1.0)
        mono = hp(mono, 90)
        mono = mono / max(1e-6, float(np.max(np.abs(mono)))) * 0.90
        add_st(voice, it["start"], mono, gain=1.0, pan=0.0)
        i0 = int(it["start"] * SR)
        speech_env[i0 : min(n, i0 + len(mono))] = 1.0
        for f0, f1, label in it.get("chunks", []):
            captions.append({
                "start": round(it["start"] + f0 * it["duration"], 3),
                "end": round(it["start"] + f1 * it["duration"] + (0.18 if f1 == 1.0 else 0.0), 3),
                "text": label,
            })

    duck = np.clip(lp(speech_env, 4.0, order=2), 0.0, 1.0)
    music = build_music(total_dur, float(ep.get("bpm", 118)), ep.get("silence_windows", []), rng)
    music *= (1.0 - 0.50 * duck)[:, None]

    sfx = np.zeros((n, 2), dtype=np.float32)
    for cue in ep.get("sfx", []):
        add_st(sfx, float(cue["t"]), make_sfx(cue["kind"], rng), gain=float(cue.get("gain", 0.55)), pan=float(cue.get("pan", 0.0)))

    master = voice * 0.92 + music + sfx * 0.80
    master = np.tanh(master * 1.12) / np.tanh(1.12)
    peak = float(np.max(np.abs(master)))
    if peak > 0.94:
        master *= 0.94 / peak

    wavfile.write(os.path.join(out_dir, "master.wav"), SR, (master * 32767.0).astype(np.int16))
    with open(os.path.join(out_dir, "timeline.json"), "w") as f:
        json.dump({
            "title": ep.get("title", "BroLoop Episode"),
            "duration": total_dur,
            "fps": int(ep.get("fps", 30)),
            "frames": int(round(total_dur * int(ep.get("fps", 30)))),
            "voice": voice_name,
            "lines": [{k: v for k, v in it.items() if k != "chunks"} for it in lines],
            "captions": captions,
            "sfx": ep.get("sfx", []),
            "silence_windows": ep.get("silence_windows", []),
        }, f, indent=2)
    print(f"DONE: master.wav + timeline.json ({total_dur:.1f}s, {int(round(total_dur*30))} frames, peak={peak:.3f})")


if __name__ == "__main__":
    main()
