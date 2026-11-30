"""script.md (định dạng **NN** NARRATOR: … / *[MUSE|GPT|DOC] …*) → film/src/beats.py + film/assets/media-map.json + vo-lines.json.
Chạy trong thư mục video: python3 script_to_beats.py "<Tiêu đề>" [giọng Kokoro=am_onyx] [tốc độ=0.95]
Chỉ nhận [MUSE] và [GPT] (không trang tài liệu, không thẻ chữ, không nhãn góc — người dùng bỏ 26/11/2026).
Sau khi chạy: điền POSES ở cuối beats.py."""
import re, json, sys, os
title = sys.argv[1]; voice = sys.argv[2] if len(sys.argv) > 2 else 'am_onyx'; speed = float(sys.argv[3]) if len(sys.argv) > 3 else 0.95
s = open('script.md').read(); secs = re.split(r'\n## ', s)[1:]
keys = ['hook'] + [f'c{i}' for i in range(1, len(secs) - 1)] + ['end']
names, beats, M, G, L = {}, [], {}, {}, []
for ci, sec in enumerate(secs):
    names[keys[ci]] = sec.split('\n')[0]
    for num, txt, k, d, rest in re.findall(r'\*\*(\d\d)\*\* NARRATOR: (.*?)\s*\n\*\[(MUSE|GPT|DOC)\] (.*?)\*(.*)', sec):
        sfx = re.findall(r'SFX: (\w+)', rest); d = d.strip()
        if k == 'MUSE': M.setdefault(d, len(M) + 1); v = ("M", d, "")
        elif k == 'GPT': G.setdefault(d, len(G) + 1); v = ("G", d, "")
        else:
            sys.exit(f"Câu {num}: không dùng [DOC] (trang tài liệu ngày tháng / thẻ chữ) — đổi sang [MUSE] hoặc [GPT]")
        beats.append((keys[ci], txt.strip(), v, sfx))
        L.append({"id": f"vo{int(num):02d}", "chap": keys[ci], "text": txt.strip(), "voice": voice, "speed": speed})
os.makedirs('film/src', exist_ok=True); os.makedirs('film/assets', exist_ok=True)
json.dump({"M": M, "G": G}, open('film/assets/media-map.json', 'w'), indent=1)
json.dump(L, open('vo-lines.json', 'w'), indent=1, ensure_ascii=False)
out = [f'# sinh từ script.md bằng script_to_beats.py', 'NAMES = ' + repr(names), 'BEATS = [']
out += [f' {b!r},' for b in beats]
out += [']', 'GAP = ' + repr({k: (0.3 if k == 'hook' else 0.8 if k == 'end' else 0.6) for k in keys}),
        'POSES = {}  # ảnh tĩnh số n -> (tư thế 1-9 trên sheet, "l"|"r")', f'TITLE = {title!r}']
open('film/src/beats.py', 'w').write('\n'.join(out) + '\n')
print(len(beats), 'câu ·', len(M), 'clip ·', len(G), 'ảnh')
