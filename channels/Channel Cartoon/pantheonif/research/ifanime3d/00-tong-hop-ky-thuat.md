<!-- ngày: 2026-11-06 | loại: tổng hợp phân tích kỹ thuật kênh tham chiếu | nguồn: 8 video mp4 người dùng tự tải (Downloads/videoifanime): 1.157 cảnh quay đã xem qua khung đại diện, 8 bản lời thoại Whisper, số đo định lượng từ khung hình | tags: PantheonIF, IFANIME3D, nhân vật, hiệu ứng, bối cảnh, góc quay, cốt truyện | tóm tắt: công thức 3D low-poly + nhân vật đầu đen viền kem + HUD navy viền cam + cấu trúc "luật → thử nghiệm → cái giá → lựa chọn"; áp dụng cho PantheonIF -->
# @IFANIME3D — tổng hợp kỹ thuật (8 video)

Chỉ để HỌC. Không chép kịch bản/hình/nhân vật; không dùng IP anime (Dragon Ball, Jujutsu Kaisen, Solo Leveling, Death Note, Naruto…) trong sản phẩm của Studio.

## 0. Phương pháp và giới hạn
- **Mỗi video có ≈ 13.000 khung hình** (24 fps × ~9 phút); 8 video > 100.000 khung. Không thể xem từng khung riêng; đã làm như sau: (1) phát hiện **mọi điểm cắt cảnh** (ffmpeg, ngưỡng 0,28) → **1.257 điểm cắt**, (2) lấy **một khung đại diện cho từng cảnh quay ≥ 0,7 giây = 1.157 cảnh** (bỏ các nháy cắt < 0,7 s, thường là chớp hiệu ứng), (3) xem hết **41 bảng ảnh** (30 cảnh/bảng) bằng mắt, (4) nhận dạng lời thoại bằng Whisper để hiểu cốt truyện, (5) đo chỉ số định lượng (độ sáng, tỉ lệ cận mặt, tỉ lệ khung HUD).
- Khung hình chỉ 640×360, nên chi tiết nhỏ (chữ nhỏ trong HUD) có thể sai; tên một số tiêu đề video suy ra từ nội dung (file không giữ tiêu đề gốc). Lời nhận dạng có lỗi chính tả ở tên riêng.
- Không lưu khung hình/video/lời thoại nguyên văn vào dự án (bản quyền); chỉ lưu số liệu cảnh quay và phân tích.

## 1. Số đo nhịp dựng và kiểu cảnh (`../data/ifanime3d-cut-stats.csv`, `ifanime3d-visual-stats.csv`)
| # | Video | Dài | Cắt/phút | Trung vị cảnh | Cảnh dài nhất | Cận mặt đen kín khung* | Khung có HUD navy* | Khung tối* |
|---|---|---|---|---|---|---|---|---|
| 1 | Quả cầu ước nguyện | 8:44 | 17,2 | 2,58 s | 11 s | 14% | 26% | 5% |
| 2 | Giả lập (2D) | 7:35 | 16,9 | 2,40 s | 27 s | 19% | 9% | 38% |
| 3 | Hào quang ×50 | 10:24 | 15,6 | 2,83 s | 17 s | 2% | 45% | 4% |
| 4 | Hệ thống lên cấp | 10:31 | 16,9 | 3,12 s | 16 s | 16% | 35% | 18% |
| 5 | Vô cực | 11:15 | 16,7 | 2,67 s | 17 s | 10% | 37% | 14% |
| 6 | Phản xạ siêu việt | 9:20 | **21,3** | **2,08 s** | 12 s | 21% | 17% | 17% |
| 7 | Cuốn sổ ghi tên | 9:17 | 12,1 | 3,75 s | 32 s | **42%** | 40% | 31% |
| 8 | Đôi mắt đỏ | 8:56 | 18,1 | 2,75 s | 15 s | 35% | 19% | 25% |
(*) ước lượng tự động từ khung đại diện (đếm pixel đen/navy), chỉ để so sánh tương đối; HUD có thể đếm lẫn bầu trời tối.

