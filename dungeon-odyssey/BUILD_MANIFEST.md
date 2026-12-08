# Dungeon Odyssey (Manhwa Edition) — Complete Anti-Compaction Build & Context Manifest

> **For any fresh or post-`/compact` AI session:** Read this file + `SERIES_CONTEXT.md` to restore **100% of architecture, user rules, code interfaces, exact file paths, audio/video pipeline recipes, and story state** without guessing or losing context.

---

## 1. User's Strict Creative & Technical Rules
1. **Visual Aesthetic:** Use clean, bubble-free cropped *Dungeon Odyssey* manhwa artwork (Tapas official comic panels). **Never** use cartoon/doodle vector characters.
2. **Anti-Blur Framing Rule (Learned Ep. 1 -> V2):**
   - **NEVER** cover-stretch short/wide subpanels (`width / height > 0.78`, e.g., `940x350` crops) to fill `1080x1920` height (~4x stretch + zoom = blurry!).
   - Wide/short plates are rendered inside `drawPlate()` (`src/core/lib.js`) at sharp `1:1` ink clarity inside a floating framed viewport (`actualW x fh`, centered around `y = 775` cleanly above `CAP.y = 1545`) over a darkened blurred ambient copy of the same image (`ctx.filter = 'blur(36px) brightness(0.28) saturate(1.25)'`).
   - Re-crop all assets using FFmpeg `lanczos` + `unsharp=5:5:0.75:3:3:0.35`, and strictly cap zoom drift within `1.00 .. 1.07x` (`0.92 .. 1.06` in framed mode).
3. **Chapter Completeness (No Arbitrary 1-Minute Cap):**
   - Let every chapter run at its natural storytelling depth (e.g., ~2+ mins) so watching equals reading the entire manhwa chapter (every major plot beat, reveal, motive, and cliffhanger; omit unimportant filler).
4. **Audio, Narration & English Subtitles (Hindi Reach Mode — V2.1 Conversational Hinglish):**
   - Narration uses **`hi-IN-MadhurNeural`** (`edge-tts`, `rate: "+7%"`, `pitch: "+2Hz"`, `WordBoundary` enabled, SHA-1 cache in `data/tts_cache/`).
   - **Never use stiff/Sanskritized Hindi** (*पाताल*, *अमानवीय*, *चेतावनी अनसुनी*, *सिंहासन*). Use **code-switched urban Hinglish**: everyday Devanagari connectives/verbs + Latin English nouns/verbs (`humans`, `underground`, `war`, `overconfident guards`, `firing`, `floor`, `camera`, `Weakness Detected`, `hidden labyrinth`, `snake altar`, `throne`), while keeping tricky silent-vowel loanwords (`डंजन` / `डंजन्स` / `डंजन बेबीज़`) phonetic in Devanagari so Azure doesn't mispronounce them. Use commas `,` instead of `...` ellipses.
   - `ep1/data/narration.wav` updated to V2.1 (`170.17 s`, `468 words` verified). Full V2.1 MP4 re-encode or Ep.2 build is paused awaiting user's `"what to do and what not to do"` direction.
   - Captions stay in **crisp high-contrast English** (`CAP = { y: 1545, size: 120, maxW: 930 }`, `Inter-Black.otf`). `captions.js` detects Devanagari words in `words.json` and smoothly distributes English caption chunks across each spoken Hindi sentence's `[lineStart, lineEnd]`.
   - **Never repeat generic `whoosh` transitions.** Match both visual transitions (`trans`: `'shutter' | 'crimson' | 'cyan' | 'dark' | 'white' | 'none'`) and audio cues (`shutter`, `riser`, `blade`, `zap`, `bloodSlash`, `celloLow`, `stoneGrind`, `nagaBell`, `footsteps`, `swishDeep`, `slam`, `gun`, `roar`, `crunch`, `crack`, `thud`, `heartbeat`) + scene-evolving ambience to every cut's mood.
5. **Reusable GitHub Skill & Template Repo:**
   - Published publicly at `https://github.com/Shihab-Miah/manhuwa-explainer-video-skill-for-antigravity` (local staging: `/data/user/0/ai.antigem/files/home/.gemini/antigravity-cli/scratch/manhuwa-explainer-video-skill-for-antigravity`) containing all code, skills, docs, guides, and Inter fonts without any copyrighted strips/renders.
