---
ngày: 2026-12-08
loại: phân tích video mẫu + dựng lại bằng Three.js
nguồn: /Users/user/Downloads/Video Mẫu/u7 niw.mp4 (1920x1080, 30fps, 14:52, kênh có logo KIKO)
tags: video-mau, boi-canh, nhan-vat, phoi-mau, bong, threejs, toon
tóm tắt: Hoạt hình 3D toon + texture vẽ tay, nhịp cắt 1,53 s/shot; đã dựng lại shot tảng đá 02:40.7–02:43.9 bằng Three.js
---

# Phân tích "u7 niw.mp4"

## 1. Số đo
- 583 shot / 891,9 s → **trung bình 1,53 s, trung vị 1,13 s** (nhanh hơn u4 1,95 s, u5 2,74 s, u3 3,61 s). Mỗi phút 26–49 lần cắt. Danh sách lần cắt: `shots-u7.csv`.
- Shot dài nhất chỉ 6–9 s (cảnh lập cảnh / cảnh tâm trạng). 30 s đầu: 20 lần cắt.
- Mở đầu: "400 pounds of steel, the strongest man at the best sports academy on earth, and your neck." Câu mở có con số, nhân vật đối đầu và mối nguy, đều nằm trong 6 giây đầu.
- Mạch truyện: học viện thể thao → bị lực sĩ đè → bị đày lên làng núi Nhật (bà lão, chó) → tập với tạ 1000 LB, đấm tảng đá → con chó hy sinh (đoạn buồn) → trở lại sân vận động, nâng tạ, thắng → hook sang tập sau. Logo KIKO là thương hiệu của kênh gốc.

## 2. Kỹ thuật hình (cái cần học)
**Nền tảng:** bối cảnh là **3D thật** (camera đẩy/lia có thị sai thật, bóng đổ thật) nhưng **mọi bề mặt phủ texture vẽ tay**. Không có vật liệu PBR bóng loáng. Đây là kiểu "3D vẽ như 2D" (giống Arcane/Spider-Verse bản nhẹ).

| Thành phần | Cách làm trong bản gốc |
|---|---|
| Ánh sáng | 1 mặt trời thấp, xiên từ trái-trước. Toon **3 bậc**: sáng / bán sáng / bóng, ranh giới cứng |
| Màu bóng | **Không bao giờ đen.** Bóng = màu gốc × tím lạnh. Đá sáng `#cab39f` → mặt tối `#564c69`; bóng nhân vật trên đá `#574456`. Tỉ lệ ≈ (0,43; 0,42; 0,66) trong sRGB |
| Bóng đổ | Bóng đổ thật (shadow map), mép hơi mềm. Bóng nhân vật in lên đá là "điểm nhấn kể chuyện" (tay thật và tay bóng chạm nhau). Bóng tre/cây ngoài khung vắt dài qua nền tiền cảnh |
| Viền | Mực nâu tím đậm (không đen tuyền), 2–3 px, chỉ ở **mép khối và cạnh vát**; vết nứt là nét vẽ tay dày có mép sáng vàng |
| Texture | Đá: vân dọc kiểu vệt mưa, mảng địa y vàng chạy dọc vết nứt, rêu xanh chân và đỉnh, bóng lá tre lốm đốm. Đất: cát hồng đào, vệt cào ngang mảnh, cánh hoa rải dưới gốc cây. Mái tranh rêu xanh |
| Bầu trời | Tranh 2D: chuyển sắc tím `#9c6a92` → hồng → đào `#efb79a` sát chân trời; mây tím mép dưới bắt sáng đào; vệt mây mảnh nằm ngang |
| Chiều sâu | 4 lớp: tiền cảnh (đất, cỏ) / trung cảnh (đá, nhân vật, cây) / hậu cảnh (nhà, rừng tre) / xa (núi tím nhạt có sương ấm). Sương ấm làm nhạt núi xa |
| Cây anh đào | Thân/cành 3D tối `#624249` có viền; tán là các chùm hoa vẽ tay thưa, sáng phía nắng `#cd8694`, tối phía khuất `#9b6284`, nhìn xuyên thấy cành |
| Hậu kỳ | Viền tối tím nhẹ, hạt phim, độ tương phản thấp, hơi mờ sương |

