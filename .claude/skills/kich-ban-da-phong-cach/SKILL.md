---
name: kich-ban-da-phong-cach
description: Viết kịch bản YouTube đa phong cách theo từng thể loại (Siêu năng lực, Drama/Trả thù, Hài học đường/Crush, Sinh tồn đối đầu, Giải thích khoa học) cho kênh PantheonIF (vũ trụ Bo & Cleo), và tự động phân tích để tối ưu bộ phong cách mỗi khi người dùng cập nhật thêm kịch bản video đối thủ (.srt). Dùng khi người dùng muốn viết kịch bản theo một thể loại/phong cách cụ thể, hoặc nói "cập nhật/tối ưu phong cách từ kịch bản đối thủ mới".
---

# /kich-ban-da-phong-cach

Bộ skill gồm **2 chế độ**:
1. **Viết kịch bản theo Thể loại & Phong cách** (`write`)
2. **Tối ưu phong cách từ kịch bản đối thủ mới** (`update`)

Nói chuyện với người dùng bằng **tiếng Việt**. Kịch bản đưa lên kênh viết bằng **tiếng Anh Mỹ**.

---

## Thư viện phong cách hiện có (`references/styles/`)

| Mã phong cách | File blueprint | Thể loại phù hợp | Mẫu đối thủ |
|---|---|---|---|
| `power-escalation` | [power-escalation.md](references/styles/power-escalation.md) | Siêu năng lực, chỉ số, lời nguyền có điều kiện | *500 Charisma*, *Every Lie* |
| `ironic-drama` | [ironic-drama.md](references/styles/ironic-drama.md) | Drama quan hệ, ex/bully, hiểu lầm, thân phận bí mật | *My Ex Married My Bully* |
| `crush-sitcom` | [crush-sitcom.md](references/styles/crush-sitcom.md) | Hài học đường, lãng mạn cặp đôi Bo & Cleo, series | *Crush Could Feel Everything* |
| `survival-rivalry` | [survival-rivalry.md](references/styles/survival-rivalry.md) | Sinh tồn, đối đầu phe phái theo mốc ngày | *Infinite IQ Island* |
| `science-story` | [science-story.md](references/styles/science-story.md) | Giải thích khoa học khoác áo giả định What-If | *Restart Humanity* |

*(Luôn giữ bản sắc vũ trụ **PantheonIF**: Bo, Cleo, Max, June, Mom, Tanner — tham khảo `channels/pantheonif/branding/mo-ta-kenh-2026-12-01.md` và `.claude/skills/kich-ban-pantheon/references/phong-cach.md`.)*

---

## Chế độ 1: Viết kịch bản (`write <ý tưởng> [mã phong cách]`)

1. **Chọn Thể loại & Phong cách:**
   - Nếu người dùng chưa chỉ định phong cách, gợi ý **1–2 phong cách khớp nhất** trong bảng trên dựa vào thể loại của ý tưởng (ví dụ: drama Bo/Cleo/Tanner → `ironic-drama`; siêu năng lực có số → `power-escalation`; hài cặp đôi nhiều tập → `crush-sitcom`).
   - Đọc file `references/styles/<mã-phong-cach>.md` tương ứng.
2. **Kiểm ý tưởng:** Tra nhanh trùng lặp / bão hòa trên YouTube (theo luật chống flop). Nếu bão hòa (>5 video tương tự dưới 1K view), báo người dùng trước khi viết.
3. **Lập Brief / Hợp đồng tóm tắt** (lưu `videos/<slug>/hop-dong.md`):
   - Ghi rõ: Phong cách đã chọn, Hook 15s đầu, Luật/Rào cản/Deadline, các nấc leo thang (hoặc Attempt 1→6), **2–3 phương án Twist** để người dùng chọn.
   - **DỪNG:** Chờ người dùng chọn Twist và thêm góc nhìn/câu đùa riêng (quy tắc *AI là trợ lý, không phải tác giả*).
