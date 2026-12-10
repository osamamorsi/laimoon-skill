"""Build Arabic caption chunks from words.json and write them into plan.json → captions.

usage: python captions.py <words.json> <plan.json> [--speech speech.json] [--offset 0] [--keys "يمنتج,لايمون"]
                          [--y 1460] [--size 56] [--max-words 3] [--max-chars 20]
--speech  : the voice was jump-cut with silences.py → word times are mapped onto the cut timeline
--offset  : the voice starts this many seconds into the video
--keys    : key words (comma separated, exact text) or word indices (i:12) — accent colour + bold
Rules: ≤ 3 words and ≤ 20 letters per chunk, break on pauses ≥ 0.25 s and punctuation, never end a chunk on a
dangling preposition/conjunction.
"""
import argparse
import json
import re
import sys
from pathlib import Path

PUNCT = "،,.؟?!:؛…"
DANGLING = set("في على و من عن مع إلى الى يا لا ما اللي الي لو إذا اذا بس عشان كل".split())
LETTERS = re.compile(r"[؀-ۿA-Za-z0-9]")


def bare(w):
    return re.sub(r"[ً-ْـ«»\"'.,،؟?!:؛…]", "", w)


def nletters(w):
    return len(LETTERS.findall(w))


def to_cut(t, keep):
    acc = 0.0
    for a, b in keep:
        if t < a:
            return acc  # inside a removed pause → snap to the next kept range
        if t <= b:
            return acc + (t - a)
        acc += b - a
    return acc


def latin(w):
    return bool(re.search(r"[A-Za-z]", w)) and not re.search(r"[؀-ۿ]", w)


def chunk(words, max_words, max_chars, gap_break=0.25):
    out, cur = [], []
    for i, w in enumerate(words):
        if cur:
            gap = w["t0"] - cur[-1]["t1"]
            chars = sum(nletters(x["w"]) for x in cur) + nletters(w["w"])
            sentence_end = cur[-1].get("_end", False)
            same_name = latin(cur[-1]["w"]) and latin(w["w"]) and gap < gap_break  # «Claude Code» stays together
            full = len(cur) >= max_words or chars > max_chars
            if sentence_end or gap >= gap_break or (full and not (same_name and len(cur) <= max_words)):
                out.append(cur)
                cur = []
        cur.append(w)
    if cur:
        out.append(cur)
    # never end on a dangling word: move it to the start of the next chunk
    for k in range(len(out) - 1):
        if len(out[k]) > 1 and bare(out[k][-1]["w"]) in DANGLING and not out[k][-1].get("_end") and len(out[k + 1]) < max_words + 1:
            out[k + 1].insert(0, out[k].pop())
    return [c for c in out if c]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("words")
    ap.add_argument("plan")
    ap.add_argument("--speech")
    ap.add_argument("--offset", type=float, default=0.0)
    ap.add_argument("--keys", default="")
    ap.add_argument("--y", type=int, default=1460)
    ap.add_argument("--size", type=int, default=56)
    ap.add_argument("--max-words", type=int, default=3)
    ap.add_argument("--max-chars", type=int, default=20)
    a = ap.parse_args()

    words = json.loads(Path(a.words).read_text(encoding="utf-8"))["words"]
    keep = json.loads(Path(a.speech).read_text(encoding="utf-8"))["keep"] if a.speech else None
    keys = [k.strip() for k in a.keys.split(",") if k.strip()]
    key_idx = {int(k[2:]) for k in keys if k.startswith("i:")}
    key_txt = {bare(k) for k in keys if not k.startswith("i:")}

    ws = []
    for i, w in enumerate(words):
        t0, t1 = w["t0"], w["t1"]
        if keep:
            t0, t1 = to_cut(t0, keep), to_cut(t1, keep)
        raw = w["w"].strip()
        txt = raw.rstrip(".")
        if not txt:
            continue
        ws.append({"w": txt, "t0": round(t0 + a.offset, 3), "t1": round(max(t1, t0 + 0.08) + a.offset, 3), "_end": raw[-1:] in PUNCT, **({"key": True} if (i in key_idx or bare(txt) in key_txt) else {})})

    chunks = [{"words": [{k: v for k, v in x.items() if k != "_end"} for x in c]} for c in chunk(ws, a.max_words, a.max_chars)]
    plan = json.loads(Path(a.plan).read_text(encoding="utf-8"))
    cap = plan.get("captions") or {}
    cap.update({"y": cap.get("y", a.y), "size": cap.get("size", a.size), "lead": cap.get("lead", 0.08), "chunks": chunks})
    plan["captions"] = cap
    Path(a.plan).write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(ws)} words → {len(chunks)} chunks → {a.plan}")
    for c in chunks[:12]:
        print("  ", " ".join(("*" + w["w"] + "*") if w.get("key") else w["w"] for w in c["words"]), f"@{c['words'][0]['t0']:.2f}")


if __name__ == "__main__":
    sys.exit(main())
