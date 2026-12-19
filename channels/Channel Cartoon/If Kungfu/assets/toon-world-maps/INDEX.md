---
ngày: 2026-12-17
loại: Bộ 13 Phim Trường & Bản Đồ 3D Toon Quy Mô Lớn (Three.js)
nguồn: Mở rộng từ skill tao-boi-canh-toon (đồng bộ 1:1 với Bo & Cleo)
tags: [Three.js, Toon, WorldMaps, NewYork, London, Nature, Bridge, River, Interior, tao-boi-canh-toon]
tóm tắt: 13 phim trường 3D Toon chi tiết gồm 8 bản đồ ngoại cảnh rộng lớn (New York, London, Rừng Núi Rậm, Vùng Biển, Núi Đá Hẻm Núi, Sa Mạc Ốc Đảo, Cây Cầu Treo Lớn, Con Sông Lớn) và 5 phim trường nội thất (Phòng Ngủ, Nhà Bếp, Phòng Khách, Phòng Tắm & Nhà Nguyên Căn 4 Phòng thông nhau), kèm WorldStudio.html ngoại tuyến.
---

# Toon World Megasets v4 · 13 Phim Trường & Bản Đồ 3D Quy Mô 8× (Three.js)

Mở [WorldStudio.html](WorldStudio.html) ngoại tuyến để xem trọn bộ **13 phim trường 3D quy mô lớn gấp 8 lần** (không dùng khối hộp giả hậu kỳ — zoom tới bất kỳ góc xa nào vẫn đầy đủ kiến trúc, cửa sổ, cây, cỏ, đá thật), bay tự do bằng **`WASD / Q / E (+Shift)`**, đổi thời điểm **Ngày / Hoàng hôn / Đêm (tự bật cửa sổ phát sáng)**, bật **Hiện Bo & Cleo** kiểm tỷ lệ 1:1 và **Tự ẩn tường (Cutaway)** cho nội thất.

## Điểm mới Bản v4 Final · 17/12/2026
- **Tán lá cây & bụi cây 100% lá chằng chịt đa tầng, mở rộng tán ~1.5–1.6× (ZERO khối bo tròn / hình nón đặc):** Viết lại toàn bộ `buildDenseBroadleafGeo` (9 nhánh vươn rộng, tán đường kính ~10.8u+, ~460 lá gập 3D), `buildDensePineGeo` (sải cành tầng dưới 4.95u, ~360 nhánh kim đa tông), `buildDenseBushGeo` (174 lá), `buildDensePalmGeo` (15 tàu dừa dài 4.3–5.3u) và các cây Hero trong `nature.mjs` / `detail.mjs` (Sồi, Thông, Anh Đào, Phong, Liễu Rủ, Bụi Hoa) theo 3–4 sắc độ đậm–trung–sáng đan xen: [Rừng toàn cảnh](previews/foliage-forest-wide.jpg) · [Rừng cận cảnh](previews/foliage-forest-close.jpg) · [Central Park](previews/foliage-ny-park.jpg) · [Phố London](previews/foliage-london-street.jpg) · [Ven Sông Lớn](previews/foliage-river.jpg) · [Cây Sồi Hero](previews/foliage-hero-oak.jpg) · [Cây Phong Hero](previews/foliage-hero-maple.jpg).
- **Thành phố New York nâng cấp:** Điêu khắc lại **Tượng Nữ Thần Tự Do** chi tiết trên Đảo Liberty (bệ sao 11 cánh, áo choàng xếp nếp, vương miện 7 tia, đuốc vàng phát sáng & bia khắc `JULY IV MDCCLXXVI`), bổ sung **Tháp Đồng Hồ Midtown**, shader mặt đường nhựa + đá lát vỉa hè + nội thất vỉa hè dày đặc.
- **Thành phố London nâng cấp:** Dựng lại **Tháp Đồng Hồ Big Ben 113u** kèm **Cung điện Westminster 3 tháp Gothic** siêu chi tiết; thu gọn lòng đường về đúng chuẩn thực tế **18u** lát đá cuội, làn xe buýt đỏ, vạch vàng đôi, đảo sang đường Belisha, đèn cầu 3 bóng Westminster, bốt điện thoại đỏ K6, hòm thư & quán café vỉa hè.
- **Khu Rừng Núi Rậm nâng cấp:** Dời toàn bộ 6 căn nhà gỗ lên nền đất phẳng khô ráo cách xa bờ suối & hồ, mở khoảng trống tự nhiên quanh từng nhà.

## 1. Đô thị Biểu tượng (680–720u · ZERO khối hộp giả)
- **Thành phố New York (`map-newyork` · 680×680u + Cảng NY):** [Toàn cảnh 36 ô phố](previews/01-newyork.jpg) · [Zoom rìa xa Brownstone](previews/01-newyork-far.jpg) · [Đêm sáng đèn](previews/01-newyork-night.jpg) · [Central Park tán lá v4](previews/foliage-ny-park.jpg) — ~300 tòa nhà thật (Empire State, Tháp Đồng Hồ Midtown, Tượng Nữ Thần Tự Do, cao ốc kính, Art-Deco, Brownstone có cầu thang thoát hiểm & bồn nước gỗ), Central Park 180u có hồ & cầu Bow Bridge, 7.567 instances (đèn đường, trụ giao thông, cây tán rộng, ô tô đậu, taxi vàng chạy).
- **Thành phố London (`map-london` · 720×660u):** [Toàn cảnh Big Ben & London Eye](previews/02-london.jpg) · [Hoàng hôn bờ Nam](previews/02-london-eye.jpg) · [Phố London & cây v4](previews/foliage-london-street.jpg) — Big Ben 113u + Cung điện Westminster 3 tháp, vòng quay London Eye 24 cabin quay thật, tháp The Shard 132u, 3 cầu qua sông Thames, 260+ nhà phố Victoria/Georgian mái Mansard & ống khói, đường phố 18u đá cuội sầm uất, xe buýt 2 tầng đỏ & taxi đen đi làn trái.

