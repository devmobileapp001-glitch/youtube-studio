---
ngày: 2026-12-16
loại: Bộ 60 nhân vật quần chúng & vai phụ 3D Toon Three.js
nguồn: Đồng bộ phong cách đầu tròn toon Bo & Cleo (tao-nhan-vat-toon) và dàn vai PantheonIF
tags: [PantheonIF, Crowd, Three.js, GLB, 60 nhân vật]
tóm tắt: Bộ 60 nhân vật quần chúng & vai phụ (P001–P060) đồng bộ tỷ lệ, viền mực, bóng phân mảng và hoạt ảnh đứng/đi/chạy với Bo & Cleo.
---

# PantheonIF · Bộ 60 Nhân Vật Quần Chúng Toon 3D

[Phòng xem 360°](viewer.html) · [So cùng Bo & Cleo](with-bo-cleo.jpg) · [12 mẫu đầu](sample.jpg) · [Cảnh bước đi](walk.jpg) · [Tổng quan cả 60](all.jpg) · [Danh mục 60 GLB](models.md) · [Bảng thông số CSV](catalog.csv)

Bộ 60 nhân vật quần chúng & vai phụ (`P001`–`P060`) thiết kế đồng bộ 100% phong cách với [Bo & Cleo](../pantheon-bo-cleo/INDEX.md): đầu tròn toon, mặt tối giản có chớp mắt (nữ có mi cong), 12 kiểu tóc & mũ (mái rẽ, bồng, nhọn, afro, ngắn, sóng dài, bob, đuôi ngựa, búi, 2 chỏm, mũ len pom-pom, mũ lưỡi trai / cảnh sát / bảo hộ), 5 vóc dáng và chiều cao từ `124–183 cm`.

Trong [viewer.html](viewer.html) (chạy ngoại tuyến): lọc theo **6 nhóm vai trò** (`Học sinh`, `Văn phòng`, `Thể thao`, `Gia đình`, `Phố xá`, `Chuyên môn`), **Nam / Nữ**, **Vóc dáng**, bật trực tiếp **Đứng / Đi bộ / Chạy** ở `0.25×`–`1×`, bấm **So cùng Bo & Cleo** để đối chiếu tỷ lệ, kéo ngang xoay 360° hoặc bấm vào từng người để phóng to và tải GLB.

## 6 nhóm nhân vật (60 mẫu)
- **Học sinh (10 người):** kèm `P001` (vibe Max áo hoodie xanh + tóc afro) và `P002` (vibe Tanner áo gile + mũ đỏ), bạn cùng lớp mặc varsity, cardigan + váy xếp ly, blazer, hoodie, tai nghe.
- **Văn phòng & Giáo viên (10 người):** blazer/vest có cà vạt, cardigan + váy, gile sơ mi, kính, ria.
- **Thể thao & CLB (10 người):** áo gym sọc ngực, quần đùi tất trắng, giày thể thao, tóc đuôi ngựa / mũ lưỡi trai.
- **Gia đình & Hàng xóm (10 người):** kèm `P003` (Mẹ Bo mặc tạp dề tóc búi), `P004` (Bé học sinh áo phao đỏ + tai nghe), bố, bà tóc bạc đeo kính, trẻ nhỏ.
- **Phố xá & Dịch vụ (10 người):** nhân viên quán mặc tạp dề, người đi phố quàng khăn + mũ len, du khách mặc gile, áo phông.
- **Chuyên môn & An ninh (10 người):** vệ sĩ/đặc vụ mặc vest + kính râm + phù hiệu vàng, cảnh sát, bác sĩ/y tá đeo ống nghe, kỹ thuật áo phản quang + mũ bảo hộ, phi công.

## Dùng lại trong cảnh phim Three.js

```js
import { createActor } from './crowd.mjs'
const npc = createActor(THREE, 1) // id: 1..60 (P001..P060)
scene.add(npc.root)
// Mỗi khung hình (cùng hệ trục Y lên, mặt hướng +X và tỷ lệ với Bo & Cleo):
npc.pose(seconds, 'walk', { travel: false }) // 'idle' | 'walk' | 'run'
```

## Định dạng, giới hạn & tái dựng
- **Three.js (`crowd.mjs` & `viewer.html`):** giữ đầy đủ cel-shading 3 tầng, viền mực `#231e35`, chớp mắt, váy nhún/đung đưa và 3 chu kỳ `idle`, `walk`, `run`.
- **60 tệp GLB (`models/P001.glb`–`P060.glb`, bản 17/12):** mỗi tệp có sẵn 3 clip tại chỗ `idle`, `walk` và `run`. Váy, tạp dề và áo dài có chuyển động vải riêng. Các model, dùng `MeshStandardMaterial` màu gốc; không chứa shader GLSL, viền mực hay bộ xương skinning.
- **Mã dựng & kiểm tra:** [crowd.mjs](crowd.mjs) · [build.mjs](build.mjs) · [export.mjs](export.mjs) · [render.cjs](render.cjs) · [THREE-LICENSE.txt](THREE-LICENSE.txt).

- 2026-12-17 · [Kiểm tra xuyên vải](../toon-motion-qa/INDEX.md) · Đã cập nhật trình xem và GLB.
