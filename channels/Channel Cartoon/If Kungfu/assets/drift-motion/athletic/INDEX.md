---
ngày: 2026-12-18
loại: Biến thể nhân vật 3D
nguồn: DriftPlus V6 · If Kungfu
tags: [DriftPlus, Three.js, Taekwondo]
tóm tắt: Bản tập luyện cởi trần, cơ ngực, bụng sáu múi, bắp tay vừa và bàn tay tăng 8%.
---
# DriftPlus V6 · Bản tập luyện
- 2026-12-18 · Gió Bụi V6 · [24 sắc thái ánh mắt](../expressions.jpg) · [So sánh 12 biểu cảm khi chuyển động](../gaze.mp4) · [Bộ biểu cảm và Studio](../DriftPlus-Faces.zip).
- 2026-12-18 · Gió Bụi V6 · [24 biểu cảm](../expressions.jpg) · [Studio](http://127.0.0.1:4178/#motions) · [GLB mặc áo](../DriftPlus-Faces.glb) · [GLB không mặc áo](../athletic/Athletic-Faces.glb). Chọn Biểu cảm và Cận mặt. Chọn Theo động tác để khôi phục diễn xuất tự động.
- 2026-12-18 · [Gió Bụi V6 · da ngà ấm, rám nhẹ](belt.jpg) khi không mặc áo. Mặc áo lại sẽ khôi phục màu da gốc.
- 2026-12-18 · Gió Bụi V6 không mặc áo · [Đai đỏ viền vàng, sẹo cũ và bụi trên thân, hai vai](belt.jpg) · [Đá xoay](belt-kick.jpg) · [Kiểm tra 6 GLB](validation.txt)
- 2026-12-18 · DriftPlus V6 · [Ánh mắt và biểu cảm](../eyes.mp4) · [Cận mặt](../Studio.html#DP001-face) · [Khoanh tay suy nghĩ](../Studio.html#DP012-face) · [Thái Cực 36 thế](../forms/Studio.html#KF05) · [Vân thủ](../forms/Studio.html#KF05-6)
- 2026-12-18 · [TK01 · Bay xoay móc sau 360°](../forms/Studio.html#TK01) · [Quay chậm](../forms/TK01-slow.mp4) · [Đòn kết bài Taekwondo](../forms/Studio.html#KF02-36) · [GLB mặc áo](../forms/DriftPlus-TK01.glb) · [GLB cởi trần](../athletic/Athletic-TK01.glb)
- 2026-12-18 · [DP012 · Khoanh tay suy nghĩ](../Studio.html#DP012) · Tay trái vào dưới, tay phải gác trên, sau đó cúi đầu. [Ảnh ở bốn góc](../DP012.jpg) · [Kiểm tra ở 120 fps](../fold-report.txt)

[Xem nhân vật](../Studio.html#DP001) · [Ảnh nhiều góc](preview.jpg) · [Xem bài quyền](../forms/Studio.html#KF05) · [Gói tải](DriftPlus-Athletic.zip)

Nút **Mặc áo / Cởi trần** đổi tạo hình ngay trong cả hai trình xem. Giữ tóc, khuôn mặt, quần, giày và băng cổ tay. Hai bàn tay của cả hai tạo hình trong thư viện chuyển động lớn hơn 8% theo từng chiều. Giữ gốc cổ tay. Model Gió Bụi V6 gốc ở thư mục khác vẫn nguyên vẹn.

- [Model cơ bản](DriftPlus-Athletic.glb) có idle, walk và run.
- [126 clip rời](Athletic-126.glb) · [10 bài liên hoàn và bài tập](Athletic-10.glb) · [6 bài võ](Athletic-6.glb) · [20 phản ứng](Athletic-Reactions.glb). Mỗi GLB có thêm ba clip gốc.
- [Bật nhảy đá cao](../forms/Studio.html#KF02-12) · [Tornado 360°](../forms/Studio.html#KF02-18) · [Xoay đạp ngang](../forms/Studio.html#KF02-30) · [Xoay móc gót](../forms/Studio.html#KF02-24) · [Bay xoay móc sau](../forms/Studio.html#KF02-36). Năm đòn nằm trong bài KF02. Chọn **Chốt đòn** để xem tư thế chính.
- Thân trên dùng lưới liên tục, phối chuyển động theo hông và ngực. Tay chân vẫn dùng các phần rời của V6. Trình xem dùng shader hoạt hình, GLB dùng vật liệu chuẩn và màu đỉnh nên ánh sáng sẽ khác nhau.
- [Tạo hình](style.mjs) · [Xuất bản GLB và đối chiếu da](export.mjs) · [Sai số](validation.txt) · [Kiểm tra bàn tay ở 60 fps](hands.mjs) · [Khoảng cách sàn](hand-check.txt). Chạy `node athletic/export.mjs` sau khi dựng lại các GLB mặc áo.
