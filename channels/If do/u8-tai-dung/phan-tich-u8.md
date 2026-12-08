---
ngày: 2026-12-08
loại: phân tích video mẫu + dựng lại nhân vật bằng Blender
nguồn: /Users/user/Downloads/Video Mẫu/u8.mp4 (1080x1920 dọc, 30fps, 118,4 s)
tags: video-mau, shorts, nhan-vat, mat-2d, blender, toon, dien-xuat
tóm tắt: Short dọc 3D low-poly, nhân vật đầu cầu + mặt 2D thay theo cảm xúc; đã dựng lại cách vẽ + cách diễn nhân vật bằng Blender
---

# Phân tích "u8.mp4"

## 1. Số đo
- Video dọc 1080×1920, 118 s, **83 cảnh, trung bình ~1,4 s/cảnh** (danh sách: `shots-u8.csv`).
- Phụ đề **từng 1–2 chữ**, chữ in hoa trắng đậm, viền đen dày, đặt giữa khung (khoảng 60–65% chiều cao).
- Truyện kể ngôi thứ nhất: làng mà ai cũng có siêu năng lực ("PROVE IT"), cậu bé có năng lực "nói chuyện với gà" bị coi thường, cháy rừng, cậu đứng ra cứu làng.

## 2. Cách dựng hình
- **3D thật, low-poly, render mềm** (bóng đổ mềm, AO nhẹ, độ sâu trường ảnh mạnh ở cận cảnh, motion blur ở cảnh bay). Không phải AI video: nhân vật/bối cảnh nhất quán tuyệt đối.
- Bối cảnh: làng tròn nhà khung gỗ trắng–nâu mái cam, cổng gỗ "PROVE IT", cây nón xanh, đảo + biển (cảnh mở đầu bay từ trên cao xuống).
- Ánh sáng đổi theo phân đoạn: ngày xanh trong → đêm xanh tím → lửa cam đỏ → hoàng hôn ấm.

## 3. Cách vẽ nhân vật (trọng tâm)
| Bộ phận | Cách làm |
|---|---|
| Đầu | Khối cầu trắng hơi tím, **rất to** (~35–40% chiều cao người lớn, ~45% trẻ em). Toon mềm: nửa sáng trắng, nửa khuất tím lavender, chuyển tiếp hơi mềm. Viền đen dày |
| Mặt | **Vẽ 2D phẳng dán lên mặt trước khối cầu**, không có mũi/tai. Mắt chấm đen có đốm sáng; mắt cười = nét cong ^; ngạc nhiên = mắt tròn trắng viền đen + con ngươi chấm; lông mày 1 nét ngắn đổi độ nghiêng; miệng nét cong / mở có lưỡi hồng / chữ O; má hồng bầu dục; tàn nhang (đặc trưng nhân vật chính) |
| Tóc | **Vỏ 3D** úp lên đỉnh + sau đầu, chân tóc lượn ở trán; con trai có gai tóc nhọn, con gái bím 2 bên. Màu nâu cam, viền đen |
| Thân | Áo len khối trống, cổ áo trắng; quần/váy khối đơn giản |
| Tay chân | Ống mảnh, liền (không thấy khớp); bàn tay trắng kiểu găng hoạt hình, ngón trỏ duỗi khi chỉ |
| Viền | Đường viền đen dày quanh mọi khối nhân vật (bối cảnh viền mảnh hơn) |

## 4. Cách nhân vật hoạt động
- **Mặt thay theo nhịp lời**: mỗi chữ quan trọng đổi biểu cảm (bình thường → tròn mắt → cười híp → tự tin nhướng mày). Chớp mắt xen giữa. Miệng mấp máy khi nói/cười.
- **Dáng diễn rõ bóng**: giơ tay vẫy, chỉ thẳng, ôm má, chống hông, hai tay dang; luôn đổi tư thế mỗi cảnh, không đứng yên.
- **Nhún – bật**: trước khi giật mình có nhún xuống (đầu hơi bẹp), sau đó bật lên; cười thì người nảy nhẹ theo nhịp.
- **Đầu dẫn chuyển động**: đầu nghiêng/ngửa trước, thân theo sau; quần chúng phía sau cũng có chuyển động nhỏ, đổi mặt.
- Máy quay luôn trôi (đẩy vào, lia nhẹ), cận cảnh thấp ngang ngực, hậu cảnh mờ.

