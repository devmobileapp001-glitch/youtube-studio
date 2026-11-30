---
name: kich-ban-pantheon
description: Viết kịch bản video what-if cho kênh PantheonIF theo phong cách riêng đã chốt ("Every power comes with fine print": hợp đồng năng lực, điều khoản nhỏ, kẽ hở, đồng hồ đếm, dàn nhân vật cố định Bo/Max/June/Mom/Tanner, kết SIGN or NOPE). Dùng khi người dùng muốn viết/sửa kịch bản PantheonIF, gõ /kich-ban-pantheon <ý tưởng>, hoặc nói "viết kịch bản" cho kênh PantheonIF.
---

# /kich-ban-pantheon <ý tưởng>

Kịch bản PantheonIF **phải mang dấu ấn riêng của kênh**: học cấu trúc từ đối thủ nhưng không giống họ. Nói chuyện với người dùng bằng tiếng Việt. Kịch bản viết bằng tiếng Anh Mỹ.

Đọc trước khi viết:
1. `references/phong-cach.md`: giọng kể, 6 thiết bị đặc trưng, dàn nhân vật, câu cửa miệng, điều cấm. **Bắt buộc.**
2. `references/dan-bai.md`: dàn bài 9 nhịp có thời lượng.
3. `references/checklist.md`: thang chấm 20 điểm, phải đạt từ 17 trở lên.
4. `references/vi-du.md`: đoạn mẫu đúng giọng kênh.
5. Nền tảng: `channels/pantheonif/research/kich-ban-doi-thu/2026-11-25-phan-tich-cach-viet.md` (cách đối thủ viết) và `channels/pantheonif/research/2026-11-23-bai-hoc-tranh-flop.md` (7 luật chống flop).

## Quy trình (không bỏ bước)
0. **Kiểm ý tưởng:** tra bão hòa trên YouTube theo luật chống flop. Ý tưởng đã có từ 5 video tương tự trở lên mà phần lớn dưới 1K view thì dừng, báo người dùng.
1. **Lập HỢP ĐỒNG** (1 trang, lưu `videos/<slug>/hop-dong.md`):
   - POWER: 1 câu, có con số so sánh.
   - FINE PRINT: cái giá suy ra logic từ chính năng lực.
   - LOOPHOLE: kẽ hở nằm sẵn trong luật, dùng ở cao trào.
   - COUNTER: con số chạy trên màn hình suốt video.
   - 3 phép thử nhỏ.
   - 3 nấc leo thang, có số.
   - 3 cái giá, mỗi cái gắn với một người trong dàn nhân vật.
   - Cảnh gương: cảnh mở và cảnh kết phản chiếu nhau.
   - Câu hỏi SIGN or NOPE.

   **DỪNG ở đây:** người dùng chọn hoặc sửa hợp đồng và thêm góc nhìn, câu đùa hay twist của riêng họ. Đây là quy tắc của Studio: AI là trợ lý, không phải tác giả.
2. **Dàn ý theo 9 nhịp** trong `dan-bai.md`, ghi kèm component của kit cho từng nhịp (bối cảnh, đạo cụ, hiệu ứng).
3. **Viết kịch bản đầy đủ** vào `videos/<slug>/script.md` theo định dạng ở cuối file này. Dài 8–10 phút, khoảng 1,300–1,700 từ (≈165 từ/phút).
4. **Tự chấm** theo `checklist.md`, ghi bảng điểm vào cuối script. Dưới 17 điểm thì tự sửa đến khi đạt.
5. Gửi agent `kiem-duyet`, sửa đến khi **PASS**. Mọi con số và sự thật trong các nhịp "Real talk" phải được kiểm chứng.
6. **DỪNG:** người dùng đọc to và duyệt. Sau đó mới chuyển sang dựng bằng `channels/pantheonif/kit/` (xem `kit/README.md`).
7. Lưu dữ liệu: `videos/log.md` của kênh, `kenh.md`, `INDEX.md`.

## Định dạng script.md
```
## [mm:ss] NHỊP 2 · THE CONTRACT
VO: Here's the deal. ...
BO: (một câu thoại, nếu có)
MAX: Bro. No.
ON SCREEN: CONTRACT card — POWER: "..." | COUNTER: 0
VISUAL: set=classroom (day) · Bo seatFront row 3 · props: notebook, apple · fx: statTag(COUNTER)
SFX: paper slide, stamp
```
Mỗi khối là một nhịp, dài 5–15 giây. Người dẫn là "VO". Nhân vật chỉ có thoại ngắn (tối đa 8 từ một câu).
