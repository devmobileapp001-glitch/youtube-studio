#!/usr/bin/env python3
# lines-env.py <thư mục audio> <jobs.tsv>... — thêm câu mới vào audio/lines.json + sinh audio/lines.js (độ dài + độ to 30 fps để mấp máy môi).
# jobs: id \t cảnh \t AI_NÓI \t giọng \t tốc độ \t lời  (dạng 6 cột)  hoặc  id \t giọng \t tốc độ \t lời (dạng cũ, who = VO).
# Câu đã có trong lines.json giữ nguyên (không tính lại → khớp môi các cảnh đã render không đổi).
import sys, json, os, wave, numpy as np
d = sys.argv[1]; J = os.path.join(d, 'lines.json')
L = json.load(open(J)) if os.path.exists(J) else []; have = {x['id'] for x in L}
def env_of(p):
    w = wave.open(p); sr = w.getframerate(); n = w.getnframes(); a = np.frombuffer(w.readframes(n), np.int16 if w.getsampwidth() == 2 else np.int32).astype(float)
    if w.getnchannels() > 1: a = a.reshape(-1, w.getnchannels()).mean(1)
    hop = sr / 30; fr = [a[int(i * hop):int((i + 1) * hop)] for i in range(int(n / hop) + 1)]
    r = np.array([np.sqrt((f ** 2).mean()) if len(f) else 0 for f in fr]); top = np.percentile(r, 95) or 1
    return round(n / sr, 2), [round(float(min(1, v / top)), 2) for v in r]
for jf in sys.argv[2:]:
    for line in open(jf):
        c = line.rstrip('\n').split('\t')
        if len(c) < 4: continue
        if len(c) >= 6: i, sc, who, v, sp, tx = c[:6]
        else: i, v, sp, tx = c[:4]; sc, who = '', 'VO'
        if i in have: continue
        p = os.path.join(d, i + '.wav')
        if not os.path.exists(p): print('thiếu', p); continue
        dur, env = env_of(p); L.append({'id': i, 'sec': sc, 'who': who, 'voice': v, 'text': tx, 'dur': dur, 'env': env}); have.add(i)
json.dump([{k: v for k, v in x.items() if k != 'env'} for x in L], open(J, 'w'), ensure_ascii=False, indent=1)
# lines.js cần env: câu cũ lấy env từ lines.js cũ nếu có
old = {}
JS = os.path.join(d, 'lines.js')
if os.path.exists(JS):
    s = open(JS).read(); old = json.loads(s[s.index('{'):s.rindex('}') + 1])
out = {}
for x in L:
    if x['id'] in old: out[x['id']] = old[x['id']]
    else: out[x['id']] = {'who': x['who'], 'text': x['text'], 'dur': x['dur'], 'env': x.get('env') or env_of(os.path.join(d, x['id'] + '.wav'))[1]}
open(JS, 'w').write('// tạo tự động từ lines.json + wav (độ to 30 fps để mấp máy môi) — tools/lines-env.py\nexport const LINES = ' + json.dumps(out, ensure_ascii=False) + ';\n')
print(len(L), 'câu ·', sum(x['dur'] for x in L if x['id'] in {c.split('\t')[0] for f in sys.argv[2:] for c in open(f)}), 's lời mới')
