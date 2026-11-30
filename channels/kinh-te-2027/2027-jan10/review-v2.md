---
ngày: 2026-11-23
loại: kiểm duyệt vòng 2 (fact-check + rủi ro chính sách) cho script-en-v2.md
nguồn: China Briefing (APEC Thâm Quyến 19/11/2026); Holland & Knight, GHY, gCaptain, Seatrade (phí cảng Section 301 hoãn đến 11:59 p.m. ET 9/1/2027, FR 2026-22867); KPMG (178 miễn trừ, công bố 9/11/2026); Reuters qua Yahoo Finance 2/11/2026 (nông sản ngoài đậu nành 7,2 tỷ đô, thấp nhất cùng kỳ từ 2019); Bloomberg/Fortune/SCMP 17/5/2026 (cam kết 17 tỷ đô sau hội nghị Bắc Kinh); Tribune/gCaptain/SCMP (gia hạn 9/11/2026); NPR 12/8/2025; The Oregon Group trích FT (đất hiếm 2/3); review.md vòng 1
tags: kiểm duyệt, vòng 2, fact-check, Mỹ–Trung, thuế quan, 2027-jan10, kinh-te-2027
tóm tắt: PASS CÓ ĐIỀU KIỆN. Cả 6 mục bắt buộc của vòng 1 đã sửa đúng, các câu mới đều có nguồn. Còn 1 chỗ phải sửa ("Last week" sẽ sai theo thời gian) và 2 việc phải làm trước khi dựng/đăng (bỏ dòng ghi chú [USER VIEW] khỏi lời đọc, kiểm lại hạn 10/1 ngay trước khi đăng).
---
# Kiểm duyệt vòng 2: 2027-jan10 (script-en-v2) | KẾT LUẬN: PASS CÓ ĐIỀU KIỆN

Giới hạn: vẫn chưa mở được bản gốc trên federalregister.gov. Ngày 9/1/2027 được xác nhận qua nhiều nguồn thứ cấp thống nhất. Riêng phần thân bài của Holland & Knight ghi "until January 10, 2027", trong khi phần tóm tắt ghi 11:59 p.m. ET ngày 9/1. Cách nói "on January ninth" vì vậy vẫn đúng.

## Phải sửa (chặn sản xuất)

1. **Dòng 27: "Last week, the two leaders met in Shenzhen."** Cuộc gặp diễn ra ngày 19/11/2026, nên đến ngày 23/11 thì "last week" là đúng. Tuy nhiên, video phải qua shot list, ảnh, clip và dựng, nên nhiều khả năng sẽ đăng sau ngày 29/11. Khi đó "last week" thành sai. Cần ghi mốc thời gian cố định.
   Câu thay: **"In November, the two leaders met in Shenzhen. The deadline didn't move."**
   (Vế "The deadline didn't move" hiện đúng: China Briefing cho biết không có thông báo gia hạn hay thuế mới, truce vẫn chạy đến 10/1/2027. Xem điều kiện 3.)

## Điều kiện trước khi dựng/đăng (không cần sửa chữ, nhưng bắt buộc làm)

2. **Dòng 52 `[USER VIEW — ý của người dùng 23/11 …]`** là ghi chú sản xuất. Phải loại dòng này khỏi `lines.json` hoặc giọng đọc, không để TTS đọc thành tiếng.
3. **Kiểm lại thời sự ngay trước khi đăng.** Nếu trước ngày đăng có tin gia hạn mới, có cuộc gặp G20 tháng 12, hoặc Mỹ/TQ ra văn bản về ngày 9–10/1, thì các câu "The deadline didn't move", "is scheduled to run out", Path 1–3 và tín hiệu 1–2 phải cập nhật. Nên đăng sớm và ghi "as of <ngày>" trên màn hình ở đoạn Part 2.

## Nên sửa

