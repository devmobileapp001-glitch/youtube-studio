---
ngày: 2026-12-17
loại: Công cụ dựng tự động Frame Studio
nguồn: If Kungfu
tags: [Rust, WebAssembly, JavaScript, FFmpeg]
tóm tắt: Dựng bản nháp bằng quy tắc từ kịch bản Việt hoặc Anh và tư liệu sẵn có.
---
# Dựng từ kịch bản

[Mở công cụ](http://127.0.0.1:4178/#auto) · [Tổng quan](http://127.0.0.1:4178/#home) · [Mẫu](sample.txt) · [MP4](../../videos/frame-Kian%20%20Luyện%20quyền-1c3e6072/Kian%20%20Luyện%20quyền.mp4) · [SRT](example.srt) · [Timeline](example.json) · [Ảnh kiểm tra](example.jpg)

## Quay 3D tự động

[Dùng trên máy](http://127.0.0.1:4178/#auto) · [Phim thử 14 giây](../../videos/frame-Hai%20võ%20đường-9d4e7f4c/Hai%20võ%20đường.mp4) · [Ảnh kiểm tra](3d.jpg) · [Dữ liệu timeline](3d.json)

1. Mở bằng Chrome, chọn Dùng mẫu hoặc nhập mỗi câu một hành động. Ví dụ “Kian đứng ở Vân Đài. Kian siết bàn tay. Nari chạy qua Đình Hải Vân. Orin tung cú đấm.”
2. Rust nhận từ khóa, giữ nhân vật và nơi quay gần nhất nếu câu sau bỏ tên. Mặc định dùng Kian tại Vân Đài. Hỗ trợ thêm Nari, Amara và Orin. Chọn lại từng dòng khi cần. Sửa kịch bản hoặc nhịp sẽ lập lại danh sách. Câu lạ dùng dáng chờ. Mỗi cảnh có một diễn viên. Chưa có đối kháng hai người hoặc tạo thoại.
3. Nhấn Quay 3D → Timeline. Giữ tab mở khi quay. Three.js dựng khung hình 24 fps ở 1280×720 ngang, 720×1280 dọc hoặc 960×960 vuông. Chrome mã hóa H.264 bằng WebCodecs, [mp4-muxer 5.2.2](mp4-muxer.LICENSE) đóng gói trong bộ nhớ. Chia kịch bản dài để giảm bộ nhớ. Tệp nguồn trong thư viện chưa có âm thanh.
4. Xem và chỉnh từng đoạn, nhạc và hiệu ứng trên timeline. Bấm Xuất MP4 để trộn âm thanh qua FFmpeg. Mẫu ngang có 6 cảnh, 6 đoạn âm thanh, video xuất 1920×1080 và AAC cùng dài 14 giây. Đã xem ảnh lấy mẫu và kiểm tra âm lượng, chưa nghe duyệt toàn bộ.
5. [Mã dựng 3D](director.js) dùng lại nhân vật, camera và sân trong videos/camera-3d cùng cấu hình videos/ifk-v3/mist. [Kiểm thử Rust](test-planner.cjs) và [kiểm thử web](live3d.cjs) chạy với Node từ thư mục kênh. Không gọi dịch vụ AI.

## Ghép video có sẵn

1. Dán kịch bản hoặc nhập TXT, Markdown hay nội dung SRT. Mốc gốc của SRT không được giữ. Giới hạn 24.000 ký tự, 48 cảnh mỗi lần.
2. Chọn theo câu hoặc theo dòng. Dùng một hành động trong mỗi câu. Nhập đúng tên video có trong kênh để tăng khả năng tìm đúng. Kịch bản võ thuật khớp tốt nhất với bộ mẫu. Kiểm tra các cảnh có nhãn cần chọn hình. Đổi nhịp hay sửa văn bản sẽ phân tích lại danh sách.
3. Chọn hình, giây và tiếng động. Nhấn Dựng vào timeline để lưu dự án mới trong trình duyệt. Video gốc được tắt tiếng mặc định. Thời lượng được giới hạn bởi độ dài tệp và khoảng tốc độ 0,5–2 lần. Nhạc lặp tối đa đến giới hạn 64 đoạn âm thanh của trình xuất.
4. Xem lại, chỉnh và xuất MP4 bằng FFmpeg trên máy. Nút SRT tải phụ đề riêng theo câu trong timeline. Không có giọng đọc tự sinh hoặc hoạt ảnh mới.

## Thành phần

- [core.rs](core.rs) và [core.wasm](core.wasm) phân câu, chấm điểm theo độ dài từ khóa khớp, chọn cảnh, tiếng động, nhạc và nhịp. [29 cảnh](shots.tsv) và [quy tắc tiếng động](sfx.tsv) phân cách bằng dấu |. [Kian](Kian.mp4) lấy từ phim 3D của kênh, cắt dải chữ để làm nguồn.
- [Giao diện](dialog.html) · [CSS](auto.css) · [JS](auto.js) · [Tích hợp ban đầu](bundle.py) · [Biên dịch](compile.sh) · [Cập nhật edit.js](refresh.py). Web đã cài sẵn, không cần Rust để dùng. Nếu sửa lõi, dùng rustc với target wasm32-unknown-unknown, chạy sh compile.sh rồi python3 refresh.py với đường dẫn tới studio-web đã tích hợp. Script đồng bộ JS, WASM và phần HTML/CSS của hộp dựng tự động. Bản đầu dùng Rust 1.100.1 trong thư mục tạm.
- [Kiểm tra giao diện](check.cjs) chạy bằng node assets/auto-cut/check.cjs live từ thư mục If Kungfu. Kiểm tra hồ sơ tạm, không chạm dự án của người dùng. Giao diện mới nằm tại studio-web gồm index.html, app.js, style.css, edit.js và edit.css.
- Mẫu 14 cảnh và 11 đoạn âm thanh xuất từ API thật, H.264 1920×1080 dài 32,219 giây, AAC dài 32,206 giây. Đã xem ảnh lấy mẫu và đo âm lượng. Chưa nghe duyệt toàn bộ phim. Thư viện và điều hướng đã thử ở 390, 1024 và 1410 px. Bàn dựng ưu tiên máy tính.

## 2026-12-17 · Bản cập nhật quay hai người

[Mở Frame Studio](http://127.0.0.1:4178/#auto) · [Phim đối luyện](../../videos/frame-Đối%20luyện%20trên%20Vân%20Đài-5c00f9d2/Đối%20luyện%20trên%20Vân%20Đài.mp4) · [Khung hình](duo.jpg) · [Bảng máy và timeline](duo.json)

Chọn Quay 3D tự động và Dùng mẫu. Mỗi câu nên mô tả một nhịp. Viết người ra đòn trước, người phản ứng sau. Ví dụ “Nari đối mặt Kian tại Hải Vân. Kian đấm thẳng, Nari cúi né. Nari phản đòn, Kian đỡ đòn.” Đổi vai bằng cách viết tên người kia trước. Ghi “một mình” để kết thúc cặp diễn. Khi chuyển địa điểm hãy ghi lại cả hai tên. Có thể chọn bạn diễn, phản ứng, bên đứng, máy, âm thanh và số giây cho từng cảnh trước khi quay. Đổi kịch bản sẽ lập lại bảng.

[Điều phối Rust](blocking.rs) tính theo khung hình. Hỗ trợ 4 nhân vật, 2 bối cảnh, tối đa 2 người trong mỗi cảnh, 5 máy dành cho cặp diễn và 4 phản ứng. Các nhịp đôi dùng quy tắc riêng, không diễn lại đầy đủ mọi động tác đơn. Cần kiểm tra các lệnh ghép, cách viết không dấu và điểm chạm. Chưa mô phỏng va chạm tự do hay tạo động tác tùy ý. Sau khi quay, video đã ghi hình trên timeline. Muốn đổi diễn xuất thì sửa kịch bản hoặc bảng máy và quay lại.

[Thử quay](test-duo.cjs) bằng Chrome với hồ sơ tạm, kiểm tra nguồn media được đọc khi dựng và xuất MP4. [Kiểm tra WASM](test-planner.cjs) thử hai hướng, năm máy, ba tỉ lệ hình. Bản mẫu 6 cảnh 1920×1080 có tiếng AAC. Đã xem ảnh lấy mẫu và điểm đỡ đòn, chưa nghe duyệt cả phim.
