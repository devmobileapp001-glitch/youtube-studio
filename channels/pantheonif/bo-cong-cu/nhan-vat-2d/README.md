---
ngày: 2026-11-28
loại: CHUẨN THIẾT KẾ NHÂN VẬT 2D + component + luật (người dùng chốt)
nguồn: video mẫu One Small IF (Nma7BRz1cp0), quét 181 khung; ý người dùng duyệt qua khung mẫu v1→v43 và thử chuyển động v1 (28/11/2026)
tags: PantheonIF, nhân vật, 2D, thiết kế, luật, component, chuyển động
tóm tắt 1 dòng: Bộ chuẩn vẽ và diễn nhân vật 2D cho PantheonIF (thay kit cũ đã xoá): tỉ lệ, cách tô khối, viền kép, bàn tay khuôn vector, chân có khớp, luật lật tay, luật chuyển động; component trong char2d.js.
---

# Nhân vật 2D PantheonIF: bản thiết kế, component, luật

**Phim mẫu đúng chuẩn:** `videos/crush-mafia/film2d/` (`main.js`, ảnh `stills/v43_0.jpg`, video `out/khung-mau-chuyen-dong-v1.mp4`).
**Phân tích gốc:** `research/video/Nma7BRz1cp0-ky-thuat-ve-2d.md` (mục 1–12) và `research/video/Nma7BRz1cp0-frames/TONG-HOP.md`.

Khi dựng hoặc sửa phim, đọc thêm [quy tắc dựng và kiểm tra phim 2D](QUY-TAC-DUNG-VA-KIEM-TRA.md) để kiểm chuyển động, tiếp xúc, bối cảnh, âm thanh và bản xuất.

## 0. Cách dùng
```js
import * as C2 from '../../bo-cong-cu/nhan-vat-2d/char2d.js';   // chép thư mục này vào phim, hoặc trỏ đường dẫn tương đối
C2.setCanvas(1920, 1080);
const L = document.createElement('canvas'); L.width = 1920; L.height = 1080; const k = L.getContext('2d');
C2.person(k, { ...C2.BO, H: 150 }, { x: 880, y: 965, f: 1, look: .5, down: .3, expr: 'worried',
  legPose: C2.walkPose(phi),            // hoặc C2.breathe(t) khi đứng
  armNear: [.06, -1.45], armFar: [.04, -1.5] });
C2.doubleRim(ctx, L, { w: 5, off: 4 }); ctx.drawImage(L, 0, 0);   // viền kép nằm SAU nhân vật
```
- `H`: đường kính đầu (px). `f`: hướng mặt (1 phải, −1 trái). `look` (−1…1), `down` (cúi), `expr`: `calm | worried | smirk | talk`.
- `armNear` / `armFar` = [góc cánh tay trên so với phương thẳng đứng (dương là ra phía mặt), góc cẳng tay (0 ngang ra trước, π/2 dựng lên, −π/2 buông xuống)].
- `nearMode: 'point'` thêm ngón trỏ duỗi. Truyền `prop(c, near, H)` cho tay gần hoặc `farProp(c, far, H)` cho tay xa để vẽ vật cầm. Hai callback nhận điểm cổ tay tại `arm.h`, điểm khuỷu tại `arm.e` và tâm lòng bàn tay tại `arm.grip`. Căn vị trí cầm của đạo cụ vào `arm.grip`. Khi cầm điện thoại, đặt phần dưới của thân máy vào lòng bàn tay để phần trên lộ ra khi giơ lên.
- Nhân vật có sẵn: `BO`, `MAX`, `TANNER`, `CLEO` (trang phục, màu, tóc, tỉ lệ riêng).

