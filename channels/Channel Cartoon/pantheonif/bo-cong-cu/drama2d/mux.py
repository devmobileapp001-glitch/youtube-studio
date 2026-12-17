"""drama2d/mux.py — ghép video đã render + âm thanh (chuẩn hoá -14 LUFS / -1 dBTP) + chương.

Chạy: python3 mux.py <render_dir có concat.txt> <mix.wav> <script.md> <out.mp4> "<title>"
Chương lấy từ khối '**Danh sách chương:**' của script (dòng `- \`mm:ss\` Tên`).
"""
import json
import re
import subprocess
import sys
from pathlib import Path

render, audio, script, out = (Path(s).resolve() for s in sys.argv[1:5])
title = sys.argv[5]


def probe(p):
    return json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', str(p)]))


length = float(probe(audio)['format']['duration'])
# 1) loudness: 2-pass loudnorm to -14 LUFS, -1 dBTP
first = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(audio), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
m = json.loads(first[first.rindex('{'):first.rindex('}') + 1])
norm = render / 'audio-14lufs.m4a'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(audio), '-af',
                f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000",
                '-c:a', 'aac', '-b:a', '256k', str(norm)], check=True)

# 2) chapters
block = re.split(r'\*\*Danh sách chương[^*]*:\*\*', script.read_text(encoding='utf-8'), maxsplit=1)[1].split('---', 1)[0]
chapters = [(60 * int(a) + int(b), name.strip()) for a, b, name in re.findall(r'`(\d+):(\d\d)`\s*(.+)', block)]
meta = [';FFMETADATA1', f'title={title}']
ends = [s for s, _ in chapters[1:]] + [int(length)]
for (s, name), e in zip(chapters, ends):
    meta += ['', '[CHAPTER]', 'TIMEBASE=1/1000', f'START={s * 1000}', f'END={e * 1000}', 'title=' + re.sub(r'([\\=;#])', r'\\\1', name)]
(render / 'chapters.ffmeta').write_text('\n'.join(meta) + '\n', encoding='utf-8')

# 3) mux (video copy)
subprocess.run(['ffmpeg', '-v', 'warning', '-y', '-f', 'concat', '-safe', '0', '-i', str(render / 'concat.txt'), '-i', str(norm),
                '-f', 'ffmetadata', '-i', str(render / 'chapters.ffmeta'), '-map', '0:v:0', '-map', '1:a:0', '-map_metadata', '2', '-map_chapters', '2',
                '-metadata:s:a:0', 'language=eng', '-c', 'copy', '-shortest', '-movflags', '+faststart', str(out)], check=True)
f = probe(out)
print(f"{out}: {float(f['format']['duration']):.2f}s, {len(chapters)} chapters, loudness in {m['input_i']} LUFS -> -14")
