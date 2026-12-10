# Transitions

A transition is a sentence in the edit: it says *how* two shots relate. Pick it from the meaning, not at random.
Set it on the incoming clip: `"in": { "type": "...", "d": seconds, "dir": "left|right|up|down" }`.

| type | default d | looks like | use it when | sound (cue kind) |
|---|---|---|---|---|
| `cut` | 0 | hard cut | most cuts — on the word, the strongest edit there is | none, or a soft tick |
| `whip` | 0.32 | both shots fly sideways with directional blur | change of subject/place, fast energy, lists | `whoosh` 0.12 s before |
| `slide` | 0.45 | the new shot pushes the old one out, no blur | steps, "next", calm sequences | `swipe` |
| `zoom` | 0.40 | punch through the old shot into the new one | going deeper, "inside", reveal | `whoosh` (deep) + `impact` on land |
| `glitch` | 0.20 | hard cut hidden in a digital glitch (brightness-neutral) | tech, error, a "hack", surprise | `glitch` |
| `wipe` | 0.62 | a brand disc (accent colour / logo) sweeps right→left revealing the next shot | **between sections** — the brand transition | `whoosh` (airy) |
| `iris` | 0.55 | the new shot opens in a circle from the focus point | focus on one thing, "look here" | `pop` or `riser` (short) |
| `ink` | 0.90 | ink (`brand.ink`) blooms over the frame and the new shot grows out of it — reads best from a light shot into a dark one | stories, emotion, "the idea spreads" | `ink` (liquid) |
| `paper` | 0.70 | a torn paper edge slides across revealing the new shot | new page / chapter, references, notes | `paper` |
| `leak` | 0.60 | a warm light leak burns across and crossfades | memories, warmth, before/after, soft ends | `riser` (soft) or `whoosh` (soft) |

## Rhythm
- Hook (first 2 s): one strong move — `zoom` or a fast `whip`, with a punch on the key word.
- Body: mostly `cut`; a `whip`/`slide` for lists; one `wipe` per section change.
- Never two big transitions (wipe/ink/paper/leak) back to back. Never the same non-cut transition three times in a row.
- Transitions land **on the word**: the cut point (`at` of the incoming clip) = the onset of the word that starts the new idea, minus 0.05–0.1 s.
- Directions follow the story: forward/next → content moves right→left (Arabic reading order); back/previous → left→right.

## Camera moves inside a shot (`move`)
- `push` (amount 0.05–0.12): emphasis, tension, "listen to this".
- `pull`: reveal context, endings.
- `drift`: calm lines, B-roll; tiny scale + sideways drift.
- `pan`: follow a line of objects (`dir`).
All moves use the Bezier presets (no linear). Add an `effects` `punch` (0.04–0.08) on the key word for a beat.

## Handles
Overlapping transitions play the outgoing clip `d` seconds past its `dur`: make sure the source has that footage
(`from + dur + d ≤ source length`), or use `cut`/`glitch` there.

## Custom transitions
New transition = a branch in `studio/src/components/Transitions.tsx` (`inStyle` / `outStyle` / `extras`). Keep it
Bezier-eased, brightness-neutral (no white flashes) and under 1 s.
