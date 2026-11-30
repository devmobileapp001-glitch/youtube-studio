<!-- ngày: 2026-10-29 | loại: quy chuẩn dựng phim | nguồn: yêu cầu người dùng 29/10/2026 + bible.md + rig thử nghiệm v2 | tags: Tuesday Glitch, dựng phim, bối cảnh, góc máy, animation, HyperFrames | tóm tắt: quy chuẩn bắt buộc khi dựng video Tuesday Glitch: bối cảnh chi tiết có chiều sâu, mọi thứ chuyển động, góc máy điện ảnh gây cấn, animation mượt như thật -->
# Quy chuẩn dựng phim: Tuesday Glitch

**Bắt buộc đọc trước khi dựng bất kỳ cảnh nào của kênh.** Người dùng yêu cầu (29/10/2026):
- Bối cảnh chi tiết, chính xác và có chiều sâu riêng.
- Thứ gì cần chuyển động thì phải chuyển động, không được "đơ".
- Góc quay điện ảnh, gây cấn, hấp dẫn người xem.
- Animation mượt mà, giống như thật; đồ vật và bối cảnh cũng phải sống.

Mỗi tính từ ở trên được đổi thành con số bên dưới. Cảnh nào không đạt thì làm lại, không được render.

Nhân vật chuẩn: `thuong-hieu/nhan-vat/README.md`. Rig code chuẩn (khớp gối, khuỷu, góc nghiêng, chu kỳ bước): `videos/tue-rig-test/compositions/rig.html`.

---

## 1. Bối cảnh: chi tiết, chính xác, có chiều sâu
| Quy tắc | Con số |
|---|---|
| Số lớp chiều sâu mỗi cảnh | **≥ 4 lớp**: xa (trời, núi, toà nhà xa), trung cảnh, lớp nhân vật, tiền cảnh |
| Tốc độ parallax khi máy di chuyển | Xa 0,1–0,2× · trung 0,4–0,6× · nhân vật 1× · tiền cảnh 1,3–1,6× |
| Tiền cảnh | Có ở ≥ 70% số shot (lá cây, cột đèn, mép bàn, khung cửa), chiếm 8–20% khung, hơi mờ hoặc tối hơn |
| Phối cảnh không khí | Lớp xa nhạt hơn và ngả về màu trời 30–50%; lớp gần đậm và rõ nhất |
| Đạo cụ cụ thể | **≥ 8 đồ vật đúng câu chuyện** trong mỗi bối cảnh chính (ví dụ văn phòng: màn hình có nội dung, bàn phím, cốc, giấy note, cây, đèn bàn, đồng hồ treo tường, thùng rác, áo khoác trên ghế…) |
| Chính xác, nhất quán | Giờ trên đồng hồ khớp ánh sáng (sáng/chiều/tối); đồ vật giữ nguyên vị trí giữa các shot cùng cảnh; chữ trên màn hình/biển hiệu viết đúng chính tả tiếng Anh |
| Ánh sáng | 1 nguồn sáng chính có hướng rõ; mọi nhân vật và đồ vật có **bóng đổ** cùng hướng; chỗ tiếp xúc (chân chạm đất, cốc trên bàn) có bóng tối tiếp xúc |
| Màu | Theo bible: pastel mint/kem/cát, nhấn tím (TUE), vàng (hoodie, cốc); glitch chỉ dùng xanh lơ `#00E5FF` + hồng `#FF2E88`. Cảnh đêm được phép tối nhưng vẫn có 1 nguồn sáng ấm |
| Chi tiết bề mặt | Nhà có cửa sổ, khung cửa, mái, ban công; đường có vỉa hè, vạch kẻ; tường có cửa ra vào, công tắc, khung tranh. Không có khối chữ nhật trơn |

