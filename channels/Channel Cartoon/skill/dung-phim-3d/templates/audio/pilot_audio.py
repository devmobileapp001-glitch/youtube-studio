# SFX + music for the Spk pilot. Every event is keyed to a picture frame (30 fps) from Spk.tsx, picture is locked.
import numpy as np, soundfile as sf
from scipy import signal
SR = 44100; TOT = 21.0; F = lambda f: f / 30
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
def whoosh(d=0.35, lo=300, hi=3200): return bp(rng.standard_normal(int(d * SR)), lo, hi) * np.sin(np.pi * tt(d) / d) ** 2 * 0.6
def thud(): t = tt(0.35); return np.sin(2 * np.pi * (90 - 40 * t / 0.35) * t) * np.exp(-12 * t)
def shimmer(d):  # power rising: bright detuned partials + airy noise
    t = tt(d); y = sum(np.sin(2 * np.pi * f * t * (1 + 0.6 * t / d)) * 0.18 for f in (1320, 1980, 2640, 3300))
    return (y + bp(rng.standard_normal(len(t)), 3000, 9000) * 0.25) * (t / d) ** 1.2 * fade(d, 0.2, 0.25)
def hum(d, f0=70, f1=140): t = tt(d); ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / d) ** 2) / SR; return (np.sin(ph) + 0.5 * np.sin(2 * ph)) * fade(d, 0.4, 0.4) * 0.7
def zap(): d = 0.6; t = tt(d); return (bp(rng.standard_normal(len(t)), 800, 7000) * np.exp(-8 * t) + signal.sawtooth(2 * np.pi * 110 * t) * np.exp(-6 * t) * 0.4)
def step(): t = tt(0.12); return (lp(rng.standard_normal(len(t)), 900) * 1.6 + np.sin(2 * np.pi * 120 * t) * 0.6) * np.exp(-38 * t)
def fwoomp(): d = 0.9; t = tt(d); return lp(rng.standard_normal(len(t)), 700 + 1500 * np.exp(-4 * t).mean()) * 1.6 * np.minimum(1, t / 0.04) * np.exp(-3.5 * t) + np.sin(2 * np.pi * 60 * t) * np.exp(-5 * t) * 0.6
def flick(): d = 0.25; t = tt(d); return bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-14 * t) * 0.8
def crackle(d): n = np.zeros(int(d * SR)); i = rng.integers(0, len(n), int(d * 30)); n[i] = rng.uniform(0.2, 0.8, len(i)); return signal.sosfilt(signal.butter(2, 1800, "hp", fs=SR, output="sos"), n) * fade(d, 0.3, 0.4)
def gasp(): d = 0.4; t = tt(d); return bp(rng.standard_normal(len(t)), 600, 2600) * np.sin(np.pi * t / d) * 0.7
def clap(d):
    n = np.zeros(int(d * SR)); i = rng.integers(0, len(n), int(d * 22)); n[i] = rng.uniform(0.4, 1, len(i))
    return bp(n, 900, 4200) * 3.0 * fade(d, 0.1, 0.5)
def cheer(d): t = tt(d); return bp(rng.standard_normal(len(t)), 300, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.8 * t)) * fade(d, 0.3, 0.8) * 0.8
def beep(): t = tt(0.16); return np.sign(np.sin(2 * np.pi * 3100 * t)) * 0.35 * fade(0.16, 0.005, 0.01)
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
# --- shot 1/2: bedroom at night (0-215 f) ---
put(0.0, lp(rng.standard_normal(int(F(215) * SR)), 300) * 0.05 * fade(F(215), 0.5, 0.2))      # room tone
put(0.0, ticktock(F(215)), 0.6)                                                                # wall/bed clock
put(F(28), hum(F(70)), 0.55); put(F(28), shimmer(F(60)), 0.55)                                 # glow builds (power 0->1, f 28-83)
put(F(38), thud(), 0.9); put(F(38), zap(), 0.45)                                               # kick at f 38
put(F(130) - 0.08, whoosh(0.3), 0.35)
put(F(130), hum(F(85), 140, 160), 0.35); put(F(150), zap(), 0.7); put(F(150), thud(), 0.7)    # close-up kick f 150
put(F(150) + 0.05, gasp(), 0.5)
# --- kitchen (215-630 f) ---
put(F(215), lp(rng.standard_normal(int(F(415) * SR)), 400) * 0.05, 1.0)                        # kitchen room tone
put(F(215), birds(F(415)), 0.35)                                                               # birds outside the window
put(F(215) - 0.1, whoosh(0.35, 200, 2400), 0.35)
cyc = 1.2 * 30                                                                                  # gait: heel strikes at phase .25/.75
k = 0
while True:
    fl = (0.25 + 0.5 * k) * cyc
    if fl > 90: break
    put(F(215 + fl), step(), 0.5); k += 1
