<!-- ngày: 2026-11-04 | loại: đánh giá công cụ | nguồn: github.com/hypit-ai/hypit (README, LICENSE), ai-bot.cn, themenonlab.blog, aiidelist.com | tags: hypit, SVML, agent làm video, công cụ, HyperFrames | tóm tắt: Hypit là hệ thống để AI coding agent dựng video short-form từ clone video mẫu; mạnh ở talking-head/B-roll, KHÔNG thay được HyperFrames cho hoạt hình 2D của studio -->

# Hypit (github.com/hypit-ai/hypit) — đánh giá cho studio

## Nó là gì
Hệ thống mã nguồn mở cho **AI coding agent (Claude Code, Codex) tự dựng video**. Định dạng lõi là **SVML** — file text mô tả cả kịch bản, hình, phụ đề, hiệu ứng; agent sửa video bằng cách sửa text. Ví von của một blog: "HTML của video".

Điểm khác biệt kỹ thuật: bố cục **neo theo TỪ, không theo giây** (word-anchored). Đổi một câu trong kịch bản thì toàn bộ video tự dồn lại, chỉ render lại phần thay đổi.

## Ba cách bắt đầu
1. **Clone video mẫu** — đưa vào `video.mp4` + mô tả muốn đổi gì; agent tách cấu trúc (footage, phụ đề, B-roll, hiệu ứng) thành workflow sửa được.
2. Từ template.
3. Từ mô tả chữ.

## Cài / dùng
- `npx skills add hypit-ai/hypit -g` → gọi bằng `/hypit` trong thư mục dự án.
- Yêu cầu: Node 22.15+, pnpm 10.33, TypeScript 5.9, ffmpeg, headless Chromium (ví dụ của họ chạy 64 process song song).

## Model service
- **Tuỳ chọn, không bắt buộc.** Phụ đề, motion graphic, hình render bằng code chạy local, không gọi API.
- Khi cần sinh hình/video: Seedance 2 Mini 720p (A-roll), GPT Image 2 (chân dung, B-roll), WhisperX (căn từ cho phụ đề), Google Video Intelligence / YOLOv8 AnimeFace (bám mặt để đặt phụ đề).
- Họ **gợi ý HypiHub** — README có link affiliate (`utm_source`, `fpr`, `aff`). Dùng API riêng hoặc model local được.
- Chi phí báo cáo: README ghi $1,07–1,15/video; một người test Trung Quốc báo ~$2, phần lớn là tiền sinh ảnh.

## Giấy phép — Apache-2.0 **kèm điều kiện**
| Điều | Nội dung |
|---|---|
| 1(a) | Không được chạy multi-tenant hay bán dạng SaaS/hosted cho bên thứ ba (2 bên ngoài có workspace riêng là multi-tenant, dù không thu phí) |
| 1(b) | Không được bán / cấp phép thu phí / bán kèm sản phẩm khác |
| 1(c) | Không được bỏ hay sửa tên, LOGO, thông tin bản quyền hiện trong CLI và run report |
| Output | **Video mình tạo ra là của mình, không ràng buộc** (riêng output từ model bên thứ ba theo điều khoản của họ) |

→ Dùng cho studio của mình, kể cả kiếm tiền từ video, **không cần giấy phép thương mại**. Chỉ cấm bán lại chính Hypit.

## Hạn chế (từ người đã test)
- Chất lượng phụ thuộc nặng vào agent; chủ đề ít tính hội thoại thì kịch bản đọc ra "mùi AI", câu rời, logic nhảy.
- Hài và khâu polish cuối vẫn cần người.
- Thuần CLI + agent; muốn soi từng khung phải dùng app dựng khác.
- README **không có tài liệu cú pháp SVML**.
- Số liệu tiếp thị trong README (ví dụ "100M views") chưa kiểm chứng; chưa có bài review độc lập sâu nào.
- 27,9 N star / 3,2 K fork / 1.496 commit / 55 PR mở (04/11/2026), chưa có Release.

## Kết luận cho studio này
**Không thay được HyperFrames** cho việc chính: Hypit mạnh ở short-form talking-head / ranking / B-roll kiểu "clone video viral", còn 4 kênh hiện tại là **hoạt hình 2D có nhân vật riêng** (Milo/NOVA, TUE, MV anime) — đúng chỗ HyperFrames đang làm tốt và kiểm soát được từng khung.

**Hai chỗ nó có thể hữu ích thật:**
1. **Pipeline Shorts**: đang là điểm nghẽn (kho Shorts Himi cạn sau 06/11; Shorts gánh toàn bộ view của After AI). Cơ chế neo-theo-từ + phụ đề WhisperX đúng bài cho việc ra nhiều biến thể Short nhanh.
2. **Bản địa hoá**: After AI còn treo bản dịch es/pt/de/fr cho 6x-QGiyJvwk — Hypit có localization sẵn.

**Rủi ro chính sách phải cân:** "clone video mẫu" và "ra nhiều biến thể từ một composition" chạm đúng vùng YouTube gọi là *inauthentic content / mass-produced*. Nguyên tắc 5 của studio đã giới hạn 3 video dài/tuần/kênh chính vì lý do này. Nếu thử, chỉ dùng cho **Shorts cắt từ video gốc của mình**, tuyệt đối không clone video của kênh khác.

**Đề xuất:** chưa đưa vào quy trình. Nếu muốn thử, thử đúng một việc đo được: dựng 3 Short cho Himi (kho cạn 06/11) từ MV `j_-oxXtUTM8` đã có, so thời gian và chất lượng với cách HyperFrames hiện tại.
