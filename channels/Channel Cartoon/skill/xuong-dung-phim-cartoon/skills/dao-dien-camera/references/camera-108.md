---
ngày: 2026-12-17
loại: Thư viện camera
nguồn: Skill Đạo diễn camera và If Kungfu
tags: [camera, Three.js, Kian]
tóm tắt: 108 mục tra cứu gồm góc, đường máy, chi tiết diễn xuất và chuyển cảnh.
---
# Thư viện 108 kỹ thuật và tình huống quay

Xem [JSON](camera-108.json) để lấy trường shot và [CSV](camera-108.csv) để lọc theo nhóm. 90 mục có cấu hình. 18 mục T04–T21 là hướng dẫn dựng. Đây là các cách sử dụng và phối hợp kỹ thuật. Rig vẫn chỉ nhận cut, dissolve, dip. Mỗi mục có mã ổn định.

Đơn vị mét, Y lên, Kian cao khoảng 2,3 m hướng +X ở gốc. Dùng 24 fps. Thay Kian trong track và focus, đổi vị trí và tỉ lệ theo cảnh. Cú có track dùng độ lệch thế giới, cần nhân vật di chuyển. Cú có props hoặc nhiều người cần bố trí thêm. T02 và T03 cần một cú trước. Dữ liệu shot không chứa diễn xuất. F08 cần bộ đệm độ sâu và bộ dựng riêng của Kian. Clip liên quan chỉ minh họa nhịp nhân vật hoặc nguyên lý, có thể khác đường máy mẫu.

Khi được yêu cầu một cú máy, tìm mã, đọc guide và check, lấy shot nếu có, đổi id nếu dùng lặp. Dùng node camera-audit.cjs film.json rồi kiểm tra ảnh đầu, giữa, cuối và hai phía điểm cắt. Không coi kiểm tra số là duyệt hình.


## Góc máy cơ bản

### A01 · Toàn cực rộng xác lập địa lý

- **Dựng** · Cao 10–22 m, chéo 30–55° xuống, FOV 45–60°.
- **Kiểm tra** · Rìa nền, lớp mái, mặt sau cổng, lối ra và mốc xa.
- Cấu hình máy

### A02 · Toàn rộng ba phần tư

- **Dựng** · Cao 2,5–5 m, lệch mặt chính 25–45°, FOV 40–55°.
- **Kiểm tra** · Thấy hai mặt nhà, chân tường và đường đi liền nhau.
- Cấu hình máy

### A03 · Chính diện đối xứng

- **Dựng** · Đứng trên trục cửa, giữ máy ngang và đường đứng thẳng.
- **Kiểm tra** · Cân nhịp cột, tránh cột mọc từ đầu, kiểm tra đường tụ.
- Cấu hình máy

### A04 · Tầm mắt chủ quan

- **Dựng** · Cao bằng mắt nhân vật, hướng tới thứ vừa nhìn.
- **Kiểm tra** · Đặt vật đúng phía theo cú nhìn trước, tránh bóng hoặc thân người thừa.
- Cấu hình máy

### A05 · Ngang toàn thân

- **Dựng** · Cao 0,9–1,3 m, máy gần ngang, FOV 32–48°.
- **Kiểm tra** · Chừa sàn dưới đế giày, thấy vùng đáp và khoảng vượt đầu.
- Cấu hình máy

### A06 · Ngang hông đi song song

- **Dựng** · Máy ngang đường đi, ngắm cao 1–1,3 m.
- **Kiểm tra** · Nối nền hai đầu, tránh hàng cột lặp che mặt từng nhịp.
- Cấu hình máy

### A07 · Góc sát nền

- **Dựng** · Cao 0,15–0,45 m, ngẩng 5–20°.
- **Kiểm tra** · Mặt dưới mái, lá sát máy, khe dưới đồ vật, mép gần của sàn.
- Cấu hình máy

### A08 · Góc thấp tôn chủ thể

- **Dựng** · Cao 0,65–1 m, ngẩng nhẹ, giữ khoảng cách.
- **Kiểm tra** · Tách đầu khỏi mái, bớt khoảng trời trống, tránh méo bàn chân.
- Cấu hình máy

### A09 · Góc cao cô lập

- **Dựng** · Cao 3–6 m, nhìn xuống 20–45°.
- **Kiểm tra** · Vùng trống quanh người, hình bóng và đường dẫn về chủ thể.
- Cấu hình máy

### A10 · Gần thẳng đứng