## 5. Bản dựng lại v1 bằng Blender (2026-12-08)
Theo yêu cầu "chủ yếu là cách vẽ nhân vật và cách hoạt động của nhân vật". Dùng **nhân vật riêng** (không chép nhân vật kênh gốc): cậu bé tóc đen gai, áo vàng; cô bé tóc cam bím, áo tím váy xanh, không tàn nhang.
- `blender/faces.py`: vẽ mặt 2D **từng khung** bằng Python (mắt, mày, miệng, má theo tham số: mở mắt, cười, ngạc nhiên, há miệng, chữ O, hướng nhìn) → chuỗi PNG.
- `blender/build_u8.py`: đầu cầu 3D có mặt chiếu thẳng từ chuỗi ảnh (image sequence); tóc là vỏ cầu cắt theo đường chân tóc lượn (mép kéo mượt về đường cong), gai/bím 3D; thân, tay, chân khối đơn giản; toon mềm (Shader to RGB + ColorRamp ease), viền Solidify không đổ bóng; trời sáng khi nhìn trực tiếp nhưng chiếu sáng môi trường yếu để vùng khuất rõ.
- Diễn 3 s: đứng thở → nhún → giật mình (mắt tròn, miệng O, giơ tay) → cười híp vẫy tay, người nảy → chỉ tay sang bên, nhướng mày tự tin; cô bé: nhìn sang → ngạc nhiên ôm má → cười che miệng. Phụ đề từng chữ kiểu gốc.
- Máy quay dọc 30 mm, thấp ngang ngực, đẩy vào, độ sâu trường ảnh f/0,8.
- Kết quả: `u8-nhan-vat-blender-v1.mp4`, `so-sanh-u8-v1.mp4` (trái bản dựng, phải gốc 01:43), `so-sanh-u8-v1.png`, `blender/u8_nhanvat.blend`.
- Còn khác gốc: bối cảnh còn đơn giản và đang là ban ngày; tay chân còn hơi cứng ở khớp vai; chưa có quần chúng phía sau; mặt chưa nhép miệng theo giọng đọc.

## 6. v2: vẽ lại tay, chân, bàn tay chi tiết và mượt hơn (2026-12-08)
- **Tay/chân là 1 ống liền** (64 vòng × 32 cạnh) thay cho các khúc ống rời: độ dày thay đổi theo giải phẫu hoạt hình (vai to → bắp → khuỷu thon → cẳng tay → cổ tay; đùi → gối → bắp chân → cổ chân). Gập bằng armature 2 xương, trọng số trộn mềm quanh khuỷu/gối (±7% chiều dài), bật preserve volume → chỗ gập cong tròn, không lộ khớp. Xương dưới dùng Damped Track bám theo cổ tay/cổ chân nên vẫn điều khiển bằng hệ khung cũ.
- **Cổ tay áo, gấu quần, tất** là dải màu sáng hơn, hơi phồng ở cuối ống.
- **Bàn tay**: lòng bàn tay bo tròn + 4 ngón, mỗi ngón 2 đốt, ngón cái 2 đốt; tư thế tay trộn mượt giữa các kiểu (thả lỏng, xoè, chỉ, nắm, khum). Vẫy tay thì xoay cổ tay cho lòng bàn tay hướng ra trước; chỉ tay thì ngón trỏ duỗi, 3 ngón kia và ngón cái gập.
- **Giày**: thân giày + đế sáng màu tách riêng + mảng dây giày.
- File: `blender/build_u8.py` (bản v2; bản v1 giữ ở `blender/build_u8_v1.py`), `u8-nhan-vat-blender-v2.mp4`, `so-sanh-u8-v1-v2.mp4` (trái v1, phải v2), `tay-chan-u8-v2.png`, `blender/u8_nhanvat_v2.blend`.

