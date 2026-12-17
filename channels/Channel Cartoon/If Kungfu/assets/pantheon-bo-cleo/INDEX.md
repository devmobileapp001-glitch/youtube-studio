---
ngày: 2026-12-16
loại: Bộ nhân vật 3D Toon Three.js độc lập
nguồn: Skill tao-nhan-vat-toon (bản sao cục bộ) + thiết kế Bo & Cleo kênh PantheonIF
tags: [PantheonIF, Bo, Cleo, Three.js, GLB, tao-nhan-vat-toon]
tóm tắt: Bo và Cleo kênh PantheonIF dựng lại theo chuẩn Three.js toon đầu tròn, viền mực, tay 5 ngón, áo/váy biến dạng và 3 chu kỳ chuyển động.
---

# PantheonIF · Bo & Cleo Toon 3D

[Phòng xem chung 360°](Studio.html) · [Toàn thân chính diện](cast.jpg) · [Cận mặt](faces.jpg) · [Góc 3/4](pair-34.jpg) · [Sau lưng](pair-back.jpg)

Dựng từ bản sao độc lập của skill `tao-nhan-vat-toon` (`skill/`), giữ nguyên hệ vận động Three.js r170, tay 5 ngón có móng, lưới vải `64 × 40` biến dạng theo đùi, đổ bóng phân mảng và viền mực. Mở [Studio.html](Studio.html) ngoại tuyến để xem **Bo & Cleo** đứng cạnh nhau hoặc từng người riêng ở 360°, bật/tắt `Đứng`, `Đi bộ`, `Chạy`, `0.25×`, `Cận mặt`, `Soi chân`.

## Bo

Đầu tròn da kem ấm, tóc xanh đêm `#253b68` ngôi giữa bồng mái chữ M, tai nhỏ, áo khoác varsity than `#2a2936` tay kem cổ & gấu bo 2 sọc cam `#f07a2a`, 3 khuy kem, chữ **B** cam viền kem ở ngực, quần tối và giày thể thao kem dây cam.

- [Xem 360°](Bo/viewer.html) · [Bảng 4 góc & chạy](Bo/turn.jpg) · [Module Three.js](Bo/actor.mjs) · [GLB 3 chu kỳ](Bo/model.glb) · [Kiểm tra chuyển động](Bo/check.jsonl)
- Kết quả `check.mjs`: `walk` **PASS** (`maxRollingResidual: 1.24e-7`, `maxSoleGap: 0.00012`, `loopError: 0`), `run` **PASS** (`maxRollingResidual: 3.85e-7`, `maxSoleGap: 0.00013`, `loopError: 0`).
- GLB: 3 clip tại chỗ `idle` (2.500s / 52 tracks), `walk` (1.042s / 57 tracks), `run` (0.694s / 57 tracks).

## Cleo

Đầu tròn da trắng ngà, mắt nâu hạt dẻ có mi cong và má hồng, tóc sóng dài nâu hạt dẻ `#6b3c2c` mái chéo kèm **kẹp hoa 5 cánh hồng nhụy vàng**, áo hồng pastel `#e8a2b8` **cổ ngang ngực trễ vai lộ nhẹ 2 vai** (nẹp & viền kem, 3 khuy ngọc, tạo khối vòng 1 cân đối), váy xếp ly xanh navy `#2f3b66` chuyển động nhún & đung đưa nhịp nhàng theo bước chân, tất trắng và giày đỏ rượu `#8e2a3c`.

- [Xem 360°](Cleo/viewer.html) · [Bảng 4 góc & chạy](Cleo/turn.jpg) · [4 pha váy khi bước đi](Cleo/walk-skirt.jpg) · [Module Three.js](Cleo/actor.mjs) · [GLB 3 chu kỳ](Cleo/model.glb) · [Kiểm tra chuyển động](Cleo/check.jsonl)
- Kết quả `check.mjs`: `walk` **PASS** (`maxRollingResidual: 1.24e-7`, `maxSoleGap: 0.00012`, `loopError: 0`), `run` **PASS** (`maxRollingResidual: 3.85e-7`, `maxSoleGap: 0.00013`, `loopError: 0`).
- GLB: 3 clip tại chỗ `idle` (2.500s / 49 tracks), `walk` (1.042s / 54 tracks), `run` (0.694s / 54 tracks).

## Dùng lại trong cảnh phim Three.js

```js
import { createActor } from './Bo/actor.mjs' // hoặc './Cleo/actor.mjs'
const actor = createActor(THREE)
scene.add(actor.root)
// Mỗi khung hình (truyền { travel: false } nếu tự dịch chuyển actor.root):
actor.pose(seconds, 'walk')
```

## Giới hạn & Ghi chú kỹ thuật

- **Bản Three.js (`actor.mjs` & `viewer.html`):** giữ đầy đủ shader cel-shading 3 tầng, viền mực đen-tím, chữ **B** sắc nét theo SDF, đường xếp ly váy, điều khiển độ gập bàn tay (`grip`) và góc nhìn (`look`).
- **Bản GLB (`model.glb`):** lưu 3 hoạt ảnh tại chỗ `idle`, `walk`, `run` bằng transform các nhóm bộ phận và morph target của lưới áo/váy, kèm màu đỉnh cho áo varsity Bo và cardigan/váy xếp ly Cleo. Không chứa shader GLSL, viền mực, chữ **B** SDF, điều khiển ngón tay động hay bộ xương skinning để retarget.

## Tệp dựng lại

- [Pipeline kiểm tra + dựng viewer + xuất GLB](pipeline.mjs) · [Đóng gói viewer](build-viewers.mjs) · [Chụp kiểm tra Playwright](render.cjs) · [Bản sao skill cục bộ](skill/SKILL.md) · [Giấy phép Three.js](THREE-LICENSE.txt).
