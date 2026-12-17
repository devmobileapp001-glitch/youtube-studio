# Kiểu hình và các điểm chỉnh trong assets/actor.mjs

- Đầu có bán kính 0.398 ở tỷ lệ 1. Mắt và mày bám đầu trong nhóm face. Khi đổi vị trí nét mặt, tính lại chiều sâu bằng bán kính, kiểm cả mặt nghiêng. Lọn tóc có thể tắt bằng curl. Tùy chọn look là góc quay thêm của đầu theo radian.
- Sáng trắng ngà, bóng tím lạnh, viền tím đen. Hàm toon dùng ngưỡng theo hướng pháp tuyến. mesh tạo vỏ viền. Nếu tăng độ dày, kiểm tra khoảng hở giữa ngón, mắt và nếp áo ở khoảng cách xuất phim. Cấu hình skin, coat và trousers là mảng màu chuỗi hex.
- makeHand tạo mu tay, ngón cái đối hướng và bốn ngón dài khác nhau. Khớp thay đổi theo chiều dọc ngón, móng nằm trên đốt cuối. Thử grip bằng 0, 0.4 và 0.8 ở cùng góc. Nếu nối tay có vòng đen, kiểm tra phần chồng băng cổ tay trước khi thay đổi độ dày viền toàn thân.
- dress cập nhật một lưới áo 64 × 40. Thay profile theo thứ tự từ gấu tới cổ. Dùng cùng tọa độ UV để đường chỉ đi theo vải. Giữ hai mép lưới trùng nhau và pháp tuyến đồng nhất. Khi thay kích thước đùi, chỉnh vùng phủ và độ nâng ở biến cover, kiểm tra từng bên khi đổi chân. Đây là biến dạng theo tư thế, có thể cần hiệu chỉnh với động tác mới.
- Nếu sửa sơ đồ nhóm, đối chiếu danh sách nhóm trong scripts/export.mjs. Mesh động mới cần track hoặc morph riêng. GLB không chứa bộ xương skinning.

## Tóc Gió Bụi

Tham số hair nhận drift, curl hoặc plain. Ví dụ dùng createActor(THREE,{hair:'drift'}). Đặt cụm hair dưới head. Mỗi lọn có trục riêng và đường cong Bézier bốn điểm, hai bán kính, độ dày viền và độ trễ. Tên Ember là vệt màu đồng. Chỉnh các điểm cuối để thay dáng khi xoay. Kiểm tra góc bên, sau gáy và chân tóc khi chạy, giữ mái cách mày. Chuyển động lọn là xoay theo pha, không cần bộ giải tóc. Khi xuất GLB, kiểm tra track của Quiff và hair trong cả ba clip.