**Bảng màu shot hoàng hôn (đo trên khung 02:42):** trời đỉnh `#ac7394`, trời giữa `#ecb69b`, mây `#a57396`, núi `#d7aba5`, cát sáng `#e0b69d`, cát vùng bóng `#bc977e`, đá sáng `#cab39f`, địa y `#bca889`, mặt đá tối `#564c69`, hoa `#cd8694`/`#9b6284`, thân cây `#624249`, đầu nhân vật `#e4e0e9`, quần jeans `#23294c`.

**Nhân vật (của kênh gốc, không dùng lại):** đầu tròn trắng to (~1/4 chiều cao), có lọn tóc xoăn, mặt vẽ phẳng kiểu 2D dán lên khối 3D (mắt, mày, miệng nghiến, má hồng, dấu giận đỏ), áo ba lỗ vàng mù tạt, tay trắng cơ bắp, tạ cổ tay/cổ chân xám, giày tối đế trắng. Nhân vật phụ (lực sĩ, bà lão) vẽ chi tiết kiểu anime/cel nhiều hơn hẳn nhân vật chính. Nhân vật chính đơn giản là để dễ nhận ra và dễ diễn cảm xúc.

**Ngôn ngữ dựng:** cận mặt cảm xúc (mắt, mồ hôi, nước mắt) xen toàn cảnh rất nhanh; cận đạo cụ "1000 LB" nhiều lần như mô-típ; nét trắng vẽ đè lên cảnh 3D để minh hoạ (xe hơi, khung người, chữ "330 LB"); có các phân đoạn đổi tông màu theo cảm xúc (sáng xanh ở sân vận động, hồng tím ở làng, xanh đêm lúc buồn).

## 3. Bản dựng lại bằng Three.js (shot 02:40.7–02:43.9, 3,1 s)
- File: `scene.js` (bối cảnh, ánh sáng, nhân vật, máy quay), `render.mjs` (render 1080p30), `u7-shot-0240-threejs.mp4`, `so-sanh-ban-dung-vs-goc.mp4` (trái: bản dựng, phải: gốc), `so-sanh-t2.6.jpg`.
- Chạy lại: `node render.mjs video out.mp4` hoặc `node render.mjs stills <thư mục> 0.5 2.6`.
- Các kỹ thuật đã làm được: `MeshToonMaterial` + gradientMap 3 bậc; ánh sáng 2 nguồn (nắng ấm `0.83,0.85,0.60` + môi trường tím `0.17,0.15,0.40`, cường độ ×π) để bóng ra tím đúng mã màu gốc (lưu ý: phải tính **trong không gian tuyến tính**: 0,43 sRGB ≈ 0,16 tuyến tính); đá là ExtrudeGeometry vát cạnh, vuốt thon lên đỉnh, có nếp gãy mặt trước; viền mực bằng `LineSegments2` cho khối cứng và inverted hull cho khối tròn; mọi texture vẽ bằng Canvas; bóng nhân vật in lên đá; máy quay đẩy vào ~4%; nhân vật bước 2 bước rồi duỗi tay; cánh hoa rơi; viền tối và hạt phim.
- **Thay đổi có chủ ý:** nhân vật dùng hình người đầu tròn chung chung (bỏ lọn tóc và thiết kế mặt của kênh gốc). Thiết kế nhân vật là tài sản của kênh khác; muốn dùng thật thì thay bằng nhân vật của mình.
- **Còn lệch so với gốc (chưa đạt 100%):** (1) các vệt bóng dài ở tiền cảnh chưa hiện rõ; (2) tán hoa còn dày, thành từng cục; chưa thưa và thoáng như gốc; (3) nhà tranh ở mép trái mới là khối thô, chưa có lồng đèn và đĩa rơm rõ; (4) rừng tre bên trái còn phẳng; (5) chưa có khấc lõm trên đỉnh đá; (6) cử động tay chân còn cứng.

