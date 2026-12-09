# API engine Toon Three.js (tỷ lệ v8)

## S = createStudio(film.studio)
`S.THREE, S.scene, S.camera (PerspectiveCamera fov 52, 540×960 @2x), S.renderer, S.sun, S.hemi`
`S.toon(color, extra)` vật liệu toon 4 bậc · `S.mesh(geo, mat)` mesh đổ bóng · `S.canvasTex(w, h, draw, repeat)` · `S.rnd()` ngẫu nhiên cố định
`S.ss(a, b, t)` smoothstep 0→1 trong [a,b] · `S.lerp(a, b, u)` · `S.blink(t, [giây...])` độ mở mắt (chớp 0,14 s) · `S.V3(x,y,z)`
`S.mixPose(a, b, u)` · `S.POSES` · `S.PROP` (tỷ lệ v8, chỉ đọc) · `S.people` (mọi người đã tạo)
film.studio: `{ fov, fog: [màu, gần, xa] | null, rChar, rEnv }`

## person(o)
```js
const p = S.person({ shirt, pants, hair, skirt: false, scale: 1, style: 'short'|'long'|'spiky'|'pigtail', face: false, shoe });
S.scene.add(p.root);
```
Trả về `{ root, body, head, torso, arms[2], legs[2], face, setFace(p) }`.
- Đặt chỗ/hướng: `p.root.position / rotation.y` (nhìn về +z khi rotation.y = 0).
- Nhún/nghiêng thân: `p.body.position.y` (âm = gập gối, chân IK vẫn bám đất), `p.torso.rotation.y`, `p.torso.scale.y` (thở).
- Đầu: `p.head.rotation.set(gật x, quay y, nghiêng z)`.
- `face: true` mới có mặt 2D (người quay lưng / quần chúng xa có thể bỏ để nhẹ).
- Cao toàn thân ≈ 2,4 × scale (đế giày → đỉnh đầu). Đứng cạnh nhau: tâm cách ≥ 1,1 để tay buông không chạm nhau.

## Tay: `p.arms[0]` = tay PHẢI (s = -1, bên trái màn hình khi nhìn chính diện), `p.arms[1]` = tay TRÁI
Toạ độ trong khung thân (`p.body`): x sang trái nhân vật, y lên (vai ≈ 1,57, đỉnh đầu ≈ 2,3), z ra trước.
**FK** (`ctl.target = null`):
| ctl | nghĩa | khoảng hay dùng |
|---|---|---|
| raise | dạng vai (giơ sang ngang/lên) | 0,1 buông · 1,57 ngang · 2,4 giơ cao |
| flex | gập vai ra trước (âm = ra sau) | −0,5…2,1 |
| plane | xoay cánh tay quanh trục dọc (đưa khuỷu ra trước/sau) | 0…1,9 |
| bend | gập khuỷu (bản lề, tối đa 2,6) | 0,12 duỗi · 0,3 tự nhiên · 2,2 co hết |
| twist | sấp/ngửa cẳng tay | −1,2…1,4 |
| wristX / wristZ | gập / nghiêng cổ tay | ±0,5 |
| pose | tư thế bàn tay: tên hoặc `mixPose(a, b, u)` | |
**IK**: `ctl.target = V3(...)` (vị trí cổ tay, khung thân) + `ctl.hint = V3(...)` (hướng khuỷu chĩa ra). Đặt lại `target = null` khi trả về FK.
- Vẫy tay: target `(s·0,5, 1,82, 0,16)`, hint `(s, −0,7, −0,2)`, lắc `wristZ`, pose `open` (xem templates/phim-mau.js).
- Chống nạnh: target `(±0,3, 1,06, 0,02)`, hint `(±1, 0,15, −0,6)`, twist −1,2, wristX 0,5, `fist` 60%.
- Áp tay lên má: target `(s·0,28, 1,66, 0,22)`, hint `(s·0,6, −1, 0,15)`, `cup`, twist 0,9, wristX −0,5.
- Vỗ/chắp tay: xem `films/u8-tay.js` (CONTACT 0,046, `flat`, `palm/finger/orientW`).
**Hướng bàn tay trực tiếp**: `ctl.palm` (hướng lòng bàn tay) + `ctl.finger` (hướng ngón) trong khung thân, trộn bằng `ctl.orientW` 0–1. Nhớ đặt `palm = finger = null` khi xong.
**Va chạm**: khuỷu và cổ tay tự bị đẩy ra khỏi thân (ellipse) và đầu (cầu). Bàn tay KHÔNG tự tránh nhau → luôn chạy `check`.

## Tư thế bàn tay (POSES)
`relax` buông tự nhiên · `open` xoè · `fist` nắm · `point` chỉ (ngón trỏ) · `flat` duỗi phẳng (vỗ/chắp tay) · `cup` khum (áp má)
Chuyển mượt: `pose: mixPose('relax', 'fist', u)`.

