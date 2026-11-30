"""Gửi các clip Muse có gắn character sheet làm tham chiếu.
shots.json: [{"beat": số câu, "shot": "mô tả cảnh tiếng Anh, CÓ tên nhân vật đang làm gì"}, ...] theo đúng thứ tự [MUSE] trong script.md
Dùng: python3 muse_clips.py <film> shots.json "<tên nhân vật>" "<mô tả ngắn ngoại hình để khoá>" ["<bảng màu>"]"""
import sys, json, base64, os
sys.path.insert(0, os.path.dirname(__file__)); from muse_api import req
film, shots, name, look = sys.argv[1:5]
pal = sys.argv[5] if len(sys.argv) > 5 else 'muted palette matching the story mood'
S = (f"Art style: 2D die-cut sticker animation, every character and key prop has a bold white cutout border with a subtle drop shadow, clean flat vector cartoon art, "
     f"layered paper-cutout parallax backgrounds with gentle camera moves, {pal}, soft grain. "
     f"CHARACTER LOCK: {name} must look EXACTLY like the attached reference sheet: {look}. {name} NEVER has a face: no eyes, no mouth, no nose, no eyebrows, no facial features at all; the head stays a solid flat black circle in every frame, from every angle, even in close-ups. {name} shows emotion only through body pose and small graphic marks. "
     "No other recurring characters; any other people are simple faceless sticker silhouettes. No text, no letters, no logos, no subtitles, no watermark. No dialogue, no music.")
SH = json.load(open(shots))
sheet = base64.b64encode(open(f'{film}/assets/char/sheet-small.jpg', 'rb').read()).decode()
jobs = [{"clip": n, "beat": x['beat'], "prompt": f"Video clip, 8 seconds, 16:9 landscape. Shot: {x['shot']}. {S}", "job": None, "chain_from": None} for n, x in enumerate(SH, 1)]
ids = []
for k in range(0, len(jobs), 20):  # API Muse nhận tối đa 20 video mỗi lần
    ids += req('/api/sequences', {"videos": [{"title": f"sticker clip {j['clip']:02d}", "prompts": [j['prompt']]} for j in jobs[k:k+20]],
               "continuity": False, "attachments": [{"mimeType": "image/jpeg", "dataBase64": sheet}]})['job_ids']
for j, i in zip(jobs, ids): j['job'] = i
r = {'job_ids': ids}
os.makedirs(f'{film}/assets/muse', exist_ok=True)
json.dump(jobs, open(f'{film}/assets/muse-jobs.json', 'w'), indent=1)
print('job', r['job_ids'], '→ chạy: cd', film, '&& nohup python3 src/clip_watch.py > muse_fetch.log &')