6. **Ending CTA Rule:** Do **NOT** append `"Follow for Part X"` CTAs unless explicitly requested for a specific chapter.
7. **File Naming & Archiving:** Export finished videos to `/data/user/0/ai.antigem/files/home/.gemini/antigravity-cli/scratch/dungeon-odyssey-manhwa-series/episodes/[Name]_V[Version]_[YYYYMMDD_HHMM].mp4`.

---

## 2. Directory Layout & File Contracts
- **Root:** `/data/user/0/ai.antigem/files/home/.gemini/antigravity-cli/scratch/dungeon-odyssey-manhwa-series/`
  - `episodes/` — Final MP4 exports ready for the user
  - `SERIES_CONTEXT.md` — Story arc progress & Tapas chapter map
  - `BUILD_MANIFEST.md` — This full technical reference
  - `ep1/` (and future `ep2/`, `ep3/`, etc.)
    - `index.html` — Loads `Inter-Black.otf` / `Inter-ExtraBold.otf`, `<canvas id="cv" width="1080" height="1920">`, imports `src/main.js`
    - `script.json` — `{ title, version, voice, rate, lead, outro, gap, music, sources, lines: [{ text, caps }] }`
    - `assets/*.jpg` — Clean bubble-free Lanczos+unsharp cropped manhwa plates
    - `data/{narration.wav, lines.json, words.json, words.txt, cues.json, mix.wav}`
    - `src/core/lib.js` — `W=1080, H=1920, FPS=30`, `C`, easing fns (`eo, eio, eob, seg, lerp`), `drawPlate(img, t, opts)`, `drawSpeedLines()`, `pill()`, `glow()`
    - `src/core/timing.js` — `loadTiming()`, `T`, `L(i)`, `Le(i)`, `Wd(w, line)`, `lineWords(i)`
    - `src/core/captions.js` — `buildCaptions(script)` (supports both English `WordBoundary` match & Hindi->English bilingual clause sync!), `drawCaption(t)`
    - `src/main.js` — Loads `ASSET_NAMES`, builds `OP = { ready, duration(), draw(t), frame(t,q), shots(), captions(), cues(), meta() }`, renders `drawTransitionOverlay(trans, lt)`
    - `src/shots.js` — `buildShots(imgs)` returning `{ shots, cues, meta }`
    - `tools/tts.py` — `python3 tools/tts.py <proj>` (`edge-tts` synthesis -> `narration.wav` + timings; patched with Devanagari `\u0900-\u097F` word normalization + `।` `\u0964` Hindi sentence terminator support)
    - `tools/mix.py` — `python3 tools/mix.py <proj>` (ducked narration `-18dB`, score `-23dB`, ambience `-25dB`, 17-SFX synth palette -> `mix.wav`)
    - `tools/server_render.mjs` — `PORT=18775 node tools/server_render.mjs serve` / `sheet [cols]` / `encode <Out.mp4>`
    - `review/{plates_preview.jpg, all.jpg, cover.jpg}`

---

## 3. Verified Termux / Android Render Workflow (`aarch64`, Python 3.14, Node 26)
1. **Acquire Manhwa Strips:** Fetch free Tapas episode strips (`data-src="https://us-a.tapas.io/pc/..."`) from `https://tapas.io/episode/<ID>` -> stitch into numbered 5x2 contact sheets (`drawtext` index) -> read every sheet via `read_file` to extract complete story & select bubble-free crops.
   - Free Tapas IDs: Ep.1=`2763329`, Ep.2=`2766767`, Ep.3=`2766769`, Ep.4=`2766772`, Ep.5=`2766774`. (Ep.6+ paid on Tapas—ask user for screenshots/source before proceeding past Ep.5.)
2. **Audio & Word Timings:** `python3 epN/tools/tts.py epN` -> inspect `epN/data/words.txt`.
3. **WebView Frame Capture (`browser_mcp`):**
   - Run `termux-wake-lock`. Start `PORT=18775 node tools/server_render.mjs serve` (avoid port `8767`!).
   - Open `http://127.0.0.1:18775/index.html?capture=1` (`new_tab: true`), call `browser_lock(locked=true, tab_id)`.
   - Verify `OP.ready`, sweep `draw(t)` every `0.25s`, POST `/api/cues`, push ~60–70 `/api/sheetframe/:idx`, run `python3 epN/tools/mix.py epN` + `node tools/server_render.mjs sheet 11`.
   - **Visually inspect `review/all.jpg` + sample full-res frames via `read_file` BEFORE rendering full batch!** Fix any bubble edge, blur, or caption overlap.
   - Full render via sequential `browser_eval_js` calls (top-level `await`, NO IIFE!). Keep each batch to **140–170 frames** (strictly under `browser_eval_js` 32.0s timeout; heavy speed-line scenes keep <=150 frames).
   - Release lock, close tab, kill Node daemon, encode via `node tools/server_render.mjs encode <Name_V...mp4>`, copy to `episodes/`, verify via `ffprobe`, clean `review/frames_raw` & `review/sheet_raw`.

