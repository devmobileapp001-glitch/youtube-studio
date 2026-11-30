---
ngày: 2026-11-23
loại: quy trình chuẩn (rule) tạo video cho kênh kinh tế 2027 — dành cho Codex/Claude làm theo
nguồn: các quyết định và góp ý của người dùng 22–23/11/2026 (knowledge/quyet-dinh.md, knowledge/bai-hoc.md), video mẫu đã duyệt "7 Signs 2027" v7, 2 vòng kiểm duyệt
tags: quy trình, rule, kênh kinh tế, phim tài liệu, codex
tóm tắt: Một file duy nhất: quy tắc bắt buộc + các bước từ ý tưởng đến file MP4 (cách chuẩn v4: shot list theo từng câu, xen kẽ ảnh Codex và clip Muse, không lặp), lệnh chạy, cấu trúc thư mục, dọn bản lỗi, lỗi đã mắc. Cập nhật 23/11 tối.
---
# QUY TRÌNH TẠO VIDEO — kênh kinh tế 2027

Đọc hết file này trước khi làm. **Cập nhật 24/11/2026:** video thứ 3 "January 10, 2027" làm đúng quy trình này và được duyệt ngay bản v1 — thư mục mẫu đầy đủ nhất (ý tưởng → kịch bản v1–v4 → 2 vòng kiểm duyệt → shot list → dựng → gói đăng → thumbnail): `2027-jan10/` + `production-2027-jan10/` (`out/january-10-2027-v1.mp4`). Xem thêm bước 12–13 và mục D (lỗi mới).

**Video mẫu chuẩn (duyệt tối 23/11) (duyệt "Đúng ý rồi" tối 23/11/2026): `production-2026-nhin-lai-v2/out/2026-one-domino-at-a-time-v4.mp4` — engine `production-2026-nhin-lai-v2/index.html` + `shots.js` (mỗi câu 1 cảnh) + `build_shots.py`.** Mẫu cũ hơn (duyệt sáng 23/11):
`videos/7-signs-2027/doc/out/7-signs-2027-draft-v7-nhieu-clip.mp4` — engine dựng: `videos/7-signs-2027/doc/index.html`.

## A. QUY TẮC BẮT BUỘC (không được vi phạm)
1. **Số liệu thật.** Mọi con số/khẳng định có nguồn + ngày (ưu tiên FRED/BLS/BEA/IMF/IRS/NASA/AP/Reuters/Fed/EIA). Dự đoán phải suy ra từ số liệu và ghi là ý kiến ("Our view, based on the data. Not financial advice."). Không tin đồn, không tiên tri.
2. **Trích dẫn đúng người nói.** Không gán tiêu đề báo thành lời của tổ chức (lỗi cũ: "Delayed. Not cancelled." là tiêu đề Fortune, không phải Goldman).
3. **Hình trên màn hình phải khớp lời đọc.** Nếu vẽ đồ thị từ một chuỗi số (vd FRED giá dầu Brent giao ngay) thì lời đọc phải dùng đúng chuỗi đó. (Lỗi cũ: lời nói "126 đô ngày 30/4, cao nhất 4 năm" = đỉnh trong phiên hợp đồng tương lai, trong khi FRED giao ngay đóng cửa 138,21 đô ngày 7/4, cao nhất từ 2008.)
4. **Giọng điệu:** phim tài liệu giật gân, bí ẩn — cold open bằng sự thật bất ngờ, câu treo cuối mỗi phần, bí mật giải ở cuối. Giật gân ở cách kể, KHÔNG ở số liệu. Câu ngắn, dễ hiểu, giải thích thuật ngữ.
5. **Hình ảnh (chuẩn v7):** NHIỀU CLIP CHUYỂN ĐỘNG. Ảnh Codex → clip Muse 10 s (dùng ảnh làm khung tham chiếu). Mỗi phần tối đa **1 đồ thị/bản đồ chủ lực** có hiệu ứng (đếm số, mọc cột/đường có nảy, phát sáng, mũi tên chú thích). Các số khác = **1 con số lớn hiện trên nền clip** (sOverlay). Đồ thị ≈ 1/3 thời lượng.
   - ❌ KHÔNG làm dạng slide/ảnh thẻ tĩnh ghép nối (bản "Nhìn lại 2026" v1 của Codex dùng cards tĩnh → bị người dùng chê sai).
   - ❌ Không để 60%+ thời lượng là đồ thị (bản 7 Signs v1–v6 bị chê "quá nhiều biểu đồ và con số").
   - ✅ (23/11, người dùng nhắc thêm) **TẠO NHIỀU CLIP HƠN để người xem thấy trực quan**: mục tiêu clip ≥ 75–80% thời lượng; mỗi cảnh trên nền clip **đổi 2–3 clip khác nhau, khoảng 4 giây/lần** (montage, crossfade 0,5 s) thay vì kéo 1 clip 15–20 s; mỗi video ~20–30 clip riêng biệt; bản đồ/đồ thị ≤ 10–12 s mỗi lần. Trong engine: truyền MẢNG ảnh cho sOverlay/sChapter/sImage (vd `sOverlay(['x1_gaspump','x2_cargo','x4_refinery'],{...})`).
