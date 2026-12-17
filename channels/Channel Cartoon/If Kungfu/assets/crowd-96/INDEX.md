# If Kungfu · 96 nhân vật quần chúng

2026-12-16 · [Phòng xem 360°](viewer.html) · [12 dân làng](sample.jpg) · [Toàn bộ](all.jpg) · [Tra từng GLB](models.md) · [Bảng thông số](catalog.csv)

Chọn nhóm và vóc dáng, xếp theo chiều cao, bấm nhân vật để phóng to. Kéo ngang để xoay. Khi giải nén, giữ models cạnh viewer.html để liên kết GLB hoạt động. Chiều cao tính đến đỉnh đầu, chưa tính búi tóc và mũ. Mỗi người có khớp vai, khuỷu, cổ tay, hông, gối và cổ chân. Chọn Đứng, Đi bộ hoặc Chạy. GLB có ba clip tại chỗ và gấu áo biến dạng theo bước chân. Viền mực có trong trình xem Three.js.

## Tái sử dụng

[Mã nhân vật](crowd.mjs) · [Mẫu giao diện](page.html) · [Đóng gói HTML](build.py) · [Xuất và đọc kiểm tra GLB](export.mjs) · [Kiểm tra giao diện](test.cjs) · [Giấy phép](THREE-LICENSE.txt)

Đơn vị mét, trục Y hướng lên, mặt hướng +Z. Dùng Three.js r170. Đặt THREE_DIR trỏ đến thư mục three rồi chạy node export.mjs và python3 build.py. Chạy node test.cjs trong dự án để chụp ảnh.

```js
import {createActor} from './crowd.mjs'
const actor = createActor(THREE, 37)
scene.add(actor.root)
// Mỗi khung hình
actor.pose(seconds)
```

- 2026-12-17 · [Kiểm tra xuyên vải](../toon-motion-qa/INDEX.md) · Đã cập nhật trình xem và GLB.
