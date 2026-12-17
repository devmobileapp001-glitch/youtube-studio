---
name: tao-nhan-vat-toon
description: Tạo hoặc sửa model nhân vật hoạt hình Three.js đầu tròn, mặt tối giản, viền mực và bóng phân mảng cho các dự án hoạt hình. Dùng khi cần tạo nhân vật độc lập, tay năm ngón, áo biến dạng, sửa bước đi hay chạy, xuất GLB có chuyển động hoặc xem model xoay 360 độ.
---

# Tạo nhân vật Toon Three.js

Tạo nhân vật có thể tái sử dụng ngoài cảnh phim. Với mẫu Magic đã có, đọc [cấu trúc nhân vật](references/tao-hinh.md) trước khi đổi hình dáng. Khi sửa bước chân, xem [quy tắc chuyển động](references/chuyen-dong.md). Giữ thiết kế người dùng đã duyệt khi họ chỉ yêu cầu sửa vận động.

## Dựng và kiểm tra

Chạy từ thư mục dự án có Three.js r170. Đặt SKILL là thư mục chứa file này. Nếu dự án dùng bộ ThreeJS của studio, đặt THREE_DIR như dưới, nếu có three trong node_modules hiện tại thì có thể bỏ dòng export. Cần Node.js hỗ trợ ESM, Blob và import động.

```sh
export THREE_DIR="$HOME/youtube-studio/ThreeJS/node_modules/three"
OUT="assets/NhanVatMoi"
node "$SKILL/scripts/build.mjs" "$OUT" "NhanVatMoi" "476278,262a45,7699af" 1 plain
node "$SKILL/scripts/check.mjs" "$OUT"
node "$SKILL/scripts/export.mjs" "$OUT"
```

- Chọn thư mục mới trong phạm vi dự án. Thư mục cha phải có sẵn. Các tham số sau tên là ba màu áo dạng hex không có dấu # theo thứ tự màu chính, tối, sáng, tiếp theo là hệ số đầu 0.82–1.14 và kiểu tóc curl (xoăn), plain (trơn) hoặc drift (chỏm tóc Gió Bụi). Bỏ các tham số tùy chọn để lấy mẫu Magic. Nếu tạo người mới, thiết kế thêm nét nhận diện theo brief.
- Mẫu gốc trong [actor.mjs](assets/actor.mjs), trình xem trong [view.html](assets/view.html). Muốn sửa hình khối ngoài các tham số trên, sao chép bộ skill vào thư mục làm việc riêng, sửa mẫu tại bản sao rồi chạy lại từ bản sao để model và viewer khớp nhau. Không sửa dùng chung cho mọi nhân vật.
- Chọn drift khi cần kiểu tóc dựng lệch, lọn rối, vệt đồng và chuyển động theo nhịp. Dùng Cận tóc hoặc Toàn thân để đổi cỡ cảnh trong trình xem. Giữ curl làm mặc định cho model cũ.
- Khi chỉ cần Three.js, có thể bỏ bước GLB. Trình xem viewer.html chạy ngoại tuyến. Đưa actor.mjs vào cảnh bằng `import {createActor} from './actor.mjs'`, gọi `const actor=createActor(THREE)`, `scene.add(actor.root)` một lần và `actor.pose(seconds,'walk')` mỗi khung. Mỗi người có instance riêng. Đặt góc và vị trí gốc trên actor.root. Để nhân vật chạy tại chỗ, truyền đối số thứ ba `{travel:false}`.
- Xem ngang và góc ba phần tư trong viewer.html, bấm Soi chân và phát 0.25×. Soi đường gấu áo lúc đưa gối cao nhất, khớp tay khi đổi hướng và hình đế khi nhấc gót. Nếu check thất bại, xem các chỉ số và sửa nguyên nhân trước khi giao. Chạy lại bước xuất trong thư mục mới khi đã đổi model.
- GLB lưu idle, walk, run tại chỗ bằng hoạt ảnh các bộ phận và morph áo. Shader GLSL, viền mực, điều khiển bàn tay và đường chỉ thuộc bản Three.js. Khi giao ghi rõ định dạng, giới hạn và đường dẫn. Ghi chỉ mục theo quy tắc dự án.
