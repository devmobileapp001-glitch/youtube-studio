---
ngày: 2026-12-16
loại: Model nhân vật Three.js
nguồn: Magic Gió Bụi V5
tags: [Magic, tóc mái, Three.js]
tóm tắt: V6 thêm ba lọn mái phía trước, giữ nguyên đỉnh và sau đầu V5.
---

# Magic · Gió Bụi V6 (Son V6 Final)
- 2026-12-19 · **Son V6 Final** · [Bảng 4 trang phục](../drift-motion/son-outfits.jpg) · [Gói Final](../drift-motion/Son-V6-Final.zip) · [Model ZIP](Magic-Drift-V6.zip). Thu gọn cổ, bỏ phần nhô dưới cổ, tăng chiều dài & độ đậm nét viền mực 5 ngón tay.
- 2026-12-18 · Gió Bụi V6 · [24 sắc thái ánh mắt](../drift-motion/expressions.jpg) · [So sánh 12 biểu cảm khi chuyển động](../drift-motion/gaze.mp4) · [Bộ biểu cảm và Studio](../drift-motion/DriftPlus-Faces.zip).
- 2026-12-18 · Gió Bụi V6 · [24 biểu cảm](../drift-motion/expressions.jpg) · [Studio](http://127.0.0.1:4178/#motions) · [GLB mặc áo](../drift-motion/DriftPlus-Faces.glb) · [GLB không mặc áo](../drift-motion/athletic/Athletic-Faces.glb). Chọn Biểu cảm và Cận mặt. Chọn Theo động tác để khôi phục diễn xuất tự động.
- 2026-12-18 · Chỉ giữ [Gió Bụi V6 Final](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/DP004) trong dự án và Frame Studio. Hai trạng thái trang phục dùng chung 160 động tác và trình ghép combo.
- 2026-12-18 · Gió Bụi V6 · [Ánh mắt khi ra đòn](../drift-motion/eyes.jpg) · [Thả lỏng, tung đấm và suy nghĩ](../drift-motion/eyes.mp4). Hạ nhẹ đầu mày, nheo mí trong theo lực ra đòn. Giữ biểu cảm cũ cho các mẫu Toon khác.
- 2026-12-18 · DriftPlus V6 · [Ánh mắt và biểu cảm](../drift-motion/eyes.mp4) · [Cận mặt](../drift-motion/Studio.html#DP001-face) · [Khoanh tay suy nghĩ](../drift-motion/Studio.html#DP012-face) · [Thái Cực 36 thế](../drift-motion/forms/Studio.html#KF05) · [Vân thủ](../drift-motion/forms/Studio.html#KF05-6)

Tạo hình mắt được dựng trong [actor.mjs](DriftPlus/actor.mjs). Chạy `node eyes.mjs` tại đây để áp dụng mắt và các kênh hoạt ảnh vào GLB và trình xem từ chính model V6 hiện tại. Trình phát GLB cần hỗ trợ morph target và màu đỉnh.


[Trình xem](DriftPlus/viewer.html) · [Cận mặt](portrait.jpg) · [Sáu góc](views.jpg) · [Video 6 giây](drift-plus.mp4)

Breeze là lọn giữa hơi lệch, FineSweep và SplitTip là hai lọn mảnh hai bên. Tổng cộng 32 lọn. Tóc chuyển động theo nhịp nhân vật. Ba lọn mới đều có hoạt ảnh trong idle, walk, run. Trình xem giữ màu toon và viền. GLB dùng vật liệu chuẩn.

[Module Three.js](DriftPlus/actor.mjs) · [GLB](DriftPlus/model.glb) · [Giấy phép](DriftPlus/THREE-LICENSE.txt) · [Kiểm tra đi và chạy](check.jsonl) · [Render](render.cjs) · [Ghép phim](encode.sh)

Chạy node render.cjs film và sh encode.sh tại thư mục này để xuất lại. Ảnh so sánh dùng thêm clip trong thư mục magic-toon-v5.
