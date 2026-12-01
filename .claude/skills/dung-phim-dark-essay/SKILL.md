---
name: dung-phim-dark-essay
description: Dựng video dark essay nhịp nhanh cho Tuesday Glitch theo quy trình đã chốt 30/11/2026 (mẫu "What If the Dancing Plague of 1518 Never Stopped?") - chỉ clip Muse + ảnh tĩnh Muse photoreal, không thẻ/chữ trên hình, giọng AI Studio Neno đọc nhanh, cắt cảnh ~2,8 giây, nhạc Lyria, HyperFrames, thumbnail A/B. Tất cả bằng script có sẵn để tiết kiệm token. Dùng khi người dùng muốn làm/dựng video Tuesday Glitch "như video Dancing Plague", "dark essay", "what if lịch sử/bí ẩn", hoặc gõ /dung-phim-dark-essay <slug|chủ đề>.
---

# Dựng dark essay nhịp nhanh (Tuesday Glitch)

**Mẫu:** `channels/tuesday-glitch/videos/what-if-dancing-plague/` (6:32, 60 câu, 37 clip + 22 ảnh, 141 lần cắt).
**Luật người dùng (đừng hỏi lại):** chỉ clip + ảnh Muse minh hoạ đúng câu thoại; KHÔNG thẻ tài liệu/chữ lớn/nhãn góc/chữ cuối phim (chỉ phụ đề lời dẫn); giọng Neno đọc nhanh, cuốn; cắt cảnh nhanh; người thật/trẻ em ẩn danh, không lộ mặt; nhãn AI = Yes khi đăng; không Shorts.

`SK=.claude/skills/dung-phim-dark-essay/scripts` · `VID=channels/tuesday-glitch/videos/<slug>` · mọi lệnh python chạy trong `$VID/film`.

## 1. Nghiên cứu + kịch bản
- Chọn chủ đề theo từ khoá (nếu cần: vidIQ AI Coach ở app.vidiq.com/ai-coach, xem `research/tu-khoa/2026-11-30-what-if-ngach-vidiq.md`). Lưu `$VID/nghien-cuu.md` (khối đầu file: ngày, loại, nguồn, tags, tóm tắt).
- `$SK/init.sh $VID` rồi viết `film/src/beats.py` theo `mau/beats-mau.py`: mỗi câu `(chương, lời dẫn, ("M"|"G", mô tả hình tiếng Anh, ""), [sfx])`. Chương: hook, story, others, lab, catch, end (đổi tên trong NAMES). ~60% M, 40% G, xen kẽ. Hook ≤ 30 giây (~65 từ), có câu thương hiệu "It was a normal Tuesday. Then one rule of reality glitched." Video 6–8 phút ≈ 1.000–1.300 từ (nhịp nhanh ~160 từ/phút). Mọi giới hạn/độ chắc chắn nói bằng lời ("some accounts claim", chương "the catch").
- `python3 $SK/mk_script.py` → `$VID/script.md`; gọi agent `kiem-duyet` (ghi `$VID/review.md`), sửa hết FIX trong beats.py, ghi "Đã sửa" vào review.md.

## 2. Muse (clip + ảnh, chạy ngầm, không mở trình duyệt)
- Kiểm tra: `curl -s http://127.0.0.1:8765/api/state` (logged_in). Không chạy → `~/muse-video-tool/start.command` (chạy nền). Job lỗi "Trang muse.ai chưa sẵn sàng" = tài khoản muse.ai bị đăng xuất → nhờ người dùng đăng nhập lại cửa sổ đăng nhập của tool.
- `python3 $SK/make_media.py [--look "<ánh sáng/màu>"]` → ghi media-map, vo-lines, prompt và GỬI hết.
- Chạy nền 2 lệnh: `python3 -u $SK/clip_watch.py > muse_fetch.log` và `python3 -u $SK/img_watch.py > img_watch.log` (tự tải về `assets/muse/clipNN.mp4`, `assets/gpt/imgNN.png`). Muse làm tuần tự ~1 phút/job.
- Soát bằng 1 ảnh ghép (ffmpeg xstack khung giây 5 mỗi clip + mọi ảnh): lộ mặt rõ, chữ đọc được, sai thời đại → sửa mô tả trong beats.py, gửi lại riêng job đó.

