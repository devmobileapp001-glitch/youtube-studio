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
4. **Đồng bộ ánh sáng:** `crispRim` trên nhân vật và `castGroundShadow` trên sàn phải khớp cùng một hướng đèn/cửa sổ chính.

---

## 2. Bảng Helper 2.5D (`scene2d.js` / `char2d.js`)

Import trực tiếp từ `channels/pantheonif/bo-cong-cu/nhan-vat-2d/char2d.js`:

| Nhóm | Helper | Công dụng chính |
|---|---|---|
| **Tường & Trang trí** | `wallBanded(c, x, y, w, h, opts)` | Tường 2–3 dải: gradient trên, sọc mờ tùy chọn, `chair rail` có bóng dưới, `wainscoting`, `baseboard` có gờ sáng trên. |
| | `wallArt(c, x, y, w, h, opts)` | Khung tranh tối + bo `matting` dày + tranh tối giản (`landscape` / `abstract`) + bóng đổ dưới khung. |
| | `buntingFlags(c, x1, y1, x2, y2, opts)` | Dây cờ tam giác treo võng nhẹ cho cửa hàng, nhà trẻ, hội trường. |
| **Ánh sáng & Kính** | `doorwayLight(c, x, y, w, h, opts)` | Cửa mở hé lộ hành lang sáng + cạnh dày cánh cửa + vệt sáng hình thang trên sàn + hạt bụi. |
| | `windowGlass(c, x, y, w, h, opts)` | Vách kính / cửa sổ có 3 dải phản chiếu chéo ~45°. |
| | `godRays(c, rays, col)` / `spotlightBeams(c, beams, opts)` | Tia nắng xiên từ cửa sổ hoặc chùm đèn sân khấu hình nón. |
| | `crispRim(ctx, layer, opts)` / `vignette(c, W, H, strength)` | Viền sáng nhân vật sắc nét đồng bộ hướng đèn + tối nhẹ 4 góc. |
| **Sàn & Phối cảnh** | `floorGrid(c, W, H, floorY, opts)` | Sàn gạch / vạch phối cảnh 1 điểm tụ. |
| | `floorReflection(c, floorY, H, drawFn, opts)` | Phản chiếu dọc lật ngược mềm trên sàn bóng hành lang/sân bay/phòng khách. |
| | `rugPerspective(c, cx, y, topW, botW, h, opts)` | Thảm hình thang 1 điểm tụ, họa tiết thoi thu nhỏ + tua rua 2 bên. |
| | `cameraDOF(c, blurPx, drawFn)` / `castGroundShadow(...)` | Làm mờ hậu/tiền cảnh và bóng tiếp xúc trên sàn. |
| **Nội thất & Đạo cụ** | `box3D`, `pillar3D`, `car3D`, `device3D`, `machine3D` | Khối 2.5D lộ 2–3 mặt sáng/tối, cột trụ tròn, xe cộ, màn hình/điện thoại, tủ máy. |
| | `shakerCabinet`, `chainLinkFence`, `cableCord`, `crowdDots` | Tủ bếp/y tế panel lõm + mặt đá, hàng rào lưới 45°, dây sạc võng, đám đông khán đài lớn. |
| | `bleachers`, `shelfPerspective`, `plantPot`, `attemptBadge` | Khán đài bậc thang, kệ siêu thị 1 điểm tụ, chậu cây lá oval, HUD đếm Attempt. |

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
