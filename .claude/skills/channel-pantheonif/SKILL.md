---
name: channel-pantheonif
description: Bắt đầu làm việc cho kênh PantheonIF (tên cũ HimiGame, @PantheonIF — hoạt hình 2D what-if sức mạnh/chỉ số đời thường). Nạp hồ sơ kênh, việc còn dở, chuyển Safari sang đúng kênh rồi làm việc người dùng yêu cầu. Dùng khi người dùng gõ /channel-pantheonif [việc cần làm].
---

# Làm việc cho kênh HimiGame

Kênh: **PantheonIF** (tên cũ HimiGame) · @PantheonIF · ID `UCeEorTOEdliU7A9CzlakQ_A`

1. Đọc `channels/pantheonif/kenh.md`. Từ 01/11/2026 kênh đã pivot: **PantheonIF** làm hoạt hình 2D what-if sức mạnh/chỉ số đời thường (ngôi thứ hai, nhân vật Theo + Max), video dài 8–15 phút + meme Shorts; **thuần Claude Code + HyperFrames, CẤM Google Flow kể cả thumbnail**. 10 Shorts Cat Heroes cũ là định vị cũ. Không dùng channel bible của After AI.
2. Nếu việc cần dùng YouTube Studio: mở Safari tới `https://studio.youtube.com/channel/UCeEorTOEdliU7A9CzlakQ_A` **?authuser=1** (từ 02/11/2026 kênh không còn ở tài khoản mặc định; authuser=0 báo không có quyền, authuser=2 là Himi Music) trong một **TAB MỚI** (tab đang mở có thể là việc dở của kênh khác), rồi **kiểm tra `ytcfg.data_.CHANNEL_ID` trước khi sửa bất cứ thứ gì** (`ytcfg.data_.CHANNEL_ID` phải là `UCeEorTOEdliU7A9CzlakQ_A`). Sai kênh thì dừng.
3. Nếu `$ARGUMENTS` trống: báo ngắn gọn trạng thái kênh (video, số liệu gần nhất), các việc còn dở, mốc kiểm tra nào đã đến hạn so với ngày hôm nay, và đề xuất 1–3 việc nên làm tiếp. Nếu có `$ARGUMENTS`: làm việc đó.
4. Mọi dữ liệu của kênh này lưu trong `channels/pantheonif/`: video ở `videos/<id>/`, số liệu và báo cáo ở `data/analytics/`, đối thủ ở `doi-thu.md`. Sau đó cập nhật `channels/pantheonif/kenh.md` (bảng video, việc còn dở, nhật ký thay đổi) và `INDEX.md`.
5. Dựng phim: dùng skill `/dung-phim-pantheon` (luật diễn xuất, ngồi, cử chỉ tay, đi/chạy không trượt, vẽ component vào kit). Viết kịch bản: `/kich-ban-pantheon`.
