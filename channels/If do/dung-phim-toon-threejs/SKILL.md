---
name: dung-phim-toon-threejs
description: Dựng phim hoạt hình 3D toon dọc 9:16 bằng Three.js theo phong cách u8 đã chốt 08/12/2026 (đầu cầu to + mặt 2D vẽ canvas, tỷ lệ v8, tay chân ống liền khớp bo tròn, bàn tay 5 ngón 3 đốt, chân IK bám đất, viền mực hậu kỳ màn hình không chồng chéo, phụ đề từng chữ IN HOA). Phim = 1 file JS (setup + frame); bắt buộc kiểm duyệt 3 vòng (xuyên vật/người, đứng che, bối cảnh trống, máy quay đứng im/đơn điệu) trước khi render. Dùng khi người dùng muốn "dựng phim bằng Three.js này", "như video u8 / shot cổng PROVE IT / shot vỗ tay", "phong cách toon 3D đầu cầu", hoặc gõ /dung-phim-toon-threejs <slug|ý tưởng>.
---

# Dựng phim Toon Three.js (phong cách u8, tỷ lệ v8)

Engine nằm trong `engine/`. Phim mẫu đã duyệt nằm trong `films/`:
- `u8-cong.js`: toàn cảnh đám đông và cổng.
- `u8-tay.js`: chuẩn tay chân, gồm đi, vẫy, chống nạnh, chỉ, nắm đấm, nhảy, áp má, vỗ tay.

**Phim = dữ liệu.** Mỗi shot là một file `export default { title, duration, subs, setup(S), frame(S, t, st) }`. Không sửa engine để làm một shot.

## Luật đã chốt (không tự ý đổi)

1. **Tỷ lệ v8 = `PROP` trong `engine/studio.js`.** Người dùng chốt sau 8 vòng sửa. Không đổi khi chưa được hỏi.
   - Thông số chính: đầu `HR 0.315`, gấu áo `hemY 0.95`, tay `arm [0.37, 0.345] × armR 1.15`, chân `leg [0.48, 0.445] × legR 1.05`, bàn tay ×1.12.
   - Muốn nhân vật to hay nhỏ thì dùng `scale` của `person()`, không sửa PROP.
2. **Viền mực chỉ bằng `outline.js` (hậu kỳ màn hình).**
   - Không dùng vỏ lộn ngược (inverted hull): mesh `BackSide` bị ẩn tự động.
   - Vai, khớp, đốt ngón nối liền nên không có vạch cắt ngang.
   - Trong cùng một người, nét luôn nằm ở phần có số thứ tự lớn hơn (thứ tự `PARTS`).
   - **Mesh mới của nhân vật phải gắn `userData.part`.** Nếu không, nó bị coi là bối cảnh: nét mảnh và có thể vạch lốm đốm.
3. **Vai liền:** tay là một ống bắt đầu bên trong thân (`rootIn`, `rootSwell`). Không gắn khối cầu vai riêng.
4. **Không xuyên vật thể:**
   - Bàn tay không xuyên thân, đầu hay bàn tay khác. Bàn chân không lún đất. Hai người không chồng lên nhau.
   - Vỗ tay hoặc chắp tay theo `u8-tay.js`:
     - Lòng bàn tay áp ngang `palm = (-s, 0, 0)`, tư thế `flat`.
     - Cổ tay dừng ở x = ±`CONTACT 0.046`.
5. **Nhân vật riêng của studio:**
   - Cậu bé tóc đen gai, áo vàng.
   - Bé gái tóc cam buộc hai bên, áo tím, váy xanh.
   - Không chép thiết kế nhân vật của kênh khác, kể cả kênh u8.
6. **Chữ trên hình** (phụ đề, biển hiệu) viết bằng tiếng Anh Mỹ, IN HOA, 1–2 chữ mỗi nhịp. Chèn từ khóa chính vào 30 giây đầu (luật SEO, CLAUDE.md mục 9).
7. **Đầu ra:** 1080×1920, 30 fps, H.264 crf 13. Không ghi đè bản cũ: đặt tên `-v1`, `-v2`, …

## Quy trình

1. **Kịch bản → shot list.**
   - Mỗi shot cần: thời lượng, cỡ cảnh, góc máy, di máy, động tác từng nhịp (giây), nét mặt, phụ đề.
   - Lưu `shots.csv` trong thư mục video. Theo `references/ngon-ngu-dung.md`:
     - nhịp trung bình ≤ 2,5 s/shot;
     - mỗi lần cắt đổi cỡ cảnh hoặc góc máy;
     - khoảng 20% cận chi tiết;
     - đối thoại dùng shot đối shot qua vai.
2. **Tạo file phim.**
   - Chép `templates/phim-mau.js` vào thư mục video. File phải nằm trong `/Users/user`.
   - Dùng 3 module:
     - `engine/world.js`: bối cảnh, đạo cụ, `scatter`, `groundDetail`;
     - `engine/camera.js`: `frameOf`, `ots`, `twoShot`, `cameraTrack`;
     - động tác tay chân lấy từ `films/u8-tay.js`.
