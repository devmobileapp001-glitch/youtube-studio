---
name: dao-dien-openmontage
description: Dùng OpenMontage (tools/openmontage) làm đạo diễn content/dựng video cho các kênh YouTube của Studio (After AI, Himi Music, Tuesday Glitch, PantheonIF). Chọn pipeline, chạy preflight, điều phối từng stage theo hồ sơ và luật của kênh. Dùng khi người dùng gõ /dao-dien-openmontage [kênh] [việc], hoặc nhờ "đạo diễn" một video bằng OpenMontage.
---

# Đạo diễn bằng OpenMontage

OpenMontage nằm ở `tools/openmontage/` (commit d21f5d4, AGPLv3, cài 07/11/2026). Nó là hệ thống sản xuất video nhiều pipeline; hướng dẫn gốc là `tools/openmontage/AGENT_GUIDE.md`.

## Thứ tự ưu tiên (khi hai bên mâu thuẫn)
1. `CLAUDE.md` của Studio + hồ sơ kênh (`channels/<kênh>/bible.md`, `kenh.md`) **luôn thắng**. `tools/openmontage/CLAUDE.md` chỉ áp dụng cho việc bên trong thư mục đó.
2. Memory của kênh: PantheonIF cấm Flow, thuần Claude Code; Tuesday Glitch / After AI giữ phong cách dựng đã chốt (`/dung-phim-tuesday`, `/dung-phim-afterai`). OpenMontage **bổ sung** đạo diễn/kế hoạch cảnh, không thay phong cách đã chốt trừ khi người dùng đồng ý.

## Quy trình
1. Xác định kênh từ `$ARGUMENTS` (nếu thiếu thì hỏi). Đọc `channels/<kênh>/kenh.md` và bible của kênh. Kiểm tra đúng kênh trước khi sửa gì.
2. Đọc `tools/openmontage/AGENT_GUIDE.md` (bắt buộc theo hướng dẫn của nó), rồi `pipeline_defs/<pipeline>.yaml`. Pipeline gợi ý: hoạt hình 2D → `animation` / `character-animation`; giải thích → `explainer`; Shorts cắt từ phim dài → `clip-factory`; nhiều ngôn ngữ → `localization-dub`; phim tài liệu → `documentary-montage`.
3. Chạy preflight của OpenMontage để biết công cụ nào đang có; **trình bày menu và chi phí ước tính trước khi gọi bất kỳ dịch vụ trả phí nào** (cần người dùng đồng ý, và cần API key do người dùng tự nhập vào `tools/openmontage/.env`; Claude không tự điền khóa).
4. Chạy từng stage, đọc `skills/pipelines/<pipeline>/<stage>-director.md` trước mỗi stage. Đầu ra dự án của OpenMontage đặt trong `channels/<kênh>/videos/<slug>/openmontage/` (hoặc `videos/<slug>/openmontage/` với After AI), không để rải trong `tools/`.
5. **Giữ nguyên các điểm dừng của Studio**: góc nhìn/twist do người dùng, kiểm duyệt (`kiem-duyet`) đến PASS, người dùng duyệt kịch bản trước khi dựng. Cổng duyệt storyboard của OpenMontage (Backlot) dùng thêm, không thay.
6. Nội dung đăng lên kênh bằng tiếng Anh Mỹ; "not made for kids"; bật nhãn synthetic khi cần; không dùng mặt/giọng người thật khi chưa được phép.
7. Cập nhật `channels/<kênh>/kenh.md`, `videos/log.md` hoặc log của kênh, và `INDEX.md`.

## Cài đặt phụ thuộc (chưa làm; cần khi chạy thật)
```
cd tools/openmontage && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
```
Có sẵn: python3, ffmpeg, node. Xem `Makefile` (`make setup`) và `docs/PROVIDERS.md` cho các nhà cung cấp.
