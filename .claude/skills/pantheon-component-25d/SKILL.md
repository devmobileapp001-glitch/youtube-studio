---
name: pantheon-component-25d
description: Dựng, tái sử dụng và mở rộng bối cảnh, nội thất, đạo cụ, ánh sáng và dàn nhân vật Canvas 2.5D / 3D cho PantheonIF. Dùng khi dựng cảnh mới hoặc lấy lại nhà Bo, nhà Cleo, hội trường, bến xe, xe buýt, siêu thị, phòng học, phòng khách để lắp vào phim PantheonIF.
---

# Component Dựng Bối Cảnh PantheonIF (2.5D & 3D)

Hệ thống bối cảnh của PantheonIF gồm **2 bộ công cụ bổ trợ nhau**, đều chuẩn hóa theo 4 video mẫu (`mãu 1.mp4`, `mẫu 2.mp4`/`u4.mp4`, `u3.mp4`, `u5.mp4` — xem [phân tích chi tiết](../../dung-phim-pantheon/references/phan-tich-boi-canh-video-mau.md)):

1. **Bộ Helper 2.5D Canvas (`scene2d.js`, export qua `char2d.js`):** Dùng cho phần lớn cảnh dựng nhanh theo phong cách *Front-Ortho 2.5D* hoặc *1-Point/2-Point Perspective* (`channels/pantheonif/bo-cong-cu/nhan-vat-2d/env/scene2d.js`).
2. **Bộ Mesh 3D Perspective (`component-25d/`):** Dùng khi cần xoay camera tự do trong không gian cố định (nhà Bo, nhà Cleo, hội trường, bến xe, xe buýt). Mã và dữ liệu nằm trong [assets/canvas-25d](assets/canvas-25d), liên kết đến `channels/pantheonif/bo-cong-cu/component-25d/`.

---

## 1. Quy tắc vẽ bối cảnh chuẩn 4 Video Mẫu (Bắt buộc)

1. **Lineless & Tách khối bằng sắc độ:** Không vẽ nét viền đen quanh tường, sàn hay đồ nội thất. Tách lớp bằng chênh lệch độ sáng `12–25%`, bóng tiếp xúc (`castGroundShadow`) và vệt highlight mảnh ở cạnh đón sáng.
2. **Chọn đúng 1 trong 2 hệ phối cảnh:**
   - **Front-Ortho 2.5D** (phòng ngủ, bếp, lớp học, cửa hàng, phòng khách, hành lang locker): tường sau phẳng vuông góc camera + sàn hội tụ (`floorGrid`), thảm hình thang (`rugPerspective`), cửa mở lùi sâu (`doorwayLight`), đồ vật lộ 2–3 mặt (`box3D`).
   - **1-Point / 2-Point Perspective** (siêu thị `shelfPerspective`, nhà thi đấu `bleachers`, sân bay, mặt cắt nhà 2 tầng): đường trần, sàn, dãy kệ/cột trụ hội tụ về điểm tụ `VP`.
3. **Kiến trúc 5 lớp chiều sâu:**
   - *Lớp 1 (Ngoại cảnh):* làm mờ `cameraDOF` `3–6px`, hạ tương phản.
   - *Lớp 2 (Tường & Khung):* tường phân 2–3 dải `wallBanded` (tường trên gradient + chair rail có bóng dưới + wainscoting + baseboard có gờ sáng trên), kính phản chiếu 45° `windowGlass`, cột `pillar3D`, dây cờ `buntingFlags`.
   - *Lớp 3 (Sàn & Phản chiếu):* `floorGrid` / ván gỗ / gạch caro + `rugPerspective` + phản chiếu dọc mềm `floorReflection` (`alpha 0.08–0.16`) trên sàn bóng.
   - *Lớp 4 (Đồ vật 2.5D & Nhân vật):* mọi vật đứng trên sàn có `castGroundShadow` ngược hướng đèn; kệ hàng xếp theo nhịp lặp 4–6 món + tag giá vàng; chậu cây `plantPot`, tranh bo viền dày `wallArt`.
   - *Lớp 5 (Ánh sáng, Tiền cảnh & Không khí):* `doorwayLight` (vệt sáng cửa + hạt bụi), `godRays`, `spotlightBeams`, tiền cảnh tạo khung (bàn/xe đẩy/tay POV) và `vignette`.
