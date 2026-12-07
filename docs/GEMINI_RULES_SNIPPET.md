# Global Agent Rules Snippet (`~/.gemini/config/GEMINI.md`)

Add these rules to your AntiGem / Gemini global `GEMINI.md` so any future session follows them automatically:

```markdown
- **Story & Explainer Video Quality**: Match visual style to the genre (for dark manhwa/manga explainers, use clean bubble-free source artwork rather than cartoon doodles). Never vertically over-stretch/over-zoom short wide crops (`< 1400px` height -> frame cleanly inside sharp letterbox/floating panels over a dark textured backdrop with `lanczos` + `unsharp` sharpening and `<= 1.07x` zoom). Do not force fixed duration rules per chapter—cover every key beat so watching equals reading the full chapter while skipping unimportant filler. Use context-specific transitions, ambient noise, music, and SFX (never repeat generic `whoosh` cuts); support Hindi `edge-tts` narration with clause-synced English subtitles when requested; use modern conversational Hinglish (Devanagari verbs/connectives + Latin English words) rather than overly formal Sanskritized Hindi; and **never** add Follow/Part CTAs unless explicitly requested for that chapter.
- **Anti-Compaction Full Handoff**: Before any context compaction or milestone pause in long multi-file builds, write/update a self-contained project handoff manifest (`SERIES_CONTEXT.md` + `BUILD_MANIFEST.md` covering architecture, file paths, exact script/cue schemas, crops, and next steps) plus an `antigem-memory` entry so a fresh or compacted agent restores full code and creative state in one read.
```
