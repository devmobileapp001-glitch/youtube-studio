---
ngày: 2026-12-12
loại: Nhân vật Blender
nguồn: V3, char_factory.py, bàn tay vo_si_v6_fullrig.blend
tags: [If Kungfu, Reed, V4, EEVEE]
tóm tắt: Bản thử 3D có 49 xương, bốn tư thế và bản xem góc xoay.
---
# Reed V4

Mở Reed.html bằng trình duyệt. Kéo ngang hoặc dùng ← → để chọn 24 hướng quanh trục đứng. Chọn Hiện xương, Cận bàn tay để xem khớp tay phải. Bản HTML dùng ảnh kết xuất và tọa độ xương chiếu từ Blender. Các xương được vẽ xuyên cơ thể, kể cả phần nằm khuất.

## Chỉnh trực tiếp

Mở Reed.blend trong Blender 5.3, chọn camera bằng Numpad 0 và chọn Rendered với EEVEE. Các khung 1–48 là vòng xoay máy quay, 60 nâng tay, 80 thủ thế, 102 giữ thăng bằng, 126 trở về nghỉ. Xem các mốc này bằng Timeline, Space để phát. Bộ xương dùng FK, xoay từ gốc đến ngọn. Chưa có bộ khóa chân IK, các chuyển động chuyển trụ có thể trượt nhẹ.

1. Chọn ProRig_Reed trong Outliner rồi vào Pose Mode. Pelvis kéo theo Spine, Chest, Neck và Head. Mỗi tay nối Shoulder → UpperArm → Forearm, mỗi chân nối Thigh → Shin → Foot. Dùng R để xoay xương và I để lưu keyframe.
2. Trở về Object Mode và chọn Reed_HandRig_R hoặc Reed_HandRig_L rồi vào Pose Mode. Mỗi bộ gắn vào Forearm tương ứng. Palm điều khiển lòng bàn tay, Thumb, Index, Middle, Ring và Pinky mỗi ngón có ba đốt .01–.03. Thử khung 60 rồi 80 để so độ gập.
3. Lưới vai và thân liền nhau. Quần là một lưới chung cho cả hai chân. Armature làm biến dạng theo trọng số, Corrective Smooth làm mềm nếp gập, Solidify dựng viền. Mắt và miệng có chuyển động riêng. File Blender độc lập với thư viện gốc.
