<!-- ngày: 2026-10-30 | loại: báo cáo chẩn đoán | nguồn: YouTube Studio (tổng quan 28 ngày đến 28/10, thời gian thực 48 giờ, danh sách nội dung) qua data/analytics/2026-10-30-kenh-after-ai.csv; videos/log.md; báo cáo 27/10 và 29/10 | tags: After AI, kênh, chẩn đoán, CTR, Shorts, 18+, kênh mới | tóm tắt: không phải "không có view": 377 view/48 giờ nhưng 86% là 1 Short; video dài mới 40 view, chỉ 6 view đến từ lượt hiển thị; nguyên nhân chính là kênh quá mới + CTR 2,3%; chưa đủ dữ liệu để kết luận, mốc đánh giá thật là 12/11 -->
# Báo cáo 2026-10-30 | phạm vi: kênh After AI (@AfterAIFilms)

Số thô: `data/analytics/2026-10-30-kenh-after-ai.csv` (không sửa). Thời điểm đọc: 30/10/2026 khoảng 08:12 giờ VN.

## Kết luận 1 câu
Kênh không bị chặn và có view (377 view/48 giờ), nhưng gần hết là từ 1 Short (S2: 324 view). Video dài thì đúng là gần như chưa có người xem tự nhiên: 6 view đến từ 267 lượt hiển thị. Lý do chính là kênh còn quá mới (video dài cũ nhất mới 3 ngày, 0 sub) và tỷ lệ bấm thấp (2,3%). Chưa đủ dữ liệu để kết luận gì về format, nên chưa cần lo trước 12/11.

## 1. Có thật là "không có view" không?

| Nhóm | Số liệu | Nguồn (dòng CSV) | Đọc thế nào |
|---|---|---|---|
| Cả kênh, 48 giờ | **377 view** | `realtime_views_48h` | Có view. Không phải con số 0 |
| Short S2 (LA-_4fFhoQA) | **324 view sau 2 giờ 11 phút** | `LA-_4fFhoQA realtime_views` | Chiếm 324/377 = **86%** lượt xem 48 giờ. Feed Shorts đang đẩy kênh |
| Short C1 (bXgQ9eBWHMc) | 20 view sau khoảng 8 giờ 40 phút | `bXgQ9eBWHMc realtime_views_48h` | Thấp hơn S2 nhiều, nhưng còn quá sớm |
| Video dài 1, 2, 3 | 34 + 5 + 1 = **40 view tổng** | `views_total` | Ít thật |
| View video dài đến từ lượt hiển thị (28 ngày) | **6 view / 267 lượt hiển thị** | `views_from_impressions`, `impressions` | Chỉ 6 người tự bấm vào thumbnail trên YouTube. Phần còn lại đến từ link ngoài, truy cập trực tiếp, trang kênh (cộng lại 43%), có thể có lượt xem của chính bạn và người quen |

**Video dài và Shorts khác nhau ở đâu:** Shorts được đưa vào feed vuốt, YouTube không cần người xem bấm thumbnail, nên kênh 0 sub vẫn có vài trăm view trong 2 giờ. Video dài phải qua cửa CTR: YouTube hiện thumbnail cho một nhóm nhỏ, chỉ khi có đủ người bấm và xem lâu thì mới mở rộng. Video 1 đang kẹt ở cửa đó: 267 lượt hiển thị, CTR 2,3%.

Lưu ý: view Shorts thường không tự chuyển thành view video dài hay sub (hiện tại 0 sub). CSV chưa có tỷ lệ "đã xem / vuốt qua", thời lượng xem của Shorts và sub từ Shorts, nên **chưa đủ dữ liệu** để nói S2 có kéo người sang video dài hay không.

Một điểm lệch trong số thô: dòng `realtime_views_48h` ghi kỳ "48h to 2026-10-30 ~00:30", nhưng 377 gần bằng 324 + 26 + 20 + 5 + 1 = 376, tức là đã gồm S2 (công khai 06:00). Nhiều khả năng con số được đọc lúc khoảng 08:00, ghi chú kỳ bị sai. Không ảnh hưởng kết luận.

