---
ngày: 2026-11-28
loại: phân tích kỹ thuật vẽ (2D giả khối 3D)
nguồn: video mẫu One Small IF "I Can Breathe Underwater. The Coast Guard Keeps Saving Me." (Nma7BRz1cp0), file 1080p trong Downloads; soi khung gốc 1920×1080 + cắt phóng 2× (giây 24, 60, 95, 160, 230, 330, 470) + lấy mẫu màu từng điểm ảnh
tags: one-small-if, ky-thuat-ve, 2.5D, anh-sang, vien-kep, mau, boi-canh, pantheonif
tóm tắt 1 dòng: Video là hoạt hình 2D cắt ghép (vector) — cảm giác 3D đến từ: tô 2 tông sáng/tối có cạnh mềm, nét cùng màu sẫm tách các phần chồng nhau, viền kép lệch (đào trên-trái / xanh dưới-phải), bối cảnh vẽ phối cảnh nhiều lớp làm mờ theo chiều sâu, phủ tông màu + sương sáng + glow + hạt nhẹ.
---

# Kỹ thuật vẽ của video mẫu: 2D nhưng trông như 3D

Người dùng chỉnh (28/11): "cách họ dựng vẫn là 2D, nhưng cách họ vẽ, tạo khối, ánh sáng tạo cảm giác giống 3D". Phân tích khung gốc xác nhận điều này. Bản dựng 3D (three.js) trước đó đi sai hướng.

## 1. Chất liệu tổng thể
- **2D vector cắt ghép** (kiểu After Effects/Moho): mỗi bộ phận là một mảng màu có hình rõ, không có texture vẽ tay, không có lưới 3D.
- Cảm giác khối có được nhờ **cách tô màu và ánh sáng**, không nhờ hình học: không có phối cảnh trên thân người, không có bóng đổ chính xác theo vật thể.
- Toàn khung hơi mềm. Có **hạt phim nhẹ** và vệt sáng ngang rất mảnh ở vùng tối (thấy trên sàn gỗ đêm, giây 230).

## 2. Nhân vật: cách tạo khối
| Bộ phận | Cách vẽ | Màu đo được (giây 95, phòng tím) |
|---|---|---|
| Đầu | Hình tròn **không đen tuyệt đối** mà xanh than/tím than, tối hơn ở mép, nhạt hơn ở giữa (gradient tròn rất nhẹ, như quả cầu mờ) | mép trên-trái `#2f2c4a`, mép dưới-phải `#203843`, giữa `#595a65` |
| Áo | **2 tông có cạnh mềm**: mảng sáng quay về nguồn sáng, mảng tối ở phía kia và **dưới chỗ tay đè lên thân** (tay "đổ bóng" lên áo bằng một vệt tối mềm) | hoodie xanh: tối `#508f1a`, giữa `#74ba42`, sáng `#95d34f` |
| Tay áo chồng lên thân | Viền **cùng màu, sẫm hơn** (nét 2–3 px) quanh tay áo, để tách tay khỏi thân mà không dùng nét đen | |
| Quần, chân | Ống thẳng, một mép **sáng hơn** (vệt highlight dọc theo phía có sáng) | quần jean tối `#39436a`, sáng `#99a4c6` |
| Găng | Tím than đậm, kẽ ngón là **nét sáng mảnh**, không phải nét đen | `#3b2c3d` |
| Khoá kéo, dây, chi tiết nhỏ | Nét sáng mảnh đứt quãng | |
| Tóc afro | Mảng nâu viền vỏ sò tròn, **lọn tóc là các cung chữ C** màu sáng hơn và tối hơn vẽ chồng lên | |
| Mũ bảo hiểm, tai nghe | Mảng xám sáng phẳng, vài cung nét đậm làm gờ | |

**Điểm mấu chốt:** không có nét viền đen ở đâu cả. Khối được tách bằng **chênh sáng–tối cùng màu**, không bằng nét mực.

## 3. Viền kép lệch (đặc trưng nhất)
- Sau lưng mỗi nhân vật có **2 bản sao hình bóng**, lệch về 2 phía:
  - **Viền ấm** màu đào/kem `#f7ccb0`, lệch lên–trái, phía có ánh sáng.
  - **Viền lạnh** màu xanh lơ `#92adf3`, lệch xuống–phải.
