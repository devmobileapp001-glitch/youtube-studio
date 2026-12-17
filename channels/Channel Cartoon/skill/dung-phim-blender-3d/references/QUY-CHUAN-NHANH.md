# Quy Chuẩn Nhanh — Blender 3D + Nhân Vật 2.5D PantheonIF

File tham chiếu ngắn gọn chống lặp lỗi. AI chỉ cần đọc file này + `SKILL.md`.

## 1. Hệ tọa độ & Tỷ lệ quy đổi 2.5D ↔ 3D (BẮT BUỘC KHỚP)
- **Blender:** Z-up, đơn vị **mét**. Mặt sàn `Z = 0`, vỉa hè `Y < 0`, cửa `Y = 0`, trong phòng `Y > 0`.
- **Sprite Canvas (`chars_scene.mjs`):** `640 × 640 px`, `SPRITE_H = 160`, `GROUND_Y = 590`, `CENTER_X = 320`.
- **Thẻ nhân vật 3D (`blender_kit.py`):** `plane_size = 2.22 m` → **`1 m = 288.29 px`**, **`1 px = 0.00347 m`**.
- **Chiều cao ghế 3D chuẩn khớp `sitFit`:**
  - `seatH = 118 px` ↔ mặt trên đệm ghế 3D **`Z = 0.41 m`** (`Seat` tâm `z = 0.385`, dày `0.05`).
  - Ghế đặt lùi sau trục thân nhân vật **`0.11 m`** theo hướng lưng để tựa lưng ôm sát và toàn bộ đùi nằm gọn trên mặt ghế.
  - **Ghế bar cao:** Thêm vòng gác chân kim loại ở **`Z = 0.22 m`**, đặt nhân vật ở **`z = 0.22 m`**, mặt trên ghế bar ở **`Z = 0.63 m`** (`0.22 + 0.41`), đặt tâm ghế bar lùi sau nhân vật `+0.07 X, +0.19 Y` để mép tròn ghế không cắt xuyên mặt phẳng 2.5D.
  - **Bàn café tròn:** Bán kính tối đa **`0.38 m`**, tâm bàn cách trục nhân vật ít nhất `0.65 m` để mép bàn không cắt vào ngực/bụng nhân vật.

## 2. Công thức xoay hướng mặt & biểu cảm chuẩn (KHÔNG ĐƯỢC SAI)
- **Chiếu hướng mặt 3D sang `turn` 2D:**
  ```js
  export function projectCameraAngle(fx, fy, cx, cy, camX, camY) {
    const dx = camX - cx, dy = camY - cy;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len, ty = dy / len;
    const cosA = fx * tx + fy * ty;
    const sideSign = tx * fy - ty * fx; // +1: phải màn hình, -1: trái màn hình
    return { turn: Math.max(-1, Math.min(1, sideSign)), back: cosA < -0.15, cosA };
  }
  ```
- **LỖI CẤM #1 (`look` âm nhân âm thành dương):** Trong `core/person.js`, `faceYaw = P.look * headTurn + P.gaze`. Vì `headTurn` đã mang dấu trái/phải, **`P.look` BẮT BUỘC là số dương** (`0.68–0.78`), tuyệt đối không nhân `Math.sign(turn)`!
- **LỖI CẤM #2 (`expr = 'talk'` xóa mất cảm xúc):** Trong `parts/head.js`, `talking: true` tự mở miệng theo đúng cảm xúc `expr`. Luôn giữ nguyên `expr` (`smile`, `happy`, `shy`, `worried`, `angry`, `grit`, `smirk`, `shock`, `laugh`) và truyền kèm `talking: true, mouthOpen`.
- **LỖI CẤM #3 (Tựa lưng ghế che mặt):** Với bàn quần chúng, luôn đặt hướng ghế sao cho tựa lưng nằm ở phía **xa camera hơn** so với thân nhân vật.
- **LỖI CẤM #4 (Đi xuyên vật thể 3D):** Mọi nhân vật di chuyển phải có waypoint vòng tránh bàn, ghế, chậu cây, khung tường/cửa và quần chúng (bán kính an toàn `CHAR_R >= 0.24 m`). Bắt buộc chạy kiểm tra va chạm trên toàn bộ `scene_plan.json` đạt **`COLLISION AUDIT: 0 ISSUES`** trước khi render!

## 3. Kỹ thuật Blender 5.3+ EEVEE sạch lỗi & nhanh 4×
- Engine duy nhất: `scene.render.engine = 'BLENDER_EEVEE'` (không dùng `BLENDER_EEVEE_NEXT`).
- **Tường gạch không bị kéo sọc:** Mọi khối hộp dùng vật liệu `Brick Texture` phải gọi `apply_scale=True` và dùng node `(X + Y, Z, 0)` cho tường đứng (`vertical=True`).
- **Nhân vật 2.5D không bị hạt viền mà vẫn đổ bóng 3D thật:** Dùng thẻ 2 lớp (`create_character_card` trong `blender_kit.py`):
  - Lớp hiển thị: `surface_render_method = 'BLENDED'`, `visible_shadow = False` → viền nét căng, 0 hạt dither.
  - Lớp bóng (con): `surface_render_method = 'DITHERED'`, `visible_camera = False` → đổ bóng đúng hình dáng nhân vật lên sàn/tường.
- **Image Sequence Frame Offset:** Đặt `tex.image_user.frame_offset = -1` để frame `0` của Blender khớp `f_0000.png`.
- **Preset tốc độ EEVEE (`setup_fast_eevee`):**
  - Tắt `use_raytracing = False` (nhanh gấp ~3×, màu hoạt hình sạch và ít nhiễu hơn).
  - `fast`: `1920×1080`, `24 fps`, `taa_render_samples = 4`, `shadow_resolution_scale = 0.5`.
  - `draft`: `1280×720`, `24 fps`, `taa_render_samples = 2`, `shadow_resolution_scale = 0.35`.

## 4. Hợp đồng JSON giữa `plan.mjs`, `render_sprites.mjs`, `scene.py` và `mux_video.py`
- `build/audio_timeline.json`: `{ duration, speech: [{ speaker, text, start, end }] }`
- `build/scene_plan.json`: `{ fps, duration, totalFrames, speech, frames: [{ f, t, cam: { x,y,z,tx,ty,tz,lens,dofDist }, chars: { <id>: { x,y,z,fx,fy,speed,dist,action,expr,talking,mouthOpen } }, props?: {...} }] }`
- `build/sprites/<char_id>/f_0000.png` .. `f_NNNN.png`
- `build/frames/frame_0000.jpg` .. `frame_NNNN.jpg`
