---
name: kiem-tra-video
description: Kiểm tra video tự động bằng FFmpeg và ffprobe, so khung phim với kế hoạch, phát hiện đen hình, đóng băng, mất tiếng, khoảng lặng, đo LUFS và true peak, lập báo cáo kèm mốc cần xem lại.
---

# Kiểm tra trước bàn giao

Chạy [scripts/qa.py](scripts/qa.py) với Python 3, FFmpeg và ffprobe. Với phim mới của If Kungfu, qa.py có sẵn tại thư mục phim.

~~~sh
python3 qa.py Master.mp4 --plan film.json --require-audio
~~~

Bỏ --plan khi không có bảng máy If Kungfu. Chỉ dùng --require-audio nếu bản giao phải có âm thanh. Dùng --report ten-moi.json để giữ báo cáo lần trước. Công cụ mặc định ghi cạnh phim với hậu tố .qa.json.

- **error** trả mã 1 khi không đọc hoặc giải mã được, thiếu tiếng bắt buộc, sai kích thước, fps hoặc tổng số khung so với kế hoạch. So đúng phiên bản kế hoạch trước khi kết luận lỗi dựng.
- **review** chứa mốc tính bằng giây cần xem hoặc nghe. Mặc định đánh dấu hình đen từ 0,25 giây, hình gần như đứng từ 0,8 giây, im tiếng dưới −50 dB từ 1,2 giây, đỉnh thật trên −1 dBTP, lệch thời lượng giữa hai luồng. Đây là ngưỡng sàng lọc. Cảnh tĩnh, mở phim từ đen hoặc khoảng lặng có chủ đích có thể hợp lệ. Cả review và no_automatic_flags trả mã 0, cần đọc JSON.
- **no_automatic_flags** chỉ cho biết không có cờ trong phạm vi đã đo. So LUFS với yêu cầu phát hành thực tế. Kiểm tra thêm track phụ, đồng bộ môi miệng, chữ, nội dung và bản quyền nếu thuộc phạm vi yêu cầu.

Đọc cả review-qa.json và render-qa.json nếu có. Đối chiếu mốc nghi lỗi với shots.csv. Với phim tốc độ cố định, giây nhân fps xấp xỉ số khung. Xem trước và sau mốc ít nhất một nhịp hành động. Kiểm tra bằng mắt tay chân, trang phục, xuyên hình, bóng đổ, trục nhìn, phụ đề, camera và hiệu ứng. Nghe thoại và tiếng động đúng điểm. Ghi lỗi, thời gian, mức ảnh hưởng và cách sửa. Sau chỉnh sửa chạy lại trên tệp giao cuối và báo rõ phần nào chưa kiểm tra.