## 7. Bản dựng thử bằng Three.js — shot "cổng PROVE IT" (2026-12-08)
Dựng lại đoạn gốc 00:01.2–00:05.4: máy quay thấp sau lưng đám đông, ngửa lên cổng gỗ, nhân vật trên tảng đá giơ hai tay gọi quả cầu sáng. Dài 4,6 s, 1080×1920, 30 fps.
- File: `threejs/index.html`, `threejs/scene.js`, `threejs/render.mjs`, `threejs/u8-shot-cong-threejs-v1.mp4`, `so-sanh-u8-threejs-v1.mp4/.png` (trái bản dựng, phải gốc cùng mốc thời gian).
- Chạy lại: `node render.mjs video <out.mp4> 4.6` hoặc `node render.mjs stills <thư mục> 0.5 2.2` (trong `threejs/`; three r170 + playwright lấy từ `~/lemo-opuscar/node_modules`). Render ~25 giây.
- Kỹ thuật: `MeshToonMaterial` thang 4 bậc lọc tuyến tính (toon mềm); viền mực bằng vỏ lộn ngược đẩy theo pháp tuyến; bóng đổ PCFSoft; ánh sáng nắng ấm + bán cầu trời xanh/đất cát để mặt khuất ra tím xanh; đầu cầu + **mặt 2D vẽ Canvas từng khung** (port từ `blender/faces.py`: chớp mắt, mắt tròn ngạc nhiên, mắt cười ^, miệng O, miệng mở có lưỡi, má hồng) dán lên mảng cầu phía trước; tóc là vỏ cầu nghiêng ra sau che gáy, gai/bím 3D; nhà khung gỗ, mái ngói, gỗ cổng, cát đều là texture vẽ bằng Canvas; mây là sprite tranh 2D; phụ đề từng chữ in hoa viền đen đặt ~61% chiều cao.
- Diễn: nhân vật chính nhún → bật → giơ tay chữ V, mặt đổi ngạc nhiên → cười → tự tin; quả cầu sáng + tia lấp lánh; đám đông thở, nghiêng đầu, một người chỉ tay; bé gái quay mặt nhìn máy (ngạc nhiên → cười, giơ tay); máy quay đẩy nhẹ + nghiêng khung (dutch) giảm dần.
- Nhân vật riêng (cậu bé tóc đen gai áo vàng, bé gái tóc cam bím), không chép nhân vật kênh gốc. Chữ "PROVE IT" trên cổng giữ để so sánh; làm video thật thì đổi chữ của mình.
- Còn khác gốc: ánh sáng gốc mềm và mờ sương hơn, có độ sâu trường ảnh; gốc có thêm bậc đá, con chó, dây đèn lồng rõ trong khung; nhà gốc nhiều chi tiết hơn (mái hiên, sạp hàng); quần chúng gốc đông hơn; khung gốc nghiêng mạnh hơn.

