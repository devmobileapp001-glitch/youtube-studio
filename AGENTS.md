# AGENTS.md (cho Codex và các agent khác)

Quy tắc đầy đủ của dự án nằm trong `CLAUDE.md`: đọc và tuân theo file đó (nói với người dùng bằng tiếng Việt; nội dung lên kênh bằng tiếng Anh Mỹ; luôn lưu dữ liệu ra file + ghi `INDEX.md`).

Khi cần tra bối cảnh để viết kịch bản hoặc dựng video, dùng `rg` và đọc đúng đoạn nếu đã biết tên file, mục hoặc hàm đủ cụ thể. Dùng `.venv-graphify/bin/graphify query` từ thư mục gốc khi cần tìm nguồn chưa rõ hoặc liên kết giữa nhiều file. Lệnh tra cứu và cập nhật nằm trong `knowledge/graphify.md`.

## Dựng phim 2D PantheonIF (Chuẩn chung cho Claude, Codex & mọi AI — Tiết kiệm token)
Khi dựng, sửa hoặc render video/cảnh cho PantheonIF:
- Chỉ cần đọc 2 file lõi: `.claude/skills/dung-phim-pantheon/SKILL.md` (quy trình + Cổng kiểm duyệt 7/7) và `.claude/skills/dung-phim-pantheon/references/API-NHANH.md` (toàn bộ export/component sẵn có của `char2d.js`, `cam2d.js`, `component-25d`, `am-thanh`).
- **Không** đọc các file phân tích cũ (`phan-tich-*.md`, `archive-kit-cu.md`) hoặc đọc tràn lan từng file trong `env/*.js` trừ khi cần sửa nội bộ component.
- Trước khi render still/video, **bắt buộc** chạy `node channels/pantheonif/bo-cong-cu/nhan-vat-2d/check-scene.mjs <file-scene>` và tự soi ảnh tĩnh đạt đủ Gatekeeper 7/7.

## Đăng video/bài lên YouTube + Facebook
Khi người dùng gõ `/dang` hoặc nhờ đăng video/bài lên kênh YouTube / Page Facebook: làm theo `.claude/skills/dang/SKILL.md` (cũng có ở `~/.codex/skills/dang`).
- Script: `scripts/dang/yt_upload.py`, `scripts/dang/fb_post.py`, chạy bằng `.venv-dang/bin/python`.
- Luôn `--dry-run` trước, cho người dùng xem, **chỉ đăng thật khi người dùng đồng ý rõ ràng cho lần đó**.
- Không bao giờ in, ghi log hay gửi token trong `~/.config/youtube-studio/`.
