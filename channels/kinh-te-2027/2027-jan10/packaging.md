---
ngày: 2026-11-24
loại: đóng gói (3 tiêu đề + 3 thumbnail để A/B test)
nguồn: script-en-v4.md (bản cuối, người dùng duyệt), idea.md (tiêu đề thử), review-v2.md, kenh.md, knowledge/dong-goi-yeu-to-de-xuat.md, ảnh có sẵn trong production-2027-jan10/images/
tags: đóng gói, tiêu đề, thumbnail, A/B test, Mỹ–Trung, thuế quan, 2027-jan10, kinh-te-2027
tóm tắt: 3 tiêu đề (2 không có năm, 1 dạng câu hỏi có "January 10") + 3 thumbnail dùng ảnh Codex sẵn có (lịch khoanh đỏ, đồng hồ cát, nhãn giá trống); đề xuất mặc định tiêu đề A + thumbnail T1, A/B chỉ thumbnail T1/T2/T3.
---
# Đóng gói: "January 10, 2027" (kênh kinh tế 2027, tên kênh chưa chốt)

Nguyên tắc đã áp dụng:
- Không có tiêu đề nào chứa năm. Riêng phương án B có "January 10", vì đây là từ khóa người ta sẽ tìm khi ngày đó đến gần. Thiếu ngày thì tiêu đề thành chung chung và không còn nói đúng nội dung video.
- Không dùng dấu ba chấm, không có từ nào viết IN HOA toàn bộ (riêng "U.S." là chữ viết tắt bắt buộc), không đưa ý kiến gây tranh cãi.
- Tiêu đề phải trung thực. Kịch bản xếp khả năng "gia hạn tiếp" cao nhất (khoảng 60%, ước lượng của kênh), nên không tiêu đề nào khẳng định thỏa thuận *sẽ* hết hạn hay giá *sẽ* tăng. Cả ba dùng "If" hoặc "Could".
- Thumbnail không có người thật, cờ hay logo. Chữ tối đa 4 từ và không lặp tiêu đề. Màu nền u tối (xanh lạnh + một nguồn sáng hổ phách), nhấn bằng đỏ. Mỗi thumbnail có vòng tròn hoặc mũi tên chỉ vào một thứ có thật trong video.
- Bảng màu chung (để người xem nhận ra kênh): chữ trắng `#FFFFFF` viền đen 6–8 px, màu nhấn đỏ mực `#E0262B` cho vòng tròn/mũi tên/1 từ nhấn, font đậm không chân (Anton / Bebas Neue / Impact), chữ cao ≥ 18% chiều cao khung. Chèn chữ bằng `scripts/thumbnail/chen_chu.py`.

---

## Tiêu đề

| # | Cảm xúc | Tiêu đề | Ký tự | Có năm/ngày |
|---|---|---|---|---|
| A | Tò mò (khoảng trống thông tin) | The U.S.–China Deadline Most People Aren't Watching | 51 | Không |
| B | Lo lắng có lối ra (câu hỏi giáo dục) | What If the U.S.–China Truce Ends on January 10? | 47 | "January 10", không năm |
| C | Hóm hỉnh, mỉa nhẹ | The Most Boring Deadline That Could Change Your Prices | 54 | Không |

**A. The U.S.–China Deadline Most People Aren't Watching** (51 ký tự)
- Từ khóa "U.S.–China" và "Deadline" nằm trong nửa đầu. Lấy thẳng từ câu trong video: "Most people have never heard of it."
- Gây tò mò vì không nói hạn chót là gì. Thumbnail sẽ lấp chỗ trống đó bằng ngày.
- Không có năm, không có ngày, nên vẫn đúng nếu hạn bị dời. Dễ được đề xuất lâu dài.

**B. What If the U.S.–China Truce Ends on January 10?** (47 ký tự)
- Đây là câu hỏi giáo dục, loại tiêu đề giúp vào tầng đề xuất. Video trả lời đúng câu này qua 3 con đường và 3 tín hiệu.
- Lý do giữ "January 10": người xem tìm theo ngày khi ngày đó đến gần. Chữ "If" giữ tiêu đề trung thực vì hết hạn chưa chắc xảy ra. Bỏ năm để tránh yếu tố kìm hãm "năm cụ thể". Đăng trước ngày 10/1 thì người xem tự hiểu là ngày sắp tới.
- Rủi ro: nếu hạn được dời trước khi đăng, phải đổi tiêu đề này (xem mục cuối).

**C. The Most Boring Deadline That Could Change Your Prices** (54 ký tự)
- Phương án hài hước, mỉa nhẹ, lấy từ câu trong video: "Not with a bang. Just a deadline, quietly passing." Nhắm thẳng vào túi tiền người xem (Part 3: "it ends up on the price tag").
- "Could" khớp với 3 con đường: Path 1 giữ giá, Path 2–3 có thể đổi giá.
- Yếu nhất về từ khóa vì không có "U.S.–China". Chỉ dùng khi A và B đều kém.

---

