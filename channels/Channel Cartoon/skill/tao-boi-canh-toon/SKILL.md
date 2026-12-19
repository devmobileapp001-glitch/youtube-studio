---
name: tao-boi-canh-toon
description: Dựng bối cảnh, đạo cụ, thiên nhiên, nội thất, xe cộ và thành phố 3D Toon bằng Three.js đồng bộ cel-shading 3 tầng và viền mực với bộ nhân vật tao-nhan-vat-toon (Bo, Cleo, quần chúng). Gồm 57 model/component tách rời dễ tái sử dụng (6 loại cây, cỏ hoa, đá, dãy núi, mây, khói, giọt nước, bàn ghế, sofa, xe đạp, mô tô, ô tô, xe buýt, nhà gỗ, nhà đơn, quán phố, chung cư, cao ốc, trường học, cả thành phố và đạo cụ đường phố), trình xem 360° ngoại tuyến và xuất GLB.
---

# Tạo Bối Cảnh & Đạo Cụ Toon Three.js (`tao-boi-canh-toon`)

Bộ thư viện 57 component Three.js r170 tách rời từng vật thể, dùng chung lõi cel-shading 3 tầng + viền mực `#231e35` và **tỷ lệ 1:1 với nhân vật `tao-nhan-vat-toon`** (`Bo = 2.76` đơn vị ≈ `1.70 m`, `1 m ≈ 1.62` đơn vị; truyền `{ meterScale: true }` nếu muốn quy về `1 đơn vị = 1 mét`).

## Cấu trúc mô-đun (57 component)

Đọc chi tiết từng hàm và tham số trong [danh-muc-component.md](references/danh-muc-component.md):
- `assets/core/toon.mjs` — lõi `createKit(THREE)` (cel shader 3 tầng, viền mực `BackSide`, `box`, `ball`, `cyl`, `cone`, `torus`, `tube`, `branch`, `rockGeo`, `gableRoof`).
- `assets/components/nature.mjs` — **14 mẫu:** 6 loại cây (`Oak`, `Pine`, `Sakura`, `Palm`, `Maple`, `Willow`), bụi cây hoa, khóm cỏ, khóm hoa 5 cánh, đá nhỏ, tảng đá rêu, mỏm đá vách, ngọn núi tuyết, dãy núi nhiều tầng.
- `assets/components/fx.mjs` — **6 mẫu động:** mây (`fluffy`/`long`/`storm`), luồng khói bay lên, giọt nước + vòng sóng, hồ nước gợn sóng, bếp lửa trại, cụm hạt mưa rơi.
- `assets/components/furniture.mjs` — **10 mẫu:** bàn ăn, bàn học, bàn làm việc & PC, bàn tròn café, ghế gỗ (`seatY = 0.72`), ghế học sinh, sofa 3 chỗ, ghế băng công viên, tủ sách 4 tầng, giường ngủ.
- `assets/components/vehicles.mjs` — **7 mẫu động (bánh xoay thật):** xe đạp có giỏ, mô tô thể thao, xe tay ga Vespa, ô tô Sedan, SUV địa hình, bán tải chở hàng, xe buýt trường học/thành phố.
- `assets/components/buildings.mjs` — **8 mẫu:** nhà gỗ ống khói, nhà đơn 2 tầng, quán café 2 tầng, chung cư 5 tầng, cao ốc văn phòng kính, trường học tháp đồng hồ, đình gỗ, và **thành phố hoàn chỉnh (`createCityBlock`)** ghép từ chính các component trên.
- `assets/components/props.mjs` — **12 mẫu:** đèn đường, đèn giao thông đổi màu, máy bán nước, hòm thư, thùng rác, hàng rào gỗ, thùng gỗ, chậu cây, ba lô, ly cà phê/trà sữa, điện thoại, biển báo.

## Cách tái sử dụng trong cảnh phim Three.js

```js
import * as Kit from './tao-boi-canh-toon/assets/index.mjs'

const tree = Kit.createSakuraTree(THREE, { position: [5, 0, -4], seed: 12 })
const car  = Kit.createSedanCar(THREE, { color: '3b76b8', position: [0, 0, 2.5] })
const city = Kit.createCityBlock(THREE)
scene.add(tree.root, car.root, city.root)

// Mỗi khung hình (chỉ cần gọi nếu component có update):
tree.update?.(seconds)
car.update?.(seconds)
city.update?.(seconds)
```

## Dựng trình xem Catalog 360° & Xuất GLB

Đặt `SKILL` là thư mục chứa tệp này và `THREE_DIR` trỏ đến Three.js r170:

```sh
export THREE_DIR="$HOME/youtube-studio/channels/Channel Cartoon/If Kungfu/.toon-tools/node_modules/three"
# 1. Dựng trình xem Catalog 360° + Demo Thành phố (chạy ngoại tuyến):
node "$SKILL/scripts/build-viewer.mjs" "assets/toon-world-kit"

# 2. Xuất 1 component riêng lẻ hoặc nhiều component sang GLB:
node "$SKILL/scripts/export-glb.mjs" "assets/toon-world-kit/models" oak-tree sedan-car wood-cabin city-block
# Hoặc xuất cả 57 model:
node "$SKILL/scripts/export-glb.mjs" "assets/toon-world-kit/models" --all
```