## 2. Không có gì "đơ"
| Quy tắc | Con số |
|---|---|
| Khung hình đứng im | **Không shot nào đứng im quá 0,5 giây.** Luôn có ≥ 2 chuyển động phụ đang chạy |
| Chuyển động phụ của bối cảnh | Mây trôi (20–40 px/giây), lá cây lay (±2–4°, chu kỳ 2–3 giây), khói cà phê, bụi trong nắng, rèm/cờ bay, đèn nhấp nháy, người qua đường, chim, xe chạy xa, màn hình cuộn chữ |
| Nhân vật đứng yên | Thở (phình thân 1–1,5%, chu kỳ 3–4 giây); chớp mắt mỗi 2–5 giây (khoảng cách cố định theo seed, không đều nhau); mắt đảo nhẹ; trọng tâm đổi chân mỗi 4–6 giây |
| Người qua đường (the Normals) | Cũng đi bằng chu kỳ bước có khớp, không trượt; mỗi người lệch pha và tốc độ khác nhau 10–30% |
| Đồ vật có vật lý | Rơi: tăng tốc, chạm đất bóp 10–20% rồi nảy 1–2 lần. Giấy bay: lắc lư, xoay. Cửa và ngăn kéo: lố 5–10% rồi về. Chất lỏng sóng sánh khi cốc di chuyển |
| Glitch (thứ bất thường) | Luôn có sống: rung tách màu RGB 4–16 px theo nhịp, chữ/số nhảy giá trị, viền nhiễu 2–3 khung hình mỗi 1–2 giây |

## 3. Góc máy điện ảnh, gây cấn
| Quy tắc | Con số |
|---|---|
| Độ dài shot | Trung bình **2,5–4 giây**; đoạn căng thẳng rút xuống 1–1,5 giây; khoảnh khắc cảm xúc được giữ 4–6 giây |
| Đa dạng cỡ cảnh | Mỗi cảnh có đủ: toàn cảnh mở đầu (establishing) → trung cảnh → cận mặt → **cực cận** (mắt, tay, vật quan trọng). Không 2 shot liền nhau cùng cỡ và cùng góc |
| Máy luôn chuyển động | Mỗi shot có ít nhất 1: push-in chậm (phóng 3–8% trong shot), pan/truck theo nhân vật, cẩu lên/xuống, orbit nhẹ. Không có máy đứng chết |
| Góc máy theo cảm xúc | Góc thấp (máy dưới tầm mắt 20–40%) khi nhân vật mạnh hoặc thắng; góc cao khi nhỏ bé hoặc thua; nghiêng khung (dutch) 6–12° khi hoảng loạn hoặc glitch |
| Bố cục | Quy tắc 1/3; chừa khoảng trống phía nhân vật nhìn hoặc đi tới; giữ trục 180° trong cùng cảnh |
| Độ sâu trường ảnh | Cận cảnh: làm mờ hậu cảnh và tiền cảnh (blur 4–10 px) để tách nhân vật |
| Khoảnh khắc glitch / reveal | Im 1 nhịp (0,4–0,8 giây) trước reveal → **dolly zoom** hoặc push-in nhanh (8–15% trong 0,3–0,5 giây) → slow motion 0,3–0,5× trong 1–2 giây → tiếng hit |
| Chuyển cảnh | Cắt thẳng là chính; whip pan (lia nhanh có nhoè) khi đổi địa điểm; match cut (cùng hình dạng hoặc chuyển động) khi nhảy thời gian; không dùng hiệu ứng mờ dần kiểu trình chiếu |
| Nhịp gây cấn | Trước twist: cắt nhanh dần (4s → 2s → 1s), nhạc dồn; ngay twist: im lặng hoặc 1 tiếng hit, giữ hình lâu |
| Mở đầu | 3 giây đầu phải có chuyển động lớn và câu hỏi rõ ("It was a normal Tuesday…" + glitch đầu tiên ngay trên hình) |