## 1. Phong cách chung (giống video mẫu)
- **2D vector, giả khối bằng tô màu.** Không có nét viền đen. Các phần tách nhau bằng chênh sáng–tối của cùng một màu.
- **Tô 2 tông cạnh mềm** (`crescent`): mảng tối nằm phía ngược nguồn sáng (đèn ở trên-trái, `LIGHT`). Tay đè lên thân thì đổ một vệt bóng mềm (`castOn`).
- **Viền kép lệch có glow** (`doubleRim`): viền đào `#f7ccb0` lệch lên-trái, viền xanh `#92adf3` lệch xuống-phải, bao cả người như một khối.
- **Đầu** (`headBall`): hình cầu xanh than có gradient, giữa nhạt (`#3e3d4d`), mép tối (`#1b1a2c`). Không bao giờ đen tuyệt đối.
- **Mặt** (`face`): mắt trắng có con ngươi, mày trắng là một thanh, miệng trắng. Cả cụm mặt trượt theo hướng nhìn, mắt phía xa bị nén lại.
- **Hậu kỳ cả khung:** phủ tông soft-light, sương sáng phía đèn, bloom nhẹ, hạt phim, letterbox 1920×930 (dải đen 75 px trên và dưới).

## 2. Tỉ lệ (H = đường kính đầu; đo trên điểm ảnh khung gốc)
| Bộ phận | Thiếu niên (Bo, Max) | Người lớn / cao (Tanner) | Nguồn đo |
|---|---|---|---|
| Thân áo (cao × rộng) | 1.0H × .74–.78H | 1.12H × .78H | cậu áo sao 123 s; người áo vàng 186 s |
| Chân (đáy quần → cổ chân) | 1.3H | 1.42H | 123 s / 186 s |
| Tổng chiều cao | ≈3.5H | ≈3.7H | |
| Tay áo | dày .2H, **dính liền mép thân** (không có khe) | | 123/126 s |
| Bàn tay (nắm) | mặc định rộng .22H | | người dùng chốt "nhỏ gọn" |
| Đầu lún vào cổ áo | .08H; cổ áo là vòng elip hẹp | | TONG-HOP mục 1 |
| Cỡ trong khung | cảnh toàn: người cao khoảng 60% vùng hình | | TONG-HOP mục 6 |

## 3. LUẬT BÀN TAY (người dùng chốt)

Các luật tay, đạo cụ, chuyển động và chi tiết thân áo dùng chung cho mọi nhân vật 2D PantheonIF, kể cả nhân vật phụ, quần chúng và nhân vật mới. Thông số trang phục ghi đích danh nhân vật áp dụng cho thiết kế của nhân vật đó.

1. **Một tư thế duy nhất cho mọi bàn tay:** nắm tay vẽ bằng code (`FIST_SILH`, `FIST_LINES`, kiểu Path2D), dò từ hình người dùng gửi (`tham-chieu/nam-tay-mau-nguoi-dung.png`). Không dùng file ảnh.
2. **Luôn nối liền cánh tay:** vẽ bàn tay TRƯỚC, rồi tay áo vẽ đè lên trên. Cổ tay khuất trong ống tay, kể cả khi cầm nắm.
3. **Chỉ vào cái gì:** dùng cùng nắm tay đó, thêm ngón trỏ duỗi ra (`FIST_INDEX`).
4. **Hướng và nét bàn tay:**
   - **Tay xa hoặc tay ở sau thân:** giữ hướng và nét ngón sáng như mẫu, rộng theo preset, mặc định 0,22H.
   - **Tay gần hoặc tay ở trước thân:** giữ hướng như mẫu, dùng cùng bề rộng với tay xa và tô bằng một màu theo preset. Bỏ toàn bộ nét chia ngón khi buông, đi bộ, giơ, chỉ hoặc cầm vật. Khi chỉ, ngón trỏ duỗi vẫn nằm trong hình bóng một màu.
   - [Ảnh mẫu tay gần và tay xa](tham-chieu/ban-tay-truoc-sau.jpg).
5. **Lớp tay trước không bị đầu che** (người dùng 28/11): khi bàn tay đưa lên ngang ngực trở lên (che miệng, đặt lên cằm, giơ lên, cầm vật trước mặt) thì tay phía trước vẽ SAU đầu và tóc, nên nằm trên cùng. Tay ở thấp vẫn vẽ trước đầu để vai không đè lên đầu.
6. Không tự thêm chi tiết bàn tay (người dùng: "bớt sáng tạo").