- **Dựng** · Lệch phương dọc 8–15°, cho thấy sơ đồ di chuyển.
- **Kiểm tra** · Mái phải có bề dày. Tránh nhìn thẳng dọc Y vì có thể lật hướng lên. Rig SVG phẳng dễ mỏng ở góc này.
- Cấu hình máy

### A11 · Qua vai

- **Dựng** · Sau vai người gần, dịch ngang đến khi vai chiếm khoảng 10–25% chiều rộng.
- **Kiểm tra** · Thử cả hai chiều, giữ mắt người xa rõ và cùng phía trục.
- Cấu hình máy

### A12 · Qua khe cửa

- **Dựng** · Máy ngoài phòng, mép gần đóng khung hai bên.
- **Kiểm tra** · Dựng bề dày khung cửa, phòng phía sau và phần sẽ lộ khi trượt.
- Cấu hình máy

### A13 · Cận mặt hoặc chi tiết

- **Dựng** · Ngang mắt hoặc vật, lùi máy, thử FOV 18–32°.
- **Kiểm tra** · Kiểm tra nét đọc, phản sáng và mép tóc. Tránh nền đậm cắt qua mắt.
- Cấu hình máy

### A14 · Nghiêng đường chân trời

- **Dựng** · Roll 3–7° khi điểm nhìn mất cân bằng.
- **Kiểm tra** · Giữ cạnh đứng làm mốc, trả máy về ngang khi cảm xúc ổn định.
- Cấu hình máy

## Chuyển động cơ bản

### M01 · Tĩnh có chủ đích

- **Ý đồ** · Đợi người bước vào hoặc đọc phản ứng.
- **Dựng** · Một điểm path, một target, giữ FOV.
- **Kiểm tra** · Có thể dùng cảnh tĩnh giữa hai cú động để khôi phục phương hướng.
- Cấu hình máy

### M02 · Pan

- **Ý đồ** · Theo ánh mắt hoặc tìm một cửa khác.
- **Dựng** · Giữ tâm máy. Xoay hướng ngắm quanh Y, giữ hướng ngắm ngang để tránh gật.
- **Kiểm tra** · Đặt mốc đích rõ ở hai đầu, hãm trước khi nhân vật lên tiếng.
- Cấu hình máy

### M03 · Tilt

- **Ý đồ** · Đọc chân → mặt, chân cột → mái.
- **Dựng** · Tâm máy cố định. Thay Y đích, giữ XZ đích.
- **Kiểm tra** · Tránh đi xuyên phương thẳng đứng.
- Cấu hình máy

### M04 · Dolly in

- **Ý đồ** · Tập trung vào quyết định.
- **Dựng** · Tiến dọc trục ngắm khoảng 0,4–1,5 m trong 2–4 s, khóa FOV.
- **Kiểm tra** · Kiểm tra méo mặt và khoảng cách gần nhất.
- Cấu hình máy

### M05 · Dolly out

- **Ý đồ** · Tiết lộ quy mô hoặc sự cô lập.
- **Dựng** · Lùi từ chi tiết đến toàn, giữ chủ thể làm neo.
- **Kiểm tra** · Dựng đủ hai bên, kiểm tra vật ở sau máy.
- Cấu hình máy

### M06 · Truck

- **Ý đồ** · Tạo thị sai giữa các lớp.
- **Dựng** · Đi ngang, dịch đích cùng vector nếu muốn giữ hướng máy.
- **Kiểm tra** · Nếu khóa đích tại tâm thì máy vừa trượt vừa quay lại.
- Cấu hình máy

### M07 · Pedestal

- **Ý đồ** · Nâng qua lan can, giữ đường chân trời.
- **Dựng** · Cả mắt máy và đích tăng cùng Y, chẳng hạn 0,8 m trong 2 s.
- **Kiểm tra** · Chú ý xà ngang và mép trần.
- Cấu hình máy

### M08 · Crane

- **Ý đồ** · Nối quy mô lớn với nhân vật.
- **Dựng** · Đi theo cung vừa cao vừa xa. Hướng máy bám mốc sân, sau đó chuyển sang mặt.
- **Kiểm tra** · Tránh hạ nhanh lúc nền gần lấp khung.
- Cấu hình máy

### M09 · Arc

- **Ý đồ** · Đổi vật nền sau nhân vật, hé lộ người thứ hai.
- **Dựng** · Lấy 3–7 điểm cùng bán kính quanh mốc, cách nhau 10–20°, ngắm mốc.
- **Kiểm tra** · Giữ cùng nửa mặt phẳng trục nếu cần.
- Cấu hình máy

