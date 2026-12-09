"""Solo Farming In The Tower Ep 1 — Hindi narration + multi-color English subtitles audio mixer."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
SR = 48000
rng = np.random.default_rng(2024)
cj = json.loads((P / "data/cues.json").read_text())
DUR = float(cj["duration"])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2):
    b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def bp(x, f0, f1, o=2):
    b, a = signal.butter(o, [f0 / (SR / 2), min(f1, SR / 2 - 100) / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


def db(x):
    return 10 ** (x / 20)


def tt(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=None):
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    rest = n - na
    e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1
    return e


def sweep(f0, f1, d):
    t = tt(d)
    f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def noise(d):
    return rng.standard_normal(int(d * SR))


# ---------- Scene-appropriate SFX for Solo Farming (farming/comedy tone) ----------
def swishDeep(d=0.45, **_):
    n = noise(d)
    lo = lp(n, 380)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 1.6
    return lo * k / (np.abs(lo).max() + 1e-9) * 0.65


def riser(d=1.0, **_):
    t = tt(d)
    k = np.linspace(0, 1, len(t)) ** 2
    s = np.sin(2 * np.pi * np.cumsum(70 + 190 * k) / SR) * k
    air = bp(noise(d), 400, 1800) * k * 0.45
    return np.tanh(s * 0.8 + air) * env(len(t), 0.08, 1.2)


def shutter(**_):
    c1 = bp(noise(0.035), 1400, 4800) * env(int(0.035 * SR), 0.001, 14)
    c2 = bp(noise(0.035), 1100, 3800) * env(int(0.035 * SR), 0.001, 14)
    out = np.zeros(int(0.14 * SR))
    out[: len(c1)] += c1
    out[int(0.065 * SR) : int(0.065 * SR) + len(c2)] += c2 * 0.8
    return out


def footsteps(**_):
    out = np.zeros(int(0.95 * SR))
    for st in [0.02, 0.34, 0.66]:
        step = lp(noise(0.11), 550) * env(int(0.11 * SR), 0.003, 9) * 0.7
        gr = bp(noise(0.08), 900, 2600) * env(int(0.08 * SR), 0.002, 11) * 0.35
        i = int(st * SR)
        out[i : i + len(step)] += step
        out[i : i + len(gr)] += gr
    return out


def chime(**_):
    t = tt(1.0)
    b = np.sin(2 * np.pi * 523.25 * t) * 0.6 + np.sin(2 * np.pi * 783.99 * t) * 0.35
    return lp(b, 4000) * env(len(t), 0.006, 2.5)


def pop(**_):
    t = tt(0.25)
    return np.sin(2 * np.pi * 900 * t) * env(len(t), 0.001, 8) * 0.6


def crunch(**_):
    d = 0.45
    x = bp(noise(d), 450, 2200) * env(int(d * SR), 0.002, 7)
    sub = np.sin(2 * np.pi * 72 * tt(d)) * env(int(d * SR), 0.002, 8)
    return np.tanh(1.8 * (x * 0.8 + sub * 0.6))


def slurp(**_):
    t = tt(0.4)
    return (np.sin(2 * np.pi * 400 * t) * np.exp(-t * 12)) * env(len(t), 0.001, 6) * 0.5


def thud(**_):
    d = 0.4
    t = tt(d)
    return np.sin(2 * np.pi * (62 + 40 * np.exp(-t * 26)) * t) * env(len(t), 0.002, 6.5)


FX = dict(
    swishDeep=swishDeep, riser=riser, shutter=shutter, footsteps=footsteps,
    chime=chime, pop=pop, crunch=crunch, slurp=slurp, thud=thud,
)
LEVEL = dict(
    swishDeep=-17, riser=-13, shutter=-12, footsteps=-14,
    chime=-13, pop=-10, crunch=-10, slurp=-11, thud=-10,
)


# ---------- Dynamic evolving ambience: farm/tower (light, whimsical) ----------
def build_ambience():
    t = np.arange(N) / SR
    amb = np.zeros(N)
    # 1. Gentle tower wind + distant birds
    wind = lp(rng.standard_normal(N), 160) * 0.30
    amb += wind
    # 2. Soft bubbling water / farm ambience
    for dt in np.arange(2.0, DUR, 3.0):
        idx = int((dt + rng.uniform(-0.2, 0.2)) * SR)
        d_len = int(0.35 * SR)
        if 0 <= idx and idx + d_len < N:
            amb[idx : idx + d_len] += sweep(600, 900, 0.35) * env(d_len, 0.003, 8) * 0.18
    # 3. Occasional soft chime
    for dt in np.arange(5.0, DUR, 9.0):
        idx = int((dt + rng.uniform(-0.3, 0.3)) * SR)
        d_len = int(1.0 * SR)
        if 0 <= idx and idx + d_len < N:
            amb[idx : idx + d_len] += chime() * 0.35
    return amb / (np.abs(amb).max() + 1e-9)


def build_music():
    t = np.arange(N) / SR
    x = np.sin(2 * np.pi * 65.0 * t) * 0.35 + np.sin(2 * np.pi * 87.31 * t) * 0.18
    beat = 60 / 100
    pluck = lambda f, d=0.8: (np.sin(2 * np.pi * f * tt(d)) + 0.3 * np.sin(2 * np.pi * f * 2 * tt(d))) * env(int(d * SR), 0.005, 5.0)
    seq = [98.0, 110.0, 130.81, 110.0, 98.0, 123.47, 130.81, 110.0]
    for k in range(int(DUR / (beat * 0.5))):
        ct = k * beat * 0.5
        i = int(ct * SR)
        pg = pluck(seq[k % len(seq)]) * 0.24
        if i + len(pg) < N:
            x[i : i + len(pg)] += pg
    x = lp(x, 2500)
    fade = np.ones(N)
    fo = int(1.4 * SR)
    fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade


def load_audio_mono(f: Path) -> np.ndarray:
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(f), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(out, dtype=np.float32).astype(np.float64)


def load_audio(f):
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(f), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64)


mix = np.zeros((N, 2))
vf = P / "data/narration.wav"
voice = None
if vf.exists():
    v = load_audio(vf)[:N]
    voice = np.zeros((N, 2))
    voice[: len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12)
    voice *= db(-16.0) / rms
    mix += voice

duck = np.ones(N)
if voice is not None:
    lev = np.abs(voice.mean(1))
    lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev)
    lev /= lev.max() + 1e-9
    duck = 1 - 0.50 * np.clip(lev * 3, 0, 1)

m = build_music()
mix += np.stack([m, m], 1) * db(-21.0) * duck[:, None]

amb = build_ambience()
mix += np.stack([amb, amb * 0.95], 1) * db(-24.0) * duck[:, None]

cue_count = 0
for c in cj["cues"]:
    ctype = c["type"]
    fn = FX.get(ctype)
    if not fn:
        continue
    x = fn(**({"d": c["dur"]} if c.get("dur") else {}))
    tgt_db = LEVEL.get(ctype, -12)
    x = lp(x, 6200) * db(tgt_db) * c.get("gain", 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c["t"] * SR)
    n = min(len(x), N - i)
    if n > 0 and i >= 0:
        mix[i : i + n, 0] += x[:n]
        mix[i : i + n, 1] += x[:n]
        cue_count += 1

mix = np.tanh(mix * 1.18) / 1.18
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / "data/mix.wav", SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · solo-farming-ep1 ({cue_count} cues, farming/comedy tone)")