---

## 4. Episode 1 (`ep1/`) Reference Crop Map (`39` Plates from Ep.1 `2763329`)
- Tall full-bleed plates: `p01_war` (`p002`), `p03_freed` (`p005`), `p12_gunfire` (`p030`), `p14_roar` (`p040`), `p17_chaos` (`p058`), `p21_ape_tall` (`p079`), `p22_weakness` (`p083`), `p23_slash` (`p086`), `p24_pierce` (`p089`), `p24b_roar_out` (`p095`), `p25_glare` (`p090`), `p26_after` (`p097`), `p29_flare` (`p109`), `p30_emblem` (`p110`), `p31_crack` (`p113`), `p32_fall` (`p115`), `p36_chomp` (`p130`), `p38_end` (`p134+p135`).
- Wide/short plates: `p02_victory` (`p004`), `p04_milk` (`p008`), `p05_baby` (`p011`), `p06_jin_top` (`p013`), `p07_rec_jin` (`p014`), `p08_crew` (`p015`), `p09_warn` (`p024`), `p10_beasteye` (`p026`), `p11_dontshoot` (`p028`), `p13_corpse` (`p034`), `p15_jin_calm` (`p042`), `p16_run_exit` (`p051`), `p18_ape_rec` (`p067`), `p19_ape_bite` (`p070`), `p20_eye_glow` (`p076`), `p27_cold` (`p101`), `p28_flare_cut` (`p108`), `p33_step` (`p124`), `p34_altar` (`p123`), `p35_serp_eye` (`p127`), `p37_shock` (`p131`).

## 5. Rendered Outputs & Handoff Verification
- **Ep. 5 V2.1.0 (Conversational Hinglish + English Subtitles):** `episodes/DungeonOdyssey_Ep5_Manhwa_Hindi_V2.1.0_20261208_0230.mp4` (`152.17 s`, `42.00 MB`, `4,565 frames`, `1080x1920`, `30 fps`, verified via `ffprobe`, sheet & full-res inspection)
- **Ep. 4 V2.1.0 (Conversational Hinglish + English Subtitles):** `episodes/DungeonOdyssey_Ep4_Manhwa_Hindi_V2.1.0_20261208_0207.mp4` (`126.77 s`, `38.35 MB`, `3,803 frames`, `1080x1920`, `30 fps`, verified via `ffprobe`, sheet & full-res inspection)
- **Ep. 3 V2.1.0 (Conversational Hinglish + English Subtitles):** `episodes/DungeonOdyssey_Ep3_Manhwa_Hindi_V2.1.0_20261208_0148.mp4` (`148.57 s`, `42.12 MB`, `4,457 frames`, `1080x1920`, `30 fps`, verified via `ffprobe`, sheet & full-res inspection)
- **Ep. 2 V2.1.0 (Conversational Hinglish + English Subtitles):** `episodes/DungeonOdyssey_Ep2_Manhwa_Hindi_V2.1.0_20261208_0126.mp4` (`199.77 s`, `53.77 MB`, `5,993 frames`, `1080x1920`, `30 fps`, verified via `ffprobe`, sheet & full-res inspection + direct audio check)
- **Ep. 1 V2.0.0 (Hindi + English Subtitles):** `episodes/DungeonOdyssey_Ep1_Manhwa_Hindi_V2.0.0_20261208_0015.mp4` (`160.27 s`, `60.46 MB`, `4,808 frames`, verified via `ffprobe` + full-res QA inspect)
- **Ep. 1 V1.0.0 (English Audio):** `episodes/DungeonOdyssey_Ep1_Manhwa_V1.0.0_20261207_2319.mp4` (`135.97 s`, `53.04 MB`, `4,079 frames`)
- **All 5 Free Chapters Complete (`2026-12-08`):** Ready for Episode 6 once user supplies source strips/images.
- **Note on Engine Optimization (`src/core/lib.js`):** Ambient dark blurred backdrop (`img._amb`) cached once per plate in `drawPlate()` + 4-way pipelined HTTP `POST` cuts WebView frame capture nearly in half with identical visual output (synced to GitHub repo `acc6964`).
