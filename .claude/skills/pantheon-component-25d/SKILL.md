---
name: pantheon-component-25d
description: Tái sử dụng hoặc mở rộng bối cảnh, nội thất, máy quay, đạo cụ và dàn nhân vật Canvas 2.5D đã thiết kế cho PantheonIF. Dùng khi muốn lấy lại nhà Bo, nhà Cleo, hội trường, bến xe, xe buýt, nhóm quần chúng hay vật liệu tường để lắp vào cảnh PantheonIF mới.
---

# Component Canvas 2.5D của PantheonIF

Mã và dữ liệu nằm trong [assets/canvas-25d](assets/canvas-25d), liên kết đến `channels/pantheonif/bo-cong-cu/component-25d/` của YouTube Studio. Import từ đường dẫn kit trong workspace để mã và bộ nhân vật dùng chung được phục vụ cùng dự án. [Bản thiết kế gốc](../../../channels/pantheonif/videos/crush-bathroom-portal/thiet-ke/README.md) ghi vị trí, vật liệu và trạng thái đạo cụ theo cảnh.

## Chọn tài sản theo cảnh

| Tài sản | Điểm vào |
|---|---|
| Hành lang, cửa phòng tắm, phòng tắm và bếp nhà Bo | `bo-hall`, `bo-door`, `bo-bath`, `bo-kitchen` |
| Nhà cũ Cleo | `cleo-hall`, `cleo-bath` |
| Hội trường và khán giả | `school-stage`, `school-crowd` |
| Bến xe, nội thất xe buýt, hiên và sảnh nhà mới Cleo | `bus-stop`, `bus-interior`, `cleo-porch`, `cleo-foyer` |
| Dàn chính | `BO`, `CLEO`, `CLEO_OUTFITS`, `MAX`, `TANNER` từ `index.mjs`, dùng cùng bộ `nhan-vat-2d` của kênh |
| Dàn phụ | [Dữ liệu mẫu](assets/canvas-25d/mau-crush-bathroom/quan-chung.json) có 60 ghế, gồm tám mẫu học sinh có tên, cùng mười vai khách, nhân viên và hành khách |
| Vật liệu phòng, phép chiếu, các lớp vẽ | `noi-that.mjs`, `phoi-canh.mjs` |

## Lắp vào cảnh

1. Dùng [mặt bằng mẫu](assets/canvas-25d/mau-crush-bathroom/khong-gian.json) và dữ liệu dàn phụ khi quay lại đúng địa điểm. Nếu đổi địa điểm hoặc chỗ ngồi, tạo dữ liệu riêng cho phim đó. Đo mặt sàn theo mét. Tọa độ điểm neo trong JSON dùng `[x,z,y]`, còn hàm chiếu camera và các điểm vẽ dùng `[x,y,z]`.
2. Gọi `drawSet(ctx, layout, view, state)` từ [index.mjs](assets/canvas-25d/index.mjs). Các tùy chọn thường dùng là `camera`, `open`, `angle`, `portal`, `feed` và `guard`. Ở hội trường, truyền `crowd`, `drawAudience`, thời gian `t` và `beat` bằng `idle`, `applause` hoặc `leak`. Dùng `drawActor(ctx, actor, x, y, H, t, options)` cho từng vai ngoài dàn ghế.
3. Khóa bản lề, tay nắm và lớp che của khẩu độ khi cắt qua hai phía cửa. Bám điểm chân, mặt ghế và điểm nắm đạo cụ khi xếp lớp. Giữ cùng ID ghế và seed qua các góc hội trường. `turnDelaySec` làm phản ứng lan theo hàng. Đặt mái, kẹp tóc, tay và đạo cụ theo rig PantheonIF.
4. Kiểm tối thiểu một góc toàn và góc giao hình của bối cảnh được dùng, cùng trạng thái đóng/mở hoặc phản ứng đám đông nếu có. [Preview Canvas của phim nguồn](../../../channels/pantheonif/videos/crush-bathroom-portal/thiet-ke/code/xem-thu.html) chạy qua HTTP nội bộ từ thư mục gốc kênh.

Ví dụ gọi tại một frame hội trường sau khi đọc hai file JSON:

```js
import { drawSet, drawAudience } from './component-25d/index.mjs';

drawSet(ctx, layout, 'school-crowd', {
  crowd,
  drawAudience,
  t: 0.9,
  beat: 'applause',
});
```