## 4. Bản v2 (2026-12-08, sau góp ý "nhân vật không giống", "bối cảnh không giống")
- **Phát hiện chính:** bản gốc là **lai 2D + 3D**. Đá và mặt đất là khối 3D. Nhân vật, cây anh đào, nhà tranh và rừng tre là **tranh 2D vẽ nét** dán vào cảnh. v1 sai vì dựng tất cả bằng khối 3D (đầu nhân vật bị chia nửa sáng nửa tối, cây thô, đồi thành hình nêm).
- **Máy quay gốc cao khoảng 2,35 đơn vị (cao hơn đầu nhân vật) và nhìn ngang.** Tính ngược từ ảnh: chân nhân vật ở y=852, đường đất ở y≈780. Núi xa nằm dưới tầm mắt vì cảnh đặt trên cao nguyên. v1 đặt máy quay thấp (0,85) nên mặt đất và đường chân trời đều lệch.
- **Cách đặt cho khớp:** mọi lớp 2D đều đặt theo **tọa độ pixel đo trên khung gốc**, chiếu ngược từ màn hình xuống mặt đất (`groundAt`, `billboard` trong `layers2d.js`). Đá đặt theo tâm chân ở pixel 1165×808. Vệt bóng và đường đất cũng dựng từ tọa độ màn hình.
- **Bóng nhân vật trên đá:** dùng thêm một tấm đổ bóng vô hình, đặt song song với mặt đá (để bóng giữ đúng dáng), dời ngang 1,7 và nâng 0,28 để bóng nằm sát tay như bản gốc.
- File: `layers2d.js`, `u7-shot-0240-threejs-v2.mp4`, `so-sanh-v2.mp4`.
- Còn lệch: đỉnh đá chưa có khấc; tán hoa bên phải còn thưa hơn gốc; rừng tre góc trên-trái chưa hiện; mặt cát còn trơn (gốc có nhiều mảng loang và vệt bóng lá); nhân vật chưa có lọn tóc (cố ý bỏ, vì đó là đặc trưng của nhân vật kênh gốc).

## 5. Bản v3 (2026-12-08): vẽ lại tay theo góp ý "cái tay không giống"
- Tay bản gốc dài khoảng 37% chiều cao người, gầy nhưng có cơ: bắp to, cổ tay thon, có nét cơ bên trong (bắp tay, khuỷu, cẳng tay), không lộ khớp tròn.
- Bàn tay hồng nhạt: nắm đấm vuông bo có đốt ngón; tay duỗi thì khép ngón, ngón cái quặp xuống.
- Tạ cổ tay là đai đen to hơn cổ tay, có tấm kim loại. Gốc tay bị dây áo ba lỗ che.
- Tư thế co: khuỷu thấp, nắm đấm ngang vai, tay trông ngắn lại vì chĩa ra sau.
- Hàm `arm()` trong `layers2d.js`: đường bao có độ dày thay đổi, dải tím nhạt cho mặt khuất, nét cơ, đai tạ, 2 kiểu bàn tay.
- File: `u7-shot-0240-threejs-v3.mp4`, `so-sanh-v3.mp4`.

## 6. Bản v4 (2026-12-08): vẽ lại thân + chân "như họa sĩ anime" theo góp ý
- Áo ba lỗ: đường cong Bézier ôm theo thân (ngực ưỡn, bụng, vạt dưới loe), mặt khuất phía lưng tối dần, mép sáng ở bụng, nếp vải, cổ áo khoét. Ngắn khoảng 1 lần đường kính đầu như bản gốc.
- Cổ và vai: cổ có gân, cơ vai lộ giữa cổ và dây áo.
- Quần jeans: đường bao hữu cơ (đùi to, gối nhỏ, gấu hơi loe), đường may sáng dọc ống, nếp sau gối, gấu quần dồn.
- Bước chân: chu kỳ tì đất / bước tới, có tính khớp gối (IK 2 khớp) nên bàn chân bám đất không trượt; chân sau nhón gót, chân trước hạ gót.
- Cổ chân: khe tất trắng, tạ cổ chân to có tấm kim loại và quai, giày thể thao có đế sáng và dây giày.
- File: `u7-shot-0240-threejs-v4.mp4`, `so-sanh-v4.mp4`.

