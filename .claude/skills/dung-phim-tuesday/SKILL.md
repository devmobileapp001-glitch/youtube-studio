---
name: dung-phim-tuesday
description: Dựng phim hoạt hình What If cho kênh Tuesday Glitch theo PHONG CÁCH CHUẨN CỦA KÊNH (người dùng chốt 30/10/2026, mẫu là video 4) (TUE + rig SVG/GSAP, tông tối, nhãn số glitch, giọng Kokoro, HyperFrames), từ kịch bản đã duyệt đến MP4 cuối, Shorts và tải lên Studio. Dùng khi người dùng muốn dựng/làm/render video, cảnh, Shorts cho Tuesday Glitch, hoặc gõ /dung-phim-tuesday <slug>.
---

# Dựng phim Tuesday Glitch

**Đây là phong cách thiết kế video riêng của kênh** (người dùng chốt 30/10/2026). Video mẫu để so mọi video mới: `channels/tuesday-glitch/videos/what-if-friend-10-years/film/renders/what-if-friend-10-years-final.mp4`. Tóm tắt phong cách: mục cuối `channels/tuesday-glitch/bible.md`.

Đọc trước, bắt buộc:
- `channels/tuesday-glitch/phong-cach-dung-phim.md`: quy chuẩn hình ảnh. **Mục 7 là checklist trước khi render.**
- `channels/tuesday-glitch/bible.md`: mục "chuyển sang tông TỐI" cuối file thay cho thế giới pastel.
- `channels/tuesday-glitch/thuong-hieu/nhan-vat/README.md`: thiết kế TUE.
- Skill `/hyperframes`: hợp đồng render.

Kênh này KHÔNG dùng Milo/NOVA, màu cam, chủ đề AI–việc làm (đó là After AI).

## Mẫu: `.claude/skills/dung-phim-tuesday/mau/`
Mẫu là bản của video 4 (`videos/what-if-friend-10-years/film/`), đã chạy thật.

| File | Việc |
|---|---|
| `src/rig_svg.html` + `src/rig_lib.js` | Rig TUE: góc chính diện và góc nghiêng, khớp gối/khuỷu. API: `TUE(tl, p)` gồm `place`, `moveTo`, `gait(WALK/RUN)` + `stepLen`, `turn`, `idle`, `blink`, `look`, `mouth`, `brows`, `shock`, `glitch`, nhãn số (`numShow`, `numSet`, `numJitter`, `numLive`). |
| `src/build.py` | Ghép `src/scenes/*.html` thành `compositions/`. Placeholder: `{{TUE:p}}`, `{{NPC:p:type}}`, `{{NPC:p:type#0.2\|0.1\|?}}` (NPC có nhãn số), `{{BG:name:id}}`, `{{RIGLIB}}`. |
| NPC có sẵn | dez, marnie, gus, kyle, date, waiter, boss, crush, friend, coworker, neighbor, mom, banana. NPC mới: thêm vào dict `NPC` trong build.py (đổi màu thân/áo + phụ kiện `accF`/`accS`). **Không bao giờ màu tím.** |
| `src/bg/*.svg` | 14 bối cảnh: apt (nhà TUE), city, hall, office, kit, laund, mall, porch, sky, diner, cafe, gym, highway, dezapt. Nhiều cái là cảnh đêm. |
| `src/timing.py` | Xếp từng câu thoại lên dòng thời gian (khoảng nghỉ `GAP`) và chia chương (`CH`, `LEAD`). Ghi ra `src/timing.json`. |
| `src/index_gen.py` | Từ `timing.json` sinh `index.html`: chương + giọng + nhạc. Tắt nhạc ở khoảnh khắc twist bằng cách cắt bài thành 2 đoạn. |
| `SPEC.md` | Mẫu spec: luật chung + shot list từng chương kèm mốc giọng. |
| `mk_shorts.py` + `fonts/LeagueGothic.ttf` | Cắt Shorts dọc 1080×1920. |

