# Lỗi đã gặp (u8, v1–v8) và cách tránh

| Triệu chứng | Nguyên nhân | Cách sửa / phòng |
|---|---|---|
| Vạch mực cắt ngang vai, khuỷu, đốt ngón khi chuyển động | viền vỏ lộn ngược từng khối chồng nhau | chỉ dùng `outline.js` (đã ẩn mesh BackSide) |
| Chỗ nối tay–thân có khe/nét | khối cầu vai riêng | tay là 1 ống bắt đầu trong thân (`rootIn`, `rootSwell`), không thêm khối vai |
| Nét lốm đốm ở gấu áo / ranh giới 2 phần cùng người | tie-break độ sâu dao động | ranh giới cùng người: nét nằm ở phần có index lớn hơn trong `PARTS`; mesh mới phải có `userData.part` |
| Vệt đen ở hông xuyên qua áo | khối hông to hơn vạt áo (z-fight) | capsule hông 0,212 × z 0,78, nằm gọn trong áo |
| Ống tay/chân đen sì | đảo thứ tự tam giác | giữ `idx.push(a, a+1, b, b, a+1, b+1)` |
| Cổ tay áo mờ nhoè | pháp tuyến nắp ống hướng tâm | nắp dùng pháp tuyến cầu, tay kết thúc bằng cổ tay áo tròn |
| Nét quá dày lấp kín ngón tay | viền vẽ cả hai phía cạnh | viền chỉ mọc ở phía khối nằm sau (đã có trong shader) |
| Hai bàn tay xuyên nhau khi vỗ tay | tay để ngang, target trùng nhau | `flat` + `palm = (-s,0,0)` + cổ tay dừng ở ±0,046; `check` báo `xuyên nhau` khi d < 0,047 |
| Tay vẫy ra ngoài khung / quay ngang | FK `plane` lớn đưa cẳng tay ra ngang | vẫy bằng IK cạnh đầu (templates/phim-mau.js) |
| Chân trượt khi đi | root tiến không khớp chu kỳ bước | `legPose()` + `dist = u·2·D` như `u8-tay.js` |
| Đùi xuyên vạt áo khi ngồi xổm sâu | chưa có nếp áo | giới hạn `body.position.y ≥ −0,2` |
| `Identifier already declared` / đệ quy vô hạn trong limbs | đặt trùng tên biến khi vá | giữ `pf/pc`, `Cf` như bản gốc |
| Chú thích `//` nuốt mất code | viết comment giữa câu lệnh 1 dòng | dùng `/* */` |
| Người dùng chê "ốm quá" / "đầu to" | đổi tỷ lệ tuỳ hứng | KHÔNG sửa `PROP`; tỷ lệ v8 đã chốt |

## 09/12/2026
- Tên biến `flat` trong GLSL là từ khoá → shader lỗi, khung đen (chỉ còn phụ đề). Đọc `console:` khi ra ảnh đen.
- Render chậm do GPU, không phải do chụp: chạy nhiều trang trên cùng trình duyệt không nhanh hơn. Cách hiệu quả: shader viền thoát sớm ở vùng phẳng + chụp CDP `optimizeForSpeed` (nhanh khoảng 1,7×, PSNR ~50 dB so với bản cũ).
- CDP `captureScreenshot` không có `clip.scale: 2` → ra 960×540 thay vì 1920×1080.
- Mây sprite của `sky()` bị phông `backdrop()` cắt thành mảnh tam giác → `clouds: []` khi dùng phông.

