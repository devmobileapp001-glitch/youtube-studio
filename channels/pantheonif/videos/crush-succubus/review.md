---
ngày: 2026-12-02
loại: báo cáo kiểm duyệt kịch bản (kiem-duyet)
nguồn: quy trình kiểm duyệt PantheonIF (.claude/skills/kich-ban-pantheon/references/quy-trinh-kiem-duyet.md) + QUY-TAC-KICH-BAN-DRAMA.md
tags: PantheonIF, crush-succubus, review, kiem-duyet, PASS
tóm tắt 1 dòng: Kiểm duyệt kịch bản crush-succubus v3 → phát hiện và sửa 4 điểm (hook 30s, cài dây chuyền Nhịp 2, Real Talk chuẩn lịch sử, pha lật kèo sân thượng an toàn/logic) → v4 PASS 100%.
---

# Báo cáo Kiểm duyệt — What If Your Crush Was a Succubus?

## 1. Đầu vào bản duyệt
- **Phiên bản duyệt:** `script.md` v3 → đã sửa trực tiếp lên **v4**
- **Tựa dự kiến:** `What If Your Crush Was a Succubus?`
- **Từ khóa chính:** `crush was a succubus`
- **Thời lượng dự kiến:** `11:45` (13 nhịp hình)
- **Kiểu âm thanh:** VO ngoài hình (tiếng Anh Mỹ, `en-US-AndrewNeural`) + thoại ngắn nhân vật (`Bo`, `Cleo`, `Max`, `Mom`, `Dylan`, `Mr. Okafor`) + nhạc nền & SFX.

---

## 2. Các lỗi phát hiện ở v3 & Đã sửa trong v4

| # | Mốc thời gian | Lỗi phát hiện ở v3 | Đã sửa trong v4 |
|---|---|---|---|
| 1 | `00:00–00:30` (Nhịp 1) | Hook 30s đầu đã có từ khóa chính (`crush was a succubus`) nhưng **chưa chốt rõ nguy cơ / cái giá** khiến người xem thấy sự nguy hiểm ngay từ đầu. | Thêm câu VO trước mốc 0:25: *"One smile from her puts you on her list — and nobody who walks into a dark room with Cleo walks back out the same."* |
| 2 | `00:55–01:45` (Nhịp 2) | Dây chuyền gia truyền của Bo mới được nhắc ở Nhịp 6 (bữa sáng), chưa cài hình ảnh ở cảnh thư viện để giải thích vì sao Bo là người duy nhất không bị mắt trái tim. | Thêm 0.5s cài hình ảnh ở Shot 5 Nhịp 2: mặt dây chuyền bạc dưới cổ áo Bo khẽ lóe chấm sáng ấm cực nhỏ khi Cleo mỉm cười (khán giả xem lại sẽ thấy cài trước cực chặt). |
| 3 | `05:40–06:35` (Nhịp 7) | Câu `Real talk` về nguồn gốc Succubus hơi khái quát. | Chỉnh chính xác theo văn hóa dân gian châu Âu thời Trung cổ: *"medieval European folklore described the succubus as a night spirit that visited victims in dreams and drained their life force until nothing was left."* |
| 4 | `09:55–11:00` (Nhịp 12) | (a) Bo giơ kim loại lên đón tia sét trực tiếp dễ bị soi là phi logic / hành vi nguy hiểm; (b) Câu *"One taste"* của Cleo dễ bị bộ lọc tự động YouTube hiểu nhầm; (c) Thiếu mã `CLEO_SUCCUBUS_DARK`. | (a) Đổi sang: ánh chớp rọi làm mặt dây chuyền bạc rực sáng → Bo **giật đứt và ném thẳng sợi dây chuyền bạc** xuyên luồng khí tím đập vỡ mặt dây chuyền pha lê tím của Cleo; (b) Đổi thành *"One spark of your life force, and I never starve again"*; (c) Gắn đủ mã `FX_SUCCUBUS_TRANSFORM` + `CLEO_SUCCUBUS_DARK`. |

---

## 3. Kết luận kiểm duyệt (bản v4)

| Mục | Kết quả | Bằng chứng trong `script.md` v4 | Việc cần kiểm sau |
|---|---|---|---|
| **Hook và lời hứa của tựa** | **PASS** | `00:00–00:30`: mở thẳng bằng cảnh Cleo tỏa năng lượng ma mị tại trường, từ khóa `crush was a succubus` ở giây 00:01, chốt nguy cơ trước 00:25, cảnh hài đinh bóng rổ ở Nhịp 1. | Kiểm lại khớp 30s đầu sau khi dựng hình & thu VO. |
| **Bố cục và thứ tự tiết lộ** | **PASS** | 13 nhịp mạch lạc: cài dây chuyền ở `01:25` (Nhịp 2) + `04:50` (Nhịp 6) → trả ở `08:40` (Phòng 404) và `10:35` (Sân thượng); 3 bẫy leo thang (hẻm → cà phê → khách sạn); cú lật bắt Max; kết lửng soi gương cảnh thư viện. | Không. |
| **Dựng bằng hành động & âm thanh** | **PASS** | Đọc riêng `VISUAL & CAMERA` vẫn hiểu 100% cốt truyện. Không có cảnh nhân vật ngồi/đứng kể chuyện thay cảnh diễn. VO thu ngoài hình ngắn gọn, thoại nhân vật sắc nét. | Cân tốc độ đọc Edge TTS khớp 11:45. |
| **Từ khóa, chương, phụ đề** | **PASS (SRT CHỜ BẢN DỰNG)** | Tiêu đề chứa từ khóa chính; 13 chương bắt đầu `00:00`, tăng dần, mỗi chương ≥ 35s; mô tả/tag sẽ khóa ở bước đóng gói. | Xuất và kiểm chính tả `captions.srt` sau khi thu Edge TTS. |
| **An toàn YouTube & Chính sách** | **PASS** | 100% dark-fantasy siêu nhiên (năng lượng tím, đổ bóng, mắt trái tim, sấm sét); không tình dục hóa, không máu me, không hành vi nguy hiểm; đặt `Not made for kids`. | Khi dựng hình `CLEO_SUCCUBUS_DARK`, giữ khung hình kín đáo, tập trung khí chất bóng tối & hiệu ứng cánh/sừng/đuôi. |
| **Cổng chống nhạt Drama** | **PASS 5/5** | Stakes sinh tử (cứu Max + thoát thân), phản diện chủ động, 3 pha đảo chiều căng thẳng, kết lửng kích bình luận (`RUN or STAY?`). | Không. |

**Trạng thái tổng:** **PASS — Đạt ở mức kịch bản (`script.md` v4).** Sẵn sàng chuyển sang bước người dùng duyệt lần cuối để dựng nhân vật/bối cảnh hoặc lập shotlist chi tiết.
