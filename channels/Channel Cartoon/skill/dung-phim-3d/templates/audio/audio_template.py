# SFX + music for an sp3d film. Picture is LOCKED first; every event is keyed to a picture frame (30 fps).
# Edit only the EVENTS and MUSIC sections. Run: python3 audio.py  -> sfx.wav, music.wav (44.1 kHz). Then: bash mix.sh
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 44100; TOT = json.load(open("timeline.json"))["total"]; F = lambda f: f / 30
rng = np.random.default_rng(11)
sfx = np.zeros(int(TOT * SR), dtype=np.float32)
def put(t, x, g=1.0):
    i = int(t * SR); n = min(len(x), len(sfx) - i)
    if n > 0 and i >= 0: sfx[i:i + n] += (x[:n] * g).astype(np.float32)
tt = lambda d: np.arange(int(d * SR)) / SR
def env(d, a=0.005, k=6): t = tt(d); return np.minimum(1, t / a) * np.exp(-k * t)
def bp(x, lo, hi): return signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
def lp(x, f): return signal.sosfilt(signal.butter(2, f, "lp", fs=SR, output="sos"), x)
def fade(d, a=0.3, b=0.3): t = tt(d); return np.minimum(1, t / a) * np.minimum(1, (d - t) / b)
# ---- library (all synthesized, no licences needed) ----
def whoosh(d=0.35, lo=300, hi=3200): return bp(rng.standard_normal(int(d * SR)), lo, hi) * np.sin(np.pi * tt(d) / d) ** 2 * 0.6   # cuts, fast moves
def thud(): t = tt(0.35); return np.sin(2 * np.pi * (90 - 40 * t / 0.35) * t) * np.exp(-12 * t)                                    # camera kick, impact
def shimmer(d):                                                                                                                     # power building
    t = tt(d); y = sum(np.sin(2 * np.pi * f * t * (1 + 0.6 * t / d)) * 0.18 for f in (1320, 1980, 2640, 3300))
    return (y + bp(rng.standard_normal(len(t)), 3000, 9000) * 0.25) * (t / d) ** 1.2 * fade(d, 0.2, 0.25)
def hum(d, f0=70, f1=140): t = tt(d); ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / d) ** 2) / SR; return (np.sin(ph) + 0.5 * np.sin(2 * ph)) * fade(d, 0.4, 0.4) * 0.7
def zap(): d = 0.6; t = tt(d); return bp(rng.standard_normal(len(t)), 800, 7000) * np.exp(-8 * t) + signal.sawtooth(2 * np.pi * 110 * t) * np.exp(-6 * t) * 0.4
def step(): t = tt(0.12); return (lp(rng.standard_normal(len(t)), 900) * 1.6 + np.sin(2 * np.pi * 120 * t) * 0.6) * np.exp(-38 * t)   # footstep
def fwoomp(): d = 0.9; t = tt(d); return lp(rng.standard_normal(len(t)), 1000) * 1.6 * np.minimum(1, t / 0.04) * np.exp(-3.5 * t) + np.sin(2 * np.pi * 60 * t) * np.exp(-5 * t) * 0.6
def flick(): d = 0.25; t = tt(d); return bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-14 * t) * 0.8
def crackle(d): n = np.zeros(int(d * SR)); i = rng.integers(0, len(n), int(d * 30)); n[i] = rng.uniform(0.2, 0.8, len(i)); return signal.sosfilt(signal.butter(2, 1800, "hp", fs=SR, output="sos"), n) * fade(d, 0.3, 0.4)
def gasp(): d = 0.4; t = tt(d); return bp(rng.standard_normal(len(t)), 600, 2600) * np.sin(np.pi * t / d) * 0.7
def clap(d): n = np.zeros(int(d * SR)); i = rng.integers(0, len(n), int(d * 22)); n[i] = rng.uniform(0.4, 1, len(i)); return bp(n, 900, 4200) * 3.0 * fade(d, 0.1, 0.5)
def cheer(d): t = tt(d); return bp(rng.standard_normal(len(t)), 300, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.8 * t)) * fade(d, 0.3, 0.8) * 0.8
def beep(): t = tt(0.16); return np.sign(np.sin(2 * np.pi * 3100 * t)) * 0.35 * fade(0.16, 0.005, 0.01)
def roomtone(d, f=300): return lp(rng.standard_normal(int(d * SR)), f) * 0.05 * fade(d, 0.5, 0.2)
def ticktock(d):
    y = np.zeros(int(d * SR))
    for k in range(int(d)): x = np.sin(2 * np.pi * (1800 if k % 2 else 1500) * tt(0.03)) * env(0.03, 0.001, 120); i = int(k * SR); y[i:i + len(x)] += x
    return y * 0.25
def birds(d):
    y = np.zeros(int(d * SR))
    for k in range(int(d * 1.3)):
        t0 = rng.uniform(0, d - 0.4); dd = 0.12; t = tt(dd); f = 3200 + 900 * np.sin(2 * np.pi * 9 * t); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dd) * 0.3
        i = int(t0 * SR); y[i:i + len(x)] += x
    return y
def footsteps(shot_a, frames, cycle_f=36):  # heel strikes of the engine gait: phase 0.25 / 0.75 of each cycle
    k = 0
    while (0.25 + 0.5 * k) * cycle_f <= frames: put(F(shot_a + (0.25 + 0.5 * k) * cycle_f), step(), 0.5); k += 1

# ================= EVENTS (edit) — one line per thing that happens on screen, frame numbers from the story file =================
put(0.0, roomtone(TOT), 1.0)
# put(F(<cut frame>) - 0.08, whoosh(0.3), 0.3)        # every cut
# footsteps(<walk shot a>, <walk frames>)            # every walk
# put(F(<kick frame>), thud(), 0.8)                  # every camera kick
# =================================================================================================================================
sf.write("sfx.wav", np.clip(sfx / max(1, np.abs(sfx).max()), -1, 1), SR)

# ================= MUSIC (edit chords/bpm/mood) — original, synthesized; soft, ducked under the voice by mix.sh =================
bpm = 104; beat = 60 / bpm; chords = [(174.61, [0, 4, 7]), (261.63, [0, 4, 7]), (146.83, [0, 3, 7]), (233.08, [0, 4, 7])]  # F C Dm Bb
mus = np.zeros(len(sfx), dtype=np.float32)
def note(t, f, d, g, bright=0.3):
    x = (np.sin(2 * np.pi * f * tt(d)) + bright * np.sin(2 * np.pi * f * 2 * tt(d)) + 0.1 * np.sin(2 * np.pi * f * 3 * tt(d))) * env(d, 0.003, 7) * g
    i = int(t * SR); n = min(len(x), len(mus) - i)
    if n > 0: mus[i:i + n] += x[:n].astype(np.float32)
t = 0.0; bar = 0
while t < TOT:
    root, iv = chords[bar % 4]
    for k in range(8): f = root * 2 ** ((iv[k % 3] + (12 if k % 4 == 3 else 0)) / 12); note(t + k * beat / 2, f * 2, beat * 0.7, 0.14)
    note(t, root / 2, beat * 1.6, 0.26, 0.1); note(t + 2 * beat, root / 2 * 1.5, beat * 1.6, 0.2, 0.1)
    t += 4 * beat; bar += 1
mus *= np.minimum(1, np.arange(len(mus)) / (SR * 0.8)) * np.minimum(1, (len(mus) - np.arange(len(mus))) / (SR * 1.2))
sf.write("music.wav", np.clip(mus / max(1, np.abs(mus).max()), -1, 1), SR)
print("ok", TOT)
