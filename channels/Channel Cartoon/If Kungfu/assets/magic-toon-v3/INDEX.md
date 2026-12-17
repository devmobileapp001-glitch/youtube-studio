---
ngày: 2026-12-16
loại: Nhân vật Three.js độc lập và chuyển động V3
nguồn: Magic Toon V2 của If Kungfu, video tham chiếu oSgkWVO6w-c do người dùng cung cấp
tags: [Magic, toon, walk, run, GLB, Three.js]
tóm tắt: Model Magic tách khỏi phim, có chu kỳ đứng, đi, chạy và trình soi chân xoay 360 độ.
---

# Magic · Three.js V3

[Mở trình xem ngoại tuyến](Magic/viewer.html) · [Video 10 giây](motion.mp4) · [Các tư thế](poses.jpg) · [Model GLB](Magic/model.glb) · [Tải gói nhân vật](Magic-v3.zip)

Kéo để xoay, chọn **Soi chân**, chuyển tốc độ 0.25×, dùng phím cách để dừng rồi ← → để tiến lùi 1/30 giây. Clip mẫu 1600 × 900, 30 fps, không tiếng. Năm giây đầu đi, năm giây sau chạy. Mỗi phần có góc ngang, chếch và cận chân.

## Dùng trong phim

Mã nguồn chính là [Magic/actor.mjs](Magic/actor.mjs). Model không kèm máy quay, phông hay mặt sàn. Trục Y hướng lên, tiến theo +X. Gọi pose với thời gian tính bằng giây.

```js
import * as THREE from 'three'
import {createActor} from './Magic/actor.mjs'
const magic = createActor(THREE)
scene.add(magic.root)
function frame(seconds) {
  magic.pose(seconds, 'run')
}
```

Chọn idle, walk hoặc run. Nếu tự di chuyển gốc, truyền thêm {travel:false}. Không dịch hai lần. Ở tỷ lệ 1, vận tốc đi 1.392 và chạy 3.9456 đơn vị mỗi giây. Khi đổi chế độ, cộng phần đường đã đi vào vị trí gốc, đặt lại thời gian riêng cho chế độ mới. Đổi hướng bằng magic.root.rotation.y. Độ nắm tay tùy chỉnh qua grip, quay đầu bằng look tính theo radian.

GLB chứa ba hoạt ảnh tại chỗ, các bộ phận có keyframe và áo có morph. Vật liệu chuẩn, thế bàn tay cố định. Dùng module Three.js hoặc trình xem để giữ viền mực, bóng phân tầng, đường chỉ và chuyển động ngón. Chưa có bộ xương skinning để retarget. [Giấy phép Three.js](Magic/THREE-LICENSE.txt).

## Kiểm tra và dựng lại

[Kết quả kiểm tra](check.jsonl) lấy 240 mẫu mỗi chu kỳ trên bản Three.js. Đi có 58 mẫu hai chân cùng trụ, chạy có 76 mẫu bay. Khoảng hở đế lớn nhất trong pha trụ dưới 0.00013 đơn vị. Đo trên hình học đế, không tính viền mực. Chỉ số này không chứng minh chuyển động giống người thật hay bảo đảm không có giao cắt ở mọi góc. Trình xem dùng sàn kẻ ô và bóng chiếu để đánh giá bằng mắt.

- [Nguồn phát triển trước khi đóng gói](actor.mjs) · [Đọc các mốc hông, gối, chân](probe.mjs).
- [Render](render.cjs) bằng node render.cjs film rồi chạy [ghép video](encode.sh) bằng sh encode.sh. Khung tạm ở /tmp/kftoon3.
- [Skill](../../tao-nhan-vat-toon/SKILL.md) · [Thông tin giao diện](../../tao-nhan-vat-toon/agents/openai.yaml) · [Hướng dẫn hình dáng](../../tao-nhan-vat-toon/references/tao-hinh.md) · [Chuyển động](../../tao-nhan-vat-toon/references/chuyen-dong.md).
- [Mẫu model](../../tao-nhan-vat-toon/assets/actor.mjs) · [Mẫu trình xem](../../tao-nhan-vat-toon/assets/view.html) · [Tạo nhân vật](../../tao-nhan-vat-toon/scripts/build.mjs) · [Đo bước chân](../../tao-nhan-vat-toon/scripts/check.mjs) · [Xuất GLB](../../tao-nhan-vat-toon/scripts/export.mjs).
