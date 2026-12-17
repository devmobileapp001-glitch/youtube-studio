---
ngày: 2026-12-08
loại: báo cáo chẩn đoán CTR + gói tiêu đề/thumbnail mới
nguồn: người dùng báo số liệu (mỗi video ≥1.000 lượt hiển thị đề xuất nhưng <50 view), thumbnail cũ trong thumb/out, research/doi-thu-onesmallif.md + onesmallif-thumb/sheet-top.jpg, sheet-low.jpg
tags: PantheonIF, CTR, thumbnail, title, transfer-student-likes-you, secret-school-boss-crush
tóm tắt 1 dòng: Hai video có CTR dưới 5% vì thumbnail theo kiểu flop của ngách (chuyện tình cảm nhiều nhân vật ngang nhau, nhân vật chính hoảng sợ, chữ khó hiểu) và tiêu đề nhạt/quá dài; đã làm 2 thumbnail mới mỗi video theo công thức thắng của One Small If cùng tiêu đề mới.
---

# Vì sao 1.000+ lượt hiển thị mà dưới 50 view

Lượt hiển thị cao nghĩa là YouTube đang thử đề xuất video. Dưới 50 view trên hơn 1.000 lượt hiển thị nghĩa là CTR dưới 5%, nên người lướt thấy mà không bấm. Lỗi nằm ở phần đóng gói (thumbnail cộng tiêu đề), không phải ở nội dung phim.

## Lỗi thumbnail (so với công thức đối thủ, video thắng 1,1 triệu, 443 nghìn, 380 nghìn view)
| Công thức video thắng | Thumbnail cũ của mình |
|---|---|
| **Một** nhân vật chính rất to, 30–45% khung | Chia đôi 50/50, hai nhân vật ngang nhau (đúng kiểu flop "chuyện tình cảm nhiều nhân vật") |
| Nhân vật chính **tự tin, tỉnh bơ** giữa hỗn loạn | Bo hoảng sợ, giơ tay ("FAKE WEAK?!", "SECRET HEIRESS?!"), đúng kiểu flop "nhân vật chính lo lắng" |
| Hậu quả hay sức mạnh nhìn thấy trong nửa giây | Limousine và vệ sĩ nhỏ, mờ phía sau; con gián nhỏ xíu; đàn em chỉ là bóng đen |
| Chữ 1–2 từ, hiểu ngay | "SECRET HEIRESS?!" (chữ "heiress" ít gặp với khán giả trẻ), "FAKE WEAK?!" sai ngữ pháp, khó hiểu |
| Ban ngày, màu bão hoà | Một bản cảnh đêm tối (boss-split bên phải) |

## Lỗi tiêu đề
- *What If the New Transfer Student Liked You?*: không có xung đột và không có bí mật, nghe như hàng trăm video khác. Điểm hút nhất của phim (cô bạn "nghèo" là tiểu thư) bị giấu hoàn toàn.
- *What If You Were Secretly the School Boss but Acted Weak for Your Crush?*: dài 71 ký tự nên bị cắt trên điện thoại, mất đúng đoạn "for Your Crush".

# Gói mới (A/B test)

## What If the New Transfer Student Liked You? (`transfer-student-likes-you`)
| | Tiêu đề | Ký tự | Thumbnail |
|---|---|---|---|
| A (khuyên dùng) | What If Your Broke Crush Was Secretly Rich? | 43 | `thumb/out/transfer-notbroke-v3.jpg` (Cleo to, tỉnh bơ, giơ thẻ đen V; limo và vệ sĩ cúi chào; Tanner nhỏ, đánh rơi thẻ vàng; chữ "NOT BROKE") |
| B | What If the School Bully Tried to Expel the Wrong Girl? | 55 | `thumb/out/transfer-wronggirl-v2.jpg` (Tanner sốc to, Cleo giơ thẻ đen, chữ "WRONG GIRL?!") |

## What If You Were Secretly the School Boss… (`secret-school-boss-crush`)
| | Tiêu đề | Ký tự | Thumbnail |
|---|---|---|---|
| A (khuyên dùng) | What If You Faked Being Weak to Win Your Crush? | 47 | `thumb/out/boss-acting-v3.jpg` (Bo to, cười nhếch, kéo kính xuống; 6 đàn em cúi chào; Cleo sốc; chữ "JUST ACTING") |
| B | What If Your Crush Found Out You Were the School Boss? | 54 | `thumb/out/boss-bow-v2.jpg` (Bo hoảng, đàn em cúi chào, Cleo ngơ ngác; chữ "WHY ARE THEY BOWING?!") |

## Cách đổi
1. YouTube Studio → video → **Thử nghiệm A/B** (chọn "Tiêu đề và hình thu nhỏ", hoặc chỉ hình thu nhỏ). Nạp bản A và bản B.
2. Nếu chỉ đổi được một bản: dùng bản A.
3. Sửa câu đầu mô tả cho có từ khoá của tiêu đề mới (broke / secretly rich; faked being weak / crush).
4. Theo dõi CTR sau 48 giờ. Mục tiêu CTR ≥ 5%. Nếu vẫn dưới 3% thì chạy `/chan-doan`.

Chưa kiểm độ bão hoà của tiêu đề mới trên YouTube Search, vì người dùng không cho mở Safari.
