---
name: dao-dien-camera
description: Đạo diễn hình ảnh cho video hoạt hình và cảnh 3D. Dùng khi cần chọn cỡ cảnh, góc máy, phối cảnh, đường camera, trục 180 độ, hướng nhìn, nhịp cắt, nối hành động và chuyển cảnh. Có thể lập shot list độc lập hoặc dựng thử trực tiếp bằng bộ If Kungfu.
---

# Đạo diễn camera

## Thư viện 108 mục
Khi cần chọn góc máy, chuyển động, đặc tả tay, chân, mắt, biểu cảm hoặc chuyển cảnh, tra [mục lục](references/camera-108.md) theo từ khóa rồi lấy đúng mã trong [cấu hình](references/camera-108.json) hoặc [CSV](references/camera-108.csv). Có 90 mẫu shot và 18 hướng dẫn phối hợp cảnh hoặc hậu kỳ. Đọc mục tương ứng, đổi tọa độ, tên diễn viên và nhịp theo phim. Các mã F gắn với nhịp diễn xuất riêng của Kian. Không mặc định shot tự tạo chuyển động nhân vật hay độ sâu nét. Với F08 cần bộ xử lý nét theo chiều sâu. T02 và T03 chỉ dùng từ cú thứ hai. Nếu cần, ghi mã đã chọn trong bảng máy để dễ sửa.

Bắt đầu từ thông tin cần thấy, cảm xúc và nhịp hành động của người dùng. Đọc cảnh trước và sau nếu có. Xác định ai nhìn ai, hướng di chuyển, điểm thu hút mắt và khung hình giao cuối. Giữ đúng thời lượng, lời thoại và tỉ lệ đã được chọn.

## Khảo sát và chạy thử

- Trước khi đặt máy, đọc [bản đồ 14 góc và 7 loại địa điểm](../dung-boi-canh-3d/references/goc-may.md). Ghi thứ tự xuất hiện của vật gần, người và mốc xa. So với bối cảnh thật từ góc khó nhất.
- Khi thiết kế chuyển động, dùng [19 cách vận hành máy và phiếu dựng](../dung-boi-canh-3d/references/duong-may.md). Khóa vị trí nhìn đầu và cuối rồi mới chọn đường vòng, tốc độ, thời điểm chuyển đích, khoảng giữ và góc nghiêng. Khi cần đưa ra nhiều phương án, giải thích thông tin hoặc cảm xúc thay đổi giữa chúng.
- Trong phim mới chạy `node camera-audit.cjs film.json` trước review. Xem frame có vận tốc đột biến, vật cản, đổi trục và hướng gần thẳng đứng. Ghi kết quả kiểm tra ảnh tại các mốc đó. Báo cáo không tự kiểm tra hình học nếu chưa khai báo hộp.

## Lập bảng máy

Mỗi cú máy ghi ý đồ, khung đầu và cuối, nhân vật chính, cỡ cảnh, vị trí máy, điểm ngắm, FOV dọc, đường đi, nhịp tăng giảm tốc và lý do cắt. Dùng số khung nguyên cho mốc dựng. Đặt tên ngắn có nghĩa, ví dụ arrival, greeting, reaction. Nếu chỉ yêu cầu lập kế hoạch, giao bảng có thể thực hiện được.

- **Khám phá không gian.** Mở bằng toàn rộng hoặc chi tiết gợi tò mò. Dùng vật tiền cảnh đi qua nhanh hơn hậu cảnh để thấy chiều sâu. Hạ máy khi chuyển từ địa hình lớn về con người. Giữ đường chân trời ổn định trừ khi chủ ý tạo bất an.
- **Đối thoại.** Xác lập hướng hai người trong cùng khung. Máy ở cùng một phía đường nối họ. Cắt sang phản ứng khi cảm xúc thay đổi. Đặt mắt gần một phần ba trên, chừa chỗ theo hướng nhìn. Chỉ gọi qua vai khi vai người gần thật sự nằm ở mép hình. Muốn đổi trục, cho thấy máy đi qua trục trong cùng cú, dùng góc trung tính hoặc tái xác lập không gian.
- **Hành động.** Cho thấy điểm tựa, đường đi và kết quả. Cắt lúc đang di chuyển và giữ hướng màn hình, pha khớp và vận tốc qua điểm nối. Tránh cắt đúng cổ tay, khuỷu, gối và mắt cá. Khi cần xem trọn dáng, giữ cả bàn chân và khoảng trống phía chuyển động.
- **Chi tiết và cảm xúc.** Đẩy máy gần khi nhân vật nhận ra điều gì. Lùi máy để lộ bối cảnh hoặc khoảng cách. Máy tĩnh phù hợp nếu gương mặt hoặc bàn tay đã đủ chuyển động. Góc thấp nhấn tầm vóc, góc cao cho thấy vị trí hoặc sự nhỏ bé.

## Thiết kế đường đi

Dùng dolly tiến lùi để thay phối cảnh, truck ngang để tạo thị sai, tracking để theo người, arc để đổi quan hệ trước sau, crane để thay độ cao. Pan hoặc tilt thay điểm ngắm khi vị trí máy đứng yên. Chọn một động tác chính cho mỗi nhịp. Tránh lắc hoặc zoom liên tục để trang trí.

Với khung ngang 16:9 có thể thử FOV dọc 42–60° cho cảnh rộng, 28–42° cho trung cảnh, 18–30° cho cận. Lùi máy trước khi thu FOV nếu mặt méo. Kiểm lại khung thật cho video dọc. Dùng đường cong liên tục, lấy mẫu theo độ dài cung, giữ tốc độ ở đoạn nối cùng hướng. Chỉ giảm tốc về 0 khi cần dừng quan sát. Kiểm tra cả khoảng giữa đường máy với cột, mái, cây, mặt đất và vùng trong suốt của nhân vật.

## Nối cảnh

Ưu tiên cắt thẳng cho hành động liên tục. Nếu hai khuôn hình gần giống nhau, đổi rõ cỡ hoặc thử chênh góc khoảng 30° để tránh cảm giác nhảy hình. Nối theo hình dạng hoặc hướng nhìn khi có liên hệ. Chồng mờ ngắn gợi chuyển thời gian, mờ qua màu tối ngắt chương. Soi giữa đoạn chồng để tránh hai mặt đè lên nhau. Chỉ dùng quét máy hoặc vật che khi hai phía khớp hướng, tốc độ và độ phủ. Với thoại, có thể cho âm cảnh kế vào trước hoặc giữ âm cảnh trước qua điểm cắt. Ghi riêng các thao tác âm thanh.

## Thực hiện và kiểm duyệt

Đọc [hợp đồng dữ liệu và cách chạy](references/film.md) khi làm với bộ If Kungfu. Nếu dùng hệ khác, chuyển các mốc, tọa độ, góc nhìn và easing sang đúng camera của hệ đó. Không tự thay toàn bộ quy trình dựng.

So khung trước cắt, sau cắt, giữa chuyển cảnh, điểm đổi hướng và hai cực trị chuyển động. Xem ở tốc độ thật rồi chậm để bắt rung, trượt chân, thay đổi tỷ lệ, tóc chạm mép, đảo trục, nhảy hình và che mất mặt. Kiểm tra trên tỷ lệ xuất thật. Khi phát hiện lỗi, sửa đường máy hoặc thời điểm cắt trước khi thêm hiệu ứng. Giao bảng máy, nguồn và bản xem theo phạm vi yêu cầu.
