# AGENTS.md — bàn giao kênh kinh tế 2027 cho Codex

**QUY TRÌNH CHUẨN TẠO VIDEO: đọc `QUY-TRINH-TAO-VIDEO.md` (thư mục này) trước tiên — đây là rule bắt buộc.**

Bạn (Codex) tiếp tục công việc của Claude Code trên kênh YouTube kinh tế/dòng tiền/dự báo 2027 (chưa có tên, chưa tạo kênh). Đọc theo thứ tự:
1. `kenh.md` (thư mục này): quy tắc bắt buộc của người dùng, trạng thái video, việc còn dở.
2. `/Users/user/youtube-studio/CLAUDE.md`: luật chung của studio (trả lời tiếng Việt; nội dung kênh tiếng Anh Mỹ; lưu mọi kết quả ra file; thêm 1 dòng vào `/Users/user/youtube-studio/INDEX.md` cho mỗi file mới; không ghi đè dữ liệu cũ — tạo `-v2`; điểm dừng để người dùng góp ý).
3. File này: cách làm từng bước, lệnh chạy được.

Ngày bàn giao: 2026-11-23. Thư mục `videos/` và `research/` ở đây là symlink tới vị trí thật trong `/Users/user/youtube-studio/`.

## Không được làm
- Không nâng cấp/trả phí Google AI Studio; khi báo "Quota limit reached" thì dừng, dùng Kokoro hoặc chờ hôm sau.
- Không đăng, hẹn lịch, xóa video trên YouTube khi người dùng chưa đồng ý rõ.
- Không tạo hình/giọng người thật, không giả cảnh sự kiện có thật bằng AI.
- Không bịa số liệu/trích dẫn. Mọi con số phải có nguồn + ngày; trích dẫn nguyên văn phải đúng người nói (lỗi cũ: gán câu tiêu đề của Fortune cho Goldman Sachs).
- Không xóa vĩnh viễn file; chuyển vào `~/.Trash`.

## Công cụ trên máy (đã cài)
| Việc | Công cụ / lệnh |
|---|---|
| Ảnh minh họa | Codex CLI: `cd <thư mục ảnh> && codex exec --skip-git-repo-check --sandbox workspace-write -C . "Generate ONE image with your image generation tool, landscape 16:9, then save it in the current directory as NAME.png. <style> <mô tả>" < /dev/null` (chạy song song được; ~1 phút/ảnh; dùng hạn mức ChatGPT của người dùng — báo trước khi tạo hàng loạt). Style đang dùng: "Photorealistic cinematic documentary still, 16:9, dark moody grade, deep shadows with cold blue tones and a single warm amber light, film grain, shallow depth of field. No text, no logos, no readable writing or numbers. Any people fictional, faces not visible." |
| Clip video | Muse tool cục bộ `http://127.0.0.1:8765`: `POST /api/sequences` body `{"videos":[{"title":..., "prompts":[prompt], "attachments":[{"mimeType":"image/jpeg","dataBase64":...}]}]}` → `job_ids`; `GET /api/jobs/<id>` → `status`, `videos[0].path` (mp4 10 s). Dùng ảnh Codex làm tham chiếu ("Continue from this image: slow …"). Mẫu: `videos/7-signs-2027/doc/clips/fetch_new.py`, danh sách job `doc/clips/jobs.json` |
| Đồ thị + dựng video | Thư viện Lemo-Opuscar `~/lemo-opuscar` (đã có node_modules, .venv, Kokoro). Trang dựng canvas: `videos/7-signs-2027/doc/index.html` (đọc `data.js`, `timeline.js`, `clips.js`; `window.render(t)` async, nạp khung clip theo nhu cầu). Chụp thử: `cd ~/lemo-opuscar && PLAYWRIGHT_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node core/render/still.mjs <thư mục doc> 12 40 --prefix x_`. Dựng: `… node core/render/video.mjs <doc> --fps 24 --workers 6 --out <doc>/out/picture_vN.mp4`. Ghép + chuẩn −14 LUFS: `sh core/render/mux.sh picture.mp4 mix.wav out.mp4 24 1` |
| Giọng tiếng Anh (dự phòng) | Kokoro: `cd ~/lemo-opuscar && .venv/bin/python core/tts/tts.py <lines.json> <thư mục>` với lines `[{id,text,voice:"am_michael",speed:0.95}]` → `<id>.wav` + `dur.json` |
| Giọng AI Studio (ưu tiên) | Trình duyệt trong app, trang `https://aistudio.google.com/generate-speech` → Create new dialog → Open voice settings → tìm "Neno" → Style "Narration". JS: đặt `textarea[aria-label="Speech block text"]` (native setter + input), bấm nút Run, chờ `document.querySelector('audio').src` là data URL >30.000 ký tự và ổn định 3 s, rồi `fetch('http://127.0.0.1:18799/<id>.wav',{method:'POST',body:src})` về bộ nhận Python (mẫu `videos/7-signs-2027/build/recv.py`; đổi thư mục OUT; tắt khi xong). Chia khối ≤ ~120 từ. |
| Nhạc Lyria | AI Studio → chọn mô hình nhóm Music (Lyria 3.5 / 3 Pro) → trang `aistudio.google.com/new_music?model=...` → nút "Describe the music…" → textarea → Generate → `document.querySelector('audio').src` (data URL MP3) → POST về bộ nhận. KHÔNG dùng app "Lyria Studio" (iframe, không tải được). Trộn: `videos/7-signs-2027/doc/mix_lyria.py` (nối lặp crossfade 6 s, gain −12/−20 dB) |
| Số liệu | FRED CSV: `curl -s "https://fred.stlouisfed.org/graph/fredgraph.csv?id=<MÃ>"`. Chú ý tháng bị thiếu (10/2025 không có CPI/UNRATE) → tính yoy theo NGÀY, không theo vị trí. Bản sao dữ liệu đã dùng: `videos/7-signs-2027/doc/data/` |

