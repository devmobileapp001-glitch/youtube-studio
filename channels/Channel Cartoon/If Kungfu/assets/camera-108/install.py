# ngày 2026-12-17 | loại đồng bộ | nguồn If Kungfu | tags camera | tóm tắt Cập nhật tài liệu skill camera
from pathlib import Path
import sys,shutil
here=Path(__file__).resolve().parent
workspace=here.parents[1]
shared=(workspace.parent/'skill').resolve()
root=shared if '--shared' in sys.argv else workspace
cam=root/'xuong-dung-phim-cartoon/skills/dao-dien-camera'
if root==shared:assert cam.resolve()==(Path.home()/'.codex/skills/dao-dien-camera').resolve()
for ext in ['md','json','csv']:
 p=here/('camera-108.'+ext)
 shutil.copyfile(p,cam/'references'/p.name)
page=cam/'SKILL.md'
text=page.read_text()
if 'camera-108.md' not in text:
 anchor='# Đạo diễn camera\n'
 assert anchor in text
 text=text.replace(anchor,anchor+'''
## Thư viện 108 mục
Khi cần chọn góc máy, chuyển động, đặc tả tay, chân, mắt, biểu cảm hoặc chuyển cảnh, tra [mục lục](references/camera-108.md) theo từ khóa rồi lấy đúng mã trong [cấu hình](references/camera-108.json) hoặc [CSV](references/camera-108.csv). Có 90 mẫu shot và 18 hướng dẫn phối hợp cảnh hoặc hậu kỳ. Đọc mục tương ứng, đổi tọa độ, tên diễn viên và nhịp theo phim. Các mã F gắn với nhịp diễn xuất riêng của Kian. Không mặc định shot tự tạo chuyển động nhân vật hay độ sâu nét. Với F08 cần bộ xử lý nét theo chiều sâu. T02 và T03 chỉ dùng từ cú thứ hai. Nếu cần, ghi mã đã chọn trong bảng máy để dễ sửa.
''')
 page.write_text(text)
if root==shared:
 p=root/'INDEX.md'
 if 'camera-108.md' not in p.read_text():
  with p.open('a') as out:out.write('\n- 2026-12-17 · [Đạo diễn camera](xuong-dung-phim-cartoon/skills/dao-dien-camera/SKILL.md) · [108 mục](xuong-dung-phim-cartoon/skills/dao-dien-camera/references/camera-108.md) · [JSON](xuong-dung-phim-cartoon/skills/dao-dien-camera/references/camera-108.json) · [CSV](xuong-dung-phim-cartoon/skills/dao-dien-camera/references/camera-108.csv) · [Bộ chọn If Kungfu](../If%20Kungfu/assets/camera-108/Camera.html)\n')
print(cam)
