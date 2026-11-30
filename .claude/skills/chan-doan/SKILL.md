---
name: chan-doan
description: Chẩn đoán số liệu một video hoặc cả kênh (không có view, CTR thấp, giữ chân kém, khán giả sai quốc gia) và đưa ra hành động. Dùng sau 48 giờ / 7 ngày kể từ khi đăng, hoặc khi người dùng lo về view.
---

# Chẩn đoán

1. Xác định phạm vi từ `$ARGUMENTS` (slug video, "kênh", hoặc mô tả vấn đề). Không rõ thì hỏi.
2. Kiểm tra dữ liệu có sẵn trong `data/analytics/` và `videos/log.md`. Nếu thiếu, hướng dẫn người dùng lấy đúng số cần thiết từ YouTube Studio (hoặc export CSV và lưu vào `data/analytics/`). Họ có thể dán số trực tiếp hoặc chụp màn hình.
3. Giao `phan-tich` chẩn đoán.
4. Theo kết luận:
   - Lỗi đóng gói → giao `dong-goi` làm phương án mới.
   - Lỗi hook, giữ chân → ghi bài học vào `knowledge/bai-hoc.md` để `bien-kich` áp dụng cho video sau.
   - Lỗi kỹ thuật → đưa checklist sửa trong YouTube Studio.
5. Trả lời người dùng ngắn gọn: kết luận 1 câu, 3 hành động ưu tiên, đường dẫn báo cáo.