## Quy trình
1. **Kịch bản trước** (chuẩn 10 điểm: `channels/tuesday-glitch/ke-hoach-noi-dung-2026-11.md` mục 3; **phim 8 phút cần khoảng 950–1.050 từ lời thoại** ở tốc độ 0.92; đếm ngay bằng `grep -E '^(NARRATOR|<TÊN>):' script.md | sed -E 's/^[A-Z ]+: //' | wc -w`, vì bản nháp đầu của video 5 và 6 đều thiếu khoảng 400 từ). `videos/<slug>/brief.md` → `script.md` → kiểm duyệt (`kiem-duyet`, sửa đến PASS). So với các video trước: không lặp twist, gag, câu mở. Video 4 suýt trùng twist "con số là dự báo" của video 2.
2. **Giọng đọc (Kokoro):**
   - Tách thoại ra `videos/<slug>/vo-lines.json` (mỗi câu: id, sec, voice, who, text).
   - Chạy `HYPERFRAMES_PYTHON=/Users/user/.venvs/kokoro/bin/python npx --yes hyperframes@0.8.210 tts "<câu>" -v <giọng> -s 0.92 -o film/assets/vo/voNN.wav` (thiếu biến này sẽ báo "kokoro-onnx not installed"). **Luôn ghim phiên bản** `hyperframes@0.8.210`: ngày 01/11/2026 bản mới phát hành giữa lúc thu giọng làm 37 câu lỗi "No matching version". Script thu cả loạt: `videos/what-if-search-history/tts_all.py` (bỏ qua câu đã có, ghi `dur`).
   - Người dẫn `am_michael` tốc độ 0.92; nhân vật khác tốc độ 1.0.
   - Giọng đã dùng: am_adam (Dez), af_nicole (Marnie), bm_lewis (Gus), af_bella (Mia, video 2), bm_george (Mr. Oak, video 3). Nhân vật mới dùng giọng khác.
   - Ghi `dur` vào json.
3. **Timing:** chép `mau/` vào `videos/<slug>/film/`, sửa `GAP`/`CH`/`LEAD` trong `src/timing.py`, chạy. Từ video 4 trở đi phim dài **7–9 phút** (quyết định 29/10/2026). Thiếu thời lượng thì thêm nội dung thật vào kịch bản, không kéo giãn hình.
4. **Dự án:**
   - Chép `mau/package.json`, `mau/hyperframes.json`; tạo `meta.json`.
   - Không cần `node_modules` (thư mục dùng chung đã bị xoá 01/11/2026 để lấy chỗ): mọi lệnh dùng `npx --yes hyperframes@0.8.210 <lệnh>`.
   - `assets/sfx` (click-soft, glitch-1, ping, pop, whoosh-short) lấy từ film cũ.
   - Nhạc: Thư viện âm thanh YouTube. Có sẵn 1, 2, 3, calm, upbeat; ghi nguồn vào `assets/music/NGUON.md`.
   - Tạo cảnh giữ chỗ cho mỗi chương, chạy `python3 src/index_gen.py`, rồi `npx hyperframes check` phải 0 lỗi.
5. **Thử nhân vật mới:** dựng một cảnh xếp hàng các NPC, chụp `snapshot --at`, xem màu, phụ kiện, nhãn số trước khi dựng cảnh thật.
6. **SPEC + dựng song song:**
   - Viết `film/SPEC.md` theo mẫu.
   - Giao chương cho agent `general-purpose` chạy nền, **nhóm theo bối cảnh**: một agent giữ mọi chương cùng một nơi, để đồ vật và ánh sáng nhất quán. Video 4: 5 agent, khoảng 30 phút.
   - Mỗi agent chỉ sửa chương của mình và file bg mới của mình, tự chụp và soát checklist mục 7, viết `notes/<cid>.md`.
   - Luật phải nhắc trong brief: không đặt tween ở vị trí âm (khung hình bị trắng); nhân vật có nhãn số không đi về bên trái (lật rig sẽ lật chữ); trong cảnh phải có `<div>` ẩn dùng font JetBrains Mono thì nhãn mới tải font.
