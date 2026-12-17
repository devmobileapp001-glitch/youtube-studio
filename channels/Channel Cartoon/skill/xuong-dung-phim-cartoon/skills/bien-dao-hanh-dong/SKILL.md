---
name: bien-dao-hanh-dong
description: Biên đạo chuyển động hoạt hình cho từng nhân vật hoặc nhóm. Lập nhịp, quỹ đạo, pha bước đi, điểm tiếp xúc và chuyển động tiếp nối. Sửa lỗi chân trượt, khớp gãy, trang phục xuyên người hoặc nhảy tư thế khi cắt máy.
---

# Biên đạo chuyển động hoạt hình

Đọc thời lượng và không gian diễn. Chia từng hành động thành chuẩn bị, chuyển động chính, điểm nhấn và hồi phục. Dựng dáng chính trước, sau đó thêm chuyển động phụ của vai, tóc và vải. Xem dáng dưới dạng bóng đen để kiểm tra độ rõ.

1. Vẽ đường đi trên mặt XZ, đánh dấu chân trụ, điểm xuất phát và điểm dừng. Dành khoảng trống cho cả bề rộng tay, tà áo và biên độ chuyển động. Với nhiều người, phân làn và so khoảng cách theo từng nhịp.
2. Khi đi, đo độ dịch bàn chân trong pha trụ của rig rồi khớp khoảng đường với số chu kỳ. Kiểm tra tọa độ bàn chân trong thế giới thay vì vị trí pixel khi camera cũng di chuyển. Thêm mốc tại điểm đặt và nhấc chân nếu trượt.
3. Chuyển động trên không cần quỹ đạo liên tục với tiếp đất rõ. Tránh cộng thêm độ nhảy đã có sẵn trong rig. Qua điểm cắt, giữ vị trí, vận tốc và cùng pha. Xem chậm vùng khớp và xem tốc độ thật để đánh giá trọng lượng.

## Dữ liệu

[scripts/motion.js](scripts/motion.js) đọc beats trên từng actor. Đặt mốc đầu ở 0, khung sau tăng dần trong phim. Ví dụ chuyển động vẫy tay một chu kỳ với nhịp chậm dần

~~~json
{"beats":[{"frame":0,"mode":16,"phase":0,"at":[0,0.026,0],"yaw":30},{"frame":30,"mode":16,"phase":0.68,"at":[0,0.026,0],"yaw":38},{"frame":60,"mode":16,"phase":1,"at":[0,0.026,0],"yaw":38}]}
~~~

Giữ trường nền at, yaw, mode, cycle và height của actor. Khi có beats, phase dùng số chu kỳ tích lũy, 1.5 là một vòng rưỡi. Đoạn cuối giữ dáng. Thuộc tính ease bằng smooth làm chậm hai đầu đoạn, mặc định tuyến tính. Góc quay đi cung ngắn. Khi đổi mode, đặt until ở mốc trước để chỉ pha ra, chọn pha vào tương ứng ở mốc mới. Bộ dựng đổi mode trực tiếp nên cần chọn dáng khớp hoặc thêm nhịp nối trong rig. Tra số mode trong skill ve-nhan-vat-svg.

Xuất review rồi soi cả các khung nội suy giữa mốc và qua điểm đổi mode. Ghi lại vị trí, pha và khung đã sửa.

## Quỹ đạo trên không

Ở beat bắt đầu đoạn, thêm `"arcHeight":0.4` hoặc `"gravity":9.81` nếu đơn vị là mét. Đỉnh cung cao hơn đường nối hai mốc một đoạn bằng gia tốc nhân bình phương thời gian chia 8. Bóng ở mặt nền nội suy. Tránh dùng cùng mode 8 đã có độ nhảy. Kiểm tra khung rời đất, đỉnh và tiếp đất.