4. **Viết kịch bản đầy đủ** vào `videos/<slug>/script.md`:
   - Bám sát số từ, tốc độ (WPM) và cấu trúc nhịp trong file blueprint `references/styles/<mã-phong-cach>.md`.
   - **Quy tắc SEO kịch bản (bắt buộc cho mọi kênh):** Đưa từ khóa chính vào lời thoại tự nhiên trong **30 giây mở đầu**; gợi ý tên chương theo nhu cầu tìm kiếm; nếu làm Shorts phải thêm từ khóa vào chữ hiển thị trên hình; xuất kèm phụ đề `.srt` chuẩn (hoặc sửa lỗi phụ đề tự động) trước khi đăng.
   - **Lưu ý cái kết:** Có thể dùng **cái kết không có hậu / kết lửng để gây tò mò** (trả giá thật, chưa giải quyết hết hoặc nhá twist mới) nhằm kéo bình luận và giữ người xem hóng tập sau.
   - Định dạng từng block `## [mm:ss] NHỊP ...` gồm `VO:`, `BO:`/`CLEO:`/`MAX:`/`TANNER:`, `ON SCREEN:`, `VISUAL:`, `SFX:`.
5. **Tự chấm điểm** theo [references/checklist.md](references/checklist.md) (ghi bảng điểm cuối `script.md`, đạt ≥ 17/20 và không dính 3 cờ chặn mới gửi `kiem-duyet`).
6. **DỪNG:** Người dùng đọc to và duyệt kịch bản. Sau đó cập nhật `videos/log.md`, `kenh.md`, và `INDEX.md`.

---

## Chế độ 2: Tối ưu phong cách từ kịch bản đối thủ mới (`update [thư mục]`)

Chạy mỗi khi người dùng thêm file `.srt` mới vào `/Users/user/Downloads/Kịch Video Đối Thủ` (hoặc thư mục khác do người dùng chỉ định):

1. **Quét & trích xuất tự động:**
   Chạy lệnh sau để tìm các file `.srt` mới chưa có trong `references/analyzed-sources.json`:
   ```bash
   python3 .claude/skills/kich-ban-da-phong-cach/scripts/analyze_srt.py --dir "/Users/user/Downloads/Kịch Video Đối Thủ"
   ```
2. **Đọc sâu kịch bản mới:**
   Với mỗi file mới được script báo cáo, đọc kỹ toàn bộ nội dung để xác định:
   - Cấu trúc mở bài (hook), động cơ giữ chân giữa bài, cú lật/cao trào, và cách kết.
   - Tốc độ nói (WPM), tỷ lệ thoại vs VO, kỹ thuật cài-trả, cách chèn fact.
3. **Phân loại & Tối ưu thư viện:**
   - **Nếu khớp 1 trong 5 phong cách hiện có:** Cập nhật mục `## Ghi chú tối ưu` (và điều chỉnh thông số WPM/thời lượng/cấu trúc nếu cần) trong `references/styles/<mã>.md`, ghi rõ ngày cập nhật và ID video mới.
   - **Nếu phát hiện phong cách hoàn toàn mới:** Tạo file blueprint mới `references/styles/<ten-phong-cach-moi>.md`, thêm vào bảng ở `SKILL.md` và mục B của `references/checklist.md`.
4. **Đánh dấu đã xử lý:**
   ```bash
   python3 .claude/skills/kich-ban-da-phong-cach/scripts/analyze_srt.py --dir "/Users/user/Downloads/Kịch Video Đối Thủ" --mark-done
   ```
   (Và bổ sung trường `"style"` cho entry mới trong `references/analyzed-sources.json`.)
5. **Lưu báo cáo & cập nhật mục lục:**
   Lưu báo cáo phân tích đối thủ mới vào `channels/pantheonif/research/kich-ban-doi-thu/<YYYY-MM-DD>-<tên-gợi-nhớ>.md` và thêm 1 dòng vào `INDEX.md`.
