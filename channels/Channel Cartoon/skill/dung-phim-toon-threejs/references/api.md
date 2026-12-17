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
- **Góc u7 (11/12):** `push(f, pct)`, `drift(f, [dx,dy,dz])`, `thirds(f, lr, amt)`, `trackSide(S, p, size, {lr, lead, height, dist})`, `insert(S, vật|[x,y,z], {from, dist, up})`, `eyes(S, p, {dist, side})`, `topDown(S, điểm, {h, rot})`, `groundLow(S, p, {dist, side, y, aimY})`, `followThrow(S, p, vật, {back, up})`. Mọi hàm trả `{pos, look}` dùng làm `a`/`b` của shot. Bảng dùng ở `ngon-ngu-dung.md`.

## Nét phấn: engine/chalk.js (xem `references/net-phan.md`)
- `chalkShape(S, strokes, { mode: 'draw'|'appear', width: 0.035, dust: 60 })` → `.set(u, op, t)`. strokes = mảng nét `[[x,y,z],...]` toạ độ thế giới, theo thứ tự vẽ.
- `fromTrail([x,y,z] chân, pts)` → nét liền bắt đầu từ chân nhân vật.
- `chalkMorph([hình...], [mốc...])` → `.set(t, op)`; t ngoài mọi mốc (vd. −1) = ẩn hết.
- `chalkDecal(S, { w, h, draw(ctx, W, H, u), res })` → `.mesh` (mặc định nằm trên đất), `.set(u, op)`. Vẽ bằng `chalkText(ctx, chữ, x, y, cỡ, {rot})`, `chalkStroke(ctx, [[x,y],...], {w, u})`.
- `chalkOverlay` (SVG phủ màn hình): chỉ dùng cho chế độ X-quang.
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

## Bổ sung 09/12/2026: quần chúng
- `S.person({ extra: true })`: quần chúng (học sinh đi ngang, người qua đường). Mặt bị người khác che chỉ là cảnh báo (nhân vật chính bị che vẫn là lỗi). Va chạm/xuyên vật vẫn kiểm như thường.
- Phông Codex (`backdrop`) có lớp ID riêng (2): kiểm duyệt tính là bối cảnh vẽ chi tiết; shot nhìn trời/toàn cảnh xa có phông > 30% khung không bị báo "bối cảnh trống/quá đơn giản".
- `backdrop(S, url, { fadeTop: 0.15, rot: Math.PI / 2 })`: `fadeTop` hoà mép trên ảnh vào màu trời và tự đặt `scene.background` (hết vạch mép phông khi máy ngửa lên). Với `copies: 2`, chỗ nối gương nằm ở u = 0 và 0,5; `rot: π/2` đưa 2 chỗ nối sang ±x, tâm ảnh ra −z (hướng máy hay nhìn). Đặt mặt đất tròn bán kính ≈ radius − 0,5 ở cao độ `eyeY` để đất nối liền chân phông (không lộ dải trống)

## Bổ sung 09/12/2026: engine/walk.js + engine/fx.js (dùng chung, đừng viết lại)
```js
import { walkStep, backpack } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/walk.js';
import { meteor, beam, shield, particles, overlay, hudStyle, subsFrom, glowTex } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/fx.js';
```
- `walkStep(S, p, t, { x0, z0, ang, speed = 0.95, t0, t1, L, D = 1.1, arms = true, face = true })` → `{ dist, walkW, ph, headBob }`.
  - Đi liên tục khi không có `t1`; dừng mượt ở `t1` sau quãng `L`.
  - `face: false` khi cảnh tự xoay người sau lúc dừng.
  - Đặt đầu xong thì cộng `headBob[0]` vào `head.rotation.x` và `headBob[1]` vào `.z`.
- `backpack(S, p, màu, màu quai)`: cặp sách gắn lưng.
- `meteor(S, { r, sparks })` rồi `.set(pos, dir, len, màu, a, size, t)`: đầu sáng đi trước theo `dir`.
- `beam(S)` rồi `.set(from, to, a, t, tâm, tHit)`.
- `shield(S)` rồi `.set(pos, normal, a, t)`.
- `particles(S, n, { color, size })` rồi `.set(i => [x, y, z, sáng])`.
- `overlay(html, css)`: lớp DOM được chụp cùng khung (ETA, thẻ hợp đồng, tiêu đề).
- `subsFrom([[t0, dur, câu], ...])`: phụ đề 2–3 chữ/nhịp từ câu VO.