## 7. v3: chỗ nối vai–thân và hông–chân liền mạch (2026-12-08)
Vấn đề v2: gốc tay/chân là chỏm tròn lồi ra khỏi thân, có vòng viền đen và mảng bóng lệch → nhìn như búp bê lắp khớp. Trong video gốc tay áo mọc liền từ thân áo.
- **Dời gốc tay/chân vào trong thân**: vai từ x=0,15 → 0,10 và hạ thấp (chỏm nằm gọn trong khối áo, chỉ phần bắp vai lồi nhẹ ra tạo vai tròn); hông từ x=0,07 → 0,062; mở tay ra thêm 9° để tay không cắm vào sườn.
- **Bóng liền từ thân sang tay**: modifier Data Transfer chép pháp tuyến của thân áo (hoặc hông quần) sang 3–15% đầu ống tay/chân (trọng số mờ dần) → vùng sáng/tối chảy liền, không có đường gãy ở vai.
- **Bỏ vòng viền ở gốc**: mặt gốc (12% đầu ống) dùng ô vật liệu riêng; viền mực (Solidify) của các mặt này gán vật liệu trong suốt; từ 12% → 32% viền dày dần lên (vertex group), nên đường viền tay mọc ra từ đường viền thân như nét vẽ tay.
- File: `blender/build_u8.py` (v3; v2 giữ ở `blender/build_u8_v2.py`), `u8-nhan-vat-blender-v3.mp4`, `so-sanh-u8-v2-v3.mp4` (trái v2, phải v3), `khop-noi-u8-v3.png` (cận vai: trái v2, phải v3), `blender/u8_nhanvat_v3.blend`.

## 8. Three.js v2: tay, chân, bàn tay chi tiết + khớp (2026-12-08)
Yêu cầu: "vẽ phần chân, tay và bàn tay thật chi tiết và giống thật, cách hoạt động các khớp". Module mới `threejs/limbs.js` (bản cũ giữ ở `threejs/scene-v1.js`).
- **Tay/chân là MỘT ống liền dựng lại mỗi khung** đi qua vai/hông → khuỷu/gối → cổ tay/cổ chân. Khớp bo cong bằng Bézier nên không lộ khớp. Khi gập, **mỏm khuỷu / xương bánh chè nhô ra** ở mặt ngoài, mặt trong bị ép lại và có **nếp gấp tối**. Độ dày theo giải phẫu hoạt hình: vai → bắp → khuỷu thon → cẳng tay → cổ tay; đùi → gối → bắp chân → cổ chân. Ống tay kết thúc bằng cổ tay áo tròn; quần có gấu và tất. Khung vận chuyển song song nên ống không bị xoắn.
- **Khớp tay:** vai có 3 bậc (dạng, gập trước, xoay cánh tay); khuỷu là bản lề 0–150°; cẳng tay sấp/ngửa; cổ tay gập và nghiêng. Có thêm chế độ **IK**: đặt cổ tay vào một điểm đích (áp má, chống nạnh, chắp tay), khuỷu tự tính theo hướng gợi ý.
- **Bàn tay:** gan tay bo tròn, có ụ ngón cái; 4 ngón × 3 đốt (MCP/PIP/DIP); ngón cái CMC (dạng + đối) → MCP → IP; có móng ở mặt mu. 5 dáng tay trộn mượt được: thả lỏng, xoè, nắm, chỉ, khum. Mặc định lòng bàn tay hướng vào thân.
- **Chân:** IK 2 khớp, gối chỉ gập về trước. Bàn chân bám đất không trượt: tì đất 60% chu kỳ, bước 40%, gót chạm trước, nhón gót khi đẩy. Nhún ở cuối bước, khi chuẩn bị nhảy và khi tiếp đất; trên không thì duỗi mũi chân.
- **Giày:** thân, mũi, cổ giày, đế sáng, gót, 3 dây giày.
- **Cảnh cận để khoe khớp** (`SHOT=tay`, 6 s): cậu bé đi tới (tay đung đưa ngược chân, cẳng tay trễ pha), dừng thì nhún gối, chống nạnh + vẫy tay, chỉ tay sang bé gái, nắm đấm ăn mừng rồi nhảy. Bé gái dồn trọng tâm, nhón gót, áp tay lên má, chắp tay, vỗ tay.
- File: `threejs/limbs.js`, `threejs/u8-tay-chan-threejs-v2.mp4`, `threejs/u8-shot-cong-threejs-v2.mp4` (shot cổng dùng tay chân mới), `tay-chan-threejs-v2-dai.jpg`, `tay-chan-threejs-v2-can.jpg`. Chạy lại: `SHOT=tay node render.mjs video <out.mp4> 6`.
- Còn hạn chế: viền mực giữa các ngón khi tay chồng lên nhau vẫn hơi rối; tay vẫy có lúc khuất sau đầu; bàn tay đang nhỏ hơn găng tay to của bản gốc.