put(F(305) - 0.08, whoosh(0.3), 0.3); put(F(305) + 0.3, gasp(), 0.25)
put(F(410) - 0.08, whoosh(0.3), 0.3)
put(F(410 + 20), whoosh(0.5, 500, 4000), 0.4)                                                  # hand rises (f 430-448)
put(F(460), flick(), 0.9); put(F(460), fwoomp(), 0.9); put(F(460), thud(), 0.7)                # ignition + kick f 460
for i in range(3): put(F(460 + 22 + i * 12), flick(), 0.7); put(F(460 + 22 + i * 12), fwoomp(), 0.35)   # candles light f 482/494/506
put(F(466), gasp(), 0.6)                                                                       # Max: shock at ig 6
put(F(482), crackle(F(148)), 0.35)
put(F(530) - 0.08, whoosh(0.3), 0.3)
put(F(540), clap(2.2), 0.55); put(F(540), cheer(2.4), 0.4)
for i in range(4): put(19.6 + i * 0.32, beep(), 0.55)                                          # smoke alarm (punchline)
sf.write("sfx.wav", np.clip(sfx / max(1, np.abs(sfx).max()), -1, 1), SR)
# --- music: playful pizzicato-ish bed, 104 bpm, F C Dm Bb, enters soft at night, fuller in the kitchen ---
bpm = 104; beat = 60 / bpm; chords = [(174.61, [0, 4, 7]), (261.63, [0, 4, 7]), (146.83, [0, 3, 7]), (233.08, [0, 4, 7])]
mus = np.zeros(len(sfx), dtype=np.float32)
def note(t, f, d, g, bright=0.3):
    x = (np.sin(2 * np.pi * f * tt(d)) + bright * np.sin(2 * np.pi * f * 2 * tt(d)) + 0.1 * np.sin(2 * np.pi * f * 3 * tt(d))) * env(d, 0.003, 7) * g
    i = int(t * SR); n = min(len(x), len(mus) - i)
    if n > 0: mus[i:i + n] += x[:n].astype(np.float32)
t = 0.0; bar = 0
while t < TOT:
    root, iv = chords[bar % 4]; kit = t >= F(215)
    for k in range(8):
        if not kit and k % 2: continue
        f = root * 2 ** ((iv[k % 3] + (12 if k % 4 == 3 else 0)) / 12); note(t + k * beat / 2, f * 2, beat * 0.7, 0.14 if kit else 0.08)
    note(t, root / 2, beat * 1.6, 0.26 if kit else 0.12, 0.1); note(t + 2 * beat, root / 2 * 1.5, beat * 1.6, 0.2 if kit else 0.1, 0.1)
    if kit:
        for k in range(4): note(t + k * beat + beat / 2, 3000, 0.03, 0.05, 0)                    # light hi-hat tick
    t += 4 * beat; bar += 1
mus *= np.minimum(1, np.arange(len(mus)) / (SR * 0.8)) * np.minimum(1, (len(mus) - np.arange(len(mus))) / (SR * 1.2))
sf.write("music.wav", np.clip(mus / max(1, np.abs(mus).max()), -1, 1), SR)
print("ok")
