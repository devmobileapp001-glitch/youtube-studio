# Dữ liệu máy quay If Kungfu

Đọc [mẫu bốn cú máy](../assets/film.json) để lấy cấu trúc. Có thể dùng riêng `node "$CAM/scripts/check.cjs" film.json` để lập bảng thời gian, với CAM là thư mục skill camera. Trình dựng cần dự án do xuong-dung-phim-cartoon tạo. Tại thư mục phim chạy `node film.cjs plan`, `node film.cjs review`, chỉnh rồi `node film.cjs render`. Các tệp sinh tự động cùng tên sẽ được thay khi chạy lại.

## Cấu hình

- width và height chẵn, fps nguyên. fadeIn, fadeOut và blend tính bằng khung. seconds làm tròn tới khung gần nhất. Mốc đầu đánh số 0. Tổng số khung bằng tổng các cú máy. Khi bám thoại, quy đổi mốc tuyệt đối thành khung trước, lấy hiệu hai mốc liên tiếp để tránh lệch dồn.
- actors là danh sách người. Mỗi người có name trùng cast.json, at [x,y,z] theo mét, yaw theo độ tính từ hướng +Z về +X, height theo mét, mode, cycle theo giây, phase tùy chọn. to là vị trí cuối nội suy đều suốt phim. Đặt axis bằng tên hai người theo thứ tự cố định để cảnh báo đổi phía. Với cảnh không người dùng actors rỗng và bỏ axis. Nếu không có beats, mỗi người lặp một động tác. Dùng skill bien-dao-hanh-dong cho beats và dien-xuat-nhan-vat cho acting. Kiểm tra pha chân tại điểm nối. anchor ghi đè tọa độ pixel Y của điểm neo sàn trong SVG 600 × 840.
- shots là mảng theo thứ tự. Mỗi cú có id duy nhất dùng chữ ASCII, số, dấu gạch dưới hoặc gạch ngang, intent mô tả điều khán giả cần thấy, seconds, move là nhãn mô tả, path là danh sách điểm máy [x,y,z]. Một điểm giữ nguyên, hai điểm đi thẳng, ba điểm trở lên chạy Catmull–Rom theo chiều dài cung. Muốn vòng cung đều thì đặt các điểm trên cùng bán kính. Trục Y hướng lên.
- Xem [quy tắc đường máy và mốc thời gian](../../dung-boi-canh-3d/references/duong-may.md). Có thể dùng aimPath thay target để lia độc lập, startAim/endAim và aimEase để chuyển đích lệch nhịp, holdIn/holdOut để giữ vị trí, roll/endRoll để xoay khung. Nếu đặt track thì path là các độ lệch thế giới so với gốc người được bám.
- target là điểm nhìn tĩnh hoặc dùng focus là tên người để theo vị trí chân, cộng offset trong tọa độ thế giới. Ví dụ quay cận người cao 1,70 m có thể bắt đầu với offset [0,1.45,0]. Máy cố định với focus di chuyển tạo pan hoặc tilt. fov theo độ dọc, endFov tùy chọn. ease nhận smooth, linear, in hoặc out. Nhãn move không tự sinh chuyển động.
- transition đặt trên cú đến. cut dùng blend 0. dissolve và dip dùng từ hai khung đến dưới độ dài mỗi cú liên quan. Cú đầu dùng cut. Khi trộn, máy cũ giữ vị trí cuối trong lúc máy mới bắt đầu, diễn xuất vẫn chạy theo đồng hồ chung. Chọn cut nếu cần nối vận tốc động tác liên tục.
- Với động tác lặp, quãng đường trong một chu kỳ phải khớp độ dài bước. Tránh kéo người đứng yên theo đường to. Mẫu tính bóng tiếp xúc gần đúng. Kiểm lại chân với góc máy dốc, tư thế bay, hít đất hoặc nhảy.

## Kiểm tra

Đọc shots.csv, review-qa.json và render-qa.json. Mẫu kiểm tra dấu tích có hướng trên mặt XZ, vị trí ước tính của mặt và đỉnh đầu trong hình. Khi cố tình đổi trục dùng crossAxis, ra ngoài khung dùng allowOffscreen, cắt trán có chủ đích dùng cropHead. Chỉ đặt các cờ này sau khi soi ảnh. Chúng không sửa chuyển động.

Các tệp review/ dùng số khung toàn phim. Khi đổi bảng máy, đối chiếu số hiện tại với shots.csv để tránh nhầm ảnh từ lần trước. Kiểm tra nét mặt, khoảng trống theo hướng nhìn, mép tóc, thứ tự che khuất, cột xuyên người, trượt chân và màu hai phía điểm cắt. Xem cả phim sau khi xuất. Cảnh báo tự động không đo được tất cả các lỗi hình ảnh.
