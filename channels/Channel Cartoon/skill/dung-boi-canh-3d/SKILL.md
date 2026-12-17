---
name: dung-boi-canh-3d
description: Dựng, chỉnh sửa và xuất bối cảnh cartoon 3D bằng Three.js phong cách Vân Đài cho If Kungfu hoặc nhân vật SVG. Dùng khi cần môi trường có chiều sâu thật, nhà xoay được, mây thể tích, cây cỏ chi tiết, trình xem WebGL, đặt góc máy, lia, trượt, quay vòng, kiểm tra vật cản, ảnh nhiều góc, mô hình GLB hoặc phim tham quan MP4.
---

# Dựng bối cảnh 3D kiểu Vân Đài

Giữ hình khối dễ đọc, màu cartoon và khoảng diễn cho nhân vật. Địa điểm, thời tiết, ánh sáng, tỷ lệ khung và sản phẩm bàn giao theo yêu cầu hiện tại. Nếu chỉ sửa một thành phần, giữ bố cục và các phần đã duyệt.

## Chọn điểm xuất phát

- Cảnh có sẵn — tìm đúng mã nguồn của bản đang xem. Vân Đài gốc nằm tại `Nhân vật SVG/Cloudcourt/3D` trong kênh If Kungfu. Thư mục cha là bản SVG 2.5D. Đọc script của cảnh đích trước khi chỉnh, vì tên đầu ra có thể khác mẫu. Giữ bản cũ khi thử thay đổi lớn.
- Cảnh mới — tạo thư mục riêng bằng [scripts/create.cjs](scripts/create.cjs). Xác định `SKILL` là đường dẫn tuyệt đối tới thư mục chứa tệp này. Chọn `court` cho sân võ hoặc `pavilion` cho hai đình mở. Script từ chối thư mục đã tồn tại.

```sh
node "$SKILL/scripts/create.cjs" "scenes/ten-canh" pavilion
cd "scenes/ten-canh"
node build.cjs
```

Trong kho YouTube Studio, mẫu tự tìm Three.js r170 và Playwright ở `ThreeJS/node_modules`. Nếu tạo cảnh ngoài kho, đặt `SCENE_DEPS` thành đường dẫn tuyệt đối của thư mục `ThreeJS` chứa node_modules hoặc dùng `npm install` tại thư mục cảnh có package.json. Chỉ cần Chrome và Playwright cho chụp ảnh hoặc quay, thêm FFmpeg cho MP4. Studio.html sau khi dựng chạy ngoại tuyến trên trình duyệt WebGL 2.

## Chốt góc và đường máy trước khi dựng chi tiết

1. Đọc [góc máy theo địa điểm](references/goc-may.md). Đánh dấu trục diễn, ba lớp gần–giữa–xa, lối ra vào và các phần kiến trúc sẽ lộ khi đổi góc. Chốt khung đầu, khung hé lộ và khung cuối của mỗi cú.
2. Đọc [chuyển động và thời gian](references/duong-may.md) khi có máy động. Chọn động tác theo thông tin cần thấy, tách đường mắt máy và đường ngắm. Có thể lấy từng cú từ [9 mẫu chạy được](assets/scene/camera-moves.json). Chỉ chọn các góc phục vụ cảnh.
3. Đặt hộp vật cản trong camera-space.json khi có cột, tường, mái hoặc tiền cảnh quan trọng. Đo bằng `node camera-audit.cjs shots.json` hoặc `node camera-audit.cjs film.json` rồi soi hình ở các frame rủi ro. Khi giao cảnh trống, ghi vị trí máy, hướng nhìn, vùng diễn và điểm dễ bị che để người dựng phim dùng tiếp.

## Dựng theo đề bài

1. Chốt điểm nhìn chính, vị trí đứng và đường di chuyển của nhân vật. Đặt gốc sân ở Y = 0, trục Y hướng lên, một đơn vị xấp xỉ một mét. Đặt các khối lớn và xem chéo trước khi thêm chi tiết.
2. Sửa `scene.json` và `world.js` trong bản mới tạo. Với địa điểm khác sân võ, thay mặt bằng, đường chân trời, công trình và đạo cụ liên quan. Ví dụ với phố cổ, chuyển sân tròn thành đường lát đá, đặt dãy nhà so le, làm ngõ và mái hiên có chiều sâu, bỏ cổng núi và cầu nếu không hợp cảnh. Không dừng ở đổi màu mẫu.
3. Giữ kiến trúc có mặt bên, mái dày, chân cột và bậc tiếp đất. Dùng viền mảnh trên cạnh quan trọng, bóng tiếp xúc, lớp cây xa nhạt hơn và vùng tương phản thấp sau nhân vật. Khi dùng thiên nhiên, tạo dáng cành thuôn, tán có khoảng hở, lá gấp, cỏ thành cụm và mây có rìa xuyên sáng. Đọc [hướng dẫn kỹ thuật](references/dung-canh.md) khi sửa hình học, ánh sáng, mây hoặc camera.
4. Chỉnh `view.html` và `shots.json` theo cảnh mới. Kiểm tra tầm mắt nhân vật, góc nghiêng, toàn cảnh và cận cảnh. Nếu đề bài chỉ yêu cầu bối cảnh, để sẵn sân trống. Nếu ghép nhân vật, dùng rig người dùng đã chọn, canh đế giày vào sàn và thêm bóng chân.

## Xuất và kiểm tra

Chạy từ thư mục cảnh, gọi lại `node build.cjs` mỗi khi sửa mã web. Chỉ xuất các định dạng cần thiết.

- `node test.cjs` chụp sáu ảnh PNG từ Studio.html. Xem ảnh thật, đặc biệt `Hall.png`, `Aerial.png`, `Garden.png` và `Clouds.png`. Soi cạnh mái, vật xuyên nhau, cây che điểm nhìn, mây phủ sàn, rìa địa hình và tỷ lệ cửa. Sửa rồi chạy lại các đầu ra bị ảnh hưởng.
- `node export.mjs` ghi `Scene.glb` và nạp thử. GLB chứa các cụm hình học và mây dạng lưới. Nêu rõ ánh sáng, hiệu ứng xuyên mây và camera tương tác thuộc bản web.
- `node tour.cjs` ghi `Tour.mp4` 1920×1080, 24 fps, mặc định 3 giây mỗi cú máy, không âm thanh. Thử nhanh với `SHOT_SECONDS=0.5 node tour.cjs` trước khi chạy bản đủ. Kiểm tra thời lượng bằng ffprobe và xem khung đầu, giữa, cuối các cú máy. Không dùng số đo tốc độ cũ để hứa thời gian xuất.
- Giao đường dẫn xem trực tiếp và nguồn chỉnh sửa. Trong dự án If Kungfu, ghi danh mục kết quả vào INDEX.md theo quy ước dự án.
