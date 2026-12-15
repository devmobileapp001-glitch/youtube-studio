---
name: do-hoa-minh-hoa
description: Thêm thẻ tiêu đề, số đếm, thanh tiến trình và phụ đề in vào hình. Dùng cho dự án If Kungfu.
---

# Đồ họa minh họa

Đặt `"graphics":[{"start":0,"end":72,"text":"DAY {n}","from":1,"to":30,"bar":1,"x":0.06,"y":0.12}]` trong film.json. x và y theo tỷ lệ khung, bar từ 0 đến 1. Cho chữ đủ thời gian hiện rõ sau khi số dừng.

Đặt burnCaptions thành true nếu cần phụ đề trên hình. Giữ bản SRT độc lập. Xem khung có chuỗi dài nhất, kiểm tra chữ không che mắt và không lấn mép khi đổi tỷ lệ khung.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/graphics.js). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.
