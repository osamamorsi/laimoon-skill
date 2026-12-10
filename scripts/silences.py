"""Find silences with FFmpeg and keep the speech (jump-cut list) → speech.json; optionally render the cut file.

usage: python silences.py <media> <out speech.json> [--noise -35] [--min-silence 0.35] [--pad 0.12] [--render <out file>]
speech.json: {"source": ..., "duration": 61.2, "keep": [[0.00, 3.41], [3.92, 8.10], ...], "cut_duration": 52.7}
Map a time from the source to the cut timeline with to_cut() (captions.py does it for you).
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type", "-of", "json", str(path)], capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    kinds = {s["codec_type"] for s in j.get("streams", [])}
    return float(j["format"]["duration"]), "video" in kinds, "audio" in kinds


def detect(path, noise, min_sil):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", f"silencedetect=noise={noise}dB:d={min_sil}", "-f", "null", "-"], capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    return list(zip(starts, ends + [None] * (len(starts) - len(ends))))


def keep_ranges(dur, silences, pad):
    keep, cur = [], 0.0
    for s0, s1 in silences:
        s1 = dur if s1 is None else s1
        a, b = cur, min(dur, s0 + pad)
        if b - a > 0.05:
            keep.append([round(a, 3), round(b, 3)])
        cur = max(cur, s1 - pad)
    if dur - cur > 0.05:
        keep.append([round(cur, 3), round(dur, 3)])
    # merge overlaps created by padding
    merged = []
    for a, b in keep:
        if merged and a <= merged[-1][1] + 0.02:
            merged[-1][1] = max(merged[-1][1], b)
        else:
            merged.append([a, b])
    return merged


def to_cut(t, keep):
    """source time → time on the cut timeline (None if t falls inside a removed silence)"""
    acc = 0.0
    for a, b in keep:
        if t < a:
            return None
        if t <= b:
            return acc + (t - a)
        acc += b - a
    return None


def render(src, keep, out, has_v, has_a):
    parts, labels = [], []
    for i, (a, b) in enumerate(keep):
        if has_v:
            parts.append(f"[0:v]trim=start={a}:end={b},setpts=PTS-STARTPTS[v{i}]")
        if has_a:
            parts.append(f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS[a{i}]")
        labels.append((f"[v{i}]" if has_v else "") + (f"[a{i}]" if has_a else ""))
    parts.append("".join(labels) + f"concat=n={len(keep)}:v={1 if has_v else 0}:a={1 if has_a else 0}" + ("[v]" if has_v else "") + ("[a]" if has_a else ""))
    graph = Path(out).with_suffix(".filter.txt")
    graph.write_text(";\n".join(parts), encoding="utf-8")
    tail = []
    if has_v:
        tail += ["-map", "[v]", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "30"]
    if has_a:
        tail += ["-map", "[a]"] + (["-c:a", "aac", "-b:a", "256k"] if has_v else ["-c:a", "pcm_s16le", "-ar", "48000"])
    # FFmpeg 7+ reads an option value from a file with "-/option"; older versions use -filter_complex_script
    for opt in ("-/filter_complex", "-filter_complex_script"):
        r = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src), opt, str(graph)] + tail + [str(out)], capture_output=True, text=True)
        if r.returncode == 0:
            break
    graph.unlink(missing_ok=True)
    if r.returncode != 0:
        sys.exit(r.stderr[-2000:])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--noise", type=float, default=-35, help="silence threshold in dB (raise to -30 for noisy rooms)")
    ap.add_argument("--min-silence", type=float, default=0.35, help="shortest pause that gets cut (s)")
    ap.add_argument("--pad", type=float, default=0.12, help="breath kept on each side of speech (s)")
    ap.add_argument("--render", help="also write the jump-cut media file here (.wav for audio, .mp4 for video)")
    a = ap.parse_args()

    dur, has_v, has_a = probe(a.src)
    if not has_a:
        sys.exit("no audio stream — nothing to detect")
    sil = detect(a.src, a.noise, a.min_silence)
    keep = keep_ranges(dur, sil, a.pad)
    cut = round(sum(b - x for x, b in keep), 3)
    Path(a.out).write_text(json.dumps({"source": str(a.src), "duration": round(dur, 3), "keep": keep, "cut_duration": cut}, indent=1), encoding="utf-8")
    print(f"{len(sil)} silences, keep {len(keep)} ranges: {dur:.1f}s → {cut:.1f}s ({dur - cut:.1f}s removed) → {a.out}")
    if a.render:
        render(a.src, keep, a.render, has_v and not a.render.lower().endswith((".wav", ".mp3", ".m4a")), has_a)
        print(f"rendered → {a.render}")


if __name__ == "__main__":
    sys.exit(main())