## Số liệu chính so với mục tiêu

| Chỉ số | Thực tế | Mục tiêu (playbook) | | Cỡ mẫu |
|---|---|---|---|---|
| Lượt hiển thị video dài (28 ngày, đến 28/10) | 267, 100% từ đề xuất của YouTube | > 0 | ✅ đang được phân phối | Dưới 1.000, chưa đủ để kết luận |
| CTR kênh (28 ngày) | **2,3%** (6/267) | ≥ 5% tốt, < 4% yếu | ❌ | Chưa đủ 1.000 lượt hiển thị, chỉ là tín hiệu. Khớp với các lần đo trước: 2,7% → 3,7% (27/10), 2,0% (28/10) |
| AVD video 1 (2:47) | 58 giây = **34,9%** | > 40% | ⚠️ | Khoảng 30 view. Giảm dần khi mẫu lớn lên: 79% (5 view, 27/10) → 38% (28/10) → 34,9% |
| AVD video 2 (3:00) | 12 giây = 6,7% | > 40% | (chưa đủ) | 2 view, không kết luận được |
| AVD video 3 (3:30) | 67 giây = 32,0% | > 40% | (chưa đủ) | 1 view, không kết luận được |
| Giữ chân 30 giây đầu | không có trong CSV | > 70% | (thiếu) | Cần lấy biểu đồ giữ chân |
| Người đăng ký | 0 | tăng | ❌ | |
| Thời gian xem (28 ngày) | 0,3 giờ | | | |
| Giới hạn 18+ video 2 | đã gỡ 29/10 | NONE | ✅ (cần kiểm tra lại cả 3 video + 8 Short) | |
| Short S2 | 324 view / 2 giờ 11 phút | | ✅ | Thiếu tỷ lệ xem tiếp, sub |
| Tuổi video | Video 1: 3 ngày 7 giờ; video 2: khoảng 31 giờ (bị 18+ phần đầu); video 3: 7 giờ | đánh giá sau 7 ngày | (quá sớm) | |

## Chẩn đoán

Đi theo cây chẩn đoán:

1. **Quá sớm?** Có. Không video dài nào đủ 7 ngày; kênh mới có 3 video dài công khai (dưới mức 5–10 video của playbook); 0 sub. Đây là phần lớn câu trả lời.
2. **Lượt hiển thị = 0?** Không, với video 1 (267). Video 2 từng ở mức 0 lượt hiển thị khi bị 18+ (báo cáo 29/10). Cần đo lại video 2, 3 khi Studio có số theo từng video.
3. **CTR < 4%?** Có: 2,3%. Lỗi đóng gói là tín hiệu rõ nhất hiện có, dù mẫu nhỏ.
4. **Giữ chân 30 giây < 70%?** Chưa có số.
5. **AVD < 40%?** Video 1: 34,9%, hơi dưới. Cần biểu đồ giữ chân để tìm điểm tụt. Video 1 làm trước hệ thống, không có `script.md`, nên khi có biểu đồ thì đối chiếu với bản dựng.
6. **Số liệu tốt mà ít view?** Không áp dụng, vì số liệu chưa tốt.
7. **Sai quốc gia?** Chưa có số Top geographies. Kênh đặt quốc gia Việt Nam (báo cáo 27/10), ảnh hưởng nhỏ.

### Nguyên nhân, xếp theo mức ảnh hưởng

