# Sound effects — every sound on its word, no file twice

Sound is half of "professional". The viewer must *hear* every visible action, and every sound must be the right
one: paper sounds like paper, a click like a click, a heavy landing like weight.

## The cue list (`studio/src/cues.json`)
Write it from the beat sheet, one cue per action:
```json
[
  { "id": "hook_punch", "at": 0.42, "kind": "impact", "q": "deep cinematic impact hit", "volume": 0.45 },
  { "id": "wipe_1",     "at": 3.08, "kind": "whoosh", "q": "airy whoosh transition",     "volume": 0.4, "max": 1.0 },
  { "id": "card_pop",   "at": 5.30, "kind": "pop",    "q": "soft bubble pop",            "volume": 0.25 },
  { "id": "tick_1",     "at": 6.10, "kind": "click",  "q": "soft interface tick",        "volume": 0.22 }
]
```
Then `python scripts/sfx_pick.py "<workspace>/SoundFX" studio/src/cues.json studio/src/sfx.json`.

Kinds the picker knows: `whoosh, swipe, impact, bass, riser, downlifter, pop, click, typing, glitch, paper, ink,
chime, error, sparkle, cash, camera, swoosh-deep, scratch, ambience`. Unknown kinds fall back to the `q` text.

## Timing
| action | sound | when |
|---|---|---|
| cut with motion (whip, zoom, wipe) | whoosh | starts 0.10–0.18 s **before** the cut, peak on the cut |
| something lands / key word | impact or bass | exactly on the frame it lands / the word's onset |
| build-up | riser | ends exactly on the hit it builds to (`at = hit − riser length`, use `max`) |
| something falls / leaves | downlifter | on the start of the fall |
| UI appears | pop / click | on the first frame it appears |
| text typed | typing (single key presses for short words) | while it types |
| success, done, ✓ | chime | on the tick |
| error, ✕, wrong | error buzz | on the ✕ |
| glitch | glitch | on the glitch hit |
| paper/ink transition | paper / ink | on the transition start |

## Levels
- Voice peaks ≈ −3 dB and always wins. Effects master `sfxGain` 0.6 (the user can say «أوطى» → 0.45).
- Per cue: ticks/clicks 0.18–0.25 · pops/swipes 0.25–0.32 · whooshes 0.35–0.45 · impacts 0.4–0.5 · big drops ≤ 0.55.
- Music: 0.10–0.14, ducked to 35 % under speech (template does it from the caption timings), fade in 0.6 s, out 1.5 s.
- Limit long files with `max` (seconds) so tails don't run under the next line.

## No repetition
- One file = one use per video. The picker enforces it; when a kind runs out it says so — then change the
  description or the kind, or leave the action silent. Never duplicate a file to fill a gap.
- Variety inside a kind matters: ten identical whooshes sound like a template.

## Meaning check (do it, every time)
Read `sfx_pick.py`'s report. For each pick ask: does this file sound like the action? If it says
`sounds like: a wooden block hit` for a cue that is a bubble pop, re-describe the cue or change its kind and re-run.
With the `earshot` package installed the picker listens to the files (`--earshot`) and the report shows what each
file sounds like — trust strong matches, re-check weak ones.

## Never
- A sound on a cut that has no motion and no meaning.
- Sounds stacked so dense that the voice gets lost (max ~2 cues inside any 0.3 s, except a deliberate hit + whoosh pair).
- Loud computer hums / long ambiences under speech.
