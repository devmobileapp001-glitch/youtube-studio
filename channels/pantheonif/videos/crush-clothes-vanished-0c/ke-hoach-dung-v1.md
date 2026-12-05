---
ngày: 2026-12-04
loại: kế hoạch dựng phim PantheonIF
nguồn: script.md v1 đã duyệt, hop-dong.md, review.md và bộ nhân vật PantheonIF 2D
tags: PantheonIF, crush-clothes-vanished-0c, shot-plan, 2.5D, production
tóm tắt 1 dòng: Kế hoạch dựng phim 11:00 gồm 12 đoạn, 9 nhóm bối cảnh, 3 đoạn render thử và bảng kiểm giao bản.
---

# Kế hoạch dựng · Crush Clothes Vanished at 0°C

Bám [kịch bản v1 đã duyệt](script.md). Phim **11:00**, **1920×1080, 30 fps**, giọng và chữ trên màn hình bằng tiếng Anh Mỹ. Dựng Canvas 2.5D với `nhan-vat-2d/char2d.js`, lớp chiều sâu trong `component-25d/phoi-canh.mjs` và luồng xuất WebCodecs/FFmpeg đã dùng cho `crush-nightclub-match`. Bản giao dự kiến gồm MP4, SRT và timeline nguồn theo bốn hồi. Kế hoạch này xác định cách dựng và các mốc kiểm tra.

## 1. Timeline sản xuất

Con số shot là dự toán dựng. Tổng 274 shot, trung bình 2,41 giây, khoảng 25 shot/phút. Giữ toàn cảnh đủ lâu để đọc địa hình và điểm tựa, rồi đổi sang trung cảnh khi nhân vật hành động và cận cảnh khi đạo cụ đổi trạng thái. Ở lúc cành rơi và đồng hồ chạy bù, dùng các cú cắt 0,5–1,1 giây quanh đúng điểm tác động. Cho nhật ký, mốc thời gian và lời kết đủ khoảng đọc. [Bảng tiến độ CSV](timeline-dung-v1.csv).

