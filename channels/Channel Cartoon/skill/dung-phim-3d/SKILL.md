---
name: dung-phim-3d
description: Dựng video hoạt hình 3D theo phong cách đã chốt "Infinite Superpowers" (nhân vật đầu cầu đen, viền trắng, hoodie, tay chân ống liền, bối cảnh low-poly PBR, letterbox 16:9) bằng engine sp3d (three.js + Remotion) trong ~/cartoon-shorts, kèm lời dẫn Kokoro, SFX tổng hợp và nhạc tự viết. Dùng khi người dùng muốn làm video/short/cảnh "theo phong cách này", "như video Power Test", "phong cách superpowers 3D", hoặc gõ /dung-phim-3d <chủ đề hoặc slug>.
---

# Dựng phim 3D phong cách "Infinite Superpowers" (engine sp3d)

Bản chuẩn được người dùng duyệt ngày 09/11/2026 là pilot **Power Test v14**: `channels/pantheonif/videos/power-test-pilot/` (notes.md ghi toàn bộ số đo và lịch sử sửa).
Engine nằm ở `~/cartoon-shorts/src/videos/sp3d/`. Bản sao lưu ở `engine-backup/` của skill này, chép lại nếu engine mất.
**Phim = dữ liệu.** Mỗi video chỉ viết MỘT file kịch bản gồm CAST, SETS, SHOTS. Không sửa engine trừ khi cần tính năng mới, và nếu sửa thì cập nhật cả `engine-backup/`.

## Quy trình (tiết kiệm token: làm đúng thứ tự, không đọc lại engine)

1. **Kịch bản** (tiếng Anh Mỹ, câu ngắn, giọng hài):
   - Câu đầu là hook "What if…" cụ thể. Mỗi cảnh một câu dẫn.
   - Tốc độ đọc khoảng 3,7 từ/giây với `am_fenrir` tốc độ 1,1.
   - Ghi `lines.json` với từng câu: `{id, at, end, text}`, trong đó `at`/`end` tính bằng giây, nằm trọn trong cảnh của câu đó.
   - Trong kịch bản không mô tả lại những gì khán giả đã thấy trên hình.
   - Tuân theo luật kênh trong CLAUDE.md: không dùng người thật, không làm nội dung cho trẻ em.

2. **File kịch bản phim:**
   - Chép `templates/Story.tsx.txt` thành `~/cartoon-shorts/src/videos/<slug>/<Name>.tsx` rồi đăng ký trong `src/Root.tsx` (dòng mẫu ở cuối template).
   - Viết `SHOTS` theo bảng **API** bên dưới. Mỗi cảnh 2,5–4,5 giây (75–135 khung).
   - Câu nói nào ứng với hành động nào thì đặt hành động sớm hơn chữ đó 0–3 khung.

3. **Bối cảnh:**
   - Có sẵn `buildBedroom` (đêm, xanh) và `buildKitchen` (ngày, ấm) trong `sp3d/sets/rooms.ts`.
   - Cần bối cảnh mới thì viết `sets/<ten>.ts` theo đúng mẫu `buildKitchen`:
     - mở đầu bằng `const g = new THREE.Group(), coll: THREE.Mesh[] = []; WORLD.coll = coll;`
     - dựng đồ vật bằng `box`/`rbox` (tự thành khối va chạm)
     - đặt đèn và bóng
     - kết thúc bằng `WORLD.coll = null; return { g, coll, ... }`
   - Đặt các bối cảnh cách nhau 40 m theo trục x (`offset`).

4. **Tự kiểm khung hình bằng SỐ, trước khi nhìn bất kỳ ảnh nào** (rẻ hơn nhìn ảnh rất nhiều):
   - `node scripts/shotcheck.mjs <CompId> <tổng khung> <số mẫu mỗi shot> <độ dài 1 shot>`
   - Script render ở tỉ lệ 0,12 chỉ để lấy số liệu, không ai nhìn ảnh. Nó báo: nhân vật **ngoài khung**, **bị vật che** (kèm khoảng cách), **quá nhỏ**, và **vật cách ống kính dưới 0,4 m**.
   - Mỗi shot khai `frame: ["eli", "r17"]` trong ShotOut để nói nhân vật nào bắt buộc nằm trong khung; `frame: []` cho cảnh cận đạo cụ.
   - Sửa đến khi báo "Không có lỗi khung hình" rồi mới sang bước sau.

