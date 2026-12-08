---
name: dung-phim-blender-3d
description: "[LOẠI 3 · 3D BLENDER EEVEE] Dựng phim hoạt hình PantheonIF kết hợp bối cảnh 3D thật bằng Blender 5.3+ EEVEE và nhân vật 2.5D chuẩn char2d.js (KHÔNG dùng Three.js, KHÔNG dùng Canvas 2D dựng cảnh). Tối ưu tốc độ render 3-5x và tiết kiệm 70-80% token nhờ blender_kit.py, render_sprites.mjs, mux_video.py. Dùng khi người dùng gọi 'dựng phim 3D Blender', 'dựng 3D thật' hoặc 'Blender'."
---

# [LOẠI 3 · 3D BLENDER] Dựng Phim 3D Blender + Nhân Vật 2.5D (`dung-phim-blender-3d`)

> **BẢNG CHỌN ĐÚNG 1 TRONG 3 THỂ LOẠI DỰNG PHIM PANTHEONIF (KHÔNG TRỘN LẪN):**
> - **Loại 1 — [dung-phim-pantheon](../dung-phim-pantheon/SKILL.md):** **2D Canvas thuần** (`char2d.js` + `cam2d.js` + `env/*.js`). *Từ khóa gọi: "dựng phim 2D", "2D Canvas".*
> - **Loại 2 — [dung-phim-25d-threejs](../dung-phim-25d-threejs/SKILL.md):** **2.5D Vẽ Tay Bán Tả Thực + Khối Nổi 3D (Three.js Bas-Relief)** (`relief25d.js` + `diorama25d.js` + `actor25d.js`). *Từ khóa gọi: "dựng phim 2.5D Three.js", "vẽ tay + khối nổi 3D", "2.5D siêu chi tiết", "Three.js".*
> - **Loại 3 — `dung-phim-blender-3d` (file này):** **Bối cảnh 3D Blender EEVEE** (`blender_kit.py` + `render_sprites.mjs` + `mux_video.py`). *Từ khóa gọi: "dựng phim 3D Blender", "3D thật", "Blender".*

## 1. Quy tắc tiết kiệm token (BẮT BUỘC)
- **Chỉ đọc tối đa 2 file hướng dẫn:** file `SKILL.md` này và [QUY-CHUAN-NHANH.md](references/QUY-CHUAN-NHANH.md).
- **Không viết lại boiler-plate:** Mọi dự án mới đều gọi trực tiếp 3 script dùng chung trong `.claude/skills/dung-phim-blender-3d/scripts/`:
  1. `blender_kit.py` — dựng vật liệu, nội thất chuẩn chiều cao ghế `0,41 m`, ánh sáng, thẻ nhân vật 2 lớp chống hạt viền, cấu hình EEVEE siêu tốc.
  2. `render_sprites.mjs` — render sprite 2.5D đa luồng (`--workers 4` nhanh gấp 3–4×, hỗ trợ `--frames` kiểm duyệt 3 giây).
  3. `mux_video.py` — tự sinh phụ đề màu PIL theo nhân vật + ghép FFmpeg thành `.mp4` (không cần `libass`).
- Mỗi dự án video mới chỉ cần tạo **4 file gọn**: `audio.py`, `plan.mjs`, `chars_scene.mjs`, `scene.py` (~100–180 dòng gọi `blender_kit`).
- **Không** đọc tràn lan `bo-cong-cu/nhan-vat-2d/parts/*.js` hay `env/*.js`; cần tra tên preset thì chỉ đọc `.claude/skills/dung-phim-pantheon/references/API-NHANH.md`.
- **Tuyệt đối không dùng Three.js**, không dùng PNG tĩnh làm VFX, không đổi thiết kế khóa của `BO` (`#2a2933`, tóc xanh anime) và `CLEO` (`CLEO_BEANIE`).

## 2. Quy trình dựng 5 bước (Cổng 2 pha chống lãng phí render)

