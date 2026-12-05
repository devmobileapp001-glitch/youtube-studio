---
ngày: 2026-12-02
loại: ghi chú quy tắc & lưu ý chỉnh sửa đã chốt từ người dùng (v1 → v6)
nguồn: góp ý trực tiếp của người dùng trong quá trình duyệt 1 phút đầu crush-succubus
tags: PantheonIF, crush-succubus, quy-tắc-dựng, lưu-ý, bắt-buộc
tóm tắt 1 dòng: Tổng hợp 7 lưu ý bắt buộc rút ra từ 6 bản chỉnh sửa 1 phút đầu để áp dụng xuyên suốt các phần tiếp theo, không lặp lại lỗi cũ.
---

# Lưu ý Bắt buộc khi Dựng phim — Crush Succubus (Đã chốt ở bản 1 phút v6)

Mọi phân đoạn dựng tiếp theo (từ `01:00` đến hết `11:45`) **BẮT BUỘC** tuân thủ 7 quy tắc sau để giữ chất lượng đồng đều với 1 phút đầu v6 và không lặp lại lỗi đã sửa:

1. **Quần chúng đông, rải ngẫu nhiên có chiều sâu 3D (không xếp hàng ngang đều):**
   - Không gian công cộng (trường, hành lang, sân, nhà ăn, phố): bố trí nhiều cụm nhỏ ngẫu nhiên rải đều từ gần (`z ≈ 4.5`) đến xa (`z ≈ 7.4`) để tận dụng phối cảnh lớn–nhỏ tự nhiên.
   - Tuyệt đối không xếp các nhân vật trên cùng một hàng `z` thẳng tắp hoặc cách đều nhau như lưới.

2. **Quần chúng sinh hoạt tự nhiên & đạo cụ cầm tay đủ to rõ nét:**
   - Trước khi có biến cố/Cleo đi qua, quần chúng phải có hoạt động cá tính riêng: trò chuyện mấp máy miệng, đi bộ qua lại, chơi thể thao, làm việc.
   - Phân bổ rõ đạo cụ cầm tay đủ to để đọc được ngay cả ở góc toàn: **điện thoại màn hình sáng (`propSmartphone`)**, **ôm chồng 3 quyển sách giáo khoa (`propBookStack`)**, **cầm vở/sách mở trang đang đọc (`propOpenBook`)**, **ly nước có ống hút (`propDrinkCup`)**.

3. **Dáng tay thả lỏng tự nhiên (cấm 2 tay giơ lửng lơ):**
   - Khi đứng chờ/nghe/không cầm đồ: **hai tay buông thẳng tự nhiên dọc thân** (`ARM.idle` / `ARM.relaxedFar`).
   - Khi cầm đồ hoặc đang nói chuyện: chỉ **1 tay cầm/diễn**, tay còn lại buông thả tự nhiên.

4. **Nhân vật đi xuyên cảnh không dừng giữa chừng & đám đông bám hướng mượt:**
   - Khi Cleo hoặc nhân vật đi ngang qua cảnh, dùng `continuousWalk` đi mượt từ đầu tới cuối nhịp (không đứng khựng giữa khung hình).
   - Khi quần chúng bật mắt trái tim (`EYE_HEART`) hoặc mắt đỏ (`EYE_RED_RAGE`), đầu và đôi mắt phải **xoay bám liên tục** theo tọa độ `(x, z)` thực tế của mục tiêu, và đám đông đuổi/bám theo có bước chân thật.

5. **Ghế ngồi & bàn tuyệt đối không cắt xuyên:**
   - Ghế sau bàn đọc hướng ra trước dùng `facing: 'front'` để tựa lưng nằm gọn sau lưng nhân vật (không đâm ngang vai).
   - Ghế hai bên bàn dùng `facing: 'side'`, hông bám mặt ghế, gối gập gọn dưới mặt bàn, giày đặt phẳng trên sàn.
   - Luôn chừa vùng trống trước/sau bàn cho người đi lại; chạy `3D Spacing Audit` phải đạt **0 issues (CLEAN!)**.

6. **Khung bảng hiệu & chi tiết bối cảnh chuẩn xác:**
   - Mọi biển hiệu (`sign`) căn giữa chuẩn theo cả chiều ngang lẫn dọc (`textBaseline: 'middle'`), nằm gọn trong khung viền, đủ chi tiết phụ (đồng hồ, bảng tin, khay đồ ăn, nhãn kệ sách, đèn neon khách sạn).

7. **Biểu cảm đậm nét & vật lý đạo cụ 3D rõ ràng:**
   - Biểu cảm chính phải cực rõ đọc được ngay (Bo đỏ mặt đậm có nét `///` và giọt mồ hôi, giữ mắt người bình thường; đám mắt đỏ `EYE_RED_RAGE` hung dữ rõ; ác mộng đổ bóng sừng–cánh–đuôi sắc nét trên mặt Bo).
   - Đạo cụ chuyển động/tương tác (bóng rổ, xe sang, mưa sét) dựng khối 3D rõ nét và khóa hiệu ứng vào đúng tọa độ va chạm 3D.

8. **Tư thế chạy ngang hẳn, khói bụi chân & nằm giường ngang chuẩn:**
   - Khi nhân vật chạy nước rút (`running: true`): dùng chuẩn góc ngang mới (`turn: ±1, look: .88`, vai gần giữa trục thân, tay xa khuất sau thân), thân nghiêng về trước kèm **khói bụi cuộn dưới gót chân**.
   - Khi nhân vật nằm ngủ trên giường (`lyingOnBed: true`): dùng chuẩn góc ngang đặt đúng cao độ trên mặt đệm (đầu kê lên gối, chăn phủ ngang thân, tuyệt đối không nằm dưới sàn).

9. **Góc nhìn ngang của Bo (chữ B & dây chuyền trước ngực):**
   - Dây chuyền bạc và chữ `B` của Bo ở góc ngang (`absT > 0.65`) phải dịch gọn ra mặt trước ngực (trước cánh tay gần, khớp hàng khóa kéo trong `presets/cast.js`), tuyệt đối không nằm lệch giữa thân hay vắt ra sau lưng.

10. **Nhịp rượt đuổi & phản ứng quần chúng dọc đường:**
    - Mục tiêu (Bo) luôn chạy vọt đi trước một nhịp rồi đám truy đuổi mới quay đầu lao chạy phía sau.
    - Quần chúng dọc đường đổi biểu cảm ngạc nhiên tự nhiên (`gasp`/`shock`) và xoay đầu/ánh mắt dõi theo đúng tọa độ `(x, z)` thực tế của nhân vật chạy qua.

11. **Hướng quay lưng vào trong, ô tô 2D mượt & không bị tường cắt:**
    - Không ép cứng `cleo` luôn quay mặt ra trước: khi nhân vật đi sâu vào trong (`+z`), tất cả đều quay lưng đi cùng hướng tự nhiên.
    - Xe ô tô vẽ 2D đường cong khí động học mượt mà (kính tối viền crom, đèn pha/hậu, bánh xe đa chấu), không dùng hộp vuông.
    - Tường/cột góc nấp phải đặt lùi hợp lý để nhân vật đi bộ và đứng nấp không bao giờ bị cắt xuyên cơ thể.
