---
name: quan-ly-render
description: Dựng nhiều cảnh, tiếp tục sau gián đoạn và chỉ dựng lại phần có đầu vào thay đổi. Dùng cho dự án If Kungfu.
---

# Quản lý render

Tại gốc phim chạy `python3 movie.py plan`, rồi review để kiểm tra ảnh và render để xuất. Khi gián đoạn, chạy lại render. Mỗi cảnh đã qua QA có cache.json lưu dấu đầu vào và đầu ra. Cảnh đang dở chạy lại từ đầu.

Xem render-log.json để phân biệt rendered với reused. Dùng `python3 movie.py render --force mist` khi đổi môi trường Chrome, phông hoặc thư viện ngoài. Lệnh join từ chối cảnh thiếu hoặc cũ. Sao lưu nhật ký trước lần chạy mới.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/movie.py). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.
