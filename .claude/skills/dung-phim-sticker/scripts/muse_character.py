"""Tạo dự án Muse sticker + nhân vật, chờ Muse vẽ character sheet 3x3, khoá, chép về film/assets/char/.
Dùng: python3 muse_character.py <thư mục film> "<tên>" "<mô tả nhân vật bằng tiếng Anh>" [preset=diecut] [aspect=16:9]"""
import sys, json, subprocess, os
sys.path.insert(0, os.path.dirname(__file__)); from muse_api import req, wait_assets
film, name, desc = sys.argv[1:4]; preset = sys.argv[4] if len(sys.argv) > 4 else 'diecut'; aspect = sys.argv[5] if len(sys.argv) > 5 else '16:9'
pid = req('/api/mv', form={'title': f'Sticker · {name}', 'kind': 'scriptvideo'})['id']
req(f'/api/mv/{pid}', {'aspect': aspect, 'style': '2D die-cut sticker animation',
    'model_spec': {'style_preset': preset, 'genre': 'custom_script', 'scenes_count': 14}}, method='PATCH')
aid = req(f'/api/mv/{pid}/assets', {'kind': 'character', 'name': name, 'description': desc})['id']
req(f'/api/mv/{pid}/draw_all', {'kind': 'character'})
print('project', pid, 'asset', aid, '— đang chờ Muse vẽ…', flush=True)
A = wait_assets(pid, [aid])
os.makedirs(f'{film}/assets/char', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A[aid]['image_path'], f'{film}/assets/char/sheet.png'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{film}/assets/char/sheet.png', '-vf', 'scale=900:-1', f'{film}/assets/char/sheet-small.jpg'], check=True)
json.dump({'project': pid, 'character_asset': aid, 'name': name, 'description': desc}, open(f'{film}/assets/muse-sticker.json', 'w'), indent=1)
print('Xong: assets/char/sheet.png. XEM ảnh, ưng thì khoá: curl -X PATCH', f'http://127.0.0.1:8765/api/mv/assets/{aid}', "-H 'Content-Type: application/json' -d '{\"locked\":1}'")