| Đoạn | Thời gian | Set | Shot | Hành động cần thấy và cách dựng |
|---|---|---|---:|---|
| 01 | 00:00–00:40 | 04 · Lò sưởi | 17 | 0–2 giây có tia lửa và đồng hồ giật. Cận tay áo hóa bụi tuyết, cắt cao lên hai gương mặt, chăn và rèm đã che kín trước khi máy hạ xuống. Đưa nguy cơ Tanner livestream vào trước 00:25. |
| 02 | 00:40–01:45 | 01 → 02 · Trạm xuất phát, đường mòn | 26 | Tanner chỉ sai lối. Max nhìn mây, định giữ Bo lại. Cận đường rẽ và dấu giày, rồi gió lấp biển cấm. Bo thử điện thoại, `NO SIGNAL`. Cho thấy địa hình qua cầu gỗ và hai hướng rẽ. |
| 03 | 01:45–02:35 | 03 → 04 · Hiên và tiền sảnh cabin | 20 | Mái nhà hiện qua màn tuyết. Bo gõ cửa, đẩy cửa kẹt bằng vai, Cleo đi theo sau. Ba lô đặt xuống bên lò; cận tay đặt khúc củi; kết ở tia lửa chạm mồi. |
| 04 | 02:35–03:35 | 04 · Phòng lò sưởi | 24 | Trả cảnh hook bằng góc bổ sung: túi mở nhưng áo dự phòng cũng tan. Bo kéo rèm qua ngực, Cleo giữ mép chăn bằng hai tay rồi mới quay lại đối diện. Đồng hồ hiện `24:00:00`. Chuyển sang mục tiêu tìm áo ở gác. |
| 05 | 03:35–04:40 | 05 · Gác mái | 25 | Chân leo thang, nắp rương xoay, áo len và áo khoác lần lượt tan tại điểm chạm. Giữ rèm sọc và chăn quilt đứng yên qua cùng phép thử, rồi cận câu `Keep the fire alive—or the clock freezes too.` |
| 06 | 04:40–05:50 | 06 · Bếp củi | 27 | Mở lon, múc súp, vạt chăn mắc chân ghế, Cleo mất thăng bằng và Bo đỡ vai. Giữ điểm chạm cùng khung với ghế. Chuyển nhịp bằng hơi súp, tay rụt khỏi quai nồi và Bo đưa khăn. |
| 07 | 05:50–06:55 | 04 → 07 · Lò tàn, kho củi | 28 | Than yếu → Bo buộc bạt → mở cửa sau → dấu chân tới kho → ôm bó củi → cành rơi chắn lối → trượt ngã. Cắm dấu băng nở trên trục đồng hồ trước lúc Bo ra cửa. Hai cặp mắt xuất hiện giữa các thân thông. |
| 08 | 06:55–07:50 | 07 → 04 · Rừng và cửa sau | 24 | Toàn cảnh thấy vị trí Cleo, Bo, cành rơi và cửa. Đuốc lên hình, hai bóng sói lùi. Cleo quỳ, nắm tay kéo Bo lên; Bo đổi tay ôm củi rồi cả hai đi vòng qua cành. Củi được mang về tới lò. |
| 09 | 07:50–08:45 | 08 → 04 · Ban công bình minh, đồng hồ | 21 | Cảnh ngồi ghế băng tĩnh hơn, hông đặt trên đệm, chân có điểm tựa. Cleo nhìn xuống rồi chỉ, cắt POV sang đèn cứu hộ và màn hình điện thoại của Tanner. Hướng nhìn dẫn trở lại đồng hồ `00:40:00`. |
| 10 | 08:45–09:35 | 04 ↔ 09A · Lò sưởi và bãi trước | 25 | Cắt xen chốt cửa rung, Max giữ cổ tay Tanner, Bo phát hiện trục kẹt, tay áp vành đồng hồ, băng rạn và giọt nước rơi. Hạ nhạc trước tiếng bánh răng chạy bù. Kim và HUD về `00:00:00` trước khi cánh cửa mở. |
| 11 | 09:35–10:15 | 09A · Bãi tuyết trước cabin | 18 | Đồ leo núi trở lại, rồi Tanner mới giơ máy vào. Cận tay hắn giữ điện thoại, Cleo đối chất, Max hạ điện thoại của hắn xuống hoặc thấy màn hình `LIVE` tắt theo hành động đã chọn trong storyboard. Cài cận mảnh băng dính rãnh giày khi Tanner bước qua thềm. |
| 12 | 10:15–11:00 | 09B · Trạm kiểm lâm | 19 | 10:15–10:37 là nhịp ca cao và Cleo tựa vai; 10:37–11:00 trả mảnh băng rơi, `0°C`, áo khoác Tanner tan qua cận tay áo, khăn vịt che kín và thẻ kết `CABIN or FREEZE?`. |

**Điểm nối các hồi** · Hồi 1 `00:00–03:35` (215s), hồi 2 `03:35–07:50` (255s), hồi 3 `07:50–09:35` (105s), hồi 4 `09:35–11:00` (85s). Kịch bản gom phép biến mất ở cuối nhịp vào nhà nhưng danh sách chương dành riêng mốc 02:35. Timeline dựng dùng 02:35 làm ranh giới châm lửa và kích hoạt đồng hồ. Đoạn kết chia hai nhịp diễn trong cùng chương 10:15. Set 09 giữ mã gốc, với hai cấu hình cảnh có bố cục riêng.

## 2. Thiết kế bối cảnh và component