### Bước 1 — Âm thanh chuẩn Mỹ trước (`audio.py`)
- Dùng `/Users/user/lemo-opuscar/.venv/bin/python` (`edge_tts`, `soundfile`, `numpy`) sinh `build/mix.wav` (`-14 LUFS`, `-1.5 dBTP`, 48 kHz stereo) và `build/audio_timeline.json`.
- Mọi thoại/VO viết tiếng Anh Mỹ; thoại không chồng chéo, 0 giây im lặng chết.

### Bước 2 — Kế hoạch quỹ đạo 3D, diễn xuất & Kiểm tra va chạm (`plan.mjs`)
- Xuất `build/scene_plan.json` (tọa độ 3D Z-up mét cho camera + nhân vật, `doorOpen`, `action`, `expr`, `talking`, `mouthOpen`) và `build/captions.srt`.
- **Tốc độ chuẩn hoạt hình 24 fps** (giảm 20% tổng số frame so với 30 fps mà chuyển động điện ảnh mượt hơn).
- **Luật biểu cảm:** KHÔNG ghi đè `expr = 'talk'` khi đang nói! Giữ nguyên `expr` cảm xúc thật (`smile`, `shy`, `angry`, `shock`, `smirk`, `grit`, `worried`, `laugh`) + truyền `talking: true, mouthOpen` song song.
- **Bắt buộc — Collision Audit (`0 ISSUES`):** Ngay sau khi sinh `scene_plan.json`, kiểm tra khoảng cách đường đi của mọi nhân vật di chuyển với toàn bộ vật thể 3D (bàn, ghế, chậu cây, khung tường/cửa, quần chúng; bán kính an toàn `CHAR_R >= 0.24 m`). Thêm waypoint vòng trước ghế/bàn và đi thẳng qua chính giữa cửa đang mở; **chỉ sang Bước 3 khi đạt `COLLISION AUDIT: 0 ISSUES`**.

### Bước 3 — Định nghĩa nhân vật 2.5D & Kiểm tra tĩnh (`chars_scene.mjs`)
- Bắt buộc chạy:
  ```bash
  node channels/pantheonif/bo-cong-cu/nhan-vat-2d/check-scene.mjs <duong-dan>/chars_scene.mjs
  ```
  Phải đạt `0 ERROR, 0 WARN` trước khi render.
- **Luật hướng nhìn:** `look` truyền cho `person()` PHẢI là **số dương** (`0.68–0.78`), KHÔNG nhân `Math.sign(turn)` (vì `person.js` đã tự nhân `look * headTurn`).
- **Luật ngồi ghế:** Dùng `sitFit(spec, { x: 320, groundY: 590, seatH: 118, turn, back })` khớp chính xác mặt ghế 3D `0,41 m` (`plane_size = 2.22 m`).

### Bước 4 — Pha kiểm duyệt siêu nhanh (chỉ ~30 giây — BẮT BUỘC trước khi render full)
1. Render sprite chỉ cho 5–6 mốc frame kiểm duyệt (mất ~3 giây):
   ```bash
   node .claude/skills/dung-phim-blender-3d/scripts/render_sprites.mjs --project <dir> --frames 35,180,290,465,520
   ```