5b. **HÌNH PHẢI KHỚP TỪNG CÂU, KHÔNG LẶP CLIP** (người dùng phàn nàn 23/11: "clip và hình ảnh bị dùng lặp lại, lời thoại không liên quan đến hình"):
   - Lập **shot list theo từng câu** trước khi tạo clip: mỗi câu lời đọc → 1 hình minh họa đúng nội dung câu đó (hoặc bản đồ/đồ thị/thẻ chữ của chính câu đó). Ví dụ: câu về số người chết → nến trong bóng tối, KHÔNG phải phố mưa; câu về Giáo hoàng và thông điệp → trang sách cổ/nến, KHÔNG phải robot.
   - **Mỗi clip chỉ dùng 1 lần** trong video (trừ đoạn tóm tắt cuối cố ý nhắc lại). Không xoay vòng một nhóm nhỏ clip để "đổi cảnh". Video ~7 phút cần ~40–50 cảnh riêng → tạo đủ clip.
   - **Canh theo thời gian thật của câu**: lấy mốc từng từ bằng Whisper (`cd ~/lemo-opuscar && .venv/bin/python core/tts/asr_check.py <lines.json> <thư mục giọng> --lang en` → `words.json`), đặt cảnh bắt đầu/kết thúc theo mốc câu, không chia theo tỷ lệ % của đoạn.
   - Kiểm tra: in bảng "câu → cảnh → clip" và đếm số lần mỗi clip xuất hiện trước khi dựng.
