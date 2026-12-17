---
ngày: 2026-12-16
loại: Model Three.js Gió Bụi V5
nguồn: Magic Gió Bụi V4 và yêu cầu tăng mật độ tóc, phủ thêm phía sau
tags: [Magic, Three.js, tóc, DriftPlus]
tóm tắt: Thêm 16 lọn thành 29, mở rộng tóc hai bên và vuốt nhẹ xuống sau đầu.
---

# Magic · Gió Bụi V5

[Trình xem ngoại tuyến](DriftPlus/viewer.html) · [So sánh V4 trên, V5 dưới](compare.jpg) · [Sáu góc V5](views.jpg) · [Chân dung](portrait.jpg) · [Phim xoay 6 giây](drift-plus.mp4)

Kéo ngang để xoay, chọn Đứng để soi phía sau gáy hoặc Chạy để xem độ nảy của tóc. Các lọn sau chuyển động nhẹ hơn để giữ phần chân tóc bám đầu. Tóc chuyển động theo pha, không mô phỏng gió vật lý.

- [Module Three.js](DriftPlus/actor.mjs) dùng createActor(THREE). Kiểu drift trong module V5 có 29 lọn. V4 và skill dùng chung được giữ nguyên.
- [GLB](DriftPlus/model.glb) có chuyển động của 29 lọn trong idle, walk, run. Màu và viền toon đầy đủ nằm ở bản Three.js. [Giấy phép Three.js](DriftPlus/THREE-LICENSE.txt).
- [Kiểm tra dáng đi và chạy](check.jsonl) · [Render](render.cjs) · [Ghép video và so sánh](encode.sh). Chạy node render.cjs film rồi sh encode.sh tại thư mục này. Bước tạo ảnh so sánh đọc thêm ../magic-toon-v4/drift.mp4.
