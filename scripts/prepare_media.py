"""Copy the media you use into studio/public, normalised for Remotion.

usage: python prepare_media.py "<workspace>" [--clips f1 f2 ...] [--effects e1 ...] [--audio a1 ...] [--fps 30] [--all]
- video → studio/public/media/<name>.mp4  (H.264, constant frame rate, yuv420p, faststart, AAC)
- images → copied as is; audio → 48 kHz wav
- effects → studio/public/media/fx/ (videos keep alpha if they have it: ProRes 4444 / WebM VP9 are kept as is)
Paths can be absolute or relative to the workspace ("Raw Footage/clip.mp4"). --all takes everything in Raw Footage.
Prints a JSON map {original: "media/<name>"} to paste into plan.json.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

VID = {".mp4", ".mov", ".m4v", ".mkv", ".avi", ".webm", ".mts"}
IMG = {".png", ".jpg", ".jpeg", ".webp"}
AUD = {".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg"}


def slug(p: Path):
    s = re.sub(r"[^\w\-]+", "_", p.stem, flags=re.UNICODE).strip("_").lower()
    return s or "file"


ALPHA = {"yuva420p", "yuva422p", "yuva444p", "yuva444p10le", "yuva444p12le", "rgba", "bgra", "argb", "abgr", "gbrap", "gbrap10le", "gbrap12le", "rgba64le"}


def has_alpha(p: Path):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=pix_fmt", "-of", "json", str(p)], capture_output=True, text=True)
    try:
        return json.loads(r.stdout)["streams"][0].get("pix_fmt", "") in ALPHA
    except Exception:
        return False


def video(src: Path, dst: Path, fps: int):
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src), "-vf", f"fps={fps},scale='min(2160,iw)':-2:flags=lanczos",
                    "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", str(dst)], check=True)


def audio(src: Path, dst: Path):
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src), "-vn", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", str(dst)], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("workspace")
    ap.add_argument("--clips", nargs="*", default=[])
    ap.add_argument("--effects", nargs="*", default=[])
    ap.add_argument("--audio", nargs="*", default=[])
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--all", action="store_true")
    a = ap.parse_args()

    ws = Path(a.workspace).resolve()
    pub = ws / "studio" / "public"
    (pub / "media" / "fx").mkdir(parents=True, exist_ok=True)
    clips = [Path(c) for c in a.clips]
    if a.all:
        clips += [p for p in sorted((ws / "Raw Footage").iterdir()) if p.suffix.lower() in VID | IMG | AUD]
    out = {}

    def resolve(p: Path):
        return p if p.is_absolute() else ws / p

    for c in clips:
        src = resolve(c)
        ext = src.suffix.lower()
        name = slug(src)
        if ext in VID:
            dst = pub / "media" / f"{name}.mp4"
            video(src, dst, a.fps)
        elif ext in IMG:
            dst = pub / "media" / f"{name}{ext}"
            shutil.copy2(src, dst)
        elif ext in AUD:
            dst = pub / "media" / f"{name}.wav"
            audio(src, dst)
        else:
            print(f"skip (unknown type): {src.name}")
            continue
        out[str(c)] = dst.relative_to(pub).as_posix()
        print(f"{src.name} → {out[str(c)]}")
    for c in a.audio:
        src = resolve(Path(c))
        dst = pub / "media" / f"{slug(src)}.wav"
        audio(src, dst)
        out[c] = dst.relative_to(pub).as_posix()
        print(f"{src.name} → {out[c]}")
    for e in a.effects:
        src = resolve(Path(e))
        ext = src.suffix.lower()
        if ext in VID and not has_alpha(src):
            dst = pub / "media" / "fx" / f"{slug(src)}.mp4"
            video(src, dst, a.fps)
        else:
            dst = pub / "media" / "fx" / f"{slug(src)}{ext}"
            shutil.copy2(src, dst)
        out[e] = dst.relative_to(pub).as_posix()
        print(f"{src.name} → {out[e]}")
    print(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    sys.exit(main())
