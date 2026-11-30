<!-- ngày: 2026-10-29 | loại: báo cáo chẩn đoán | nguồn: YouTube Studio (realtime, tab Phạm vi tiếp cận), danh sách nội dung kênh | tags: After AI, video 2, glnDekiUTEc, giới hạn 18+, không có lượt hiển thị | tóm tắt: video 2 sau 5 giờ chỉ 2 view, 0 lượt hiển thị thumbnail; nguyên nhân chính là video đang bị TỰ đặt giới hạn 18+ -->
# Chẩn đoán video 2 (glnDekiUTEc) sau 5 giờ

## Số liệu (Studio, khoảng 5 giờ sau khi công khai lúc 01:00 ngày 29/10)
- Lượt xem: **2** (50% trực tiếp, 50% từ trang kênh). Thời gian xem: 0,0 giờ.
- Lượt hiển thị thumbnail: **— (0)**. YouTube chưa hiển thị video ở bất kỳ đâu (trang chủ, đề xuất, tìm kiếm).

## Nguyên nhân chính: video đang bị giới hạn 18+
- Trong Studio: `ageRestriction = VIDEO_AGE_RESTRICTION_SELF`, `audienceRestriction.imposer = SELF`. Tức là **giới hạn do phía kênh đặt**, không phải YouTube phạt. Danh sách nội dung ghi "Công khai · Chỉ dành cho người xem trên 18 tuổi".
- Video bị giới hạn độ tuổi không xuất hiện ở trang chủ, đề xuất hay Shorts. Người chưa đăng nhập không xem được, và quảng cáo bị hạn chế. Vì vậy lượt hiển thị bằng 0.
- Video 1, 3, 4, 5: **không** bị giới hạn (`VIDEO_AGE_RESTRICTION_NONE`).
- Có thể đã bị bật nhầm ở bước tải lên (Claude tải video 2 lên ngày 28/10). Lúc đó Claude chỉ kiểm tra mục "dành cho trẻ em", không kiểm tra mục "giới hạn độ tuổi". Không có bản ghi nào cho thấy ai đã bật.

## Nguyên nhân phụ (kể cả khi đã gỡ giới hạn)
1. **Kênh mới:** chưa có người đăng ký (video 1 có 21 view sau 2 ngày). YouTube thử video dài của kênh mới với một nhóm rất nhỏ trước, rồi mới mở rộng nếu CTR và thời lượng xem tốt. Vài giờ đầu gần như luôn thấp.
2. **"Đối thủ có hàng chục nghìn view trong 24 giờ":** họ có sẵn hàng chục nghìn người đăng ký (22–76 N) nhận thông báo, và lịch sử kênh tốt nên YouTube đẩy ngay. Video "đầu tiên" của họ thường cũng không bùng nổ ngay (cần kiểm tra lại trong hồ sơ đối thủ).
3. **Thumbnail:** video 2 dùng thumbnail tự vẽ, chưa được thử với người xem thật. CTR chỉ đo được khi đã có lượt hiển thị.
4. **Chưa có Shorts dẫn lượt xem sang:** kênh mới thường được YouTube "hiểu" nhanh hơn nhờ Shorts.

## Việc cần làm
1. **Gỡ giới hạn 18+** cho video 2: Chi tiết → Đối tượng người xem → "Không, không giới hạn…" → Lưu. Chờ người dùng đồng ý.
2. Thêm bước kiểm tra `ageRestriction = NONE` vào quy trình tải lên (sau mỗi lần đăng).
3. Đăng Short 2 (pajamas) và các Short khác để kéo lượt xem về kênh.
4. Đo lại sau 48 giờ (31/10): lượt hiển thị, CTR, thời lượng xem.
