---
name: anh-sang-chinh-mau
description: Thiết kế ánh sáng điện ảnh và chỉnh màu cartoon Three.js. Dùng khi cần xác định nguồn sáng, sắc độ, bóng đổ, tách nhân vật khỏi nền hoặc cân màu liên tục giữa các góc quay.
---

# Ánh sáng và màu

Chọn một khung chuẩn có da, vải sáng, viền tối và nền xa. Xác định nguồn sáng có lý do trong cảnh. Đặt đèn chính theo hướng đó, nâng vùng tối bằng ánh trời, chỉ thêm viền khi đường bao hòa vào nền. So bóng chân và bóng vật thể trong cùng mặt phẳng.

[scripts/lighting.js](scripts/lighting.js) đọc lighting và grade cấp phim. Ví dụ ánh chiều

~~~json
{"lighting":{"sun":{"color":"#ffdaae","intensity":2.46,"at":[-10,16,-7]},"sky":{"color":"#ffefff","ground":"#ffcabd","intensity":1.89},"rim":{"color":"#ffbf72","intensity":0.32,"at":[5,4,-6]}},"grade":{"brightness":1.025,"contrast":1.035,"saturate":1.03}}
~~~

- sun là đèn định hướng, sky là bán cầu, rim là đèn viền phụ. Khi di chuyển mặt trời, đổi cả hướng mặt trời trong view.html và sunDir trong clouds.js. Với đèn động cập nhật shadowMap.needsUpdate trước từng khung liên quan.
- brightness, contrast, saturate từ 0 đến 3, mặc định 1. Có thể ghi đè từng thông số trong grade của một shot. Các thông số áp trên toàn hình trước chuyển cảnh. Cân sáng, đối chiếu sắc da rồi mới tinh chỉnh tương phản và bão hòa.
- Nhân vật SVG và lá dùng vật liệu tự mang màu. Đèn Three.js chủ yếu tác động lên kiến trúc. Nếu cần viền sáng thật trên người, chỉnh rig hoặc vật liệu riêng. Tránh tăng sáng cả nền để bù da tối.
- Chọn ba ảnh cùng chủ thể ở các góc khác nhau. So màu da, trắng mắt, hướng bóng, nét tóc tối, vùng trời cạnh mặt trời. So hai phía điểm cắt ở tốc độ thật. Sửa sai lệch ở nguồn sáng trước khi áp chỉnh màu từng góc.

Ghi giá trị đã dùng vào film.json và giữ ảnh tham chiếu khi cần tái sử dụng ở cảnh khác.