5c. **CHÂN THẬT, SÁT THỰC TẾ** (người dùng 23/11): ảnh/clip phải như ảnh chụp/quay thật (photorealistic, ánh sáng tự nhiên, chi tiết đúng: tàu LNG có bồn cầu, sông băng Himalaya thật, phòng xử án kiểu tòa liên bang Mỹ, bối cảnh đúng địa lý/khí hậu). Viết prompt cụ thể về vật thể và bối cảnh có thật; tránh hình kiểu minh họa, hoạt hình, hay "fantasy". Xen kẽ ảnh tĩnh Codex (có chuyển động máy quay chậm) với clip Muse — clip dành cho cảnh cần chuyển động thật (máy chạy, nến, sóng, xu rơi…). Giới hạn vẫn giữ: chân thật về BỐI CẢNH, không giả cảnh CHÍNH sự kiện/người thật (xem mục 6).
6. **Không người thật, không giả sự kiện thật.** Không tạo ảnh/clip người thật (chính trị gia, CEO…), không tái hiện chiến sự, thiệt hại, nạn nhân, phiên tòa như footage thật. Dùng bản đồ/sơ đồ, dòng thời gian, thẻ chữ, cảnh chung chung không người (phòng trống, tàu, núi, sân vận động trống). Gắn nhãn nhỏ "AI illustration" trên clip đặt cạnh sự kiện có thật. Không dùng footage tin tức (bản quyền). Ảnh/clip: không logo, không cờ, không chữ đọc được.
7. **Chủ đề nhạy cảm** (chiến tranh, chết chóc, chính trị): giọng trang trọng, trung lập, ghi nguồn số người chết + "số liệu còn chênh".
8. **Âm thanh:** giọng đọc + nhạc nền Lyria, nhạc dưới giọng −20 dB, khoảng nghỉ −12 dB so với giọng (người dùng duyệt "Vừa rồi"; −14/−4 bị chê "to quá lố", tự soạn nhạc bị chê). Tổng −14 LUFS.
9. **Giọng:** ưu tiên Google AI Studio (Gemini TTS, giọng **Neno**, kiểu **Narration**). Có hạn mức miễn phí/ngày — **KHÔNG nâng cấp, KHÔNG trả phí**; hết hạn mức → Kokoro `am_michael` speed 0.95 (đang dùng cho cả 2 video). Bản nghe thử tiếng Việt: edge-tts `vi-VN-NamMinhNeural` (viết "AI" thành "ây ai"; lỗi ngẫu nhiên → thử lại).
10. **Điểm dừng người dùng:** duyệt kịch bản bằng chữ TRƯỚC khi tạo giọng (tránh tốn hạn mức); có ít nhất 1 câu góc nhìn riêng của người dùng ([USER VIEW]); kiểm duyệt PASS trước khi dựng bản cuối; không đăng/hẹn lịch/xóa trên YouTube khi chưa được đồng ý.
11. **Lưu file:** mỗi file mới thêm 1 dòng vào `/Users/user/youtube-studio/INDEX.md`; không ghi đè — tạo `-v2`, `-v3`; bản cũ/bị chê chuyển vào `~/.Trash` (không xóa vĩnh viễn); trả lời người dùng bằng tiếng Việt, nội dung video tiếng Anh Mỹ.
12. **Khi đăng:** bật "Altered or synthetic content", "Not made for kids", mô tả có "Some visuals are AI-generated illustrations, not footage of the events." + danh sách nguồn; kiểm tra điều khoản thương mại nhạc Lyria.

## B. 10 BƯỚC
1. **Ý tưởng + nghiên cứu** → `idea.md` (góc kể, cấu trúc, tiêu đề thử A/B có/không năm). Kiểm tin với nguồn chính bằng tìm kiếm web.
2. **Kịch bản tiếng Anh** (`script-en-vN.md`): mỗi phần có ghi chú tiếng Việt in nghiêng, lời đọc, gợi ý hình trong ngoặc. Khoảng 150 từ/phút. Có [USER VIEW]. → **DỪNG: người dùng đọc/duyệt** (có thể làm bản nghe thử tiếng Việt).
3. **Kiểm duyệt** (agent kiem-duyet): `review.md` bảng từng khẳng định ĐÚNG/SAI/CHƯA XÁC MINH/CẦN SỬA CÁCH NÓI + câu sửa nguyên văn → sửa thành vN+1 → lặp đến PASS.
4. **Giọng đọc** theo khối (mỗi phần 1 khối, ≤ ~130 từ): `voice/<id>.wav` + `dur.json`.
   - AI Studio: `https://aistudio.google.com/generate-speech` → Create new dialog → "Open voice settings" → tìm Neno → Style Narration → JS đặt `textarea[aria-label="Speech block text"]` (native setter + input) → bấm Run → chờ `document.querySelector('audio').src` (data URL > 30.000 ký tự, ổn định 3 s) → `fetch('http://127.0.0.1:18799/<id>.wav',{method:'POST',body:src})` tới bộ nhận Python (mẫu `videos/7-signs-2027/build/recv.py`, đổi OUT). Thấy "Quota limit reached" → dừng.
   - Kokoro: `cd ~/lemo-opuscar && .venv/bin/python core/tts/tts.py <lines.json> <thư mục>` (`[{id,text,voice:"am_michael",speed:0.95}]`).