## Bổ sung 09/12/2026 chiều: bối cảnh dùng chung + ngồi ghế
- `sitPose(S, p, seatY, { lean, knee, spread, u, bob })` (engine/walk.js): gọi MỖI KHUNG sau mọi lệnh đặt `body.position.y`. Mông đặt đúng mặt ghế, chân IK chạm sàn. Ghế cho nhân vật v8 thấp (mặt ghế 0,36 m, bàn 0,8 m) vì chân ngắn.
- Tay đặt lên bàn khi ngồi: y khung thân = `deskY / scale − body.position.y + 0,06`, z ≥ 0,42 (mép bàn cách tâm ghế 0,33).
- `lopHoc(S, { view, board })` (sets/lop-hoc.js): lớp 10 × 9 m, bảng đen, giếng trời kính (`R.skylight.crack(u)`), `R.seats[hàng][cột]` 3 × 4.
- `baiPheLieu(S, { backdrop })` (sets/bai-phe-lieu.js): bãi phế liệu, vùng diễn trống bán kính 4 m, `R.crashPile`.
- `phoNha(S, { backdrop, sunset })` (sets/pho-nha.js): phố ngoại ô Mỹ, nhà Kai có hiên + gara mái bằng đứng được; gán `film.groundAt = (x, z) => R.groundAt(x, z)`.
- Sau khi `walkStep` kết thúc mà còn đổi `body.position.y` (nhún, gồng): đặt `legs[i].ctl.foot = null`, nếu không chân lún đất.
- Hạt cộng sáng (`particles`) chìm mất trên nền trời sáng (hoàng hôn, ban ngày) → pháo hoa/tia lửa dùng `InstancedMesh` khối màu đặc `MeshBasicMaterial` (xem s07-pho-nha.js).
- `S.mesh()` trả về Group: đổi vật liệu qua `obj.userData.body.material`.

## Bổ sung 09/12/2026 tối: va chạm bùng nổ, bánh xe lăn, render nhanh
- `impactBurst(S, { scale, sparks, debris, smoke, floor, life })` (fx.js): lõi lóe + 2 vòng sóng xung kích + tia lửa vệt khối đặc + mảnh vỡ + khói + đèn chớp. Mỗi khung gọi `b.set(pos, normal, t, t0, power)`. Va chạm nhiều lần liên tiếp thì dùng 4 bộ luân phiên (xem s07 `booms`). Mọi va chạm vào khiên phải dùng hàm này, không chỉ lóe sáng nhẹ (người dùng đòi "bung bùng nổ hơn").
- Bánh xe (props.js): trục quay theo z cục bộ (thân xe dài theo x). Xe chạy thì gọi `rollWheels(xe, quãngĐườngĐãĐi)` mỗi khung, nếu không bánh đứng im trong khi xe trượt.
- Tốc độ render: nút cổ chai là GPU (siêu lấy mẫu + shader viền ~88 ms/khung ở SS 2); khâu chụp CDP chỉ ~8 ms phụ trội (đo lại 09/12, 1 luồng). `SS=2 node render.mjs … video` nhanh ~1,6× so với ss 3 (SSIM 0,98, viền giữ nguyên) → mặc định dùng SS=2 cho bản cuối, `SS=1` cho bản nháp xem nhanh (~2,4×). Tăng JOBS > 2 không nhanh hơn. JPEG (mặc định mới `CAP=jpeg`) chỉ nhanh hơn PNG ~10%.

## Bản đồ bối cảnh (luật 17, 09/12/2026)
- `import { banDo } from '…/engine/layout.js'`; trong `setup()` sau khi dựng bối cảnh: `const M = banDo(S, { ignore: ['tên vật bỏ qua'] })`. Vật động (xe chạy, đồ bay) gắn `userData.dynamic = true` để không vào bản đồ.
- `M.trong(x, z, r=0.35)` · `M.vuong(x, z, r)` (tên vật vướng) · `M.choTrong(x, z, r)` → [x, z] · `M.matTren(x, z)` → y mặt trên · `M.dayRa(Vector3, pad)` → điểm đã đẩy ra khỏi vật · `M.vatGan(x, z, R)` · `M.bang()`.
- `node render.mjs <phim.js> bando [giây]` → `<phim>.bando.md|png|json`. Bản đồ dùng chung: `engine/sets/ban-do/`.
- Ví dụ đã kiểm (lop-hoc): (1; −1,5) vướng "bàn học" → `choTrong` = (1; −2,2); `matTren` = 0,75; đích tay (1; 0,7; −1,5) → `dayRa` = (1; 0,79; −1,5).

## Render nhanh: sửa đoạn (A) + nháp (D) — 09/12/2026
- `NHAP=1 node render.mjs phim.js video x-nhap.mp4` : 960×540, 15 fps, SS 1, x264 veryfast → ~4,7× nhanh hơn (s04: 30 s so với 142 s).
- `node render.mjs phim.js sua video.mp4 t0 t1` : render lại [keyframe ≤ t0, keyframe ≥ t1), tách bản gốc bằng segment muxer tại 2 keyframe, nối đầu cũ + đoạn mới + đuôi cũ (-c copy), kiểm số khung = bản gốc rồi mới thay (bản cũ → `.truoc-sua.mp4`). Phải cùng SS/NHAP với bản gốc (đọc `<video>.render.json`).
- Video render từ 09/12 có keyframe mỗi 1 s (`-g fps`) → đoạn sửa chỉ rộng hơn chỗ sửa tối đa ~1 s mỗi bên. Bản cũ hơn chỉ có keyframe ở chỗ cắt cảnh.
- Không dùng concat `inpoint/outpoint` để cắt video đã nén (lệch 2 khung do B-frame); `-skip_frame nokey` liệt kê cả I-frame không phải IDR → dùng cờ `K` của packet.