Nhận định: **trung vị cảnh 2,1–3,8 s, khoảng 16–18 lần cắt/phút**; video hành động/giá trị cảm xúc cao (6, 7, 8) hoặc dùng cận mặt (7) lệch khỏi trung bình. Cảnh dài nhất luôn là **thẻ dữ liệu hoặc độc thoại** (giữ 15–32 s, chỉ nhích máy). **Một nhịp "ba tầng" lặp lại:** cảnh dựng rộng (3–5 s) → cận/trung (1,5–3 s) → thẻ HUD (3–8 s).

## 2. Cách dựng nhân vật (nhận từ khung hình)
- **Đầu:** quả cầu **đen đặc**, đường kính ≈ 1/3 chiều cao thân; **viền sáng màu kem–vàng** (rim light) bao phần trên-trái đầu như một vòng/halo cung dày (trong cận cảnh là vòng gần kín); **mắt trắng oval rất to có điểm sáng**, đôi khi có **tia sáng 4 cánh** trên mắt; **mày trắng cong**, miệng chỉ một nét hoặc hình "o". Biểu cảm đổi bằng mày + hình mắt + miệng, **cận mặt phóng cực đại** (mắt chiếm 1/3 khung).
- **Thân:** hoodie toon 3D có **dây rút/khóa kéo màu cam**, bóng đổ mềm + highlight bóng bẩy; tay chân **ống tròn dài mảnh**, **bàn tay tròn kiểu găng**, giày trắng đế kem. Màu theo vai: chính = **teal**, mẹ = cam + búi tóc, bạn thân = cam/vàng/xanh lá, phản diện = đen/xám/đỏ.
- **Biến thể theo năng lực:** (a) tóc gai vàng + **vỏ hào quang trong suốt hình giọt nước** (video 3), (b) mắt/viền sáng **cyan** + **quả cầu kính Voronoi** (video 5), (c) **mắt trắng bạc/ánh sáng** khi bản năng bật (6), (d) **mắt đỏ phát sáng** (8), (e) **đèn xanh hologram** quanh nhân vật khi nhận quyền (4). Đổi màu mắt/viền sáng là cách rẻ nhất để báo trạng thái.
- **Nhân vật phụ:** cùng hình học đầu, chỉ đổi màu áo, kiểu tóc (búi, mũ), mũ, vest; **không cần thiết kế lại** → khớp rig và asset.
- **Video 2 (2D)** dùng người que đầu đen áo xanh cyan, vẽ phẳng, bóng đổ gradient, ghost trail khi "lag".
- **Diễn xuất:** phản ứng bằng **tay giơ rộng**, **hai tay ôm đầu** khi sốc, **mắt tròn miệng o**, **mắt nheo + khuỷu tay chống** khi nghi ngờ; dáng **cúi sát** khi chạy; **gục ngã/nằm** biểu thị kiệt sức.

## 3. Bối cảnh và bộ asset (dùng lại ở nhiều video)
- **Khu phố ngoại ô low-poly** (nhà mái đỏ/cam/xanh, **hàng rào trắng**, cây khối, hộp thư, trụ nước đỏ, xe hơi khối, đường nhựa có vạch trắng); **nhà bếp ca-rô cam–xanh** (nhiều video); **phòng ngủ xanh có bảng ghim + đèn dây + màn hình + đồng hồ báo thức** (đổi giờ bằng ánh sáng); **phòng gym võ đài đỏ**; **quán cà phê teal–vàng**; **thành phố đêm/sân thượng có tháp nước + đèn dây**; **sa mạc / tuyết / rừng đêm cyan**; các tòa nhà công (ngân hàng, hầm, tòa án, bảo tàng, studio tin tức).
- **Mỗi video một "bảng màu cảm xúc":** vàng-cam ấm (gia đình, hài), xanh-cyan (công nghệ/hệ thống), tím neon (hộp đêm, ảo thuật), **đỏ–đen** (nguy hiểm, bí mật), xám xanh (nhà tù, hậu quả).
- **Đạo cụ nhắc lại:** tách cà phê, điện thoại, đồng hồ báo thức, cuốn sổ, hộp carton "SOLD", thiết bị thể dục, con chó/mèo nhà — vật nhỏ nhưng **có vai trong cốt truyện** (cà phê = độc dược nghi ngờ; chó = làm hỏng kế hoạch; đồng hồ = áp lực thời gian).