2b. **Bối cảnh chi tiết với ảnh Codex** (nên làm cho mọi phim; hỏi người dùng trước khi tạo hàng loạt vì tốn hạn mức ChatGPT):
   ```
   T="$HOME/youtube-studio/channels/If do/dung-phim-toon-threejs/tools/codex-anh.sh"
   "$T" <thư mục video>/bo-canh <tên> backdrop "<mô tả phông xa, tiếng Anh>"   # ~1 phút/ảnh
   ```
   - `backdrop`: phông xa 21:9 (đồi, phố xa, trời). Dùng `await backdrop(S, '/youtube-studio/.../<tên>.png', { horizon: 0.3, copies: 3 })` trong `async setup(S)`. Phông bọc kín 360° (lặp gương), không sương, không viền mực. Khi có phông thì gọi `sky(S, { clouds: [] })` vì mây sprite bị phông cắt.
   - `concept`: tranh bố cục 16:9. Claude XEM ảnh rồi dựng khối 3D bám theo (vị trí nhà, đạo cụ, bảng màu, tiền–trung–hậu cảnh). Không dán ảnh concept lên phim.
   - `texture`: vật liệu vuông lặp được (tường gạch, mái ngói, đá lát). Dùng `await paintTex(S, url, [lặp x, y])` làm `map` cho `toon()`.
   - Đo `horizon` (tỉ lệ chân trời tính từ đáy ảnh) bằng mắt trên ảnh vừa tạo. Xem thử 3–5 ảnh tĩnh trước khi render.
   - Lưu ảnh vào `<thư mục video>/bo-canh/` và ghi vào `INDEX.md`. Ảnh không có người, không chữ, không logo.
   - Bộ đo "bối cảnh thưa" coi phông Codex là nền trống. Cảnh báo này còn khi chỉ có phông, nên vẫn phải đặt đạo cụ 3D ở tiền và trung cảnh.
3. **KIỂM DUYỆT** (bắt buộc, xem `references/kiem-duyet.md`):
   ```
   R="$HOME/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/render.mjs"
   node "$R" <phim.js> check 2     # vòng 1: số, ~1 s, sửa đến khi không còn ✗ LỖI
   node "$R" <phim.js> duyet       # vòng 2: + đo bối cảnh → <phim>.duyet.md + <phim>-duyet.jpg
   ```
   - Vòng 3: đọc ảnh tổng `-duyet.jpg` và tick 5 mục duyệt mắt trong `.duyet.md`.
   - Không render khi còn LỖI. Cảnh báo thì sửa, hoặc ghi lý do giữ.
4. **Ảnh tĩnh nhịp chính** (nếu cần soi kỹ): `node "$R" <phim.js> stills <thư mục> 0.5 1.8 3.2`.
   - Nghi lỗi viền thì bật `DBG=1` để xem lớp ID.
5. **Render:** `node "$R" <phim.js> video <out-v1.mp4>`.
   - Lệnh tự chạy lại vòng 1 và **từ chối khi còn LỖI**.
   - Render song song `JOBS=2` (mặc định), chụp khung qua CDP, shader viền bỏ qua vùng phẳng. Bản ngang 1920×1080 dựng gấp 3 (`ss: 3`) mất khoảng 6–7 giây cho mỗi giây phim.
6. **Ghép** nhiều cảnh và thêm âm thanh bằng ffmpeg. Giọng đọc và nhạc theo luật kênh.
7. **Lưu và ghi sổ:**
   - Video, `.duyet.md` và ảnh tổng để trong thư mục video.
   - Thêm 1 dòng vào `INDEX.md`.
   - Chép bản xem thử ra `~/Downloads` nếu người dùng muốn xem.

## Tra cứu

- `references/api.md`: `S`, `person()`, tay (FK/IK/hướng bàn tay), chân, tư thế bàn tay, nét mặt, bối cảnh, máy quay.
- `references/kiem-duyet.md`: quy trình kiểm duyệt 3 vòng, toàn bộ luật LỖI/cảnh báo, checklist duyệt mắt.
- `references/ngon-ngu-dung.md`: nhịp, cỡ cảnh, góc máy, di máy, hiệu ứng giải thích (rút từ u7, u8).
- `references/loi-da-gap.md`: các lỗi đã gặp và cách sửa. Đọc khi hình có vấn đề.

## Cấu trúc engine

| File | Việc |
|---|---|
| `engine/studio.js` | `createStudio()`: renderer, ánh sáng, toon 4 bậc, `PROP` v8, `person()`, mặt 2D, tiện ích thời gian |
| `engine/limbs.js` | ống tay/chân liền (fillet, mỏm khuỷu/gối, cổ tay áo), bàn tay 5 ngón, giày, IK, va chạm |
| `engine/outline.js` | viền mực hậu kỳ: gãy độ sâu + ranh giới ID phần, siêu lấy mẫu 2× (`studio.ss` 3 cho bản mượt), nét lọn tóc theo `userData.sub`, nét nhân vật 6,5 px mảnh dần theo khoảng cách, nét bối cảnh 2,6 px |
| `engine/world.js` | `backdrop` / `paintTex` (ảnh Codex), `sky`, `ground`, `village`, `house`, `tree`, `rock`, `gate(text)`, `glowOrb`; đạo cụ `crate`, `barrel`, `fence`, `bush`, `lampPost`, `bench`, `flowers`, `stall`; `scatter` (rải tránh chỗ người), `groundDetail` (cỏ, đá lát, vũng nước) |
| `engine/camera.js` | `frameOf(p, cỡ, {side, height})`, `ots(A, B)`, `twoShot(A, B)`, `at(pos, look)`, `cameraTrack(S, t, shots)` (cắt cảnh + di máy + rung tay + xoay quanh) |
| `engine/boot.js` | nạp phim, `renderFrame`, `__check` (luật kiểm duyệt), `__stats` |
| `engine/render.mjs` | `check` / `duyet` / `stills` / `video` (video bị chặn khi còn LỖI) |

Công cụ: `tools/codex-anh.sh` (tạo ảnh bối cảnh bằng Codex CLI).

Cần Three.js r170 và playwright-core trong `/Users/user/lemo-opuscar/node_modules`.

Bản gốc phát triển: `../u8-tai-dung/threejs/` (cùng thư mục If do) (lịch sử v1–v8 trong `phan-tich-u8.md`).
