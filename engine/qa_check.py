#!/usr/bin/env python3
"""Automated QA Gate for rendered BroLoop Ink Studio MP4 files.

Usage:
    python3 engine/qa_check.py path/to/final.mp4 [--sheet path/to/sheet.jpg]
"""
import json
import os
import re
import subprocess
import sys
import tempfile
from PIL import Image, ImageDraw


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 engine/qa_check.py video.mp4 [--sheet out.jpg]")
        sys.exit(1)

    mp4 = sys.argv[1]
    sheet_out = sys.argv[sys.argv.index("--sheet") + 1] if "--sheet" in sys.argv else os.path.splitext(mp4)[0] + "_qa_sheet.jpg"

    probe = run([
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", mp4,
    ])
    if probe.returncode != 0:
        print("FAIL: ffprobe failed:", probe.stderr)
        sys.exit(1)

    info = json.loads(probe.stdout)
    vstream = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    astream = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])

    checks = []
    def check(label, ok, detail):
        checks.append((label, ok, detail))
        print(f"  [{'PASS' if ok else 'FAIL'}] {label}: {detail}")

    print(f"=== QA Check: {mp4} ===")
    check("Video codec", vstream and vstream["codec_name"] == "h264", vstream.get("codec_name") if vstream else "missing")
    check("Resolution", vstream and vstream["width"] == 1080 and vstream["height"] == 1920, f"{vstream['width']}x{vstream['height']}" if vstream else "missing")
    check("Pixel format", vstream and vstream.get("pix_fmt") == "yuv420p", vstream.get("pix_fmt") if vstream else "missing")
    check("Color range", vstream and vstream.get("color_range") == "tv", vstream.get("color_range") if vstream else "missing")
    check("Frame rate", vstream and vstream.get("r_frame_rate") == "30/1", vstream.get("r_frame_rate") if vstream else "missing")
    check("Audio codec", astream and astream["codec_name"] == "aac", astream.get("codec_name") if astream else "missing")
    check("Audio rate", astream and int(astream.get("sample_rate", 0)) == 48000, astream.get("sample_rate") if astream else "missing")
    check("Audio channels", astream and int(astream.get("channels", 0)) == 2, astream.get("channels") if astream else "missing")
    check("Duration", 10.0 <= dur <= 65.0, f"{dur:.2f}s")

    # Loudness & clipping check
    vol = run(["ffmpeg", "-i", mp4, "-af", "volumedetect", "-f", "null", "/dev/null"])
    mean_m = re.search(r"mean_volume:\s*([-\d.]+)\s*dB", vol.stderr)
    max_m = re.search(r"max_volume:\s*([-\d.]+)\s*dB", vol.stderr)
    if mean_m and max_m:
        mean_db, max_db = float(mean_m.group(1)), float(max_m.group(1))
        check("Mean loudness", -23.0 <= mean_db <= -13.0, f"{mean_db:.1f} dB")
        check("No clipping", max_db <= -0.5, f"peak {max_db:.1f} dB")

    # Black-frame check
    blk = run(["ffmpeg", "-i", mp4, "-vf", "blackdetect=d=0.4:pix_th=0.10", "-an", "-f", "null", "/dev/null"])
    blacks = re.findall(r"black_start:([\d.]+)", blk.stderr)
    check("No accidental black gaps", len(blacks) == 0, f"{len(blacks)} found")

    # Extract 12 evenly-spaced frames into contact sheet for human/agent inspection
    with tempfile.TemporaryDirectory() as tmp:
        cols, rows, tw, th = 6, 2, 270, 480
        sheet = Image.new("RGB", (cols * tw, rows * (th + 26)), (18, 16, 20))
        draw = ImageDraw.Draw(sheet)
        for i in range(12):
            t = (i + 0.4) * (dur / 12.0)
            fp = os.path.join(tmp, f"f_{i:02d}.jpg")
            run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.3f}", "-i", mp4, "-frames:v", "1", fp])
            if os.path.exists(fp):
                im = Image.open(fp).resize((tw, th), Image.Resampling.LANCZOS)
                x, y = (i % cols) * tw, (i // cols) * (th + 26)
                sheet.paste(im, (x, y))
                draw.text((x + 8, y + th + 5), f"t={t:.1f}s", fill=(255, 255, 255))
        sheet.save(sheet_out, quality=92)
    print(f"  Contact sheet saved: {sheet_out}")

    failed = [c for c in checks if not c[1]]
    if failed:
        print(f"QA RESULT: FAIL ({len(failed)} issues)")
        sys.exit(1)
    print("QA RESULT: PASS (all automated checks green!)")


if __name__ == "__main__":
    main()
