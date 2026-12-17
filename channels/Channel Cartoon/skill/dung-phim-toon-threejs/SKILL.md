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
8. **Phông Codex phải liền mạch** (người dùng sửa 09/12/2026). Bị chê vì thấy chỗ nối và khoảng trống giữa 2 vùng.
   - `backdrop(S, url, { copies: 2, rot: Math.PI / 2, fadeTop: 0.15 })`:
     - `rot: π/2` đưa chỗ nối gương sang ±x, tâm ảnh ra −z (hướng máy hay nhìn);
     - `fadeTop` hoà mép trên ảnh vào màu trời.
   - Mặt đất tròn bán kính `radius − 0,5` đặt ở cao độ `eyeY`, nối liền chân phông. Cảnh trên cao thì dựng thêm mặt phố + nhà bên dưới.
   - Máy không nhìn thẳng về ±x (chỗ nối). Shot nhìn xuống phải thấy đất/nhà, không thấy dải trơn.
9. **Đi bộ chỉ dùng `engine/walk.js` (`walkStep`)**, không tự viết chu kỳ bước. Bị chê "đi ngang", "như robot".
   - Thân LUÔN xoay theo hướng đi (`face: true`, hoặc tự đặt `rotation.y` = hướng đi khi `face: false`).
   - Gót chạm trước, mũi hếch có bù cao (không lún) → đặt phẳng → nhấc gót. Gối co khi đưa chân, gối luôn hơi chùng.
   - Hông dồn sang chân trụ. Tay đánh NGƯỢC chân cùng bên.
   - Nhịp 0,9–1,0 m/s, D = 1,1 m. Cộng `headBob` vào `head.rotation` SAU khi đặt đầu.
   - Kiểm bằng `walk-test.js` (máy ngang, chụp 16 khung/1 chu kỳ) trước khi render.
10. **Hiệu ứng dùng `engine/fx.js`:** `meteor`, `beam`, `shield`, `particles`, `overlay`.
    - Sao băng: đầu sáng đi trước, đuôi thuôn phía sau.
    - Phép thuật phải nhiều lớp: lõi trắng + vệt năng lượng cuộn + vòng ký tự xoay + trận pháp sàn + hạt bay + sóng xung kích.
    - Khiên đặt CẠNH người, không trùm lên mặt; mặt khiên hướng một nửa về máy.
11. **Cỡ nhân vật trong khung — ƯU TIÊN GÓC RỘNG MỞ RỘNG BỐI CẢNH** (người dùng chốt 10/12/2026):
    - Mặc định mọi cảnh hành động, di chuyển, đối thoại đều dùng **góc rộng & máy lùi xa** (`fov 52–58°`, khoảng cách `4,5–8,5 m`, nhân vật chiếm khoảng **25–45% chiều cao khung**) để thấy rõ toàn bộ bối cảnh, không gian chiến đấu và chuyển động tổng quát.
    - **Chỉ zoom / focus cận** (`fov 40–44°`, khoảng `2,2–3,2 m`) ở đúng khoảnh khắc đắt giá (biến hình, mắt/biểu cảm cao trào, chi tiết đạo cụ quan trọng).
    - Shot góc thấp/sát tường thì KHÔNG kéo lùi xuyên tường; mở `fov` thay vào để tránh bị tường/lan can che.
12. **Quần chúng:**
    - `S.person({ extra: true })`: quần chúng bị che mặt chỉ tính là cảnh báo; nhân vật chính bị che vẫn là lỗi.
    - Sau khi đổi máy hoặc đổi dáng đi phải chạy lại `duyet`, cả lỗi chân lún đất.
    - Phim nhiều cảnh: đọc kết quả `duyet` TỪNG cảnh trước khi ghép. Không ghép/mở khi một cảnh bị chặn render.
13. **Diễn xuất linh hoạt, nhanh, không đơ như robot** (người dùng yêu cầu 09/12/2026).
    - Không bao giờ đứng im: luôn có thở (`torso.scale.y`), dồn trọng tâm, đầu nghiêng/quay nhẹ, chớp mắt 2–4 s/lần, tay chỉnh quai cặp/vạt áo.
    - Động tác có 3 nhịp:
      - lấy đà ngược chiều 0,08–0,15 s;
      - động tác chính nhanh 0,15–0,35 s;
      - vượt quá đích rồi lắc về 0,1–0,2 s.
    - Không dùng chuyển động tuyến tính đều.
    - Chuyển động phụ: tóc, đuôi tóc, khăn, cặp sách, đồ cầm tay trễ pha sau thân. Đầu và mắt dẫn trước thân khi quay người (mắt → đầu → vai → hông).
    - Phản ứng nhanh: giật mình trong 2–4 khung hình, không mờ dần 1 giây.
    - Hai động tác của cùng người phải gối nhau (đang đi vừa quay đầu, đang nói vừa đưa tay), không làm tuần tự từng việc.
    - Biểu cảm mặt đổi theo từng câu thoại.
