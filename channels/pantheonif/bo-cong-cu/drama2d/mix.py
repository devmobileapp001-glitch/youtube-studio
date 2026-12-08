"""drama2d/mix.py — trộn âm thanh 48 kHz stereo cho phim drama học đường.

Chạy: ~/lemo-opuscar/.venv/bin/python mix.py <film_dir> <voice_dir> <out.wav>
Đọc trong film_dir: film.json {duration}, dialogue-timed.json, cues.json:
  {"env":  [[a, b, "indoor|crowd|outdoor|rain", level]],
   "mood": [[a, b, "normal|tense|sweet|reveal|silent"]],
   "sfx":  [[t, "kind", gain?]]}
Nhạc nền tự viết (groove + pad), duck khi có thoại; không khoảng lặng chết (luôn có bed).
Âm lượng cuối -14 LUFS / -1 dBTP làm ở bước mux (ffmpeg loudnorm 2 lượt).
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'am-thanh'))
from ambience import RATE, add_ambient_bed, add_groove_step, add_pad_chord, add_bass  # noqa: E402

film, voice_dir, out_wav = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
TOTAL = float(json.loads((film / 'film.json').read_text())['duration'])
dialogue = json.loads((film / 'dialogue-timed.json').read_text(encoding='utf-8'))
cues = json.loads((film / 'cues.json').read_text(encoding='utf-8'))
rng = np.random.default_rng(90210)
bed = np.zeros((int(TOTAL * RATE) + RATE, 2), np.float32)


def place(at, wave, gain=1., pan=0.):
    start = round(at * RATE)
    if start < 0:
        wave, start = wave[-start:], 0
    length = min(len(wave), len(bed) - start)
    if length <= 0:
        return
    s = wave[:length] * gain
    bed[start:start + length, 0] += s * np.sqrt((1 - pan) / 2)
    bed[start:start + length, 1] += s * np.sqrt((1 + pan) / 2)


def smooth(x, taps):
    k = np.ones(taps, dtype=np.float32) / np.float32(taps)
    return np.convolve(np.convolve(x, k, mode='same'), k, mode='same').astype(np.float32)


def sfx(kind, length=.4):
    t = np.arange(round(length * RATE), dtype=np.float32) / np.float32(RATE)
    raw = rng.normal(size=len(t)).astype(np.float32)
    f1, f2 = smooth(raw, 48), smooth(raw, 260)
    env = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 2
    if kind == 'door':      # heavy double door burst
        out = np.sin(2 * np.pi * (70 * t - 18 * t * t)) * np.exp(-6 * t) + 1.2 * f1 * np.exp(-18 * t)
    elif kind == 'slam':    # hand slams desk
        out = (np.sin(2 * np.pi * 95 * t) + .6 * f1) * np.exp(-14 * t)
    elif kind == 'wood' or kind == 'step':
        out = (np.sin(2 * np.pi * 58 * t) + .3 * np.sin(2 * np.pi * 162 * t) + .5 * f1) * np.exp(-10 * t)
    elif kind == 'clink':
        out = (np.sin(2 * np.pi * 735 * t) + .27 * np.sin(2 * np.pi * 1630 * t)) * np.exp(-19 * t)
    elif kind == 'splash':  # juice spill
        out = smooth(raw, 20) * np.exp(-7 * t) * (1 + .5 * np.sin(2 * np.pi * 9 * t))
    elif kind == 'crash':   # project smashed
        out = (1.4 * f1 + .5 * np.sin(2 * np.pi * (180 * t - 60 * t * t))) * np.exp(-5 * t)
        for k in range(6):
            p = int(rng.integers(0, max(1, len(t) - 2000)))
            ct = np.arange(1800, dtype=np.float32) / RATE
            out[p:p + 1800] += .4 * np.sin(2 * np.pi * (1200 + 500 * k) * ct) * np.exp(-60 * ct)
    elif kind == 'whoosh':
        out = f1 * env * 2.2
    elif kind == 'rewind':
        out = (f1 * 1.2 + .5 * np.sin(2 * np.pi * (900 * t - 700 * t * t))) * env
    elif kind == 'hit':     # dramatic sting (low boom + bright tail)
        out = np.sin(2 * np.pi * (55 * t - 8 * t * t)) * np.exp(-2.6 * t) * 1.4 + .3 * np.sin(2 * np.pi * 440 * t) * np.exp(-5 * t)
    elif kind == 'ding':
        out = (np.sin(2 * np.pi * 1318 * t) + .5 * np.sin(2 * np.pi * 1975 * t)) * np.exp(-6 * t)
    elif kind == 'buzz':    # phone vibrate
        out = np.sign(np.sin(2 * np.pi * 170 * t)) * .5 * ((t * 4) % 1 < .55) * np.minimum(1, (length - t) * 20)
    elif kind == 'beep':    # camera / tech blip
        out = np.sin(2 * np.pi * 1760 * t) * (t < .09)
    elif kind == 'paper':
        out = smooth(raw, 6) * env * .8
    elif kind == 'thump':   # body/bag drop
        out = (np.sin(2 * np.pi * 70 * t) + .6 * f2) * np.exp(-12 * t)
    elif kind in ('ooh', 'gasp', 'laugh', 'boo', 'cheer'):  # crowd reactions from many detuned voiced bands
        base = {'ooh': 210, 'gasp': 330, 'laugh': 260, 'boo': 150, 'cheer': 300}[kind]
        out = np.zeros_like(t)
        for v in range(14):
            fq = base * (1 + .18 * rng.normal())
            vib = 1 + .03 * np.sin(2 * np.pi * (5 + rng.random() * 3) * t + rng.random() * 6)
            glide = {'ooh': 1 - .15 * t / length, 'gasp': 1 + .2 * t / length, 'boo': 1 - .08 * t / length}.get(kind, 1)
            ph = np.cumsum(2 * np.pi * fq * vib * glide / RATE)
            voice = np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)
            if kind == 'laugh':
                voice *= .5 + .5 * np.sign(np.sin(2 * np.pi * (4.5 + rng.random()) * t + rng.random() * 6))
            out += voice * (.6 + .4 * rng.random())
        out = out / 14 + .5 * f2
        out *= env if kind != 'gasp' else np.exp(-3 * t) * np.minimum(1, t / .05)
    elif kind == 'engine':
        out = (np.sin(2 * np.pi * 42 * t) + .5 * np.sin(2 * np.pi * 84 * t) + .4 * f2) * env
    elif kind == 'rain':
        out = smooth(raw, 3) * .6 + f2 * .6
    else:                   # cloth / generic soft
        out = smooth(raw, 110) * 1.1 * env
    onset = np.minimum(1, t / .01)
    return (out * onset).astype(np.float32)


LEN = {'door': 1.1, 'slam': .5, 'wood': .3, 'step': .16, 'clink': .36, 'splash': .9, 'crash': 1.4, 'whoosh': .7, 'rewind': 1.6,
       'hit': 2.4, 'ding': .9, 'buzz': .7, 'beep': .12, 'paper': .45, 'thump': .4, 'ooh': 2.2, 'gasp': 1.4, 'laugh': 2.6,
       'boo': 3.2, 'cheer': 3.0, 'engine': 3.5, 'rain': 4.0, 'cloth': .6}
GAIN = {'door': .32, 'slam': .26, 'wood': .14, 'step': .05, 'clink': .1, 'splash': .2, 'crash': .3, 'whoosh': .16, 'rewind': .18,
        'hit': .3, 'ding': .08, 'buzz': .12, 'beep': .06, 'paper': .1, 'thump': .2, 'ooh': .2, 'gasp': .2, 'laugh': .2,
        'boo': .22, 'cheer': .22, 'engine': .12, 'rain': .05, 'cloth': .1}

# ambience beds
for a, b, kind, level in cues['env']:
    if kind == 'rain':
        for st in np.arange(a, b, 3.6):
            place(float(st), sfx('rain', 4.0), level * 2.2, 0)
        kind = 'outdoor'
    for st in np.arange(a, b, 8):
        add_ambient_bed(place, rng, max(0, st - .2), min(b + .2, st + 8.2), kind, level)

# score
chords = [[98, 146.8, 196, 233.1], [82.4, 123.5, 164.8, 207.7], [87.3, 130.8, 174.6, 220.0], [73.4, 110.0, 146.8, 196.0]]
moods = cues.get('mood', [])
def mood_at(t):
    for a, b, m in moods:
        if a <= t < b:
            return m
    return 'normal'
for i, at in enumerate(np.arange(0, TOTAL, .42)):
    m = mood_at(at)
    if m == 'silent':
        continue
    lead = chords[(i // 16 + (1 if m == 'tense' else 0)) % 4]
    if m in ('sweet', 'reveal'):
        lead = [n * 2 ** (2 / 12) for n in lead]
    add_groove_step(place, rng, float(at), i, lead, energy={'tense': .95, 'sweet': .6, 'reveal': 1.0}.get(m, .74), tick=m == 'tense')
    if m == 'reveal' and i % 8 == 0:
        add_pad_chord(place, float(at), [n * 2 for n in lead], 3.4, .02)

for item in cues.get('sfx', []):
    t, kind = item[0], item[1]
    g = item[2] if len(item) > 2 else 1
    place(t, sfx(kind, LEN.get(kind, .5)), GAIN.get(kind, .12) * g, float(rng.uniform(-.2, .2)))

# duck music/ambience under speech, then lay voices on top
n = len(bed); env = np.ones(n, np.float32); atk, rel = round(.06 * RATE), round(.2 * RATE)
for d in dialogue:
    s, e = round(d['at'] * RATE), min(n, round(d['end'] * RATE))
    env[max(0, s - atk):s] = np.minimum(env[max(0, s - atk):s], np.linspace(1, .4, s - max(0, s - atk)))
    env[s:e] = np.minimum(env[s:e], .4)
    env[e:min(n, e + rel)] = np.minimum(env[e:min(n, e + rel)], np.linspace(.4, 1, min(n, e + rel) - e))
bed *= env[:, None]
pans = {'vo': 0, 'bo': -.08, 'cleo': .08, 'max': -.12, 'tanner': .12}
for d in dialogue:
    audio, rate = sf.read(voice_dir / f"line-{d['index']:02d}.wav", dtype='float32')
    assert rate == RATE, rate
    place(d['at'], audio, .72 if d['by'] == 'vo' else .82, pans.get(d['by'], 0))

bed = bed[:int(TOTAL * RATE)]
peak = float(np.abs(bed).max())
if peak > .9:
    bed *= .9 / peak
sf.write(out_wav, bed, RATE, subtype='PCM_24')
print(f'{out_wav}: {TOTAL:.1f}s, {len(dialogue)} lines, {len(cues.get("sfx", []))} sfx')
