"""Pick one sound file per cue from the user's SoundFX folder — every file used at most once.

usage: python sfx_pick.py "<SoundFX folder>" <cues.json> <out sfx.json> [--public studio/public] [--earshot] [--max-len 3]

cues.json: [{"id": "wipe_1", "at": 3.08, "kind": "whoosh", "q": "airy whoosh transition", "volume": 0.4, "max": 1.0}, ...]
- kind: whoosh swipe impact bass riser downlifter pop click typing glitch paper ink chime error sparkle cash camera scratch ambience
- q: what it should sound like (used by earshot, and as extra name keywords)
Writes sfx.json ([{at, src: "sfx/<file>", volume, max?, id}]) and copies the picks into <public>/sfx/.
With --earshot (pip package `earshot`), files are ranked by how they actually sound against q, inside the kind.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path

EXT = {".wav", ".mp3", ".ogg", ".aif", ".aiff", ".flac", ".m4a"}
KINDS = {
    "whoosh": ["whoosh", "woosh", "swoosh", "swish", "whip", "pass", "fly", "by", "transition", "air", "wind"],
    "swipe": ["swipe", "slide", "swish", "flick", "swoosh"],
    "impact": ["impact", "hit", "punch", "slam", "thud", "smash", "knock", "stomp", "cinematic"],
    "bass": ["bass", "sub", "boom", "drop", "low", "808", "thump"],
    "riser": ["riser", "rise", "uplifter", "uplift", "build", "buildup", "swell", "reverse", "tension"],
    "downlifter": ["downlifter", "down", "fall", "falling", "drop", "descend"],
    "pop": ["pop", "bubble", "blip", "bloop", "boop", "plop"],
    "click": ["click", "tick", "tap", "button", "ui", "interface", "select", "toggle", "switch", "mouse"],
    "typing": ["typing", "type", "keyboard", "key", "keys", "typewriter"],
    "glitch": ["glitch", "digital", "data", "static", "corrupt", "distort", "bitcrush", "error"],
    "paper": ["paper", "page", "flip", "book", "card", "sheet", "rustle", "tear"],
    "ink": ["ink", "liquid", "water", "drip", "splash", "slime", "drop", "pour", "squelch"],
    "chime": ["chime", "ding", "bell", "notify", "notification", "success", "confirm", "positive", "complete", "correct"],
    "error": ["error", "wrong", "buzz", "fail", "deny", "negative", "alert", "warning"],
    "sparkle": ["sparkle", "magic", "shimmer", "twinkle", "glitter", "fairy", "glint", "shine"],
    "cash": ["coin", "coins", "cash", "money", "register", "kaching"],
    "camera": ["shutter", "camera", "photo", "snap", "projector"],
    "scratch": ["scratch", "scribble", "pen", "marker", "strike", "slash", "knife"],
    "ambience": ["ambience", "ambient", "room", "tone", "atmo", "background"],
}
TYPICAL = {"click": 0.3, "pop": 0.4, "typing": 0.8, "swipe": 0.5, "whoosh": 0.9, "impact": 1.2, "bass": 1.5, "riser": 2.5,
           "downlifter": 1.5, "glitch": 0.6, "paper": 0.7, "ink": 0.9, "chime": 1.0, "error": 0.5, "sparkle": 1.0,
           "cash": 1.0, "camera": 0.4, "scratch": 0.5, "ambience": 6.0}
LONG_OK = {"riser", "downlifter", "ambience", "bass"}


def tokens(name):
    return [t for t in re.split(r"[^a-z0-9]+", name.lower()) if t]


def duration(p: Path):
    if p.suffix.lower() == ".wav":
        try:
            with wave.open(str(p)) as w:
                return w.getnframes() / w.getframerate()
        except Exception:
            pass
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
        return float(r.stdout.strip())
    except Exception:
        return 0.0


# words that make a file wrong for a kind even when another word matches («rpg_drop_leather» is not a bass drop)
AVOID = {
    "bass": ["leather", "cloth", "item", "rpg", "coin", "water", "pickup", "footstep"],
    "ink": ["coin", "item", "rpg"],
    "sparkle": ["error", "fail"],
    "chime": ["error", "fail", "wrong"],
    "whoosh": ["impact", "hit"],
}


def name_score(cue, toks):
    kind = cue.get("kind", "")
    kw = KINDS.get(kind, [])
    qw = [w for w in tokens(cue.get("q", "")) if len(w) > 2]
    s = sum(2.0 for k in kw if k in toks) + sum(0.5 for w in qw if w in toks)
    if s <= 0:
        return s
    # a file named after another kind («bass_drop») belongs to that kind
    s -= sum(2.5 for k2 in KINDS if k2 != kind and k2 in toks and k2 not in kw)
    s -= sum(3.0 for w in AVOID.get(kind, []) if w in toks)
    return s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("folder")
    ap.add_argument("cues")
    ap.add_argument("out")
    ap.add_argument("--public", help="studio/public (default: <out>/../../public)")
    ap.add_argument("--earshot", action="store_true", help="rank by sound with the earshot package")
    ap.add_argument("--max-len", type=float, default=3.0, help="skip files longer than this unless the cue has max or a long kind")
    a = ap.parse_args()

    files = sorted(p for p in Path(a.folder).rglob("*") if p.suffix.lower() in EXT)
    if not files:
        sys.exit(f"no sound files in {a.folder}")
    cues = json.loads(Path(a.cues).read_text(encoding="utf-8"))
    durs = {p: duration(p) for p in files}
    toks = {p: tokens(p.stem) for p in files}
    pub = Path(a.public) if a.public else Path(a.out).resolve().parent.parent / "public"
    (pub / "sfx").mkdir(parents=True, exist_ok=True)

    rank = None
    if a.earshot:
        try:
            from earshot import api

            cache = {}

            def rank(q):
                if q not in cache:
                    res = api.rank([str(p) for p in files], q, top=len(files))["results"]
                    cache[q] = {Path(r["path"]).resolve(): r for r in res}
                return cache[q]
        except ImportError:
            print("earshot not installed — matching by file names only")

    def ok_len(c, p):
        return durs[p] <= a.max_len or c.get("max") or c.get("kind") in LONG_OK

    def candidates(c):
        sc = [(name_score(c, toks[p]), p) for p in files if ok_len(c, p)]
        hits = [x for x in sc if x[0] > 0]
        return hits

    for c in cues:
        c["_n"] = len(candidates(c))
    order = sorted(cues, key=lambda c: (c["_n"] == 0, c["_n"], -float(c.get("volume", 0.3))))
    used, picks, report = set(), {}, []
    for c in order:
        hits = [(s, p) for s, p in candidates(c) if p not in used]
        typ = TYPICAL.get(c.get("kind", ""), 0.8)
        best, note = None, ""
        if rank:
            rk = rank(c.get("q") or c.get("kind", "sound"))
            pool = [p for _, p in hits] or [p for p in files if p not in used and ok_len(c, p)]
            pool = [p for p in pool if not rk.get(p.resolve(), {}).get("near_silent")]
            if pool:
                best = max(pool, key=lambda p: rk.get(p.resolve(), {}).get("z", -9))
                r = rk.get(best.resolve(), {})
                note = f"{r.get('verdict', '?')}, sounds like {r.get('sounds_most_like', '?')}"
        elif hits:
            best = max(hits, key=lambda x: (x[0], -abs(durs[x[1]] - typ)))[1]
            note = f"name match {max(hits, key=lambda x: x[0])[0]:.1f}"
        if best is None:
            report.append(f"!! {c['id']:<16} {c.get('kind', '')}: nothing left that fits — re-describe the cue or leave it silent")
            continue
        used.add(best)
        picks[c["id"]] = best
        report.append(f"{c['id']:<16} {c.get('kind', ''):<10} → {best.name}  ({durs[best]:.2f}s; {note})")

    out = []
    names = set()
    for c in sorted(cues, key=lambda c: c["at"]):
        p = picks.get(c["id"])
        if not p:
            continue
        name = re.sub(r"[^\w.\-]+", "_", p.name)
        while name in names:
            name = "_" + name
        names.add(name)
        shutil.copy2(p, pub / "sfx" / name)
        item = {"id": c["id"], "at": round(float(c["at"]), 3), "src": f"sfx/{name}", "volume": float(c.get("volume", 0.3))}
        if c.get("max"):
            item["max"] = float(c["max"])
        out.append(item)
    Path(a.out).write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(out)}/{len(cues)} cues placed, {len(set(picks.values()))} different files (no repeats) → {a.out}")
    order_ids = {c["id"]: i for i, c in enumerate(sorted(cues, key=lambda c: c["at"]))}
    report.sort(key=lambda l: order_ids.get(l.replace("!! ", "").split()[0], 0))
    print("\n".join(report))


if __name__ == "__main__":
    sys.exit(main())
