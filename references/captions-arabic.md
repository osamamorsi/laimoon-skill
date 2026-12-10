# Arabic captions — done right

Bad Arabic captions are the fastest way to look amateur. These rules are what the template's `Captions` and
`Title` components and `scripts/captions.py` implement — do not work around them.

## Shaping
- Arabic letters must connect. Never use `unicode-bidi: bidi-override`, letter-spacing on Arabic, a Latin-first
  font stack, or per-letter `<span>`s (all of them break shaping into isolated letters).
- Direction RTL. A Latin run inside Arabic (Claude Code, Remotion) is one unit with `direction: ltr` +
  `unicode-bidi: isolate`, so it never flips or splits. «وClaude» is shown as «و» + the Latin unit.
- Use a real Arabic font: Thmanyah Sans (best), IBM Plex Sans Arabic, Alexandria, Cairo. Latin words use the
  same family so weights match.

## Chunking (scripts/captions.py)
- A chunk = one breath: ≤ 3 words and ≤ 20 letters. Break earlier on a pause ≥ 0.25 s or punctuation.
- Never end a chunk on a preposition/conjunction that belongs to the next word («في», «على», «و», «اللي»).
- A chunk appears 0.08 s before its first word and leaves when the next chunk starts (or 0.4 s after its last word).

## Sync and emphasis
- Word timings come from Whisper (`words.json`). If you cut silences, map the times through `speech.json`
  (`captions.py --speech`), never guess.
- The spoken word is fully opaque; upcoming words in the chunk wait at 35 % opacity.
- One key word per sentence gets the accent colour, Bold and the thin depth + glow (`--keys` in captions.py).
- Weights follow importance: filler 300, content 400, Latin names 500, key 700.

## Placement and size
- Default y = 1460 (lower third, above the platform UI). Size 52–60 px. The `<Fit>` wrapper keeps every line
  inside the 90 px safe margins.
- Never on a face, never over a UI element the viewer must read. Move `captions.y` or hide captions during that
  shot (`"until"` / split the chunks).
- Titles (the headline in the top band) and captions are different jobs: titles = the idea in 2–6 words,
  captions = what is being said. Do not show the same words in both at the same time.

## Spelling
- Keep the speaker's dialect as spoken (Saudi/Gulf/Egyptian…), fix only Whisper's mistakes.
- Correct English product names (Claude, Remotion, FFmpeg, Whisper, Three.js).
- Arabic-Indic digits (٣، ٤) when the video is Arabic, unless the brand uses Latin digits.
- No full stops at the end of a caption chunk.