## Chân: `p.legs[i].ctl`
- `foot`: vị trí cổ chân trong khung thân (null = đứng thẳng). Mặt đất trong khung thân = `-p.body.position.y` (+ nhảy: trừ thêm root.y). Cổ chân cao `l.ankleH` trên đất. Hông `l.H`.
- `ankle`: + = nhón gót (xoay quanh mũi giày) · `yaw`: xoay bàn chân.
- Đi bộ không trượt: copy `legPose()` trong `films/u8-tay.js` (D = 0,84 m/chu kỳ, 60% tì đất, gót–mũi), root tiến đúng `dist`.

## Mặt 2D: `p.setFace({...})` mỗi khung
`open` 0–1 (dùng `blink`) · `look: [x, y]` −1…1 · `smile` 0–1 · `happy: 1` mắt cười ^^ · `wide: 1` mắt tròn ngạc nhiên
`mouthOpen` 0–1 (nói/cười: `0,5 + 0,25·sin(t·15)`) · `mouthO` 0–1 miệng chữ O · `brow` nâng mày · `browTilt` mày nghiêng (tự tin/ranh mãnh)

## Bối cảnh (engine/world.js)
`sky(S, {top, mid, bottom, clouds})` · `ground(S, {sand, grass, grassZ})` · `village(S)` · `house(S, x, z, w, d, h, rot, roofColor)` · `tree(S, x, z, s)`
`rock(S, {x, z, sx, sy, sz, steps})` → `{group, top}` · `gate(S, {text, x, z, lanterns})` · `glowOrb(S)` → `.update(t, pos, size, sparkW)`, `.visible`
Vật mới tự làm: dùng `S.mesh(geo, S.toon(màu))`; nếu là bộ phận nhân vật (mũ, ba lô...) gắn `obj.traverse(m => m.isMesh && (m.userData.part = 'shirt'))` và thêm vào `p.body`.

## Máy quay (thủ công)
`camera.position.set(...)`, `camera.lookAt(...)`, `camera.rotateZ(nghiêng)` trong `frame()`.
- Toàn thân 1–2 người: z ≈ 4,7–5,2, y 1,2–1,3, nhìn y ≈ 1,0–1,1.
- Trung cảnh (ngực trở lên): z ≈ 3,0–3,9, nhìn y ≈ 1,3–1,5.
- Ngửa lên hoành tráng: thấp (y 2,2), nhìn lên cao, nghiêng −0,07 (shot cổng).
Đẩy máy chậm bằng `ss(0, duration, t)`; tránh để tay vẫy/giơ cao ra khỏi khung (check báo `bị cắt ở mép khung`).

## Máy quay theo shot: engine/camera.js
```js
import { frameOf, ots, twoShot, at, cameraTrack } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/camera.js';
cameraTrack(S, t, [                                   // mỗi phần tử = 1 shot; `at` = thời điểm CẮT; máy chạy a → b (smooth)
  { at: 0,   a: twoShot(S, A, B, 'full', { side: 0.15 }), b: twoShot(S, A, B, 'full', { dist: 0.9 }) },
  { at: 1.6, a: ots(S, B, A, 'medium', { lr: -1 }), b: ots(S, B, A, 'mcu', { lr: -1 }), shake: 0.3 },
  { at: 3.0, a: ots(S, A, B, 'mcu'), b: ots(S, A, B, 'close') },                   // shot đối (cùng phía trục 180°)
  { at: 4.1, a: frameOf(S, A, 'close', { height: 'low' }), b: ..., orbit: 0.3, roll: -0.05, fov: 45, ease: 'out' },
]);
```
- **Cỡ cảnh:** `extreme`, `wide`, `full`, `medium`, `mcu`, `close`.
- **Độ cao máy:** `low` (hất lên), `eye`, `high`, `top`.
- **Tham số khác:**
  - `side`: xoay máy quanh nhân vật (rad).
  - `dist`: nhân thêm khoảng cách.
  - `aimY`: điểm nhìn theo tỉ lệ chiều cao người.
- **Tùy chọn shot:**
  - `shake`: rung tay, 0–1.
  - `orbit`: xoay quanh điểm nhìn trong cả shot (rad).
  - `roll`: nghiêng khung.
  - `fov`.
  - `ease`: `smooth`, `linear`, `in`, `out`.
- **Toạ độ tay:** `at([x, y, z], [lx, ly, lz])`.
- **Luật:** mỗi lần cắt đổi cỡ cảnh hoặc góc (lệch ≥ 30°). Đối thoại thì hai người **quay vào nhau** rồi mới dùng `ots`.

