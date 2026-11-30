# youtube-agent-skill (jakeschincariol, MIT) - cài 2026-11-07

11 skill `/yt-*` nằm ở `.claude/skills/yt-*`: script, package, edit, comment, plan, viral, retention, shorts, seo, chapters, audit. 6 công cụ Python (không phụ thuộc, không mạng) chạy bằng `python3 <file>.py` trong thư mục skill.

## Cách dùng trong Studio (Studio thắng khi mâu thuẫn)
- Các skill đọc `~/.claude/youtube/voice.md`. Trong Studio thay bằng **bible của kênh đang làm** (`channels/<kênh>/bible.md`; After AI: `knowledge/channel-bible.md`). Đừng để skill tự tạo voice.md trong thư mục home.
- Dùng làm công cụ **bổ trợ** cho agent hiện có: `/yt-script` chấm hook (hookscore.py), `/yt-package` kiểm tiêu đề+thumbnail (title.py), `/yt-retention` đọc CSV giữ chân, `/yt-viral` tìm outlier, `/yt-chapters`, `/yt-seo`. Không thay quy trình `/video-moi` và các điểm dừng (AI là trợ lý, người dùng góp góc nhìn).
- Nội dung đăng kênh vẫn tiếng Anh Mỹ; kết quả nghiên cứu/số liệu lưu theo quy tắc "Luôn lưu dữ liệu" trong CLAUDE.md.
- Skill chỉ viết, không đăng. Đăng vẫn qua quy trình Safari của Studio.