## Quy tắc kiểm tra chất lượng trước khi giao
- Kiểm tra tỷ lệ bằng cách bật nút **Hiện Bo & Cleo** ngay cạnh bàn, ghế, xe, cửa nhà trong `Studio.html`: mặt ghế cao ngang đầu gối Bo/Cleo, bàn ngang hông/bụng, cửa nhà cao hơn đỉnh tóc Bo, nóc ô tô ngang vai–mắt.
- Luôn soi ảnh render thực ở nhiều góc (chính diện, 3/4, toàn cảnh thành phố) để đảm bảo không có mặt chồng răng cưa (z-fighting), vật trôi lơ lửng hay viền mực quá dày nuốt chi tiết nhỏ.
- Khi cần tùy biến hình khối riêng cho một dự án phim, sao chép thư mục `assets/` sang thư mục dự án rồi sửa bản sao, không phá vỡ API chung của bộ skill.
- Ghi rõ định dạng, giới hạn GLB (viền mực và cel-shader 3 tầng thuộc Three.js; GLB dùng `MeshStandardMaterial` kết hợp màu đỉnh khi có) và cập nhật `INDEX.md`.

## Bản Final · 16/12/2026

- Chọn cây, bụi, cỏ hoặc hoa rồi kéo **Gió** từ 0 đến 200%. Tham số `wind` mặc định 1, bằng 0 để giữ yên bộ xương. Chín mẫu dùng SkinnedMesh 22 xương, riêng dừa có 26. Cành và ngọn đung đưa lệch pha. Thông có 11 tầng, liễu có 40 dải, cỏ có 164 lá. Đá có vân khoáng. Màu sườn núi phụ thuộc cao độ và độ dốc.
- Mây có 3 biến thể. Khói nhạt dần. Giọt nước chạm mặt nước ở 0,672 giây trong chu kỳ 1,6 giây. Trong 76 hạt mưa có 20 hạt tạo vòng sóng ở điểm rơi.
- Kính trước và sau bám bề mặt cabin. Bánh quay theo quãng đường và bán kính. Truyền `speed` theo đơn vị mô hình mỗi giây. Xe hướng +X, khi đặt vào đường thẳng cần đồng bộ quãng đường với `speed * t` và tỷ lệ của root. Đặt `speed: 0` khi đỗ.
- Trình xuất đọc lại bằng GLTFLoader, thử AnimationMixer và kiểm tra tổng trọng số. 22 mẫu GLB có hoạt ảnh nhúng, gồm 9 Wind, 6 Flow và 7 Drive. Wind lặp 8 giây. Flow và Drive là đoạn chuyển động mẫu, khi phát lặp có thể thấy bước nhảy. GLB thành phố lưu một khung hình. Dùng Studio để xem thành phố chuyển động, lá và cánh hoa rơi, độ mờ của khói và mặt nước biến dạng.

Khi sao chép thư viện, giữ cả [detail.mjs](assets/components/detail.mjs). Dùng SkeletonUtils.clone hoặc tạo mẫu mới để nhân bản cây.

Kiểm tra các vùng bao theo chu kỳ 24 giây bằng [check-city.mjs](scripts/check-city.mjs). Chạy từ If Kungfu với SKILL trỏ tới ../skill/tao-boi-canh-toon.

## Bản Mở Rộng Phim Trường Lớn (`Toon World Megasets v4`) · 17/12/2026

- Thư mục lõi thế giới rộng: `assets/world/` (`terrain.mjs`, `scatter.mjs`, `city-kit.mjs`, `water.mjs`, `stage.mjs`) hỗ trợ địa hình heightmap + spline carving + Micro-Grain Shader, mặt đường nhựa/đá cuội/vỉa hè đô thị, `InstancedMesh` gió GPU cho hàng chục nghìn cây/cỏ/đá, mặt biển/sông động, thời điểm Ngày/Hoàng hôn/Đêm (tự sáng đèn cửa sổ) và `Cutaway Walls` cho nội thất.
- **Tán lá cây & bụi cây V4 (100% lá chằng chịt đa tầng đậm–nhạt, tán mở rộng ~1.5–1.6×):** Bỏ hoàn toàn lõi khối bo tròn (`foliageClusterGeo`) & hình nón đặc ở cả `scatter.mjs` (InstancedMesh) và `nature.mjs` / `detail.mjs` (Hero Trees).
- 3 thư viện đạo cụ mở rộng: `components/urban-landmarks.mjs` (Tượng Nữ Thần Tự Do, Tháp Đồng Hồ Midtown, Empire State, Big Ben 113u + Cung điện Westminster 3 tháp, London Eye, The Shard), `components/biome-props.mjs`, `components/interior-props.mjs`.
- 13 phim trường sẵn sàng import từ `assets/maps/index.mjs` (`MAP_REGISTRY`): `map-newyork`, `map-london`, `map-forest-mountain`, `map-coastal-beach`, `map-rocky-canyon`, `map-desert-oasis`, `map-grand-bridge`, `map-great-river`, `set-bedroom`, `set-kitchen`, `set-livingroom`, `set-bathroom`, `map-family-home`.
- Dựng trình xem ngoại tuyến:
  - 13 phim trường lớn: `node "$SKILL/scripts/build-world-studio.mjs" "If Kungfu/assets/toon-world-maps"` → [WorldStudio.html](../../If%20Kungfu/assets/toon-world-maps/WorldStudio.html)
  - 57 component lẻ: `node "$SKILL/scripts/build-viewer.mjs" "If Kungfu/assets/toon-world-kit"` → [Studio.html](../../If%20Kungfu/assets/toon-world-kit/Studio.html)