## 2. Thiên nhiên & Địa hình Siêu Rộng (800–860u · Micro-Grain Shader sắc nét vô hạn)
- **Khu Rừng Núi Rậm (`map-forest-mountain` · 800×800u):** [Toàn cảnh thung lũng](previews/03-forest-mountain.jpg) · [Tán rừng v4 toàn cảnh](previews/foliage-forest-wide.jpg) · [Tán rừng v4 cận cảnh](previews/foliage-forest-close.jpg) · [Hồ rừng xa](previews/03-forest-lake.jpg) — 18.320 instances (4.200+ cây thông/sồi/phong/bạch dương tán rộng đa tầng, 16.000+ cụm cỏ 11 lá, dương xỉ, đá rêu), sông 800u + hồ, 6 căn nhà gỗ trên đất khô & 3 cầu gỗ.
- **Vùng Biển & Làng Chài (`map-coastal-beach` · 860×820u + Biển 2.200u):** [Toàn cảnh vịnh](previews/04-coastal-beach.jpg) · [Làng chài](previews/04-coastal-village.jpg) — 2.300 cây dừa tán rộng & rừng đồi, 4 đảo ngoài khơi, làng biển 18 căn nhà, 2 cầu tàu, 8 thuyền buồm & ngọn hải đăng vách đá.
- **Núi Đá & Hẻm Núi (`map-rocky-canyon` · 840×840u):** [Toàn cảnh hẻm núi](previews/05-rocky-canyon.jpg) — 12.657 instances (4.800 tảng đá/sỏi bám đất, 1.400 thông núi, 8.500 cỏ khô), 2 nhánh hẻm sâu 145u, 3 vòm đá tự nhiên & 2 cầu dây thừng.
- **Sa Mạc & Thị Trấn Ốc Đảo (`map-desert-oasis` · 840×840u):** [Toàn cảnh ốc đảo](previews/06-desert-oasis.jpg) · [Cận cảnh làng Adobe](previews/06-desert-camp.jpg) — Biển đụn cát có vân cát li ti trong shader, thị trấn 16 nhà Adobe + 4 lều du mục + 260 cây cọ quanh hồ ngọc, 1.050 xương rồng & 8 núi bàn Mesa.

## 3. Công trình & Thủy văn Khổng lồ (~1.000u)
- **Cây Cầu Treo Lớn (`map-grand-bridge` · Cầu 620u · 2 bờ ~1.100u):** [Hoàng hôn trên cầu](previews/07-grand-bridge.jpg) · [Đô thị cảng bờ Đông](previews/07-grand-bridge-city.jpg) — Tháp 114u, dây cáp cong mượt `TubeGeometry`, 6 làn xe, tàu Container & phà khách, núi rừng hầm đôi bờ Tây + đô thị cảng 80+ cao ốc thật bờ Đông.
- **Con Sông Lớn (`map-great-river` · 860×920u):** [Toàn cảnh đại giang](previews/08-great-river.jpg) · [Bờ sông tán cây v4](previews/foliage-river.jpg) — 10.465 instances, sông chữ S dài 940u, 2 cầu (vòm thép & đá cổ), 2 cù lao, thị trấn ven sông 65+ nhà & 2.400 cây liễu/sồi/lau sậy.

## 4. Phim trường Nội thất Chi tiết 90% + Biệt Thự Sân Vườn 280×280u
- [Phòng Ngủ](previews/09-bedroom.jpg) (gương đứng, guitar, bàn phím/sách, cây bệ cửa sổ) · [Nhà Bếp](previews/10-kitchen.jpg) (bát đĩa, lọ hoa, máy nướng bánh, ấm siêu tốc) · [Phòng Khách](previews/11-livingroom.jpg) (đàn piano điện, soundbar, ban công thật ngoài kính) · [Phòng Tắm](previews/12-bathroom.jpg) (máy giặt lồng kính, khay nến bồn tắm) · [Biệt Thự 4 Phòng & Khu Phố 280×280u](previews/13-family-home.jpg) (13 nhà hàng xóm, ô tô, hồ cá, 240+ cây xanh).

## Mã nguồn & Script tái sử dụng
- Registry 13 map: [maps/index.mjs](../../../skill/tao-boi-canh-toon/assets/maps/index.mjs)
- Lõi thế giới rộng: [terrain.mjs](../../../skill/tao-boi-canh-toon/assets/world/terrain.mjs) · [scatter.mjs](../../../skill/tao-boi-canh-toon/assets/world/scatter.mjs) · [city-kit.mjs](../../../skill/tao-boi-canh-toon/assets/world/city-kit.mjs) · [water.mjs](../../../skill/tao-boi-canh-toon/assets/world/water.mjs) · [stage.mjs](../../../skill/tao-boi-canh-toon/assets/world/stage.mjs)
- Bộ đạo cụ mở rộng: [urban-landmarks.mjs](../../../skill/tao-boi-canh-toon/assets/components/urban-landmarks.mjs) · [biome-props.mjs](../../../skill/tao-boi-canh-toon/assets/components/biome-props.mjs) · [interior-props.mjs](../../../skill/tao-boi-canh-toon/assets/components/interior-props.mjs)
- Script dựng trình xem & chụp ảnh kiểm duyệt: [build-world-studio.mjs](../../../skill/tao-boi-canh-toon/scripts/build-world-studio.mjs) · [render-maps.cjs](render-maps.cjs) · [render-foliage.cjs](render-foliage.cjs) · [stats.json](stats.json)
