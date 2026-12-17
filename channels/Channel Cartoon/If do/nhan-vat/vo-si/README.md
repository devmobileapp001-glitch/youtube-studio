---
ngày: 2026-12-10
loại: thiết kế nhân vật (Three.js toon)
nguồn: ảnh character sheet người dùng gửi trong chat 10/12/2026 (chưa lưu file gốc — cần chép vào assets/ref-vo-si-sheet.jpg)
tags: vo-si, fighter, toc-vang, vo-thuat, three.js
tóm tắt: Võ sĩ tóc vàng cởi trần quần thụng đỏ, tỷ lệ người thật ~7 đầu, có đi bộ + bài quyền pose-to-pose
---
# VÕ SĨ TÓC VÀNG (đang dùng v10 — Three.js 3D tóc ngắn gọn, mặt vẽ sắc nét)

## Thiết kế (bám ảnh mẫu)
- Tóc vàng `#f5d667`, mái bằng dày che mày, tóc mai ôm má, tóc sau dài chấm vai (có chuyển động phụ trễ pha).
- Mắt hổ phách, mí trên dày xếch kiểu anime, cằm V vừa.
- Cởi trần, cơ ngực/bụng 6 múi/lưng vẽ bằng texture, băng quấn trắng nửa cẳng tay, nắm đấm to.
- Quần thụng đỏ `#a81c1f` có nếp, đai đỏ sẫm, túm gấu, quấn cổ chân màu kem, giày vải nâu sẫm.
- Biểu cảm `setFace({ mood })`: `calm` · `angry` · `shout` · `grit` (nghiến răng) · `glow` (mắt phát sáng), cùng `blink` và `look`.

## Code
- Nhân vật: `dung-phim-toon-threejs/engine/fighter.js` → `fighter(S, { ...VOSI })`. Giao diện giống `S.person()` nên `walkStep` dùng được.
- Diễn võ: `engine/vo-thuat.js` → `sample(KATA, t)` + `applyPose(S, p, P, t)`; khoá tư thế có `b/fR/fL/aR/aL/h/face/r`, ease `snap|back|smooth`.
- `limbs.js` có thêm tuỳ chọn `ringMod/colorMod` (nếp vải theo góc), mặc định tắt nên nhân vật cũ giữ nguyên.

## Sản phẩm
| File | Nội dung |
|---|---|
| `vo-si-sheet.js` → `vo-si-sheet-v1.jpg` | 4 góc toàn thân + 4 biểu cảm |
| `vo-si-chuyen-dong.js` → `vo-si-chuyen-dong-v1.mp4` | 16,8 s, 1280×720: đi bộ → chào quyền → mã bộ đấm liên hoàn → cung bộ gạt + đấm nghịch → co gối đá tống → thủ thế → hạ bộ chống tay → lướt tới → xoay người đá ngang → song quyền → thu quyền chào |

Kiểm duyệt vòng 1: CHECK OK. Còn để ngỏ: chưa có tên nhân vật, chưa có âm thanh, khung ngang 16:9 (đổi 9:16 khi đưa vào phim).

## v2 — 2026-12-10: đầu ngắn hơn, to hơn, chi tiết hơn
- Đầu ngắn lại: cằm bớt kéo dài (`y *= 1 + 0.12k`, trước là 0.3), đỉnh đầu dẹt hơn (×0.98). Nét mặt nửa dưới co theo (×0.86).
- Đầu to hơn: `DIMS.headK` từ 1.18 lên 1.3, `headCY` từ 0.165 xuống 0.142 để cằm vẫn khớp cổ.
- Chi tiết thêm:
  - mắt: vân mống mắt, vành sáng, bóng mí, 2 điểm sáng, đuôi mi vuốt, bọng dưới mắt;
  - mặt: gò má, sống mũi, lỗ mũi, môi dưới, hõm cằm, khóe miệng;
  - tóc: mái có 9 lọn (trước là 7), mỗi lọn 7 sợi vẽ (trước là 3).
- Miệng hét được thu nhỏ cho vừa cằm mới.
- Kết quả: `vo-si-sheet-v2.jpg`, `vo-si-chuyen-dong-v2.mp4`, ảnh lẻ trong `sheet-v5/`. Bản v1 vẫn giữ nguyên.

## v3 — 2026-12-10: cổ ngắn hơn, đầu to hơn nữa
- Cổ ngắn hơn 7,5 cm: `neckY` từ 2.04 xuống 1.965, đỉnh thân thu về 2.05.
- Đầu to hơn: `headK` từ 1.3 lên 1.62, to hơn khoảng 37% so với v1.
- Hạ tay thủ thế (`guardR/L` trong `vo-thuat.js`) để nắm đấm không che mặt khi đầu to.
- Kết quả: `vo-si-sheet-v3.jpg`, `vo-si-chuyen-dong-v3.mp4`, ảnh lẻ trong `sheet-v6/`.

## v4 — 2026-12-10: mặt thon, mái rẽ 2 bên và phồng
- Mặt thon ngang: toàn bộ khối đầu `x *= 0.9`. UV mặt bù lại để mắt không bị lệch, tai dịch vào trong (0.81).
- Mái rẽ sang 2 bên: ngọn lọn tỏa ra `az*1.3 ± 0.08` và cong mạnh hơn (`curl i*0.02`); lọn ở hai bên rủ thấp hơn.
- Mái phồng hơn: độ phồng lọn tăng từ 1.16 lên 1.22, nắp tóc từ 1.075 lên 1.1.
- Kết quả: `vo-si-sheet-v4.jpg`, `vo-si-chuyen-dong-v4.mp4`, ảnh lẻ trong `sheet-v7/`.

