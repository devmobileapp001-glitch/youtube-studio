"""Đọc kịch bản PantheonIF (markdown) → lines.json cho voice.py.

Chạy: python3 script2lines.py <script.md> <film_dir> [duration]
Nhịp: tiêu đề `### [mm:ss–mm:ss] NHỊP n ...`; lời: `- **TÊN:** câu` (bỏ *(...)*, bỏ hậu tố (MỚI)).
"""
import json, re, sys
from pathlib import Path

VOICE = {'VO': 'vo', 'BO': 'bo', 'CLEO': 'cleo', 'MAX': 'max', 'TANNER': 'tanner', 'JUNE': 'june', 'MOM': 'mom',
         'MR. STERLING': 'sterling', 'MR STERLING': 'sterling', 'STERLING': 'sterling', 'MR. OKAFOR': 'okafor', 'OKAFOR': 'okafor',
         'PRINCIPAL': 'principal', 'CHAIRMAN': 'chairman', 'CRONY': 'crony', "TANNER'S FRIEND": 'crony', 'CROWD': 'student1', 'VANCE': 'vance', 'FRESHMAN': 'student3', 'CREW 1': 'student5', 'CREW 2': 'student4', 'MEMORY VOICE 1': 'student3', 'MEMORY VOICE 2': 'student4', 'MEMORY VOICE': 'student3', 'DAD': 'dad', "CLEO'S MOM": 'mom', "CLEO'S DAD": 'dad'}
SKIP = {'ON SCREEN', 'VISUAL & CAMERA', 'VISUAL', 'SFX', 'MUSIC', 'NOTE'}
src, film = Path(sys.argv[1]), Path(sys.argv[2])
text = src.read_text(encoding='utf-8')
beats, cur = [], None
for line in text.splitlines():
    h = re.match(r'#{2,4}\s*\[(\d+):(\d\d)\s*[–-]\s*(\d+):(\d\d)\]', line)
    if h:
        cur = [60 * int(h[1]) + int(h[2]), []]
        beats.append(cur)
        continue
    m = re.match(r'\s*-\s*\*\*([^*:]+?)(?:\s*\([^)]*\))?:\*\*\s*(.+)$', line)
    if m and cur is not None:
        if any(ch.islower() for ch in m[1]) or '`' in m[1]:
            continue
        name = m[1].strip().upper()
        if name in SKIP or name.startswith(('VISUAL', 'SHOT', 'ON SCREEN', 'SFX', 'HUD', 'CAMERA')):
            continue
        body = re.sub(r'\*\([^)]*\)\*', '', m[2])
        body = re.sub(r'\(MỚI\)\s*$', '', body).replace('**', '').replace('*', '').strip()
        body = body.strip('"“” ')
        if not body:
            continue
        if '&' in name:  # đồng thanh: các giọng nói cùng lúc
            keys = [VOICE[n.strip()] for n in name.split('&')]
            cur[1].append([keys[0], body, 0.35 if cur[1] else 0.4])
            for k in keys[1:]:
                cur[1].append([k, body, 'same'])
            continue
        key = VOICE.get(name)
        if key is None:
            key = 'student' + str(int(re.sub(r'\D', '', name) or 1)) if name.startswith(('STUDENT', 'GIRL', 'BOY', 'KID', 'CROWD')) else None
        if key is None:
            raise SystemExit(f'Chưa có giọng cho vai: {name!r} — thêm vào VOICE')
        gap = 0.35 if cur[1] else 0.4
        cur[1].append([key, body, gap])
dur = float(sys.argv[3]) if len(sys.argv) > 3 else beats[-1][0] + 60
out = {'_note': f'Sinh tự động từ {src.name} bằng script2lines.py — chỉnh cột khoảng nghỉ để chừa chỗ cho hành động.', 'duration': dur, 'beats': beats}
(film / 'lines.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(len(beats), 'beats,', sum(len(b[1]) for b in beats), 'lines,', sum(len(l[1].split()) for b in beats for l in b[1]), 'words')
