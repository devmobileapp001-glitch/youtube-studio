"""Chờ job Muse (assets/muse-jobs.json) xong → assets/muse/clipNN.mp4 (1920x1080, 30fps, không tiếng).
Mục có chain_from=K: chờ clip K xong, lấy khung cuối làm ảnh tham chiếu, gửi prompt qua /api/sequences."""
import json, time, urllib.request, subprocess, os, base64
API = 'http://127.0.0.1:8765'
def get(u): return json.load(urllib.request.urlopen(API + u))
def post(u, b): return json.load(urllib.request.urlopen(urllib.request.Request(API + u, data=json.dumps(b).encode(), headers={'Content-Type': 'application/json'})))
raw = {}
while True:
    M = json.load(open('assets/muse-jobs.json')); left = 0
    for m in M:
        out = f"assets/muse/clip{m['clip']:02d}.mp4"
        if os.path.exists(out): continue
        if not m.get('job'):
            k = m.get('chain_from'); src_raw = next((x.get('raw') for x in M if x['clip'] == k), None)
            if src_raw and os.path.exists(src_raw):
                lf = f"assets/muse/last{k:02d}.jpg"
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-sseof', '-0.15', '-i', src_raw, '-frames:v', '1', '-q:v', '3', lf], check=True)
                r = post('/api/sequences', {"videos": [{"title": f"Muse clip {m['clip']:02d}", "prompts": [m['prompt']], "attachments": [{"mimeType": "image/jpeg", "dataBase64": base64.b64encode(open(lf, 'rb').read()).decode()}]}], "continuity": True})
                m['job'] = r['job_ids'][0]; json.dump(M, open('assets/muse-jobs.json', 'w'), indent=1)
                print(time.strftime('%H:%M'), 'clip', m['clip'], 'chained from', k, 'job', m['job'], flush=True)
            left += 1; continue
        j = get(f"/api/jobs/{m['job']}"); st = j['status']
        if st == 'done' and j['videos']:
            src = j['videos'][0]['path']; m['raw'] = src; json.dump(M, open('assets/muse-jobs.json', 'w'), indent=1)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-an', '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', out], check=True)
            v = j['videos'][0]; print(time.strftime('%H:%M'), 'clip', m['clip'], 'ok', v['width'], v['height'], v['duration'], flush=True)
        elif st in ('failed', 'cancelled', 'error', 'no_video') or (st == 'done' and not j['videos']):
            if not m.get('reported'):
                print(time.strftime('%H:%M'), 'clip', m['clip'], 'job', m['job'], st, (j.get('error') or '')[:150], flush=True)
                m['reported'] = 1; json.dump(M, open('assets/muse-jobs.json', 'w'), indent=1)
        else:
            left += 1
    if left == 0: break
    time.sleep(60)
print('DONE', sum(os.path.exists(f"assets/muse/clip{m['clip']:02d}.mp4") for m in M), '/', len(M))
