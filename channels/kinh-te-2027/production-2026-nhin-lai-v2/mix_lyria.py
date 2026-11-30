"""Trộn nhạc Lyria (music_lyria.mp3) dưới giọng đọc: nối 2 lần (crossfade 6 s), nhạc nhỏ:
dưới giọng −24 dB, khoảng nghỉ −16 dB so với độ to giọng. Ra out_mix_lyria.wav"""
import json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000
tl = json.loads(open('timeline.js').read()[len('window.TL='):-1]); T = tl['total']; N = int(T * SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'music_lyria.mp3', '-ar', str(SR), '-ac', '2', 'music_lyria.wav'], check=True)
m, _ = sf.read('music_lyria.wav')
xf = int(6 * SR); ramp = np.linspace(0, 1, xf)[:, None]
loop = m.copy()
while len(loop) < N + xf:
    loop = np.concatenate([loop[:-xf], loop[-xf:] * (1 - ramp) + m[:xf] * ramp, m[xf:]])
music = loop[:N]
t = np.arange(N) / SR
music *= (np.clip(t / 2.0, 0, 1) * np.clip((T - t) / 5.0, 0, 1))[:, None]
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def frame_rms(x, w=SR):
    k = len(x) // w; return np.sqrt((x[:k * w].reshape(k, w) ** 2).mean(1))
v, vsr = sf.read('out_voice.wav'); v = v.mean(1) if v.ndim > 1 else v
if vsr != SR:
    from scipy.signal import resample_poly; v = resample_poly(v, SR, vsr)
v = np.pad(v, (0, max(0, N - len(v))))[:N]
vr = frame_rms(v); vlev = np.median(vr[vr > 0.01])
mr = frame_rms(music.mean(1)); mlev = np.median(mr[mr > 1e-4])
act = lp(np.clip(np.sqrt(np.maximum(lp(v ** 2, 4), 0)) / (np.sqrt(np.maximum(lp(v ** 2, 4), 0)).max() + 1e-9) * 6, 0, 1), 1.5)
gain_db = -12 - 8 * np.clip(act, 0, 1)
g = (vlev / mlev) * 10 ** (gain_db / 20)
mix = music * g[:, None] + np.stack([v, v], 1) * 0.9
mix /= np.abs(mix).max() + 1e-9; mix *= 0.89
sf.write('out_mix_lyria.wav', mix.astype(np.float32), SR)
print('ok', round(T, 1), 'voice', round(float(vlev), 4), 'music', round(float(mlev), 4))