- **Dòng 48, khoản 17 tỷ đô (quy tắc A2: ghi đúng người nói).** Con số do Nhà Trắng công bố trong fact sheet ngày 17/5/2026. Bộ Thương mại TQ không xác nhận con số và chỉ nói hai bên còn đàm phán chi tiết. Cam kết cũng được công bố *sau* hội nghị. Câu thay: **"And after a summit in Beijing this May, the White House said China would buy another seventeen billion dollars a year in other American farm goods. From January through September, Reuters counted only about seven billion, the lowest in years."**
- **Dòng 16, "quietly passing at midnight"** (đã nêu ở vòng 1, chưa sửa). Các biện pháp của Mỹ hết hạn lúc 11:59 p.m. ET ngày 9/1, còn biện pháp của TQ theo giờ Bắc Kinh ngày 10/1. Câu thay: **"Not with a bang. Just a deadline, quietly passing."**
- **Dòng 60, "both sides have extended this truce every time it was about to expire".** Câu này đúng nếu tính cả chuỗi: truce Geneva 5/2025 được gia hạn 8/2025, đến 11/2025 được thay bằng thỏa thuận Busan, rồi Busan được gia hạn 9–11/2026. Tuy vậy, riêng truce Busan mới được gia hạn 1 lần, nên "every time" nghe như nhiều lần. Câu thay chặt hơn (không bắt buộc): **"so far, every deadline in this trade truce has been pushed back before it hit."**
- **Khối metadata đầu file và mục "Ghi chú kiểm duyệt" (dòng 3, 79, 81) đã lỗi thời.** Các dòng này vẫn ghi "xác suất 60/25/15 chưa chốt", "ước lượng của Claude" và "CẦN kiểm thêm". Cần cập nhật thành: người dùng đã chốt 60/25/15 ngày 23/11 là ước lượng của kênh; các mục đã kiểm xong. (Không ảnh hưởng lời đọc.)
- Dòng 71, "waiting on a signature": có thể giữ như hình ảnh ẩn dụ, hoặc đổi thành "waiting on a decision" (đã nêu ở vòng 1, không bắt buộc).

## 1. Đối chiếu 6 mục bắt buộc của vòng 1

| # | Mục vòng 1 | Trạng thái v2 | Ghi chú |
|---|---|---|---|
| 1 | Busan phía Mỹ: phí tàu, không phải cuộc điều tra | ĐÃ SỬA ĐÚNG | Dòng 24 khớp nguyên văn câu đề xuất |
| 2 | 17 tỷ đô: hội nghị Bắc Kinh 5/2026, Reuters 7 tỷ | ĐÃ SỬA ĐÚNG | Dòng 48 khớp nguyên văn câu đề xuất. Nên thêm "the White House said" (xem Nên sửa) |
| 3 | Đất hiếm 2/3: FT, "commitments", phản bác | ĐÃ SỬA ĐÚNG | Dòng 34 khớp nguyên văn câu đề xuất |
| 4 | Tín hiệu 1: bỏ "past rounds… weeks early" / "silence = warning" | ĐÃ SỬA ĐÚNG | Dòng 65 dùng câu đề xuất, mở đầu đổi thành "the announcement, then the paperwork" (chấp nhận được) |
| 5 | Cold open + Path 2: chỉ rõ thứ có thể quay lại | ĐÃ SỬA ĐÚNG | Dòng 17 và 58 khớp nguyên văn câu đề xuất |
| 6 | [USER VIEW] + chốt 60/25/15 | ĐÃ XỬ LÝ | Người dùng đã viết câu góc nhìn (dòng 51) và chốt 60/25/15 kèm câu căn cứ (dòng 60). Còn dòng ghi chú 52 phải loại khỏi giọng đọc (điều kiện 2) |

Các mục Nên sửa của vòng 1 đã áp dụng: "one of their biggest customers", "that may be why", "goods trade gap", "Bessent himself has said… roll the current deal over", "deadline moves again", "when the clock runs out", tên AgResource, tín hiệu 2 "a sign the truce is holding". Chưa áp dụng: "midnight" ở dòng 16 và G20 (không bắt buộc).

## 2. Bảng kiểm chứng các câu mới / thay đổi ở v2