## v5 — 2026-12-10: tóc mái và mặt theo ảnh mẫu đầu tóc
- Ảnh mẫu: `dung-phim-toon-threejs/assets/ref-vo-si-dau-toc.png`, tóc vàng mái rẽ ngôi giữa, 6 góc mặt.
- Tóc mái:
  - Bỏ mái bằng, thay bằng mái rẽ ngôi giữa: mỗi bên 6 lọn nhọn tỏa ra từ ngôi.
  - Lọn trên mắt dừng ngang mí, lọn ngoài rủ xuống má.
  - Mỗi bên có 1 sợi mảnh rủ giữa hai mắt.
- Tóc mai: 3 lọn dài phủ má, quá cằm, tới vai. Lớp tóc trên đỉnh phồng hơn.
- Mặt:
  - Cằm nhọn chữ V (`x *= 1 - 0.44k^1.5`, `y *= 1 + 0.2k`).
  - Mắt to hơn (w 0.24, h 0.135, tròng 0.112).
  - Mày mảnh và cong, miệng nhỏ hơn.
- Kết quả: `vo-si-sheet-v5.jpg`, `vo-si-chuyen-dong-v5.mp4`, ảnh lẻ trong `sheet-v8/`.

## v6 — 2026-12-10: làm lại tóc và mặt cho sát ảnh mẫu
- Người dùng góp ý: mái chưa giống, mặt chưa giống, mặt không cần quá chữ V.
- Tóc:
  - Màu sáng hơn (0xf8dc7c, vùng tối 0xe3b24a).
  - Vệt bóng dạng răng cưa thay cho đốm tròn; mỗi lọn còn 3 sợi vẽ nhạt.
  - Mái: mỗi bên 4 lọn rộng cong vòm từ ngôi giữa, thêm 1 sợi mảnh rủ giữa hai mắt.
  - Rèm tóc: mỗi bên 6 lọn rộng, vòng qua thái dương rồi rủ thẳng quá vai, ngọn so le loe ra ngoài.
  - Nắp tóc to hơn (1.19), bỏ 2 sợi dựng trên đỉnh, tóc sau đẩy ra ngoài cho đỉnh đầu phồng.
- Mặt:
  - Cằm bớt nhọn (`x *= 1 - 0.34k^1.4`), mặt thon ngang 0.85.
  - Mắt to hơn (w 0.27, h 0.155, tròng 0.13).
  - Bỏ các nét làm mặt già (gò má, bọng mắt, lỗ mũi, khóe miệng, hõm cằm).
- Kết quả: `vo-si-sheet-v6.jpg`, `vo-si-so-sanh-v6.jpg` (đặt cạnh ảnh mẫu), `vo-si-chuyen-dong-v6.mp4`, ảnh lẻ trong `sheet-v9/`.

## v7 — 2026-12-10: tóc 2 bên ôm vào mặt, ngắn hơn, cằm tròn
- Người dùng góp ý: không cần cằm chữ V; quan trọng là tóc 2 bên hơi ôm vào khuôn mặt; tóc 2 bên ngắn lại một chút.
- Cằm tròn mềm trở lại (`x *= 1 - 0.2k^2`, `y *= 1 + 0.12k`).
- Rèm tóc có thêm tham số `hug`:
  - 2 lọn trước (hug 1 và 0.75) ôm sát má, ngọn chụm về phía cằm.
  - Lọn sau vẫn rủ thẳng.
  - Lọn mái ngoài dài xuống ngang má (el -0.55).
- Tóc 2 bên ngắn khoảng 15%: lọn trước tới cằm, lọn sau tới vai.
- Kết quả: `vo-si-sheet-v7.jpg`, `vo-si-so-sanh-v7.jpg`, `vo-si-chuyen-dong-v7.mp4`, ảnh lẻ trong `sheet-v10/`.

## v8 — 2026-12-10: đầu vẽ 2D lấy thẳng từ ảnh mẫu (giống 100%)
- Người dùng chọn hướng "Tóc vẽ 2D theo góc" sau 4 lần sửa tóc 3D vẫn chưa giống.
- Cắt 6 hình đầu từ ảnh mẫu `assets/ref-vo-si-dau-toc.png` vào `assets/vo-si-dau/`:
  - các hình: front, side, back, angry, shout, closed;
  - kèm `meta.json` ghi điểm neo cằm;
  - script cắt: `vo-si-dau/cat-tu-anh-mau.py`, chạy bằng `python3 -I cat-tu-anh-mau.py ref.png vo-si-dau`. Script tự bỏ nền trắng, bỏ áo và cổ dưới cằm, chỉ giữ tóc.
- `fighter.js`:
  - `taiDauVoSi(S)` nạp các hình đầu (async); gọi `fighter(S, { dau2d })` để dùng. Khi có `dau2d`, đầu và tóc 3D bị ẩn.
  - Mỗi khung hình `orientDau()` đo góc giữa hướng mặt và máy quay để chọn hình:
    - < 24°: front, hoặc angry, shout, closed theo biểu cảm;
    - 24–60°: 3/4, dùng angry hoặc shout;
    - 60–126°: side;
    - > 126°: back.
  - Tấm hình quay về máy quay và lật trái/phải theo phía máy quay.
  - Biểu cảm: calm → front; angry/grit → angry; shout → shout; nháy mắt → closed; glow → front cộng quầng sáng ở 2 mắt.
