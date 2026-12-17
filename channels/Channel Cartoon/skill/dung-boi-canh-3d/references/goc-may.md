# Dựng bối cảnh theo đường máy

## 1. Đọc cảnh trước khi đặt chi tiết

Viết một câu cho thay đổi mà khán giả phải nhận ra. Ví dụ, người xem tưởng sân trống, máy đi ngang qua cột mới lộ người đang chờ. Vẽ sơ đồ XZ bằng mét, đánh dấu hướng +Z, vị trí diễn, lối vào, lối ra, hướng sáng, điểm nhìn đầu và điểm nhìn cuối. Y là độ cao. Đánh dấu bên trái **trên hình** bằng cách chiếu thử, vì dấu X thế giới có thể đảo khi đổi hướng nhìn.

Tạo khối thô cho cả phần có thể lộ khi máy đi qua. Từ mỗi điểm đầu, giữa và cuối, kiểm tra ba lớp sau.

- **Gần** — một mép cửa, lan can, cành lá hoặc bờ tường cho thấy tốc độ tương đối. Đặt ngoài vùng mặt và tay. Nếu dùng vật che để hé lộ, ghi khung hình cuối vật còn che và khung hình đầu đọc trọn chủ thể.
- **Giữa** — đường đi, người và vật chính có tương phản rõ. Dành một vùng sau đầu ít đường nét. Kiểm tra tiếp xúc chân bằng bóng và vân nền. Chừa chỗ ở phía nhân vật sắp đi tới.
- **Xa** — cố định một mốc nhận diện như tháp, đỉnh núi, cửa sổ sáng. Lấp cả phần bên hông có thể xuất hiện khi quay vòng. Cân mức sương để tách lớp xa mà không xóa đường chân trời.

Đánh dấu mỗi vị trí máy bằng id và một tia nhìn trên sơ đồ. Với cảnh có diễn viên, ghi bên nào của trục diễn được phép đặt máy. Dựng thử một cảnh rộng, một cảnh ngang tầm mắt và góc khó nhất trước khi làm cây lá, vật liệu và mây.

## 2. Chọn vị trí và cỡ cảnh

Các khoảng dưới là điểm thử cho người cao khoảng 1,7 m, sàn Y=0. Góc nâng/hạ tính từ đường ngang. FOV là góc dọc. Ưu tiên điều khán giả cần nhận ra, không ép một cảnh dùng đủ mọi góc.

| Góc và việc cần thấy | Điểm đặt và hướng nhìn thử | Phần bối cảnh phải hoàn thiện |
|---|---|---|
| Toàn cực rộng xác lập địa lý | Cao 10–22 m, chéo 30–55° xuống, FOV 45–60° | Rìa nền, lớp mái, mặt sau cổng, lối ra và mốc xa |
| Toàn rộng ba phần tư | Cao 2,5–5 m, lệch mặt chính 25–45°, FOV 40–55° | Thấy hai mặt nhà, chân tường và đường đi liền nhau |
| Chính diện đối xứng | Đứng trên trục cửa, giữ máy ngang và đường đứng thẳng | Cân nhịp cột, tránh cột mọc từ đầu, kiểm tra đường tụ |
| Tầm mắt chủ quan | Cao bằng mắt nhân vật, hướng tới thứ vừa nhìn | Đặt vật đúng phía theo cú nhìn trước, tránh bóng hoặc thân người thừa |
| Ngang toàn thân | Cao 0,9–1,3 m, máy gần ngang, FOV 32–48° | Chừa sàn dưới đế giày, thấy vùng đáp và khoảng vượt đầu |
| Ngang hông đi song song | Máy ngang đường đi, ngắm cao 1–1,3 m | Nối nền hai đầu, tránh hàng cột lặp che mặt từng nhịp |
| Góc sát nền | Cao 0,15–0,45 m, ngẩng 5–20° | Mặt dưới mái, lá sát máy, khe dưới đồ vật, mép gần của sàn |
| Góc thấp tôn chủ thể | Cao 0,65–1 m, ngẩng nhẹ, giữ khoảng cách | Tách đầu khỏi mái, bớt khoảng trời trống, tránh méo bàn chân |
| Góc cao cô lập | Cao 3–6 m, nhìn xuống 20–45° | Vùng trống quanh người, hình bóng và đường dẫn về chủ thể |
| Gần thẳng đứng | Lệch phương dọc 8–15°, cho thấy sơ đồ di chuyển | Mái phải có bề dày. Tránh nhìn thẳng dọc Y vì có thể lật hướng lên. Rig SVG phẳng dễ mỏng ở góc này |
| Qua vai | Sau vai người gần, dịch ngang đến khi vai chiếm khoảng 10–25% chiều rộng | Thử cả hai chiều, giữ mắt người xa rõ và cùng phía trục |
| Qua khe cửa | Máy ngoài phòng, mép gần đóng khung hai bên | Dựng bề dày khung cửa, phòng phía sau và phần sẽ lộ khi trượt |
| Cận mặt hoặc chi tiết | Ngang mắt hoặc vật, lùi máy, thử FOV 18–32° | Kiểm tra nét đọc, phản sáng và mép tóc. Tránh nền đậm cắt qua mắt |
| Nghiêng đường chân trời | Roll 3–7° khi điểm nhìn mất cân bằng | Giữ cạnh đứng làm mốc, trả máy về ngang khi cảm xúc ổn định |

