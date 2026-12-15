---
name: thu-vien-tai-san
description: Theo dõi phiên bản mã dựng, thiết kế và tệp giọng dùng cho từng cảnh bằng SHA-256. Dùng cho dự án If Kungfu.
---

# Thư viện tài sản

Tạo phim qua series.cjs. Giữ rig.mjs, ensemble.mjs, cast.json ở actors của từng cảnh. Đặt giọng riêng theo đường dẫn tương đối trong cảnh. Ghi nguồn và quyền sử dụng của đầu vào mới vào INDEX.md dự án.

Chạy plan rồi so assets.json giữa các phiên bản. Kiểm tra cast theo tên và inputs theo tệp. Để thay thiết kế đồng loạt, cập nhật các bản sao được chọn rồi kiểm tra tính liên tục. Khi thêm định dạng đầu vào mới, thêm đường dẫn vào inventory trước khi tái sử dụng cache.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/library.py). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.