## 4. LUẬT CHÂN (người dùng vẽ tay, xem `tham-chieu/nguoi-dung-ve-chan-tanner.jpg`)
- **Chân có khớp** (`legGeom`, `drawLeg`): hông → gối → cổ chân.
  - Đùi rộng .31H ở hông, thon về gối còn .2H. Ống chân thon từ .2H xuống .17H ở cổ chân.
  - **Gối là khớp tròn** nên đùi và ống chân nối liền.
- **Dáng đứng** (`STAND`):
  - hai chân **đều nhau**;
  - gối gập nhẹ (`KNEE_BEND` = .5 nét người dùng vẽ, "ít cong lại 1 xíu"), chân phía mặt hướng tới gãy ra trước ở gối;
  - hai đùi sát nhau ở trên, khe mở dần xuống cổ chân.
- **Giày:** hình bầu dục nhìn từ trước (rộng .32H, cao .12H), nằm dưới cổ chân và lệch nhẹ về hướng mặt. Có bóng mờ trên nền.
- **Bàn chân luôn chạm đất:** cả người tự hạ hoặc nâng theo chân thấp nhất (`person` tính `shift`).

## 5. LUẬT CHUYỂN ĐỘNG
1. **Đi bộ** (`walkPose(phi)`):
   - Pha bước tính theo quãng đường (`phi = quãng đường / bước × π`, bước ≈ .5H). Khóa chân trụ trong tọa độ bối cảnh theo quy tắc dựng khi nhân vật dịch chuyển.
   - Đùi đưa ±.32 rad. Gối gập nhiều nhất khi chân vung qua dưới thân.
   - **Tay đi bộ (đã duyệt 29/11/2026).** Dùng `walkArms(phi, amplitude)` cùng pha với chân. Hai tay đánh đối nhịp, khuỷu chỉ gập nhẹ về phía trước so với cánh tay trên. Tính góc cẳng tay từ góc cánh tay trên cộng độ gập dương, kể cả khi tay vung ra sau. Tay cầm vật giữ tư thế cầm hoặc giảm biên độ.
2. **Dừng lại:** chuyển dần từ dáng đi sang dáng đứng trong khoảng .45 s (`blendPose`), sau đó quay đầu nhìn đối tượng.
3. **Đứng:** luôn thở (`breathe`: gối nhún nhẹ). Không ai đứng im như tượng. Người lo lắng thì dồn trọng tâm qua lại và vặn tay.
4. **Cử chỉ có đà:**
   - giơ tay khoảng .45 s, chậm dần ở cuối (`ease`);
   - chỉ tay thì giữ yên, chọc thì nhấp ngắn;
   - giật mình thì ngả và lùi khoảng .25 s, rồi hồi lại chậm.
5. **Đạo cụ cầm tay xếp theo tay đang nắm.** Cả hai tay đều giữ vật đúng tại điểm nắm. Tay xa: vẽ vật trên bàn tay, tay áo xa và tóc. Chân, thân, đầu và mặt vẫn che phần vật giao hình với chúng. Phần mái nằm trên đầu đi cùng lớp đầu. Tay gần: vẽ vật trên thân, mặt và tóc ở vùng giao. Với tư thế cẳng tay nâng lên và gập tại khuỷu, thứ tự từ dưới lên là bắp tay (vai tới khuỷu), vật, cẳng tay (khuỷu tới cổ tay) và bàn tay. Tay gần buông hoặc duỗi giữ cách xếp lớp theo điểm nắm. Ở mọi tư thế, điện thoại bám vào lòng bàn tay khi nâng, giữ và hạ.
6. **Tay xa nằm sau chân.** Khi ống tay áo, cổ tay hoặc bàn tay phía xa trùng hình với đùi, vẽ cả tay xa trước các lớp chân. Đùi che đúng phần giao nhau. Tay gần vẫn theo thứ tự lớp của tư thế.
7. **Chi tiết trên thân áo.** Sau lớp tô khối, thêm một đến hai nhóm chi tiết bám theo kiểu áo, như miệng túi, đường chiết eo, đường may gấu hoặc nếp vải nhỏ. Giữ nét nằm trong hình thân áo. Vẽ sau lớp màu và trước logo, cúc hoặc đạo cụ để các điểm nhận diện vẫn đọc được trong cảnh rộng.