### M10 · Orbit dài

- **Ý đồ** · Trưng bày kiến trúc có đủ mặt sau.
- **Dựng** · Chia cung thành nhịp có điểm dừng mắt, kiểm tra mỗi 15–30°.
- **Kiểm tra** · Tránh vòng quanh rig người phẳng ở góc quá cao.
- Cấu hình máy

### M11 · Follow sau lưng

- **Ý đồ** · Khám phá không gian cùng nhân vật.
- **Dựng** · track là người đi, máy đặt sau theo hướng đi thế giới, focus nhìn hơi vượt trước.
- **Kiểm tra** · Không cộng độ nhún vào máy nếu muốn máy trôi đều.
- Cấu hình máy

### M12 · Lead lùi trước mặt

- **Ý đồ** · Đọc nét mặt lúc đi.
- **Dựng** · Máy chạy trước theo cùng vận tốc, chừa chỗ cho hướng đi.
- **Kiểm tra** · Kiểm tra vật phía sau máy, chủ thể đổi hướng có thể ra khỏi khung.
- Cấu hình máy

### M13 · Tracking ngang

- **Ý đồ** · Đọc nhịp bước.
- **Dựng** · Bám vận tốc ngang, giữ chân và điểm đến trong cỡ toàn.
- **Kiểm tra** · Tránh khớp máy vào từng dao động nhỏ của thân.
- Cấu hình máy

### M14 · Reveal

- **Ý đồ** · Cho thấy điều mới đúng tiếng động hoặc lời kể.
- **Dựng** · Dùng mép gần che một phần, chuyển ngang trước rồi mới đổi điểm ngắm.
- **Kiểm tra** · Kiểm tra khung cuối che và khung đầu lộ.
- Cấu hình máy

### M15 · Chuyển điểm chú ý

- **Ý đồ** · Đổi nơi nhìn, không tạo hiệu ứng nét mờ theo tiêu cự.
- **Dựng** · Dịch aimPath từ A qua một mốc tới B khi máy đứng hoặc trôi.
- **Kiểm tra** · Giữ B đủ lâu để đọc.
- Cấu hình máy

### M16 · Zoom quang học

- **Ý đồ** · Phân tích chi tiết, không có thị sai do camera tiến.
- **Dựng** · Giữ path một điểm, đặt endFov nhỏ hơn để phóng lớn.
- **Kiểm tra** · Kiểm tra độ phân giải vật liệu.
- Cấu hình máy

### M17 · Dolly zoom

- **Ý đồ** · Nhấn bất ngờ.
- **Dựng** · Dịch dọc trục từ khoảng cách d₀ tới d₁. FOV₁ = 2 atan(d₀ tan(FOV₀/2) / d₁).
- **Kiểm tra** · Nội suy FOV tuyến tính chỉ khớp kích thước ở hai đầu, phải đo lại ở giữa.
- Cấu hình máy

### M18 · Roll

- **Ý đồ** · Thay cảm giác cân bằng.
- **Dựng** · roll đến endRoll theo độ quanh +Z cục bộ, thử biên nhỏ.
- **Kiểm tra** · Kiểm tra bốn góc và đường chân trời, không cộng dồn theo frame.
- Cấu hình máy

### M19 · Whip pan

- **Ý đồ** · Nối hai không gian cùng hướng quét.
- **Dựng** · Tâm máy cố định, hai hướng ngắm cùng cao, pha quét ngắn, nối khi tốc độ cao.
- **Kiểm tra** · So hướng trên màn hình và độ dịch khung. Bộ mẫu không tự thêm motion blur.
- Cấu hình máy

## Bố cục mở rộng

### B01 · Toàn đôi cân bằng

- **Ý đồ** · So lực hai đấu thủ.
- **Dựng** · Chia hai người ở 1/3 và 2/3, tâm giữa là khoảng giao đòn.
- **Kiểm tra** · Thấy chân cả hai và không chồng tay.
- Cấu hình máy

### B02 · Tam giác ba người

- **Ý đồ** · Xác lập ai dẫn nhóm.
- **Dựng** · Người chính tới trước nửa bước, hai người kia lùi so le.
- **Kiểm tra** · Không để ba đầu cùng cao độ trên hình.
- Cấu hình máy

### B03 · Đơn sạch

- **Ý đồ** · Đọc lời đáp riêng tư.
- **Dựng** · Dời máy qua vai đến khi không còn người nghe trong khung.
- **Kiểm tra** · Nhìn đúng phía người vừa nói.
- Cấu hình máy

