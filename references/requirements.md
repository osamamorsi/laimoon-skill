# Requirements — install once

Check first, install only what is missing, tell the user in one line what you installed.

| Need | Check | Why |
|---|---|---|
| Node.js 20+ | `node -v` | Remotion (the video engine) |
| FFmpeg 6+ | `ffmpeg -version` | probing, silence cutting, CFR conversion, encoding |
| Python 3.10+ | `python --version` (`python3` on macOS/Linux) | the helper scripts |
| faster-whisper | `python -c "import faster_whisper"` | word-level transcript |
| earshot (optional) | `python -c "import earshot"` | matches sound effects by how they sound, not only by name |

## Windows (PowerShell)
```powershell
winget install OpenJS.NodeJS.LTS
winget install Gyan.FFmpeg
winget install Python.Python.3.12
python -m pip install -U faster-whisper
```
Open a new terminal afterwards so the PATH updates.

## macOS
```bash
brew install node ffmpeg python
python3 -m pip install -U faster-whisper
```

## Linux (Ubuntu/Debian)
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs ffmpeg python3-pip
python3 -m pip install -U faster-whisper
# headless Chrome libraries (for rendering on a server):
sudo apt-get install -y libnss3 libdbus-1-3 libatk1.0-0 libgbm-dev libasound2 libxrandr2 libxkbcommon-dev \
  libxfixes3 libxcomposite1 libxdamage1 libatk-bridge2.0-0 libpango-1.0-0 libcairo2 libcups2
```
(Ubuntu 24.04: `libasound2t64` instead of `libasound2`.)

## Whisper model
`transcribe.py` downloads the model on first use (~1.6 GB for the default `large-v3-turbo` — fast and good in Arabic).
`--model large-v3` is the most accurate (slower); `--model medium` for weak PCs. With an NVIDIA GPU it runs on CUDA automatically.

## The Remotion project
`setup_project.py` copies the template to `studio/`; then `npm install` inside `studio/` (≈ 300 MB, once).
Remotion downloads its own headless Chrome on the first preview/render.

## Fonts
- Default: **IBM Plex Sans Arabic** (loaded from Google Fonts automatically, needs internet while rendering).
- Recommended: **Thmanyah Sans** — download it from Thmanyah's official font page and copy the four files
  `thmanyah-sans-Light.woff2`, `-Regular`, `-Medium`, `-Bold` into `studio/public/fonts/`, then set
  `"font": "thmanyah"` in `plan.json → brand`. Other built-in choices: `"alexandria"`, `"cairo"`.

## HyperFrames (optional)
For HTML/CSS/GSAP motion pieces you can also use HeyGen's open-source HyperFrames CLI (`npx hyperframes --help`),
render the piece to a video with alpha or to mp4, put it in `studio/public/media/` and place it as a clip or an
`overlay` effect. Most of the time a component in `studio/src/custom/` does the same job inside Remotion.

## Rendering on a Linux server
Copy `studio/` (without `node_modules`), run `npm ci`, then:
```bash
FPS=60 BLUR=true CONCURRENCY=4 nohup bash render.sh > render.log 2>&1 &
```
`render.sh` is in the template. 3D on a server without a GPU uses software WebGL (`swangle`) automatically.