14. **Nhịp dựng và máy quay:**
    - Cắt nhanh hợp lý, trung bình 1,2–2,0 s/shot (đã nhân nhịp ×1,25 của luật 17). Shot giới thiệu bối cảnh hoặc cao trào tối đa 2,8 s; phản ứng/chèn 0,5–1,0 s.
    - Liên tiếp phải đổi cỡ cảnh (toàn → trung → cận → chi tiết) hoặc đổi góc ≥ 30°.
    - Máy luôn chuyển động trong shot: đẩy vào, kéo ra, lia theo người, quay vòng (orbit), cẩu lên/xuống, rung tay nhẹ.
    - Cao trào: whip pan, zoom giật, nghiêng khung (roll), rung mạnh.
    - Theo hành động: máy đi theo người đang đi, đổi điểm nhìn theo vật bay. Cắt khớp hành động (match cut) khi người đang làm dở động tác.
    - Đa dạng độ cao máy: thấp hất lên (hùng), cao nhìn xuống (nhỏ bé), ngang tầm mắt (đối thoại), qua vai, góc chủ quan.
15. **Đồ vật, xe cộ vẽ chi tiết và giống thật:**
    - Không dùng khối hộp trơn cho vật quan trọng.
    - Xe (mọi loại: ô tô, xe buýt, xe tải, xe đạp, xe máy, tàu, máy bay):
      - Thân có bo cạnh, kính lái và cửa sổ tách riêng, khe cửa, tay nắm, gương chiếu hậu.
      - Đèn trước/sau phát sáng, lưới tản nhiệt, cản trước/sau, biển số, gạt mưa.
      - Bánh xe có lốp + mâm + nan/ốc, vè bánh. Gầm xe tối.
      - **Bánh xe khớp thân xe** (người dùng bắt lỗi 09/12): trục bánh vuông góc thân xe, bánh đứng thẳng. Xe đang chạy phải gọi `rollWheels(xe, quãngĐường)` mỗi khung để bánh lăn đúng tốc độ, không được trượt bánh đứng im. Soi ảnh tĩnh góc thấp thấy bánh trước khi render.
      - Tỷ lệ theo kích thước thật (xe buýt trường học dài ~11 m, cao ~3 m; ô tô ~4,5 × 1,8 × 1,5 m).
    - Đồ đạc (bàn ghế, tủ, máy lạnh, bồn nước, hộp thư, trụ cứu hoả, đèn đường, biển báo…):
      - Có bo góc hoặc vát cạnh.
      - Đủ bộ phận thật: chân, khung, tay nắm, ốc, khe, nhãn.
      - Vật liệu khác nhau: kim loại bóng hơn, gỗ có vân, vải có nếp.
      - Texture canvas: gỉ, bẩn, vân, chữ, nhãn mác.
    - Ưu tiên tạo 1 lần rồi tái dùng: hàm đồ vật chi tiết đưa vào `engine/world.js` hoặc `engine/props.js`, có ảnh mẫu.
    - Vật ở tiền cảnh/cận cảnh phải chi tiết nhất. Vật xa có thể đơn giản hơn nhưng vẫn đúng hình dáng.
    - Chưa chắc hình dáng thì tạo ảnh tham chiếu bằng Codex (`tools/codex-anh.sh concept`) rồi dựng theo.
16. **Biểu cảm đa dạng, chuẩn xác với từng tình huống** (người dùng yêu cầu 09/12/2026). Bảng tra: `references/bieu-cam.md`.
    - Mỗi câu thoại/nhịp có 1 cảm xúc cụ thể, ghi `t → cảm xúc → preset` vào kế hoạch shot trước khi dựng.
    - Mặt + đầu + thân + tay cùng kể một cảm xúc.
    - Đổi biểu cảm nhanh, có vượt đích. Mắt dẫn trước đầu. Có bất đối xứng (nhếch mép, một mày cao).
    - Shot phản ứng khớp đúng câu vừa nghe.
    - Nhân vật chính có ≥ 5–6 cảm xúc khác nhau mỗi phút.
    - Thiếu biểu cảm (mếu, nghiến răng, đỏ mặt, mồ hôi, nước mắt…) thì thêm vào `drawFace` của engine và ghi vào `api.md`, không lách bằng biểu cảm gần đúng.