## 4. Từ điển hiệu ứng
| Nhóm | Hiệu ứng | Cách làm (suy ra) | Cách tái tạo trong pipeline của Studio |
|---|---|---|---|
| HUD thông tin | **Bảng navy bo góc viền cam/vàng, 4 góc khung**, tiêu đề chữ in hoa nhỏ, số lớn cam sáng; chip "LV n", "DAY n", "FAINTS n" | lớp UI 2D chồng lên 3D | card 512² (đã có `cards`) → thêm khung navy + viền cam + bracket; chip góc |
| Đồ thị | Thang số trục (feet/second), đường biểu đồ chạy dần, radar xoay, thanh tiến trình/HP, lưới chấm (hàng nghìn ca), bình pin "air" | vẽ canvas animated | hàm vẽ canvas theo `t`; dùng `weekGrid`/`grids2` đã có |
| Nhãn thế giới | **Bảng giấy có tên/địa điểm** gắn trên cảnh, chyron bản tin, bảng chữ nổi trong cảnh | plane/sprite 3D | card `mode:"yaw"` gắn vào cảnh |
| Năng lượng | **Vỏ hào quang trong suốt** (giọt nước vàng), **quả cầu kính Voronoi** xanh, sét trắng, ngọn lửa đen viền đỏ, hình khổng lồ wireframe hồng | mesh bán trong suốt + shader Fresnel | sphere/ellipsoid `MeshBasicMaterial` transparent + viền; texture ô Voronoi canvas |
| Chuyển động | **Đường tốc độ trắng**, sóng xung kích hình nón, bụi cartoon, hạt (hạt gạo, đạn lơ lửng, đá bay), rung màn hình, **bullet-time** (cận đạn + đuôi sáng + mảnh vỡ) | particle 2D/3D, slow-mo | cards poof/particle (đã có `poof`) |
| Màn hình lỗi | **mosaic pixel "LOADING"**, FPS counter, chromatic ghost, nhãn RENDER | shader pixelate | card mosaic + overlay chữ |
| Ánh sáng | spotlight võ đài, đèn bàn vàng, bokeh nền (DoF mạnh ở cận), vignette, chớp mắt 4 cánh | DOF/bloom (đã có LensBlur/Bloom) | đã có sẵn trong skill |
| Chuyển cảnh | **cắt thẳng** là chính; fade tối; **rách giấy**; đẩy máy vào mắt; match cut theo hình dạng; nhãn "YEAR/DAY/THE NEXT MORNING" | cut + title card | `S()` shot list + card nhãn |

## 5. Từ điển góc quay
1. **Cận mặt cực đại (ECU):** mặt đen chiếm gần hết khung, mắt to, DoF cạn; dùng cho **hoảng sợ, quyết định, khoảnh khắc cảm xúc** (video 7, 8 tới 35–42%).
2. **Trung cảnh hai người (two-shot / OTS):** thoại ở nhà bếp; **shot–reverse shot** cắt qua lại cận mặt.
3. **Toàn cảnh thiết lập (establishing):** khu phố hoặc phòng nhìn từ xa, nhân vật nhỏ ở giữa (3–5 s) để định vị trước khi vào cận.
4. **Góc thấp (low angle)** cho **sức mạnh/đe dọa** (xe nâng, bóng khổng lồ, hào quang), **góc cao/top-down** cho **bản đồ, thành phố, bàn họp, động tác nhìn xuống cuốn sổ**.
5. **POV bàn tay/vật**: tay cầm điện thoại, tay viết, tay bắt thước, bàn chân dẫm — thường 1–2 s.
6. **Insert vật thể:** đồng hồ báo thức, tách cà phê, trang giấy; cắt ngắn 0,5–1,5 s để nhấn thời gian.
7. **Chuyển động máy:** đẩy chậm vào mặt khi nghĩ/bối rối; dolly lùi để lộ không gian; máy bám theo hành động (nhảy lên cao → ngước nhìn tòa nhà → lật nhìn thẳng xuống thành phố).
8. **Nhịp:** cảnh hành động 0,3–1 s; cảnh thoại 2–4 s; HUD 3–8 s; độc thoại/dữ liệu giữ tới 15–32 s với đẩy máy rất chậm.