## 3. Giọng AI Studio Neno (trình duyệt Claude, ~20 giây/câu)
1. Chạy nền: `python3 $SK/tts_recv.py assets/vo-en-ai ../vo-lines-en-ai.json`.
2. Khung trình duyệt: `https://aistudio.google.com/generate-speech` → Create new dialog → bấm "Speaker 1 - …" → ô Search voices gõ `Neno` → JS click nút bắt đầu bằng "Neno" → đóng panel (`button[aria-label="Close panel"]`).
3. Style → ô "Describe the voice style": `Fast-paced, gripping YouTube documentary narrator. Deep voice, urgent and suspenseful, quick rhythm, almost no pauses between sentences, punchy emphasis on key words.` (Return, Escape).
4. Dán nguyên `$SK/tts_page.js` bằng javascript_tool (đọc file một lần). Trang tự lấy các câu còn thiếu từ bộ nhận.
5. Theo dõi bằng lệnh nền `until [ -f assets/vo-en-ai/voNN.wav ]; do sleep 15; done` (NN = câu cuối), không hỏi trang liên tục.
6. Báo QUOTA → `https://accounts.google.com/AccountChooser?continue=https://aistudio.google.com/generate-speech`, chọn tài khoản khác (người dùng đã cho phép), làm lại bước 2–4 (chỉ đọc câu còn thiếu). Hộp "Welcome/đồng ý điều khoản" → không tự đồng ý, hỏi người dùng hoặc dùng tài khoản khác.
7. `python3 $SK/tighten_vo.py` (rút khoảng lặng, ghi dur).

## 4. Nhạc Lyria
`https://aistudio.google.com/apps/bundled/lyria-studio?showPreview=true&fullscreenApplet=true&showAssistant=true` → gõ prompt (nhạc nền cùng tông chủ đề, nhịp nhanh, "Instrumental only.") → chọn Instrumental (kiểm tra bằng zoom) → Generate (~2–3 phút) → DOWNLOAD → TRACK → `~/Downloads/Lyria.wav` (thật ra mp3) → `assets/music/lyria-main.mp3`. Nhạc kết: chép `lyria-end.mp3` ấm từ video trước nếu hợp. Ghi `assets/music/NGUON.md`.

## 5. Dựng + xuất
- `D1=$(ffprobe -v error -show_entries format=duration -of csv=p=0 assets/music/lyria-main.mp3) SEG=2.8 python3 $SK/build_fast.py` → index.html.
- `npx --yes hyperframes@0.8.210 check` (cảnh báo audio paper/dead_stretch bỏ qua) và `snapshot --at …` 8–10 mốc, xem contact sheet một lần.
- Chạy nền `$SK/finish.sh <slug>` → `renders/<slug>-upload.mp4` (10 Mbps, −15 LUFS), `-preview.mp4` (<30 MB để gửi điện thoại), bản gốc vào Thùng rác. Khung đen chỉ được phép ở 2 giây cuối.

## 6. Thumbnail + gói đăng
- Muse vẽ 2 nền (job chat "Generate ONE still IMAGE only (no video): photorealistic 16:9 photo of …", gương mặt hư cấu đầy cảm xúc, nửa trái tối để chữ).
- `python3 $SK/chen_chu_trai.py bg-A.png thumb-A.jpg "DÒNG 1|DÒNG 2" "dòng vàng" "cx,cy,r" 30` (vòng tròn đỏ vào mặt/chi tiết chính). Luật: `knowledge/dong-goi-yeu-to-de-xuat.md`.
- `desc.txt` (≤ ~700 ký tự, chương lấy từ `src/timing.json` chap_start, nguồn, "Reenactment visuals are AI-generated."), `upload.md`, cập nhật `channels/tuesday-glitch/kenh.md`, `INDEX.md`.
- Đăng chỉ khi người dùng đồng ý: skill `/dang` (`--ai`, `--thumb thumb-A.jpg`, `--publish-at` 21:00 VN), tối đa 3 video dài/tuần.

## Tiết kiệm token
- Không đọc lại script trong `$SK`; chỉ chạy. Không chụp màn hình khi đã có `find`/JS. Tiến độ xem bằng `tail` log, không hỏi trang AI Studio mỗi phút.
- Việc dài (Muse, render) chạy nền và chờ thông báo, không `sleep` dò.