## Thumbnail

Ảnh gốc 1672×941 nằm trong `/Users/user/youtube-studio/channels/kinh-te-2027/production-2027-jan10/images/`. Xuất ra 1280×720 JPG (< 2 MB). Không dùng `j01_calendar.png` vì vòng đỏ ở đó khoanh số 17, không khớp ngày 10. Không dùng `s61_redboard.png` vì có số đọc được.

### T1: "JAN 10" (đi cặp mặc định với tiêu đề A)
- **Ảnh nền:** `d8_calendar.png` (lịch để bàn cũ dưới đèn bàn hổ phách, các số đã mờ, một ô được khoanh mực đỏ).
- **Chữ:** `JAN 10` (2 từ). Tiêu đề A không nói ngày nào, thumbnail trả lời. Hai bên bổ sung cho nhau, không lặp.
- **Bố cục:** phóng to ~1,2× vào cuốn lịch, giữ ô khoanh đỏ ở khoảng 1/3 phải. Chữ "JAN 10" đặt dưới trái, trên mặt bàn tối: "JAN" trắng, "10" đỏ `#E0262B`, cả hai viền đen, cao ~25% khung. Làm tối thêm 4 góc (vignette 30%).
- **Vòng tròn/mũi tên:** giữ vòng đỏ có sẵn và tô đậm thêm (nét 8 px). Thêm 1 mũi tên đỏ vẽ tay từ chữ "10" cong lên vòng tròn, để mắt đi từ chữ sang ô lịch.
- **Màu:** xanh đêm + hổ phách, nhấn đỏ.
- **Vì sao có thể thắng:** đúng hình ảnh mở đầu video ("a date circled on the calendars"). Một ý, một điểm nhìn, đọc rõ trên điện thoại.

### T2: "47 DAYS LEFT" (đếm ngược)
- **Ảnh nền:** `j20_hourglass.png` (đồng hồ cát gỗ dưới đèn bàn, cát đang chảy).
- **Chữ:** `<N> DAYS LEFT` (3 từ). **Tính N theo ngày đăng:** N = số ngày từ ngày đăng đến 10/1/2027. Ví dụ đăng 24/11 → 47, đăng 28/11 → 43, đăng 01/12 → 40. Sai số là thumbnail nói sai, nên phải tính lại đúng ngày bấm đăng (công khai).
- **Bố cục:** đồng hồ cát ở 1/3 phải (giữ nguyên ảnh). Chữ đặt bên trái trên vùng tối: "<N>" đỏ rất to (~35% chiều cao), "DAYS LEFT" trắng bên dưới.
- **Vòng tròn/mũi tên:** vòng đỏ quanh cổ đồng hồ cát, chỗ dòng cát đang chảy.
- **Màu:** gỗ + hổ phách trên nền đen, nhấn đỏ.
- **Vì sao có thể thắng:** đánh vào cảm giác đếm ngược, đúng phong cách kênh ("Let's count down"). Con số lớn cụ thể làm người xem dừng lướt. Đi với tiêu đề A hay B đều không lặp chữ.
- **Lưu ý:** sau khi đăng, con số đứng yên trong khi thời gian vẫn trôi. Sau khoảng 7 ngày nên thay bằng T1 hoặc T3 (hoặc làm lại với N mới).

### T3: "WHO PAYS?" (túi tiền người xem)
- **Ảnh nền:** `j37_pricetag.png` (nhãn giá giấy trống treo trên kệ tối, đèn hổ phách mờ phía sau).
- **Chữ:** `WHO PAYS?` (2 từ), lấy từ câu trong video: "if tariffs come back, someone pays. Usually, it ends up on the price tag."
- **Bố cục:** nhãn giá ở 1/3 phải, **để trống** (sự bí ẩn nằm ở chính cái nhãn). Chữ "WHO PAYS?" trắng, viền đen, đặt bên trái trên vùng mờ, cao ~22% khung.
- **Vòng tròn/mũi tên:** vòng đỏ quanh nhãn giá, thêm mũi tên đỏ ngắn từ dấu "?" chỉ sang nhãn.
- **Màu:** xanh lạnh + giấy kraft ấm, nhấn đỏ.
- **Vì sao có thể thắng:** kéo chuyện thương chiến xa xôi về món đồ người xem mua. Đây là lý do khán giả Âu–Mỹ nên quan tâm. Hợp với tiêu đề A và C.
- **Không viết số % lên nhãn.** Mức 24% là thuế của TQ đánh lên hàng Mỹ, không phải giá hàng ở Mỹ, nên ghi lên nhãn sẽ gây hiểu sai.

### Ảnh mới (tùy chọn): thumbnail có gương mặt (T1-face)
Nguyên tắc người dùng gửi cho rằng gương mặt giúp lên đề xuất, nhưng 3 ảnh có sẵn đều không có người. Nếu sau 48 giờ CTR < 4%, có thể làm thêm bản có gương mặt người do AI tạo (không giống người thật nào). Lệnh chạy theo ghi chú `codex-cli-tao-anh` (`codex exec ... < /dev/null`), lưu thành file mới, không ghi đè:

```
Generate ONE image with your image generation tool, landscape 16:9, then save it in the current directory as t1_face_calendar.png. Photorealistic cinematic documentary still, 16:9 landscape, dark moody grade, deep shadows with cold blue tones and a single warm amber light, film grain, shallow depth of field. No text, no logos, no flags, no insignia, no readable writing or numbers anywhere. A fictional middle-aged American man (not resembling any real or famous person), ordinary clothes, standing in a dim kitchen at night, holding a long store receipt, looking up with a worried, uneasy expression toward a paper wall calendar on the right side of the frame; one day square on the calendar circled in red ink, all calendar numbers blurred and unreadable, receipt text blurred and unreadable. Face lit by warm amber light from the left, strong eye contact with the calendar. Leave dark empty space on the left third for large text.
```
Chữ đặt lên ảnh: `JAN 10` (giống T1), mũi tên đỏ từ gương mặt sang ô lịch. Phải kiểm tra ảnh: không có chữ hay số đọc được, không giống người nổi tiếng.

---

## Đề xuất A/B

- **Mặc định khi đăng:** tiêu đề **A** + thumbnail **T1** ("JAN 10").
- **Thử nghiệm (YouTube Studio → Test & Compare, chip "Chỉ hình thu nhỏ"):** giữ tiêu đề A, thử **T1 vs T2 vs T3**. Cả 3 thumbnail đều bổ sung cho tiêu đề A mà không lặp chữ. Cách bấm xem mục "Tải ảnh lên Studio (thumbnail, A/B)" trong CLAUDE.md; kiểm tra lại qua `.video.videoCreatorExperiment.state`. Studio chọn bản thắng theo thời gian xem trên mỗi lượt hiển thị, không theo CTR thuần.
- Nếu ngày đăng cách 10/1 dưới khoảng 3 tuần, ưu tiên T2 làm mặc định (cảm giác đếm ngược mạnh hơn khi ngày đã gần).
- **Thứ tự đổi tiêu đề khi cần:** A → B → C.

## Quy tắc xử lý sau khi đăng

1. **Sau 48 giờ, nếu CTR < 4%:** đổi thumbnail trước (sang bản thắng tạm trong thử nghiệm, hoặc T1-face). Chờ thêm 48 giờ.
2. Nếu vẫn < 4%: lúc đó mới đổi tiêu đề (A → B), giữ thumbnail tốt nhất.
3. Kênh mới có ít lượt hiển thị, nên CTR 48 giờ đầu dao động mạnh. Chỉ quyết khi có từ khoảng 1.000 lượt hiển thị trở lên. Ngưỡng 4% là mốc tham khảo, không phải chuẩn tuyệt đối.
4. **Nếu tình hình đổi (gia hạn mới, G20 tháng 12, văn bản về 9–10/1):** dù CTR thế nào, phải đổi ngay tiêu đề B và thumbnail T1/T2 (vì "JAN 10" và "<N> DAYS LEFT" sẽ sai). Tiêu đề A và thumbnail T3 vẫn dùng được. Đồng thời kiểm duyệt lại phần lời liên quan, theo yêu cầu của review-v2.
5. Sau 10/1/2027: đổi sang T3 + tiêu đề A (không còn nói về ngày tương lai).

## Cập nhật 25/11/2026 — thumbnail T4 (gây tò mò, bám tiêu đề)
Người dùng: "thumbnail gây tò mò, focus vào tiêu đề". Ghép từ ảnh có sẵn (Codex hết hạn mức), script `channels/kinh-te-2027/make_thumbs_v3.py`.
- `thumbnails/T4-what-ends-jan10.jpg`: WHAT ENDS JAN 10? — phòng họp trống (j11_table, 'không ai theo dõi') + ô lịch khoanh đỏ (d8_calendar): tiêu đề nói 'deadline', thumbnail hỏi cái gì hết hạn. **Chờ duyệt: thay T1 làm mặc định?**

## Cập nhật 25/11/2026 — thumbnail T5 (rõ nghĩa)
Người dùng chê T4 "khó hiểu quá" → T5: 1 chủ thể to + chữ nói thẳng chủ đề (script `channels/kinh-te-2027/make_thumbs_v4.py`, file `thumbnails/T5-*.jpg`). Chờ duyệt.

## Cập nhật 25/11/2026 — quay về ý tưởng gốc (T6)
Người dùng: tiêu đề + thumbnail "không đúng với idea tôi chọn lúc đầu". Đề xuất dùng lại tiêu đề gốc của ý tưởng (2026: "2026: The Year Everything Fell Like Dominoes"; 7 Signs: "7 Signs 2027 Won't Be What You Think"; Jan 10: "January 10, 2027: The Deadline Most People Aren't Watching") + thumbnail `thumbnails/T6-*.jpg` (script `channels/kinh-te-2027/make_thumbs_v5.py`). Chờ duyệt.