## 5b. LUẬT BỐ TRÍ, CHIỀU SÂU, TAY ĐỨNG YÊN (người dùng 28/11)
- **Cỡ nhân vật:** ở cảnh toàn và cảnh trung, người cao tối đa **≈30% khung** (khoảng 324 px trên 1080p — đã giảm 10% từ mức cũ 1/3 khung / 360 px). **Ngoại lệ:** các góc quay cận / zoom / scale focus (`Close-up`, lấy nét vào nhân vật với nền làm mờ `DOF`) giữ nguyên kích cỡ lớn, không bị giới hạn trần này.
- **Bố trí theo toạ độ:**
  - Mỗi cảnh có đường chân trời `hz`. Nhân vật đặt tại (x, y), trong đó y là điểm chân chạm đất.
  - Cỡ đầu tính bằng `H = HMAX × depth(hz)(y)`, với `HMAX` = 90 (đã giảm 10% từ 100; ngoại trừ góc zoom/scale focus) và `depth` = (y − hz) / (1005 − hz). Càng gần chân trời thì càng nhỏ.
  - Người phía sau có y nhỏ hơn và được vẽ trước.
  - Tính độ dài bước theo cỡ người (`step ≈ .5H`) và giữ điểm đặt chân trụ trong tọa độ bối cảnh.
- **Xe cộ, nhà cửa:** vẽ thành khối 3D.
  - Xe (`car3d`) có đủ mặt hông, mặt đầu thu về điểm tụ, nóc sáng, cabin lùi vào giữa, bánh xe, đèn. Cùng tỉ lệ chiều sâu với người: xe dài khoảng 2,7 lần người cao.
  - Nhà (`building3d`) là khối hộp có mặt hông tối thu về điểm tụ.
- **Vật trên mặt đất vẽ theo thứ tự y:** mọi vật đứng trên mặt đất (người, xe, đồ vật đặt dưới đất) đưa vào một danh sách `[y, vẽ]` rồi sắp theo y. Vật xa vẽ trước, vật gần vẽ sau.
- **Không đứng vào chỗ vật khác chiếm:**
  - Trước khi đặt người, xác định vùng mặt đất mỗi đồ vật chiếm (xe chiếm khoảng x ± L/2 trên lòng đường).
  - Người chỉ đứng ở vùng đi được: vỉa hè, sàn nhà, sân. Không đặt người trên lòng đường cạnh xe hay trên mặt bàn, giường.
  - Lỗi 28/11: đàn em đứng đè lên xe vì xe vẽ trước người và người đặt trong khoảng xe chiếm.
- **Máy quay ngang tầm mắt:** đồ vật thấp hơn tầm mắt (xe, bàn) chỉ lộ một dải mặt trên mỏng.
- **Quần chúng:** thêm người phụ ở các không gian công cộng trong nhà lẫn ngoài trời, như hành lang trường, sảnh, quầy bar và vỉa hè. Chọn mật độ theo địa điểm, thời điểm và tình huống. Giữ trang phục, màu và tóc nhất quán qua các góc máy bằng seed cố định. Xen nhóm 2–3 người quay vào nhau trò chuyện, người đứng chờ và người đi theo các hướng khác nhau. So le vị trí, nhịp bước, hướng nhìn và cử chỉ. Chỉ đặt người trên mặt sàn và lối đi hợp lý. Xếp theo độ sâu cùng dàn chính, thu nhỏ và làm dịu chi tiết ở xa. Chừa đường đi và đường nhìn tới hành động chính. Khi bố trí người ở gần quầy, cửa hoặc mép hồ, kiểm tra vùng chiếm chỗ của vật thể trước.
- **Bàn ghế khi có người ngồi:** đặt mặt bàn giữa các vị trí ngồi, ghế đỡ đúng điểm hông và chân theo sàn. Kiểm tỉ lệ và khoảng cách ở cả góc rộng lẫn góc cận.
- **Hai người ôm hoặc hôn:** giữ hai gương mặt đọc được ở khung áp sát nhất. Kiểm tra điểm đặt tay, tóc và phần phản chiếu trong gương. Góc nghiêng hoặc bố trí lệch nhau giúp giữ khoảng trống giữa các đường nét.
- **Tay khi đứng yên không làm gì:** buông **gần thẳng** (`IDLE = [.03, -1.56]`). Không để khuỷu gập lửng lơ.

