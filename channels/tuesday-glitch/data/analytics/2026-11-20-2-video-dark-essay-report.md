<!-- ngày: 2026-11-20 | loại: báo cáo chẩn đoán | nguồn: YouTube Data API (scripts/dang/yt_stats.py, token tuesday) + Studio Analytics (Safari, chỉ Third Man) | tags: Tuesday Glitch, chẩn đoán, dark essay, third man, close call | tóm tắt: 2 video dark essay gần như không được YouTube phân phối (6 lượt hiển thị); vấn đề là phân phối/khán giả, chưa phải tiêu đề-thumbnail -->
# Chẩn đoán 2 video dài mới nhất (20/11/2026)

Số thô: `2026-11-20-videos-api.csv` (15 video gần nhất).

| Video | Đăng | Thời lượng | View | Lượt hiển thị | CTR | Xem TB | Nguồn |
|---|---|---|---|---|---|---|---|
| What If Someone Invisible Has Been Walking Beside You? (QlDguOxHzrc) | 18/11 | 6:22 | 2 | 6 | 0,0% (từ lượt hiển thị) | 0:20 (5%) | 100% YouTube Tìm kiếm |
| What If Every Close Call You Survived Was Actually a Death? (SZWTksj8keQ) | 15/11 | 5:44 | 1 | chưa đọc được (Safari bị dừng) | – | – | – |

Bối cảnh kênh: 4 sub, 24 video. Shorts cùng giai đoạn: 66–1 238 view/clip (TB ~420). Video dài trước đó: Lie 6 view, Friendship 0 view.

## Chẩn đoán
1. **Không được phân phối, chưa phải lỗi gói.** 6 lượt hiển thị trong 2 ngày nghĩa là YouTube gần như chưa thử video trên trang chủ/đề xuất. CTR 0% trên 6 lượt không có ý nghĩa thống kê. Thử nghiệm A/B thumbnail cũng chưa thể ra kết quả với mức này.
2. **Kênh chưa có khán giả xem video dài.** Mọi video dài của kênh đều 0–6 view; Shorts có view nhưng không chuyển thành sub (4 sub / 6 270 view). Người xem Shorts không được dẫn sang video dài.
3. **Lệch chủ đề.** Shorts gần đây là chuỗi "con số / thời gian còn lại"; 2 video dài là dark essay (Shackleton, quantum immortality). YouTube chưa biết gửi video dài cho ai vì không có tín hiệu khán giả chung.
4. Thời lượng xem TB 0:20 chỉ từ 2 lượt xem, chưa đủ để đánh giá hook.

## Hành động
1. Cắt 2–3 Shorts dọc từ mỗi dark essay (hook 0:00–0:40 Third Man, cảnh "four, not three"; cảnh đồng xu Close Call), gắn **Video liên quan** trỏ về bản dài. Đây là cầu nối chính.
2. Gắn "Video liên quan" của các Shorts đang chạy tốt (dsg11H2E69U 1 158 view, vNIzzONGlQo 1 238 view) sang video dài gần chủ đề nhất.
3. Chọn 1 hướng cho video dài trong 4–6 tuần tới (dark essay hoặc What If hoạt hình) và cho Shorts cùng chủ đề, để YouTube học được khán giả.
4. Giữ A/B thumbnail chạy; xem lại sau 7 ngày (25/11 Third Man, 22/11 Close Call). Chưa đổi tiêu đề.
5. Thêm 2 video vào một danh sách phát "Real Mysteries" + màn hình kết thúc trỏ chéo nhau.

## Giới hạn
- Token `/dang` chỉ có quyền youtube.readonly: đọc được view/like/comment, không đọc được lượt hiển thị, CTR, giữ chân. Muốn đọc ngầm các chỉ số này cần thêm quyền `yt-analytics.readonly` và đăng nhập lại (`yt_upload.py login`).

## Cập nhật 20/11: người dùng không muốn đăng Shorts
Bỏ hành động 1–2. Hướng thay thế (chỉ video dài):
- Nguồn view duy nhất hiện là Tìm kiếm → tối ưu tìm kiếm: tiêu đề/mô tả chứa cụm người ta gõ ("third man factor", "Shackleton fourth man", "quantum immortality explained").
- Danh sách phát "Real Mysteries" + màn hình kết thúc + thẻ trỏ chéo giữa các video dài.
- Một hướng nội dung cố định cho video dài (dark essay), đều 1–2 video/tuần.
- Bình luận ghim đặt câu hỏi để kéo tương tác.