## 7. v5 — vẽ lại cây anh đào (2026-12-08)
Người dùng chê "cây lạ". Lỗi v4: cành là ống thẳng có khớp, hoa là cục bông tròn dồn thành tán bẹt, màu tím nhạt một tông.
Sửa (`paintTree2` trong `layers2d.js`, giữ `paintTree` cũ):
- Khung cành đo trên khung gốc t=1,0 s (toạ độ màn hình): thân to 60 px hơi xoắn, rễ loe; chạc ở y≈630 tách cành trái (lượn lên trái, có nhánh thấp về phía nhà), cành phải chéo lên phải, cành phải thấp chạy song song ngắn.
- Viền mực vẽ cho cả khối cành trước rồi tô đè, để chạc liền, không lộ khớp. Có dải sáng mặt nắng và vân vỏ.
- Hoa: 31 chùm, mỗi chùm tách 4 cụm lệch tâm để mép lởm chởm; nền khối tím hồng, mặt hoa hồng, đỉnh hồng đào; cánh lẻ ở mép, cành con gấp khúc nối từ cành tới chùm và thò khỏi tán.
- Bảng màu hoa: tối #7a3f6e · bóng #ad6290 · giữa #e08aa8 · sáng #f4aeb4.
Còn khác: hoa gốc mịn hơn, ít hạt; thân gốc có mảng vỏ sáng nâu rõ hơn.