## 6. Công thức cốt truyện (rút từ 8 video)
**Cấu trúc 6 hồi, 8–11 phút:**
1. **Cold open (20–40 s):** một tình huống CỤ THỂ, hài hoặc nghẹt thở, kết bằng câu hỏi "what if…", đôi khi có **câu hứa trước** ("một chỉ số nguy hiểm hơn bốn chỉ số kia", "luật thứ ba có lỗ hổng sẽ giết bạn").
2. **"Here's how it works" (1–1,5 phút):** **3–4 luật** đánh số, mỗi luật gắn một số liệu đời thật; **cài 1–2 điều "nhớ điều này, sẽ quan trọng sau"**.
3. **Thử nghiệm (3–5 phút):** mỗi luật = một mini-chương: thí nghiệm có số (kg, mph, calo, phần trăm) + so sánh đời thường + "nhưng…" (điểm gãy) + một nhân vật phụ có tên cho cảm xúc.
4. **Cái giá/hậu quả (1–2 phút):** liệt kê hóa đơn (video 6 làm "Bill 1–4"), hoặc bộ đếm ngày/nhiệt độ/số lần ngất tăng dần.
5. **Dilemma + cao trào (1–2 phút):** một lựa chọn đạo đức hoặc đếm ngược (72 giờ, 40 giây), **trả các điều "nhớ điều này"** (luật 4, lực bám, ánh sáng lọt qua) và kết bằng một khoảnh khắc nhỏ (tách cà phê, tên một bé gái).
6. **Câu hỏi cho khán giả + 1 câu đùa chốt** (không CTA phức tạp).
- **Đặc trưng:** ngôi thứ hai, nhân vật chính tên cố định (**Sam**), bạn thân **Jay/Theo**, **mẹ**, động vật nhà; con số khoa học thật + trích nghiên cứu (Harvard, Oxford, tòa án Iowa 1892, Hiroshima 4,5 Gy…); giọng hài nhẹ, câu ngắn.
- **Vòng cảm xúc:** thế giới → gia đình → tiền/quyền lực → lựa chọn → hậu quả → trở về đời thường.

## 7. Rủi ro chính sách (quan sát)
Kênh dùng trực tiếp **tên, hình, chiêu thức và logo của nhiều IP anime** (Dragon Ball, Gojo/Jujutsu Kaisen, Solo Leveling, Death Note — in cả chữ "Death Note" và "#Kira", Naruto — "UCHIHA SPORTS", Amaterasu…). Đây là rủi ro bản quyền và "inauthentic content". Studio chỉ học **cấu trúc + cách làm**; năng lực/nhân vật/tên/thiết kế đều phải là **bản gốc tương đương** (ví dụ mắt hổ phách của short "Copy Eye", quả cầu "vô cực" làm thành "quả cầu kính" gốc).

## 8. So với PantheonIF hiện tại và việc nên làm (đề xuất, chưa làm)
| Hạng mục | Kênh tham chiếu | PantheonIF hiện tại | Đề xuất |
|---|---|---|---|
| Đầu nhân vật | đen đặc + viền kem + mắt to có điểm sáng | Theo v3: đầu da hạt đậu (bean) theo skill; đầu đen to ở bản thiết kế cũ | Thêm biến thể **đầu đen + viền kem** làm "chuẩn kênh" nếu người dùng đồng ý; giữ đầu hạt đậu cho short skill |
| HUD | navy + viền cam + chip LV/DAY | thẻ trắng kem | Thêm bộ **HUD navy viền cam** (card kiểu `panelNavy`) để dùng trong video dài |
| Hiệu ứng năng lượng | vỏ giọt nước, quả cầu Voronoi, sét | poof, vòng mắt | Thêm **vỏ trong suốt** (ellipsoid transparent) + **quả cầu kính Voronoi** |
| Nhịp | 16–18 cắt/phút, 2,1–3,8 s | short ~20–30 cắt/phút? (cần đo) | Đo lại nhịp short; dùng bộ ba "rộng → cận → HUD" |
| Cốt truyện | 6 hồi, 3–4 luật, "nhớ điều này", dilemma | short 55–65 s: hook + twist | Bản video dài 8–11 phút dùng khung 6 hồi (đề xuất: chuỗi What If từ năng lực gốc) |
| Số liệu | rải số thật + trích nghiên cứu | đã làm trong short | giữ; thêm "Bill" liệt kê chi phí |
