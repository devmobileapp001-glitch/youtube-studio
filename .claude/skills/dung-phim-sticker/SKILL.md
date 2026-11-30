---
name: dung-phim-sticker
description: Dựng video hoạt hình 2D dạng sticker (die-cut viền trắng) với MỘT nhân vật sticker đồng bộ xuyên suốt, xen kẽ clip Muse và ảnh tĩnh (nền Muse + nhân vật dán lên), giọng đọc, phụ đề, HyperFrames, từ kịch bản đến MP4. Mẫu chuẩn là "What If Christmas Was Banned?" (Tuesday Glitch, 26/11/2026). Dùng khi người dùng muốn làm video "như video Giáng sinh", "dạng sticker", "img sticker + short 2D", "đồng bộ nhân vật sticker", hoặc gõ /dung-phim-sticker <slug>.
---

# Dựng phim sticker 2D (nhân vật đồng bộ qua Muse)

**Video mẫu:** `channels/tuesday-glitch/videos/what-if-christmas-banned/film/renders/what-if-christmas-banned-final.mp4`, 5:07. Thư mục mẫu là `.../what-if-christmas-banned/`, gồm `script.md`, `film/src/beats.py` và `film/assets/`.

**Phong cách:**
- Một nhân vật sticker dẫn chuyện có mặt ở mọi clip và mọi ảnh tĩnh. Nhân vật mẫu là Holly: đầu tròn đen không mặt, áo khoác xanh rêu, khăn đỏ sọc trắng, cầm đèn lồng.
- Mọi hình đều là sticker 2D viền trắng có bóng, nền cắt giấy nhiều lớp.
- Chỉ xen kẽ 2 lớp hình: clip Muse 8–10 giây và ảnh tĩnh có nhân vật nhún nhẹ.
- Có phụ đề, viền đen điện ảnh trên dưới, lớp hạt nhiễu.
- **KHÔNG** có trang tài liệu ngày tháng (kiểu hồ sơ, bằng chứng), **KHÔNG** có thẻ chữ đen glitch, **KHÔNG** có nhãn chữ ở góc trên (DRAMATIZATION/ILLUSTRATIVE). Người dùng bỏ cả ba ngày 26/11/2026. Năm tháng, con số nói bằng lời dẫn và phụ đề. Nếu cần thì vẽ thành đồ vật trong cảnh (lịch, tờ giấy Holly cầm…), không làm thành màn hình riêng. Video mẫu Giáng sinh vẫn còn các phần này vì làm trước khi đổi luật.

**Vì sao làm vậy:** ngày 25/11/2026 người dùng yêu cầu "tạo image và short xen kẽ qua tool Muse" và "đồng bộ về nhân vật sticker". Cách chắc ăn nhất để nhân vật không đổi giữa các cảnh:
1. Muse vẽ một bảng nhân vật 3×3 rồi **khóa** lại.
2. **Mọi** clip đều gửi kèm bảng đó làm ảnh mẫu.
3. Ảnh tĩnh không bắt Muse vẽ lại nhân vật. Muse chỉ vẽ nền, rồi dán tư thế cắt từ bảng nhân vật lên, nên nhân vật giống tuyệt đối.

## Trước khi bắt đầu
- Kịch bản phải đã qua kiểm duyệt (PASS hoặc đã sửa hết mục FIX) và đúng định dạng dưới đây. Mỗi câu một dòng:
  ```
  ## 0. HOOK
  **00** NARRATOR: <lời dẫn tiếng Anh>
  *[MUSE] <mô tả clip>* · SFX: wind
  **01** NARRATOR: …
  *[GPT] <mô tả nền ảnh tĩnh, không có người>*
  ```
  Chương đầu phải là HOOK, chương cuối là kết. SFX có sẵn: heart, glitch, drone_hit, paper, stinger, whoosh, wind, glass, tick, click.
- Mỗi câu là một [MUSE] hoặc một [GPT]. Không dùng [DOC]: `script_to_beats.py` và `build.py` sẽ báo lỗi nếu gặp. Tỉ lệ khoảng 60% MUSE và 40% GPT, xen kẽ nhau, không để quá 2 ảnh tĩnh liền nhau. Một câu dài có thể dùng lại clip của câu trước, chỉ cần ghi đúng y mô tả. Nếu kịch bản cũ có [DOC], đổi mỗi dòng thành một cảnh có nhân vật.
- Tool Muse phải đang chạy và đã đăng nhập: `curl -s http://127.0.0.1:8765/api/state` phải có `"logged_in":true`. Nếu chưa chạy thì mở `~/muse-video-tool/start.command`.
- Giữ đúng các luật của kênh: video "not made for kids", **bắt buộc bật nhãn nội dung AI (synthetic) khi đăng**, vì trong video không còn nhãn ở góc, không dùng người thật, sự thật trong video phải được kiểm chứng.