17. **Mạch truyện nhanh hơn ×1,25** (người dùng yêu cầu 09/12/2026). Áp dụng cho mọi phim, tính so với nhịp hook Earth's Defender v1–v3.
    - **Lời dẫn:** Kokoro `-s 1.2` (thay 0,95). Nếu giọng bị méo thì giữ 1,0–1,05 rồi `ffmpeg atempo` cho đủ ×1,25 tổng.
    - **Khoảng nghỉ giữa các câu:** 0,15–0,3 s (thay 0,4–0,8 s). Câu sau có thể chen vào ngay khi hình còn đang phản ứng.
    - **Thời lượng shot:** chia 1,25 so với mốc cũ:
      - trung bình 1,2–2,0 s;
      - shot mở cảnh / cao trào ≤ 2,8 s;
      - phản ứng 0,5–1,0 s.
    - **Diễn xuất và máy:** động tác, đi lại, đổi biểu cảm, chuyển động máy cũng nhanh hơn tương ứng (thời gian ÷ 1,25). Không kéo dài cảnh chờ, không để khoảng lặng > 0,5 s trừ nhịp nín thở có chủ ý trước cao trào.
    - **Lên kế hoạch:** đặt timeline theo độ dài VO thật đã tăng tốc (đo bằng `ffprobe`), rồi mới chia shot.
18. **Chia component để tái sử dụng** (người dùng yêu cầu 09/12/2026): dựng phim mới bằng cách lắp component có sẵn, không viết lại.
    - **Bối cảnh:** `engine/sets/<tên>.js` (async hàm trả về toạ độ mốc). Đã có `phong-ngu.js`. Bối cảnh của các phim cũ (sân thượng, trường) được tái dùng bằng cách `import A from '<phim cũ>.js'` rồi gọi `A.setup(S)`.
    - **Nhân vật:** `engine/cast.js` (KAI, JUNE, MAX, CLEO, TANNER, OKAFOR, MOM + `accessories()` cho kính, cà vạt). Đổi thiết kế ở đây, không chép tham số vào phim.
    - **Xe cộ, đồ vật chi tiết:** `engine/props.js` (`schoolBus`, `boxTruck`, `sedan`, `trafficLight`, `acUnit`, `waterTank`, `hydrant`). Vẽ đồ mới thì thêm vào đây.
    - **Lời thoại và khớp môi:** `engine/talk.js` (`cues`, `subsOfCues`, `autoLip`). Chạy `audio/lines.js` qua bước sinh độ to 30 fps rồi `autoLip(p, CUES, 'KAI', () => T)`.
    - **Âm thanh:** `engine/sfx.py` (`Mix`, `vo_from_scene` đọc CUES trong file cảnh, cùng các SFX `whoosh`, `boom`, `shimmer`, `crickets`, `birds`, `engine_rumble` và nhạc `chord`).
    - **Render theo cảnh:** mỗi cảnh là 1 file, render ra `render/<cảnh>.mp4` riêng rồi ghép. Sửa cảnh nào thì chỉ render lại cảnh đó.
    - **Tua nhanh cảnh cũ:** bọc `frame(S, t * K, st)` để đạt nhịp ×1,25 mà không viết lại (ví dụ `s01-san-thuong.js`).