## 5c. QUY TẮC TỌA ĐỘ 3D (x, y, z) & TỈ LỆ ĐÁM ĐÔNG CHUẨN `videomau2.mp4`
- **Tọa độ thế giới `(x, y, z)` tính bằng mét:**
  - `x`: vị trí ngang tính từ tâm khung hình (`-3m .. +3m`), `y`: cao độ so với mặt sàn (`0` là đứng trên sàn), `z`: chiều sâu từ máy quay (`3.8m .. 9m`).
  - Máy quay chuẩn `CROWD_CAM`: `horizonY = 435` (đường chân trời quang học ngang ngực/vai ở `1080p`, **không** dùng mép chân tường làm chân trời), `camY = 1.84m`, `focal = 1020`, `zFocus = 3.9m`.
  - Dùng `worldToScreen({ x, y, z, heightScale })`: tại cùng mặt phẳng `z`, mọi nhân vật (cả chính lẫn phụ) dùng **cùng tỉ lệ thật 1:1** (`heightScale` chỉ dao động tự nhiên `0.94..1.03` cho người lớn; trẻ em `KID` thấp tự nhiên theo `torH/legL`). Hàng lùi sau `0.6–0.7m` chỉ thu nhỏ khoảng `12–16%`, không thu nhỏ thành người tí hon.
- **Bố trí đám đông đứng chụm (`crowdLayout(..., { cluster: true })`):**
  - Xếp ưu tiên **từ gần tới xa** (`priority` / `z` tăng dần) để hàng trước & nhân vật chính giữ vị trí, hàng sau tự né vào khe vai giữa hai người phía trước.
  - Giãn cách ngang tối thiểu cùng hàng khoảng `0.72H` (vai/tay áo có thể chạm nhẹ) và tránh chồng lấp mặt/tóc xòe giữa các hàng (`staggerHead = 0.94`).
  - Dùng `crispRim` mảnh thay vì viền hào quang dày khi nhiều nhân vật chồng lớp sát nhau.
- **Cá tính riêng của quần chúng (`crowdAct`):** ở trạng thái bình thường, mỗi nhân vật quần chúng phải có hành động, tư thế, nhịp chớp mắt và biểu cảm/cá tính riêng biệt đúng với vai và bối cảnh (không đồng loạt một kiểu). **Chỉ khi cảnh cần hiệu ứng đám đông** (biến cố, thông báo, cao trào thu hút chung) mới đồng bộ hướng nhìn/hành động hoặc tạo phản ứng lệch pha theo khoảng cách (`eventTime`, `dist`).

