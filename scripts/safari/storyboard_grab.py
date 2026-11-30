# Dùng: python3 scripts/safari/storyboard_grab.py <thư mục ra> <video_id> [video_id ...]
# Lấy ảnh xem trước (storyboard, 320x180, vài giây/ô) mà YouTube công khai cho thanh tua, ghép thành bảng có mốc giờ.
# Đọc spec qua Safari (storyboard_spec.js), tải ảnh từ i.ytimg.com bằng curl thường. Chỉ xem, không tải video.
# (Tải video bằng yt-dlp và lấy khung qua canvas/screencapture đều không dùng: vi phạm điều khoản / Safari trả màn hình đen.)
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
out, ids = sys.argv[1], sys.argv[2:]
here = os.path.dirname(os.path.abspath(__file__))
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 22)
for vid in ids:
    d = os.path.join(out, 'storyboard', vid); os.makedirs(d, exist_ok=True)
    spec = json.loads(subprocess.run([f'{here}/safari_read.sh', f'https://www.youtube.com/watch?v={vid}', f'{here}/storyboard_spec.js', '8'], capture_output=True, text=True).stdout)
    json.dump(spec, open(os.path.join(out, f'{vid}-storyboard.json'), 'w'))
    parts = spec['spec'].split('|')
    w, h, cnt, cols, rows, iv, name, sig = parts[-1].split('#')   # mức lớn nhất (320x180)
    w, h, cnt, cols, rows, iv = map(int, (w, h, cnt, cols, rows, iv))
    tiles = []
    for i in range(math.ceil(cnt / (cols * rows))):
        f = os.path.join(d, f'sheet-{i:02d}.jpg')
        subprocess.run(['curl', '-s', '-o', f, parts[0].replace('$L', str(len(parts) - 2)).replace('$N', name.replace('$M', str(i))) + '&sigh=' + sig])
        im = Image.open(f).convert('RGB')
        tiles += [im.crop((c * w, r * h, c * w + w, r * h + h)) for r in range(rows) for c in range(cols)]
    tiles = tiles[:cnt]; step = iv / 1000
    for k in range(0, len(tiles), 20):
        g = Image.new('RGB', (4 * w, 5 * h), 'white')
        for j, t in enumerate(tiles[k:k + 20]):
            x, y = (j % 4) * w, (j // 4) * h; s = int((k + j) * step)
            g.paste(t, (x, y)); ImageDraw.Draw(g).text((x + 6, y + 4), f'{s // 60}:{s % 60:02d}', font=font, fill='yellow', stroke_width=2, stroke_fill='black')
        g.save(os.path.join(d, f'bang-{k // 20 + 1}.jpg'), quality=85)
    print(vid, cnt, 'ô, mỗi', step, 'giây')