| # | Nguyên nhân | Mức | Bằng chứng (số liệu) | Đã đủ dữ liệu? |
|---|---|---|---|---|
| 1 | **Kênh quá mới, quá sớm** | Cao nhất | 0 sub; video dài cũ nhất 3 ngày; 267 lượt hiển thị trong 28 ngày; video 3 mới 7 giờ, 1 view. Kênh 0 sub không có người nhận thông báo, YouTube chỉ thử với nhóm nhỏ | Đủ để kết luận "đây là giai đoạn bình thường" |
| 2 | **Đóng gói yếu (CTR)** | Cao | CTR 2,3% < 4%; chỉ 6 view từ 267 lượt hiển thị; 3 lần đo liên tiếp đều dưới 4% (2,7%, 3,7%, 2,0%, 2,3%). CTR thấp làm YouTube không mở rộng phân phối | Chưa đủ 1.000 lượt hiển thị, nhưng 4 lần đo cùng hướng. Đủ để hành động, chưa đủ để kết luận chắc |
| 3 | **Lỗi 18+ video 2** | Trung bình, đã sửa | Báo cáo 29/10: 0 lượt hiển thị trong 5 giờ đầu do `VIDEO_AGE_RESTRICTION_SELF`. Mất khoảng nửa đến 1 ngày đầu, là lúc YouTube thử video mới | Đủ. Không còn là nguyên nhân từ 29/10, nếu đã kiểm tra lại |
| 4 | **Giữ chân** | Trung bình | AVD video 1 34,9% < 40%; video 2, 3 có 1–2 view | Chưa đủ (khoảng 30 view; thiếu giữ chân 30 giây và biểu đồ) |
| 5 | **Video ngắn hơn khuyến nghị** | Thấp đến trung bình | Video dài 2:47–3:30, playbook khuyến nghị 5–8 phút cho 10 video đầu. Mỗi lượt bấm cho ít thời gian xem (58 giây) | Suy luận từ playbook, chưa có số so sánh |
| 6 | **Tần suất** | Thấp, không phải lý do ít view | Không thiếu bài: 3 video dài trong 4 ngày + 1 Short/ngày. Nếu có thì là ngược lại: 27/10, 29/10, 30/10, 02/11 = 4 video dài trong 7 ngày liên tiếp, vượt quy tắc tối đa 3/tuần nếu tính 7 ngày cuốn chiếu (tính theo tuần lịch thứ Hai–Chủ nhật thì vẫn 3). Video 2 và 3 trùng tiền đề (bài học 28/10), có thể chia nhau cùng nhóm người xem | Đủ để nói tần suất không gây ít view |
| 7 | Tín hiệu kênh: đổi tên/handle 28/10, quốc gia VN, chưa có avatar, banner | Thấp | kenh.md; báo cáo 27/10 | Không đo được trực tiếp |

Thứ **không** phải nguyên nhân: kênh bị bóp hay bị phạt (S2 được 324 view trong 2 giờ, video 1 vẫn có lượt hiển thị từ đề xuất); tag (bài học 29/10).

## 3. Bao giờ thì nên lo thật?

| Mốc (giờ VN) | Xem gì | Lo khi |
|---|---|---|
| **Ngay bây giờ và sau mỗi lần đăng** | `ageRestriction`, chế độ hiển thị, "không dành cho trẻ em" của mọi video và Short đã hẹn | Có video nào khác NONE: sửa ngay. Đây là thứ duy nhất đáng lo ngay lập tức |
| **31/10 01:00** (video 2 đủ 48 giờ) | Lượt hiển thị, CTR video 2 | Lượt hiển thị vẫn bằng 0: kiểm tra lại giới hạn, bản quyền, quảng cáo |
| **01/11 01:00** (video 3 đủ 48 giờ), **01/11 06:00** (S2 đủ 48 giờ) | Lượt hiển thị, CTR video 3; tỷ lệ xem tiếp, sub của S2 | Video 3 = 0 lượt hiển thị: lỗi kỹ thuật. S2 có tỷ lệ "đã xem" thấp (dưới khoảng 50–60%, ước tính, không có trong playbook) thì hook Short chưa tốt |
| **03/11 01:00** (video 1 đủ 7 ngày) | Kết quả A/B thumbnail, số 7 ngày video 1 | A/B chưa có người thắng vì quá ít lượt hiển thị là bình thường, đừng dừng test |
| **06/11 01:00** (video 3 đủ 7 ngày) | CTR, AVD 3 video đầu | CTR cả 3 video vẫn < 4%: làm lại đóng gói (sửa, chưa phải bỏ) |
| **12/11 01:00** (video 5 đủ 7 ngày, có 5 video dài) | Đánh giá cấp kênh: CTR, AVD %, view 7 ngày, sub theo từng video | **Lo thật** khi tổng lượt hiển thị video dài đã > 1.000 mà CTR vẫn < 4% **và** AVD < 40% ở đa số video. Đó là lúc đổi format/chủ đề, không chỉ đổi thumbnail |
| Sau 10 video dài (khoảng cuối tháng 11 nếu 2 video/tuần) | Đánh giá format theo playbook (5–10 video) | Không video nào vượt CTR 5% và giữ chân 40% thì bỏ format đó |

