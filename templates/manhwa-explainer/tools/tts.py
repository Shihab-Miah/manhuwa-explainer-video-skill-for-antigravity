"""Narration + exact word timings using edge-tts WordBoundary + resilient cache + ffmpeg + numpy/scipy."""
import argparse, asyncio, hashlib, json, re, subprocess, tempfile
from difflib import SequenceMatcher
from pathlib import Path
import edge_tts
import numpy as np
from scipy.io import wavfile

SR = 24000
norm = lambda w: re.sub(r"[^\w\u0900-\u097F']+", "", w.lower()).replace("_", "")


def trim_audio(x, thr=0.008):
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx):
        return x, 0.0
    a = max(0, idx[0] - int(0.015 * SR))
    b = min(len(x), idx[-1] + int(0.03 * SR))
    return x[a:b], a / SR


async def synth_sentence(text: str, voice: str, rate: str, mp3_path: Path, cache_dir: Path, pitch: str = "+0Hz"):
    key = hashlib.sha1(f"{voice}|{rate}|{pitch}|{text}".encode("utf-8")).hexdigest()[:16]
    c_mp3 = cache_dir / f"{key}.mp3"
    c_evt = cache_dir / f"{key}.json"
    if c_mp3.exists() and c_evt.exists() and c_mp3.stat().st_size > 1000:
        mp3_path.write_bytes(c_mp3.read_bytes())
        return json.loads(c_evt.read_text())

    last_err = None
    for attempt in range(6):
        use_pitch = pitch if attempt < 4 else "+0Hz"
        try:
            comm = edge_tts.Communicate(text, voice, rate=rate, pitch=use_pitch, boundary="WordBoundary")
            events = []
            with open(mp3_path, "wb") as f:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        events.append([
                            chunk["text"],
                            chunk["offset"] / 10_000_000.0,
                            (chunk["offset"] + chunk["duration"]) / 10_000_000.0,
                        ])
            if mp3_path.stat().st_size > 1000:
                c_mp3.write_bytes(mp3_path.read_bytes())
                c_evt.write_text(json.dumps(events))
                await asyncio.sleep(0.55)
                return events
        except Exception as e:
            last_err = e
            await asyncio.sleep(1.5 * (attempt + 1))
    raise last_err


def mp3_to_pcm(mp3_path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(mp3_path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def align_words(script_words, heard, t0, t1):
    a = [norm(w) for w in script_words]
    b = [norm(h[0]) for h in heard]
    times = [None] * len(a)
    for blk in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = (heard[blk.b + k][1], heard[blk.b + k][2])
    i = 0
    while i < len(a):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(a) and times[j] is None:
            j += 1
        lo = times[i - 1][1] if i > 0 else t0
        hi = times[j][0] if j < len(a) else t1
        if hi <= lo:
            hi = lo + 0.05 * (j - i)
        lens = [max(1, len(a[k])) for k in range(i, j)]
        tot = sum(lens)
        c = lo
        for k, ln in zip(range(i, j), lens):
            d = (hi - lo) * ln / tot
            times[k] = (c, c + d * 0.9)
            c += d
        i = j
    return times


async def run(proj: Path):
    S = json.loads((proj / "script.json").read_text())
    voice = S.get("voice", "en-US-ChristopherNeural")
    rate = S.get("rate", "+2%")
    pitch = S.get("pitch", "+0Hz")

    groups, cur = [], []
    for i, ln in enumerate(S["lines"]):
        cur.append(i)
        if re.search(r'[.?!\u0964]["\')]*$', ln["text"].strip()) or ln.get("break") or i == len(S["lines"]) - 1:
            groups.append(cur)
            cur = []

    out = [np.zeros(int(S.get("lead", 0.4) * SR))]
    t = len(out[0]) / SR
    lines_out = [None] * len(S["lines"])
    words_out = []
    cache_dir = proj / "data/tts_cache"
    cache_dir.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as td:
        td_path = Path(td)
        for gi, g in enumerate(groups):
            sent_text = " ".join(S["lines"][i]["text"] for i in g)
            mp3 = td_path / f"g{gi}.mp3"
            heard_raw = await synth_sentence(sent_text, voice, rate, mp3, cache_dir, pitch)
            pcm_full = mp3_to_pcm(mp3)
            x, trim_off = trim_audio(pcm_full)
            dur_s = len(x) / SR

            heard = []
            for w, ws, we in heard_raw:
                s_rel = max(0.0, ws - trim_off)
                e_rel = min(dur_s, max(s_rel + 0.02, we - trim_off))
                heard.append((w, s_rel, e_rel))

            toks = [(w, i) for i in g for w in S["lines"][i]["text"].split() if norm(w)]
            aligned = align_words([w for w, _ in toks], heard, 0.0, dur_s)

            g_words = []
            for (w, li), (ws, we) in zip(toks, aligned):
                g_words.append({"w": w, "line": li, "s": round(t + ws, 3), "e": round(t + we, 3)})

            for j, li in enumerate(g):
                lw = [w for w in g_words if w["line"] == li]
                prev_end = t if j == 0 else lines_out[g[j - 1]]["end"]
                if j < len(g) - 1:
                    next_lw = [w for w in g_words if w["line"] == g[j + 1]]
                    cut_pt = (lw[-1]["e"] + next_lw[0]["s"]) / 2.0
                else:
                    cut_pt = t + dur_s
                lines_out[li] = {
                    "i": li, "text": S["lines"][li]["text"],
                    "start": round(prev_end, 3), "end": round(cut_pt, 3),
                }
                print(f"{li:2d} {lines_out[li]['start']:6.2f}-{lines_out[li]['end']:6.2f}  {S['lines'][li]['text']}")

            words_out.extend(g_words)
            gap = np.zeros(int(float(S["lines"][g[-1]].get("gap", S.get("gap", 0.28))) * SR))
            out.extend([x, gap])
            t += (len(x) + len(gap)) / SR

    outro = np.zeros(int(float(S.get("outro", 1.8)) * SR))
    out.append(outro)
    y = np.concatenate(out)
    y = y / (np.abs(y).max() + 1e-9) * 0.9

    (proj / "data").mkdir(exist_ok=True)
    wavfile.write(proj / "data/narration.wav", SR, (y * 32767).astype(np.int16))
    dur = len(y) / SR
    (proj / "data/lines.json").write_text(
        json.dumps({"duration": round(dur, 3), "voice": voice, "rate": rate, "lines": lines_out}, indent=2)
    )
    (proj / "data/words.json").write_text(json.dumps(words_out, indent=1))
    (proj / "data/words.txt").write_text(
        "\n".join(f"{w['s']:7.2f} {w['e']:7.2f}  L{w['line']:<2d} {w['w']}" for w in words_out)
    )
    print(f"\ndata/narration.wav ({dur:.2f} s, {voice} {rate}), {len(words_out)} words")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("project", default=".")
    args = ap.parse_args()
    asyncio.run(run(Path(args.project)))
