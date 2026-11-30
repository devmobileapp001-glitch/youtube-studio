<!-- ngày: 2026-11-24 | loại: phân tích một video (kỹ thuật vẽ) | nguồn: file người dùng tải về, ~/Downloads/YTSave.to_..._zqQZXZ-eUnE_What-If-Everyone-Could-Hear-Your-Thoughts (11:08, 1080p) | tags: PantheonIF, phong cách, 2.5D, bối cảnh, đạo cụ | tóm tắt: hình 2D vector nhưng trông như 3D nhờ phối cảnh đúng, đổ bóng chuyển sắc theo từng mặt, độ sâu trường ảnh, ánh sáng có nguồn -->

# "What If Everyone Could Hear Your Thoughts?" (zqQZXZ-eUnE): cách vẽ bối cảnh và đạo cụ

Khung trích ra nằm trong `frames/`:
- `sheet.jpg`: 16 khung rải đều cả video.
- `t42`: lớp học, cận cảnh.
- `t335`: góc nhìn thứ nhất vào hộp cơm.
- `t460`: cầu thang ban đêm.
- `t628`: bậc thềm.
- `motion_500`: 4 khung liên tiếp để xem chuyển động máy quay.

## Vì sao 2D mà trông như 3D: 6 kỹ thuật
1. **Phối cảnh thật, không vẽ nhìn ngang.**
   - Lớp học, hành lang tủ khóa, xe buýt và hộp cơm đều dùng phối cảnh 1 điểm tụ hoặc 2 điểm tụ, có đường chân tường và trần hội tụ về điểm tụ.
   - Bàn ghế, tủ khóa và cầu thang đều có mặt trên, mặt trước và mặt bên.
   - Đây là thứ tạo cảm giác 3D mạnh nhất.
2. **Mỗi mặt phẳng có một sắc độ riêng, và tô bằng chuyển sắc chứ không tô phẳng.**
   - Tường sáng dần về phía cửa sổ và tối ở góc phòng, giống bóng đổ môi trường (ambient occlusion).
   - Mặt trên của đồ vật sáng nhất, mặt bên tối hơn khoảng 15–25%.
   - Ví dụ ở hộp cơm: đáy sáng, hai vách bên tối, vách trong cùng tối nhất.
3. **Độ sâu trường ảnh (depth of field).**
   - Nền bị làm mờ nhẹ.
   - Nhân vật ở tiền cảnh bị làm mờ mạnh (ví dụ người áo cam ở `motion_500`, bạn bè hai bên ở `t42`).
   - Chỉ chủ thể là nét. Có ít nhất 3 lớp: tiền cảnh mờ, chủ thể nét, hậu cảnh hơi mờ.
4. **Ánh sáng có nguồn rõ ràng.**
   - Cửa sổ chiếu ánh sáng ấm và tạo vùng sáng lan trên tường (bloom).
   - Ban đêm: trời tím và sao, cửa phòng 101 có quầng đèn vàng, thùng hàng phát sáng xanh.
   - Viền ngoài khung hình tối dần (vignette) ở hầu hết các khung.
5. **Đạo cụ đơn giản nhưng đủ 3 chi tiết khối.**
   - Một màu nền và một màu tối hơn cho mặt khuất.
   - Một vệt highlight trắng cong. Ví dụ: táo, túi nhựa bọc bánh mì (có thêm đường kéo khóa màu xanh), đầu nhân vật.
   - Một bóng đổ hình elip mờ dưới chân đồ vật.
   - Viền mảnh màu nâu đậm hoặc xanh than, khoảng 2 px ở 1080p, không dùng đen dày.
6. **Nhân vật bóng như đồ nhựa.**
   - Đầu là quả cầu đen có highlight, viền sáng và một vành tối bên ngoài.
   - Tay chân là ống trụ có mặt sáng và mặt tối, khớp tay là bi đen bóng.
   - Nền hơi nhạt, nhân vật đậm màu, nên nhân vật luôn nổi lên trên nền.

## Bố cục và máy quay
- **Bối cảnh rộng, dùng lại nhiều lần.**
  - Một lớp học được quay từ nhiều góc: toàn cảnh, cận vai, từ cuối lớp.
  - Hành lang tủ khóa xuất hiện ít nhất 3 lần.
  - Chỉ có khoảng 10 bối cảnh cho video 11 phút: lớp học, hành lang, căng tin hoặc bếp, xe buýt, phòng họp kính, xe bán taco, cầu thang chung cư, sân sau trường, trường quay tin tức, sân khấu.
- **Máy quay** lia hoặc đẩy chậm trên ảnh nền lớn. Nhân vật đi qua khung hình (`motion_500`). Thỉnh thoảng có góc nhìn thứ nhất, với hai tay vàng của nhân vật chính ở mép khung (`t335`), và góc thấp nhìn lên khi cận mặt.
- **Ý tưởng hiện bằng hình:**
  - Suy nghĩ là bong bóng mây trắng viền tím, chữ hiện dần.
  - "Bị nghe thấy" là các vòng tròn tím trong suốt lan ra từ đầu nhân vật.
  - Hiệu ứng chỉ là hình tròn và độ trong suốt, rất rẻ để làm.
- **Dàn diễn viên đông** chỉ là cùng một khuôn người, thay màu áo và thay tóc hoặc mũ (tóc xoăn, mũ len, kính, mũ lưỡi trai).

## Áp dụng cho engine lemo-opuscar của PantheonIF
1. **Bối cảnh:**
   - Viết hàm `room1pt(vp)` vẽ phòng bằng phối cảnh 1 điểm tụ: sàn, trần, 3 vách, mỗi mặt có `linearGradient` riêng, cùng một lớp tối ở góc.
   - Đặt đồ vật theo đường chạy về điểm tụ, không xếp ngang hàng.
2. **Mỗi đạo cụ gồm 4 phần:** fill, mặt tối, vệt highlight, elip bóng đổ. Viền 2 px màu `#2a2233`, không dùng `#000`.
3. **Lớp độ sâu:**
   - Hậu cảnh: `blur(2px)`, giảm bão hòa khoảng 15%.
   - Tiền cảnh: `blur(8–12px)`.
   - Thêm vignette và bloom quanh nguồn sáng: `radialGradient` với `mix-blend-mode: screen`.
4. **Nguồn sáng:** mỗi cảnh chọn một hướng sáng (cửa sổ hoặc đèn), rồi tô sáng tường và đồ vật theo đúng hướng đó.
5. **Máy quay:** vẽ nền rộng khoảng 1.3 lần khung hình rồi lia hoặc đẩy chậm. Tiền cảnh chạy nhanh hơn hậu cảnh để tạo hiệu ứng thị sai (parallax).
6. **Tiết kiệm:** dựng khoảng 8–10 bối cảnh cho một video 10 phút, quay mỗi bối cảnh ở nhiều góc.

Lưu ý: đây là phân tích kỹ thuật để học cách dựng. Không chép nhân vật, bối cảnh hay bố cục cụ thể của kênh này. Nhân vật Bo của PantheonIF giữ thiết kế đã chốt.
