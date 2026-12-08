"""Synthesize every line of lines.json using Kokoro ONNX v1.0 (48 kHz) and lay them out beat by beat.

Run: ~/lemo-opuscar/.venv/bin/python voice_kokoro.py <film_dir> [voice_dir]
Writes dialogue-timed.json (used by film.mjs, mix.py), beats.json, film.json, and captions-en-US.srt.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro

MODEL_PATH = '/Users/user/lemo-opuscar/core/tts/kokoro-v1.0.onnx'
VOICES_PATH = '/Users/user/lemo-opuscar/core/tts/voices-v1.0.bin'
RATE = 48000

# Distinct, natural US English Kokoro voices per character (voice_id, speed_mult)
KOKORO_VOICES = {
    'vo':        ('am_michael', 1.06),
    'bo':        ('am_puck',    1.05),
    'cleo':      ('af_heart',   1.04),
    'max':       ('am_liam',    1.05),
    'tanner':    ('am_fenrir',  1.06),
    'june':      ('af_sky',     1.04),
    'mom':       ('af_sarah',   1.00),
    'dad':       ('am_adam',    0.98),
    'sterling':  ('am_onyx',    1.02),
    'okafor':    ('am_eric',    1.02),
    'principal': ('am_adam',    0.98),
    'chairman':  ('am_adam',    0.96),
    'crony':     ('am_echo',    1.08),
    'vance':     ('am_onyx',    1.05),
    'rex':       ('am_onyx',    1.00),
    'dozer':     ('am_santa',   0.96),
    'coach':     ('am_eric',    1.00),
    'student1':  ('am_liam',    1.08),
    'student2':  ('af_bella',   1.06),
    'student3':  ('am_echo',    1.08),
    'student4':  ('af_nova',    1.06),
    'student5':  ('am_puck',    1.08),
}


def main():
    here = Path(sys.argv[1]).resolve()
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else here / 'voice-kokoro'
    out.mkdir(parents=True, exist_ok=True)
    src = json.loads((here / 'lines.json').read_text(encoding='utf-8'))
    flat = [(bi, by, text, gap) for bi, (_, lines) in enumerate(src['beats']) for by, text, gap in lines]

    kokoro = Kokoro(MODEL_PATH, VOICES_PATH)
    base_speed = float(src.get('speed', 1.0))

    lengths = []
    for i, (bi, by, text, gap) in enumerate(flat, 1):
        wav = out / f'line-{i:02d}.wav'
        if not wav.is_file():
            voice_id, v_speed = KOKORO_VOICES.get(by, ('am_michael', 1.04))
            samples, sr = kokoro.create(text, voice=voice_id, speed=round(v_speed * base_speed, 3), lang='en-us')
            samples = np.asarray(samples, dtype=np.float32)
            # Trim leading/trailing near-silence cleanly (keep 30ms pad)
            nz = np.where(np.abs(samples) > 0.004)[0]
            if len(nz) > 0:
                pad = int(sr * 0.03)
                s0 = max(0, int(nz[0]) - pad)
                s1 = min(len(samples), int(nz[-1]) + pad)
                samples = samples[s0:s1]
            # Resample 24 kHz -> 48 kHz cleanly
            if sr != RATE:
                samples = resample_poly(samples, RATE, sr).astype(np.float32)
            peak = float(np.max(np.abs(samples))) if len(samples) else 0.0
            if peak > 0.92:
                samples = samples * (0.92 / peak)
            sf.write(wav, samples, RATE, subtype='PCM_16')
        info = sf.info(wav)
        lengths.append(info.frames / RATE)

    timed, cursor, beat, prev_end = [], 0.0, -1, 0.0
    starts = [b[0] for b in src['beats']]
    beat_at = []
    for i, ((bi, by, text, gap), length) in enumerate(zip(flat, lengths), 1):
        if bi != beat:
            beat = bi
            cursor = (prev_end + src.get('beatGap', 1.5) if src.get('sequential') else max(starts[bi], prev_end + src.get('beatGap', 1.5))) if bi else starts[0]
            beat_at.append(round(cursor, 2))
        if gap == 'same':
            at = timed[-1]['at']
            end = round(at + length, 3)
            timed.append({'index': i, 'beat': bi + 1, 'at': at, 'end': end, 'by': by, 'text': text})
            cursor = prev_end = max(prev_end, end)
            continue
        at = round(cursor + gap, 2)
        end = round(at + length, 3)
        timed.append({'index': i, 'beat': bi + 1, 'at': at, 'end': end, 'by': by, 'text': text})
        cursor = prev_end = end
        print(f'{i:02d} b{bi + 1:02d} {by:9s} {at:7.2f}–{end:7.2f}  {text[:60]}')

    total = round(prev_end + src.get('tail', 6.0), 2)
    (here / 'beats.json').write_text(json.dumps({'beats': beat_at, 'duration': total}) + '\n')
    (here / 'film.json').write_text(json.dumps({'duration': total}) + '\n')
    print('beat starts:', beat_at, 'total', total)
    (here / 'dialogue-timed.json').write_text(json.dumps(timed, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    def stamp(v):
        ms = round(v * 1000)
        s, f = divmod(ms, 1000)
        m, s = divmod(s, 60)
        h, m = divmod(m, 60)
        return f'{h:02d}:{m:02d}:{s:02d},{f:03d}'

    with (here / 'captions-en-US.srt').open('w', encoding='utf-8') as f:
        for i, c in enumerate(timed, 1):
            f.write(f"{i}\n{stamp(c['at'])} --> {stamp(c['end'])}\n{c['text']}\n\n")


if __name__ == '__main__':
    main()
