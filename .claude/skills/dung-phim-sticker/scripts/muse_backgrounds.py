"""Muse vẽ nền sticker (không người) cho các ảnh tĩnh [GPT], chờ xong, lưu assets/gpt/imgNN.png 1920x1080.
bgs.json: [{"beat": số câu, "name": "tên ngắn", "desc": "mô tả nền tiếng Anh, KHÔNG có người"}, ...] theo thứ tự [GPT] trong script.md
Dùng: python3 muse_backgrounds.py <film> bgs.json ["<bảng màu>"]"""
import sys, json, os, subprocess
sys.path.insert(0, os.path.dirname(__file__)); from muse_api import req, wait_assets
film, bgs = sys.argv[1:3]; pal = sys.argv[3] if len(sys.argv) > 3 else ''
meta = json.load(open(f'{film}/assets/muse-sticker.json')); pid = meta['project']
ids = []
for x in json.load(open(bgs)):
    d = x['desc'] + (f'. {pal}' if pal else '') + '. Leave open space in the lower left third for a character to be added later.'
    ids.append(req(f'/api/mv/{pid}/assets', {'kind': 'location', 'name': x['name'], 'description': d})['id'])
req(f'/api/mv/{pid}/draw_all', {'kind': 'location'}); print('đang vẽ', ids, flush=True)
A = wait_assets(pid, ids); os.makedirs(f'{film}/assets/gpt', exist_ok=True)
for n, i in enumerate(ids, 1):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A[i]['image_path'], '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080', f'{film}/assets/gpt/img{n:02d}.png'], check=True)
meta['backgrounds'] = ids; json.dump(meta, open(f'{film}/assets/muse-sticker.json', 'w'), indent=1); print('xong', len(ids), 'ảnh')