5. **Số liệu cho đồ thị:** FRED `curl -s "https://fred.stlouisfed.org/graph/fredgraph.csv?id=<MÃ>"`, lưu vào `data/`. Tính yoy THEO NGÀY (FRED thiếu tháng 10/2025 cho CPI/UNRATE). Ghi mốc "as of <ngày>" trên màn hình.
5b. **SHOT LIST THEO TỪNG CÂU (bắt buộc, trước khi tạo ảnh):** tách lời đọc thành câu (giữ "U.S." không bị tách) → `shotlist-vN.md`: bảng câu → hình đúng nội dung → [CÓ]/[MỚI]/[ĐỒ HỌA]. Mục tiêu ~1 cảnh/câu, 40–70 cảnh cho video 6–7 phút, mỗi hình dùng 1 lần. → **DỪNG: người dùng duyệt shot list** (vì tạo nhiều ảnh dùng hạn mức ChatGPT).
6. **Ảnh Codex** (đủ cho shot list, chạy song song; ~25–30 ảnh mỗi đợt vẫn được):
   `codex exec --skip-git-repo-check --sandbox workspace-write -C . "Generate ONE image with your image generation tool, landscape 16:9, then save it in the current directory as NAME.png. <STYLE> <mô tả>" < /dev/null`
   STYLE: "Photorealistic cinematic documentary still, 16:9 landscape, dark moody grade, deep shadows with cold blue tones and a single warm amber light, film grain, shallow depth of field. No text, no logos, no flags, no insignia, no readable writing or numbers anywhere. No people." (dùng hạn mức ChatGPT của người dùng — báo trước khi tạo hàng loạt).
7. **Clip Muse** từ từng ảnh: `POST http://127.0.0.1:8765/api/sequences` `{"videos":[{"title","prompts":["Continue from this image: slow … <style>"],"attachments":[{"mimeType":"image/jpeg","dataBase64"}]}]}` → `GET /api/jobs/<id>` đến `done` → tách khung `ffmpeg -i clip.mp4 -vf fps=24,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720 -q:v 4 clips/<k>/f_%03d.jpg` → `clips.js` = `window.CLIPN={k:240,...}`. Mẫu tự động hóa: `production-2026-nhin-lai-v2/make_assets.py`. Có thể tái dùng clip cũ (`videos/7-signs-2027/doc/clips/`).
   - **Xen kẽ ảnh và clip:** chỉ khoảng 40–50% ảnh được làm clip Muse (cảnh cần chuyển động thật: máy chạy, nến, sóng, mây, xu rơi, domino lắc…); số còn lại dùng ảnh tĩnh có chuyển động máy quay chậm (Ken Burns tự có trong engine). Mẫu: `production-2026-nhin-lai-v2/make_assets3.py` (danh sách `IM` + tập `CLIPS`).
8. **Trang dựng (CÁCH CHUẨN v4 — sao chép thư mục `production-2026-nhin-lai-v2/`):**
   - `timeline.js` (`window.TL={blocks:[{id,start,dur}],total}`; start 0.6 s, cách 0.7 s, total = cuối + 1.0 s); `clips.js` (`window.CLIPN`); `CLIPMAP` + `names` trong `index.html` (thêm khóa ảnh/clip mới).
   - **`build_shots.py`**: dict `S[id_khối] = [một chuỗi JS cho mỗi câu]` (dùng `'same'` để nối câu vào cảnh trước), tính mốc câu theo độ dài chữ trong khối (hoặc Whisper `words.json` nếu đã có mô hình — lần đầu phải tải ~145 MB, hỏi người dùng), ghi `shots.js` = `[{a,e,code}]`, **in số lần dùng mỗi hình và báo trùng** → phải "DUPLICATES {}".
   - `index.html` dựng cảnh bằng `const SC=SHOTS.map(x=>({a:x.a,e:x.e,fn:eval(x.code)}))`. Hàm cảnh có sẵn: `sOverlay(img,{k,big,cap,col,size,src})` (số lớn trên clip), `sImage(img,[[t0,chữ,màu,y]],{dark,clip:true})` (câu chữ trên clip), `sChapter(img,'DOMINO n · NGÀY','TIÊU ĐỀ')`, `sCard(kicker,big,sub,col)` (thẻ chữ trang trọng, vd tin người chết), `sMontage([ảnh],[nhãn],kicker,shot)` (ghép nhanh trong 1 câu liệt kê), `sMap({k,sub,box:[lon0,lon1,lat0,lat1],grid,pts,arcs,rings,src})` (sơ đồ tọa độ thật), đồ thị `sBrent/sFed/sArtemis/sSeats/sCalendar`, `sDomTitle`, `sRecap13([ảnh])`, `sEnd`. Nhãn "AI ILLUSTRATION" tự gắn trên mọi cảnh ảnh/clip.
   - Clip nạp khung theo nhu cầu (`window.render` async) — KHÔNG nạp hết khung vào bộ nhớ.
