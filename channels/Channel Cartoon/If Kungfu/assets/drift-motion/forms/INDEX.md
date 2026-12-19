---
ngày: 2026-12-18
loại: Bài biểu diễn 3D
nguồn: DriftPlus V6 Motion V4
tags: [If Kungfu, DriftPlus, võ thuật, thiền, thể lực]
tóm tắt: 20 phản ứng trúng đòn, 6 bài võ, thiền và thể lực cho DriftPlus.
---
# DriftPlus · Võ thuật, phản ứng trúng đòn và thể lực
- 2026-12-18 · DriftPlus V6 · [Ánh mắt và biểu cảm](../eyes.mp4) · [Cận mặt](../Studio.html#DP001-face) · [Khoanh tay suy nghĩ](../Studio.html#DP012-face) · [Thái Cực 36 thế](../forms/Studio.html#KF05) · [Vân thủ](../forms/Studio.html#KF05-6)

KF05 dài 98,25 giây. Hai tay xoay đối ứng và chuyển hướng qua eo ở Ôm cầu và Vân thủ. 31 nhịp di chuyển hoặc nâng chân. Chân còn lại giữ sàn. Trong [bảng động tác](actions.csv), L và R chỉ chân trái và phải, tiếp theo là tọa độ đích X, Y, Z và độ cong theo X, Z. [Hình chuyển động](taiji-poses.jpg) · [Kiểm tra điểm tựa](taiji-check.mjs) · [Kết quả](taiji-report.txt).

- 2026-12-18 · [TK01 · Bay xoay móc sau 360°](../forms/Studio.html#TK01) · [Quay chậm](../forms/TK01-slow.mp4) · [Đòn kết bài Taekwondo](../forms/Studio.html#KF02-36) · [GLB mặc áo](../forms/DriftPlus-TK01.glb) · [GLB cởi trần](../athletic/Athletic-TK01.glb)

TK01 dài 2,238 giây. Bật lúc 0,602 giây, quét gót phải lúc 1,164 giây và chạm sàn lúc 1,458 giây. Mở **Cước xoay** để lặp riêng hoặc chọn nhịp 36 của KF02. Đòn móc gót cũ chuyển sang nhịp 24. [Xem các pha](hook-phases.jpg) · [Đường gót](hook-report.txt) · [Kiểm tra GLB](hook-glb.txt). Xuất bằng `node bake.mjs --hook` từ thư mục cha rồi chạy `node verify.mjs --hook` tại đây.

- 2026-12-18 · [DriftPlus cởi trần, bàn tay lớn hơn 8%](../athletic/INDEX.md) · [Ảnh](../athletic/preview.jpg) · [Taekwondo xoay 360°](../forms/Studio.html#KF02-18) · [Thái Cực](../forms/Studio.html#KF05) · [Vịnh Xuân](../forms/Studio.html#KF06)
- 2026-12-18 · DriftPlus V6 · Gấu áo co giãn theo hai chân · [Đá cao](../Studio.html#DP054) · [So sánh trước và sau](../hem-comparison.jpg) · [Đo tiếp xúc](../hem-report.txt)

Mở [phòng tập ngoại tuyến](Studio.html). Dùng danh sách cạnh tên DriftPlus để chuyển giữa 5 nhóm. Bấm tên bài để phát, chọn đoạn hoặc từng động tác để tua. Chọn **Chốt đòn** hoặc **Xem tư thế** để dừng ở mốc chính. Nút **Lặp bài** chuyển sang phát nối các bài trong nhóm. Các bài là clip độc lập nên có đổi tư thế khi chuyển bài. Chọn góc **Trên cao** để xem bước chân.

## Phản ứng trúng đòn · 2026-12-18

- [RX01–08](Studio.html#RX01) gồm đấm thẳng, móc hai bên, bụng, sườn, móc lên, đỡ đòn và liên hoàn.
- [RX09–14](Studio.html#RX09) gồm loạng choạng lùi, chao trái và phải, trúng đá thấp, khuỵu gối và quét ngã.
- [RX15–20](Studio.html#RX16) gồm bật lùi ngắn, văng xa, hất lên cao, bật ngang thấp và văng chéo hai bên. Xem [chuỗi tiếp đất](knockback.jpg) và [giao diện](reactions.jpg).

Các clip diễn riêng DriftPlus. Dùng [bảng thời điểm](hit-timing.csv) để ghép đòn của đối thủ. Mốc impact và ground tính bằng giây từ đầu clip. Dấu | phân cách các đòn liên hoàn. RX16 trúng đòn ở 0,285 s và tiếp đất ở 1,314 s. X dương hướng trước mặt, Z dương hướng sang phải. RX09–11 và RX15–20 dừng tại vị trí mới. Bấm **Phát lại** để xem từ đầu.

[Gói ngoại tuyến](DriftPlus-Reactions.zip) · [GLB riêng gồm 20 phản ứng và 3 clip gốc](DriftPlus-Reactions.glb) · [Danh mục](reactions.csv). Các bài võ và thể lực nằm trong GLB riêng bên dưới.

[Biên đạo](reactions.mjs) · [Kiểm tra khớp ở 120 Hz](hit-check.mjs) · [Kết quả](hit-report.txt) · [Đối chiếu GLB](rx-glb-report.txt) · [Thử giao diện](review.cjs). Xuất bằng `node bake.mjs --reactions` ở thư mục cha. Trong thư mục này chạy `python3 build.py`, `node hit-check.mjs` và `node verify.mjs --reactions`. Kiểm tra sàn dùng kích thước xấp xỉ ở khớp, không kiểm tra mọi đỉnh lưới.

## Võ thuật, thiền và thể lực

| Mã | Bài | Thời lượng | Nội dung |
|---|---|---:|---|
| EX01 | [Ngồi thiền](Studio.html#EX01) | 26,52 s | Ngồi, khoanh từng chân, tay tựa gối, khép mắt, ba nhịp thở, mở chân và đứng dậy |
| EX02 | [Hít đất](Studio.html#EX02) | 12,85 s | Chống tay, bước lùi từng chân, hạ và đẩy người 5 lần, thu chân, đứng dậy |
| EX03 | [Plank](Studio.html#EX03) | 16,20 s | Chống tay cao, giữ thân ba nhịp, đứng dậy |
| EX04 | [Squat](Studio.html#EX04) | 8,85 s | Hạ hông và đứng lên 5 lần |
| KF01 | [Boxing](Studio.html#KF01) | 16,62 s | Bước lướt, cắt góc, luồn và phản đòn |
| KF02 | [Taekwondo](Studio.html#KF02) | 43,15 s | Năm đòn bật nhảy, kết thúc bằng cú xoay móc sau TK01 |
| KF03 | [Karate](Studio.html#KF03) | 20,90 s | Chuyển tấn, gạt, chém cạnh tay, phản đấm |
| KF04 | [Judo](Studio.html#KF04) | 53,11 s | Tập đơn, nắm áo, kéo lệch trụ, vào hông, vai và quét chân |
| KF05 | [Thái Cực Quyền](Studio.html#KF05) | 98,25 s | Tay đi vòng đối ứng, chuyển trụ và bước cung, dẫn lực rồi đẩy ra |
| KF06 | [Vịnh Xuân Quyền](Studio.html#KF06) | 19,59 s | Gạt chéo, tách cầu, kéo tay về hông và đánh theo trung tuyến |

Mỗi bài võ có 6 đoạn, mỗi đoạn 6 lượt kỹ thuật, tổng 216 lượt có lặp và đổi bên. Các bước dịch chuyển giữa các đoạn không tính vào số lượt. Điểm giữa đường bước cách tâm tối đa khoảng 0,57 đơn vị mô hình. Từng đòn có thể vươn xa hơn. Đây là biên đạo hoạt hình, chưa được võ sư thẩm định. Judo chưa mô phỏng đối thủ hoặc lực ném.

## Dữ liệu và kiểm tra

- [Model 10 bài và 3 clip gốc](DriftPlus-10.glb) · [Tải gói đầy đủ](DriftPlus-Forms.zip) · [6 bài võ và 3 clip gốc](DriftPlus-6.glb) · [Bộ 126 clip rời](../INDEX.md). Tìm theo tiền tố KF hoặc EX trong AnimationMixer. Giữ trình phát hỗ trợ morph target để thấy áo và tay.
- [Danh mục](catalog.csv) · [Thứ tự, thời điểm và bước chân](actions.csv) · [Ảnh thiền](meditation.jpg) · [Hít đất](pushup.jpg) · [Taekwondo](preview.jpg).
- [Biên đạo](sequence.mjs) · [Bài trên sàn](ground.mjs) · [Rig](../motion.mjs) · [Nguồn giao diện](viewer.html) · [Đóng gói](build.py) · [Xuất danh mục](score.mjs) · [Xuất GLB](../bake.mjs) với lệnh node bake.mjs --forms từ thư mục cha.
- [Đo 6 bài võ](audit.mjs) · [Số liệu](audit.csv) · [Kiểm tra tiếp xúc](check-ground.mjs) · [Kết quả](ground-report.txt) · [Đọc lại GLB](verify.mjs) · [747 mốc và 737 điểm giữa](glb-report.txt). Kiểm tra dựa trên các khớp và hình học xấp xỉ, không bao quát mọi va chạm lưới.
- [Thử giao diện võ thuật](test.cjs) · [Thiền và thể lực](ground-test.cjs) · [Giấy phép](THREE-LICENSE.txt).
