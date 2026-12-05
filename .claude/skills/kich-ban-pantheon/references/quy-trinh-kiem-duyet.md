---
ngày: 2026-12-02
loại: quy trình kiểm duyệt kịch bản
nguồn: skill kich-ban-pantheon, quy tắc SEO YouTube Studio, yêu cầu trực tiếp của người dùng, YouTube Help
tags: PantheonIF, hook, bố cục, từ khóa, VO, kiểm duyệt
tóm tắt 1 dòng: Quy trình duyệt kịch bản từ hook và mạch cảnh đến từ khóa, chương, phụ đề và điều kiện trước khi dựng.
---

# Quy trình kiểm duyệt kịch bản PantheonIF

Bản thảo phải được viết theo [Phong cách kịch bản PantheonIF](phong-cach.md) do người dùng chốt. Dùng tài liệu đó để duyệt giọng và cách kể. Duyệt theo thứ tự dưới đây. Khi phát hiện lỗi chặn, sửa đúng nhịp rồi kiểm lại các nhịp chịu ảnh hưởng. Lưu nhận xét bằng mốc thời gian để người dựng biết phải sửa ở đâu.

## 1. Chốt đầu vào của bản duyệt

Ghi phiên bản kịch bản, tiền đề, tựa dự kiến, một cụm từ khóa chính, thời lượng và kiểu âm thanh người dùng yêu cầu. Đối chiếu với hợp đồng năng lực đã chốt. Khi sửa một phim đã có, lấy góp ý mới nhất làm điều kiện duyệt của bản mới.

## 2. Kiểm hook và 30 giây đầu

| Mốc | Người duyệt phải thấy |
|---|---|
| 0:00–0:05 | Một sự việc đã bắt đầu. Có thể đọc được ai đang làm gì và chuyện gì khác thường. |
| Trước 0:15 | Hình hoặc lời dẫn xác nhận lời hứa của tựa. Có một câu hỏi cụ thể khiến khán giả muốn xem tiếp. |
| Trước 0:30 | Cụm từ khóa chính xuất hiện tự nhiên trong VO và đi vào phụ đề. Người xem thấy cái giá, hạn chót hoặc nguy cơ đang đến. |
| 0:20–0:45 | Hợp đồng và bộ đếm xuất hiện. Nhân vật bắt đầu làm việc đầu tiên để đạt mục tiêu. |