## Quy trình
Thư mục video là `VID=channels/<kênh>/videos/<slug>`. Script nằm ở `SK=.claude/skills/dung-phim-sticker/scripts`.

1. **Khung phim:**
   ```bash
   mkdir -p $VID/film/{src,renders,assets/{muse,gpt,char,music,sfx}}
   cp .claude/skills/dung-phim-sticker/mau/build.py $VID/film/src/
   cp .claude/skills/dung-phim-sticker/mau/{package.json,hyperframes.json} $VID/film/
   cp $SK/clip_watch.py $VID/film/src/
   cp channels/tuesday-glitch/videos/what-if-christmas-banned/film/assets/grain.png $VID/film/assets/
   cp channels/tuesday-glitch/videos/what-if-christmas-banned/film/assets/sfx/* $VID/film/assets/sfx/
   ```
   Tạo `meta.json` với nội dung `{"id":"film","name":"film"}`.

2. **Chuyển kịch bản sang file dựng:** chạy `cd $VID && python3 $SK/script_to_beats.py "<Tiêu đề>"`, sinh ra `beats.py`, `media-map.json` và `vo-lines.json`. Sau đó điền `POSES` ở cuối `beats.py` (làm ở bước 5).

3. **Nhân vật:**
   ```bash
   python3 $SK/muse_character.py $VID/film "<Tên>" "<mô tả tiếng Anh>"
   ```
   Mất khoảng 3–5 phút.
   - Gợi ý mô tả: *small sticker man, round solid black head with no facial features, <trang phục 2–3 món có màu rõ>, <1 đạo cụ đặc trưng>, thick white die-cut sticker border, flat 2D vector colors, subtle drop shadow, <bảng màu>*.
   - Đầu tròn đen không mặt giúp nhân vật giữ đồng bộ tốt nhất. Đạo cụ đặc trưng (đèn lồng, ô, cốc…) giúp nhận ra nhân vật ngay.
   - **Xem `assets/char/sheet.png`.** Ưng thì khóa bằng lệnh curl mà script in ra. Chưa ưng thì sửa mô tả và chạy lại. Nếu người dùng đã có nhân vật sẵn, import ảnh của họ thay vì để Muse vẽ.

4. **Clip:** viết file `shots.json` theo thứ tự các dòng `[MUSE]`. Mỗi mục là `{"beat": số câu, "shot": "<Tên> đang làm gì, ở đâu, máy quay thế nào"}`.
   - Mỗi shot phải có nhân vật làm một việc cụ thể (đi, nhìn, giơ đèn, ngồi…).
   - Riêng cảnh cận tay thì ghi "close-up: <Tên>'s gloved hand …".
   ```bash
   python3 $SK/muse_clips.py $VID/film shots.json "<Tên>" "<ngoại hình ngắn>" "<bảng màu>"
   cd $VID/film && nohup python3 src/clip_watch.py > muse_fetch.log 2>&1 &
   ```
   Muse làm khoảng 1–2 phút mỗi clip, chạy lần lượt. File `clip_watch.py` tự tải clip về `assets/muse/clipNN.mp4` ở cỡ 1920×1080.

5. **Ảnh tĩnh:** viết `bgs.json` theo thứ tự các dòng `[GPT]`. Mỗi mục là `{"beat":…, "name":…, "desc": "<nền, KHÔNG có người>"}`.
   ```bash
   python3 $SK/muse_backgrounds.py $VID/film bgs.json "<bảng màu>"
   python3 $SK/cut_poses.py $VID/film/assets/char/sheet.png
   ```
   Lệnh đầu sinh `assets/gpt/img01..NN.png`, lệnh sau sinh `assets/char/pose1..9.png`. Xem 9 tư thế rồi điền `POSES = {1: (6,'l'), 2: (3,'l'), …}` trong `beats.py`: ảnh số n dùng tư thế nào, đặt bên trái hay phải. Chọn tư thế hợp lời dẫn: giơ đèn soi, buồn cúi đầu, vui giơ tay…
   - Đổi các mô tả `[GPT]` trong `script.md` thành mô tả nền thật (không người) để `media-map` khớp, rồi chạy lại bước 2.

