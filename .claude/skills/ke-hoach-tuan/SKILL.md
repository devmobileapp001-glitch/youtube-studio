---
name: ke-hoach-tuan
description: Lập kế hoạch sản xuất và lịch đăng cho tuần tới - chọn video, chia việc theo ngày, giờ hẹn đăng theo giờ Việt Nam, giữ kho dự phòng 2-3 video. Dùng đầu tuần hoặc cuối tuần trước.
---

# Kế hoạch tuần

1. Đọc `videos/log.md` và `knowledge/playbook.md`. Đếm: video đang ở mỗi trạng thái, số video làm sẵn trong kho.
2. Hỏi người dùng tuần này có bao nhiêu giờ (nếu chưa biết). Chọn nhịp theo bảng tần suất trong playbook. Không vượt 3 video dài/tuần.
3. Chạy `python3 scripts/lich_dang.py <ngày thứ Hai tuần tới>` để lấy giờ hẹn đăng.
4. Nếu kho dưới 2 video hoặc thiếu ý tưởng, giao `chien-luoc` bổ sung, ưu tiên chuỗi đang có số liệu tốt nhất (xem báo cáo gần nhất trong `data/analytics/`).
5. Đưa ra bảng:

| Ngày (giờ VN) | Việc sản xuất | Video / Shorts đăng | Giờ hẹn |

Gợi ý gom việc: 1 buổi cuối tuần viết 2–4 kịch bản, 1–2 buổi tạo hình ảnh hàng loạt, dựng sau.
6. Thêm các video mới vào `videos/log.md` với trạng thái `idea`.
