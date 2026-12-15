---
name: dao-dien-nghe-thuat
description: Chốt bảng màu và đối chiếu phong cách giữa các cảnh If Kungfu. Dùng cho dự án If Kungfu.
---

# Đạo diễn nghệ thuật

Đặt các khóa màu theo scene.json trong movie.json, ví dụ `"art":{"roof":"235269"}`. Dùng giá trị cùng kiểu, giữ số 0 đầu mã màu. Có thể khóa cả brightness, contrast và saturate nếu film.grade đã khai báo.

Thêm art vào từng mục scenes để ghi ngoại lệ có chủ ý. Chạy `python3 movie.py plan` và đọc checks.json. So màu da, viền áo và độ tách nền trên ảnh rộng lẫn cận. Bộ so sánh chỉ đọc thông số nền và grade cấp cảnh.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/art.py). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.