Viết năm phương án hook và dùng `yt-script/hookscore.py` để so sánh. Giữ hai phương án mạnh nhất trong hồ sơ. Sau khi chọn, kiểm lại hook trong ngữ cảnh **hình + VO + tựa**. Điểm công cụ là tín hiệu biên tập. Nếu câu có điểm cao hứa một chi tiết khác với kịch bản, sửa câu trước khi giữ. Mốc 30 giây của YouTube dùng để đo giữ chân; các mốc 5 và 15 giây ở trên là quy tắc biên tập của quy trình này. [YouTube Help về 30 giây mở đầu](https://support.google.com/youtube/answer/9314415)

## 3. Kiểm bố cục và thứ tự tiết lộ

Đọc dàn ý chín nhịp theo thứ tự **mở → hợp đồng → ba phép thử → leo thang → điều khoản nhỏ → cái giá → cao trào → kẽ hở → cảnh gương và SIGN OR NOPE**. Với mỗi nhịp, đánh dấu mục tiêu của nhân vật, hành động trên hình, hệ quả và chuyện gì buộc họ chuyển sang nhịp sau.

- Kiểm ba phép thử có kết quả khác nhau. Ba lần leo thang tăng mức khó hoặc phạm vi ảnh hưởng. Mỗi lần trả giá phải có hậu quả nhìn thấy trong cảnh.
- Kiểm trình tự **cài chi tiết → gây hiểu lầm hợp lý → lộ điều khoản hoặc sự thật → nhân vật tự chọn**. Chỉ ra cảnh đã cài chữ hoặc vật giúp nhân vật tìm được kẽ hở. Đáp án cuối phim lấy từ luật, đạo cụ hoặc lựa chọn đã hiện trước.
- Khoanh mốc lộ tin mới, đảo tình huống hoặc đổi lựa chọn. Nếu hai nhịp liền nhau chỉ nhắc lại cùng một ý, gộp chúng và dựng hậu quả sớm hơn. Đổi bối cảnh khi nhiệm vụ hoặc trở ngại đổi.
- **Đa dạng bối cảnh & Bản đồ địa điểm (BẮT BUỘC — chốt 03/12/2026):** Video 8–12 phút bắt buộc có **tối thiểu 8–12 địa điểm bối cảnh khác nhau** và **tuyệt đối không giữ mạch chính quá 2 nhịp liên tiếp (~90–120 giây)** trong cùng 1 phòng/1 bối cảnh. Phải có **Bản đồ địa điểm (`Location Arc`)** ngay từ `hop-dong.md`, cấm viết luật hợp đồng tự nhốt cứng nhân vật trong 1 phòng suốt cả phim. Nếu dưới 8 địa điểm hoặc bị kẹt >2 nhịp liền trong 1 phòng thì trả về **SỬA** ngay.
- Rà thứ tự giờ hẹn, vật trong tay từng người và bộ đếm. Dấu hiệu năng lực xuất hiện ngay cạnh lần sử dụng và hậu quả tương ứng.

## 4. Đọc hình và âm thanh riêng

**Lượt hình.** Bỏ hết VO và thoại, rồi đọc riêng ACTION/ON SCREEN. Người duyệt phải kể lại được chuỗi hành động bằng các động từ cụ thể. Tuyệt đối cấm lấy cảnh nhân vật ngồi kể, đứng kể, vừa đi vừa kể hoặc hỏi đáp kéo dài để thuật lại sự kiện làm mạch phim. Đổi góc máy, địa điểm hay cảnh minh họa vẫn tính nếu sự kiện chính chỉ được nói.

**Lượt âm thanh.** VO là giọng thu ngoài hình. Hình chỉ gồm nhân vật, đạo cụ và nơi câu chuyện diễn ra. Giữ VO để làm rõ luật, mốc giờ hoặc cảm xúc khó truyền đạt bằng hình. Khi brief ghi **chỉ lời dẫn**, rà cả tiếng gọi qua loa, giọng qua điện thoại và đoạn hồi tưởng. Tất cả câu thu phải mang nhãn VO. Âm thanh hành động và môi trường vẫn đi theo hình.

**Lượt thời lượng.** Cộng thời gian theo timeline hình. Đọc thử câu dẫn đúng tốc độ dự kiến và kiểm nó có vừa khe đã đặt không. Đánh dấu các đoạn để hình và âm thanh tự kể. Nếu một đoạn dài đứng yên, sửa hành động hoặc nhịp cắt trước khi thêm lời.

## 5. Kiểm từ khóa, chương và phụ đề

- **Tựa và cụm chính.** Dùng một cụm tự nhiên mô tả đúng tiền đề. Đặt nó trong tựa, lời dẫn 30 giây đầu và phụ đề. Các cụm phụ xuất hiện ở nhịp chúng có ý nghĩa. Khi sang khâu đóng gói, đưa cụm chính vào phần đầu mô tả và giữ các tag liên quan theo quy tắc SEO của studio.
- **Chương.** Tên chương cho biết khán giả sẽ tìm thấy điều gì tại mốc đó. Chương đầu bắt đầu ở 00:00, có ít nhất ba mốc tăng dần và mỗi chương dài ít nhất 10 giây. Căn lại các mốc sau khi khóa bản dựng. [YouTube Help về video chapters](https://support.google.com/youtube/answer/9884579)
- **Phụ đề.** Tệp SRT đi theo phần âm thanh thực sự được ghi. Ghi rõ mốc nháp khi chưa có bản thu. Trước khi đăng, đối chiếu từng câu với bản thu, sửa chính tả tên riêng và so điểm vào/ra với hình. [YouTube Help về phụ đề](https://support.google.com/youtube/answer/2734796)
- **Từ khóa khác nghiên cứu nhu cầu.** Có thể duyệt việc đặt cụm từ trong kịch bản bằng văn bản. Chỉ báo lượng tìm kiếm, độ cạnh tranh hoặc khả năng giữ chân khi đã có dữ liệu phù hợp.

## 6. Ra kết luận và lưu hồ sơ

Chấm [bảng Pantheon 20 điểm](checklist.md). Chỉ gửi kịch bản duyệt khi đạt từ 17 điểm và không dính cờ chặn. Gửi người kiểm duyệt độc lập đọc lại theo bước 5 của skill. Sửa các lỗi họ nêu, rồi cập nhật hồ sơ.

| Mục | Kết quả | Bằng chứng | Điểm cần sửa hoặc việc cần kiểm sau |
|---|---|---|---|
| Hook và lời hứa của tựa | PASS / SỬA | Mốc giây, câu VO và hành động đầu | Tên nhịp hoặc câu phải sửa |
| Bố cục và thứ tự tiết lộ | PASS / SỬA | Mốc cài, trả giá, cú lật, kẽ hở | Cảnh cần chuyển hoặc thêm |
| Dựng bằng hành động và kiểu âm thanh | PASS / SỬA | Hệ quả nhìn thấy, danh sách câu thu | Cảnh kể thay diễn hoặc cue sai |
| Đa dạng bối cảnh & góc quay (8–12 địa điểm, ≤ 2 nhịp/phòng) | PASS / SỬA | Bản đồ địa điểm (`Location Arc`), tổng số địa điểm, số nhịp tối đa/phòng | Nếu < 8 địa điểm hoặc kẹt >2 nhịp trong 1 phòng: mở rộng tuyến di chuyển |
| Từ khóa, chương, phụ đề | PASS / SỬA / CHỜ BẢN DỰNG | Cụm chính, mốc chương, SRT | Mốc cần căn lại khi có bản thu |
| PantheonIF | …/20 | Các điểm và cờ chặn | Kết luận người duyệt |

Đặt trạng thái **đạt ở mức kịch bản** sau khi qua các mục trên. Trước khi dựng toàn bộ, người dùng duyệt kịch bản. Trước khi phát hành, đối chiếu 30 giây mở đầu, tựa, hình thu nhỏ, chương và phụ đề với bản video cuối. Chỉ đánh giá hiệu quả giữ chân thực tế khi có YouTube Analytics. [YouTube Help về hiệu quả nội dung và lời hứa của tựa](https://support.google.com/youtube/answer/16559650)