16. **Va chạm phải bung bùng nổ** (người dùng chốt 09/12): xe đâm khiên, thiên thạch/mảnh rơi vào màng chắn, vật nặng đập xuống… dùng `impactBurst` (engine/fx.js): lõi lóe + 2 vòng sóng xung kích + tia lửa vệt + mảnh vỡ + khói + đèn chớp; va mạnh thêm dư chấn thứ 2 sau ~0,45 s; máy quay shot va chạm `shake` ≥ 1,0. Va liên tiếp dùng 4 bộ luân phiên. Âm thanh đi kèm: tiếng nổ giòn lúc chạm + boom trầm + kim loại/kính vỡ + tia lửa lách tách + mảnh rơi.
    - **Không ô đen trên người (lỗi 09/12):** đồ cầm tay (điện thoại, thẻ, cốc…) KHÔNG gắn `body.add` ở ngực; dùng `phone(S,{caseCol})` + `holdPhone(S, người, phone, {arm, up})` (props.js) — đặt theo bàn tay SAU khi giải IK (hàng `S.post` trong boot.js), chỉ hiện khi tay đã giơ. Ốp có màu, không để mặt đen phẳng quay ra máy quay. Sau render chạy `python3 engine/o-den.py <mp4>` và nhìn ảnh ghép `.o-den.jpg`.
    - **Yêu cầu khi làm hiệu ứng (người dùng chốt 09/12 tối: "chi tiết hơn, bắt mắt hơn" + "hiệu ứng thì không cần viền mực đen"):**
      - **KHÔNG viền mực** trên mọi hiệu ứng (lửa, khói, bụi, tia lửa, khiên, lóe, hào quang, pháo hoa). Mọi vật hiệu ứng gắn `userData.fx = true` (vật hoặc group cha; `impactBurst`/`shield`/`particles` tự gắn; tự tạo thì gọi `markFx(obj)` từ fx.js). outline.js ẩn chúng khỏi cảnh + lượt ID, vẽ riêng SAU viền → không nét đen, nét của vật phía sau cũng không hiện xuyên qua lửa/lóe.
      - Va chạm đủ lớp: ① lóe hình sao nhọn kiểu anime (~0,2 s, đổi góc mỗi khung) ② quả cầu lửa bông khối đổi màu trắng→vàng→cam→đỏ→khói ③ khói cuộn bông khối có sáng tối, phình rồi co lại tan (không mờ dần kiểu sương) ④ vòng bụi lan sát đất (khi có sàn) ⑤ 2 vòng sóng xung kích ⑥ tia lửa vệt ⑦ mảnh vỡ 2 hình dạng, nảy trên sàn rồi nằm lại ⑧ than hồng nhấp nháy rơi lả tả ⑨ đèn chớp. Màu khói/bụi/mảnh theo bối cảnh (`smokeCol`, `dustCol`, `debrisCol`: bãi phế liệu nâu gỉ, đường phố xám).
      - **Hướng bung (`normal`) hướng RA XA mặt nhân vật** (về phía vật đâm), không để lửa/khói trùm mặt nhân vật chính. Kiểm bằng stills ở t0+0,05 / +0,3 / +0,6 / +1,2.
    - Trên nền trời sáng (ban ngày, hoàng hôn), hạt cộng sáng `particles` bị chìm → tia lửa/pháo hoa dùng khối màu đặc (`InstancedMesh` + `MeshBasicMaterial`).
17. **Ghi nhớ bản đồ bối cảnh, đặt người và tay chân theo toạ độ** (người dùng chốt 09/12): không đoán vị trí rồi chờ bộ kiểm duyệt bắt lỗi.
    - Dựng xong bối cảnh → `node "$R" <phim.js> bando [giây]` ghi `<phim>.bando.md` (bảng toạ độ x/z/cao của mọi vật: tường, bàn ghế, xe, nhà, cây…) + `.bando.png` (sơ đồ nhìn từ trên, vị trí và hướng từng người). **Đọc bảng/sơ đồ trước khi viết vị trí đứng, đường đi, đích tay chân.**
    - Bản đồ sẵn của bối cảnh dùng chung: `engine/sets/ban-do/<tên>.md|png|json` (phong-ngu, lop-hoc, bai-phe-lieu, pho-nha). Bối cảnh mới → tạo bản đồ và lưu vào đó.
    - Trong `setup()`: `const M = banDo(S)` (engine/layout.js) sau khi dựng bối cảnh: `M.trong(x,z,r)` chỗ đứng có trống không, `M.choTrong(x,z,r)` chỗ trống gần nhất, `M.matTren(x,z)` cao mặt bàn/ghế/bậc để đặt tay, ngồi; `M.dayRa(p)` đẩy đích tay/chân IK ra khỏi vật (lên mặt trên); `M.vatGan(x,z,R)` quanh đó có gì.
    - Đường đi: mọi điểm trên đường (không chỉ điểm đầu/cuối) phải `M.trong` với r ≈ 0,35 m; tay vươn/chống/cầm: đích qua `M.dayRa`; chân bước lên bậc/hiên phải là vật walkable.
    - Bộ kiểm duyệt dò cả khuỷu, cẳng tay, ống chân (không chỉ bàn tay, gối) xuyên vật.