6. **Giọng đọc:**
   - Kênh Tuesday Glitch dùng giọng **AI Studio Neno** (xem ghi nhớ `tuesday-glitch-giong-doc`). Cách lấy file cần trình duyệt chạy **trên máy này**. Chrome nối với Claude thường ở máy khác (ghi nhớ `chrome-khong-cung-may`), nên phải dùng Safari, và **hỏi người dùng trước** khi mở.
   - Giọng tạm: `cd $VID && nohup python3 $SK/tts_kokoro.py > tts.log &`, giọng am_onyx tốc độ 0.95, mất khoảng 20 giây mỗi câu. Giọng Neno thì lưu vào `film/assets/vo/voNN.wav` với cùng tên file.

7. **Nhạc:** đặt `assets/music/lyria-main.mp3` và `lyria-end.mp3` (nhạc Lyria tự tạo, không dùng bản thu bài hát có sẵn). Ghi nguồn nhạc vào `assets/music/NGUON.md`.

8. **LUẬT KHUÔN MẶT (người dùng yêu cầu 26/11/2026):** nhân vật chính **luôn luôn không có khuôn mặt rõ ràng**: đầu là hình tròn đen đặc, không mắt, không miệng, không mũi, ở mọi khung và mọi góc, kể cả cảnh cận. Clip nào Muse vẽ ra nhân vật có mặt (mắt, miệng, má hồng, nét mặt, kể cả chỉ trong vài khung) thì **tạo lại clip đó**. Không giữ lại, không che. Prompt trong `muse_clips.py` đã ghi luật này. Khi soát, xem **3 khung mỗi clip** (giây 1, 4, 7), không chỉ khung giữa.

9. **Kiểm tra trước khi render:** xem cùng lúc khung giữa của 14 clip (cách làm như bên dưới). Kiểm tra:
   - nhân vật giống bảng nhân vật;
   - không có chữ hay logo;
   - không có chi tiết trái kịch bản. Ví dụ đã gặp: Muse tự thêm vòng hoa Giáng sinh vào cảnh "Giáng sinh bị cấm".
   Clip hỏng thì gửi lại riêng clip đó, rồi xóa file `clipNN.mp4` cũ để `clip_watch` tải bản mới.
   ```bash
   for i in $(seq -w 1 14); do ffmpeg -v error -y -ss 4 -i assets/muse/clip$i.mp4 -frames:v 1 -vf scale=384:216 /tmp/f$i.jpg; done  # rồi ghép lưới 4x4 bằng PIL và xem
   ```

10. **Render** (khoảng 20 phút cho 5 phút phim):
   ```bash
   cd $VID/film && python3 src/build.py && npx --yes hyperframes@0.8.210 render -o renders/<slug>-v1.mp4
   ffmpeg -i renders/<slug>-v1.mp4 -c:v libx264 -crf 19 -pix_fmt yuv420p -af loudnorm=I=-15.5:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 renders/<slug>-final.mp4 && rm renders/<slug>-v1.mp4
   ```
   - Bản render thô nặng khoảng 1,4 GB, bắt buộc nén lại. Đích độ to là khoảng −16 LUFS.
   - Kiểm tra khung đen: `ffmpeg -i final.mp4 -vf blackdetect=d=0.5:pix_th=0.05 -an -f null -`.
   - Lấy 10 khung rải đều phim để xem lại.

11. **Ghi lại:** cập nhật `channels/<kênh>/kenh.md`, `INDEX.md`. Còn thiếu gì (giọng thật, nhạc, thumbnail, mô tả) thì ghi rõ.

## Bài học (25–26/11/2026)
- **Gửi nhầm phong cách thì hủy ngay:** `POST /api/jobs/<id>/cancel` cho từng job, `POST /api/mv/tasks/<id>/cancel` cho tác vụ vẽ. Job đang chạy dở thì vẫn tốn một lượt.
- Muse đôi khi trả clip vuông 960×960. `clip_watch` tự cắt về 16:9, nhưng nhân vật ở sát mép có thể bị cắt mất, nên trong `shot` hãy ghi "Holly in the center".
- Prompt location của dự án scriptvideo luôn ép "không có nhân vật", vì vậy ảnh tĩnh phải làm theo kiểu **nền + nhân vật dán lên**. Không cố bắt Muse vẽ nhân vật vào nền.
- Cắt tư thế bằng cách floodfill nền trắng. Viền sticker có bóng xám nên vẫn được giữ lại. Mẩu thừa của ô bên cạnh thì bỏ bằng cách chỉ giữ vùng liền lớn nhất (`cut_poses.py` đã làm sẵn).
- Phụ đề khó đọc trên nền sáng (tuyết, giấy). Lần sau thêm dải nền mờ tối sau `.subt` trong `build.py`.
- API `/api/mv/<id>` trả JSON có ký tự điều khiển, nên phải đọc bằng `json.loads(..., strict=False)`. `muse_api.py` đã xử lý.