### B04 · Nghiêng đúng 90 độ

- **Ý đồ** · Đọc đường quyền theo phương ngang.
- **Dựng** · Đặt ống kính vuông góc hướng +X, ngang ngực.
- **Kiểm tra** · Nắm tay tách khỏi má khi duỗi.
- Cấu hình máy

### B05 · Sau lưng đối xứng

- **Ý đồ** · Giấu biểu cảm để tạo chờ đợi.
- **Dựng** · Đứng trên trục sống lưng, để lộ cổng phía xa.
- **Kiểm tra** · Đường cột không mọc từ đầu.
- Cấu hình máy

### B06 · Cận ba phần tư mặt

- **Ý đồ** · Đọc mắt và khối gò má.
- **Dựng** · Lệch trục mặt 35 độ, lấy từ vai lên.
- **Kiểm tra** · Mắt xa còn thấy rõ.
- Cấu hình máy

### B07 · Góc cao qua vai

- **Ý đồ** · Đọc vật trong tay.
- **Dựng** · Từ sau vai nhìn xuống tay phía trước ngực.
- **Kiểm tra** · Đạo cụ tách khỏi đường hàm.
- Cấu hình máy

### B08 · Khung từ đùi lên

- **Ý đồ** · Thấy tay sẵn sàng rút vũ khí.
- **Dựng** · Lấy từ giữa đùi và chừa biên cho hai khuỷu.
- **Kiểm tra** · Không cắt đúng gối hoặc cổ tay.
- Cấu hình máy

### B09 · Khung nửa người

- **Ý đồ** · Quan sát kỹ thuật thủ.
- **Dựng** · Lấy từ thắt lưng lên và để khoảng trên tóc.
- **Kiểm tra** · Hai nắm tay còn đủ biên.
- Cấu hình máy

### B10 · Khung âm phía trước

- **Ý đồ** · Gợi mối đe dọa chưa xuất hiện.
- **Dựng** · Đưa người về trái, dành 60% chiều ngang theo hướng nhìn.
- **Kiểm tra** · Không lấp khoảng trống bằng đồ vật sáng.
- Cấu hình máy

### B11 · Chặn khoảng nhìn

- **Ý đồ** · Gây cảm giác bị ép sát.
- **Dựng** · Để nhân vật sát mép họ đang nhìn trong 1 giây.
- **Kiểm tra** · Đổi lại khung thoáng khi họ thoát vây.
- Cấu hình máy

### B12 · Hai lớp chủ thể

- **Ý đồ** · So phản ứng gần và xa.
- **Dựng** · Một người sát trái tiền cảnh, người kia đứng lệch phải phía sau.
- **Kiểm tra** · Cả hai đường mắt đọc được.
- Cấu hình máy

### B13 · Khung phản chiếu

- **Ý đồ** · Tiết lộ người phía sau qua gương.
- **Dựng** · Canh góc phản xạ với mặt gương đã dựng, giấu máy khỏi phản chiếu.
- **Kiểm tra** · Cần vật liệu gương thật hoặc camera phụ.
- Cấu hình máy

### B14 · Bóng đổ kể chuyện

- **Ý đồ** · Báo trước đối thủ.
- **Dựng** · Nhìn chéo xuống mặt đất, cho bóng đến trước người.
- **Kiểm tra** · Bật đổ bóng và thử góc nắng.
- Cấu hình máy

### B15 · Bóng người ngược sáng

- **Ý đồ** · Nhấn hình dáng tư thế.
- **Dựng** · Đặt nguồn sáng phía sau, tách hai cánh tay khỏi thân.
- **Kiểm tra** · Kiểm tra hình đen trắng còn đọc được.
- Cấu hình máy

### B16 · Khung sát mặt nước

- **Ý đồ** · Đối chiếu vật thật và ảnh soi.
- **Dựng** · Giữ đường nước giữa khung, hạ máy còn 20 cm.
- **Kiểm tra** · Cần mặt nước phản chiếu, tránh xuyên mặt phẳng.
- Cấu hình máy

### B17 · Xuyên giữa hai đấu thủ

- **Ý đồ** · Bộc lộ nhân vật thứ ba.
- **Dựng** · Hai vai làm biên, để người mới đến ở giữa khe.
- **Kiểm tra** · Khe phải rộng hơn mặt người ở xa.
- Cấu hình máy

### B18 · Phối cảnh cưỡng bức