## Shader viền tối ưu (09/12/2026 tối)
- Đo 1 luồng s07 (SS 2): vẽ cảnh + chụp ~36 ms, lượt ID ~1 ms, **shader viền ~55 ms** (cũ: mỗi điểm ảnh ~73 lần đọc chỉ để biết vùng phẳng).
- outline.js: `rtEdge` (ID khác ở 4 lân cận, hoặc đạo hàm bậc 2 của 1/độ sâu > 0,0006 — mặt phẳng nghiêng = 0) → `rtTile` (max ô 4×4) → `rtTileD` (nới ceil(R/4) ô, R = bán kính nét lớn nhất) → shader viền thoát sớm ở ô không gần mép.
- Kết quả: 94→61 (s07), 94→65 (s05), 106→67 ms/khung (s04); cả cảnh s04 142→94 s. So với cách cũ: lệch >40/255 ở ~4–12 điểm ảnh/khung (cũ-với-cũ do nén: ~1,4).
- Biến đo: `PM=old` (cách cũ), `PM=tiles` (tô đỏ ô chạy shader đầy đủ), `PM=noink`, `PM=colonly`. Vòm/khối cong lớn che màn hình làm nhiều ô đỏ → cảnh đó lợi ít hơn.

## impactBurst v2 + lớp hiệu ứng không viền (09/12/2026 tối)
- `impactBurst(S, { scale, sparks, debris, smoke, floor, sparkCol, debrisCol, smokeCol, life, fire=14, puffs, dust, embers=24, star=true, dustCol })` → `{ group, set(pos, normal, t, t0, power) }`. `floor: null` = trên không (không bụi, mảnh không nảy). Ví dụ bãi phế liệu: `{ scale:1.5, sparks:90, debris:30, smoke:10, debrisCol:0x6a4a34, smokeCol:0x5e5048, dustCol:0xc9a77c }`.
- `markFx(obj)` (fx.js): đánh dấu vật hiệu ứng tự tạo. outline.js: vật `userData.fx` (hoặc cha có) bị ẩn khỏi lượt cảnh + ID, sau lượt viền thì chép rtOut → rtColor (giữ độ sâu) và vẽ riêng hiệu ứng, thu nhỏ từ rtColor. Không dùng chung depthTexture giữa rtColor và rtOut (shader viền đọc tDepth → vòng phản hồi, cảnh ra đen).

## Biểu cảm thêm (09/12 tối, cho s08–s16)
- `setFace({ grit: 0..1 })` nghiến răng (gồng/đau) · `tears: 0..1` (≥0,35 chảy thành dòng) · `sweat: 0..1` (+ `sweatY` cho giọt trượt) · miệng mếu = `smile` âm (vd −0,6).
- `phoNha(S, { mode })`: 'sunset' | 'day' | 'morning' | 'night' | 'blackout' | 'orange'; trả `R.bd` (mesh phông) để đổi `R.bd.material.color` theo thời gian.

## Nâng cấp cầm điện thoại, thiên thạch thực tế & bối cảnh bếp (09/12/2026)
- `POSES.phone` (`engine/limbs.js`): tư thế 4 ngón quặp ôm lưng điện thoại, ngón cái áp cạnh viền.
- `phone(S, { caseCol, screen, rec })` + `holdPhone(S, person, ph, { arm, up, show })` (`engine/props.js`): điện thoại bo góc viền kim loại + cụm 3 ống kính + giao diện màn hình; gắn chặt theo ma trận world của `hand.root` (lòng bàn tay) sau IK (`S.post`), đúng chiều cho cả tay phải (`arm=0`) và tay trái (`arm=1`).
- `asteroid(S, { r, seed, hot })` (`engine/props.js`) → `{ g, rock, shock, setHot(dir, intensity, t) }`: thiên thạch lưới cầu liên tục `96×64` chạm khắc 30 hố va chạm lõm có gờ sáng + vân đá bazan-regolith `1024×512` + `bumpMap` + khe dung nham mảnh + quầng nhiệt đẩy lùi sau đuôi (không che mờ mặt đá).
- `bepNha(S)` (`engine/sets/bep-nha.js`): bếp nhà Kai mất điện có nến nhấp nháy (`R.flicker(t)`), cửa sổ đêm và đĩa bánh mì (`R.toast`).
- `holdProp(S, person, obj, { arm, up, show, upright, pose, lift, rotY })` (`engine/props.js`): đặt đồ cầm tay (ly nước, cốc cà phê, cốc ca cao, xô bắp rang, chìa khoá) đúng tâm lòng bàn tay + 4 ngón quặp ôm thân cốc (`upright=true` giữ thẳng đứng, không lệch cổ tay).