| Set | Hình ảnh nhận diện và thành phần tái dùng |
|---|---|
| 01 · Trạm xuất phát | Bảng bản đồ Pinecrest, cọc chỉ đường, khu ghi danh và ghế kiểm tra ba lô. Kê 8–12 người theo 3 tầng sâu; mỗi nhóm có việc riêng. Dùng kết cấu biển, mái che và ghế từ thư viện công cộng. |
| 02 · Đường mòn | Chớp sáng trắng ngoài sườn; cầu gỗ, lan can phủ tuyết, vệt chân và biển bị lấp. Lấy lớp núi và thung lũng từ `drawMountainPeak`; bổ sung lối đi và cầu có tọa độ thật. |
| 03 · Hiên cabin | Gỗ sẫm, tuyết trên mái, cửa bản lề có chốt, bậc thềm đứng được, vệt gió qua khe. Tái dùng phép chiếu và kết cấu cửa từ `component-25d`. |
| 04 · Lò sưởi | Khung lò đá, bệ đồng hồ và kính mờ, cửa sổ xanh lạnh, ghế băng, sọt củi, thảm và rèm sọc. Dùng `drawLivingRoom` làm mẫu bố trí, lò và đồng hồ làm component riêng. |
| 05 · Gác mái | Khung gỗ chữ A, cửa sổ tròn, cầu thang xuyên sàn, rương bản lề, giá và trang nhật ký ngả vàng. Cắt giữa mặt bằng lối đi và cận tay chạm đồ vật. |
| 06 · Bếp củi | Chủ đạo hổ phách, ô gạch bếp, kệ muôi, nồi, thùng nước, bàn và ghế thấp. Tái dùng tiêu chuẩn nội thất của `drawKitchenRoom`; đặt đúng cao độ bàn và vùng lùi ghế để diễn sự cố. |
| 07 · Kho củi và rừng | Ba tầng thân thông, kho có mái, gió quét ngang nền, lối vòng qua cành gãy. Khóa chung tọa độ cửa sau, kho và vật cản cho cả hai cảnh hành động. |
| 08 · Ban công | Mây dưới thung lũng, lan can gỗ, ghế băng, trời bình minh cam phấn. Hướng POV xuống đường cứu hộ giữ nhất quán với địa hình trước cabin. |
| 09A/09B · Bãi tuyết / trạm kiểm lâm | Bãi trước dùng cùng mặt nhà và thềm như Set 03, đổi ánh sáng sang bình minh. Trạm có quầy ca cao, bàn khăn vịt, bản đồ và vật dụng cứu hộ. Bố trí cứu hộ/đoàn leo núi thành ba tầng sâu, phản ứng với Tanner lệch pha. |

Mỗi set có năm lớp từ cảnh xa đến ánh sáng và tiền cảnh. Ưu tiên bão tuyết trắng xanh, gác mái lam xám, bếp hổ phách, rừng chàm đêm, ban công vàng phớt và trạm kiểm lâm sáng trung tính. Lấy đèn chính của từng set làm hướng cho viền và bóng tiếp xúc. Thay đổi ánh sáng theo hành động, như cửa mở, lò tàn hoặc đuốc tiến lại. Dùng lại bố cục địa hình khi quay từ hướng khác.

## 3. Liên tục hình và diễn xuất

- **Trang phục** · Bo, Cleo, Tanner và Max dùng preset đã duyệt. Bo có rèm sọc, Cleo có chăn quilt hình ô từ trước lúc kích hoạt. Bố trí vải đi vào khung trước khi áo tan. Hai nhân vật luôn có lớp che kín bằng vải đục, kể cả khung trung gian, góc sau và trong preview màn hình Tanner. Lúc Bo ngã chỉ dây bạt ngoài tuột; rèm trong giữ nguyên. Khi chia chăn, Cleo còn lớp che riêng. Dùng đường may vải, cổ tay và ba lô trống để kể phép biến mất.
- **Sàn và tiếp xúc** · Khóa chân trụ theo quãng đường bằng `walkPose` và `walkArms`. Với ghế băng ban công và ca cao, đo hông–mặt ghế–bàn chân bằng `sitPose`, `sitFit`; tách đệm, tay vịn, yếm bàn và tay nhân vật tương ứng với góc máy qua `drawSeated` hoặc lớp tương đương trong set 3D. Xuất cận góc xiên thấy mép đệm, hông và đầu gối rồi mới dựng cả nhịp. Kiểm điểm chạm ở vai cảnh bếp và cổ tay cảnh cứu Bo. Sau cành gãy, giữ cành ở vị trí đã rơi.
- **Đồng hồ** · Khóa bảng trạng thái `24:00:00 → 21:40:00 → 15:10:00 → 09:45:00 → 00:40:00 → 00:00:00`. Lưu thời gian câu chuyện riêng với số đồng hồ hiện trên hình. Khi lò tàn, thêm băng ở trục và tiếng tích tắc hụt; khi tan băng, cho kim chạy bù trước chuỗi ba số cuối. Cảnh sau thềm phải thấy mảnh băng theo giày Tanner để cú trả ở trạm có nguyên nhân. `TEMP` hiển thị nhiệt độ môi trường, có điểm đo ngoại cảnh hoặc nhiệt kế đúng bối cảnh.
- **Hiệu ứng** · Tuyết dùng hạt vector ba độ sâu, tốc độ và hướng gió thay đổi. Hai cấp lửa từ cùng bộ hiệu ứng, lò đi từ bùng đến than đỏ, đuốc có lõi sáng và phản sáng lên tuyết. Tuyết tan, băng vỡ, hơi thở và ánh sáng đồng hồ chạy theo frame. Hạ mật độ tuyết tiền cảnh ở điểm nhìn cành rơi và khi tay nắm tay.