2. Render 5–6 ảnh tĩnh trong Blender (mất ~20–25 giây):
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender -b -P <dir>/scene.py -- stills 35,180,290,465,520
   ```
3. Tự mở xem bằng `read_file` và chấm **Gatekeeper 7/7**:
   - (1) Mặt & mũ/tóc quay cùng 1 hướng về đúng người đối diện?
   - (2) Biểu cảm lúc nói giữ đúng cảm xúc (giận/cười/ngại/hoảng), không bị mặt đơ?
   - (3) Mông & đùi ngồi khít mặt ghế `0,41 m`, lưng tựa sát tựa ghế, chân ghế bar đặt lên vòng gác chân `0,22 m`, không tựa lưng nào che mặt, và đường đi nhân vật đạt `COLLISION AUDIT: 0 ISSUES` (0 đi xuyên bàn/ghế/cây/tường)?
   - (4) Đầu/mũ nhân vật có đủ khoảng thở trên khung hình 16:9, không bị cắt mép?
   - (5) Tường gạch/sàn gỗ chạy đúng chiều (không kéo sọc), không có khối hộp thô thiếu chi tiết?
   - (6) Viền nhân vật 2.5D sắc nét, không hạt lốm đốm (nhờ dual card `BLENDED` + `DITHERED` shadow)?
   - (7) Ánh sáng, bóng đổ 3D, DOF hài hòa, nhân vật tách rõ khỏi nền?
- **Nếu lỗi bất kỳ mục nào:** Sửa ngay và render lại đúng ảnh tĩnh đó (~10 giây) đến khi đạt 7/7.

### Bước 5 — Render Full (Siêu nét 2× HiDPI `1280×1280` + Nhanh gấp 5×) & Ghép MP4
1. Render sprite đa luồng **2× HiDPI (`1280×1280`, `--scale 2`) WebP chất lượng cao (`q=98`, `--step 1` mượt 1:1, 6 workers)** — nhân vật sắc nét như vector ngay cả ở cú máy cận sát mặt:
   ```bash
   caffeinate -i node .claude/skills/dung-phim-blender-3d/scripts/render_sprites.mjs --project <dir> --workers 6 --step 1 --scale 2 --format webp
   ```
2. Render animation trong Blender với preset chuẩn **`fast`** (`1920×1080` gốc, **`4 samples` TAA**, `Cubic` texture filtering, `Gamma 1.18` + `Emission 0.42` cho màu đen sâu & tươi sắc, **DOF `f/8.0`** giữ nét cả tiền cảnh & trung cảnh, bóng đổ 3D thật, tắt bóng đèn phụ):
   ```bash
   caffeinate -i /Applications/Blender.app/Contents/MacOS/Blender -b -P <dir>/scene.py -- anim --quality fast
   ```
   *(Tuyệt đối KHÔNG dùng `1 sample` hay hạ xuống `810p` cho bản Final vì sẽ bị răng cưa nhấp nháy cạnh và giảm độ nét.)*
3. Ghép phụ đề màu + âm thanh thành `.mp4`:
   ```bash
   /Users/user/lemo-opuscar/.venv/bin/python .claude/skills/dung-phim-blender-3d/scripts/mux_video.py --project <dir> --out <dir>/<ten-video>.mp4 --copy-downloads
   ```
4. Cập nhật `channels/pantheonif/videos/log.md` và `INDEX.md`.

## 3. Bảng tốc độ & chất lượng render (Đã kiểm chứng thực tế trên Blender 5.3)
| Chế độ | Độ phân giải | FPS | Cấu hình EEVEE | Tốc độ thực đo | Chất lượng |
|---|---|---|---|---|---|
| `stills` | 1920×1080 gốc | — | `4 samples` TAA, DOF, bóng thật | ~1,1s/ảnh | Sắc nét (soi Gatekeeper 7/7) |
| `fast` (**Mặc định Final**) | 1920×1080 gốc | 24 | **`4 samples` TAA**, DOF, bóng thật, tắt bóng đèn phụ, `shadow_scale=0.5` | **`~1,0–1,18s/frame`** (~10–12p / 25s, **nhanh gấp 5×**) | **Đẹp 98% bản gốc, không răng cưa** |
| `high` | 1920×1080 gốc | 30 | `8 samples`, full shadow mọi đèn + DOF | `5,50s/frame` (~65–90p / 25s) | Tối đa (chỉ dùng khi cần cực kỳ chi tiết) |
| `draft` | 1280×720 | 24 | `2 samples` | `~0,6s/frame` | Chỉ dùng duyệt bố cục nội bộ, KHÔNG xuất Final |

- **Nguyên tắc vàng:** Chỉ cắt giảm những thứ **không làm giảm độ nét** (tắt `use_shadow` ở đèn fill phụ, giữ bóng ở `KeySun`; `use_raytracing = False`; `shadow_resolution_scale = 0.5`; `24 fps` điện ảnh; `WebP q=96` 6 workers). Luôn giữ **`1920×1080` gốc + tối thiểu `4 samples` TAA + DOF + bóng đổ thật + `--step 1`**.
