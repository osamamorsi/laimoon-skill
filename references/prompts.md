# Strong prompts

Three kinds of prompts: what the user says to you (short, plain), prompts you write for image/3D generators
when the video needs scenes the footage doesn't have, and the brief you write yourself before building.

---

## 1 · What the user can say (show them these when they ask «وش أقول؟»)

| They say | You do |
|---|---|
| `/laimoon` | the full workflow on everything in Raw Footage |
| «سوّ ريل من الخام بأسلوب الريفرنس الثاني» | edit, using References/<2nd file> for pacing and look |
| «قص السكتات بس وعطني الصوت» | silences.py + render audio only |
| «كبّر العنوان» / «صغّر الكابشن» | change sizes in plan.json |
| «الأصوات عالية» / «حط صوت أقوى على كلمة …» | sfxGain / one cue's volume or kind |
| «خلّ الانتقال هنا حبر» | `in.type = "ink"` on that clip |
| «ضيف مجسم 3D لـ …» | a new objects3d entry (or a new mesh) |
| «أبي نسخة 16:9 لليوتيوب» | meta 1920×1080, re-place titles/captions |
| «صدّر» | render to Exports/ |

---

## 2 · Scene images (for any image generator)

Use when a shot needs an illustration (no footage). Lock the style once, reuse it word for word in every prompt,
change only the scene line. Always 9:16, always the same character description.

### Style lock (fill once per video)
```
STYLE: [retro screen-print illustration | clean 3D render | flat vector | cinematic photo], [palette: brand colours
#12261C deep green, #FFD43B lemon, #FFF9E6 cream], soft film grain, warm key light, high detail, no text, no logos,
no watermark, vertical 9:16 composition with empty space in the top third for a headline.
CHARACTER: [who], seen from directly behind (back view, face never visible), [clothes and colours exactly],
same proportions in every image.
```
### Scene line (one per shot)
```
SCENE: [where he is] — [what he does with his hands] — [the one object that carries the idea, large and clear]
— camera: [eye level / low angle / over-the-shoulder], [lens 35mm], subject in the lower half.
```
### Example
```
STYLE: retro screen-print illustration, palette deep green #12261C, lemon #FFD43B, cream #FFF9E6, soft grain,
warm key light, no text, no logos, vertical 9:16, empty top third.
CHARACTER: a Saudi man in a white thobe and a red-and-white shemagh with black agal, seen from directly behind.
SCENE: a dark museum room — he stands before four glass domes on a long shelf, each lit by a spotlight, holding
a film reel, a prism, scissors and a microphone — camera eye level, 35mm, man in the lower half.
```
Tips: one idea per image · objects big enough to animate later (glows, labels) · keep the face hidden for a
consistent character across generators · generate 2–3 and pick the one with the cleanest silhouette.

---

## 3 · 3D — the strong prompt

### 3a · 3D-render look for scene images
```
A clean 3D render of [object/scene], stylised low-poly with smooth bevels, soft studio lighting with a warm key
light from the top right and a cool rim light from behind, subtle ambient occlusion, matte clay materials in
[brand colours], shallow depth of field, floating on a [solid colour] background with a soft contact shadow,
octane-style, 9:16 vertical, centred with space above, no text, no logos.
```
Variants: «isometric diorama of …», «glossy toy-like 3D icon of …», «glass and frosted acrylic 3D icon of …».

### 3b · Brief for a real Three.js object in the video (write this before coding a new mesh)
```
OBJECT: [what it is] built from [primitives: icosahedron deformed / boxes / cylinders / extruded shape].
SILHOUETTE: readable at 300 px — [the 1–2 features that make it recognisable].
MATERIAL: flat-shaded, roughness 0.45, colours [main / secondary / detail].
LIGHT: ambient 0.5, warm key top-right-front, cool rim back-left, accent point light from below.
MOTION (seconds from appear): 0–0.7 rise with back-ease · 0.2–2.2 one Bezier spin · then idle 0.35 rad/s + float
· [beat]: [scatter into parts / open / pulse / fly to x,y] on the word «…».
PLACE: x,y = [beside the subject, never over the face]; size [px]; sound: [appear/spin/beat cues].
```

---

## 4 · Your own brief before building (write it to `studio/beats.md`)
```
GOAL: [what the viewer should do/feel at the end]  ·  LENGTH: [s]  ·  REFERENCE NOTES: [5 bullets]
HOOK (0–2 s): [the line] → [the visual] → [the move + sound]
BEATS: | t | line | key word | shot | transition in | effects | 3D | sounds |
CTA (last 3 s): [the line] → [the visual] → [comment/follow/link]
```