- Mỗi viền dày khoảng 4–7 px ở 1080p (nhân vật trung cảnh). Viền có **phát sáng nhẹ** (glow), nên ở những chỗ chồng nhau trông như quầng sáng.
- Màu viền đổi theo cảnh: hoàng hôn thì cam–tím, đêm thì kem–xanh, dưới nước thì xanh lơ.
- Viền bao **cả người như một khối**, không viền từng bộ phận.

## 4. Ánh sáng
- Mỗi cảnh có **một nguồn sáng chính** (cửa sổ, đèn bàn, mặt trời, đèn đường). Mảng sáng trên áo và viền ấm luôn nằm ở phía đó.
- **Vũng sáng vẽ lên nền:** đèn đường đêm là các elip sáng mờ trên sàn (giây 230). Nắng dưới nước là các tia xiên mờ (giây 60).
- **Glow:** đèn dây, mặt trăng, màn hình, đèn đường đều có quầng sáng mềm lan ra.
- **Không có bóng đổ gắt.** Dưới chân chỉ có elip tối mờ, và đôi khi có thêm một vệt tối mềm phía ngược nguồn sáng.

## 5. Màu và "không khí"
- **Mỗi cảnh một tông chủ đạo**, phủ lên mọi thứ kể cả nhân vật: phòng đêm thì tím–xanh, cảng hoàng hôn thì tím–hồng, dưới nước thì xanh ngọc, hồ bơi ban ngày thì xanh lá–lam.
- Màu **pastel, độ bão hoà vừa**, ít tương phản. Đen sâu nhất chỉ là xanh than, trắng sáng nhất chỉ là kem.
- **Sương sáng:** vùng gần nguồn sáng sáng và mờ đi (tường gần cửa sổ `#8987ca` sáng hơn tường xa `#514e87`). Phần nền xa cũng nhạt dần.

## 6. Bối cảnh: vẽ 2D có phối cảnh, xếp nhiều lớp
- Phòng và cảng được **vẽ phẳng theo phối cảnh 1 điểm tụ**: sàn ván hội tụ, trần, góc tường. Hình học kiểu low-poly, mảng màu phẳng có gradient dọc.
- **Đồ vật nhiều và cụ thể** (poster có chữ, đèn dây, giá sách nhiều màu, bút trong cốc, cửa sổ có trăng và mặt biển), tất cả vẽ phẳng, chỉ có 1 tông sáng/tối.
- **Mờ theo chiều sâu bằng cách làm mờ cả lớp** (giả lập DOF): nền xa mờ khi máy lấy nét người gần; cận đồ vật thì nền mờ hoàn toàn (giây 330, đồng hồ bấm giờ trước cầu cảng hoàng hôn).
- **Lớp tiền cảnh** mờ ở mép khung: rong biển, cột, khung cửa.
- Dưới nước có các vòng sáng gợn trên nền cát (caustics) vẽ bằng elip mảnh.

## 7. Máy quay và bố cục (nhắc lại từ TONG-HOP.md)
- Máy **gần như tĩnh, ngang tầm mắt**. Đẩy vào chậm. Chuyển cảnh bằng whip-pan nhoè, wipe, rack focus.
- Cảnh toàn: người chiếm 30–65% chiều cao, đặt ở 1/3 khung, nhiều không gian bối cảnh. Cận: đầu chiếm 45–62%.
- Có **góc POV tay** (giây 470: hai găng cầm dây và bút).

## 8. Chuyển động (nhắc lại)
- Kiểu **rig cắt ghép**: bộ phận xoay quanh khớp, **giữ tư thế lâu 20–90 khung**, chỉ chớp mắt, nhép miệng, trôi nhẹ ±2–4 px.
- Biểu cảm đổi bật trong 1–2 khung. Đi khoảng 10–12 khung/bước.

## 9. Vì sao các bản dựng trước không giống
| Bản | Sai ở đâu |
|---|---|
| Kit 2D cũ (toon v21) | Bối cảnh nhìn ngang, phẳng, không phối cảnh; một viền kem đều, không lệch 2 màu; không phủ tông màu, không sương, không glow; đầu đen tuyệt đối; áo tô một màu và nét viền đậm |
| Engine 3D (three.js) | Là 3D thật: bóng đổ gắt, phối cảnh trên thân người, chất liệu CG sạch; thân người khối hộp; viền trắng dày; không có cảm giác "vẽ tay vector" |