- Hạn chế: khi xoay đầu, hình đổi theo từng nấc, không xoay mượt. Tóc sau không còn đung đưa.
- Kết quả: `vo-si-sheet-v8.jpg`, `vo-si-so-sanh-v8.jpg`, `vo-si-chuyen-dong-v8.mp4`, ảnh lẻ trong `sheet-v11/`.

## v9 — 2026-12-10: quay lại vẽ đầu bằng code Three.js, tóc thành mảng lớn
- Người dùng không muốn dán ảnh (v8): đầu phải vẽ bằng code Three.js. Hai file phim đã bỏ `dau2d`; ảnh trong `assets/vo-si-dau/` không còn dùng.
- Tóc làm lại theo ảnh mẫu:
  - Gom lọn theo mảng (`grp`: mái giữa 210, mái trái/phải 211/212, rèm trái/phải 213/214, tóc sau 215). Viền chỉ kẻ ở mép chồng lớp, nên tóc thành mảng mượt, không còn như từng sợi.
  - Mái: 1 lọn giữa rủ giữa hai mắt; mỗi bên 3 mảng rộng (0.3–0.4) quét chéo che góc trán.
  - Rèm: mỗi bên 5 mảng rộng (0.36–0.44); 2 mảng trước ôm má.
  - Vệt bóng là các mảnh dài nhọn hai đầu, xếp so le như ảnh mẫu; có nét sợi mảnh màu nâu. Nắp tóc 1.13 để lọn không đâm xuyên lởm chởm.
  - Ngọn tóc bớt mảnh (`taper` mũ 0.45). Tóc sau ngắn lại, tới bả vai.
- Kết quả: `vo-si-sheet-v9.jpg`, `vo-si-so-sanh-v9.jpg`, `vo-si-chuyen-dong-v9.mp4`, ảnh lẻ trong `sheet-v12/`.

## v10 — 2026-12-10: vẽ lại mặt & tóc sát ảnh mẫu 100%, tóc cắt ngắn gọn hơn
- Khuôn mặt & khối đầu (`fighter.js`):
  - Tỷ lệ mặt đầy đặn mềm ở má rồi vát chữ V gọn gàng ở cằm (`x *= 0.89`, `y *= 1 + 0.04k`), bổ sung chóp mũi và đường môi/cằm 3D tinh tế cho góc 3/4 và góc nghiêng.
  - Đôi mắt sắc lạnh hạnh nhân đúng ảnh mẫu: mí trên vẽ bằng khối fill đen dày vuốt cánh đuôi nhọn dài, mí dưới mảnh thoáng, tròng mắt hổ phách chuyển sắc bị mí trên che ~20%, 2 đốm sáng trắng + vành sáng mật ong đáy tròng.
  - Lông mày thẳng, xếch nhẹ xuống phía sống mũi ngay cả khi `calm`; mũi chỉ 1 nét mảnh + bóng giọt nhỏ; miệng `calm` gọn thanh thoát, miệng `shout` bo mềm vừa vặn.
  - Màu da sáng dịu hơn (`0xfadcc4`), tóc vàng rơm tươi (`0xfbe184`).
- Mái tóc 3D (bám sát cấu trúc ảnh mẫu, cắt ngắn gọn trên vai):
  - Đỉnh đầu vòm tròn đầy đặn, bỏ hoàn toàn lỗi lõm chữ M ở đỉnh.
  - Gom cùng `sub = 210` cho toàn khối tóc → loại bỏ 100% viền răng cưa Z-fighting; ranh giới giữa các lọn vẽ bằng nét mảnh nâu sẫm mượt trên texture.
  - Vệt sáng angel-ring nằm gọn ở vòng cung 1/3 trên đầu (không chạy dọc xuống má/cằm).
  - Mái trước: lọn giữa hình cánh hoa dừng ngay giữa lông mày, 2 lọn bên rủ sát mí tạo khe V nhỏ gọn, sợi tỉa tầng cong mềm ngoài thái dương.
  - Rèm hai bên & tóc sau: giữ cặp lọn mai thanh mảnh ôm sát má chụm về cằm, cắt ngắn gọn lớp tóc rèm và tóc sau lên ngang cổ/chớm trên vai.
- Kết quả: `vo-si-sheet-v10.jpg`, `vo-si-so-sanh-v10.jpg`, ảnh lẻ trong `sheet-v16/`.

## v11 — 2026-12-10: thêm sợi tóc tẻ rối tự nhiên trên đỉnh + phần tóc dài sau lưng
- Đỉnh đầu & thái dương (`fighter.js`):
  - Thêm 4 sợi tóc con tẻ cong mềm hơi rối trên đỉnh đầu (ahoge & sợi tẻ hai bên/sau đỉnh) + 1 sợi mái phụ bất đối xứng nhẹ và 2 sợi tỉa bay nhẹ ngoài thái dương → tự nhiên, hết cảm giác trơn phẳng.
- Tóc sau lưng (`backG`):
  - Chia 2 tầng: tầng trên ngắn tỉa bồng ôm gáy + tầng dưới dài xuống lưng trên/giữa lưng, tỉa nhiều ngọn so le mềm mại ôm gần lưng (vẫn đung đưa theo lò xo khi di chuyển).
- Kết quả: `vo-si-sheet-v11.jpg`, `vo-si-so-sanh-v11.jpg`, ảnh lẻ trong `sheet-v17/`.

