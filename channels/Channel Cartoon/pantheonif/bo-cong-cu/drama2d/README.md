---
ngày: 2026-12-05
loại: bộ công cụ dựng phim (dùng chung)
nguồn: kế thừa engine film3 của crush-clothes-vanished-0c (bản FINAL đã duyệt) + kit nhân vật char2d.js
tags: PantheonIF, drama2d, truong-hoc, boi-canh-3d, render, am-thanh
tóm tắt 1 dòng: Bộ máy dựng phim drama học đường PantheonIF: 10 bối cảnh trường dựng bằng phép chiếu 3D, dàn diễn viên, máy quay theo nhân vật, HUD, giọng edge-tts, trộn âm, render và ghép.
---

# drama2d: dựng phim drama học đường

Dùng cho các phim Bo/Cleo/Tanner/Max ở trường: `transfer-student-likes-you`, `bully-sister-likes-you`, `strongest-cute-crush`, và các phim sau cùng vũ trụ trường Oakridge.

## Tệp
| Tệp | Việc |
|---|---|
| `sets.mjs` | Bối cảnh 3D (mét, máy nhìn theo +Z): `classroom`, `hallway`, `cafeteria`, `library`, `field`, `street` (`rain`, `sky:'sunset'`, `car`, `limo`), `lab` (`night`, `smashed`, `pen`), `office`, `auditorium` (`doorsOpen`, `screen`, `realSeats`). Vỏ phòng vẽ vào plate tĩnh theo góc máy; nội thất vẽ vào lớp động để xếp chiều sâu chung với người. Tường phía máy quay tự ẩn (kiểu phim trường 3 vách). Toạ độ chỗ ngồi: `classSeat(col,row,side)`, `CAF.tables`, `AUD`, `STREET`. |
| `actors.mjs` | `actor(name,x,z,dir,opts)`, `move(name,t,keys,opts)` (đi theo quãng đường thật, không trượt), `extras(spots,t,{seed,look,eventTime,react})` (quần chúng có vai riêng). Bo/Cleo/Max/Tanner dùng nguyên preset chuẩn; người lớn: `sterling`, `chairman`, `okafor`, `principal`, `aide1-3`, `driver`. Đạo cụ: `tray`, `lunchbox`, `notebook`, `folder`, `blueprint`, `pencil`, `mic`, `usb`, `juice`, `bag`, `umbrella`, `phone`. Tay: `ARMS` (`point`, `phone`, `holdUp`, `cover`, `grab`, `hug`…). |
| `core.mjs` | `makeFilm({shots, cameras, dialogue})` → `{draw, audit}`. Máy: mảng `[h, y, dist, ty, lens, at, push]`, hoặc `{rel:true, at:'cleo', dist, h}` (đặt trước mặt nhân vật theo hướng nó nhìn), hoặc `{ots:['bo','cleo']}` (qua vai). Cận cảnh tự làm mờ hậu cảnh (DOF). Cảnh trả về `{set, ...tuỳ chọn bối cảnh, cast, ego, title, caption, card, phone, end, flash, fade, shake}`. |
| `script2lines.py` | Đọc kịch bản markdown → `lines.json` (theo nhịp). |
| `voice.py` | edge-tts 48 kHz → `voice/line-NN.wav`, `dialogue-timed.json`, `beats.json`, `film.json`, `captions-en-US.srt`. `sequential:true` xếp nhịp nối tiếp. |
| `mix.py` | Trộn: tiếng nền theo `cues.json.env`, nhạc tự viết theo `mood`, SFX tổng hợp theo `sfx`, duck dưới thoại. |
| `render.mjs` | `node render.mjs <film-dir> still|qa|video <out> [start end] [giây…]` (Chrome + WebCodecs, 5 worker). |
| `mux.py` | Ghép video + âm thanh chuẩn −14 LUFS / −1,5 dBTP + chương lấy từ kịch bản. |

## Quy trình một phim
1. `python3 bo-cong-cu/drama2d/script2lines.py videos/<slug>/script-vN.md videos/<slug>/film` rồi chỉnh khoảng nghỉ cho hành động.
2. `~/lemo-opuscar/.venv/bin/python bo-cong-cu/drama2d/voice.py videos/<slug>/film`
3. Viết `film/story.mjs` (shots theo `beats.json` + `dialogue-timed.json`) và `film/film.mjs` (`makeFilm`), `film/cues.json`.
4. Soi still: `node bo-cong-cu/drama2d/render.mjs videos/<slug>/film still /tmp/x 0 <dur> <giây…>`; chạy `qa` lấy audit va chạm.
5. Render `video`, trộn `mix.py`, ghép `mux.py`.

Luật dựng & cổng kiểm 7/7: `.claude/skills/dung-phim-pantheon/SKILL.md`.