## 4. Pilot trước khi nhân rộng

1. **00:00–00:15 · Hook.** Dựng chuỗi cận lửa chạm củi → cận đồng hồ chấn động → tay áo tan → cận hai gương mặt → trung cảnh hai người đã quấn kín. Mốc bắt buộc soi từng khung là lúc bắt đầu tan, lúc hiệu ứng dày nhất và khung đầu tiên sau hiệu ứng.
2. **06:39–07:12 · Trượt ngã và Cleo xuất hiện.** Dựng thử lối đi trong tuyết, dấu chân, cành chắn, tư thế ngã, đuốc và điểm gặp. Kiểm tầm nhìn xác lập rõ ba vị trí và lớp vải vẫn liền khi Bo chạm sàn.
3. **07:55–08:10 · Ghế băng.** Render góc toàn và góc xiên khi ngồi sát nhau. Kiểm vải phủ hai người, điểm tì hông, vị trí gối và chân so với ghế. Chỉ triển khai nhịp ngồi khác sau khi mẫu này đạt.

Thứ tự dựng sau pilot là khóa hình cabin và trạng thái đồng hồ; làm hồi 1; mở rộng gác mái và bếp; hoàn thiện kho củi, ban công và cứu hộ; ghép cao trào cùng đoạn ca cao. Render và kiểm tra theo từng đoạn 12 hàng trên, rồi ghép theo bốn hồi. Với lỗi ảnh cục bộ, render đoạn lỗi và ráp lại tại biên frame của bản đã khóa tiếng.

## 5. Thoại, mix và kiểm bản giao

- Dùng Edge TTS của dự án ở 48 kHz, Andrew cho VO, Brian cho Bo, Emma cho Cleo, Roger cho Max, Christopher cho Tanner. Tách câu đồng thanh thành hai track. VO ngoài hình, lời thoại giữ tiếng Anh Mỹ. Chốt timing từ bản tiếng thực tế rồi xuất SRT cùng timeline hình.
- Dùng gió ngoài trời và tiếng gỗ, then cửa, lửa trong nhà để nhận ra vị trí ngay cả khi nhắm mắt. Phân biệt tiếng `BONG` đầu phim, nhịp thiếu khi đông băng và tiếng chạy bù ở cao trào. Hạ nhạc quanh tiếng vật chạm, giữ nền hiện trường qua các cú cắt. Đích master khoảng −14 LUFS và đỉnh thực ≤ −1 dBTP.
- **Hai câu cần điều chỉnh ở bản đọc trước khi thu.** Thay mốc hạ thân nhiệt “under thirty minutes” bằng câu tổng quát *“Real talk: you can get hypothermia even in cool weather, especially if you’re wet.”* Mốc 30 phút trong lời Bo ở ban công thuộc cốt truyện và vẫn dùng theo đồng hồ băng. [CDC](https://www.cdc.gov/winter-weather/prevention/)
- Ở trạm kiểm lâm, đổi so sánh “six months of small talk” thành nhận xét về nhân vật *“After the night you just had, you trust her a little more. Even if you spent it dressed like a living room.”* Nghiên cứu cho thấy hiệu ứng gắn kết trong điều kiện thí nghiệm cụ thể. [Bastian và cộng sự](https://doi.org/10.1177/0956797614545886)
- Kiểm từng đoạn ở 7 mục gồm chiều sâu bối cảnh, quần chúng, chuyển động, hướng nhìn và che lớp, thiết kế nhân vật, FX động và diễn xuất giữa các câu VO. Xuất ảnh ở điểm đặt chân, điểm tiếp xúc, khung giao hình lớn nhất, đầu/cuối chuyển cảnh. Xem lại không tiếng để kiểm nguyên nhân–hệ quả, rồi xem có tiếng để kiểm SFX và phụ đề. Bản cuối dự kiến 19.800 khung hình, hai luồng hình–tiếng cùng 660 giây và chương bám đúng timeline.