## 9. Three.js v3: tỷ lệ chuẩn + viền không chồng chéo (2026-12-08)
Yêu cầu: "thiết kế lại tỷ lệ đầu, cơ thể, tay và chân cho chuẩn; khi chuyển động các nét không bị chồng chéo và cắt nhau". Bản cũ giữ ở `threejs/scene-v2.js`, `threejs/limbs-v2.js`.
- **Đo trên khung gốc** (t=44,5 s, cậu bé đứng toàn thân): đầu khoảng 29% chiều cao; tay dài, đầu ngón chạm giữa đùi; thân áo hẹp (≈0,55 bề ngang đầu); tay chân mảnh.
- **Tỷ lệ chốt (`PROP` trong `scene.js`, H = 2,4):** đường kính đầu 0,70 (0,29H); thân áo 0,88→1,72 (0,34H), dáng tiện tròn có vai tròn, eo hơi thon, gấu loe; chân gấu áo→đế 0,37H (đùi 0,445, cẳng 0,41); khớp hông x ±0,088; vai (±0,235; 1,58); tay 0,38 + 0,355, dày 0,72 lần bản v2; bàn tay 0,95; chân dày 0,64 lần.
- **Va chạm:** khuỷu và cổ tay được đẩy ra khỏi thân (ellipse) và đầu (cầu), nên tay không xuyên người.
- **Viền vẽ bằng hậu kỳ màn hình (`threejs/outline.js`), bỏ vỏ lộn ngược từng khối:**
  - Lượt 1 render màu + độ sâu (MSAA). Lượt 2 render ID theo phần: đầu, tóc, áo (thân + tay áo), quần, váy, chân trần, bàn tay, giày, cổ áo; mỗi người một dải ID riêng.
  - Viền chỉ vẽ ở phía mặt **sau**, ngay ngoài bóng của khối nằm trước. Có 2 điều kiện: khác ID và điểm bên cạnh nằm trước; hoặc cùng ID nhưng độ sâu bị gãy (Laplacian của 1/z, mặt phẳng = 0).
  - Kết quả: vai nối thân, đùi nối hông, đốt ngón nối đốt ngón **không có vạch cắt**. Tay đưa trước ngực vẫn có viền tách khỏi thân. Ngón tay mảnh không bị tô đen.
  - Viền nhân vật dày 6,5 px, bối cảnh 2,6 px (ở 1080p); viền nhạt dần ở xa theo sương.
  - Xem lượt ID để gỡ lỗi: `DBG=1 SHOT=tay node render.mjs stills <thư mục> 4`.
- File: `threejs/outline.js`, `threejs/u8-tay-chan-threejs-v3.mp4`, `threejs/u8-shot-cong-threejs-v3.mp4`, `so-sanh-tay-chan-v2-v3.mp4` (trái v2, phải v3), `ty-le-v3-dai.jpg`, `ty-le-v3-vien-can.jpg`.
- Còn hạn chế: tay vẫy của cậu bé có lúc ra ngoài mép khung; thân áo còn trơn (chưa có nếp vải, chưa có gấu dệt).

## 10. v4: thân hình đầy đặn hơn (2026-12-08)
Người dùng chê v3 "ốm quá". Bản cũ giữ ở `threejs/scene-v3.js`. Thay đổi trong `PROP`:
- Thân áo: bán kính 0,19 → 0,245 (≈0,7 đường kính đầu), dày trước-sau 0,82; vai x 0,235 → 0,28.
- Tay: dày gấp 1,0 thay cho 0,72 (to hơn ~40%); dài 0,37 + 0,345; bàn tay 1,08.
- Chân: dày gấp 0,9 thay cho 0,64; khớp hông x 0,088 → 0,115; khối hông quần và váy rộng theo.
- Giữ nguyên: đầu 0,29H, chân 0,37H, viền hậu kỳ không chồng chéo, va chạm tay–thân/đầu.
- File: `threejs/u8-tay-chan-threejs-v4.mp4`, `threejs/u8-shot-cong-threejs-v4.mp4`, `so-sanh-tay-chan-v3-v4.mp4` (trái v3, phải v4), `than-hinh-v4.jpg`.