## v12 — 2026-12-10: dựng toàn bộ khuôn mặt 3D thật (mắt, mí, mày, mũi, môi, miệng, tai 3D)
- Khối đầu điêu khắc 3D độ phân giải cao (`112×84` segments, hàm `sculptHead` trong `fighter.js`):
  - Khoét hốc mắt lõm 3D, nâng cung mày, gò má đầy mềm, sống mũi vươn ra chóp mũi nhọn anime 3D rõ nét kèm cánh mũi tinh tế.
  - Điêu khắc nhân trung, gờ môi trên/dưới, hõm cằm và chóp cằm V bo mềm; tai 3D có vành tai (helix) và hốc tai (concha).
- Đôi mắt & lông mày 3D thật (`face3d`):
  - Mảng mắt 3D hình hạnh nhân cong lồi nằm gọn trong hốc mắt (không dán bẹt 2D, không có bọng mắt thừa), tròng hổ phách 4 tầng chuyển sắc + vân tia + 2 đốm sáng + vành sáng mật ong.
  - Hàng mi trên 3D dày sắc vuốt cánh đuôi nhọn, mi dưới 3D mảnh, nếp mí 3D, mắt nhắm 3D.
  - Lông mày 3D nổi khối ôm cung mày (xoay & hạ thấp thật khi `angry`/`shout`/`grit`, kèm nếp nhíu mày 3D).
- Miệng 3D thật (`mouthG`):
  - `calm`/`angry`: rãnh môi 3D và nét bóng môi dưới ôm khít khối môi.
  - `shout`: khoang miệng 3D có chiều sâu + hàm răng trên 3D cong + lưỡi 3D nổi bên trong + vành môi 3D.
  - `grit`: hàm răng nghiến 3D cong ôm môi + rãnh chia răng + vành môi 3D.
- Kết quả: `vo-si-sheet-v12.jpg`, `vo-si-so-sanh-v12.jpg`, ảnh lẻ trong `sheet-v19/`.

## v13 — 2026-12-10: tinh chỉnh chi tiết mũi, môi 3D & đường profile nhìn ngang 90° chuẩn ảnh mẫu
- Góc nhìn ngang 90° (`vo-si-sheet.js` thêm khung cận mặt `t = 5.5` quay ngang 90°):
  - Dịch lọn mai chính (`az = 1.12`, thanh mảnh) lùi ngay trước tai và các lớp rèm sau ra sau tai → lộ trọn khuôn mặt, mắt, mũi, môi, cằm & đường hàm khi nhìn ngang 90° (không bị tóc che mặt như trước).
  - Bù phẳng đường profile mặt dưới (`lowerFaceLift`) giúp đường từ nhân trung → môi trên → rãnh môi → môi dưới → hõm cằm → chóp cằm thẳng gọn chuẩn anime (hết lỗi thụt cằm).
- Mũi & môi 3D chi tiết hơn (`fighter.js`):
  - Gốc mũi lõm nhẹ (nasion), sống mũi thẳng thanh thoát vươn ra chóp mũi nhọn vừa phải, cánh mũi mềm + 2 chấm lỗ mũi tinh tế.
  - Môi trên có cung Cupid nhẹ, rãnh môi 3D uốn cong kèm 2 chấm khóe miệng sâu, môi dưới đầy mềm có sắc hồng dịu & bóng dưới môi; miệng `shout` 3D cân đối gọn gàng hơn.
- Kết quả: `vo-si-sheet-v13.jpg`, `vo-si-so-sanh-v13.jpg` (so sánh đủ 3 góc: chính diện 0°, nhìn ngang 90°, 3/4 shout), ảnh lẻ trong `sheet-v21/`.

## v14 — 2026-12-10: giữ nguyên mặt & tóc chính diện v12, chỉ giữ phần mũi & miệng 3D sắc nét ở góc nghiêng
- Khôi phục 100% tỷ lệ khuôn mặt, đường nét chính diện tinh tế (mũi bóng giọt mảnh, miệng ngậm gọn) và dáng tóc ôm má chính diện của v12.
- Giữ nguyên phần điêu khắc mũi, môi trên/dưới và đường cằm thẳng gọn (`lowerFaceLift`) ở góc nghiêng 90° & 3/4, đồng thời thu nhẹ trục Z của rèm tóc để góc nghiêng vẫn lộ rõ mũi, môi và cằm mà không làm hẹp tóc chính diện.
- Kết quả: `vo-si-sheet-v14.jpg`, `vo-si-so-sanh-v14.jpg`, ảnh lẻ trong `sheet-v22/`.

## v15 — 2026-12-10: chuẩn hóa đường nét khuôn mặt & tóc ở góc nhìn ngang 90° (giữ nguyên chính diện v12)
- Đường nét mặt nhìn ngang 90° (`fighter.js`):
  - Giảm độ nhô môi trên/dưới về mức thanh mảnh chuẩn anime (hết cảm giác vẩu môi), sống mũi thẳng vát sắc → chóp mũi nhọn thanh gọn, gầm cằm vát thẳng chéo lên tai.
- Mái tóc nhìn ngang 90° (tách trục Z giải phẫu, giữ nguyên X,Y chính diện):
  - Lọn mai chính mảnh gọn ngay trước tai (`z = 0.20..0.26`), các lớp rèm sau chuyển mượt ra sau tai (`z = -0.06..-0.74`) → nhìn ngang 90° lộ trọn mắt, lông mày, gò má, mũi, môi và cằm như ảnh mẫu, còn chính diện vẫn giữ nguyên độ ôm má của v12.
  - Sợi tóc con trên đỉnh uốn xuôi mềm theo vòm đầu.
- Kết quả: `vo-si-sheet-v15.jpg`, `vo-si-so-sanh-v15.jpg`, ảnh lẻ trong `sheet-v23/`.