## Quy trình dựng một video (chuẩn v7)
1. Kịch bản EN đã qua kiểm duyệt (PASS) → tách khối theo phần (~9 khối), mỗi khối một id.
2. Tạo giọng (AI Studio Neno/Narration; hết hạn mức → Kokoro) → `voice_*/<id>.wav`, `dur.json`.
3. `timeline.js`: `window.TL={blocks:[{id,start,dur}],total,voice}`; start bắt đầu 0.6 s, cách nhau 0.7 s, total = cuối + 1.0 s. Trộn giọng thành `out_voice.wav` (ffmpeg adelay + amix; xem đoạn Python trong lịch sử hoặc viết lại).
4. Ảnh Codex (6–10 ảnh) → clip Muse từ các ảnh đó → tách khung `ffmpeg -vf fps=24,scale=1280:720 … clips/<k>/f_%03d.jpg` → `clips.js` (`window.CLIPN={k:240}`) và `CLIPMAP` trong index.html (ảnh → clip).
5. Sao chép `videos/7-signs-2027/doc/` làm khuôn cho video mới (hoặc tạo `doc/` mới), sửa `PLAN` trong index.html: mỗi phần [thẻ chương trên clip] → [1 đồ thị chủ lực] → [sOverlay: 1 con số lớn trên clip] … → [sPrediction / câu treo]. Hàm có sẵn: sImage, sChapter, sPrediction, sOverlay, sTitle, sGoldDrop, sFed, sCore, sBtc, sTwoBars, sWaffle, sQuote, sCapex, sSp, sImf, sCalendar, sFork, sRecap, sEnd, lineChart, gauge, arrowNote.
6. Chụp 10–15 khung kiểm tra chữ đè/tràn mép trước khi dựng toàn bộ; kiểm tra chữ trên màn hình khớp review.
7. Dựng (≈7 phút cho 6 phút video), nhạc Lyria (mix_lyria.py), mux, bản 720p nhẹ (<30 MB) để gửi người dùng xem trên điện thoại.
8. Ghi INDEX.md; cập nhật `kenh.md` (bảng Video + Việc còn dở).

## Trạng thái 24/11/2026 (mới nhất — đọc mục này, bỏ qua danh sách cũ bên dưới)
- 3 video đã duyệt bản cuối, CHƯA đăng (kênh chưa tạo):
  1. "7 Signs 2027" v7 — `videos/7-signs-2027/doc/out/7-signs-2027-draft-v7-nhieu-clip.mp4`. Còn: gói đăng, phụ đề, cập nhật số liệu thị trường/bầu cử.
  2. "2026: One Domino at a Time" v4 — `production-2026-nhin-lai-v2/out/2026-one-domino-at-a-time-v4.mp4`. Còn: gói đăng, phụ đề, kiểm duyệt lại câu Brent.
  3. "January 10, 2027" v1 — `production-2027-jan10/out/january-10-2027-v1.mp4`. Gói đăng xong (`2027-jan10/packaging.md`, `upload.md`; duyệt tiêu đề A + thumbnail T1). Còn: phụ đề .srt, render lại số ngày đếm ngược theo ngày đăng, kiểm tin gia hạn/G20.
- Tạm gác: ý tưởng "còn 1 tháng hết 2026" (`2026-thang-cuoi/idea.md`).
- Làm video mới: theo `QUY-TRINH-TAO-VIDEO.md` (bước 1–13), sao chép khuôn `production-2027-jan10/`.

## Việc tiếp theo cụ thể (danh sách cũ 23/11 — đã xong mục 1, 2)
1. Khi có `videos/2026-nhin-lai/review.md`: sửa theo danh sách bắt buộc → `script-en-v2.md` → báo người dùng → (nếu cần) kiểm lại.
2. Dựng "2026: One Domino at a Time" theo quy trình trên. Hình gợi ý: bản đồ (Caribe, eo Hormuz, Himalaya, bản đồ bầu cử Mỹ), dòng thời gian domino, clip tái dùng từ 7 Signs (vàng, phòng giao dịch, ngân hàng trung ương, cảng, lịch, bình minh) + clip mới (tàu dầu ban đêm, tên lửa chung không logo, quỹ đạo Mặt Trăng minh họa, sông băng, sân vận động không logo). Đồ thị chủ lực: giá dầu Brent 2026 (FRED DCOILBRENTEU), lãi suất Fed.
3. Gói đăng cho 7 Signs 2027 (xem kenh.md).