## 5d. GÓC NHÌN TỪ PHÍA SAU (`back: true`) & QUY TẮC NGỒI KHÔNG CHỒNG CHÉO / CẮT VẬT THỂ
- **Góc nhìn từ phía sau (`back: true` hoặc `facing: 'back'`):**
  - `person(c, S, { ...pose, back: true, turn })` hỗ trợ cả nhìn thẳng sau lưng (`turn: 0`) lẫn nhìn 3/4 sau vai (`turn: -0.7..0.7`), tự ẩn nét mặt (`headBack` mặc định theo `back`), chuyển đường viền ngực sang phom lưng phẳng, thay chi tiết trước ngực (khóa kéo, cúc, cà vạt, chữ B, túi trước) bằng chi tiết mặt sau đúng từng preset (mũ hoodie rủ lưng cho `MAX`, quai nón snapback sau đầu cho `TANNER`/`VENDOR`, cầu vai 4 vạch cho `PILOT`, dây nơ tạp dề cho `VENDOR`, dây đeo chéo cho `TRAVELER`, khăn choàng sau gáy cho `BUSKER`, sọc phản quang cho `GROUND_CREW`, bo sọc cam cho `BO`).
  - **Thứ tự lớp ở mặt sau:** Chân vẽ trước thân (để gấu áo khoác/váy che đúng phần hông); tay đưa ra trước ngực bị thân che, còn tay buông cạnh hông/đưa ra sau hiện rõ; tóc & phụ kiện đầu (`drawBackViewHair`) vẽ SAU thân & `headBall` để tóc dài gợn sóng (`CLEO`) + kẹp hoa hồng, tóc `bob`, `afro`, `beanie`, `bun`, `puffs` che kín đỉnh đầu, gáy và rủ tự nhiên trên lưng. Giày chuyển sang dáng vòm gót & đế sau (`heelBlend`) thay vì nhô mũi sang ngang. Xem [cast-back-view.png](tham-chieu/cast-back-view.png).
- **Quy tắc ngồi lên ghế, bàn không chồng chéo / không cắt vật thể (`sitPose`, `chair3D`, `table3D`, `sitFit`, `drawSeated`):**
  1. **Neo đáy hông vào mặt đệm (`seatY`):** Khi truyền `seatY` (hoặc dùng `sitPose(S, { seatHeight, groundY })`), `legGeom` khóa đáy đùi khít mặt trên đệm ghế (không để nhân vật tự tụt xuyên đệm hoặc lơ lửng). Góc gối & cổ chân tự giải theo chiều cao ghế để đế giày chạm đúng `groundY` (ghế thấp tự nâng nhẹ gối; ghế cao buông thẳng không xuyên sàn).
  2. **Kiểm tra khoảng hở bàn (`sitFit`):** Mặt dưới yếm/cạnh bàn bắt buộc cao hơn đỉnh đùi/váy khi ngồi ít nhất `0.04H` (`minTableUnderY`; nhân vật mặc váy cộng `0.05H` để phần váy phồng không đâm vào mặt bàn). Với bàn hở gầm (`!closedFront`), đầu gối và cẳng chân lọt gọn vào khoảng giữa 2 chân bàn; với bục/quầy kín (`closedFront: true`), tự đẩy ghế ra ngoài đủ tầm duỗi gối (`kneeReach + .18H`).
  3. **Bắt buộc tách lớp 3D khi vẽ người + ghế + bàn (không vẽ gộp 1 lượt):** Dùng `drawSeated(ctx, S, pose, { chair, table, relation, side, handsOnTable, rim })` hoặc tự tách lớp đúng góc nhìn:
     - *Nhìn trước / 3-4 / ngang không có bàn:* `chair3D('back')` → `person` → `chair3D('front')` (tay vịn).
     - *Ngồi nhìn từ phía sau (`back: true`):* `table3D('all')` (nếu ngồi trước bàn) → `chair3D('back')` (chân & đệm ghế) → `person` → `chair3D('front')` (tựa lưng ghế vẽ **ĐÈ** lên lưng dưới/hông để người ngồi lọt trong lòng ghế, không bị đùi/mông đè lên tựa ghế).
     - *Ngồi sau hoặc cạnh bàn có đặt tay lên bàn (`handsOnTable: true`):* `chair3D('back')` → `table3D('under')` (chân bàn xa) → `person` → `chair3D('front')` → `table3D('top')` (mặt bàn che đùi & chân) → `drawArmsOver(..., { forearmOnly: true })` (vẽ riêng cẳng tay + bàn tay đặt trên mặt bàn) → `table3D('props')` (đồ vật trên mặt bàn như màn hình laptop).
  4. **Váy khi ngồi chính diện & sau lưng (`drawSkirt`):** Khi `absT < .28`, váy tự chuyển sang dáng phồng đối xứng che kín 2 đầu gối và hông thay vì vồng lệch sang 1 bên. Xem [sit-no-clip-check.png](tham-chieu/sit-no-clip-check.png).