9. **Kiểm tra trước khi dựng:** chụp 10–15 khung `cd ~/lemo-opuscar && PLAYWRIGHT_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node core/render/still.mjs <doc> 12 40 … --prefix x_` + `.venv/bin/python core/render/sheet.py sheet.jpg x_*.jpg --cols 4 --w 640` → sửa chữ đè, tràn mép, số đếm, nguồn; đo tỷ lệ đồ thị/clip (~1/3).
10. **Dựng + âm thanh + giao:** `node core/render/video.mjs <doc> --fps 24 --workers 6 --out <doc>/out/picture.mp4` (~7 phút/6 phút video) → trộn giọng (ffmpeg adelay + amix theo timeline) → nhạc Lyria (`mix_lyria.py`: lặp crossfade 6 s, −12/−20 dB) → `sh core/render/mux.sh picture.mp4 mix.wav out.mp4 24 1` → bản 720p < 30 MB (`-b:v 520k`) để gửi xem trên điện thoại → trích khung kiểm tra → ghi INDEX.md + cập nhật `kenh.md`.

11. **Giao + dọn file:** gửi bản 720p (< 30 MB; nếu vượt thì nén lại `-b:v 400k`). Khi người dùng duyệt bản cuối: chuyển mọi bản lỗi/bản cũ (vN cũ, picture_vN cũ, bản sao ở ~/Downloads, thư mục khung kiểm tra cũ, bản bị chê) vào `~/.Trash/<tên-video>-ban-loi-<ngày>`; **chỉ giữ bản final** (1080p + 720p + `picture_final` để sửa âm thanh không cần dựng lại + bản sao ~/Downloads); giữ nguyên kịch bản, ảnh, clip, giọng, mã. Ghi INDEX.md + `kenh.md`.

12. **Gói đăng (sau khi duyệt bản cuối):** chạy song song 2 agent → `packaging.md` (agent `dong-goi`: 3 tiêu đề + 3 thumbnail, theo `knowledge/dong-goi-yeu-to-de-xuat.md`: tránh năm/IN HOA/ba chấm, thumbnail tối + vòng tròn/mũi tên đỏ, chữ ≤ 4 từ, nền lấy ảnh Codex đã có) và `upload.md` (agent `xuat-ban`: mô tả có nguồn kèm link, chương theo `timeline.js` bắt đầu 0:00, tag, hashtag ≤ 3, bình luận ghim, checklist: Not made for kids, nhãn altered/synthetic, age restriction NONE; KHÔNG làm Shorts) → dựng thumbnail xem thử bằng `2027-jan10/thumbnails/make_thumbs.py` (chữ Arial Black + vòng/mũi tên, chỉnh tọa độ sau khi nhìn ảnh ghép) → **DỪNG: người dùng chọn tiêu đề + thumbnail mặc định** → điền vào `upload.md`, ghi `knowledge/quyet-dinh.md` + `kenh.md`.
13. **Trước khi đăng (bắt buộc):** kiểm lại tin mới nhất cho mọi câu "hiện tại" trong kịch bản; số ngày đếm ngược / "as of" trên màn hình (`DATA.asOf` trong `data.js`) phải theo NGÀY ĐĂNG → render lại cảnh liên quan nếu lệch; phụ đề .srt; không đăng quá 3 video dài/tuần; chỉ đăng/hẹn lịch khi người dùng đồng ý rõ.

