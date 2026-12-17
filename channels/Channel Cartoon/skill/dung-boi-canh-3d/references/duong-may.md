# Điều khiển đường máy trong Vân Đài và Xưởng Cartoon

Chọn **một thay đổi chính** mà khán giả phải theo dõi trong mỗi nhịp. Ví dụ, cần thấy khoảng cách giữa hai người thì giữ cả hai trong hình. Cần đọc một ánh mắt thì cắt đến cận vừa và để nét mặt diễn. Chỉ phối hợp nhiều trục nếu mỗi trục giải quyết một việc, như xe máy trượt ngang để lộ cửa rồi máy mới ngẩng lên đọc biển.

## Bảng chọn chuyển động

Các con số là điểm thử ở tỉ lệ mét. Kiểm tra khoảng trống, nhịp lời và độ đọc được trên màn hình nhỏ trước khi chốt.

| Chuyển động | Cách dựng và nhịp thử | Khi nên dùng, lỗi cần tránh |
|---|---|---|
| Tĩnh có chủ đích | Một điểm path, một target, giữ FOV | Đợi người bước vào hoặc đọc phản ứng. Có thể dùng cảnh tĩnh giữa hai cú động để khôi phục phương hướng |
| Pan | Giữ tâm máy. Xoay hướng ngắm quanh Y, giữ hướng ngắm ngang để tránh gật | Theo ánh mắt hoặc tìm một cửa khác. Đặt mốc đích rõ ở hai đầu, hãm trước khi nhân vật lên tiếng |
| Tilt | Tâm máy cố định. Thay Y đích, giữ XZ đích | Đọc chân → mặt, chân cột → mái. Tránh đi xuyên phương thẳng đứng |
| Dolly in | Tiến dọc trục ngắm khoảng 0,4–1,5 m trong 2–4 s, khóa FOV | Tập trung vào quyết định. Kiểm tra méo mặt và khoảng cách gần nhất |
| Dolly out | Lùi từ chi tiết đến toàn, giữ chủ thể làm neo | Tiết lộ quy mô hoặc sự cô lập. Dựng đủ hai bên, kiểm tra vật ở sau máy |
| Truck | Đi ngang, dịch đích cùng vector nếu muốn giữ hướng máy | Tạo thị sai giữa các lớp. Nếu khóa đích tại tâm thì máy vừa trượt vừa quay lại |
| Pedestal | Cả mắt máy và đích tăng cùng Y, chẳng hạn 0,8 m trong 2 s | Nâng qua lan can, giữ đường chân trời. Chú ý xà ngang và mép trần |
| Crane | Đi theo cung vừa cao vừa xa. Hướng máy bám mốc sân, sau đó chuyển sang mặt | Nối quy mô lớn với nhân vật. Tránh hạ nhanh lúc nền gần lấp khung |
| Arc | Lấy 3–7 điểm cùng bán kính quanh mốc, cách nhau 10–20°, ngắm mốc | Đổi vật nền sau nhân vật, hé lộ người thứ hai. Giữ cùng nửa mặt phẳng trục nếu cần |
| Orbit dài | Chia cung thành nhịp có điểm dừng mắt, kiểm tra mỗi 15–30° | Trưng bày kiến trúc có đủ mặt sau. Tránh vòng quanh rig người phẳng ở góc quá cao |
| Follow sau lưng | track là người đi, máy đặt sau theo hướng đi thế giới, focus nhìn hơi vượt trước | Khám phá không gian cùng nhân vật. Không cộng độ nhún vào máy nếu muốn máy trôi đều |
| Lead lùi trước mặt | Máy chạy trước theo cùng vận tốc, chừa chỗ cho hướng đi | Đọc nét mặt lúc đi. Kiểm tra vật phía sau máy, chủ thể đổi hướng có thể ra khỏi khung |
| Tracking ngang | Bám vận tốc ngang, giữ chân và điểm đến trong cỡ toàn | Đọc nhịp bước. Tránh khớp máy vào từng dao động nhỏ của thân |
| Reveal | Dùng mép gần che một phần, chuyển ngang trước rồi mới đổi điểm ngắm | Cho thấy điều mới đúng tiếng động hoặc lời kể. Kiểm tra khung cuối che và khung đầu lộ |
| Chuyển điểm chú ý | Dịch aimPath từ A qua một mốc tới B khi máy đứng hoặc trôi | Đổi nơi nhìn, không tạo hiệu ứng nét mờ theo tiêu cự. Giữ B đủ lâu để đọc |
| Zoom quang học | Giữ path một điểm, đặt endFov nhỏ hơn để phóng lớn | Phân tích chi tiết, không có thị sai do camera tiến. Kiểm tra độ phân giải vật liệu |
| Dolly zoom | Dịch dọc trục từ khoảng cách d₀ tới d₁. FOV₁ = 2 atan(d₀ tan(FOV₀/2) / d₁) | Nhấn bất ngờ. Nội suy FOV tuyến tính chỉ khớp kích thước ở hai đầu, phải đo lại ở giữa |
| Roll | roll đến endRoll theo độ quanh +Z cục bộ, thử biên nhỏ | Thay cảm giác cân bằng. Kiểm tra bốn góc và đường chân trời, không cộng dồn theo frame |
| Whip pan | Tâm máy cố định, hai hướng ngắm cùng cao, pha quét ngắn, nối khi tốc độ cao | Nối hai không gian cùng hướng quét. So hướng trên màn hình và độ dịch khung. Bộ mẫu không tự thêm motion blur |

