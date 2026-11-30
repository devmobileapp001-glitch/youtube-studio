# AGENTS.md (cho Codex và các agent khác)

Quy tắc đầy đủ của dự án nằm trong `CLAUDE.md`: đọc và tuân theo file đó (nói với người dùng bằng tiếng Việt; nội dung lên kênh bằng tiếng Anh Mỹ; luôn lưu dữ liệu ra file + ghi `INDEX.md`).

## Đăng video/bài lên YouTube + Facebook
Khi người dùng gõ `/dang` hoặc nhờ đăng video/bài lên kênh YouTube / Page Facebook: làm theo `.claude/skills/dang/SKILL.md` (cũng có ở `~/.codex/skills/dang`).
- Script: `scripts/dang/yt_upload.py`, `scripts/dang/fb_post.py`, chạy bằng `.venv-dang/bin/python`.
- Luôn `--dry-run` trước, cho người dùng xem, **chỉ đăng thật khi người dùng đồng ý rõ ràng cho lần đó**.
- Không bao giờ in, ghi log hay gửi token trong `~/.config/youtube-studio/`.
