# Solo Farming In The Tower — Series Context & Continuity Bible

This series uses the *Manhuwa Explainer Video Skill* template pipeline
(`manhuwa-explainer-video-skill-for-antigravity`) to turn *Solo Farming In The Tower*
manhwa chapters into crisp vertical 1080x1920 30fps H.264 + AAC explainer videos
with Hindi narration + synced English subtitles.

## Core Format & Storytelling Rules (User-Confirmed)
- **Visual Style:** Clean, bubble-free cropped artwork from the *Solo Farming In The Tower*
  manhwa (Aqua Manga / Mihon .cbz), composited on a `1080x1920` (9:16), `30 fps`,
  dark cinematic Canvas pipeline. Zero doodle/stick cartoons.
- **Anti-Blur Framing Rule (V2):** Never cover-stretch short/wide subpanels to fill
  `1080x1920` height. Wide/short plates render inside sharp `1:1` floating framed
  viewports (`zoom <= 1.06x`) over a darkened blurred ambient copy of the same image.
  Re-crop all assets using FFmpeg `lanczos` + `unsharp=5:5:0.75:3:3:0.35`.
- **Chapter Completeness (No Arbitrary 1-Minute Cap):** Let every chapter run at its
  natural storytelling depth so watching equals reading the entire manhwa chapter
  (include all core story beats, character turns, lore, comedy/tension, and ending
  twist; cut only fluff/unimportant filler).
- **Audio, Narration & English Subtitles (Hindi Reach Mode — V2.1 Conversational Hinglish):**
  - Narration uses **`hi-IN-MadhurNeural`** (`edge-tts`, `rate: "+7%"`, `pitch: "+2Hz"`,
    `WordBoundary` enabled, SHA-1 cache in `data/tts_cache/`).
  - **Never use stiff/Sanskritized Hindi.** Use code-switched urban Hinglish:
    everyday Devanagari connectives/verbs + Latin English nouns/verbs, while keeping
    tricky silent-vowel loanwords phonetic in Devanagari so Azure doesn't mispronounce
    them. Use commas `,` instead of `...` ellipses.
  - Captions stay in **crisp high-contrast English** (`CAP = { y: 1545, size: 120,
    maxW: 930 }`, `Inter-Black.otf`). `captions.js` detects Devanagari words in
    `words.json` and smoothly distributes English caption chunks across each spoken
    Hindi sentence's `[lineStart, lineEnd]`.
- **Context-Matched Transitions & SFX:** Never repeat generic `whoosh` transitions.
  Match both visual transitions (`trans`: `'shutter' | 'crimson' | 'cyan' | 'dark' |
  'white' | 'none'`) and audio cues to every cut's mood.
- **Ending CTA Rule:** Do **NOT** append `"Follow for Part X"` CTAs unless explicitly
  requested for a specific chapter.
- **File Naming, Editing & Storage Offload:** Keep working files and `renders/` inside
  the AntiGem workspace during active editing/QA, then **after final verdict**,
  **move** finished `[Name]_V[Version]_[YYYYMMDD_HHMM].mp4` files to
  `/sdcard/Download/solo-farming-tower-series/` (and clean `renders/`,
  `data/*.wav`, `data/tts_cache`) to keep AntiGem storage lean.

## Source Mapping (Official Mihon / Aqua Manga)
- **Series:** *Solo Farming In The Tower* (Adventure, Drama, Fantasy, Manhwa, Shounen)
  - Writer/Penciller: Lim Hyeong, sdcknight, Lee Ha Kyung
  - Web: https://aquamanga.io/manga/solo-farming-in-the-tower/chapter-1/
- **Local Mihon `.cbz`:** `/storage/emulated/0/emulated/downloads/Aqua Manga (EN)/Solo Farming In The Tower/`
  - Chapter 1: `Chapter 1_9b2e73.cbz` (19 panels: 18 tall vertical 900x7775–15246 +
    1 landscape cover 900x598)
- **Chapter 2+:** Not yet available offline — user must provide `.cbz` files or panel
  images before starting Ep. 2.