## v16 — 2026-12-10: chuẩn hóa tỷ lệ hộp sọ, đường hàm, mũi & miệng (tỷ lệ vàng 1:2) ở góc nhìn ngang 90°
- Khối đầu & đường hàm (`fighter.js`, sau khi kiểm tra bằng ảnh đầu trọc `vo-si-dau-troc.jpg`):
  - Thu gọn hộp sọ sau (`z < 0` nhân `0.94`) về đúng tỷ lệ chiều sâu đầu anime.
  - Vát gọn gầm cằm (`underChin`) thẳng chếch lên dưới tai, bỏ sạch nọng cằm khi nhìn ngang 90°; làm gọn tai 3D (bỏ chấm vành lòi).
- Tỷ lệ mũi & miệng góc nghiêng:
  - Nâng vị trí miệng lên tỷ lệ vàng `ny = -0.58` (đoạn mũi→miệng chiếm 1/3, đoạn miệng→cằm chiếm 2/3), sống mũi thẳng vát sắc tới chóp mũi ở `ny = -0.335`, môi thanh gọn và chóp cằm sắc nét.
- Kết quả: `vo-si-sheet-v16.jpg`, `vo-si-so-sanh-v16.jpg`, ảnh lẻ trong `sheet-v24/`.

## v17 — 2026-12-10: áp dụng kỹ thuật vẽ mặt & tóc 3D cel-shading sắc cạnh từ video mẫu `u7 niw.mp4`
- Học từ cận mặt nhân vật 3D toon trong `/Users/user/Downloads/Video Mẫu/u7 niw.mp4` (lực sĩ & học viên ở 00:08, 01:00, 01:13, 01:38):
  - **Cel-shading 3 bậc sắc cạnh (`celGrad` dùng `NearestFilter`)** cho đầu, mặt, tai và tóc → tạo bóng đổ ranh giới cứng theo đúng mặt phẳng khối (sống mũi, hốc mắt, gò má, hàm dưới).
  - **Điêu khắc khối mặt phẳng (planar planes)**: gọt phẳng nhẹ thái dương & trán, dựng sống mũi tiết diện lăng trụ tam giác (`nosePrism`) để 2 sườn mũi tự bắt bóng cel sắc cạnh, vát sắc gầm cằm lên góc hàm.
  - **Tóc lì (matte cel) + nét mực nâu sẫm vẽ tay**: giảm độ bóng nhựa, tăng nét mực chia lọn dứt khoát như nhân vật trong `u7 niw.mp4`; tai 3D có nét vẽ vành tai bên trong.
- Kết quả: `vo-si-sheet-v17.jpg`, `vo-si-so-sanh-v17.jpg`, ảnh lẻ trong `sheet-v25/`.

## v18 — 2026-12-11: chỉnh lại miệng & kiểu tóc ở góc xoay ngang 90° sạch mượt hơn
- Miệng góc xoay ngang 90° (`fighter.js`):
  - Giảm độ lồi lõm môi/cằm về mức thanh gọn chuẩn anime (bỏ hiệu ứng gợn sóng nhiều nấc ở góc nghiêng), kéo rãnh miệng sắc gọn ăn nhẹ về 2 khóe để nhìn ngang thấy rõ nét miệng mảnh như ảnh mẫu.
- Kiểu tóc góc xoay ngang 90°:
  - Bỏ mảng tô bệt tối nửa phải trong `hairTexOf` (xóa sạch vết tam giác nâu sẫm lộ ở vùng tai khi nhìn ngang; bóng đổ hoàn toàn do cel-shading 3 bậc đảm nhiệm).
  - Uốn xuôi các sợi tóc con trên đỉnh đầu (hết mẩu dựng vuông góc khi nhìn ngang); cho lọn mai mảnh rủ gọn trước tai và các tầng tóc sau vòng qua sau tai vát chéo ra sau gáy.
- Kết quả: `vo-si-sheet-v18.jpg`, `vo-si-so-sanh-v18.jpg`, ảnh lẻ trong `sheet-v26/`.

## Lùi về v8 — 2026-12-11
- Theo yêu cầu người dùng, bật lại chế độ đầu vẽ 2D của **v8** (`taiDauVoSi(S)` + `fighter(S, { dau2d })`) trong cả `vo-si-sheet.js` và `vo-si-chuyen-dong.js`.
- Sản phẩm v8 sẵn có: `vo-si-sheet-v8.jpg`, `vo-si-so-sanh-v8.jpg`, `vo-si-chuyen-dong-v8.mp4`.

## Chuyển sang v10 — 2026-12-11
- Theo yêu cầu người dùng, khôi phục toàn bộ phần đầu, mặt và tóc trong `fighter.js` về đúng bản **v10**, đồng thời bỏ `dau2d` trong `vo-si-sheet.js` và `vo-si-chuyen-dong.js`.
- Sản phẩm v10: `vo-si-sheet-v10.jpg`, `vo-si-so-sanh-v10.jpg`, ảnh lẻ trong `sheet-v16/`.

## Dọn dẹp — 2026-12-11: chỉ giữ v12
- Người dùng chọn giữ bản v12, xoá mọi bản khác.
- Còn lại: `vo-si-sheet-v12.jpg`, `vo-si-so-sanh-v12.jpg`, ảnh lẻ `sheet-v19/` (của v12), 2 file phim `vo-si-sheet.js`, `vo-si-chuyen-dong.js`.
- Đã chuyển vào Thùng rác (`~/.Trash/vo-si-da-xoa-2026-12-11/`, khôi phục được): sheet/so-sánh v1–v11 + v13–v18, video v1–v9, `vo-si-dau-troc.jpg`, các thư mục ảnh lẻ khác, bản chép trong Downloads.
- Lưu ý: code `engine/fighter.js` hiện là trạng thái v18 (không có bản sao code đúng v12). Các mục v13–v18 phía trên chỉ còn là ghi chép lịch sử.

