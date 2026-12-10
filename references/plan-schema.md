# plan.json — the whole video in one file

`studio/src/plan.json` drives the template. All times are **seconds** on the final timeline. Coordinates are
pixels in the 1080×1920 frame (x → right, y → down). Paths are relative to `studio/public/`.
The types live in `studio/src/types.ts` — keep both in sync if you extend the schema.

```jsonc
{
  "meta":  { "width": 1080, "height": 1920, "fps": 30, "duration": 42.5 },
  "brand": {
    "bg": "#12261C",      // dark background / dark theme base
    "accent": "#FFD43B",  // key words, wipe disc, glows
    "text": "#FFF9E6",    // text on dark
    "ink": "#12261C",     // text on light, ink transition colour
    "paper": "#FFF9E6",   // paper transition, light theme base
    "font": "ibm-plex-arabic",   // "thmanyah" | "ibm-plex-arabic" | "alexandria" | "cairo"
    "logo": "media/logo.png"     // optional: drawn on the wipe disc and usable by custom components
  },

  "voice": { "src": "media/voice.wav", "volume": 1, "from": 0 },      // optional separate voice-over
  "music": { "src": "media/music.mp3", "volume": 0.12, "duck": 0.35, "fadeIn": 0.6, "fadeOut": 1.5 },
  "sfxGain": 0.6,                                                      // master level of every sound effect

  "clips": [
    {
      "kind": "video",               // "video" | "image" | "color" | "custom"
      "src": "media/clip_01.mp4",    // video/image
      "from": 12.4,                  // video: start inside the source (seconds)
      "at": 0, "dur": 3.2,           // place on the timeline
      "volume": 0,                   // the clip's own sound (0 when a voice-over carries the audio)
      "fit": "cover",                // "cover" | "contain"
      "move": { "type": "push", "amount": 0.08, "focus": [0.5, 0.42] },   // push | pull | drift | pan | none
      "in": { "type": "cut" }        // transition INTO this clip — see transitions.md
    },
    { "kind": "color", "color": "#FFF9E6", "at": 3.2, "dur": 2.0, "in": { "type": "wipe", "d": 0.62 } },
    { "kind": "custom", "name": "Card", "props": { "title": "٥ مجلدات" }, "at": 5.2, "dur": 2.5, "in": { "type": "ink" } }
  ],

  "titles": [                         // the headline in the top band (y = top of the first row)
    { "at": 0.2, "until": 2.9, "y": 150, "sizes": [64, 100], "theme": "dark",
      "rows": [ [ { "w": "صوّر", "at": 0.25 } ],
                [ { "w": "وخلّ", "at": 0.5 }, { "w": "Claude", "at": 0.6 }, { "w": "يمنتج", "at": 0.8, "key": true } ] ] }
  ],

  "captions": {                       // built by scripts/captions.py from words.json
    "y": 1460, "size": 56, "lead": 0.08, "theme": "dark",
    "chunks": [ { "words": [ { "w": "صوّر", "t0": 0.25, "t1": 0.6 }, { "w": "الخام", "t0": 0.6, "t1": 1.0, "key": true } ] } ]
  },

  "effects": [
    { "type": "grain", "at": 0, "dur": 42.5, "amount": 0.3 },
    { "type": "leak", "at": 6.0, "dur": 1.4, "amount": 1 },
    { "type": "glitch", "at": 12.0, "dur": 0.22, "amount": 0.7 },
    { "type": "punch", "at": 8.4, "dur": 0.5, "amount": 0.06 },
    { "type": "shake", "at": 8.4, "dur": 0.4, "amount": 10 },
    { "type": "overlay", "src": "media/fx/film_burn.mp4", "at": 20, "dur": 1.2, "blend": "screen", "amount": 0.9 }
  ],

  "objects3d": [
    { "kind": "lemon", "at": 9.0, "until": 13.5, "x": 760, "y": 900, "size": 420, "turns": 1, "scatterAt": 11.0, "regroupAt": 12.4 }
  ],

  "overlays": [                       // custom components on top of the picture (UI cards, chat bubbles, counters…)
    { "name": "Card", "at": 14.0, "until": 17.0, "props": { "title": "٦ أدوات", "lines": ["Remotion", "FFmpeg", "Whisper"] } }
  ],

  "sfx": [                            // hand-placed sounds; picked sounds go to src/sfx.json (same format)
    { "at": 3.05, "src": "sfx/whoosh_air_07.wav", "volume": 0.4, "max": 1.0 }
  ]
}
```

## Rules the template relies on
- Clips are listed in timeline order. For a transition of length `d` into clip *n*, clip *n−1* keeps playing for `d`
  seconds after clip *n* starts — so a video clip needs `d` seconds of extra footage after its `from + dur`
  ("handles"). `cut` and `glitch` need no handles.
- Title rows: a word with `"key": true` gets the accent + depth + glow and Bold. Latin words are detected and get
  Medium. Short filler words get Light. Give `"strike": <time>` to cross a word out at that time.
- `captions.chunks[*].words[*]` times are word start/end on the final timeline (after silence cuts).
- `meta.duration` must cover the last clip (`at + dur`).
- Custom components live in `studio/src/custom/` and are registered in `studio/src/custom/index.tsx`; they receive
  `{ t, at, until, brand, width, height, ...props }` (t = current time in seconds).