## 11. v5: vai liền mạch + tỷ lệ cơ thể người thật (2026-12-08)
Hai yêu cầu: "phần nối cánh tay vào thân hãy nối sao cho liền mạch" và "thân ngắn lại, tay chân to hơn, đầu nhỏ lại, tỷ lệ chuẩn xác với cơ thể thực tế". Bản cũ: `threejs/scene-v4.js`, `threejs/limbs-v3.js`.
- **Vai liền mạch (`limbs.js`):** ống giờ dựng qua chuỗi nhiều khớp. Tay áo bắt đầu từ điểm A **chìm trong thân** (đoạn "xương đòn" A → vai S → khuỷu K → cổ tay E). Gốc ống phình to 1,5 lần như bắp vai, khớp vai bo cong rộng (fillet 0,55). Mặt tay áo cắt vào mặt thân áo ở độ sâu liên tục nên viền hậu kỳ không vẽ vạch: vai trông như áo raglan liền một tấm. Trước đó tay là ống riêng đặt cạnh thân, có khe và vạch dọc ở vai.
- **Tỷ lệ người thật, chuẩn 7,5 đầu (`PROP`, H = 2,4):**
  - Đầu cao H/7,5 = 0,32, dẹt hai bên (0,86 × 1 × 0,92); thêm cổ.
  - Vai ở 0,82H, khớp vai cách nhau 0,17H. Ngực 0,19H, eo 0,15H, hông 0,2H; thân áo có dáng ngực–eo–hông, vai xuôi.
  - Khớp hông ở 0,52H; gối ở 0,285H.
  - Cánh tay trên 0,19H, cẳng tay 0,15H, bàn tay 0,11H. Thả xuôi thì cổ tay ngang háng, đầu ngón chạm giữa đùi.
  - Giày dài khoảng 0,15H.
  - Đây là tỷ lệ người lớn thật, khác hẳn kiểu đầu to (0,29H) của video gốc u8. Chọn theo yêu cầu của người dùng.
- Khối hông quần thu gọn vào trong vạt áo để không lòi ra ở thắt lưng.
- File: `threejs/u8-tay-chan-threejs-v5.mp4`, `threejs/u8-shot-cong-threejs-v5.mp4`, `so-sanh-tay-chan-v4-v5.mp4` (trái v4, phải v5), `ty-le-that-v5.jpg`, `vai-lien-v5.jpg`.
- Còn hạn chế: khi ngồi xổm, đùi cắt vào gấu áo; mặt nhỏ nên nét mặt khó đọc ở cảnh xa.

## 12. v6: lấy v4 làm chuẩn, thân ngắn hơn, tay chân to hơn (2026-12-08)
Người dùng: "lấy V4 làm chuẩn cho phần thân ngắn lại xíu nữa, tay và chân to hơn xíu nữa". Bỏ tỷ lệ người thật của v5 (lưu ở `threejs/scene-v5.js`), giữ vai liền mạch của v5.
- So với v4: gấu áo 0,88 → 0,95 (thân áo ngắn đi 0,07); khớp hông 0,96 → 1,03; chân dài ra đúng phần đó (0,48 + 0,445) nên tổng chiều cao vẫn là 2,4.
- Tay dày gấp 1,15 (v4: 1,0); chân dày gấp 1,05 (v4: 0,9); bàn tay 1,12; giày 1,05; vai x 0,285; khớp hông x 0,12.
- Giữ như v4: đầu 0,35 (0,29H), thân áo bán kính 0,245, không có cổ.
- File: `threejs/u8-tay-chan-threejs-v6.mp4`, `threejs/u8-shot-cong-threejs-v6.mp4`, `so-sanh-tay-chan-v4-v6.mp4` (trái v4, phải v6), `than-hinh-v6.jpg`.

