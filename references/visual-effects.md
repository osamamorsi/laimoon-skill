# Visual effects

All of these are drawn in code by the template (`studio/src/components/Effects.tsx`, `Glitch.tsx`), so they work
without any stock files. Add them in `plan.json → effects`: `{ "type", "at", "dur", "amount" }`.

| type | what it is | amount | use it for | pair with sound |
|---|---|---|---|---|
| `leak` | warm orange/yellow light blooms drifting across (screen blend) | 0.4–1 | warmth, memory, a soft accent on a beautiful shot, section ends | soft swell / riser |
| `grain` | animated film grain (overlay blend) + slight vignette | 0.15–0.35 | a filmic look across a whole section — constant, never pulsing | none |
| `dust` | dust specks + vertical scratches flickering | 0.4–1 | vintage, "old footage", archive, nostalgia | vinyl crackle (optional) |
| `vignette` | darker corners | 0.3–0.7 | focus the eye in busy shots | none |
| `glitch` | horizontal band displacement + RGB split, brightness-neutral | 0.4–1 (dur 0.12–0.3) | tech, error, surprise, hiding a cut | `glitch` |
| `punch` | quick zoom-in and settle (whole picture) | 0.03–0.08 | the key word of a sentence | `impact` / `bass` |
| `shake` | decaying camera shake (px) | 6–16 | impacts, drops, a heavy object landing | `impact` |
| `overlay` | a file from `Effects/` (light leak, film burn, texture, particles) with a blend mode | 0–1 opacity | anything the code effects don't cover | as fits |

`overlay` fields: `src` (in `studio/public/media/fx/`, copied by `prepare_media.py --effects`), `blend`
(`screen` for light/fire/leaks on black, `multiply` for paper/texture on white, `overlay`/`soft-light` for grain).

## Transitions that are effects too
Ink, Paper, Light-leak and Glitch also exist as **transitions** (`references/transitions.md`). Use the transition
when the effect *changes the shot*; use the effect when it decorates a shot that stays.

## Text and person safety
- Effects sit on the picture, **under** titles and captions (the template layers them so).
- Never cover a face with an overlay or a 3D object. If a person stands in front of something you animate
  (a screen, a wall of frames), cut the person out (a PNG matte with transparency, made with any background
  remover) and put it back on top of the effect as an `overlay` with `blend: "normal"`.

## Taste
- Max two effects at the same moment (e.g. grain + leak). Glitch is short (≤ 0.3 s) and rare (≤ 1 per 10 s).
- No white flashes, no colour bars, no strobe. Effects keep the frame's brightness.
- Effects follow the reference's mood: clean tech → glitch + punch; cinematic story → grain + leak + ink; vintage → dust + grain + paper.
