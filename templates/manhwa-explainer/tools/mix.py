"""Dungeon Odyssey Ep 1 (Hindi + English Subtitles) Rich Context-Aware Audio Mixer."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
SR = 48000
rng = np.random.default_rng(202)
cj = json.loads((P / "data/cues.json").read_text())
DUR = float(cj["duration"])
N = int(DUR * SR) + SR // 10
META = cj.get("meta", {})
T_GUN = float(META.get("gunAt", 45.0))
T_APE = float(META.get("apeAt", 70.0))
T_FIGHT = float(META.get("fightAt", 78.0))
T_CALM = float(META.get("calmAt", 102.0))
T_FALL = float(META.get("fallAt", 118.0))
T_END = float(META.get("endAt", 132.0))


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


# ---------- Diverse Scene-Specific Transitions & SFX ----------
def swishDeep(d=0.45, **_):
    n = noise(d)
    lo = lp(n, 380)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 1.6
    return lo * k / (np.abs(lo).max() + 1e-9) * 0.65


def riser(d=1.2, **_):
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


def celloLow(d=1.6, **_):
    t = tt(d)
    sig = (
        np.sin(2 * np.pi * 65.41 * t) * 0.7
        + np.sin(2 * np.pi * 130.81 * t) * 0.35
        + np.sin(2 * np.pi * 196.0 * t) * 0.15
    )
    return lp(sig, 850) * env(len(t), 0.12, 2.2)


def zap(**_):
    t = tt(0.38)
    arc = (sweep(620, 2600, 0.38) * 0.6 + bp(noise(0.38), 1800, 4800) * 0.5) * env(len(t), 0.002, 7.5)
    return np.tanh(arc * 1.4)


def bloodSlash(**_):
    d = 0.34
    t = tt(d)
    whip = sweep(3100, 390, d) * env(len(t), 0.002, 8)
    air = bp(noise(d), 1400, 4800) * env(len(t), 0.002, 9)
    wet = lp(noise(0.22), 700) * env(int(0.22 * SR), 0.01, 10) * 0.45
    x = whip * 0.5 + air * 0.75
    x[int(0.08 * SR) : int(0.08 * SR) + len(wet)] += wet
    return x


def stoneGrind(d=1.1, **_):
    n = lp(noise(d), 260) * env(int(d * SR), 0.08, 2.5)
    rum = np.sin(2 * np.pi * (46 + 8 * np.sin(2 * np.pi * 7 * tt(d))) * tt(d)) * 0.6
    return np.tanh(n * 0.9 + rum) * env(int(d * SR), 0.05, 2.2)


def nagaBell(**_):
    t = tt(2.1)
    b = (
        np.sin(2 * np.pi * 293.66 * t) * 0.65
        + np.sin(2 * np.pi * 587.33 * t) * 0.35
        + np.sin(2 * np.pi * 812.0 * t) * 0.25
        + np.sin(2 * np.pi * 73.42 * t) * 0.45
    )
    return lp(b, 3200) * env(len(t), 0.006, 2.8)


def slam(**_):
    d = 0.55
    t = tt(d)
    x = np.sin(2 * np.pi * (54 + 68 * np.exp(-t * 24)) * t) * env(len(t), 0.002, 5.5)
    return np.tanh(1.7 * (x + lp(noise(d), 1500) * env(len(t), 0.001, 8) * 0.7)) * 0.9


def thud(**_):
    d = 0.4
    t = tt(d)
    return np.sin(2 * np.pi * (62 + 40 * np.exp(-t * 26)) * t) * env(len(t), 0.002, 6.5)


def gun(**_):
    d = 0.35
    x = lp(noise(d), 2600) * env(int(d * SR), 0.001, 10)
    return np.tanh(2.2 * x) * 0.85


def roar(**_):
    d = 0.9
    t = tt(d)
    low = np.sin(2 * np.pi * (76 - 24 * t / d) * t + np.sin(2 * np.pi * 21 * t) * 1.4)
    gr = lp(noise(d), 650) * 0.7
    return np.tanh(1.6 * (low * 0.7 + gr)) * env(len(t), 0.04, 3.0)


def blade(**_):
    d = 0.42
    t = tt(d)
    return (np.sin(2 * np.pi * 2250 * t) + 0.5 * np.sin(2 * np.pi * 3420 * t)) * env(len(t), 0.002, 7.5) * 0.65


def crack(**_):
    d = 0.95
    n = lp(noise(d), 600) * env(int(d * SR), 0.01, 3.5)
    sh = bp(noise(d), 800, 2600) * (rng.random(int(d * SR)) < 0.016) * 2.8
    return np.tanh(lp(n + sh * 0.5, 2800))


def crunch(**_):
    d = 0.45
    x = bp(noise(d), 450, 2200) * env(int(d * SR), 0.002, 7)
    sub = np.sin(2 * np.pi * 72 * tt(d)) * env(int(d * SR), 0.002, 8)
    return np.tanh(1.8 * (x * 0.8 + sub * 0.6))


def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.15, 56), np.zeros(int(0.08 * SR)), one(0.18, 50) * 0.75])
    return lp(x, 280)


FX = dict(
    swishDeep=swishDeep, riser=riser, shutter=shutter, footsteps=footsteps,
    celloLow=celloLow, zap=zap, bloodSlash=bloodSlash, stoneGrind=stoneGrind, nagaBell=nagaBell,
    slam=slam, thud=thud, gun=gun, roar=roar, blade=blade, crack=crack, crunch=crunch, heartbeat=heartbeat,
)
LEVEL = dict(
    swishDeep=-17, riser=-13, shutter=-12, footsteps=-14,
    celloLow=-14, zap=-11, bloodSlash=-9, stoneGrind=-11, nagaBell=-12,
    slam=-9, thud=-10, gun=-11, roar=-9, blade=-13, crack=-10, crunch=-10, heartbeat=-8,
    ear_step_stone=-13, ear_rock_crack=-10, ear_door_thud=-11, ear_breath_rise=-12,
    ear_whoosh_fast=-14, ear_blade_shine=-12, ear_ui_tick=-15, ear_heavy_drop=-9,
    ear_thunder_bed=-16,
)


# ---------- Dynamic Evolving Scene Ambience ----------
def build_ambience():
    t = np.arange(N) / SR
    amb = np.zeros(N)
    # 1. War battle distant muffled rumbles (0 .. 18s)
    war_wind = lp(rng.standard_normal(N), 180) * (t < 19.0).astype(float) * 0.42
    amb += war_wind
    # 2. Tunnel exploration echoes + drops (19s .. T_CALM and T_FALL .. DUR)
    tunnel = lp(rng.standard_normal(N), 240) * ((t >= 19.0) & ((t < T_CALM) | (t >= T_FALL))).astype(float) * 0.34
    amb += tunnel
    for dt in np.arange(20.0, T_GUN, 2.2):
        idx = int((dt + rng.uniform(-0.2, 0.2)) * SR)
        d_len = int(0.12 * SR)
        if 0 <= idx and idx + d_len < N:
            amb[idx : idx + d_len] += sweep(950, 1480, 0.12) * env(d_len, 0.002, 10) * 0.22
    # 3. Eerie near-silent room tone during emotional cold argument (T_CALM .. T_FALL) -> dramatic pause!
    quiet = lp(rng.standard_normal(N), 140) * ((t >= T_CALM) & (t < T_FALL)).astype(float) * 0.12
    amb += quiet
    return amb / (np.abs(amb).max() + 1e-9)


def build_music():
    t = np.arange(N) / SR
    x = np.sin(2 * np.pi * 55.0 * t) * 0.42 + np.sin(2 * np.pi * 82.41 * t) * 0.20
    beat = 60 / 102
    pluck = lambda f, d=0.75: (np.sin(2 * np.pi * f * tt(d)) + 0.3 * np.sin(2 * np.pi * f * 2 * tt(d))) * env(int(d * SR), 0.005, 5.5)

    dark_seq = [110.0, 130.81, 146.83, 130.81, 110.0, 155.56, 146.83, 123.47]
    fight_seq = [110.0, 110.0, 164.81, 155.56, 110.0, 174.61, 164.81, 146.83]

    for k in range(int(DUR / (beat * 0.5))):
        ct = k * beat * 0.5
        i = int(ct * SR)
        if T_GUN <= ct < T_CALM:
            seq, gain = fight_seq, 0.38 if ct >= T_FIGHT else 0.31
        elif T_CALM <= ct < T_FALL:
            # Drop intensity during tense quiet dialogue!
            seq, gain = dark_seq, 0.16
        else:
            seq, gain = dark_seq, 0.26
        pg = pluck(seq[k % len(seq)]) * (gain if k % 2 == 0 else gain * 0.55)
        if i + len(pg) < N:
            x[i : i + len(pg)] += pg

    x = lp(x, 2500)
    fade = np.ones(N)
    fo = int(1.4 * SR)
    fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade


def load_audio(f):
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(f), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def load_audio_mono(f: Path) -> np.ndarray:
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(f), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(out, dtype=np.float32).astype(np.float64)


def load_earshot_cache() -> dict:
    cache = {}
    root = P.resolve()
    for d in (root.parent / "sfx_bank", root / "data/earshot_sfx"):
        if d.is_dir():
            for wf in d.glob("*.wav"):
                cache[f"ear_{wf.stem}"] = load_audio_mono(wf)
    return cache


earshot_cache = load_earshot_cache()


mix = np.zeros((N, 2))
vf = P / "data/narration.wav"
voice = None
if vf.exists():
    v = load_audio(vf)[:N]
    voice = np.zeros((N, 2))
    voice[: len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12)
    voice *= db(-18.0) / rms
    mix += voice

duck = np.ones(N)
if voice is not None:
    lev = np.abs(voice.mean(1))
    lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev)
    lev /= lev.max() + 1e-9
    duck = 1 - 0.56 * np.clip(lev * 3, 0, 1)

m = build_music()
mix += np.stack([m, m], 1) * db(-23.0) * duck[:, None]

amb = build_ambience()
mix += np.stack([amb, amb * 0.95], 1) * db(-25.0) * duck[:, None]

ear_count = 0
for c in cj["cues"]:
    ctype = c["type"]
    if ctype in earshot_cache:
        x = earshot_cache[ctype].copy()
        ear_count += 1
    elif ctype in FX:
        x = FX[ctype](**({"d": c["dur"]} if c.get("dur") else {}))
    else:
        continue
    tgt_db = LEVEL.get(ctype, -12)
    x = x * db(tgt_db) * c.get("gain", 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c["t"] * SR)
    n = min(len(x), N - i)
    if n > 0 and i >= 0:
        mix[i : i + n, 0] += x[:n]
        mix[i : i + n, 1] += x[:n]

mix = np.tanh(mix * 1.15) / 1.15
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / "data/mix.wav", SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · hybrid ({len(cj['cues'])} cues, {ear_count} earshot stems)")