## 13. v7: đầu nhỏ hơn 10% + nét vẽ sắc, chất lượng hơn (2026-12-08)
Yêu cầu: "cho nét vẽ chất lượng và nét hơn" và "cho đầu nhỏ lại đi 10%". Bản cũ: `threejs/outline-v1.js`, `threejs/render-v1.mjs`.
- **Đầu:** bán kính 0,35 → 0,315 (nhỏ hơn 10%). Các tỷ lệ khác giữ như v6.
- **Siêu lấy mẫu 2×:** cảnh, lượt ID và viền đều dựng ở 2160×3840, rồi thu nhỏ về 1080×1920 bằng lọc hộp 2×2 → mép và nét mịn, không răng cưa.
- **Dò viền 16 hướng × 3 vòng** (v6: 8 hướng × 2 vòng) → nét tròn đều, không gợn sóng.
- **Ranh giới hai phần của cùng một người** (áo/quần, tay áo/bàn tay, tóc/mặt, cổ áo) dùng thứ tự cố định: nét luôn nằm ở phần có số thứ tự lớn hơn. Hai phần gần như cùng độ sâu nên dùng độ sâu để quyết định thì bị bật/tắt từng điểm ảnh, gây nét lốm đốm ở gấu áo. Ranh giới giữa người với người hoặc với cảnh: chuyển mượt theo độ sâu.
- **Thân áo:** đường tiện làm mượt bằng spline (90 điểm, 64 cạnh), mép gấu áo không còn gãy cạnh.
- Mặt vẽ trên ảnh 1024 px (v6: 512); bản đồ bóng 4096 (độ lệch bóng 0,0012 / 0,06); ống tay chân 84 vòng (v6: 44) nên ranh giới cổ tay áo và gấu quần sắc hơn.
- Xuất từng khung bằng PNG (không còn JPEG), x264 crf 13 preset slow. Render cảnh 6 s mất khoảng 100 s.
- File: `threejs/u8-tay-chan-threejs-v7.mp4`, `threejs/u8-shot-cong-threejs-v7.mp4`, `so-sanh-tay-chan-v6-v7.mp4` (trái v6, phải v7, 2160×1920), `than-hinh-v7.jpg`, `net-ve-v6-v7-can.png`, `net-ve-v7-can.png`.

## 14. v8: sửa lỗi vỗ tay (2 tay cắt vào nhau) (2026-12-08)
Lỗi ở v7: khi chắp tay và vỗ tay, hai bàn tay nằm ngang với ngón chĩa vào nhau, nên lòng bàn tay lồng xuyên vào nhau. Biên độ vỗ chỉ 0,13 nên gần như không thấy vỗ.
- `limbs.js`: thêm điều khiển hướng bàn tay trực tiếp `ctl.palm` (hướng lòng bàn tay), `ctl.finger` (hướng ngón), `ctl.orientW` (mức trộn với hướng tự nhiên theo cẳng tay). Thêm dáng tay `flat` (bàn tay duỗi phẳng).
- `scene.js`: chắp tay thì lòng bàn tay úp vào nhau theo phương ngang (±x), ngón chĩa ra trước–lên (0; 0,55; 0,83). Cổ tay dừng ở x = ±0,046 (nửa độ dày bàn tay + ụ ngón cái), nên hai tay chạm đúng mặt mà không xuyên. Vỗ 3 lần, mỗi lần 0,32 s: mở rộng đến ±0,19, ngón hơi mở ra khi tách tay, tay nảy lên nhẹ.
- File: `threejs/u8-tay-chan-threejs-v8.mp4`, `so-sanh-vo-tay-v7-v8.mp4` (cận, chậm 1,6 lần; trái v7 lỗi, phải v8), `vo-tay-v7-loi.png`, `vo-tay-v8.png`.
