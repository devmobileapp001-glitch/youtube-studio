# engine/sfx.py — THƯ VIỆN ÂM THANH DÙNG CHUNG (SFX tổng hợp + nhạc pad + đặt lời theo cảnh + ducking + xuất wav).
# Dùng:  import sys; sys.path.insert(0, '<engine>'); from sfx import *
#        M = Mix(tổng_giây); M.vo_from_scene('s01.js', offset, 'audio/'); M.put(t, whoosh(...)); M.music_put(t, chord(...)); M.write('out.wav')
import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg, re, os
SR = 48000; rng = np.random.default_rng(7)
def tt(d): return np.arange(int(SR * d)) / SR
def env(n, a, r):
    e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def bp(x, lo, hi): return sg.sosfilt(sg.butter(2, [lo, min(hi, SR / 2 - 100)], 'band', fs=SR, output='sos'), x)
def lp(x, f): return sg.sosfilt(sg.butter(2, f, 'low', fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(SR * d))
def whoosh(d, f0, f1, g=1):
    x = noise(d); out = np.zeros_like(x); seg = 1024
    for k in range(0, len(x), seg):
        u = k / len(x); f = f0 * (f1 / f0) ** u; out[k:k + seg] = bp(x[k:k + seg], f * 0.7, f * 1.4)[: len(out[k:k + seg])]
    return out * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 1.5 * g
def boom(d=2.5, f=48, g=1):
    t = tt(d); return (np.sin(2 * np.pi * (f * t + 30 * (1 - np.exp(-t * 6)) / 6)) * np.exp(-t * 2.2) + lp(noise(d), 300) * 0.5 * np.exp(-t * 4)) * g
def tone(d, f, g=1, a=0.005, r=0.05, kind='sin'):
    t = tt(d); x = np.sin(2 * np.pi * f * t) if kind == 'sin' else np.sign(np.sin(2 * np.pi * f * t)) * 0.5
    return x * env(len(t), a, r) * g
def bell(d, f, g=1):
    t = tt(d); return sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t * (1.5 + m)) / m for m in (1, 2.4, 3.9, 5.4)) * g
def chord(fs, d, g):
    t = tt(d); x = sum(sum(np.sin(2 * np.pi * f * dt * t) for dt in (0.997, 1.003)) for f in fs) / len(fs)
    return lp(x, 1800) * env(len(t), 0.6, 0.8) * g
def shimmer(d, g=0.08):   # lấp lánh phép thuật
    return sum(tone(d, f, g, 0.3, d * 0.6) * (1 + 0.5 * np.sin(2 * np.pi * (5 + i) * tt(d))) for i, f in enumerate((1318, 1760, 2637))) / 3
def tick(g=0.12): return bp(noise(0.015), 2500, 8000) * g
def crickets(d, g=0.6):
    x = np.zeros(int(SR * d))
    for k in np.arange(0.2, d - 0.3, 0.55):
        c = tone(0.06, 4300 + rng.uniform(-200, 200), 0.05) * (np.sin(np.pi * np.linspace(0, 1, int(SR * 0.06))) ** 2) * (np.sin(2 * np.pi * 60 * tt(0.06)) > 0)
        i = int((k + rng.uniform(0, 0.2)) * SR); x[i:i + len(c)] += c[: len(x) - i]
    return x * g
def birds(d, g=1.0):
    x = bp(noise(d), 300, 2500) * 0.02
    for k in np.arange(0.5, d - 0.5, 1.9):
        f = rng.uniform(2800, 4200); dd = 0.18; ch = np.sin(2 * np.pi * np.cumsum(f + 900 * np.sin(2 * np.pi * 18 * tt(dd))) / SR) * np.sin(np.pi * np.linspace(0, 1, int(SR * dd))) * 0.05
        i = int((k + rng.uniform(0, 0.8)) * SR); x[i:i + len(ch)] += ch[: len(x) - i]
    return x * g
def engine_rumble(d, g=0.3, rev=None):   # động cơ xe lớn; rev = (t0, t1) tăng ga
    t = tt(d); f = 38 + (0 if rev is None else 30 * np.clip((t - rev[0]) / (rev[1] - rev[0]), 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) * 0.6 + np.sin(2 * ph) * 0.3 + lp(noise(d), 200) * 0.4
    return x * env(len(t), 0.3, 0.8) * g
class Mix:
    def __init__(self, dur):
        self.N = int(SR * dur); self.dur = dur; self.fx = np.zeros((self.N, 2)); self.mus = np.zeros((self.N, 2)); self.vo = np.zeros(self.N)
    def _put(self, buf, t0, x, g=1.0, pan=0.0):
        i = int(t0 * SR)
        if i >= len(buf): return
        x = x[: len(buf) - i]
        if x.ndim == 1: x = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
        buf[i:i + len(x)] += x * g
    def put(self, t0, x, g=1.0, pan=0.0): self._put(self.fx, t0, x, g, pan)
    def music_put(self, t0, x, g=1.0, pan=0.0): self._put(self.mus, t0, x, g, pan)
    def voice(self, t0, wav):
        sr, x = wf.read(wav); x = x.astype(float) / 32768; x = x if x.ndim == 1 else x.mean(1); x = sg.resample_poly(x, SR, sr)
        i = int(t0 * SR); self.vo[i:i + len(x)] += x[: self.N - i]
    def vo_from_scene(self, js, offset, audio_dir):
        # đọc CUES = cues(LINES, [['L01', 0.35], ...]) trong file cảnh → đặt Lxx.wav
        src = open(js).read(); m = re.search(r"cues\(LINES,\s*\[(.*?)\]\)", src, re.S)
        for lid, t0 in re.findall(r"\['(L\d+)',\s*([\d.]+)\]", m.group(1)): self.voice(offset + float(t0), os.path.join(audio_dir, lid + '.wav'))
    def write(self, path, duck=0.55, fade_out=1.2):
        e = sg.sosfilt(sg.butter(1, 6, 'low', fs=SR, output='sos'), np.abs(self.vo)); d = 1 - duck * np.clip(e * 12, 0, 1)
        out = self.fx * d[:, None] * 0.9 + self.mus * d[:, None] + np.stack([self.vo, self.vo], 1) * 1.05
        f = np.ones(self.N); k = int((self.dur - fade_out) * SR); f[k:] = np.linspace(1, 0, self.N - k); out *= f[:, None]
        out /= max(1.0, np.abs(out).max() / 0.92); wf.write(path, SR, (out * 32767).astype(np.int16)); return path
