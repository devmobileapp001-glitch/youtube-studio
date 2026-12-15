---
name: mo-phong-moi-truong
description: Tạo gió cho lá phong và đồng cỏ trong cảnh Vân Đài theo thời gian phim. Dùng cho dự án If Kungfu.
---

# Mô phỏng môi trường

Thêm `"wind":{"strength":0.045,"rate":1.7}` ở gốc film.json. Strength từ 0 đến 0.35, rate điều khiển tốc độ pha. Thử mức nhẹ trước khi tăng.

So cận và toàn cảnh ở cùng mốc. Kiểm tra gốc cỏ, mép lá và độ rung khi camera đứng yên. Với cảnh tùy chỉnh, kiểm tra hai tên mesh Japanese maple leaves và Meadow and wildflowers. Gió tính từ tọa độ gốc khi tua lại.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/wind.js). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.