18. **CẤM kịch bản "đứng một chỗ nói chuyện giải thích" — Show, Don't Tell bắt buộc** (người dùng chấn chỉnh 10/12/2026):
    - **CẤM kéo dài thời lượng video** (như từ 6 phút lên 12 phút) bằng cách chèn thêm các cảnh nhân vật đứng yên trong phòng/vỉa hè mở miệng kể lể hoặc giải thích cho nhau nghe.
    - **Mọi cảnh dài ≥ 15 s PHẢI có hành động vật lý nhìn thấy được trên hình:** đi/chạy (`walkStep`), rượt đuổi, né đòn, chiến đấu, tương tác đạo cụ, phương tiện di chuyển, va chạm/cháy nổ, hoặc cắt sang sự kiện 3D đang diễn ra trực tiếp ở hiện trường.
    - **Tỷ lệ bắt buộc cho phim 10–15 phút:** ≥ 65% thời lượng là cảnh hành động / diễn biến trực tiếp có chuyển động mạnh; ≤ 35% là đối thoại ngắn gọn — và ngay trong đối thoại ngắn, nhân vật vẫn phải thao tác/di chuyển (không đứng im buông 2 tay quá 2 s), còn lúc VO giải thích phải cắt sang hình ảnh diễn biến thật (không để mặt nhân vật đứng đơ nghe VO).
    - **Bắt buộc duyệt Action Beat Sheet trước khi dựng:** mỗi cảnh phải ghi rõ `[Hành động diễn ra trên hình]` + `[Di chuyển nhân vật/vật thể]`. Cảnh nào chỉ là "nhân vật đứng nói chuyện" bị loại ngay từ khâu kịch bản.
19. **BẮT BUỘC tạo ảnh thiết kế concept trước cho mọi thứ khó hình dung bằng code** (người dùng yêu cầu 10/12/2026):
    - Trước khi dựng Three.js bất kỳ nhân vật Boss, lính mới, trạng thái biến hình (tóc dựng, hào quang), phi thuyền/đĩa bay hay cảnh tượng quy mô vũ trụ nào (như Pháp Tướng lớn gấp 10 lần Trái Đất) → **PHẢI tạo ảnh thiết kế nhiều góc độ / ảnh hình dung cảnh tượng** bằng Codex / image-generator, lưu vào `assets/ref-<ten>.jpg`, **mở soi ảnh thật trước**, rồi mới dùng Codex dựng mô hình Three.js bám sát chính xác tỷ lệ, màu sắc và chi tiết theo ảnh mẫu đó để không bao giờ bị sai hình khối hay sơ sài.
20. **Chiến đấu gay cấn, hiệu ứng đa lớp & âm thanh chiến đấu ĐÃ TAI, hợp lý** (người dùng chốt 10/12/2026):
    - Mọi pha ra đòn/va chạm lớn (đấm Serious Punch, phá giáp Boss, đỡ tia plasma, nổ đĩa bay/thiên thạch) phải kết hợp: **đà vung nhanh + impact frame đen-trắng (`impactFlash` / `impactFrame2Tone`) + sóng xung kích (`seriousPunchWave`/`impactBurst` đủ 9 lớp) + rung máy mạnh (`shake ≥ 1.0`)**.
    - **Âm thanh chiến đấu phải có lực và khớp chính xác từng nhịp:** tiếng lấy đà rít gió (`whoosh`) → khoảng lặng tích lực 0.08 s → tiếng đấm/nổ nhiều tầng (sub-bass 32–55 Hz + tiếng nổ giòn mid + kính/giáp vỡ + sét năng lượng lách tách + dư chấn vang), tuyệt đối không dùng tiếng beep/nổ nhỏ đơn điệu. **Ưu tiên tải SFX thật miễn phí bản quyền từ Pixabay** lưu vào kho dùng chung `sfx-lib/` rồi phối lớp cùng `sfx.py` để đạt độ lực và độ chân thực điện ảnh cao nhất.
21. **TƯ DUY ĐẠO DIỄN PHIM TRƯỜNG — Director-First Pipeline** (người dùng chốt 10/12/2026):
    - **Không bao giờ code mù từng mảnh rời rạc.** Trước khi dựng bất kỳ cảnh/tập nào, agent PHẢI đứng ở góc độ **Đạo Diễn điện ảnh** để chốt đủ 6 yếu tố trên phim trường: (1) Mạch nhân quả & bối cảnh hợp lý; (2) Thiết kế nhân vật & khớp cử động (phác thảo concept bằng `image-generator` / Codex trước); (3) Ngôn ngữ camera (góc rộng 20–38% + góc thấp + góc **cú đấm trực diện Head-on / POV** lao thẳng vào ống kính cho cả nhân vật chính lẫn Pháp Tướng); (4) Chuyển cảnh có lý do không gian & hành động; (5) Biểu cảm nhân vật khớp từng tích tắc cảm xúc; (6) Hiệu ứng kỹ xảo & âm thanh nhiều lớp.
    - **Cổng Cắt Dựng Lại Theo Từng Phân Cảnh:** Sau khi dựng xong mỗi phân cảnh, **bắt buộc** xuất contact sheet ảnh tĩnh (≥ 6–9 khung rải đều) và tự soi bằng mắt Đạo Diễn. **Nếu phân cảnh bị sai** (tư thế đơ, bối cảnh lệch không khí, chuyển cảnh gãy logic, quần chúng thiếu tự nhiên, góc quay dí ngực, bàn tay/hành tinh sơ sài) → **CẮT DỰNG LẠI NGAY PHÂN CẢNH ĐÓ** cho tới khi đạt chuẩn mới chuyển sang phân cảnh tiếp theo.
