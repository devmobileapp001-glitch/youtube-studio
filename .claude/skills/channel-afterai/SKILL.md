---
name: channel-afterai
description: Bắt đầu làm việc cho kênh After AI (@AfterAIFilms, hoạt hình stickman về AI và việc làm). Nạp hồ sơ kênh, đối thủ, việc còn dở, chuyển Safari sang đúng kênh rồi làm việc người dùng yêu cầu. Dùng khi người dùng gõ /channel-afterai [việc cần làm].
---

# Làm việc cho kênh After AI

Kênh: **After AI** · @AfterAIFilms · ID `UCec_PRa-ZCf1SoGpgAkVwdw`

1. Đọc `channels/after-ai/kenh.md` và `channels/after-ai/doi-thu.md`. Việc sáng tạo thì đọc thêm `knowledge/channel-bible.md`, `knowledge/bai-hoc.md`.
2. Nếu việc cần dùng YouTube Studio: mở Safari tới `https://studio.youtube.com/channel/UCec_PRa-ZCf1SoGpgAkVwdw` (cùng tài khoản với Himi Music, URL này chuyển kênh), rồi **kiểm tra tên kênh trên trang là "After AI" trước khi sửa bất cứ thứ gì**. Sai kênh thì dừng.
3. Nếu `$ARGUMENTS` trống: báo ngắn gọn trạng thái kênh (video, số liệu gần nhất), các việc còn dở, mốc kiểm tra nào đã đến hạn so với ngày hôm nay, và đề xuất 1–3 việc nên làm tiếp. Nếu có `$ARGUMENTS`: làm việc đó, dùng các skill/agent sẵn có (`/video-moi`, `/chan-doan`, `/nghien-cuu-doi-thu`, `/ke-hoach-tuan`).
4. Lưu kết quả theo quy tắc trong `CLAUDE.md` (After AI dùng các thư mục chung `videos/`, `data/analytics/`, `research/`, `knowledge/`). Sau đó cập nhật `channels/after-ai/kenh.md` (bảng video, việc còn dở, nhật ký thay đổi) và `INDEX.md`.
