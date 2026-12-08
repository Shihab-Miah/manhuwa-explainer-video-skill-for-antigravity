# Conversational Hindi / Hinglish TTS Research & Engineering Guide

## Why Default Hindi TTS Sounds "Sanskritized" and Artificial

Standard global TTS voices (such as Microsoft Azure / Edge-TTS `hi-IN-MadhurNeural`, AWS Polly, or standard Google TTS) are heavily trained on broadcast news, formal literature, and textbook Hindi corpora. That creates **two failure modes** for modern YouTube/Reels anime & manhwa explainers:

1. **Vocabulary Mismatch (Formal Shuddh / Sanskrit Bias):**
   - Words like *पाताल* (paataal), *इंसानियत* (insaaniyat), *अमानवीय* (amaanviya), *चेतावनी अनसुनी* (chetaavni ansuni), *प्राचीन वेदी* (praacheen vedi), *सिंहासन* (singhaasan), and *बेरहमी* sound like a formal historical audiobook—**not** how modern Indian creators actually narrate manhwa recaps.
2. **Mixed-Script Breakdown vs. Romanized Mispronunciation:**
   - Pure English Indian voices (e.g., `en-IN-PrabhatNeural`) silently skip or choke on Devanagari text.
   - Conversely, feeding pure **Romanized Hindi** (`"saalon tak humans ne war ladi"`) into `hi-IN-MadhurNeural` causes awkward phonetic guesswork (`"ladi"` pronounced like "lady", `"war"` mis-stressed).

---

## Research Findings: Best Voice Engines for Hinglish

| Tool / Model | Hinglish Quality | Pros & Cons | Best Fit |
|---|---|---|---|
| **Sarvam AI (`Bulbul` v3/v4)** | Exceptional (native code-switching) | Trained specifically on modern conversational Indian phone/creator speech; seamlessly handles embedded English words without weird accents. Requires paid API key (with starter credits). | Production commercial SaaS / funded channels |
| **AI4Bharat (`Indic-Parler-TTS` / `IndicF5`)** | High (prompt-steerable) | IIT Madras open-source models supporting style prompts (*"casual enthusiastic Indian speaker"*) + `IndicXlit` normalization. Requires GPU hosting (Colab/T4). | Self-hosted GPU pipelines |
| **`edge-tts` (`hi-IN-MadhurNeural`) + Code-Switched Script Tuning** | Strong when scripted correctly | **$0, free, runs natively inside Termux Android** with exact millisecond `WordBoundary` timestamps—**as long as you feed it Code-Switched Devanagari + Latin script**. | Zero-budget local Termux & automated agent workflows |

---

## Exact Formula That Makes `hi-IN-MadhurNeural` Sound Like a Modern Indian Creator

Tested directly via audio playback on `edge-tts`:

### Rule 1: Code-Switch Devanagari Hindi + True English Words
Keep everyday Hindi grammar, pronouns, connectives, and casual verbs in **Devanagari**, while leaving **modern English loanwords in plain Latin script**! `hi-IN-MadhurNeural` switches smoothly into natural Indian-English pronunciation for English nouns/verbs without mispronouncing Hindi words:
- **Robotic / Formal (Avoid):**  
  *"अमानवीय ताकत के साथ बाहर आने पर दुनिया ने उन्हें डंजन बेबी नाम दिया।"*
- **Natural Conversational Hinglish (Use):**  
  *"इनके पास insane superhuman power थी, इसलिए लोगों ने इन्हें Dungeon Babies नाम दिया।"*

- **Robotic / Formal (Avoid):**  
  *"उसकी चेतावनी अनसुनी करके घमंडी गार्ड्स ने अंधाधुंध गोलियां चला दीं।"*
- **Natural Conversational Hinglish (Use):**  
  *"पर overconfident guards ने उसकी एक नहीं सुनी, और सीधा firing शुरू कर दी।"*

### Rule 2: Conversational Vocabulary Swaps
| Avoid (Too Formal / Textbook) | Use Instead (Natural Spoken Hinglish) |
|---|---|
| इंसानियत / मानव जाति | humans / लोग |
| पाताल / गहराई | underground / नीचे / dark depths |
| अनाथ बच्चे / अमानवीय शक्ति | छोटे बच्चे / insane power |
| चेतावनी अनसुनी की | उसकी एक नहीं सुनी / warning ignore की |
| घमंडी / अभिमानी | overconfident / लालची |
| अंधाधुंध / गोलियां बरसाईं | सीधा firing शुरू कर दी |
| बेरहमी से जवाब दिया | cold होकर जवाब दिया |
| प्राचीन सांप वेदी | पुराना snake altar |
| सिंहासन / ऐलान किया | throne / मालिक चुन लिया |

### Rule 3: Punctuation & Prosody Tuning
- Add subtle energy in `script.json`: `"voice": "hi-IN-MadhurNeural"`, `"rate": "+7%"`, `"pitch": "+2Hz"`.
- **Avoid `"..."` (ellipses)** inside `edge-tts`—it forces awkward 1-second newsreader gaps. Use crisp **commas `,`** and natural exclamation/question marks (`!`, `?`, `।`) for tight breath pauses.
- Keep sentences short (`8–15` words per cut) and match the number of spoken clauses in `text` (split by `,`, `!`, `?`, `।`) **1-to-1** with `|` chunks in `caps` in the exact same spoken order; `src/core/captions.js` anchors each `|` chunk directly to the corresponding spoken word timestamp in `words.json` (with optional `"capAt": [sec, ...]` overrides).

### Rule 4: Edge-TTS `1006` / Cache Reliability
- `tools/tts.py` caches each line by SHA-1 (`voice + rate + pitch + text`) inside `data/tts_cache/`, inserts a `0.55s` delay between uncached API calls, and retries up to 6 times with exponential backoff (falling back to `+0Hz` pitch on final attempts) to eliminate intermittent Microsoft WebSocket `ConnectionClosedBeforeAudio (1006)` drops.
- Prefer starting sentences with everyday Devanagari words/interjections (e.g., `"अरे shoot मत करना,"` instead of leading bare English words before Devanagari) when combining high-punctuation exclamations across scripts.

### Rule 5: Trap English Loanwords & Lexical Hygiene (Always Listen Before Encoding!)
- Always extract preview slices from `data/narration.wav` and actually listen via `read_file` before running a 4,000-frame encode.
- English words whose silent/irregular spelling tricks `hi-IN-MadhurNeural`'s Devanagari letter-to-sound engine (for example `"dungeons"` -> mispronounced as *"daan-jians"*) should be written phonetically (`डंजन` / `डंजन्स` / `डंजन बेबीज़`), whereas words it handles crisply (`humans`, `underground`, `war`, `guards`, `overconfident`, `firing`, `floor`, `camera`, `speed`, `hidden labyrinth`, `snake altar`, `throne`) stay in crisp Latin script.
- Watch out for subtle formal phrasing slipping into fast scripts: swap `नाग सिंहासन` -> `नागा थ्रोन`, `ऐलान किया` -> `कहा` / `बोल पड़ा`, `गैरहाज़िरी` -> `मेरे जाने के बाद`, `अकेला टाइम` -> `अकेले रहना`, and `सांसें थम गईं` -> `हालत खराब हो गई`.