- **Ý đồ** · Làm vật gần trông khổng lồ.
- **Dựng** · Đặt đạo cụ cách máy 0,5 m, nhân vật cách hơn 4 m, khóa vị trí.
- **Kiểm tra** · Đối chiếu đường tiếp xúc và bóng ở khung cuối.
- Cấu hình máy

## Đường máy nâng cao

### D01 · Lướt chữ S

- **Ý đồ** · Băng qua hàng cột.
- **Dựng** · Đặt hai điểm bẻ hướng khác phía, giữ đích cuối ở giữa.
- **Kiểm tra** · Soi chỗ đổi cong để tránh quẹt cột.
- Cấu hình máy

### D02 · Xoắn ốc tiến vào

- **Ý đồ** · Siết dần khoảng cách.
- **Dựng** · Giảm bán kính theo góc quay, giữ mắt làm tâm.
- **Kiểm tra** · Giảm tốc gần mặt.
- Cấu hình máy

### D03 · Đường xoắn nâng cao

- **Ý đồ** · Từ chân lên toàn sân.
- **Dựng** · Tăng Y đều khi xoay quanh tâm, giữ bán kính.
- **Kiểm tra** · Kiểm tra mái gần ở đỉnh đường.
- Cấu hình máy

### D04 · Lượn vượt đầu

- **Ý đồ** · Đổi từ mặt sang lưng.
- **Dựng** · Leo qua vai lệch tâm rồi hạ phía sau.
- **Kiểm tra** · Có đổi trục, cần mốc nền liên tục.
- Cấu hình máy

### D05 · Cú bổ nhào

- **Ý đồ** · Rơi theo vật từ trên cao.
- **Dựng** · Lao chéo xuống và hãm trước mặt đất.
- **Kiểm tra** · Giữ máy trên sàn và chừa khoảng hãm.
- Cấu hình máy

### D06 · Lướt ngang rồi hãm

- **Ý đồ** · Dừng đúng lúc phát hiện kẻ địch.
- **Dựng** · Tăng tốc ban đầu, giảm đều rồi giữ 10 khung.
- **Kiểm tra** · Không vượt qua điểm cần nhìn.
- Cấu hình máy

### D07 · Cú bật lùi

- **Ý đồ** · Phản ứng với cú chấn động.
- **Dựng** · Lùi nhanh dưới nửa giây rồi dừng ở toàn thân.
- **Kiểm tra** · Không cắt mất bàn chân khi hãm.
- Cấu hình máy

### D08 · Trượt ngược hướng chạy

- **Ý đồ** · Nhấn tốc độ đối đầu.
- **Dựng** · Di chuyển máy từ phải sang trái khi người chạy sang phải.
- **Kiểm tra** · Cần diễn viên chạy, giữ khoảnh khắc gặp ở giữa.
- Cấu hình máy

### D09 · Đuổi bắt kịp

- **Ý đồ** · Bắt đầu xa sau lưng và áp sát.
- **Dựng** · Cho máy đi nhanh hơn người, giảm dần khoảng cách theo trục X.
- **Kiểm tra** · Áp dụng cho Kian đi theo +X.
- Cấu hình máy

### D10 · Vượt lên trước

- **Ý đồ** · Từ theo lưng sang thấy mặt.
- **Dựng** · Bám gốc diễn viên rồi vượt qua một bên vai.
- **Kiểm tra** · Không cho đường máy cắt thân người.
- Cấu hình máy

### D11 · Rời nhân vật

- **Ý đồ** · Để người vượt khỏi khung.
- **Dựng** · Máy chậm dần phía sau, tiếp tục ngắm mốc họ vừa rời.
- **Kiểm tra** · Cần diễn viên rời mốc trong nửa sau.
- Cấu hình máy

### D12 · Lượn hình số tám

- **Ý đồ** · Nối hai tâm hành động.
- **Dựng** · Quét hai vòng lệch nhau, hạ tốc ở giao điểm.
- **Kiểm tra** · Soi trục và khoảng cách ở điểm giao.
- Cấu hình máy

### D13 · Quét dọc nhanh

- **Ý đồ** · Đổi từ mặt sàn sang mái.
- **Dựng** · Giữ máy cố định, ngước nhanh trong khoảng 10 khung.
- **Kiểm tra** · Cắt khi vệt đứng cùng chiều.
- Cấu hình máy

### D14 · Nâng thẳng rồi chúi

- **Ý đồ** · Thấy đội hình sau lưng.
- **Dựng** · Nâng dọc, chờ một nhịp trước khi cúi đích ngắm.
- **Kiểm tra** · Tránh mắt máy nằm thẳng trên đích.
- Cấu hình máy

