# Kiểm tra chuyển động Toon · 17/12/2026

[Danh sách theo từng GLB](results.csv) · [Mã kiểm tra](check.mjs)

263 model có ba clip đứng, đi và chạy. Kiểm tra 222 model có bề mặt vải biến dạng. Lấy 4 mẫu đứng, 80 mẫu đi và 80 mẫu chạy trên từng model sau khi nạp GLB bằng Three.js. Tính vị trí đỉnh theo trọng số morph, đưa lưới về cùng hệ tọa độ rồi thử giao tam giác giữa vải với hông, đùi và cẳng chân. Không phát hiện giao cắt trong 36.408 tư thế đã lấy mẫu. 41 mẫu áo ngang hông của PantheonIF không có tà vải riêng nên ghi N/A. Kết quả không bao gồm các tư thế tùy chỉnh, chuyển động trộn giữa clip hoặc va chạm của bàn tay với vải.

Chạy từ thư mục assets. Có thể đặt FRAMES=160 để tăng mật độ kiểm tra mỗi chu kỳ đi và chạy.

```sh
export THREE_DIR="$PWD/../.toon-tools/node_modules/three"
node toon-motion-qa/check.mjs crowd-96/models/Q074.glb pantheon-bo-cleo/Cleo/model.glb pantheon-crowd-60/models/P016.glb
```
