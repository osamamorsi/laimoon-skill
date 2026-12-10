"""Word-level transcript with Whisper → words.json

usage: python transcribe.py <audio or video> <out words.json> [--lang ar] [--model large-v3-turbo] [--prompt "Claude, Remotion"]
Output: {"language": "ar", "duration": 42.1, "words": [{"w": "صوّر", "t0": 0.31, "t1": 0.66, "p": 0.93}, ...]}
Uses faster-whisper (preferred); falls back to openai-whisper if that is what is installed.
"""
import argparse
import json
import sys
from pathlib import Path

DEFAULT_PROMPT = "Claude, Claude Code, Remotion, HyperFrames, FFmpeg, Whisper, Three.js, Skill"


def with_faster(path, lang, model, prompt):
    from faster_whisper import WhisperModel

    try:
        import ctranslate2

        cuda = ctranslate2.get_cuda_device_count() > 0
    except Exception:
        cuda = False
    m = WhisperModel(model, device="cuda" if cuda else "cpu", compute_type="float16" if cuda else "int8")
    segs, info = m.transcribe(
        str(path), language=lang, word_timestamps=True, vad_filter=True, initial_prompt=prompt, beam_size=5,
        condition_on_previous_text=False,
    )
    words = []
    for s in segs:
        for w in s.words or []:
            words.append({"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3), "p": round(w.probability, 3)})
    return info.language, info.duration, words


def with_openai(path, lang, model, prompt):
    import whisper

    m = whisper.load_model("turbo" if "turbo" in model else model)
    r = m.transcribe(str(path), language=lang, word_timestamps=True, initial_prompt=prompt)
    words = []
    for s in r["segments"]:
        for w in s.get("words", []):
            words.append({"w": w["word"].strip(), "t0": round(w["start"], 3), "t1": round(w["end"], 3), "p": round(w.get("probability", 1), 3)})
    dur = r["segments"][-1]["end"] if r["segments"] else 0
    return r.get("language", lang), dur, words


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--lang", default="ar")
    ap.add_argument("--model", default="large-v3-turbo", help="large-v3-turbo (fast, default) · large-v3 (best) · medium · small")
    ap.add_argument("--prompt", default=DEFAULT_PROMPT, help="names/terms Whisper should spell correctly")
    a = ap.parse_args()

    try:
        lang, dur, words = with_faster(a.src, a.lang, a.model, a.prompt)
    except ImportError:
        lang, dur, words = with_openai(a.src, a.lang, a.model, a.prompt)
    words = [w for w in words if w["w"]]
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps({"language": lang, "duration": round(dur, 3), "words": words}, ensure_ascii=False, indent=1), encoding="utf-8")
    low = [w for w in words if w["p"] < 0.5]
    print(f"{len(words)} words, {dur:.1f}s, language {lang} → {a.out}")
    if low:
        print("check these (low confidence):", ", ".join(f"{w['w']}@{w['t0']}" for w in low[:30]))
    print(" ".join(w["w"] for w in words))


if __name__ == "__main__":
    sys.exit(main())