## v19 — 2026-12-11: tóc phồng ra 2 bên (theo bản giữ lại v12)
- `fighter.js`: các lọn rèm 2 bên xòe rộng ở thái dương và phần ngọn (`1.36/1.42/1.40` thay cho `1.20/1.13/1.03`, ngọn hất ra `fl` 0.10–0.16); các lọn ôm má (`hug = 1`) giữ nguyên.
- Vòm đầu phồng tròn hơn: chóp mũ tóc nới ngang `capG.scale(1.1, …)`, điểm giữa các lọn rèm đẩy ra bán kính `1.31`; lọn cánh ngoài và tóc sau cũng rộng thêm.
- Kết quả: `vo-si-sheet-v19.jpg`, `vo-si-so-sanh-v19.jpg`, ảnh lẻ trong `sheet-v27/`. Code trước khi sửa: scratchpad `fighter-v18-truoc-phong.js`.

## v20 — 2026-12-11: tóc 2 bên BỚT phồng (sửa lại v19 làm ngược ý)
- v19 hiểu nhầm thành "phồng thêm"; v20 lấy lại code trước v19 rồi thu gọn.
- `fighter.js`: rèm 2 bên rủ thẳng sát mặt (`1.08/1.00/0.92` thay cho `1.20/1.13/1.03`, ngọn hất ra ít `fl × 0.1–0.3`), điểm giữa lọn rèm thu về bán kính `1.19`, thái dương `1.16`; mũ tóc thu ngang `capG.scale(0.97, …)`; lọn cánh ngoài thu vào (`1.16/1.04`). Lọn ôm má giữ nguyên.
- Kết quả: `vo-si-sheet-v20.jpg`, `vo-si-so-sanh-v20.jpg`, ảnh lẻ trong `sheet-v28/`.

## v21 — 2026-12-11: trả lại vài sợi tóc con lơ thơ trên đỉnh (như v12)
- Các sợi này bị uốn rạp/mất từ v15–v18. `fighter.js` thêm lại 4 sợi mảnh (`strandProf`, outline riêng `grp 220–223`): mọc từ đỉnh, vồng lên thấp rồi rủ cong ra 2 bên, sát mép tóc.
- Giữ nguyên tóc 2 bên bớt phồng của v20.
- Kết quả: `vo-si-sheet-v21.jpg`, `vo-si-so-sanh-v21.jpg`, ảnh lẻ trong `sheet-v29/`.

## v22 — 2026-12-11: sợi tóc rối xen kẽ trên mái & 2 bên, trôi theo dòng tóc
- Bỏ 4 sợi dựng trên đỉnh của v21 (người dùng: "không hợp lý").
- `fighter.js` thay bằng 9 sợi mảnh (`strandProf`, outline riêng `grp 220+`), nổi trên mặt tóc:
  - 4 sợi trên mái: từ ngôi chảy xuống trán, vắt chéo qua các lọn mái, so le trái/phải.
  - 5 sợi trên tóc 2 bên: trôi theo rèm tóc xuống ngang hàm, ngọn hất nhẹ ra ngoài (trái 2, phải 3).
- Kết quả: `vo-si-sheet-v22.jpg`, `vo-si-so-sanh-v22.jpg`, ảnh lẻ trong `sheet-v30/`.

## v23 — 2026-12-11: vài sợi chẻ nhẹ ra 2 bên & trên đỉnh (tóc rối nhẹ)
- Bỏ 9 sợi dài chạy trên mặt tóc của v22 (người dùng: "không phải như này").
- `fighter.js` thay bằng 8 sợi NGẮN tách khỏi khối tóc ở viền (outline riêng `grp 220+`, `strandProf` nhọn đầu):
  - 4 sợi trên đỉnh: tách khỏi vòm, vồng rất thấp (bán kính 1.27–1.31) rồi nằm xuống, so le trái/phải, trước/sau.
  - 4 sợi 2 bên (trái 2, phải 2, cao thấp so le): tách khỏi rèm tóc, hất ra ngoài ~0.2 HR rồi rủ xuống.
- Kết quả: `vo-si-sheet-v23.jpg`, `vo-si-so-sanh-v23.jpg`, ảnh lẻ trong `sheet-v31/`.

## v24 — 2026-12-11: ngọn chẻ mọc LIỀN từ khối tóc (hết rời rạc)
- v23 bị chê "rời rạc": sợi có viền riêng, trông như dán thêm.
- `fighter.js`: các sợi chẻ dùng chung nhóm viền `grp = 210` với khối tóc → không có nét ở gốc, chỉ viền phần ngọn tách khỏi bóng tóc. Sợi rộng gốc (0.08–0.09 HR) thuôn nhọn (`strandProf`).
  - 4 sợi trên đỉnh: chạy theo vòm từ ngôi ra, nửa sau nhấc khỏi vòm 0.12–0.17 HR, so le trái/phải.
  - 4 sợi 2 bên (trái 2, phải 2): bám rèm tóc từ thái dương xuống, ngang má ngọn hất ra 0.18–0.26 HR.
- Kết quả: `vo-si-sheet-v24.jpg`, `vo-si-so-sanh-v24.jpg`, ảnh lẻ trong `sheet-v32/`.