### D15 · Lắc hồi lực

- **Ý đồ** · Nhấn một điểm va chạm.
- **Dựng** · Dịch 4 cm theo hướng chịu lực rồi bật lại với biên nhỏ hơn.
- **Kiểm tra** · Chỉ dùng một nhịp, tránh rung liên tục.
- Cấu hình máy

### D16 · Đảo chiều có điểm dừng

- **Ý đồ** · Đổi ý giữa lúc tiến.
- **Dựng** · Tiến sát rồi lùi trên đường chéo khác sau khi thấy manh mối.
- **Kiểm tra** · Đặt khúc cua đủ rộng để không giật.
- Cấu hình máy

### D17 · Pan bù khi trượt

- **Ý đồ** · Giữ mặt ở giữa trong khi nền trôi.
- **Dựng** · Dịch máy ngang, luôn hướng về một điểm cố định.
- **Kiểm tra** · So kích thước mặt ở đầu và giữa.
- Cấu hình máy

### D18 · Đi chéo qua khe thấp

- **Ý đồ** · Từ dưới vật cản vào không gian mở.
- **Dựng** · Giữ thấp tới khi qua khe, sau đó nâng và đổi đích.
- **Kiểm tra** · Đo chiều cao khe và thử ở giữa đường.
- Cấu hình máy

## Diễn xuất và chi tiết

### F01 · Ánh mắt dò xét

- **Ý đồ** · Mắt đi trước đầu.
- **Dựng** · Cho đồng tử chuyển trước 3–5 khung rồi quay đầu.
- **Kiểm tra** · Tròng mắt không chìm vào da.
- Cấu hình máy

### F02 · Chớp mắt đổi ý

- **Ý đồ** · Chuyển từ ngạc nhiên sang cảnh giác.
- **Dựng** · Khép mi 2 khung, mở trong 3 khung, hạ mày.
- **Kiểm tra** · Kiểm tra đường mi lúc khép.
- Cấu hình máy

### F03 · Siết nắm đấm

- **Ý đồ** · Tích lực từ các đốt ngón.
- **Dựng** · Khép bốn ngón trước, ngón cái đặt ngoài rồi giữ.
- **Kiểm tra** · Không xuyên ngón, thấy cổ tay.
- Cấu hình máy

### F04 · Gót chạm đất

- **Ý đồ** · Đánh dấu thời điểm đặt chân.
- **Dựng** · Đuổi theo giày rồi hãm trước khi trọng lượng dồn xuống.
- **Kiểm tra** · Căn tiếng vào khung tiếp đất.
- Cấu hình máy

### F05 · Mở chân đế

- **Ý đồ** · Giải thích sức đẩy từ chân sau.
- **Dựng** · Nhìn từ gót sau, giữ mũi trước trong nền.
- **Kiểm tra** · Không để hai bàn chân nhập làm một.
- Cấu hình máy

### F06 · Nâng tay thủ

- **Ý đồ** · Theo đường khuỷu lên ngực.
- **Dựng** · Nâng từ hông, đón khuỷu tay trước khi nắm tay dừng.
- **Kiểm tra** · Tránh cắt đúng khuỷu ở cuối.
- Cấu hình máy

### F07 · Khoảng hở thế thủ

- **Ý đồ** · Đọc khoảng trống giữa hai găng.
- **Dựng** · Ngắm dọc đường đánh, giữ thấy mũi và cằm.
- **Kiểm tra** · Hai găng không che cả hai mắt.
- Cấu hình máy

### F08 · Chuyển nét tay lên mắt

- **Ý đồ** · Đổi chú ý từ lực sang ý định.
- **Dựng** · Nội suy mặt phẳng nét từ găng tới mắt trong 25 khung, xem direct.js của Kian.
- **Kiểm tra** · Cần bộ đệm độ sâu, chỉ đổi hướng ngắm sẽ không đổi nét.
- Nét sâu riêng

### F09 · Nín thở

- **Ý đồ** · Tạo khoảng im trước đòn.
- **Dựng** · Giữ mặt gần, nhắm mắt 12–16 khung, mở trước chuyển góc.
- **Kiểm tra** · Đừng cắt trước khi mắt mở.
- Cấu hình máy

### F10 · Đường truyền lực

- **Ý đồ** · Thấy chân trụ và vai trong cùng khung.
- **Dựng** · Từ góc cao xiên, xoay nhẹ khung theo vai.
- **Kiểm tra** · Thấy hai mũi giày, không để đầu che tay.
- Cấu hình máy