## 4. Animation mượt mà như thật
| Quy tắc | Con số / cách làm |
|---|---|
| Khung hình | 30 fps; cảnh hành động nhanh có thể dùng 60 fps |
| Chu kỳ bước | Dùng rig v2: **≥ 16 key mỗi chu kỳ**, đủ 4 nhịp (chạm, hạ, lướt, nâng); đầu gối co khi vung chân, khuỷu co khi vung tay ra trước |
| Chân không trượt | Tốc độ di chuyển khớp với sải bước (sai lệch ≤ 10%); bàn chân đang chạm đất phải đứng yên so với mặt đất |
| 12 nguyên tắc hoạt hình | Bắt buộc có: chuẩn bị (anticipation) trước mọi động tác lớn; co giãn (squash và stretch) 5–15%; theo đà (follow-through) ở tay, mũ, khói; quỹ đạo cong (arc), không đi đường thẳng; nhanh dần, chậm dần (slow in/out) |
| Lệch nhịp các bộ phận | Đầu dẫn trước, thân theo sau, tay chân trễ **2–4 khung hình**; không bao giờ 2 tay, 2 mắt hoặc cả đám đông cử động cùng lúc, cùng biên độ |
| Easing | Cấm `linear` cho chuyển động diễn xuất (trừ chu kỳ đã lấy mẫu dày); dùng `power2/3`, `back.out` cho overshoot, `sine.inOut` cho chuyển động lặp |
| Đổi biểu cảm | Phải qua 1 "take": chuẩn bị → nén → mặt mới → ổn định (tổng 0,3–0,6 giây). Không đổi mặt tức thì |
| Tiếp xúc | Tay cầm đồ thì đồ đi theo tay; mắt nhìn đúng vật đang nhìn; ngồi thì ghế lún 2–4% |
| Quay người | Đi qua góc ¾ (thêm góc ¾ vào rig khi dựng video thật), không nhảy thẳng từ trước sang nghiêng |

## 5. Đồ vật và bối cảnh cũng là "diễn viên"
- Mỗi đồ vật quan trọng với câu chuyện (cốc, điện thoại, đồng hồ, màn hình, số tiền glitch…) có **rig riêng**: trạng thái (bật/tắt, đầy/vơi), chuyển động riêng và âm thanh riêng.
- Màn hình và điện thoại hiển thị nội dung thật, đọc được (tin nhắn, số dư, thông báo), có cuộn chữ và con trỏ nhấp nháy.
- Đồng hồ chạy đúng thời gian trong truyện.
- Môi trường phản ứng với hành động: TUE chạy qua thì lá bay, cửa đóng thì khung tranh rung, glitch xảy ra thì đèn chập chờn.

## 6. Âm thanh đi cùng hình
- Mọi hành động nhìn thấy được (bước chân, đặt cốc, mở cửa, glitch, số tiền nhảy) đều có tiếng.
- Có tiếng nền môi trường (phố, văn phòng, gió).
- Nhạc đổi theo nhịp truyện: nhẹ khi mở đầu, dồn khi gây cấn, im lặng ở twist, ấm áp khi kết.
- Nhạc từ Thư viện âm thanh YouTube; tiếng động từ Pixabay. Ghi nguồn trong `index.html`.

## 7. Kiểm tra trước khi render (từ chối nếu có 1 lỗi)
- [ ] `npx hyperframes check` không lỗi.
- [ ] Contact sheet mỗi cảnh: đủ 4 lớp chiều sâu, có tiền cảnh, có bóng đổ.
- [ ] Không shot nào đứng im quá 0,5 giây (xem `--range` từng cảnh).
- [ ] Không chân trượt, không bộ phận cử động đồng loạt.
- [ ] Mỗi cảnh có ≥ 3 cỡ cảnh khác nhau, máy chuyển động trong mọi shot.
- [ ] Khoảnh khắc glitch có: im 1 nhịp → push-in hoặc dolly zoom → slow motion → tiếng hit.
- [ ] Chữ trên màn hình đúng chính tả, đọc được (≥ 28 px ở 1080p).
- [ ] Sau khi tải lên YouTube: không giới hạn độ tuổi, "Not made for kids".
