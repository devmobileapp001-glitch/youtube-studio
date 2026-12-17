"""Synthesize every line of lines.json (edge-tts, 48 kHz) and lay them out beat by beat.

Run: ~/lemo-opuscar/.venv/bin/python voice.py <film_dir> [voice_dir]
Writes dialogue-timed.json (used by film.mjs, mix.py) and captions-en-US.srt.
"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'am-thanh'))
import tts_edge  # noqa: E402
from tts_edge import RATE, speak_edge  # noqa: E402

# Extra adult voices for this film (kept local: shared helper stays unchanged).
tts_edge.EDGE_VOICES.update({
    'sterling':  ('en-US-GuyNeural',   '+6%', '-3Hz'),
    'okafor':    ('en-US-EricNeural',  '+4%', '+0Hz'),
    'principal': ('en-US-AndrewMultilingualNeural', '+0%', '-6Hz'),
    'chairman':  ('en-US-SteffanNeural', '-4%', '-6Hz'),
    'crony':     ('en-US-BrianMultilingualNeural', '+10%', '+4Hz'),
    'vance':     ('en-US-SteffanNeural', '+8%', '+2Hz'),
    'dad':       ('en-US-GuyNeural', '+2%', '-6Hz'),
    'student1':  ('en-US-BrianMultilingualNeural', '+10%', '+4Hz'),
    'student2':  ('en-US-AvaNeural', '+10%', '+4Hz'),
    'student3':  ('en-US-AndrewNeural', '+12%', '+6Hz'),
    'student4':  ('en-US-AriaNeural', '+10%', '+3Hz'),
    'student5':  ('en-US-EricNeural', '+12%', '+6Hz'),
})

HERE = Path(sys.argv[1]).resolve()
out = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE / 'voice'
out.mkdir(parents=True, exist_ok=True)
src = json.loads((HERE / 'lines.json').read_text(encoding='utf-8'))
DUR = src['duration']
flat = [(bi, by, text, gap) for bi, (_, lines) in enumerate(src['beats']) for by, text, gap in lines]


def synth(item):
    i, (bi, by, text, gap) = item
    wav = out / f'line-{i:02d}.wav'
    if not wav.is_file():
        sf.write(wav, speak_edge(by, text, src.get('speed', 1.0)), RATE, subtype='PCM_16')
    info = sf.info(wav)
    return info.frames / RATE


with ThreadPoolExecutor(max_workers=5) as pool:
    lengths = list(pool.map(synth, enumerate(flat, 1)))

timed, cursor, beat, prev_end = [], 0.0, -1, 0.0
starts = [b[0] for b in src['beats']]
beat_at = []
for i, ((bi, by, text, gap), length) in enumerate(zip(flat, lengths), 1):
    if bi != beat:
        beat = bi
        cursor = (prev_end + src.get('beatGap', 1.5) if src.get('sequential') else max(starts[bi], prev_end + src.get('beatGap', 1.5))) if bi else starts[0]
        beat_at.append(round(cursor, 2))
    if gap == 'same':
        at = timed[-1]['at']; end = round(at + length, 3)
        timed.append({'index': i, 'beat': bi + 1, 'at': at, 'end': end, 'by': by, 'text': text})
        cursor = prev_end = max(prev_end, end)
        continue
    at = round(cursor + gap, 2)
    end = round(at + length, 3)
    timed.append({'index': i, 'beat': bi + 1, 'at': at, 'end': end, 'by': by, 'text': text})
    cursor = prev_end = end
    print(f'{i:02d} b{bi + 1:02d} {by:9s} {at:7.2f}–{end:7.2f}  {text[:60]}')
total = round(prev_end + src.get('tail', 6.0), 2)
(HERE / 'beats.json').write_text(json.dumps({'beats': beat_at, 'duration': total}) + '\n')
(HERE / 'film.json').write_text(json.dumps({'duration': total}) + '\n')
print('beat starts:', beat_at, 'total', total)
(HERE / 'dialogue-timed.json').write_text(json.dumps(timed, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def stamp(v):
    ms = round(v * 1000)
    s, f = divmod(ms, 1000)
    m, s = divmod(s, 60)
    h, m = divmod(m, 60)
    return f'{h:02d}:{m:02d}:{s:02d},{f:03d}'


with (HERE / 'captions-en-US.srt').open('w', encoding='utf-8') as f:
    for i, c in enumerate(timed, 1):
        f.write(f"{i}\n{stamp(c['at'])} --> {stamp(c['end'])}\n{c['text']}\n\n")