### F11 · Đón cú đấm

- **Ý đồ** · Đọc điểm dừng đòn thẳng.
- **Dựng** · Dời khung theo hướng đánh trước khi tay duỗi hết.
- **Kiểm tra** · Chừa khoảng trống sau nắm tay.
- Cấu hình máy

### F12 · Thu quyền

- **Ý đồ** · Bộc lộ tay còn lại đang bảo vệ mặt.
- **Dựng** · Bắt đầu ở nắm tay đã duỗi, lùi theo nhịp co khuỷu.
- **Kiểm tra** · Không cho găng xuyên cằm.
- Cấu hình máy

### F13 · Nhả căng chân mày

- **Ý đồ** · Kết thúc xung đột.
- **Dựng** · Giữ cỡ mặt, buông mày, cho mắt chớp một lần.
- **Kiểm tra** · So cỡ đầu ở hai đầu đường máy.
- Cấu hình máy

### F14 · Buông tay sau đòn

- **Ý đồ** · Cho thấy nhân vật trở về bình tĩnh.
- **Dựng** · Đón bàn tay hạ từ ngực tới hông, giữ khi ngón tay mở.
- **Kiểm tra** · Cần nhịp tay 31,75–34,5 giây của Kian.
- Cấu hình máy

### F15 · Xoay vai phát lực

- **Ý đồ** · Cho thấy vai dẫn cẳng tay.
- **Dựng** · Đặt ngang vai từ phía sau chếch, giữ cổ áo làm mốc.
- **Kiểm tra** · Soi đường may khi vai xoay.
- Cấu hình máy

### F16 · Chùng gối

- **Ý đồ** · Đọc lúc hạ trọng tâm.
- **Dựng** · Máy tĩnh ngang đầu gối, giữ sàn làm chuẩn.
- **Kiểm tra** · Khớp gối gập đúng phía.
- Cấu hình máy

### F17 · Cú đấm hướng ống kính

- **Ý đồ** · Tạo cảm giác người xem đứng trước đòn.
- **Dựng** · Dùng góc rộng, đặt máy ngoài tầm nắm tay và lệch 15 cm.
- **Kiểm tra** · Kiểm tra khoảng hở với mặt phẳng cắt gần.
- Cấu hình máy

### F18 · Khóa một mắt

- **Ý đồ** · Nhấn khoảnh khắc phát hiện chi tiết.
- **Dựng** · Chỉ lấy một mắt và chân mày, giữ yên sau khi liếc.
- **Kiểm tra** · Xem ở độ phân giải cuối, tránh lộ mép hình học.
- Cấu hình máy

## Chuyển cảnh và nhịp dựng

### T01 · Cắt thẳng

- **Ý đồ** · Giữ nhịp thật.
- **Dựng** · Đổi máy ở khung kế tiếp, blend 0.
- **Kiểm tra** · Giữ trục, đổi rõ cỡ cảnh.
- Cú đến

### T02 · Chồng mờ

- **Ý đồ** · Gợi thời gian trôi.
- **Dựng** · Hòa hai hình trong 12 khung.
- **Kiểm tra** · Xem giữa đoạn để tránh chồng mắt.
- Cú đến

### T03 · Qua đen

- **Ý đồ** · Ngắt chương.
- **Dựng** · Hạ sáng rồi lên hình trong 15 khung.
- **Kiểm tra** · Giữ âm nền nếu vẫn cùng nơi.
- Cú đến

### T04 · Cắt theo động tác

- **Ý đồ** · Nối hai góc cùng một hành động.
- **Dựng** · Cắt giữa pha vung tay, tiếp tục đúng pha ở góc mới.
- **Kiểm tra** · Không lặp điểm chạm.
- Dựng nhiều cú

### T05 · Nối hướng nhìn

- **Ý đồ** · Cho thấy điều vừa được phát hiện.
- **Dựng** · Giữ ánh nhìn 4 khung rồi cắt sang vật ở cùng hướng.
- **Kiểm tra** · Kiểm tra trái phải.
- Dựng nhiều cú

### T06 · Đảo góc hội thoại

- **Ý đồ** · Chuyển sang người nghe.
- **Dựng** · Luân phiên hai máy phía cùng trục, đổi vai gần.
- **Kiểm tra** · Hai nhân vật nhìn vào nhau.
- Dựng nhiều cú

### T07 · Nối hình dạng