### Tốc độ và điểm dừng

- Trước khi chọn easing, ghi những thời điểm **thấy → hiểu → chuyển** theo frame. Với 24 fps, thử giữ mở đầu 4–8 frame và cuối 6–12 frame cho chi tiết cần đọc. Khi nối hành động đang chạy, để hai máy có cùng hướng và vận tốc hình tại điểm cắt. Không cho cả hai dừng lại theo mặc định.
- Với đường dài L, vận tốc trung bình = L × fps / (frames − 1 − holdIn − holdOut). smooth có đỉnh xấp xỉ 1,5 lần trung bình, in và out có đỉnh khoảng 2 lần. Thử tăng thời lượng nếu vùng gần quét quá nhanh. Lùi tiền cảnh khỏi ống kính hoặc giảm góc xoay nếu điểm ngắm khó theo.
- linear giữ tốc độ theo chiều dài cung. smooth khởi hành và dừng êm. in tăng tốc tới điểm cắt, out vào nhanh rồi dừng. Giữ vận tốc xuyên điểm nối bằng cách xem độ dịch của **cùng một mốc trên hình** ở ba khung cuối và ba khung đầu. Không suy từ vận tốc thế giới khi hai máy có FOV khác nhau.
- Ví dụ 72 frame, holdIn=6, holdOut=9. Máy đứng ở vị trí đầu tới frame 6, đến vị trí cuối ở 62 và giữ đến 71. Nếu startAim=0,25, endAim=0,75 thì điểm ngắm đổi trong frame 20–48. Cắt ở 72 khi khán giả đã đọc chi tiết.

## Cú máy chạy được

Trong dự án mới, dùng **camera-moves.json** cạnh shots.json để lấy 9 ví dụ. Đây là tuyển tập kỹ thuật cho sân court. Điều chỉnh mốc nhà, sân và cao độ theo bối cảnh mới. Từng đối tượng cũng dùng được trong film.json ở trường shots. Tour nhận mảng đối tượng, không có diễn viên, chỉ cắt thẳng, 24 fps. Có thể trộn với cặp tọa độ 7 số cũ.

~~~sh
node build.cjs
node camera-audit.cjs camera-moves.json
SHOT_FILE=camera-moves.json node tour.cjs
~~~

Lệnh cuối ghi Tour.mp4. Đổi tên bản cũ trước khi cần giữ cả hai. SHOT_SECONDS nếu đặt sẽ ghi đè thời lượng mọi cú. Đảm bảo mỗi cú còn ít nhất hai frame sau hai khoảng giữ.