**Tính vị trí trước khi thử.** Với vật cao H vuông góc trục nhìn và chiếm phần r chiều cao khung, khoảng cách d ≈ H / (2 r tan(FOVdọc / 2)). Ví dụ H=1,7 m, r=0,8 và FOV=38° cho d≈3,09 m. Ở độ sâu d, chiều rộng nhìn được là 2 d tan(FOVdọc / 2) × width/height. Khi đổi từ 16:9 sang 9:16, máy giữ FOV dọc sẽ chỉ còn khoảng 32% bề ngang cũ. Dời hai người gần trục sâu, lùi máy hoặc tách cú. Soi lại tay, chân và vùng phụ đề ở đúng độ phân giải giao.

## 3. Chọn đường theo địa điểm

| Bối cảnh | Trình tự quan sát gợi ý | Điểm phải thử giữa đường |
|---|---|---|
| Sân rộng, quảng trường | Hạ từ toàn chéo xuống mốc chính → ngang tầm người → vòng 30–60° để thay nền | Mái phía sau, biên nền, trục hai người, bóng trên sân |
| Đình nhiều cột | Qua khe → trượt khỏi cột → dừng ở khoảng diễn | Bề rộng khe, xà ngang, mặt khuất của cột. Kéo máy ra xa nếu cột quét mặt quá nhanh |
| Phòng nhỏ | Từ cửa chéo góc phòng → tiến ngắn tới đồ vật → đảo về phản ứng | Tường sau máy, gương, trần, cửa mở và phần lưng đồ nội thất. Ưu tiên đổi vị trí thay vì ép góc quá rộng |
| Hành lang, phố | Theo lưng → song song → nhìn qua góc cua khi nhân vật đổi hướng | Dựng đủ phố bên, lặp vân đường, biển hiệu, người đi ngang, đầu đường cụt |
| Rừng, vườn | Lách qua hai lớp cây → hạ ngang mắt → giữ khe sáng sau chủ thể | Kiểm tra cả biên lá khi có gió. Chừa hành lang cong rộng hơn thân máy |
| Núi, biển mây | Mở ở vật gần có kích thước quen thuộc → nâng qua gờ → giữ đường chân trời | Xa giới hạn camera, rìa mây, đổi mật độ sương, vật gần mất nét hoặc cắt cụt |
| Cầu thang, sườn dốc | Bắt đầu từ chân bậc → theo chéo lên → cắt khi đến chiếu nghỉ | Nội suy chiều cao máy riêng, tránh lấy từng nhịp nhún của chân làm rung máy |

## 4. Vùng cấm và kiểm tra trước khi xuất

Tạo camera-space.json cạnh film.json hoặc shots.json. Đo hộp bao theo tọa độ thế giới, kể cả phần nhô ra. Đây là ví dụ cho cột và mái giả định, thay bằng số đo hiện trường.

~~~json
{
  "clearance": 0.25,
  "boxes": [
    {"id":"cot-trai","min":[-2,0,1],"max":[-1.6,3.8,1.4]},
    {"id":"mai-hien","min":[-3,3.5,-2],"max":[3,4.2,2]}
  ]
}
~~~

Chạy **node camera-audit.cjs camera-moves.json** để đo 9 mẫu, **node camera-audit.cjs shots.json** cho tour, **node camera-audit.cjs film.json** cho phim. Báo cáo camera-audit.json được thay sau mỗi lần chạy. Đọc từng shot, xem vị trí và đích tại 0/25/50/75/100%, khoảng đi, đỉnh tốc độ m/s và tốc độ đổi hướng ngắm °/s. Các đỉnh đo giữa hai frame liên tiếp trong cùng cú, chưa gồm roll, zoom hoặc điểm cắt.

- **clearance** báo đoạn nối hai tâm máy sát hoặc xuyên hộp đã nới. Dịch đường máy rồi kiểm tra tiếp đoạn cong hai bên. **sightline** báo tia từ máy đến đích gặp hộp gốc. Cột che chủ ý có thể hợp lệ. So với thời điểm muốn lộ chủ thể.
- **axis** báo đổi phía đường nối hai diễn viên. **near vertical** báo hướng ngắm sát trục Y. Xem frame first, last và hai frame lân cận. count là tổng số khung bị báo, có thể rời nhau.
- Không khai báo hộp thì không có kiểm tra vật cản. Hộp tĩnh không mô tả được tán lá động, vùng rỗng, toàn bộ khung nhìn hay bề dày thực của diễn viên. Tách tường có cửa thành ba hộp. Soi hình ở góc rộng nhất và cả pha chuyển mờ, vì báo cáo chỉ đo máy chính theo lịch, không đo lớp máy cũ chồng lên.
- Lập bảng nghiệm thu mỗi cú gồm thông tin mới thấy, mốc để định hướng, khung hình có nguy cơ, cách sửa và kết quả xem lại. Lưu số frame theo thời gian phim. Với cảnh trống, chọn 2–3 góc đặt nhân vật được và ghi rõ hướng vào, hướng ra cho người dựng tiếp.