- **Ý đồ** · Liên kết hai địa điểm.
- **Dựng** · Đặt hai hình tròn cùng tâm và cỡ rồi cắt.
- **Kiểm tra** · So đường viền hai khung.
- Dựng nhiều cú

### T08 · Nối theo màu

- **Ý đồ** · Dẫn mắt bằng màu chủ đạo.
- **Dựng** · Cho vật đỏ chiếm hình rồi mở bằng mảng đỏ ở cảnh mới.
- **Kiểm tra** · So độ sáng hai bên.
- Dựng nhiều cú

### T09 · Cắt nhảy thời gian

- **Ý đồ** · Rút ngắn việc lặp.
- **Dựng** · Giữ khuôn hình, bỏ một đoạn giữa hai tư thế rõ khác biệt.
- **Kiểm tra** · Dùng có chủ đích để người xem nhận ra thời gian nhảy.
- Dựng nhiều cú

### T10 · Cắt xen chi tiết

- **Ý đồ** · Chỉ ra manh mối.
- **Dựng** · Chèn cận vật 12–24 khung giữa hai toàn cảnh.
- **Kiểm tra** · Vật đúng tay khi trở lại.
- Dựng nhiều cú

### T11 · Cắt sang phản ứng

- **Ý đồ** · Nhấn hệ quả cảm xúc.
- **Dựng** · Rời nguyên nhân ngay sau tiếng động, giữ gương mặt người nghe.
- **Kiểm tra** · Chừa thời gian cho biểu cảm đổi.
- Dựng nhiều cú

### T12 · Dựng song song

- **Ý đồ** · Theo hai tuyến đồng thời.
- **Dựng** · Cắt A–B–A, giảm dần độ dài khi hai tuyến hội tụ.
- **Kiểm tra** · Cho mỗi nơi một mốc riêng.
- Dựng nhiều cú

### T13 · Cắt đột ngột tương phản

- **Ý đồ** · Đổi mạnh cường độ.
- **Dựng** · Từ im tĩnh sang hành động lớn trong một khung.
- **Kiểm tra** · Đo lại mức âm thanh.
- Dựng nhiều cú

### T14 · Nối bằng vật che

- **Ý đồ** · Giấu đường cắt.
- **Dựng** · Cho cột phủ kín hình, mở phía bên kia cùng vận tốc.
- **Kiểm tra** · Kiểm tra mép phủ đủ bốn góc.
- Dựng nhiều cú

### T15 · Nối quét máy

- **Ý đồ** · Nối hai nơi cùng hướng.
- **Dựng** · Cắt ở đỉnh vận tốc của hai cú M19.
- **Kiểm tra** · Cần khớp hướng và độ nhòe.
- Dựng nhiều cú

### T16 · Đóng mở mống mắt

- **Ý đồ** · Khoanh điểm chú ý.
- **Dựng** · Thu mặt nạ tròn về chi tiết rồi mở sang cảnh mới trong 18 khung.
- **Kiểm tra** · Cần mặt nạ hậu kỳ.
- Hậu kỳ

### T17 · Quét màn hình

- **Ý đồ** · Đổi không gian theo hướng.
- **Dựng** · Dùng biên di động từ trái sang phải trong 10 khung.
- **Kiểm tra** · Cần lớp ghép và cảnh thứ hai.
- Hậu kỳ

### T18 · Chớp trắng

- **Ý đồ** · Nhấn chớp sáng duy nhất.
- **Dựng** · Nâng sáng ngắn rồi hạ dần trong 8 khung.
- **Kiểm tra** · Tránh nháy lặp, kiểm soát sáng.
- Hậu kỳ

### T19 · Âm đến trước hình • J-cut

- **Ý đồ** · Dẫn đến nơi mới.
- **Dựng** · Mở âm cảnh sau sớm 8 khung rồi mới đổi hình.
- **Kiểm tra** · Tách lớp âm khỏi hình.
- Hậu kỳ

### T20 · Âm kéo qua cảnh • L-cut

- **Ý đồ** · Giữ cảm xúc câu trước.
- **Dựng** · Để giọng cũ tiếp tục 12 khung trên phản ứng mới.
- **Kiểm tra** · Tránh chồng lời.
- Hậu kỳ

### T21 · Dừng hình cuối cảnh

- **Ý đồ** · Đóng khoảnh khắc quyết định.
- **Dựng** · Giữ khung trúng đòn 10 khung rồi cắt.
- **Kiểm tra** · Phải giữ cả diễn xuất, không chỉ dừng máy.
- Hậu kỳ
