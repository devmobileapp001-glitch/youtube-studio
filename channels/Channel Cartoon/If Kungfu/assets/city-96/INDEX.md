# City Cast 96 · 2026-12-16

[Phòng xem 360°](viewer.html) · [Mẫu](sample.jpg) · [12 cảnh sát](unit.jpg) · [Cận cảnh](police.jpg) · [Tổng quan](all.jpg) · [Danh mục 96 GLB](models.md) · [Thông số CSV](catalog.csv)

Bộ quần chúng đô thị Âu Mỹ. Đồng phục hư cấu. Lọc nhóm và vóc dáng, chọn người để phóng to, kéo ngang để xoay. Giữ thư mục models cạnh viewer.html khi giải nén. Chiều cao 105–193 cm chưa tính tóc và mũ. Mỗi người có khớp vai, khuỷu, cổ tay, hông, gối và cổ chân. Chọn Đứng, Đi bộ hoặc Chạy. GLB có ba clip tại chỗ và gấu áo biến dạng theo bước chân. GLB dùng màu đỉnh, viền toon ở trình xem Three.js.

## Dựng lại

[Mã nhân vật](crowd.mjs) · [Giao diện](page.html) · [Đóng gói HTML](build.py) · [Xuất và đọc kiểm tra GLB](export.mjs) · [Kiểm tra trình xem](test.cjs) · [Giấy phép](THREE-LICENSE.txt)

Đơn vị mét, trục Y lên, mặt hướng +Z. Dùng Three.js r170. Đặt THREE_DIR trỏ đến thư mục three rồi chạy node export.mjs và python3 build.py. Chạy node test.cjs trong dự án để chụp ảnh.

```js
import {createActor} from './crowd.mjs'
const actor = createActor(THREE, 1)
scene.add(actor.root)
// Mỗi khung hình
actor.pose(seconds)
```

## Bảng màu ban ngày

[So sánh trước và sau](compare.jpg) · Hàng trên là bản cũ, hàng dưới là bản mới. Tham chiếu cảnh sân trường ở 06:14 của video oSgkWVO6w-c. Màu mới được lưu vào 96 GLB. Ánh sáng phân mảng, viền mực và bóng tím được dựng trong Three.js.

- 2026-12-17 · [Kiểm tra xuyên vải](../toon-motion-qa/INDEX.md) · Đã cập nhật trình xem và GLB.