## v25 — 2026-12-11: tóc thon gọn ở góc ngang & góc sau
- `fighter.js`:
  - Mũ tóc 1 màu (bỏ nửa tô sẫm `hairShade` trong `hairTexOf('cap')`) → hết vệt sẫm vòng cung sau đầu; mũ tóc thu sâu `capG.scale(0.97, 1.09, 0.98)`.
  - 11 lọn tóc sau mọc sát đỉnh (`el 1.38`, bán kính 1.27) + điểm giữa `Dp(az, 0.78, 1.25)` bám vòm → hết đường nối ngang; ôm sọ (`mid 1.21`) và thuôn dần về gáy (x ngọn `0.62`, z `-0.94`), lọn hẹp hơn (`0.36`).
  - Rèm sau 2 bên thu vào, bỏ hất ngọn (`[1.46…fl 0.04, hug 0.3]`, `[1.74…fl 0, hug 0.25]`).
- Bảng thiết kế thêm hàng 3: cận đầu góc ngang trái, 3/4 sau, sau lưng, ngang phải.
- Kết quả: `vo-si-sheet-v25.jpg`, `vo-si-so-sanh-v25.jpg`, ảnh lẻ trong `sheet-v33/` (góc ngang/sau: `goc-t*.png`).

## v26 — 2026-12-11: cả khối tóc nhỏ gọn thêm 10%
- `fighter.js`: `hairG.scale.set(0.9, 1, 0.9)` — thu 10% bề ngang và chiều sâu toàn bộ tóc (mái, rèm, tóc sau, ngọn chẻ), giữ nguyên chiều dài. Không xuyên mặt/tai ở cả 8 góc đã xem.
- Kết quả: `vo-si-sheet-v26.jpg` (3 hàng: toàn thân, cận mặt, cận góc ngang/sau), `vo-si-so-sanh-v26.jpg`, ảnh lẻ trong `sheet-v34/`.

## CHỐT v26 — 2026-12-11
- Người dùng chốt bản v26, xoá mọi bản khác.
- Còn lại: `vo-si-sheet-v26.jpg`, `vo-si-so-sanh-v26.jpg`, ảnh lẻ `sheet-v34/`, 2 file phim `vo-si-sheet.js`, `vo-si-chuyen-dong.js`, và bản sao code chốt `fighter-chot-v26.js` (= `engine/fighter.js` lúc chốt).
- Đã chuyển vào Thùng rác (`~/.Trash/vo-si-da-xoa-2026-12-11-lan2/`): sheet/so-sánh v12, v19–v25, thư mục ảnh lẻ `sheet-v19`, `sheet-v27…v33`, bản chép trong Downloads.
- Các mục v1–v25 phía trên chỉ còn là ghi chép lịch sử.

## Video v26 — 2026-12-11
- Render lại `vo-si-chuyen-dong.js` với tóc chốt v26: `vo-si-chuyen-dong-v26.mp4` (16,8 s, 504 khung, CHECK OK, 64 s render).

## v27 — 2026-12-11: thêm ngọn chẻ ở 1/3 dưới tóc 2 bên (rối nhẹ phần đuôi)
- Gốc: bản chốt v26 (`fighter-chot-v26.js`).
- `fighter.js`: thêm 8 ngọn chẻ (mỗi bên 4, so le az 0.98–1.85) mọc liền rèm tóc (chung viền `grp 210`), bắt đầu từ khoảng 2/3 đầu trở xuống (y −0.30…−0.50 HR), ngọn hất ra 0.14–0.26 HR, dài tới −0.9…−1.15 HR.
- Kết quả: `vo-si-sheet-v27.jpg`, `vo-si-so-sanh-v27.jpg`, ảnh lẻ `sheet-v35/` (góc ngang/sau: `goc-t*.png`).

## v28 — 2026-12-11: lọn to chỉa ra từ đỉnh xuống + búi tóc dài buộc sau lưng
- Gốc: v27.
- `fighter.js`:
  - 10 LỌN TO (rộng 0.11–0.14 HR, `bigProf`) mọc liền khối tóc (viền chung 210), phân bố không đối xứng: 5 lọn từ đỉnh chạy theo vòm ra thái dương rồi nhấc ngọn 0.18–0.26 HR; 5 lọn từ thái dương xuống đuôi, ngọn hất 0.22–0.34 HR.
  - Ngọn chẻ v27 to bản hơn (0.11), bớt còn 5 ngọn.
  - BÚI TÓC DÀI (`o.ponytail !== false`): dây buộc vòng xuyến màu đai `o.sash` ở sau chẩm (y −0.10 HR, z −1.24 HR) + 3 lọn chính bó lại và 2 sợi tách ở đuôi, rủ ôm sát lưng xuống tới khoảng giữa lưng (−3.35 HR), viền riêng `grp 230/231`.
  - `fineLod()` trong `update()`: các ngọn chẻ/lọn to tự ẩn khi đầu cao < 9% khung hình (nhìn xa chúng chỉ còn nét viền → vệt đen); cận và trung cảnh vẫn hiện.
- Kết quả: `vo-si-sheet-v28.jpg` (hàng 3: ngang trái, 3/4 sau, sau lưng, ngang phải), `vo-si-so-sanh-v28.jpg`, ảnh lẻ `sheet-v36/` (góc: `sheet-v36/goc/`).

