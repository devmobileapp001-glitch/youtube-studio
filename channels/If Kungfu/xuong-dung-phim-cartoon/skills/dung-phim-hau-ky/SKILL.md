---
name: dung-phim-hau-ky
description: Ghép các cảnh theo thứ tự, phối tiếng và kiểm tra bản phim cuối. Dùng cho dự án If Kungfu.
---

# Dựng phim và hậu kỳ

Giữ cùng kích thước và fps. Chạy `python3 movie.py join` để ghép các Film.mp4 hợp lệ bằng cắt thẳng. Dùng fadeIn và fadeOut tại cảnh cần mờ qua đen. Kiểm tra Picture.mp4 trước khi trộn.

Từ audio-plan.json tạo audio.json riêng, thêm nhạc đã được phép sử dụng. Chạy `python3 mix.py audio.json` rồi `python3 qa.py Master.mp4 --plan timeline.json --require-audio`. Nghe cả hai phía điểm cắt. Đổi output khi xuất phiên bản tiếp theo.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/finish.py). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.