Trước 12/11, mọi con số về video dài đều dưới 1.000 lượt hiển thị. Lo trước mốc này là lo trên dữ liệu chưa đủ.

## 3 hành động ưu tiên (ai làm, khi nào)

1. **Thumbnail cho video 4 và 5 trước 01/11** (Claude gọi `dong-goi`, người dùng duyệt). Lý do: CTR 2,3% là điểm yếu rõ nhất có số, và video 4 (02/11 01:00) với video 5 (05/11) hiện chưa có thumbnail riêng (log.md). Một video ra mắt với khung hình tự động thì CTR gần như chắc chắn thấp. Áp dụng 8 quy tắc thumbnail của đối thủ. Không đổi thumbnail video 1–3 khi A/B còn chạy.
2. **Gắn "Related video" cho Short hôm nay** (người dùng làm tay trong Studio, 5 phút). S2 đang có 324 view mà chưa có đường dẫn sang video dài nào: gắn S2 → video 3 (ItyQF9Pqzbo), đổi sang video 4 sau 02/11; C1 → video 2 (glnDekiUTEc, video gốc của C1). Làm tương tự cho mỗi Short khi công khai. Đây là cách duy nhất biến view Shorts thành view video dài.
3. **Lấy đủ số theo từng video vào 01/11** (người dùng hoặc Claude đọc Studio, chỉ đọc), rồi chạy lại `/chan-doan`. Cần:
   - Analytics → Nội dung → từng video → **Reach**: lượt hiển thị, CTR (video 1, 2, 3 riêng).
   - **Engagement**: biểu đồ giữ chân, giữ chân 30 giây đầu, AVD.
   - **Audience**: Top geographies (kiểm tra có đúng Mỹ/Anh/Canada/Úc), giờ khán giả online.
   - **Traffic sources** theo từng video.
   - Với Shorts S2, C1: "Đã xem so với vuốt qua", AVD, sub có được, lượt nhấp Related video.
   - Kiểm tra `ageRestriction = VIDEO_AGE_RESTRICTION_NONE` cho video 1, 3, 4, 5 và 8 Short.

Cân nhắc thêm (người dùng quyết): giãn lịch video dài để không vượt 3 video/7 ngày; dồn công sức vào video dài 5–8 phút có góc nhìn riêng của bạn, thay vì thêm nhiều video 3 phút.

## Quyết định format
**Chưa đủ dữ liệu.** Mới 3 video dài công khai, không video nào đủ 7 ngày, tổng 267 lượt hiển thị. Quy tắc nhân đôi/sửa/bỏ cần từ 5 video trở lên, mỗi video đủ 7 ngày: sớm nhất **12/11/2026**. Tín hiệu tạm thời: Shorts kiểu hài nơi làm việc (S2) được feed đẩy tốt hơn Short cắt từ phim (C1: 20 view), nhưng mới có 2 Short và vài giờ dữ liệu, chưa đủ để kết luận.
