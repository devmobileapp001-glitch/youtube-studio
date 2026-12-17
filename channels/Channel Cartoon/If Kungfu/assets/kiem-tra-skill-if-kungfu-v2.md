---
ngày: 2026-12-14
loại: Kiểm tra bộ dựng phim v2
nguồn: dung-video-if-kungfu, ZIP v2, timeline v3.1 và báo cáo phim thử
tags: [If Kungfu, Three.js, SVG, QA]
tóm tắt: 11 skill hợp lệ, Blender tùy chọn, ưu tiên phân cảnh và kết xuất nhiều cảnh.
---

# Đánh giá bộ dựng phim If Kungfu

Đã chạy quick_validate.py cho cả 11 SKILL.md, kiểm tra tên, đường dẫn liên kết và so nội dung tệp trong ZIP v2 với thư mục đang dùng. Cả 11 đều qua kiểm tra cấu trúc, các tệp trong ZIP khớp. Hai liên kết trong skills dùng chung nguồn dựng cảnh và Blender. Bản dựng SVG dùng 1 skill điều phối và 9 skill thành phần. Bộ Blender phụ thuộc tệp .blend ngoài ZIP, không được scripts/new.cjs nạp. Giữ làm nhánh tùy chọn.

## Phân vai

- Nhân vật SVG quản lý hình và rig. Diễn xuất quản lý biểu cảm. Biên đạo quản lý đường đi và pha động tác.
- Bối cảnh quản lý kiến trúc, cây, mây, ánh sáng nền. Ánh sáng và màu điều chỉnh diện mạo phim. VFX thêm hạt theo thời gian.
- Đạo diễn máy chọn bố cục và điểm cắt. Skill tổng điều phối. Âm thanh trộn các track. Kiểm tra video đọc tệp cuối.
- Có thể đưa film.cjs và director.js về skill tổng để giảm phụ thuộc ngầm. Hiện film.cjs trong skill camera nạp bốn mô-đun do skill tổng sao chép. Chỉ cần gói tổng để chạy tích hợp. Bảng máy vẫn kiểm tra độc lập được.

## Ưu tiên cho phim dài

1. Phân cảnh theo lời thu thực tế, chia cảnh thành cú máy, lập storyboard và bản dựng nháp. Theo dõi trang phục, vị trí và trạng thái đạo cụ qua cảnh. Timeline v3.1 có 15 cảnh và mốc ước tính theo tốc độ đọc.
2. Quản lý và kết xuất nhiều cảnh. Cần danh sách cảnh, môi trường riêng, xuất từng đoạn, tiếp tục khi gián đoạn, chỉ xuất lại cảnh sửa và ghép bản cuối. Hiện film.cjs dùng một Studio.html và xuất toàn dải khung.
3. Với thoại trực diện, thêm căn từ, khẩu hình và SRT vào khâu thoại. Khi chủ yếu là lời kể, ưu tiên phụ đề và mốc lời. mix.py nhận tệp âm thanh có sẵn.
4. Nâng cấp biên đạo để nối tư thế, khóa chân và neo đạo cụ. Nâng cấp VFX ngoài ba loại leaf, dust, glow. Không cần tách thêm skill cho từng hiệu ứng.

Báo cáo phim mẫu 252 khung không có cờ tự động. Kết quả này chỉ áp dụng cho đoạn thử. Kiểm tra lần này dựa trên mã và dữ liệu đã có, chưa dựng lại phim dài. Chưa xóa hoặc sửa skill.
