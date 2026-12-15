---
name: hieu-ung-vfx
description: Thiết kế hiệu ứng hình ảnh VFX cho hoạt hình Three.js. Thêm lá rơi, bụi, đốm sáng và hiệu ứng theo nhịp, kiểm soát che khuất, lớp chiều sâu và tính nhất quán khi cắt máy.
---

# Hiệu ứng theo không gian cảnh

Chọn mục đích của hiệu ứng, nguồn phát, hướng gió, thời điểm xuất hiện, cường độ cực đại và lúc tan. Cảnh tĩnh có thể chỉ cần vài vật nhỏ gần camera. Với hành động, buộc thời điểm phát vào khung tiếp xúc và ưu tiên đọc được dáng nhân vật.

[scripts/effects.js](scripts/effects.js) đọc effects cấp phim, cùng tọa độ mét với cảnh. Mỗi cụm có seed cố định, tính lại từ số khung để tua bất kỳ và trộn hai máy không làm hạt nhảy vị trí.

~~~json
{"effects":[{"kind":"leaf","start":0,"end":120,"center":[0,2,-1.5],"span":[8,4,2],"count":36,"seed":54,"size":0.05,"speed":0.14,"wind":0.1,"opacity":0.8}]}
~~~

- start tính từ 0, end là khung loại trừ, tối đa bằng tổng số khung. count từ 1 đến 600 mỗi cụm. span là toàn chiều rộng, cao, sâu. size là kích thước cơ sở. speed là số chu kỳ theo chiều cao mỗi giây, wind dịch theo X tính bằng mét mỗi giây. Đổi seed nguyên dương để điều chỉnh phân bố.
- leaf bay xuống, dust và glow đi lên. glow cộng sáng nên kiểm tra vùng trắng. color có thể nhận mã màu hex. Các hạt có tự mờ ở đầu và cuối.
- Mây thể tích dùng clouds.js của bối cảnh. Với vệt chuyển động hoặc hiệu ứng đặc thù, triển khai thêm hàm theo khung trong effects.js, nối vào scene trước paint. Đặt hiệu ứng không gian trong scene và hiệu ứng phủ ống kính ở bước ghép hình. Tránh nhân đôi lúc dissolve.

So khung trước, giữa, sau hiệu ứng và bản không hiệu ứng. Kiểm tra hạt che mắt, xuyên sàn, bật tắt, hạt sáng làm mất nét và chi phí vẽ. Giảm vùng phát hoặc số lượng trước khi giảm chất lượng toàn phim.