5. **Xem ảnh tĩnh trước khi render:**
   - Chạy `node scripts/spk-stills.mjs out/<slug>/x_ <các khung> 0.5 <CompId>`.
   - Ghép ảnh mẫu và ảnh của mình cạnh nhau, đọc ảnh, sửa camera/tư thế.
   - Trong log không được có dòng `COLLIDE`.

6. **Render hình:**
   - `export TMPDIR=/Users/user/remotion-tmp && npx remotion render src/index.ts <CompId> out/<slug>/<slug>_v1.mp4 --gl=angle --codec=h264 --crf=16 --concurrency=4`
   - Mất khoảng 25–35 giây cho 20 giây phim.

7. **Âm thanh** (chỉ làm khi hình đã chốt):
   - Tạo thư mục `~/cartoon-shorts/<slug>_audio/`, chép `templates/audio/*` vào.
   - Chạy `python3 tts.py <số giây phim>`. Câu nào báo `TOO LONG` thì rút gọn câu.
   - Sửa phần EVENTS trong `audio_template.py` (lưu thành `audio.py`): mỗi lần cắt cảnh, bước chân, rung máy, hiệu ứng là một dòng, mốc thời gian theo khung hình của SHOTS.
   - Chạy `python3 audio.py` rồi `bash mix.sh <hình.mp4> <final.mp4>`.

8. **Kiểm tra:** chạy `bash <skill>/templates/scripts/qa.sh <CompId> <số khung> <final.mp4>`. Phải đạt:
   - va chạm = 0
   - khung đen/đứng hình = 0
   - độ to −15,5 đến −13,5 LUFS
   - đỉnh ≤ −1 dBFS

9. **Giao và lưu:**
   - Chép mp4, ảnh so sánh và thư mục audio vào `channels/<kênh>/videos/<slug>/`.
   - Ghi `notes.md` (ngày, loại, nguồn, tags, tóm tắt) và thêm dòng vào `INDEX.md`.
   - Mở file bằng `open` và gửi bằng SendUserFile.

## Luật người dùng đã chốt (vi phạm là bị chê, đừng làm lại)
- **Tỉ lệ (D = đường kính đầu 0,5 m):**
  - Thân áo 1,05 D. Gấu áo đến đế giày 1,55 D. Tâm bàn tay buông ngang gấu áo.
  - Bàn tay r 0,064 m. Thân rộng khoảng 0,76 D, phẳng trước và sau, không phình bụng.
  - Đầu đen phẳng (MeshBasic), mặt vẽ nét trắng.
- **Tay chân:** mỗi tay/chân là MỘT ống thuôn liền. Chân khép (không dạng). Đầu ống quần neo vào hông. Đùi dày r 0,095 để khớp độ rộng hông. Gấu áo phủ kín chỗ nối, không để quần đen lòi lên áo.
- **Viền:** trắng, chỉ ở đường bao ngoài (inverted hull đẩy lùi). Tay và tóc có vòng viền. Khi có năng lực, viền đổi màu xanh hoặc cam, có quầng sáng.
- **Không xuyên vật:** nhân vật không đứng, ngồi hay cử động xuyên qua đồ vật hoặc người khác, trừ khi kịch bản yêu cầu (`pass: true`). Ngồi phải đặt lên đúng mặt chỗ ngồi (khai báo `seat`), lún tối đa 1,5 cm. Engine tự xử lý, chỉ cần khai báo đúng.
- **Chuyển động:** luôn có chuyển động phụ (thở, dồn trọng tâm, tay đung đưa trễ nhịp). Đi bộ dùng `walk`, không ease, quãng đi = `ph * WALK_CYCLE_M`. Mỗi bước 0,6 giây (chu kỳ 36 khung).
- **Hình:**
  - 1920×1080 có thanh đen trên dưới 70 px, 30 fps.
  - Độ sáng trung vị: bếp/ngày khoảng 0,5–0,57, đêm khoảng 0,16–0,2.
  - Quay trung cảnh chặt như mẫu: đầu chiếm 30–40% khung.
  - Máy luôn trôi chậm, không giữ tĩnh. Rung máy dùng `kick()` khi có va chạm hoặc bất ngờ.
