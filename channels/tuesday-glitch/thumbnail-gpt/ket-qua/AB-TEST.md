<!-- ngày: 2026-10-30 | loại: A/B test thumbnail | nguồn: ảnh người dùng tạo + thumbnail cũ | tags: Tuesday Glitch, thumbnail, A/B test | tóm tắt: ảnh nào đang A/B test cho video nào; xem kết quả 7–14 ngày sau khi video công khai -->
# A/B test thumbnail (đặt 30/10/2026, "Chỉ hình thu nhỏ")
| Video | ID | Công khai | Ảnh 1 | Ảnh 2 | Ảnh 3 |
|---|---|---|---|---|---|
| 1 · $1 Every Time | JZYJ8BhRvsw | 03/11 | v1-A +$48,912 | v1-B WHO? | v1-C-cu ONLY 3? |
| 2 · Soulmate | 0_CpRfwle4Y | 10/11 | v2-A 10 YEARS? | v2-B ONE DAY LEFT. | v2-C IT WENT UP? |
| 3 · Sleep for Money | Jup8TqEwWvY | 07/11 | v3-A $800 A NIGHT? | v3-B THE SMALL BUTTON. | v3-C-cu SELL YOUR SLEEP? |
| 5 · Luck Doubled | 9f9jR-KrR64 | 17/11 | v5-A ×536,870,912 | v5-B HE PAYS. | v5-C DAY 30. |
| 4 · Friends 10 Years | QGJeg7qKkvM | 24/11 | v4-A WOULD YOU LOOK? | v4-B 0.2 YEARS? (từ khung phim) | — |
| 6 · Every Lie Came True | TMDyTR1teVY | 01/12 | v6-A TRUE NOW + "I'm 5 minutes away" (trạm xe buýt) | v6-C ONE LIE COSTS EVERYTHING. | — (kênh nhỏ: 2 ảnh mạnh; v6-B horse trả lời ở 2:30 nên để test lại sau 1 tháng) |

Kiểm tra: `ytcp-video-details-section.video.videoCreatorExperiment.state` (INITIALIZED → chạy khi công khai). Đặt lại bằng `scripts/safari/studio_ab_test.py`.

## Nguyên tắc chọn và đọc kết quả (từ podcast Creator Insider 27/10/2026, `research/video/Au_x7IRClH4.md`)
- **Chọn ảnh thắng theo watch time, không theo CTR** (5:32). Ảnh câu click mà người xem bỏ sớm là ảnh thua.
- **30 giây đầu phải trả lời ngay lời hứa của thumbnail** (2:50–3:37, 6:32). Ảnh nào hứa điều mà intro không nói tới thì loại khỏi test.
- **Một gói dùng chung cho trang chủ và mục đề xuất**, rõ ràng, tự đứng được với người lạ (4:47). Kênh mới thì người xem chưa biết TUE, nên con số và tình huống phải tự gây tò mò.
- **Test có rủi ro:** ảnh yếu vẫn nhận phần lượt hiển thị của nó (12:02, 13:02). Kênh nhỏ nên ưu tiên 2 ảnh mạnh thay vì 3 ảnh có 1 ảnh yếu.
- **Không test mọi video** (10:04–10:54). Có ảnh thắng thì chốt ngay; không có thì giữ ảnh khớp nội dung nhất.
- **Sau khoảng 1 tháng, test lại video cũ** với một kiểu ảnh khác hẳn (17:41–18:46, 28:50).
- **Khi Studio có A/B cho Shorts:** thử 2–3 bản hook của 1 Short mỗi video (6:55–7:18).
