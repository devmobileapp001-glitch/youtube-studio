# Sửa cảnh trong mẫu Three.js

## Mặt bằng và vật liệu

- `scene.json` có `halls` và `pavilions` là các danh sách [x, z, góc quay quanh Y bằng radian]. Cửa hướng +Z ở góc 0. Dùng mảng rỗng để bỏ loại nhà đó. `lotus` bật hoa văn. `seed` là số nguyên 1 đến 2147483646. `wood`, `roof`, `fog` dùng sáu chữ số hex không có dấu #. Các màu chi tiết nằm trong hàm dựng từng vật.
- `world.js` tạo các nhóm độc lập. `local(x,y,z,yaw,fn,scale)` áp biến đổi vào hình học tạo trong fn. `box` nhận tâm và kích thước đầy đủ. `post` nhận tâm, bán kính và chiều cao. `rod` nhận hai đầu. `roof(w,d,h,rise)` dùng nửa chiều ngang, nửa chiều sâu, cao độ diềm và độ vồng, với w ≥ d. `flush(name)` gộp nhóm hiện tại thành lưới màu đỉnh và viền. Gọi sau khi thoát local. Tách nhóm theo phần cần di chuyển hoặc ẩn riêng.
- Mẫu nhà có cả bốn phía. Với nội thất, thay khối đặc trong hall bằng từng vách, chừa lỗ cửa, thêm trần, mặt trong và đèn. Kiểm tra từ trong nhìn ra. Với cảnh ngoài núi, sửa đồng thời sàn, lan can, cầu, đích cầu, khối núi và preset máy.
- `brush` ghi đỉnh trực tiếp trong tọa độ thế giới, không qua local. Gọi `finish()` sau khi thêm lá, cỏ. `maple` và `tuft` dùng tọa độ tại chân cây. Thay đổi mật độ có kiểm soát và giữ lối đi thông thoáng. Đặt lại seed trước mỗi nhóm khi cần giữ các phần khác giống nhau qua nhiều lần chỉnh.

## Mây, nắng và hiệu năng

- `clouds.js` dựng trường nhiễu tuần hoàn 128³. Hàm `density` định hình tầng xa và biển mây. `march` giới hạn tia theo chiều sâu đã vẽ để mây khuất sau kiến trúc. Ngưỡng mật độ cao hơn làm mây thưa. Đổi cao độ đồng thời ở hàm density, cặp bounds, vùng làm mờ và `cloud-mesh.mjs` nếu xuất GLB. Đặt đỉnh sương dưới mặt sân trừ khi đề bài cần sương phủ nền.
- Giữ hướng mặt trời trong sky và sunDir của mây nhất quán khi đổi giờ. Kiểm tra hướng bóng đổ của DirectionalLight trên sàn. Mở rộng miền shadow camera nếu cảnh lớn hơn. Bản mẫu lưu bóng tĩnh sau lần vẽ đầu. Khi di chuyển nguồn sáng hoặc vật đổ bóng, đặt `R.shadowMap.needsUpdate=true` trước khi vẽ lại.
- `paint()` vẽ màu, độ sâu rồi ghép mây. Gọi cùng hàm trong trình xem và khi quay. Nếu cần giảm chi phí, giảm độ phân giải thử trước. Khi giảm số bước march, sửa cả mẫu số stride và giới hạn vòng lặp. Kiểm tra nhiễu và dải sọc trên video.
- `cloud-mesh.mjs` lấy mặt đẳng mật độ bằng Marching Cubes. Nếu vượt sức chứa, giảm độ phân giải lưới hoặc tăng giới hạn tam giác rồi nạp lại GLB. Màu khi mở trong Blender còn phụ thuộc đèn và quản lý màu.

## Máy quay và kiểm tra

- Mỗi phần tử `views` trong view.html là [yaw, pitch, khoảng cách, đích X, đích Y, đích Z]. Góc dùng radian. Các giới hạn trong update tránh mái nhà của bố cục gốc. Tính lại theo công trình mới. Khi đổi số góc, đồng bộ thanh nút, nhánh chọn góc, test.cjs và tên PNG.
- Chọn [góc đặt máy và kiểm tra vật cản](goc-may.md) rồi làm theo [hướng dẫn đường máy](duong-may.md) cho path, aimPath, FOV, easing, roll và khoảng giữ. Mẫu bổ sung camera-moves.json có 9 cú, tổng 684 frame ở 24 fps. Dùng SHOT_FILE=camera-moves.json node tour.cjs để quay mẫu.
- Với định dạng cũ, mỗi phần tử `shots.json` gồm hai mảng [camera X, Y, Z, đích X, Y, Z, FOV dọc theo độ]. Đường đi nội suy giữa hai đầu. Kiểm tra cả điểm giữa vì hai đầu hợp lệ vẫn có thể cắt qua tường. Đổi bố cục thì sửa các cú máy liên quan.
- Khi cần trình duyệt Chromium của Playwright đã cài, dùng `SCENE_BROWSER=chromium node test.cjs`. Kiểm tra WebGL 2 nếu ảnh đen. Không coi việc script thoát thành công là xác nhận chất lượng hình ảnh.
- Đọc số khung bằng `ffprobe -v error -show_entries stream=width,height,duration,nb_frames Tour.mp4`. Với cấu hình gốc 7 cú máy, video đủ có 504 khung. Tạo bảng kiểm tra bằng `ffmpeg -i Tour.mp4 -vf 'fps=1,scale=320:-2,tile=3x7' -frames:v 1 review.jpg`. Đổi số hàng theo thời lượng thực.