## B2. CẤU TRÚC THƯ MỤC MỘT VIDEO (theo mẫu `production-2026-nhin-lai-v2/`)
`idea.md`, `script-en-vN.md`, `review.md` (ở thư mục video hoặc kênh) · `voice/` (lines.json, <id>.wav, dur.json) · `data/` (CSV FRED…) + `data.js` · `images/` (ảnh Codex .png) · `clips/<khóa>/f_%03d.jpg` + `clips.js` · `shotlist-vN.md`, `build_shots.py`, `shots.js` · `index.html` (engine) · `timeline.js` · `music_lyria.mp3`, `mix_lyria.py`, `out_voice.wav`, `out_mix_lyria.wav` · `stills/` (khung kiểm tra) · `out/` (bản final).

## C. NHẠC LYRIA (lấy file được)
AI Studio → chọn mô hình nhóm **Music** (Lyria 3.5 / 3 Pro) → trang `aistudio.google.com/new_music?model=...` → bấm "Describe the music…" → điền textarea → Generate → `document.querySelector('audio').src` (data URL MP3, ~3 phút) → POST về bộ nhận. KHÔNG dùng app "Lyria Studio" (iframe khác domain, không tải được). Có thể bị tính ~0,08 USD/bài — hỏi người dùng trước. Bài đã duyệt: `production-2026-nhin-lai-v2/music_lyria.mp3`.

## D. LỖI ĐÃ MẮC — TRÁNH
- Tính CPI yoy theo vị trí dòng khi FRED thiếu tháng → sai 4,08% thay vì 3,72%.
- Gán trích dẫn sai người; ghi ngày giá đóng cửa vào thứ Bảy; làm tròn sai (−36% thay vì −37%; "almost ten" thay vì "more than nine").
- Kịch bản nặng thuật ngữ/khó hiểu, kể chuyện nhân vật hư cấu, danh sách khô khan → bị chê "chưa đặc biệt"; người dùng muốn phim tài liệu bí ẩn.
- Tạo giọng cho cả kịch bản mỗi lần sửa → hết hạn mức AI Studio. Duyệt chữ trước, thử giọng bằng 1 đoạn ngắn.
- Slide ảnh tĩnh; quá nhiều đồ thị; nhạc quá to; chữ đè/tràn mép (luôn chụp khung kiểm tra).
- Xoay vòng một nhóm nhỏ clip và chia cảnh theo % thời lượng đoạn → clip lặp lại, hình không liên quan lời (bản 2026 v3 bị chê). Phải làm shot list theo từng câu.
- Clip AI có số/chữ trông như thật (vd giá xăng trên trụ bơm) → bỏ, dễ gây hiểu lầm.
- Bản 720p > 30 MB không gửi được lên điện thoại người dùng → nén lại.
- (January 10) Mốc thời gian tương đối trong lời đọc ("last week", "yesterday") sẽ sai khi đăng muộn → dùng mốc cố định ("In November").
- (January 10) Ghi chú sản xuất như `[USER VIEW — …]` lọt vào `lines.json` sẽ bị đọc lên → chỉ giữ câu của người dùng, xóa ghi chú trước khi tạo giọng.
- (January 10) Ghi đúng người công bố con số ("the White House said…", không gán là cam kết của bên kia); "every time" chỉ dùng khi đúng với mọi lần.
- (January 10) Con số đọc trong lời phải khớp đồ thị FRED trên màn hình (sửa "about 202 billion" → "just over two hundred billion").
- (January 10) Ảnh/clip AI có lịch khoanh sai ngày, logo hãng (máy cày), số đọc được, hoặc trông giống thành phố khác với lời đọc → thay bằng ảnh tĩnh khác hoặc bản đồ sơ đồ; cảnh gặp gỡ lãnh đạo chỉ dùng bản đồ/phòng trống.
- (Ý tưởng cuối năm) Dạng "X things to do before…" về tài chính cá nhân đã bão hòa và là lời khuyên cá nhân → tra YouTube trước khi chốt ý tưởng; kênh đi góc phim tài liệu + số liệu.