## Đạo cụ và chi tiết bối cảnh: engine/world.js
`crate`, `barrel`, `bush`, `flowers`, `lampPost`, `bench`, `stall` có dạng `(S, x, z, rot, scale)`; riêng `fence(S, x, z, rot, len, scale)`.
- `scatter(S, { area: [x0, x1, z0, z1], n, kinds, avoid: [[x, z, r], ...], gap })`: rải đạo cụ ngẫu nhiên (cố định), **tránh vùng nhân vật đứng/đi**.
- `groundDetail(S, { area, n, avoid })`: thêm cỏ, đá lát, vũng nước phẳng. Không cản đường, nhưng làm mặt đất bớt trơn.
- **Chiều sâu cần đủ 3 lớp:**
  - tiền cảnh: đồ sát máy, ở 2 mép khung;
  - trung cảnh: đồ sau lưng nhân vật 1–3 m;
  - hậu cảnh: nhà, cây.

## Khai báo cho kiểm duyệt
| Khai báo | Nghĩa |
|---|---|
| `film.groundAt(x, z, p)` | cao độ mặt đứng (bậc, đá) cho luật lún hoặc lơ lửng |
| `film.touch = ['0-1']` | cặp người được phép chạm tay |
| `film.backOk = [i]` | người được phép quay lưng vào máy (người đứng trước trong shot qua vai) |
| `film.single = true` | phim chỉ là 1 shot trong bản dựng lớn: luật đa dạng góc máy chỉ còn là cảnh báo |
| `S.person({ main: true })` | nhân vật chính dù nhỏ trong khung: vẫn xét che mặt và mép khung |
| `S.markImportant(obj, 'tên')` | vật quan trọng: cảnh báo khi người đứng che quá 30% |
| `S.noCollide(obj)` | vật không cản (dây, đèn treo, hiệu ứng) |
| `S.walkable(obj)` | mặt đứng được (đá, bậc): bàn chân được chạm, thân thì không |
| `obj.userData.label = 'tên'` | tên hiện trong báo cáo ("xuyên thùng gỗ") |

## Bổ sung 08/12/2026: nhân vật nổi bật + khung ngang
- `S.person({... style: 'anime2mai', hairGlow: 0.3 })`: tóc 2 mái anime (lọn thuôn `ribbonGeo`), `hairGlow` giữ tóc trắng không ngả hồng dưới nắng ấm
- `faceStyle: { sharp: true, iris, irisDark, irisLight, blush: false }`: mắt sắc có tròng màu; `setFace` thêm `squint`, `browIn`
- `cuff`, `sock`: màu cổ tay áo / tất · `zipper`: khoá kéo áo · `scarf`: khăn quàng + 2 đuôi bay; `p.wind` (0–1) đặt trong frame()
- `p.tick(t, wind)`: boot tự gọi mỗi khung (đuôi khăn)
- Khung ngang: `studio: { W: 960, H: 540, fov: 40 }` → render 1920×1080; `subTop: '80%'`
- Máy quay: khi nhân vật xoay người, KHÔNG dùng `frameOf` (máy xoay theo hướng mặt) → dùng `at([...],[...])` cố định
- Bộ dò cắt cảnh bỏ qua máy xoay/lia nhanh mà đều (orbit 360°)
- Viền theo mã phụ: đặt `mesh.userData.sub = 1..255` cho các khối CÙNG phần (vd. từng lọn tóc) → viền liền, mảnh ở mép giữa chúng; khối có `sub` không vẽ viền gãy độ sâu (hết nét răng cưa)
- `studio: { ss: 3 }` nét mịn hơn (render chậm ~2×); nét nhân vật tự mảnh dần theo khoảng cách (2,4 m trở ra)
- `S.person({ tail: true | { len, tie } })` (chỉ với `style: 'anime2mai'`): đuôi tóc buộc thấp ở gáy, tự đung đưa
- `S.person({ headK: 0.9 })`: đổi cỡ đầu riêng một nhân vật (va chạm tay–đầu tự theo); KHÔNG sửa PROP v8

## Bổ sung 09/12/2026: mắt cute, ảnh Codex, render nhanh
- `faceStyle: { cute: true, iris, irisDark, irisLight }`: mắt to tròn (tròng lớn chuyển sắc, 3 đốm sáng, mi vểnh). `sharp: true` giữ mắt sắc cũ
- `await backdrop(S, url, { radius: 55, arc: 2π, copies: 3, horizon: 0.4, eyeY: 1.6, rot, tint })`: phông nền vòng trụ từ ảnh Codex
- `await paintTex(S, url, [rx, ry])`: texture từ ảnh (sRGB, lặp)
- `setup` có thể `async`
- Render: `JOBS=n` số luồng (mặc định 2), `PROF=1` in thời gian vẽ/chụp mỗi khung
- `faceStyle: { cool: true, lid: 0.3 }`: mắt lạnh lùng nửa khép (mí trên phẳng che 1/3 tròng, mày thẳng sát mắt) — kiểu mắt chốt cho KAI 09/12/2026
