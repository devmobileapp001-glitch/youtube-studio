---
ngày: 2026-12-18
loại: Hồ sơ kênh
nguồn: Chủ kênh If Kungfu
tags: [If Kungfu, DriftPlus, 3D]
tóm tắt: DriftPlus là nhân vật chính mặc định của If Kungfu.
---
# If Kungfu
- 2026-12-19 · Chốt **Son V6 Final** làm nhân vật chính chính thức (model nền Gió Bụi V6 / DriftPlus). Tủ đồ 4 trang phục dùng chung 160 động tác & 24 biểu cảm: **Áo Tanktop** (vai rộng liền khối), **Áo Học sinh** (sơ mi trắng cộc tay & cà vạt sẫm), **Cởi trần** và **Áo Gió Bụi**. Đã chỉnh cổ ngắn gọn không nhô, bàn tay 5 ngón dài viền mực đậm rõ nét; đồng bộ toàn bộ 13 GLB & 7 gói ZIP Final và dọn sạch các bản nhân vật chính cũ.
- 2026-12-18 · Chỉ giữ [Gió Bụi V6 Final](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/DP004) trong dự án và Frame Studio. Hai trạng thái trang phục dùng chung 160 động tác và trình ghép combo.
- 2026-12-18 · [Frame Studio · 160 động tác Toon](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/KF05) · [Đá xoay trên không](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/TK01) · 201 mẫu If Kungfu và 62 mẫu Toon khác. Chọn **Đổi nhân vật · Giữ động tác** để chuyển mẫu hoặc **Cận mặt** để xem biểu cảm.
- 2026-12-18 · DriftPlus V6 · [Ánh mắt và biểu cảm](../assets/drift-motion/eyes.mp4) · [Cận mặt](../assets/drift-motion/Studio.html#DP001-face) · [Khoanh tay suy nghĩ](../assets/drift-motion/Studio.html#DP012-face) · [Thái Cực 36 thế](../assets/drift-motion/forms/Studio.html#KF05) · [Vân thủ](../assets/drift-motion/forms/Studio.html#KF05-6)
- 2026-12-18 · [TK01 · Bay xoay móc sau 360°](../assets/drift-motion/forms/Studio.html#TK01) · [Quay chậm](../assets/drift-motion/forms/TK01-slow.mp4) · [Đòn kết bài Taekwondo](../assets/drift-motion/forms/Studio.html#KF02-36) · [GLB mặc áo](../assets/drift-motion/forms/DriftPlus-TK01.glb) · [GLB cởi trần](../assets/drift-motion/athletic/Athletic-TK01.glb)
- 2026-12-18 · [DriftPlus cởi trần, bàn tay lớn hơn 8%](../assets/drift-motion/athletic/INDEX.md) · [Ảnh](../assets/drift-motion/athletic/preview.jpg) · [Taekwondo xoay 360°](../assets/drift-motion/forms/Studio.html#KF02-18) · [Thái Cực](../assets/drift-motion/forms/Studio.html#KF05) · [Vịnh Xuân](../assets/drift-motion/forms/Studio.html#KF06)
- 2026-12-18 · [20 phản ứng trúng đòn, mất trụ và ngã văng](../assets/drift-motion/forms/INDEX.md) · [Xem RX16](../assets/drift-motion/forms/Studio.html#RX16) · [GLB](../assets/drift-motion/forms/DriftPlus-Reactions.glb) · [Thời điểm va chạm](../assets/drift-motion/forms/hit-timing.csv) · [ZIP](../assets/drift-motion/forms/DriftPlus-Reactions.zip)

Kiểm tra GLB ngày 2026-12-18 cho thấy 52 nút có hoạt ảnh, gồm cả tóc. Các clip `idle`, `walk`, `run` điều khiển từng phần rời. File chưa có bộ xương gắn vào lưới (0 skin).

Dùng **DriftPlus** làm nhân vật chính khi viết kịch bản, phân cảnh và dựng video mới, trừ khi chủ kênh chỉ định vai chính khác.

Chọn **Gió Bụi V6** trong Frame Studio (ID `e7a5fa0a0cbe75ca`). Dùng [model GLB](../assets/magic-toon-v6/DriftPlus/model.glb) hoặc [rig Three.js](../assets/magic-toon-v6/DriftPlus/actor.mjs) với `createActor(THREE, {name: 'DriftPlus'})`. Giữ tạo hình V6 xuyên suốt các cảnh.

## Thư viện chuyển động · 2026-12-18

Khi dựng DriftPlus có võ thuật hoặc sinh hoạt, dùng [GLB 129 clip](../assets/drift-motion/DriftPlus-126.glb) hoặc [rig Three.js](../assets/drift-motion/motion.mjs). Tra [126 động tác](../assets/drift-motion/Gallery.html) theo mã DP001–DP126. Bản gốc trong Frame Studio vẫn có 3 clip.

2026-12-18 · Dùng Motion V2 cho DriftPlus. Đòn nhanh dứt khoát, hông dẫn trước vai, đầu theo hướng nhìn và trọng tâm. Giữ nhịp chậm liền mạch cho Thái Cực Quyền. Dùng thời lượng V2 trong [danh mục](../assets/drift-motion/catalog.csv).

2026-12-18 · Motion V3 thay V2 cho phim mới. Dùng [thời lượng V3](../assets/drift-motion/catalog.csv). So tư thế chân và thân qua nút chuyển phiên bản tại [phòng tập](../assets/drift-motion/Studio.html#DP048).

2026-12-18 · [DriftPlus Motion V4](../assets/drift-motion/INDEX.md) là bản mặc định mới. Giữ nhịp và mã 126 động tác V3, tăng biên độ cơ thể theo từng nhóm, xoay ngực độc lập với hông.

2026-12-18 · [Bộ 10 bài DriftPlus](../assets/drift-motion/forms/INDEX.md) dùng cho cảnh võ liên hoàn KF01–KF06 và thiền, hít đất, plank, squat EX01–EX04. Bộ này tách riêng khỏi 126 clip rời.