22. **Logic Bối Cảnh & Quần Chúng Sống Thật Theo Tình Huống (Chiến Trường ≠ Xem Đá Bóng):**
    - Nếu bối cảnh là **chiến trường / hiểm hoạ / quái vật hay Boss xâm lược**, phim trường PHẢI có dấu hiệu chiến sự rõ ràng (bầu trời hoàng hôn/khói lửa, mặt đường nứt toác, mảnh bê tông vỡ, lửa cháy rải rác, Tàu Mẹ/đĩa bay lơ lửng phía trên).
    - **Quần chúng PHẢI phản ứng tự nhiên theo tình huống:** trên chiến trường, người dân phải **hoảng loạn bỏ chạy tán loạn (`sprintStep` chạy ngược khỏi tâm chiến), cúi nấp sau xe/rào chắn bê tông, giơ tay che đầu**, đa dạng dáng người & trang phục — **CẤM TUYỆT ĐỐI** để quần chúng đứng im thẳng đuột trên bãi cỏ nhìn 2 siêu nhân đánh nhau!
23. **Chuyển Cảnh Có Nhân Quả Không Gian (Cấm Nhảy Cóc Bối Cảnh Vô Lý):**
    - Mọi lần đổi bối cảnh lớn đều phải có **cầu nối hình ảnh & không gian rõ ràng**:
      - *Cung điện trong Tàu Mẹ → Mặt đất chiến trường:* Boss đứng dậy bước vào **cột tia dịch chuyển tím** → cắt sang góc rộng chiến trường thấy **Tàu Mẹ lơ lửng ngay trên trời chiếu đúng cột tia tím đó xuống mặt đất** đưa Boss đáp xuống.
      - *Chiến trường mặt đất → Không chiến trên trời:* Dùng **Match-on-Action** (cú đấm/đá xoay hất Boss bay vút lên trời, máy quay hất theo nối thẳng vào cảnh bay).
      - *Tầng bình lưu → Không gian vũ trụ:* Dùng **Beam Transition** (Boss bắn tia huỷ diệt từ tầng bình lưu, cắt nối trên đúng trục tia laser đó thẳng vào lòng bàn tay khổng lồ của Pháp Tướng giữa tinh vân vũ trụ).
24. **Chuyển Động Toàn Thân Liên Hoàn & Cú Đấm Trực Diện (Head-on Punch):**
    - Mọi nhân vật chiến đấu (kể cả Boss và Pháp Tướng) phải có **đủ khớp eo/ngực, vai, khuỷu tay, hông, đầu gối** (`actions.js`, `poseBoss()`, `astralTitanEarth` có khớp tay đấm & bàn tay 5 ngón 3 đốt chuẩn giải phẫu).
    - Đánh nhau phải là **chuỗi combo liên hoàn không khựng** (né cúi → móc trái → đấm thẳng trực diện → đá xoay; trên không nằm rạp thân theo hướng bay kéo đuôi năng lượng `fighterTrail`, đấm-đỡ-đá liên tiếp, nắm đấm chạm nắm đấm trực diện rồi bật ngửa ra sau).
    - Các pha cao trào (cả Kai và Pháp Tướng 10× Trái Đất) PHẢI có **góc quay cú đấm trực diện lao thẳng vào ống kính (Head-on Serious Punch)** với phối cảnh phóng đại nắm đấm + sóng xung kích quét ngang khung hình.
    - Bối cảnh không gian vũ trụ PHẢI dùng `deepSpaceCosmos(S)` (tinh vân đa sắc, 4.000+ vì sao lấp lánh, Sao Thổ có vành đai, Sao Hoả, Mặt Trăng & tiểu hành tinh trôi nổi).

