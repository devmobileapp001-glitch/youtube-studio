---
ngày: 2026-12-16
loại: Bộ skill & 57 component bối cảnh, đạo cụ 3D Toon Three.js
nguồn: Skill tao-boi-canh-toon (đồng bộ cel-shading & viền mực với tao-nhan-vat-toon / Bo & Cleo)
tags: [Three.js, Toon, Bối cảnh, Đạo cụ, Thành phố, GLB, tao-boi-canh-toon]
tóm tắt: 57 model/component 3D toon tách rời (cây cối, cỏ hoa, đá, núi, mây, khói, nước, bàn ghế, xe cộ, nhà, tòa nhà, thành phố và đạo cụ), trình xem 360° ngoại tuyến và 57 tệp GLB.
---

# Toon World Kit · 57 Component Bối Cảnh & Đạo Cụ Three.js

[Phòng xem 360° & Thành phố](Studio.html) · [Toàn cảnh Thành phố](city.jpg) · [Xe Sedan & Bo/Cleo](scale-check.jpg) · [Cây sồi](closeup-oak.jpg) · [Cây liễu rủ](closeup-willow.jpg) · [Dãy núi](closeup-mountain.jpg) · [Khóm hoa](closeup-flowers.jpg) · [Lửa trại](closeup-campfire.jpg) · [Hồ nước](closeup-pond.jpg) · [Giọt nước](closeup-drop.jpg) · [Nhà gỗ](closeup-cabin.jpg) · [Bàn PC](closeup-desk.jpg) · [Bảng danh mục CSV](catalog.csv)

Mở [Studio.html](Studio.html) ngoại tuyến để xoay 360° từng component trong 57 mẫu, bấm **Xem bộ nhóm** để xem cùng lúc cả nhóm, bấm **Cả thành phố** xem khu phố hoàn chỉnh có xe chạy, khói bay, hoa rơi và đèn giao thông đổi màu, hoặc bật **Hiện Bo & Cleo** để kiểm tra tỷ lệ trực tiếp.

## 6 nhóm ảnh kiểm tra (57 component tách rời)
- **Cây cối, Cỏ, Đá & Núi (14 mẫu):** [cat-nature.jpg](cat-nature.jpg) — cây sồi, thông 11 tầng, anh đào hoa rơi, dừa nhiệt đới, phong thu, liễu rủ, bụi hoa, cỏ, hoa 5 cánh, đá nhỏ, đá lớn phủ rêu, mỏm đá vách, ngọn núi tuyết, dãy núi nhiều tầng.
- **Mây, Khói, Nước & Hiệu ứng (6 mẫu động):** [cat-fx.jpg](cat-fx.jpg) — mây bồng bềnh, luồng khói bay lên, giọt nước + vòng sóng, hồ nước gợn sóng, bếp lửa trại 3 lớp, cụm hạt mưa rơi.
- **Bàn, Ghế & Nội thất (10 mẫu):** [cat-furniture.jpg](cat-furniture.jpg) — bàn ăn, bàn học, bàn làm việc & PC, bàn café, ghế gỗ, ghế học sinh, sofa 3 chỗ, ghế băng công viên, tủ sách 4 tầng, giường ngủ.
- **Xe cộ (7 mẫu động bánh xoay):** [cat-vehicles.jpg](cat-vehicles.jpg) — xe đạp có giỏ, mô tô thể thao, xe tay ga cổ điển, ô tô Sedan, SUV địa hình, bán tải chở hàng, xe buýt trường học.
- **Nhà, Tòa nhà & Thành phố (8 mẫu):** [cat-buildings.jpg](cat-buildings.jpg) — nhà gỗ ống khói, nhà đơn 2 tầng, quán café 2 tầng, chung cư 5 tầng, cao ốc văn phòng kính, trường học tháp đồng hồ, đình gỗ và cả thành phố mô-đun (`city-block`).
- **Đạo cụ đường phố & Đời sống (12 mẫu):** [cat-props.jpg](cat-props.jpg) — đèn đường, đèn giao thông đổi màu, máy bán nước tự động, hòm thư, thùng rác, hàng rào gỗ, thùng gỗ, chậu cây, ba lô, ly cà phê/trà sữa, điện thoại, biển báo.

## Skill & Mã nguồn tái sử dụng
- **Tài liệu skill:** [tao-boi-canh-toon/SKILL.md](../../tao-boi-canh-toon/SKILL.md) · [Danh mục API 57 component](../../tao-boi-canh-toon/references/danh-muc-component.md) · [Metadata Codex](../../tao-boi-canh-toon/agents/openai.yaml)
- **Thư viện ES module:** [index.mjs](../../tao-boi-canh-toon/assets/index.mjs) · [core/toon.mjs](../../tao-boi-canh-toon/assets/core/toon.mjs) · [nature.mjs](../../tao-boi-canh-toon/assets/components/nature.mjs) · [fx.mjs](../../tao-boi-canh-toon/assets/components/fx.mjs) · [furniture.mjs](../../tao-boi-canh-toon/assets/components/furniture.mjs) · [vehicles.mjs](../../tao-boi-canh-toon/assets/components/vehicles.mjs) · [buildings.mjs](../../tao-boi-canh-toon/assets/components/buildings.mjs) · [props.mjs](../../tao-boi-canh-toon/assets/components/props.mjs)
- **Script:** [build-viewer.mjs](../../tao-boi-canh-toon/scripts/build-viewer.mjs) · [export-glb.mjs](../../tao-boi-canh-toon/scripts/export-glb.mjs) · [render.cjs](render.cjs) · [Giấy phép Three.js](THREE-LICENSE.txt)


