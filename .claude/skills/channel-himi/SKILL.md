---
name: channel-himi
description: Bắt đầu làm việc cho kênh Himi Music (@HimiMusic-c6s, MV hoạt hình 2D anime parody người nổi tiếng). Nạp hồ sơ kênh, đối thủ, việc còn dở, chuyển Safari sang đúng kênh rồi làm việc người dùng yêu cầu. Dùng khi người dùng gõ /channel-himi [việc cần làm].
---

# Làm việc cho kênh Himi Music

Kênh: **Himi Music** · @HimiMusic-c6s · ID `UCh5HlLhWwlo95rSdcLrRxfw`

1. Đọc `channels/himi-music/kenh.md` và `channels/himi-music/doi-thu.md`. Kênh này KHÔNG dùng channel bible của After AI (không Milo/NOVA, không màu cam). Phong cách: 2D anime, thumbnail giống nhân vật trong video, tuân thủ mục "Quy tắc an toàn" trong `kenh.md`.
2. Nếu việc cần dùng YouTube Studio: mở Safari tới `https://studio.youtube.com/channel/UCh5HlLhWwlo95rSdcLrRxfw?authuser=1` (từ 30/10/2026 kênh nằm ở tài khoản Google thứ 2 trong Safari; authuser=0 báo "không có quyền". Các URL Studio khác cũng thêm `?authuser=1`, `studio_upload.py` thêm `--authuser 1`; kiểm tra kênh bằng `ytcfg.data_.CHANNEL_ID` hoặc `video.channelId`), rồi **kiểm tra tên kênh trên trang là "Himi Music" trước khi sửa bất cứ thứ gì**. Sai kênh thì dừng.
3. Nếu `$ARGUMENTS` trống: báo ngắn gọn trạng thái kênh (video, số liệu gần nhất), các việc còn dở, mốc kiểm tra nào đã đến hạn so với ngày hôm nay, và đề xuất 1–3 việc nên làm tiếp. Nếu có `$ARGUMENTS`: làm việc đó.
4. Mọi dữ liệu của kênh này lưu trong `channels/himi-music/`: video ở `videos/<id>/`, số liệu và báo cáo ở `data/analytics/`, hồ sơ đối thủ ở `doi-thu/<handle>.md` (tóm tắt trong `doi-thu.md`). Sau đó cập nhật `channels/himi-music/kenh.md` (bảng video, việc còn dở, nhật ký thay đổi) và `INDEX.md`.