25. **Góc máy và nét phấn giải thích theo u7** (người dùng yêu cầu 11/12/2026; chi tiết ở `references/ngon-ngu-dung.md` mục "Góc máy u7" và `references/net-phan.md`; phim mẫu `films/thu-net-phan-u7.js`):
    - **Góc máy:** hai shot liền nhau không cùng cỡ cảnh; khi đổi thường nhảy 2 bậc. Khoảng 20% shot là cận chi tiết (`insert`, `eyes`). Góc thấp (`groundLow`, `height: 'low'`) cho kẻ đang mạnh; đổi phe thì đổi góc. Kết quả, hố hay con số thì dùng `topDown`. Vật bay xa thì `followThrow`, sau đó cắt `topDown`.
    - **Di máy:** shot từ 1,5 s trở lên không được đứng chết. Dùng `push(a, 0.03–0.08)` hoặc `drift`. Người chạy thì `trackSide`.
    - **Nét phấn:** mỗi con số hoặc phép so sánh trong lời dẫn là 1 hình phấn **nằm trong cảnh 3D, cùng tỉ lệ người thật**, xuất hiện đúng lúc nói từ khoá. Có 4 kiểu: A `chalkShape(mode 'appear')` bụi tụ thành hình · B `fromTrail` vệt chân thành hình (nét chốt vẽ cuối) · C `chalkDecal` chữ trên đất · D `chalkMorph` đổi tư thế nhảy khung.
    - **Khi nét đang vẽ:** máy đứng hoặc chỉ lia theo người, không rung. Dùng `thirds()` để chừa nửa khung trống cho nét phấn. Shot có phấn dài 2–3 s. Decal thì máy phải trôi để lộ thị sai.
    - Tối đa khoảng 1 khoảnh khắc phấn mỗi 2 phút phim. `chalkOverlay` (SVG phủ màn hình) chỉ dùng cho chế độ X-quang.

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
3b. **Bản đồ bối cảnh (luật 17):** `node "$R" <phim.js> bando` → đọc `<phim>.bando.md/png`, chỉnh vị trí người/đích tay chân theo toạ độ rồi mới chạy check.
4. **Ảnh tĩnh nhịp chính** (nếu cần soi kỹ): `node "$R" <phim.js> stills <thư mục> 0.5 1.8 3.2`.
   - Nghi lỗi viền thì bật `DBG=1` để xem lớp ID.
5. **Render:** `node "$R" <phim.js> video <out-v1.mp4>`.
   - Lệnh tự chạy lại vòng 1 và **từ chối khi còn LỖI**.
   - **Quy trình 3 tốc độ (chốt 09/12, đo trên s04 35 s):**
     - **Nháp duyệt (D):** `NHAP=1 node "$R" <phim.js> video <tên>-nhap.mp4` → 960×540, 15 khung/s, SS=1: **26 s** thay vì 94 s bản đẹp (trước tối ưu viền: 30 s / 142 s). Gửi người dùng duyệt bản nháp trước; chỉ render bản đẹp khi đã chốt.
     - **Bản đẹp:** `node "$R" <phim.js> video <out.mp4>` (SS=2 mặc định, keyframe mỗi 1 s, ghi kèm `<out>.render.json`).
     - **Sửa góp ý (A):** `node "$R" <phim.js> sua <out.mp4> <t0> <t1>` → chỉ render lại đoạn t0–t1 (nới ra keyframe gần nhất, ≤ 1 s mỗi bên) rồi nối vào video cũ không nén lại; ngoài đoạn sửa giống hệt từng điểm ảnh. Sửa 1 s: **26 s** thay vì 142 s (5,5×). Bản cũ lưu `.truoc-sua.mp4`; số khung lệch thì tự từ chối, không thay video. Sửa làm đổi độ dài phim → render lại cả cảnh.
     - Sau khi sửa cảnh: ghép lại phần/bản đầy đủ bằng ffmpeg concat (-c copy) như cũ, không render lại cảnh khác.
   - **Shader viền tối ưu (09/12 tối):** bản đồ "ô gần mép" (lượt dò mép rẻ → ô 4×4 → nới bằng bán kính nét) → shader viền chỉ chạy đầy đủ gần mép. Viền chiếm ~60% thời gian GPU; nay s04 cả cảnh **94 s thay vì 142 s** (1,5×), nháp 26 s. Hình gần như y hệt (lệch ~10 điểm ảnh/khung trong 2 triệu, không thấy). So lại cách cũ: `PM=old`; xem bản đồ ô: `PM=tiles` (đỏ = chạy shader đầy đủ).
   - Thông số chung: `SS=2 JOBS=2` (chốt 09/12): nhanh ~1,7× so với ss 3, viền và chi tiết như cũ (SSIM 0,98). Đo lại: nút cổ chai là GPU (siêu lấy mẫu + shader viền ~88 ms/khung ở SS 2); khâu chụp CDP chỉ ~8 ms phụ trội (đo lại 09/12, 1 luồng).
     - Bản nháp xem nhanh: `SS=1` (~2,4×, viền hơi thô). Tăng `JOBS` > 2 không nhanh hơn. Ảnh chụp mặc định JPEG q95 (`CAP=png` để về PNG).
     - Mỗi cảnh 1 file, render riêng → góp ý cảnh nào chỉ render lại cảnh đó rồi ghép lại (~2,5–3,5 s render cho 1 s phim).