## v29 — 2026-12-11: thêm tóc 2 bên + búi tóc dài hơn
- Gốc: v28.
- `fighter.js`:
  - Thêm mỗi bên 3 lọn bản vừa (0.22–0.24 HR) xếp lớp so le trên rèm (az 1.00–1.74, dài 1.18–1.30 HR), ngọn tách nhẹ ra 0.10–0.18 HR → 2 bên dày và rối hơn; thuộc khối chính (không ẩn khi xa).
  - Búi tóc dài từ −3.35 HR lên −4.30 HR (xuống gần đai lưng), thêm 1 điểm uốn để ôm sát lưng; 2 sợi tách đuôi dài 3.55–3.75 HR.
- Kết quả: `vo-si-sheet-v29.jpg` (hàng 3: trung cảnh ngang trái, 3/4 sau, sau lưng, ngang phải — thấy hết chiều dài búi), `vo-si-so-sanh-v29.jpg`, ảnh lẻ `sheet-v37/` (góc: `sheet-v37/goc/`).

## v30 — 2026-12-11: tóc thêm ở GIỮA 2 bên (không phải phía dưới)
- v29 hiểu nhầm thành kéo dài phần dưới; người dùng: "2 bên ở giữa".
- `fighter.js`: 6 lọn v29 đổi thành lọn NGẮN xếp tầng (rộng 0.22–0.24 HR), ngọn dừng và tách ra 0.20–0.26 HR ở ngang mắt–tai–má (y +0.05…−0.42 HR), so le 2 bên. Búi tóc dài giữ như v29.
- Kết quả: `vo-si-sheet-v30.jpg`, `vo-si-so-sanh-v30.jpg`, ảnh lẻ `sheet-v38/` (góc: `sheet-v38/goc/`).

## v31 — 2026-12-11: tóc sau gáy ngắn lên, túm vào búi
- Gốc: v30.
- `fighter.js`: bỏ 11 lọn tóc sau rủ xuống gáy (trong `backG`), thay bằng:
  - 11 lọn từ đỉnh chạy theo vòm sau rồi CHỤM vào dây buộc (`TIE` = (0, −0.10, −1.24) HR), thắt nhỏ dần ở dây (`gatherProf`).
  - 7 lọn chân gáy chải NGƯỢC lên dây buộc (che da đầu dưới búi) → gáy gọn, ngắn.
  - Các lọn này nằm trong `hairG` (không lắc lò xo) để luôn khớp dây buộc; `backG` giờ rỗng.
- Hàng 3 bảng thiết kế: cận đầu ngang trái, 3/4 sau, sau lưng, 3/4 sau-trên phải.
- Kết quả: `vo-si-sheet-v31.jpg`, `vo-si-so-sanh-v31.jpg`, ảnh lẻ `sheet-v39/` (góc: `sheet-v39/goc/`).

## v32 — 2026-12-11: búi tóc dài hơn (tới mông)
- Gốc: v31.
- `fighter.js`: búi tóc từ −4.30 lên −5.70 HR (≈ tới mông, dưới đai lưng); thêm điểm uốn ở −4.0 HR và đuôi vòng ra sau (z −1.34 HR) để không xuyên đai/quần thùng thình; 2 sợi tách đuôi dài 4.8–5.0 HR.
- Hàng 3 bảng thiết kế: trung cảnh ngang trái, 3/4 sau, sau lưng, ngang phải (thấy hết búi).
- Kết quả: `vo-si-sheet-v32.jpg`, `vo-si-so-sanh-v32.jpg`, ảnh lẻ `sheet-v40/` (góc: `sheet-v40/goc/`).

## v33 — 2026-12-11: video chạy · nhảy · bay + sửa thế đòn
- `fighter.js`: búi tóc tách thành nhóm `tailG`, đung đưa theo quán tính đầu (lò xo như tóc sau).
- `vo-si-chuyen-dong.js` (bản lưu `vo-si-chuyen-dong-v33.js`), dài 22,4 s:
  - đi bộ → tăng tốc CHẠY (4,4 m/s, sải 2,4 m, pha tì 36 %, gót đá cao, tay co 90° đánh mạnh, thân ngả 0,3 rad) → hãm dừng;
  - NHẢY: nhún, bật, co gối trên không, xoay 450° đáp mặt về máy, bụi đất lúc bật và lúc đáp;
  - bài quyền đã sửa thế: đấm mã bộ xoay vai vào đòn (ry ±0,38–0,44, thân đổ tới); gạt thấp xoay về bên gạt; đấm nghịch xoay hông 0,5 rad; đá tống ngả thân RA SAU (rx −0,32); ĐÁ NGANG thân ngả NGƯỢC chân đá (rz −0,62), đầu nhìn theo gót;
  - BAY: nhún sâu, ngước trời, nắm đấm phải vút lên, bay tăng tốc lên ~10 m; máy từ trên cao nhìn xuống làng.
- Kiểm tra: `check` sạch (khai báo `groundAt` theo đế giày khi đang trên không).
- Kết quả: `vo-si-chuyen-dong-v33.mp4` (đã chép ~/Downloads).

## FINAL — 2026-12-11
- Chốt: thiết kế v32 (`vo-si-sheet-v32.jpg`, `vo-si-so-sanh-v32.jpg`, `sheet-v40/`) + video v33 (`vo-si-chuyen-dong-v33.mp4`, film `vo-si-chuyen-dong-v33.js`) + code nhân vật `fighter-final-v33.js` (bản sao của `engine/fighter.js` lúc chốt).
- Các bản v26–v31 đã chuyển vào Thùng rác (`~/.Trash/vo-si-da-xoa-2026-12-11-lan3/`); các mục README cũ ở trên chỉ còn là lịch sử.