- **Âm thanh:**
  - Lời dẫn tiếng Anh giọng `am_fenrir` tốc độ 1,1, mỗi câu đặt ở mốc cố định trong cảnh của nó.
  - SFX tổng hợp khớp từng khung. Nhạc tự viết (không dùng nhạc có bản quyền), tự nhỏ lại khi có lời dẫn.
  - Độ to khoảng −14,5 LUFS.
- **Nội dung:** câu chuyện, nhân vật và lời thoại là của mình, không chép kịch bản của video mẫu.

## API (đủ để viết SHOTS, không cần mở engine)
- **`Shot`:** `{ a, b, set, at(fl, n, f) => { cam, poses, ...dữ liệu riêng cho onFrame } }`
  - `fl` là khung trong cảnh, `n` là tiến độ 0..1, `f` là khung trong phim.
- **`cam`:** `{ pos, look, fov, roll, shake?, dof?, focus? }`
  - Toạ độ tính trong không gian của bối cảnh (engine tự cộng offset).
  - `dof`: 5 cho cảnh toàn, 7–10 cho trung cảnh, 11–12 cho cận cảnh. `focus` đặt vào đầu nhân vật.
- **`Pose`:**
  - `x, z, y?`: vị trí; `ry`: hướng quay (0 là nhìn về phía máy, +z).
  - `sit` (0/1); `lean`: nghiêng người tới trước.
  - `hy/hp/hr`: đầu quay ngang / gật / nghiêng.
  - `aL/aR = [đưa tới trước, dang ra, phụ]` (radian); `eL/eR`: gập khuỷu.
  - `expr`: `neutral | determined | shock | smile | worry | cry | grin | relief`.
  - `blink: blink(f, lệch)`; `walk`: pha bước.
  - `power` 0..1 kèm `rim` (`"#58c8ff"` xanh hoặc `"#ff9a3a"` cam).
  - `vis: false` để ẩn; `pass: true` để cho phép xuyên; `bob`: nhún.
- **`Spec` (trang phục):** `{ hoodie, pants, hair, kind: "crown" | "tuft" | "bob" }`.
  - Vải dệt kim, bo áo, túi, dây rút, giày có đế: engine tự thêm.
- **Hàm tiện ích:**
  - Hàm toán: `sm` (smootherstep), `mx`, `mv` (nội suy), `cl`, `kick(fl, khung, biên độ)`.
  - Hàm vật liệu: `lam`, `gloss`, `metal`, `fabric`, `woodMat`, `checks`, `rugTex`, `canv`.
  - Hàm dựng đồ vật: `box(g, w, h, d, màu hoặc vật liệu, x, y, z)`, `rbox` (bo tròn mềm).
- **`setup` / `onFrame`:** chỉ dùng cho hiệu ứng riêng (lửa, phép, đồ vật chuyển động). Mẫu xem `templates/pilot_Spk.tsx.txt` (lửa trên ngón tay và nến).

## Bẫy đã gặp
- Composer của `@react-three/postprocessing` cho ra khung trống. Engine đã tự dựng composer bằng `postprocessing` và phải render với `--gl=angle`.
- Môi trường phản chiếu mạnh làm bếp cháy sáng: bếp để `env` 0,3, đêm 0,08.
- Hai bề mặt trùng nhau (z-fighting) tạo răng cưa ở gấu áo: khối hông phải nằm bên trong gấu.
- Ống tay đi thẳng về phía máy lộ lỗ trắng: vật liệu vải đã để DoubleSide và có cầu bịt cổ tay.
- Remotion bundle chiếm nhiều chỗ trong `/Users/user/remotion-tmp`. Khi làm xong video, hỏi người dùng rồi mới xoá các thư mục `remotion-webpack-bundle-*`.