## 8. v6 — thử dựng cây bằng Blender (2026-12-08)
Người dùng: v5 "vẫn không đc" → thử vẽ cây bằng Blender 5.3.
- `blender/tree.py`: khung cành đo từ khung gốc (1 đơn vị = 100 px màn hình), thân/cành là curve bevel bán kính theo bề rộng đo; ~19.000 cánh dẹt (icosphere dẹt xoay ngẫu nhiên) rải trong 31 chùm, mật độ theo nhiễu Perlin cho mép/lỗ dạng ren.
- Vật liệu toon: Diffuse → Shader to RGB → ColorRamp (hoa tím #6f3866 → hồng #d77fa0 → đào #fbcfc2, lệch màu từng cánh); vỏ #24161f → #7d5a5c. Nắng từ trái-trước-trên, môi trường tím yếu 0,22 → có mảng tối trong tán. Viền Freestyle cho thân/cành.
- Máy quay trực giao khớp đúng khung billboard 1600×1500 → `tree_v3.png` nền trong suốt, ghép vào cảnh Three.js thay cây vẽ Canvas (`scene.js`).
- Bản thử `tree_v1.png` (tối, thưa), `tree_v2.png` (hạt cườm tròn), `tree_v3.png` (đang dùng). Script cũ giữ ở `tree_v1.py`.
Còn khác: hoa trong cảnh hơi ngả tím xám hơn gốc (gốc hồng đào ấm hơn); vỏ cây gốc có vân nâu sáng.

## 9. v7 — dựng lại cả shot bằng Blender 2D (Grease Pencil) (2026-12-08)
Người dùng: "dùng blender dựng lại 1 đoạn ngắn… vẽ 2d nhé".
- `blender/gp_shot.py` (chạy: `Blender -b -P gp_shot.py -- <thư mục ra> [khung đầu khung cuối]`): vẽ toàn bộ 93 khung (3,1 s) bằng nét Grease Pencil trên máy quay trực giao, toạ độ = pixel đo trên khung gốc (1 đơn vị = 100 px).
- Lớp từ sau ra trước: trời (dải chuyển sắc + mây tím + vệt mây) → núi → rừng tre → đồi cỏ → mặt đất (vết cào, đường tím, vệt bóng tre) → nhà tranh → cây anh đào (cành = nét có bán kính thay đổi theo bề rộng đo, hoa = chấm) → tảng đá (4 mặt, thớ đá, địa y, bóng lá tre, 2 vết nứt, rêu) → bóng nhân vật trên đá → bóng tiếp đất → cỏ chân đá → nhân vật → cánh hoa rơi.
- Nhân vật: cổng nguyên `drawHero` (IK chân, tay vươn về đá từ 1,55 s) sang nét Grease Pencil, vẽ lại từng khung; bóng trên đá = cùng tư thế, lật ngang, tô #54414c.
- Máy quay đẩy vào ~3,5 % + trôi nhẹ; hậu kỳ ffmpeg: vignette nhẹ + hạt phim.
- Lưu ý kỹ thuật Blender 5.3: mảng tô Grease Pencil tạo bằng script không hiện khi render (material show_fill bị bỏ qua) → mảng tô dựng bằng lưới phẳng emission đặt đúng thứ tự độ sâu, nét vẫn là Grease Pencil (stroke_depth_order 3D). Phải gọi `drawing.tag_positions_changed()` sau khi ghi toạ độ; bán kính nét tính theo đơn vị thế giới (px/100).
Còn khác: hoa gốc dày, mịn và hồng đào hơn; nhà tranh gốc rõ hơn; đá gốc có vân sắc nét hơn; bản gốc có ánh nắng/độ sâu kiểu 3D, bản 2D phẳng hơn.

## 10. Dọn dẹp (2026-12-08)
Theo yêu cầu người dùng, đã xoá toàn bộ bản dựng thử v1–v7 (code `scene.js`, `layers2d.js`, `render.mjs`, thư mục `blender/`, mọi video và ảnh so sánh). Chỉ giữ phân tích: `phan-tich-u7.md`, `shots-u7.csv`, `cat-canh-u7.txt`. Các mục 3–9 ở trên là ghi chép lịch sử.

## 11. Họ dựng bằng phương pháp gì? (2026-12-08, xem lại 9 khung rải khắp video + 6 khung liên tiếp trong shot 02:40)
**Kết luận: dựng 3D thật, render kiểu tranh vẽ ("3D toon / NPR"), rất có thể bằng Blender (EEVEE + Line Art/Freestyle + Shader-to-RGB). Không phải AI tạo video, cũng không phải 2D vẽ tay từng khung.**

Dấu hiệu:
- **Thị sai thật khi máy quay di chuyển:** đá, cây, nhà, núi trượt với tốc độ khác nhau đúng theo phối cảnh. Hình chiếu đá, cây và rừng tre giữ đúng khối hình qua mọi khung, không bị méo.
- **Bóng đổ tính bằng máy:** bóng nhân vật in lên đá đổi dáng theo tư thế, từng khung một, và trùng khớp với nguồn sáng. Vệt bóng tre ngoài khung vắt qua mặt đất cũng là bóng đổ thật.
- **Độ sâu trường ảnh (xoè mờ hậu cảnh)** ở cảnh tay cầm thanh tạ: dấu hiệu của máy quay 3D có DOF.
- **Cây gãy thành mảnh vụn đa giác** (khung 07:00): kiểu vỡ Cell Fracture/vật lý rigid body, đặc trưng phần mềm 3D.
- **Sân vận động có hàng nghìn khán giả**: lưới instance/particle, không ai vẽ tay từng người.
- **Viền mực đều trên khối 3D** ở mọi góc nhìn: nét sinh tự động từ hình học (Line Art/Freestyle/outline shader), không phải nét vẽ tay.
- **Màu toon 2–3 bậc, bóng tím**: shader Diffuse → Shader to RGB → ColorRamp, cộng ánh sáng môi trường tím.
- **Texture vẽ tay** (vân đá, địa y, rêu, mái tranh) đắp lên khối 3D đơn giản (hộp vát), nên nhìn như tranh.
- **Nhân vật**: rig 3D có shader toon và viền; mặt nhân vật chính là texture 2D phẳng (mắt, miệng thay theo cảm xúc). Nhân vật phụ (lực sĩ, bà lão) có nhiều chi tiết cel hơn. Các nét trắng minh hoạ (xe, khung người, chữ "330 LB") là lớp 2D vẽ đè ở hậu kỳ.
- **Không có dấu hiệu AI video**: không chảy hình, đồ vật không biến dạng giữa các khung, nhân vật nhất quán qua 583 shot, chữ "1000 LB" luôn rõ.
- **Hậu kỳ**: vignette, hạt phim, chỉnh màu theo từng phân đoạn cảm xúc; cắt nhanh 1,53 s/shot.

Hệ quả cho việc làm lại: muốn giống thì phải dựng **cảnh 3D thật** (khối đơn giản + texture vẽ tay + toon shader + viền tự động + bóng đổ thật) rồi đặt máy quay, chứ không vẽ 2D từng lớp. Các bản v1–v7 lệch vì đi đường 2D/billboard.

## 12. v8: Blender 3D thật + ảnh thiết kế Codex (2026-12-08)
Người dùng: "dùng Blender kết hợp với Codex (tạo ảnh thiết kế từ nhiều góc nhìn) rồi dựng thử 1 đoạn". Thư mục `v8-blender3d/`.
- **Codex** (`codex/<tên>/<tên>.png`, 7 ảnh, chạy song song ~2 phút): sheet tảng đá (trước + cạnh), cây anh đào (trước + cạnh), nhà tranh (trước + cạnh), nhân vật riêng 3 góc (trước/cạnh/sau, băng đầu đỏ, áo xanh lá; không dùng nhân vật kênh gốc), trời hoàng hôn có núi, texture cát cào, rừng tre. Nền xanh #00FF00 để tách.
- `key_crop.py`: tách nền xanh, cắt từng góc nhìn thành PNG trong suốt (`tex/`).
- `build_shot.py` (chạy: `Blender -b -P build_shot.py -- <thư mục ra> [F0 F1] [--still]`):
  - Tảng đá là **lưới 3D dựng từ 2 hình chiếu** (bề rộng mặt trước theo ảnh trước, bề dày theo ảnh cạnh, từng hàng, vát cạnh 8 đỉnh), ảnh trước chiếu lên mặt trước/sau, ảnh cạnh chiếu lên hai bên; xoay −24° cho lộ mặt phải như gốc.
  - Toon 2 bậc: Diffuse → Shader to RGB → ColorRamp; vùng khuất = màu × tím. Nắng thấp từ trái-trước. Viền mực bằng Solidify lật pháp tuyến; viền dùng `Is Shadow Ray` → trong suốt để không đổ bóng lên chính khối.
  - Cây, nhà (mặt trước + mặt hông vuông góc), 4 lớp tre là tấm ảnh trong không gian 3D, có sương nhạt theo xa gần, không đổ bóng. Bóng tre ngoài khung = trụ vô hình chỉ đổ bóng → vệt dài qua tiền cảnh.
  - Nhân vật 3D từ khối cơ bản theo màu sheet: đầu cầu có mặt chiếu từ ảnh trước (chỉ vùng ±50° phía trước), băng đầu là dải cầu riêng; chân IK 2 khớp bám đất, 2 bước rồi vươn tay về đá từ 1,55 s → bóng tay in lên đá.
  - Máy quay phối cảnh 40 → 41,7 mm (đẩy vào), 93 khung EEVEE ~1,8 s/khung.
- Kết quả: `u7-shot-0240-blender3d-codex-v8.mp4`, `so-sanh-v8-blender3d-codex.mp4` (trái v8, phải gốc), `so-sanh-v8-blender3d-codex.png`, `thiet-ke-codex-v8.jpg`, `shot_v8.blend`.
- Còn khác gốc: đá gốc là khối hộp vuông vức hơn, có khấc trên đỉnh, mặt phải tối rộng hơn; máy quay gốc thấp hơn và gần hơn, nhân vật đứng sát đá; cây gốc tách 2 cành chữ V, thưa hơn; gốc có lề cỏ, đường đất, mép cao nguyên; nhân vật v8 còn đơn giản (tay chân ống, bước cứng).