## 5e. HỆ 8 HƯỚNG (`DIR8`) × 8 HÀNH ĐỘNG (`ACTIONS_8`) & CHỌN GÓC TỰ ĐỘNG (`pickDir8`)
- **8 hướng chuẩn (`DIR8` / `TURNAROUND_8`):** `front`, `frontRight`, `right`, `backRight`, `back`, `backLeft`, `left`, `frontLeft`.
- **8 hành động chuẩn (`ACTIONS_8` / `anim8(action, dir, t, opts)`):** `idle`, `walk`, `run`, `jump`, `lie`, `sit`, `kick`, `wave`.
- **Chiều sâu tay góc sau (`person.js`):**
  - Góc 3/4 sau (`backRight` / `backLeft`, `absT >= .22`): đảo chiều sâu vai gần/xa (`farSd = -f`, `nearSd = f`) và giữ 2 vai sát mép ngoài lưng để tay xa bị thân che, tay gần vung đúng nhịp đối nghịch với chân.
  - Góc sau lưng thẳng (`back`, `absT < .22`): cả hai tay vung ra trước ngực đều nằm sau thân (`farInChest` / `nearInChest`); khi chạy (`run`), tay vung sau gập khuỷu gọn hướng về camera (vẽ `bàn tay → cẳng tay → bắp tay/khuỷu`), tay vung trước khép vào ngực bị lưng che tự nhiên.
- **Quy tắc nằm (`lie`):** Nằm xuống mặt đáy/sàn mặc định luôn dùng **góc nhìn ngang cơ thể** (`turn = ±1`, `back: false`); **chỉ khi góc quay từ trên xuống** (`topDown: true`) mới dùng góc **chính diện** (`turn: 0`).
- **Helper chọn góc tự động (`pickDir8`, `ACTION_DIR_RULES`):** Gọi `C2.pickDir8(dx, dz, { action })` để ánh xạ vector di chuyển `(Δx, Δz)` sang đúng hướng trong `DIR8`, hoặc tra cứu góc ưu tiên/tránh theo từng hành động trong `C2.ACTION_DIR_RULES` (xem chi tiết tại Mục 8 [QUY-TAC-DUNG-VA-KIEM-TRA.md](QUY-TAC-DUNG-VA-KIEM-TRA.md)).

## 6. Dàn nhân vật (màu, đồ)
| Nhân vật | Đồ | Tóc / đầu | Ghi chú |
|---|---|---|---|
| **Bo** | varsity thân `#2a2933`, tay áo kem `#efe4cf`, bo cam, chữ B cam viền kem trên ngực | đầu trọc màu tối, đường kính bằng 85% mẫu gốc, có cổ ngắn cùng tông đầu | [Bảng hai hướng đã duyệt](tham-chieu/bo-khoi-theo-goi.jpg) |
| **Max** | hoodie xanh lá `#5fa35a`, 2 dây rút | afro nâu `#5a3a26` vẽ SAU thân, không đè cổ/vai | |
| **Tanner** | áo khoác xanh than `#34495e`, cổ chữ V kem | mũ lưỡi trai đỏ `#d64040` | đứng thẳng hơn |
| **Cleo** | áo hồng đất `#e3a0b4` cổ ngang trễ hai vai, phần ngực áo nâng nhẹ, eo chiết, cúc trắng; váy xếp ly xanh than `#2f3a64`; hai chân trắng có bóng xám nhạt; giày búp bê đỏ sẫm | tóc dài gợn sóng nâu hạt dẻ `#5a3326`: lớp sau rủ xuống lưng (sau thân, không đè cổ/thân), mái lệch, lọn ôm thái dương, kẹp hoa hồng; mi cong + má hồng (`lash: true`) | thiết kế lại 28/11: xinh, sành điệu, hợp với tóc; cardigan dành cho trang phục trường học |