## Bản Final · 16/12/2026

- Chọn cây, bụi, cỏ hoặc hoa rồi kéo **Gió** từ 0 đến 200%. Tham số `wind` mặc định 1, bằng 0 để giữ yên bộ xương. Chín mẫu dùng SkinnedMesh 22 xương, riêng dừa có 26. Cành và ngọn đung đưa lệch pha. Thông có 11 tầng, liễu có 40 dải, cỏ có 164 lá. Đá có vân khoáng. Màu sườn núi phụ thuộc cao độ và độ dốc.
- Mây có 3 biến thể. Khói nhạt dần. Giọt nước chạm mặt nước ở 0,672 giây trong chu kỳ 1,6 giây. Trong 76 hạt mưa có 20 hạt tạo vòng sóng ở điểm rơi.
- Kính trước và sau bám bề mặt cabin. Bánh quay theo quãng đường và bán kính. Truyền `speed` theo đơn vị mô hình mỗi giây. Xe hướng +X, khi đặt vào đường thẳng cần đồng bộ quãng đường với `speed * t` và tỷ lệ của root. Đặt `speed: 0` khi đỗ.
- Trình xuất đọc lại bằng GLTFLoader, thử AnimationMixer và kiểm tra tổng trọng số. 22 mẫu GLB có hoạt ảnh nhúng, gồm 9 Wind, 6 Flow và 7 Drive. Wind lặp 8 giây. Flow và Drive là đoạn chuyển động mẫu, khi phát lặp có thể thấy bước nhảy. GLB thành phố lưu một khung hình. Dùng Studio để xem thành phố chuyển động, lá và cánh hoa rơi, độ mờ của khói và mặt nước biến dạng.

[Mã tạo xương, lá và địa hình](../../tao-boi-canh-toon/assets/components/detail.mjs)

[Xe đạp](closeup-bike.jpg) · [Mô tô](closeup-moto.jpg) · [Sedan](closeup-sedan.jpg) · [Buýt](closeup-bus.jpg)

## Thành phố và rừng · Final · 16/12/2026

[Frame Studio](http://127.0.0.1:4178/#toon) · [Thành phố động](http://127.0.0.1:4178/toon/Studio.html#city-block) · [Dữ liệu web](world.json) · [57 ảnh thẻ](cards/) · [Kiểm tra giao lộ](../../../skill/tao-boi-canh-toon/scripts/check-city.mjs)

Đã tách nhà, bàn ghế, xe đỗ và địa hình. Hai pha đèn dài 12 giây mỗi pha. Xe tăng tốc và hãm theo quãng đường, quay lại đầu tuyến khi ra mép mô hình. Kiểm tra vùng bao tại 721 thời điểm với bước 1/30 giây và lấy mẫu 32 nhóm cố định mỗi 2 giây. Khoảng hở nhỏ nhất giữa xe là 1,626 đơn vị trong phép thử này.

Dãy núi có 333 cây và núi đơn có 136 cây. Năm biến thể thông 9 tầng, mỗi cành có một nhánh chính và 10 chùm lá gấp nếp. Rừng dùng InstancedMesh tĩnh để giảm số lượt vẽ. Trình đọc GLB cần hỗ trợ EXT_mesh_gpu_instancing để xem đủ số cây.

Nguồn dùng chung đặt tại [skill](../../../skill/INDEX.md). Bộ công cụ cục bộ dùng [.toon-tools/package.json](../../.toon-tools/package.json) và [khóa phiên bản](../../.toon-tools/package-lock.json).

## Nâng cấp Tán Lá Đa Tầng V4 · 17/12/2026

- Bỏ hoàn toàn lõi khối bo tròn (`foliageClusterGeo`) ở cây Sồi, Anh Đào, Phong, Liễu Rủ & Bụi Hoa trong [nature.mjs](../../../skill/tao-boi-canh-toon/assets/components/nature.mjs) và [detail.mjs](../../../skill/tao-boi-canh-toon/assets/components/detail.mjs), thay bằng **100% lá riêng lẻ đan chằng chịt 3 tầng màu đậm – trung – sáng** với sải cành và vùng tán lá mở rộng **~1.55×** (cây Thông cũng tăng sải cành & độ dày lá kim).
- Đã build lại [Studio.html](Studio.html) đồng bộ hoàn toàn với [WorldStudio.html](../toon-world-maps/WorldStudio.html) (kiểm duyệt: [Cây Sồi V4](../toon-world-maps/previews/foliage-hero-oak.jpg) · [Cây Phong V4](../toon-world-maps/previews/foliage-hero-maple.jpg)).