## 09/12/2026: hook Earth's Defender (góp ý người dùng v1→v3)
| Triệu chứng | Nguyên nhân | Cách sửa / phòng |
|---|---|---|
| Thấy toà nhà lặp đối xứng giữa phông | `backdrop` copies 2: chỗ nối gương ở u = 0,5 rơi đúng hướng −z | `rot: π/2` → chỗ nối sang ±x |
| Vạch ranh giới trên trời khi máy ngửa | mép trên trụ phông ≠ màu nền | `fadeTop: 0.15` (tự đặt `scene.background`) |
| Dải trống giữa sân 3D và phông | mặt đất kết thúc trước bán kính phông | đất tròn bán kính 57,5 ở cao độ `eyeY`; cảnh mái nhà thêm mặt phố −6 + 46 toà nhà |
| Học sinh đi ngang (người quay ra máy) | `walkStep` cũ không đặt `root.rotation.y` | `face: true` mặc định |
| Đi như robot | tay lệch 1/4 nhịp so với chân; chân thẳng đơ, nhấc thấp; thân không nghiêng | `engine/walk.js` bản sinh học (luật 9 SKILL.md) |
| Gót lún đất 3 cm | mũi hếch (`ankle` âm) xoay quanh gót | nâng cổ chân `0,2 × |ankle âm|` |
| Mặt nhân vật tóc `long` bị che | `studio.js` xoay mảng tóc sau gáy 180° ra trước mặt | bỏ `rotation.y = π` |
| Sao băng bay ngược | quaternion đặt khối đuôi về +hướng bay | `setFromUnitVectors(up, dir)` (đuôi ở −y cục bộ) |
| Chấm đen rải trên hình | `outline.js` viền cả `Points` (hạt sáng) | bỏ `isPoints` khỏi lượt ID |
| Quầng sao băng thành mảng mờ to | sprite quầng ×20 | quầng tối đa ×12, opacity 0,1 |
| Khiên trùm mặt nhân vật | đặt trước ngực, máy nhìn xiên | đặt cạnh tay (x −0,56), mặt khiên hướng 55% về máy, scale 0,7 |
| Shot 22–24 s bị tường che | kéo máy ×1,44 đẩy máy ra sau lan can | shot góc thấp sát tường: giữ vị trí, mở fov |
| Video mở ra chỉ có nửa đầu | cảnh B bị `duyet` chặn nhưng lệnh vẫn ghép và mở | kiểm `test -f` từng cảnh trước khi ghép; đọc `✗` từng cảnh |
| `SyntaxError: Unexpected end of input` | chú thích `//` chèn giữa dòng nuốt mất `}` | dùng `/* */` (lặp lại lỗi cũ) |
| Bánh xe nằm ngang, không khớp thân xe khi xe chạy (09/12) | `wheel()` dựng trục quay theo x trong khi thân xe dài theo x; bánh không quay | trục theo z cục bộ; gọi `rollWheels(xe, quãngĐường)` mỗi khung |
| Va chạm vào khiên yếu, "chưa bùng nổ" (09/12) | chỉ có gợn khiên + chút bụi/hạt cộng sáng | `impactBurst` + dư chấn + rung máy ≥ 1,0 + tiếng nổ giòn/kim loại |
| Render chậm (~6–7 s cho 1 s phim) | ss 3: GPU vẽ 5760×3240 + shader viền | `SS=2` (nhanh ~1,7×, không thấy khác) |
| Đặt người/tay chân đoán mò → xuyên bàn ghế, tường, xe (sửa đi sửa lại nhiều vòng check) | không có bản đồ toạ độ bối cảnh khi viết vị trí | luật 17: `bando` + `banDo(S)` (`trong`, `choTrong`, `matTren`, `dayRa`); checker dò thêm khuỷu, cẳng tay, ống chân |
| Ghép đoạn sửa lệch 2 khung (1064 ≠ 1062) | concat `inpoint/outpoint` trên video có B-frame | tách bản gốc bằng `-f segment -segment_times (keyframe − nửa khung)` rồi concat |
| ffprobe `csv=p=0` trả "1062," → `Number()` = NaN | dấu phẩy cuối dòng | `parseFloat` |
| Thử hướng B "bỏ chụp màn hình" (09/12) chậm hơn 3–7× | readPixels 8 MB + gửi sang node 230 ms/khung; trang tự toBlob vẫn phải chờ GPU ~90 ms; lớp chữ đổi mỗi khung (đường quét radar cập nhật cả khi thẻ ẩn) | đã gỡ, giữ chụp CDP jpeg. Muốn nhanh hơn phải giảm việc của GPU (SS, shader viền), không phải khâu chụp. Luôn đo 1 luồng trước khi kết luận chỗ nghẽn |

## 09/12 — Ô đen hình chữ nhật giữa ngực nhân vật
- Nguyên nhân: điện thoại (hộp ốp 0x1b1b22) gắn cứng `p.body.add(ph)` ngang ngực, hiện trước khi tay giơ tới, mặt lưng đen quay ra máy quay → ô đen đặc trên áo (s04 "I saw that", s05 Tanner, s07 Kai).
- Sửa: `phone()` + `holdPhone()` trong props.js (ốp màu, ống kính, màn hình sáng hướng về người cầm), đặt theo bàn tay ở bước `S.post` (sau IK — đọc vị trí tay trong frame() bị trễ 1 nhịp, ra lệch khỏi tay). Dò lại bằng `engine/o-den.py`.