4. **Đồng bộ ánh sáng:** `crispRim` trên nhân vật (`3.4px`, `alpha 0.88`) và `castGroundShadow` trên sàn phải khớp cùng một hướng đèn/cửa sổ chính.
5. **Ngưỡng Hoàn Thiện Bối Cảnh ("Luật 15+ Chi tiết" & Kỷ luật Bão hòa `23% vs 52%` — đo trên 2.137 frame):**
   - **Màu nền dịu (`saturation ~23%`), nhân vật & đạo cụ chính bật (`~52%`):** Bối cảnh nhiều chi tiết nhưng dùng tông trầm/pastel sạch để không bao giờ tranh ánh nhìn với nhân vật.
   - **Phân bổ chi tiết 3 vùng (`Mid > Top ≥ Floor`):** Không để khoảng tường trống bệch. Mỗi cảnh nội thất phải có tối thiểu **12–18 chi tiết vi mô** (tủ trên/dưới, `backsplashTiles`, `wallShelfProps`, `curtainWindow`, `wallClock`, `wallSwitch`, `wallArt`, `plantPot`, `rugPerspective`, `ambientOcclusion` ở chân tường & gầm tủ).
   - **Công thức trang trí nhanh theo loại phòng:**
     - *Bếp:* `wallBanded` + `backsplashTiles` + `shakerCabinet` trên/dưới + máy hút mùi + bếp có nồi/ấm + lò vi sóng LED + `wallShelfProps` (4 cốc màu) + `curtainWindow` + `wallSwitch` + `ambientOcclusion` gầm tủ.
     - *Phòng khách / Ngủ:* `wallBanded` (sọc mờ) + `doorwayLight` + `curtainWindow` + `wallArt` (2–3 khung bo dày) + `wallClock` + `plantPot` + `rugPerspective` có tua rua + bàn ghế/sofa + giỏ đồ tiền cảnh.
     - *Trường / Siêu thị / Sân bay:* `floorGrid` + `floorReflection` + biển treo trần/dây cờ `buntingFlags` + kệ hàng `shelfPerspective`/tủ locker/cột `pillar3D` + ổ cắm/`cableCord` + **8–18+ quần chúng 3 tầng**.
6. **Checklist chống lỗi vẽ sai phối cảnh & hình thái đạo cụ (Bắt buộc kiểm tra):**
   - **Hướng xe khớp làn đường:** Trên đường ngang (`drawCityDowntown`, `drawRiverBridge`, `drawSuburbanStreet`) dùng `view: 'side'` với `dir: 1` / `-1`. Trên đường tụ 1 điểm (`drawCrosswalkStreet`, `drawDesertHighway`) **cấm đặt xe nằm ngang chắn đường** — bắt buộc dùng `view: 'front'` (làn chạy tới) và `view: 'rear'` (làn chạy đi).
   - **Đúng giải phẫu phương tiện (`env/vehicles.js`):** Xe phải có hốc bánh khoét vào thân, mâm 5 chấu + đĩa phanh, khe cửa & tay nắm, gương chiếu hậu, kính phản chiếu 45° + nội thất mờ, đèn pha có chóa; không vẽ tạm 1 hình thang + 2 vòng tròn.
   - **Đúng logic & kết cấu công trình (`env/props.js`):** Đèn giao thông (`trafficLight`) chỉ sáng **đúng 1 bóng** (`red` | `yellow` | `green`); cầu vòm (`archBridge`) phải có trụ cắm xuống nước + vòm trên cầu nối cáp treo thẳng đứng xuống dầm; cây dừa (`palmTree`) phải có đốt thân + tàu lá Bezier có lá chét rủ (cấm vẽ elip cánh quạt); cao ốc (`building25D`) phải có mặt bên 3D + tầng trệt cửa kính.

---

## 2. Bảng Helper 2.5D (`scene2d.js` / `char2d.js`)

Import trực tiếp từ `channels/pantheonif/bo-cong-cu/nhan-vat-2d/char2d.js`:

| Nhóm | Helper | Công dụng chính |
|---|---|---|
| **Tường & Trang trí** | `wallBanded(c, x, y, w, h, opts)` | Tường 2–3 dải: gradient trên, sọc mờ, `chair rail` có bóng dưới, `wainscoting`, `baseboard` có gờ sáng trên. |
| | `backsplashTiles`, `wallShelfProps`, `wallClock`, `wallSwitch` | Gạch ốp bếp/tắm có viên thoi nhấn, kệ nổi treo tường có cốc/lọ màu, đồng hồ 12 chấm, công tắc đèn tường. |
| | `wallArt`, `buntingFlags`, `ambientOcclusion` | Khung tranh bo `matting` dày, dây cờ tam giác treo võng, dải bóng tiếp xúc `AO` gầm tủ/chân tường. |
| **Ánh sáng & Kính** | `curtainWindow(c, x, y, w, h, opts)` | Cửa sổ hoàn chỉnh: ngoại cảnh mờ `DOF`, khung chữ thập, kính 45°, rèm xếp nếp buộc đai 2 bên, bậu cửa sổ. |
| | `doorwayLight`, `windowGlass`, `godRays`, `spotlightBeams` | Cửa mở hé + vệt sáng sàn + hạt bụi, phản chiếu kính 45°, tia nắng xiên, đèn sân khấu hình nón. |
| | `crispRim(ctx, layer, opts)` / `vignette(c, W, H, strength)` | Viền sáng nhân vật `3.4px` sắc nét đồng bộ hướng đèn + tối nhẹ 4 góc. |
| **Sàn & Phối cảnh** | `floorGrid`, `floorReflection`, `rugPerspective` | Sàn phối cảnh 1 điểm tụ, phản chiếu dọc mềm trên sàn bóng, thảm hình thang họa tiết thoi + tua rua. |
| | `cameraDOF`, `castGroundShadow` | Làm mờ hậu/tiền cảnh và bóng tiếp xúc trên sàn. |
| **Nội thất, Đạo cụ & FX** | `box3D`, `pillar3D`, `car3D`, `device3D`, `machine3D` | Khối 2.5D lộ 2–3 mặt sáng/tối, cột trụ tròn, xe cộ (ủy quyền sang `vehicles.js`), màn hình/điện thoại, tủ máy. |
| **Phương tiện (`env/vehicles.js`)** | `drawVehicle`, `sedan25D`, `suv25D`, `taxi25D`, `bus25D`, `truck25D`, `bike25D`, `wheel25D` | 6 loại xe chi tiết (hốc bánh, mâm 5 chấu, khe cửa, kính 45°, đèn chóa) hỗ trợ đủ **3 góc nhìn** `side`, `front`, `rear`. |
| **Đạo cụ & Kiến trúc (`env/props.js`)** | `palmTree`, `cityTree`, `trafficLight`, `beachUmbrella`, `building25D`, `archBridge`, `checkoutCounter` | Cây dừa lá chét rủ, cây đô thị 3 tầng tán, đèn giao thông đúng 1 bóng sáng, ô 6 múi + ghế, cao ốc 2.5D, cầu vòm cáp treo, quầy thu ngân POS + băng chuyền. |
| | `shakerCabinet`, `chainLinkFence`, `cableCord`, `crowdDots` | Tủ bếp/y tế panel lõm + mặt đá, hàng rào lưới 45°, dây sạc võng, đám đông khán đài lớn. |
| | `bleachers`, `shelfPerspective`, `plantPot`, `attemptBadge` | Khán đài bậc thang, kệ siêu thị 1 điểm tụ, chậu cây lá oval, HUD đếm Attempt. |
| | `teleportRings`, `dustPuffs`, `statusPill` | Vòng năng lượng dịch chuyển, bụi trượt phanh dưới giày, thẻ trạng thái tốc độ/thông số. |
| **Phòng nội thất (`env/rooms.js`)** | `drawKitchenRoom`, `drawLivingRoom`, `drawBedroom`, `drawBathroom`, `drawHouseCutaway` | 5 bối cảnh gia đình hoàn thiện 18–22 chi tiết (bếp, phòng khách, phòng ngủ ngày/đêm, phòng tắm ngày/đêm, mặt cắt nhà 2 tầng chuẩn `u3`). |
| **Công cộng & Trường (`env/publicSets.js`)** | `drawSchoolHallway`, `drawClassroom`, `drawGymCourt`, `drawHospitalRoom`, `drawDoctorOffice`, `drawSupermarketAisle`, `drawConvenienceStore`, `drawAirportTerminal` | 8 bối cảnh công cộng (hành lang locker, lớp học, nhà thi đấu/dạ hội tím, bệnh viện ECG, phòng khám, siêu thị 1 điểm tụ, tiệm tạp hóa, nhà ga sân bay `C40`). |
| **Bầu trời, Ngoại cảnh & Xe (`env/exteriors.js`)** | `drawSkyClouds`, `drawDesertHighway`, `drawSuburbanStreet`, `drawParkingStorefront`, `drawSoccerFieldNight`, `drawStadiumNight`, `drawOceanPierSunset`, `drawCarCabinPOV` | 8 bối cảnh bầu trời (`day`/`sunset`/`night`/`aboveClouds`), cao tốc sa mạc, phố ngoại ô, bãi đỗ xe cửa hàng thu, sân bóng đêm, sân vận động, cầu cảng hoàng hôn, cabin xe hơi POV. |
| **Bối cảnh mở rộng (`env/extraSets.js`)** | `drawDaycareRoom`, `drawBoardroom`, `drawDinerExterior`, `drawTalkShowStage`, `drawSchoolExterior`, `drawFootballFieldTopDown`, `drawLakeDock`, `drawMountainPeak` | 8 bối cảnh bổ sung (nhà trẻ, phòng họp `Q3 GROWTH`, quán ăn sa mạc neon `PIE`, trường quay Talk Show, mặt tiền trường gạch đỏ, sân bóng bầu dục top-down, cầu gỗ hồ nước, đỉnh núi tuyết trên biển mây). |
| **Đô thị, Sông, Biển & Thư viện (`env/worldSets.js`)** | `drawLibrary`, `drawCityDowntown`, `drawCrosswalkStreet`, `drawRiverBridge`, `drawTropicalBeach`, `drawSupermarketCheckout` | 6 bối cảnh thế giới mở (thư viện kệ sách 5 tầng, thành phố cao ốc ngày/đêm, ngã tư vạch ngựa vằn & xe cộ, sông & cầu vòm, bãi biển nhiệt đới ban ngày, quầy thu ngân siêu thị `LANE 4`). |