## 10. Công thức để vẽ lại cho giống (đề xuất)
Dựng bằng **2D canvas từ đầu**, không dùng kit cũ:
1. **Nhân vật = các mảng vector theo bộ phận**, mỗi mảng có:
   - màu nền, cộng mảng tối cạnh mềm ở phía ngược sáng (vẽ trong vùng cắt của chính bộ phận, làm mờ cạnh 6–12 px);
   - vệt bóng của tay đè lên thân;
   - nét viền cùng màu sẫm hơn cho bộ phận chồng lên bộ phận khác.
2. **Đầu** là gradient tròn xanh than, giữa nhạt, mép tối. Mặt là các hình trắng trượt trên đầu khi quay.
3. **Viền kép:** vẽ hình bóng cả người 2 lần, đào lệch lên-trái và xanh lệch xuống-phải, rồi phủ glow nhẹ, đặt phía sau nhân vật.
4. **Bối cảnh 2D phối cảnh 1 điểm tụ**, chia 3–4 lớp (xa, giữa, người, tiền cảnh). Mỗi lớp có độ mờ riêng theo điểm lấy nét. Đồ vật nhiều, vẽ phẳng.
5. **Ánh sáng vẽ:** vũng sáng elip trên sàn, tia sáng, quầng glow quanh đèn.
6. **Hậu kỳ cả khung:**
   - phủ tông màu chủ đạo (soft-light);
   - sương sáng gần nguồn sáng;
   - bloom nhẹ;
   - giảm bão hoà và tương phản;
   - hạt phim;
   - letterbox 1920×930.
7. **Máy quay 2D:** đẩy vào chậm và parallax giữa các lớp. Không xoay khối 3D.

## 11. Bổ sung 28/11: quét 181 khung (1 khung/3 s), soi dáng đứng và bàn tay trên nhiều nhân vật
Khung đã soi: 27, 87, 123, 126, 171, 186, 267, 276, 351, 360, 375, 390, 498 s. Ảnh ghép lưu ở `crush-mafia/film2d/stills/so-sanh-dang-dung-v28.png`.

**Dáng đứng hai chân**
- **Thiếu niên** (cậu áo sao 123 s, cô tóc xù 351/360 s): đứng **chân dạng chữ A**. Hai ống chân thẳng nhưng xiên ra ngoài, bàn chân cách nhau rộng hơn hông (khoảng 0,45–0,5H giữa hai cổ chân). Giày nhỏ, mũi hơi chĩa ra ngoài. Khi bước đi thì một chân chéo hẳn về trước.
- **Người lớn** (người mặc áo choàng 276 s, đội cứu hộ cam 498 s, người áo vàng 186 s): đứng **chân khép thẳng**, khe hẹp, hai giày sát nhau.
- Ống chân không cong mềm. Đó là các đoạn thẳng có độ thuôn nhẹ, và dáng đứng nằm ở **góc xiên** của chúng.

**Bàn tay**
- Găng to khoảng 0,28–0,32H, rộng hơn tay áo khoảng 1,5 lần. Cỡ tay **giống nhau** ở mọi tư thế.
- Tay buông: mitten liền khối hơi khum, ngón cái ở phía trước.
- Tay cầm vật (cốc 276 s, bộ đàm 498 s): 4 ngón xếp chồng, có nét sáng mảnh giữa các ngón, ngón cái vắt lên trên.
- Tay chống hông (360 s): nắm tay áp vào hông, đốt ngón quay ra ngoài.

## 12. Luật bàn tay (người dùng chốt 28/11)
- **Hình:** mọi bàn tay dùng chung một tư thế nắm tay, vẽ bằng code (Path2D dò từ hình người dùng gửi). Cổ tay khuất trong ống tay áo: tay áo vẽ đè lên bàn tay. Cỡ khoảng 0,24H.
- **Tay chỉ:** cùng nắm tay đó, thêm ngón trỏ duỗi ra.
- **Lật tay** (người dùng sửa 28/11: đảo lại so với bản đầu): mu bàn tay quay về phía máy thì chỉ vẽ hình bóng **một màu đen**, không có nét ngón.
  - Lật khi tay đưa lên ngực, giơ lên hoặc chìa ra trước, khi chỉ, và khi cầm vật.
  - Không lật (thấy ngón, có nét sáng) khi tay buông xuôi không cầm gì, hoặc tay ở sau thân.