6. **Ghép** nhiều cảnh và thêm âm thanh bằng ffmpeg. Giọng đọc và nhạc theo luật kênh.
7. **Lưu và ghi sổ:**
   - Video, `.duyet.md` và ảnh tổng để trong thư mục video.
   - Thêm 1 dòng vào `INDEX.md`.
   - Chép bản xem thử ra `~/Downloads` nếu người dùng muốn xem.

## Tra cứu

- `references/api.md`: `S`, `person()`, tay (FK/IK/hướng bàn tay), chân, tư thế bàn tay, nét mặt, bối cảnh, máy quay.
- `references/kiem-duyet.md`: quy trình kiểm duyệt 3 vòng, toàn bộ luật LỖI/cảnh báo, checklist duyệt mắt.
- `references/ngon-ngu-dung.md`: nhịp, cỡ cảnh, góc máy, di máy, hiệu ứng giải thích (rút từ u7, u8).
- `references/net-phan.md`: 4 kiểu nét phấn u7, cách máy quay phục vụ nét phấn, công thức code.
- `references/loi-da-gap.md`: các lỗi đã gặp và cách sửa. Đọc khi hình có vấn đề.

## Cấu trúc engine

| File | Việc |
|---|---|
| `engine/studio.js` | `createStudio()`: renderer, ánh sáng, toon 4 bậc, `PROP` v8, `person()`, mặt 2D, tiện ích thời gian |
| `engine/limbs.js` | ống tay/chân liền (fillet, mỏm khuỷu/gối, cổ tay áo), bàn tay 5 ngón, giày, IK, va chạm |
| `engine/outline.js` | viền mực hậu kỳ: gãy độ sâu + ranh giới ID phần, siêu lấy mẫu 2× (`studio.ss` 3 cho bản mượt), nét lọn tóc theo `userData.sub`, nét nhân vật 6,5 px mảnh dần theo khoảng cách, nét bối cảnh 2,6 px |
| `engine/world.js` | `backdrop` / `paintTex` (ảnh Codex), `sky`, `ground`, `village`, `house`, `tree`, `rock`, `gate(text)`, `glowOrb`; đạo cụ `crate`, `barrel`, `fence`, `bush`, `lampPost`, `bench`, `flowers`, `stall`; `scatter` (rải tránh chỗ người), `groundDetail` (cỏ, đá lát, vũng nước) |
| `engine/camera.js` | `frameOf(p, cỡ, {side, height})`, `ots(A, B)`, `twoShot(A, B)`, `at(pos, look)`, `cameraTrack(S, t, shots)` (cắt cảnh + di máy + rung tay + xoay quanh); góc u7: `push`, `drift`, `thirds`, `trackSide`, `insert`, `eyes`, `topDown`, `groundLow`, `followThrow` |
| `engine/chalk.js` | nét phấn u7 trong cảnh 3D: `chalkShape` (draw/appear), `fromTrail`, `chalkMorph`, `chalkDecal` + `chalkText`/`chalkStroke`; cũ: `chalkOverlay` (X-quang), `chalkRing3D`, `chalkLine3D`, `impactFlash` |
| `engine/fighter.js` | nhân vật tỷ lệ người thật (võ sĩ tóc vàng, `fighter(S, VOSI)`), thân trần loft + texture cơ, quần thụng nếp vải, mặt anime 5 biểu cảm, tóc sau trễ pha |
| `engine/vo-thuat.js` | diễn võ pose-to-pose: `sample(KATA, t)` + `applyPose()`; mẫu bài quyền đầy đủ: `nhan-vat/vo-si/vo-si-chuyen-dong.js` |
| `engine/boot.js` | nạp phim, `renderFrame`, `__check` (luật kiểm duyệt), `__stats` |
| `engine/render.mjs` | `check` / `duyet` / `stills` / `video` (video bị chặn khi còn LỖI) |

Công cụ: `tools/codex-anh.sh` (tạo ảnh bối cảnh bằng Codex CLI).

Cần Three.js r170 và playwright-core trong `/Users/user/lemo-opuscar/node_modules`.

Bản gốc phát triển: `../u8-tai-dung/threejs/` (cùng thư mục If do) (lịch sử v1–v8 trong `phan-tich-u8.md`).