7. **Duyệt tổng:**
   - `python3 src/build.py && npx hyperframes check` (0 lỗi).
   - `npx hyperframes snapshot --frames 48`, đọc từng contact sheet: nhất quán nhân vật và bối cảnh, chữ đọc được, không cảnh trống.
   - Sửa chỗ dùng chung (build.py, rig_lib.js, index_gen.py) ở bước này, không sửa lúc agent đang chạy.
8. **Render + âm thanh:**
   - `npm run render` (7 phút mất khoảng 10 phút, file gốc khoảng 290 MB). **Nếu ổ đĩa còn dưới ~8 GB trống** (render 3 luồng lưu tạm khoảng 7,6 GB cho phim 8 phút): `npx --yes hyperframes@0.8.210 render --workers 1` (ghi thẳng vào encoder, chậm hơn). Luôn lưu log đầy đủ (`> render.log 2>&1`), đừng `| tail` vì sẽ che lỗi.
   - Nén: `ffmpeg -i <raw> -c:v libx264 -crf 20 -c:a aac -b:a 192k -movflags +faststart <slug>-final.mp4`.
   - Chuẩn âm lượng: `-c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11`. Bản thô thường khoảng −20 LUFS.
   - Đo lại `ebur128`. Kiểm tra twist im lặng bằng `volumedetect` (khoảng −40 dB).
   - Xoá bản thô.
9. **Thumbnail:** người dùng tạo bằng ChatGPT.
   - Thêm prompt A/B/C (tông tối) và 3 khung hình tham chiếu vào `channels/tuesday-glitch/thumbnail-gpt/PROMPTS.md` + `video-N/`.
   - Người dùng bỏ ảnh vào `thumbnail-gpt/ket-qua/`. Đưa về 1280×720; chữ sai thì chèn bằng `scripts/thumbnail/chen_chu.py`.
10. **Shorts:** 3 Shorts, mỗi cái 19–30 giây. Chọn cảnh mở đầu (hook), cảnh hậu quả, cảnh cảm xúc. Không lộ kết.
    - `python3 .claude/skills/dung-phim-tuesday/mau/mk_shorts.py <final.mp4> videos/<slug>/shorts "<tên>|<a>|<b>|<DÒNG 1>|<DÒNG 2>" ...`
    - Mô tả `d1–d3.txt` có link video chính và `#WhatIf #Animation #Shorts`.
11. **Tải lên Studio** (A/B thumbnail: `python3 scripts/safari/studio_ab_test.py --channel UCUJHQS9E72jRfeXWFN_Aj4g --authuser 3 --video <id> a.jpg b.jpg [c.jpg]`; kênh đã mở tính năng này):
    - `python3 scripts/safari/studio_upload.py --authuser 3 --channel UCUJHQS9E72jRfeXWFN_Aj4g ...`
    - **Bắt buộc `--authuser 3`**: Safari đăng nhập nhiều tài khoản Google, thiếu thì Studio báo "không có quyền".
    - Script chờ YouTube "Đã kiểm tra xong" rồi mới bấm Lên lịch. Bấm sớm sẽ hiện hộp cảnh báo.
    - Trước khi dùng Safari: `ListAgents`, báo phiên khác (phiên After AI hay tải cùng lúc); xong thì nhắn "Safari free".
    - Sau tải: mở `/video/<id>/edit?authuser=3`, kiểm tra `ageRestriction = NONE`, khán giả `VIDEO_TARGETED_AUDIENCE_ALL`, lịch `SCHEDULED`.
    - Lịch: video dài thứ Ba 21:00 giờ VN (= 09:00 EST từ 01/11), Shorts các tối khác 21:00. Tối đa 3 video dài/tuần.
12. **Ghi sổ:** `channels/tuesday-glitch/kenh.md` (bảng video, việc còn dở, nhật ký), `ke-hoach-dang.md` + `.csv`, `INDEX.md`, `knowledge/quyet-dinh.md` nếu có quyết định mới.
