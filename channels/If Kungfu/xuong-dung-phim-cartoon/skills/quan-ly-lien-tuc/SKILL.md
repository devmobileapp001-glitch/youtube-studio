---
name: quan-ly-lien-tuc
description: Kiểm tra trang phục, vị trí, hướng, đạo cụ và dàn nhân vật qua điểm cắt. Dùng cho dự án If Kungfu.
---

# Quản lý tính liên tục

Đặt `"continuous":true` trong mục cảnh sau nếu nối trực tiếp từ cảnh trước. Khi thay đồ có chủ ý, gán mã mới như `"costumes":{"Yuna":"spring"}` và giữ mã ở các cảnh dùng bộ đồ này.

Sau plan, xem checks.json. Mã thiết kế lấy từ dòng nhân vật trong cast.json. So thêm khung cuối và đầu hai cảnh về pha tay chân, ánh mắt, tay cầm, hướng màn hình và ánh sáng. Chỉ bỏ cờ continuous khi có nhảy thời gian hoặc đổi không gian.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/continuity.py). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.