| # | Nội dung (lời đọc) | Trạng thái | Nguồn | Câu sửa (tiếng Anh, nguyên văn) |
|---|---|---|---|---|
| 1 | "Last week, the two leaders met in Shenzhen." | ĐÚNG hôm nay; SẼ SAI nếu đăng sau 29/11 | [China Briefing: APEC 2026 Shenzhen](https://www.china-briefing.com/news/apec-2026-in-shenzhen-what-the-leaders-meeting-and-trump-xi-talks-mean-for-business/) (gặp song phương chiều 19/11/2026) | "In November, the two leaders met in Shenzhen." |
| 2 | "The deadline didn't move." | ĐÚNG (tính đến 23/11) | China Briefing (như trên): "Neither side announced new tariff rates"; truce "now runs to 10 January 2027"; việc gia hạn còn bỏ ngỏ | giữ; kiểm lại trước khi đăng |
| 3 | "That relief runs out on January ninth… So does the pause on American fees for Chinese-built ships." | ĐÚNG | [Holland & Knight 11/2026](https://www.hklaw.com/en/insights/publications/2026/11/ustr-extends-section-301-maritime-fee) (11:59 p.m. ET 9/1/2027, FR 2026-22867, gồm cả thuế cần cẩu); [GHY](https://www.ghy.com/trade-compliance/section-301-suspension-china-maritime-fees/); [gCaptain](https://gcaptain.com/u-s-formalizes-two-month-extension-of-china-ship-port-fee-suspension/) | giữ |
| 4 | "U.S. officials told the Financial Times that China has met only about two-thirds of its rare-earth commitments. Beijing rejects that." | ĐÚNG | [The Oregon Group, trích FT 9/2026](https://theoregongroup.com/latest-news/us-warns-china-rare-earths-two-thirds-busan-pledge/) (đã kiểm ở vòng 1; TQ bác bỏ) | giữ |
| 5 | "at a summit in Beijing this May, China pledged another seventeen billion dollars a year in other American farm goods" | ĐÚNG ý; CẦN SỬA CÁCH NÓI (nên ghi người nói) | [Bloomberg 17/5/2026](https://www.bloomberg.com/news/articles/2026-05-17/us-says-china-to-buy-17-billion-of-agricultural-goods-annually) ("US says"); [Fortune 17/5/2026](https://fortune.com/2026/05/17/us-china-purchase-17-billion-agricultural-goods-trump-xi-jinping-summit/); [SCMP](https://www.scmp.com/news/china/diplomacy/article/3353903/china-will-buy-least-us17-billion-us-farm-goods-annually-white-house-says) (TQ chưa xác nhận chi tiết) | "And after a summit in Beijing this May, the White House said China would buy another seventeen billion dollars a year in other American farm goods." |
| 6 | "From January through September, Reuters counted only about seven billion, the lowest in years." | ĐÚNG | [Reuters qua Yahoo Finance 2/11/2026](https://finance.yahoo.com/economy/policy/articles/chinas-slow-buying-us-farm-081624880.html): 7,2 tỷ đô; "lowest for this period since 2019", "on track for a seven-year low" | giữ |
| 7 | "China's paused tariff and America's ship fees snap back for a while" | ĐÚNG | Mức 24% của TQ tạm hoãn đến 10/1 ([Stockanalysis/Reuters 9/11/2026](https://stockanalysis.com/news/china-extends-tariff-suspension/)); phí tàu Mỹ có thể áp lại từ 10/1 nếu không gia hạn (gCaptain, H&K) | giữ |
| 8 | "so far, both sides have extended this truce every time it was about to expire" | ĐÚNG (tính cả chuỗi Geneva→Busan); hơi rộng nếu chỉ tính Busan | [NPR 12/8/2025](https://www.npr.org/2025/08/12/nx-s1-5500039/us-china-tariffs-trade-truce); [Tribune 9/11/2026](https://tribune.com.pk/story/2639445/china-extends-us-trade-truce-by-two-months); [Korea Times 24/9/2026](https://www.koreatimes.co.kr/world/20260924/us-china-agree-to-extend-trade-truce-by-two-months-work-on-bigger-deal-bessent-says) | (không bắt buộc) "so far, every deadline in this trade truce has been pushed back before it hit." |
| 9 | "Last time, Washington signaled the extension seven weeks early, but the paperwork landed just a day before the deadline." | ĐÚNG | Bessent 23/9/2026 → hạn 10/11 = 48 ngày ≈ 7 tuần ([Korea Times](https://www.koreatimes.co.kr/world/20260924/us-china-agree-to-extend-trade-truce-by-two-months-work-on-bigger-deal-bessent-says)); USTR công bố miễn trừ ngày 9/11/2026 ([KPMG](https://kpmg.com/us/en/taxnewsflash/news/2026/11/ustr-section-301-china-product-exclusions.html)); phí tàu có hiệu lực 9/11 (gCaptain); TQ ban hành 9/11 (Tribune). Lưu ý: USTR đã *đề xuất* gia hạn phí tàu từ cuối tháng 10 ([S&P Global](https://www.spglobal.com/energy/en/news-research/latest-news/metals/102326-ustr-proposes-extending-port-fee-suspension-on-china-linked-ships-to-january)), nhưng văn bản chính thức vẫn ra một ngày trước hạn, nên câu vẫn đúng | giữ |
| 10 | "suspended new fees on Chinese-built ships for a year" | ĐÚNG | White House fact sheet 1/11/2025; [Holland & Knight 11/2025](https://www.hklaw.com/en/insights/publications/2025/11/ustr-port-fee-suspension-what-you-need-to-know) | giữ |
| 11 | "The research firm AgResource estimates it has bought all but about four million tons" | ĐÚNG (ước tính, đã nêu tên) | [Brownfield/AgResource](https://brownfieldagnews.com/news/china-still-on-track-for-u-s-soybean-purchase-commitment-economist-says/) | giữ |
| 12 | "My own view: whichever way this goes, expect a lot of volatility between now and January." | Ý KIẾN CỦA NGƯỜI DÙNG, có nhãn rõ | — | giữ |
| 13 | 60/25/15 + "These are our channel's estimates, based on one thing… Not a prediction, and not financial advice." | ĐẠT quy tắc A1 (có nhãn ước lượng, có căn cứ, người dùng đã chốt) | — | giữ; trên màn hình ghi "CHANNEL ESTIMATE" |

## 3. Rủi ro chính sách (rà lần cuối)

| Hạng mục | Mức | Ghi chú |
|---|---|---|
| Trung lập chính trị | Thấp | Cáo buộc đất hiếm đã có phản bác của Bắc Kinh. "That may be why" là ý kiến có rào đón. Không gán động cơ cho lãnh đạo nào. Nên ghi "the White House said" cho khoản 17 tỷ (Nên sửa) để hai phía cân bằng. |
| Xác suất có nhãn ước lượng | Thấp | "Our rough estimate", "our channel's estimates", "Not a prediction" và căn cứ đã đủ. Trên màn hình phải ghi "CHANNEL ESTIMATE" cạnh 60/25/15. |
| Lời khuyên tài chính | Thấp | Có "not financial advice" ở Part 5 và phần kết. "Expect a lot of volatility" là nhận định chung, không nhắc tài sản hay cổ phiếu. Không gợi ý mua bán. |
| Inauthentic / lặp lại | Thấp → TB | Đã có câu góc nhìn của người dùng và số liệu do người dùng chốt. Bố cục "3 paths / 3 signals" vẫn giống video "7 Signs" (đã nêu ở vòng 1). Đây không phải lỗi chặn, nhưng tránh lặp lại khuôn này ở video tiếp theo. |
| Người thật | TB | Kịch bản nêu tên Bessent và nói về cuộc gặp của "the two leaders" ở Thâm Quyến. Theo quy tắc A6, không dùng ảnh, giọng hay hình mô phỏng Trump, Tập, Bessent. Cảnh Thâm Quyến và Busan chỉ dùng bản đồ, đường chân trời không người hoặc phòng họp trống, có nhãn "AI ILLUSTRATION". |
| Cờ / logo / chữ | TB | Đề tài dễ khiến prompt sinh cờ Mỹ/TQ, container có logo hãng tàu, bao đậu nành có chữ, tàu có tên hoặc số hiệu. Mọi prompt giữ "No flags, no logos, no readable writing or numbers". Kiểm tra từng khung. |
| Nhãn synthetic | Phải bật | Ảnh và clip photorealistic (cảng, tàu, nhà máy, nông trại) có thể bị nhầm là cảnh thật. Bật "Altered or synthetic content". Mô tả ghi "Some visuals are AI-generated illustrations, not footage of the events." + nguồn. Câu cuối lời đọc (dòng 74) đã có. |
| Giật gân / hiểu lầm | Thấp | Cold open "Not with a bang" đã kiềm chế. "Snap back" chỉ còn áp cho đúng những thứ có thể quay lại. |
| Bản quyền | Thấp | Không dùng footage tin tức. Nhạc Lyria: kiểm tra điều khoản thương mại (A12). |
| Trẻ em | Thấp | Chọn "No, it's not made for kids". |
| Giới hạn quảng cáo | Thấp | Không chửi thề, không bạo lực. |

## Kết luận: PASS CÓ ĐIỀU KIỆN

Danh sách sửa còn lại (giao `bien-kich`):
1. **Bắt buộc**, dòng 27: "Last week, the two leaders met in Shenzhen." → "In November, the two leaders met in Shenzhen."
2. **Bắt buộc khi dựng**: loại dòng 52 `[USER VIEW — …]` khỏi lời đọc.
3. **Bắt buộc trước khi đăng**: kiểm lại tin gia hạn mới hoặc G20 tháng 12; nếu có thay đổi, sửa "The deadline didn't move", Part 5 và Part 6.
4. Nên: dòng 48 thêm "the White House said" (câu ở trên); dòng 16 bỏ "at midnight"; dòng 60 có thể dùng câu chặt hơn; cập nhật metadata và ghi chú kiểm duyệt đã lỗi thời.

Khi sửa xong mục 1, không cần kiểm duyệt vòng 3 cho riêng câu đó. Nếu thêm nội dung thời sự mới (G20 hay gia hạn mới), cần kiểm lại phần đó.
