"""Chờ job ảnh Muse (assets/muse-img-jobs.json) xong → assets/gpt/imgNN.png 1920x1080."""
import json, time, urllib.request, subprocess, os
API = 'http://127.0.0.1:8765'
while True:
    I = json.load(open('assets/muse-img-jobs.json')); left = 0
    for m in I:
        out = f"assets/gpt/img{m['img']:02d}.png"
        if os.path.exists(out) or m.get('reported'): continue
        j = json.load(urllib.request.urlopen(f"{API}/api/jobs/{m['job']}")); st = j['status']
        if st == 'done' and j.get('videos'):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', j['videos'][0]['path'], '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080', out], check=True)
            print(time.strftime('%H:%M'), 'img', m['img'], 'ok', flush=True)
        elif st in ('failed', 'cancelled', 'error', 'no_video') or (st == 'done' and not j.get('videos')):
            print(time.strftime('%H:%M'), 'img', m['img'], st, (j.get('error') or '')[:120], flush=True); m['reported'] = 1
            json.dump(I, open('assets/muse-img-jobs.json', 'w'), indent=1)
        else: left += 1
    if left == 0: break
    time.sleep(45)
print('DONE', sum(os.path.exists(f"assets/gpt/img{m['img']:02d}.png") for m in I), '/', len(I))