- **Thiết kế chính thức của Bo (duyệt 29/11/2026).** Dùng preset `BO` và bảng hai hướng đã duyệt. Cánh tay có chuyển sắc mềm và bỏ viền cứng. Hai bàn tay cùng cỡ 0,22H và cùng màu nền; tay xa có nét ngón thu nhỏ. Khi đứng thả lỏng, hai tay mở nhẹ để cả hai bàn tay lộ dưới ống tay. Vệt sáng mềm trên ống quần chạy theo trục đùi và ống chân, đổi hướng nhẹ tại gối.
- **Cleo khi đổi màu áo:** gấu áo rộng tối thiểu 0,68H để phủ bề ngang khoảng 0,64H của hai đùi tại hông. Dùng cho áo đen, xám và các màu thay thế. Áo hồng giữ eo chiết và váy xếp ly, với cổ ngang trễ hai vai. [Ảnh đối chiếu](tham-chieu/cleo-ti-le-than-ao.jpg).
- **Thiết kế chính thức của Cleo (duyệt 29/11/2026).** Đầu tròn trắng ngà có đổ khối, nhỏ hơn 18% so với mẫu gốc, nâng lên để thấy đoạn cổ nối với thân, bỏ vòng bo elip ở chân cổ, nét mặt tối, tóc nâu theo ảnh mẫu ngày 29/11: mái rẽ lệch, kẹp hoa hồng lật ngang cùng mái theo hướng quay mặt, một lọn mảnh ôm má, tóc sau rủ theo nhiều lớp sóng chữ S đến eo và có vệt sáng chạy theo từng lọn. Thân áo cong nhẹ ở phần ngực, với điểm tạo khối nâng lên khoảng 0,04H. Dùng vùng sáng rộng trên vải và bóng mềm phía dưới để tạo độ tròn theo hướng nhân vật. Đường viền thân đi từ vai, cong ở phần ngực rồi thu dần về eo theo nét đen người dùng phác trên mẫu váy đen. Cả ba mẫu dùng cùng đường cong theo bề rộng thân. Mẫu áo hồng có cổ ngang trễ vai, đường cổ và khối ngực áo nâng nhẹ. Hai góc trên của thân giữ hình khối và cùng màu trắng với vùng cổ. Mép hai ống tay cong nhẹ theo nét phác của người dùng. Hai cánh tay tạo khối bằng chuyển sắc mềm, mép ngoài không có nét viền hay dải bóng cứng. Hai bàn tay trắng ngà, cùng cỡ 0,18H. Hai chân trắng có chuyển sắc ngang để tạo khối, chân xa sẫm nhẹ để tách lớp. Bản Cleo trưởng thành có hai mẫu cổ nâng nhẹ trong `CLEO_OUTFITS`: `straight` cổ ngang hai dây và `vNeck` cổ chữ V. [Bảng mẫu Cleo](tham-chieu/cleo-ba-mau-toc-theo-huong-mat.jpg).

## 7. Không làm
- Không dùng kit cũ (đã xoá 28/11) và không dùng 3D thật cho phong cách này.
- Không thêm nét viền đen. Không dùng màu đen tuyệt đối cho đầu.
- Không chép nhân vật của One Small IF, chỉ học cách vẽ.
- Sửa thì đặt cạnh khung gốc **cùng tỉ lệ đầu** và soi nhiều khung, không nhìn mỗi một hình.
- **Nhân vật mặc váy** (bao gồm `CLEO`, `CLEO_OUTFITS` và mọi preset dùng váy): phải đặt `hipGap: .115`, `thighW: .115` và vẽ váy qua `drawSkirt(...)` / `OUTFIT_DECO.skirt(...)` để váy tự tỏa khi bước đi, ôm vồng qua đầu gối và bo tròn góc sau vào hông khi ngồi xuống mà không lộ đùi (xem [cleo-ngoi-vay-co-gian.png](tham-chieu/cleo-ngoi-vay-co-gian.png)).