## Completed Episodes Inventory
1. **Episode 1 (Chapter 1)** — ✅ Rendered, Verified & Moved to `/sdcard/Download/`
   - **File:** `/sdcard/Download/solo-farming-tower-series/SoloFarming_Ep1_Ch1_V1.0.0_20261209.mp4`
     (`64.51 s`, `30.73 MB`, `1080x1920`, `30 fps`, H.264 Main@4.0 `yuv420p tv` +
     AAC LC `192k` `48 kHz`, `5,083` frames equivalent at 30fps)
   - **Story:** Sejun, an average Seoul underdog trapped in a mysterious tower/dungeon,
     meets a wandering merchant cat selling "magical cherry tomatoes" (+0.1 MP for
     10 minutes, decomposes 10kg fat, shelf life 30 days). He buys 250–300 of them,
     teams up with a honey bee and white rabbits, makes a "Vitality Drink: Honey Mix
     Cherry Tomato Juice," and declares "This is how life should be!" A quest then
     appears: distribute honey water to tower managers, no reward, just disappointment.
     The merchant cat returns with tower coins, and Sejun makes him CEO for an hour.
     A black rabbit worker arrives asking to refill supplies. Sejun's goal is clear:
     earn more money.
   - **Audio:** Hindi narration (`hi-IN-MadhurNeural`, `+7%` rate, `+2Hz` pitch,
     `64.41 s`, `162` words) + farming/comedy ambience + scene-matched SFX
     (riser, pop, chime, crunch, footsteps, shutter).
   - **Subtitles:** Multi-color English (`*gold` / `~cyan` / `^redBright`), clause-synced
     to Hindi narration.
   - **QA:** Verified via `ffprobe` + QA frames at 2s/16s/32s/48s — sharp frames,
     correct anti-blur framing, no side cropping, clean caption placement.

## Directory Layout
- **Root:** `/data/user/0/ai.antigem/files/home/.gemini/antigravity-cli/scratch/solo-farming-tower-series/`
  - `ep1/` — Episode 1 project folder
    - `index.html` — WebView Canvas host
    - `script.json` — Narration + caption cues
    - `assets/*.jpg` — Clean bubble-free Lanczos+unsharp cropped manhwa plates (p001–p019)
    - `fonts/Inter-Black.otf`, `fonts/Inter-ExtraBold.otf`
    - `data/{narration.wav, lines.json, words.json, words.txt, cues.json, mix.wav}`
    - `src/core/lib.js` — Anti-blur compositor + VFX helpers
    - `src/core/timing.js` — Word/line timing accessors
    - `src/core/captions.js` — Multi-color clause-synced captions
    - `src/shots.js` — Per-panel shot specs
    - `src/main.js` — `window.OP` render host
    - `tools/tts.py` — Hindi edge-tts synthesis
    - `tools/mix.py` — 4-layer audio mixer
    - `tools/server_render.mjs` — HTTP bridge + sheet + encode
    - `review/{all.jpg, plates_preview.jpg, qa_*.jpg, frames_raw/}`
    - `renders/SoloFarming_Ep1_Ch1_V1.0.0_20261209.mp4` — Final verified MP4
  - `SERIES_CONTEXT.md` — This file
  - `BUILD_MANIFEST.md` — Technical reference & exact commands

## Termux / Android Render Workflow (`aarch64`, Python 3.14, Node 26)
1. **Extract panels:** `python3 tools/extract_cbz.py --cbz "<file.cbz>" --out-raw ./raw --out-sheets ./sheets`
2. **Crop & sharpen:** `python3 tools/crop_plates.py ./raw crops.json`
3. **Audio:** `python3 tools/tts.py ep1` -> inspect `ep1/data/words.txt`
4. **WebView capture:** `termux-wake-lock`, `PORT=18775 node tools/server_render.mjs serve`,
   open `http://127.0.0.1:18775/index.html`, capture frames via `browser_eval_js`
   `window.captureFrame(t, idx)` (top-level `await`, NO IIFE), batches of 100–300 frames.
5. **Mix:** `python3 tools/mix.py ep1`
6. **Encode:** `node tools/server_render.mjs encode <Name_V...mp4>`
7. **Verify:** `ffprobe` + QA frames; then move `.mp4` to `/sdcard/Download/`.

## Next Steps
- Chapter 2 `.cbz` not yet available offline — ask user for panel images/source before Ep. 2.
- GitHub: production branch `solo-farming-tower` to be created from `main` with Ep. 1 code.
- Publishing: HITL-gated — ask timing, thumbnail, caption approval before posting to
  YouTube `TomatoMan` (`UC-PfkUbeo-9fxvfgGcjZ5jg`) or Facebook `TomatoMan`.