---

## 3. Bộ Mesh 3D (`component-25d/`) theo địa điểm có sẵn

Dùng khi cần camera xoay góc tự do trong các bối cảnh đã thiết kế sẵn tại `channels/pantheonif/bo-cong-cu/component-25d/` ([Bản thiết kế gốc](../../../channels/pantheonif/videos/crush-bathroom-portal/thiet-ke/README.md)):

| Tài sản | Điểm vào |
|---|---|
| Hành lang, cửa phòng tắm, phòng tắm và bếp nhà Bo | `bo-hall`, `bo-door`, `bo-bath`, `bo-kitchen` |
| Nhà cũ Cleo | `cleo-hall`, `cleo-bath` |
| Hội trường và khán giả | `school-stage`, `school-crowd` |
| Bến xe, nội thất xe buýt, hiên và sảnh nhà mới Cleo | `bus-stop`, `bus-interior`, `cleo-porch`, `cleo-foyer` |
| Dàn chính | `BO`, `CLEO`, `CLEO_OUTFITS`, `MAX`, `TANNER` từ `index.mjs` |
| Dàn phụ | [Dữ liệu mẫu](assets/canvas-25d/mau-crush-bathroom/quan-chung.json) (60 ghế, 8 học sinh có tên, 10 vai phụ) |
| Vật liệu phòng, phép chiếu, các lớp vẽ | `noi-that.mjs`, `phoi-canh.mjs` |

### Lắp vào cảnh 3D (`component-25d`)
1. Dùng [mặt bằng mẫu](assets/canvas-25d/mau-crush-bathroom/khong-gian.json) và dữ liệu dàn phụ khi quay lại đúng địa điểm; đo mặt sàn theo mét (`[x,z,y]` trong JSON, `[x,y,z]` khi chiếu camera).
2. Gọi `drawSet(ctx, layout, view, state)` từ [index.mjs](assets/canvas-25d/index.mjs) với `camera`, `open`, `angle`, `portal`, `feed`, `guard` (hoặc `crowd`, `drawAudience`, `t`, `beat` ở hội trường). Dùng `drawActor(...)` cho vai ngoài dàn ghế.
3. Khóa bản lề, tay nắm và lớp che của khẩu độ khi cắt qua hai phía cửa; kiểm tối thiểu 1 góc toàn và 1 góc giao hình bằng [Preview Canvas](../../../channels/pantheonif/videos/crush-bathroom-portal/thiet-ke/code/xem-thu.html).

```js
import { drawSet, drawAudience } from './component-25d/index.mjs';

drawSet(ctx, layout, 'school-crowd', {
  crowd,
  drawAudience,
  t: 0.9,
  beat: 'applause',
});
```