- **path** là danh sách điểm mắt máy [x,y,z]. Một điểm đứng yên, hai điểm thẳng, ba điểm trở lên dùng Catmull–Rom theo chiều dài cung. Dựng đường cong bằng điểm khác nhau, dùng hold thay vì lặp điểm. Hướng chuyển động qua các điểm do đường cong quyết định, chúng không mang thời gian riêng.
- Chọn một trong **target** tĩnh, **aimPath** gồm các điểm ngắm cùng quy tắc nội suy, **focus** bám vị trí gốc diễn viên trong phim. offset cộng vào đích theo trục thế giới. Nếu aimPath là đoạn thẳng, vận tốc góc có thể thay đổi dù tốc độ điểm ngắm không đổi. Muốn pan đều, rải điểm ngắm trên cung tròn quanh mắt máy.
- **track** chỉ dùng với film.json. Khi có track, path trở thành các độ lệch so với gốc nhân vật, theo trục thế giới. Không tự xoay theo yaw. Máy đi theo cả độ nâng khi người nhảy. Muốn máy chạy êm qua cú nhảy hoặc nhân vật rẽ, dùng đường thế giới riêng, chỉ focus nếu cần. Có thể track người A và focus người B.
- **holdIn**, **holdOut** theo frame nguyên, mặc định 0. Chúng dừng nội suy đường riêng, FOV và roll. Diễn viên, focus và track vẫn chạy. **startAim**, **endAim** là phần thời gian đã bỏ hai khoảng giữ, từ 0 tới 1 trước easing, chỉ có tác dụng với aimPath. **aimEase** mặc định theo ease. **roll**, **endRoll** theo độ, mặc định 0 và giữ nguyên góc đầu. Ghi cả fov và endFov theo góc dọc nếu thay đổi.
- Cú quay ví dụ bên dưới trượt ngang rồi đổi hướng nhìn. Giữ khoảng cách máy với mọi điểm ngắm trên 5 cm. Mẫu thứ hai dành cho film.json có diễn viên Yuna đi theo +X. Máy ở phía +Z và ngắm lệch +X, để người nằm hơi bên trái hình.

~~~json
[
 {"id":"door","intent":"Rời cột rồi thấy biển trên cổng","seconds":3,"move":"reveal","path":[[-2,1.45,4],[0,1.45,4]],"aimPath":[[-2,1.45,-3],[0,3.2,-6]],"startAim":0.25,"endAim":0.75,"aimEase":"smooth","holdIn":6,"holdOut":9,"ease":"smooth","fov":46},
 {"id":"walk","intent":"Đọc cả bước đi và hướng đến","seconds":3,"move":"side follow","track":"Yuna","path":[[0,1.05,3.9]],"focus":"Yuna","offset":[0.45,0.95,0],"fov":36,"ease":"linear"}
]
~~~

## Phiếu dựng và kiểm tra

Ghi mỗi cú theo mẫu dưới. Với hai tỷ lệ giao khác nhau, ghi hai kết quả kiểm tra bố cục.

| Frame | Điều cần đọc | Vị trí, cỡ và đường máy | Mốc chuyển và trục | Rủi ro, ảnh cần soi |
|---|---|---|---|---|
| 0–71 | Biển trên cổng | Trung rộng, cao 1,45 m, truck 2 m, 46° | Đổi hướng 20–48, giữ cuối 9 frame | Cột che chữ. Xem 0, 6, 20, 34, 48, 62, 71 |
| 72–143 | Hướng đi và nét mặt | Ngang toàn, cách 3,9 m, 36° | Đi từ trái qua phải, máy cùng phía +Z | Kiểm tra 71/72, tay gần, gót, hướng nhìn, mốc xa |

Khi quay nhân vật bằng rig SVG, đối chiếu điểm đế giày, độ cao mắt và bề ngang vai trên ảnh. Nếu mặt mỏng ở góc dốc, hạ máy hoặc chuyển cú bổ sung sang bối cảnh trống. Nếu một cú còn lỗi, sửa riêng đường máy, điểm ngắm hoặc khoảng giữ của cú đó. Thay seconds có thể làm lệch beat, thoại và phụ đề từ điểm cắt trở đi.
