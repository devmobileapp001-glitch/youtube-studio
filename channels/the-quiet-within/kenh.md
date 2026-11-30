<!-- ngày: 2026-11-17 | loại: hồ sơ kênh | nguồn: người dùng chốt 17/11 + trang công khai YouTube | tags: The Quiet Within, tâm lý học, podcast, kênh thứ 5 | tóm tắt: Kênh thứ 5 của Studio: podcast/video tâm lý, tiếng Anh Mỹ, khán giả Âu–Mỹ; chưa đọc được Studio -->
# The Quiet Within

| | |
|---|---|
| Tên kênh | The Quiet Within |
| ID kênh | `UCkFzRLmbvzgbnUIGSyh8xCw` |
| Studio | https://studio.youtube.com/channel/UCkFzRLmbvzgbnUIGSyh8xCw (trình duyệt trong app báo 403: tài khoản Google đang đăng nhập ở đó không có quyền; chưa biết `authuser` trong Safari, cần biết trước khi tải video lên bằng `studio_upload.py`) |
| Ngôn ngữ nội dung | Tiếng Anh Mỹ |
| Khán giả | Âu–Mỹ |
| Chốt | 17/11/2026 (người dùng) |

## Hướng nội dung (từ các video đã làm, chưa có số liệu kênh)
Tâm lý học, phát triển bản thân, suy ngẫm; giọng trầm ấm, êm, nhiều hy vọng, có hành động cụ thể, không hù dọa. Hình thức: video giọng đọc + slide ảnh (podcast).
- Đã làm: `videos/overthinking-at-night/` (Why Your Brain Won't Shut Off at Night). Xem `upload.md`.
- Đang phân tích: giá trị bản thân (`research/tu-khoa/2026-11-17-gia-tri-ban-than.md`).

## Phong cách sản xuất đã dùng
- Kịch bản tiếng Anh ~7–9 phút (~146 từ/phút ở giọng Riko).
- Giọng: Google AI Studio (Gemini TTS), giọng **Riko**, phong cách "Warm, deep, soothing male podcast narrator…". Cần người dùng đồng ý trước khi tải file.
- Ảnh: Codex CLI (`codex exec`, ảnh 16:9), người chỉ thấy từ phía sau/bóng, không chữ, không logo.
- Thumbnail: ảnh nền không chữ + chữ trắng/vàng viền đen ghi bằng PIL; thumbnail hiện 3 giây đầu video rồi chữ mờ đi.
- Dựng: ffmpeg (Ken Burns, chuyển mờ, sóng âm nhỏ ở dưới, không icon/khung), xuất `yuv420p` để QuickTime mở được.
- Tiêu đề/thumbnail theo `knowledge/dong-goi-yeu-to-de-xuat.md`.

## Quy tắc riêng
- Nội dung sức khỏe tinh thần: không chẩn đoán, không hứa chữa, disclaimer đầu và cuối, nêu số điện thoại hỗ trợ khủng hoảng (US: 988) trong mô tả.
- Bật nhãn nội dung tổng hợp (giọng AI + ảnh AI); "No, it's not made for kids".
- Người dùng đã chọn (13/11) **không** thêm đóng góp cá nhân cho video overthinking; kiểm duyệt xếp rủi ro inauthentic mức cao. Hỏi lại mỗi video mới.

## Việc còn dở
- Chưa đọc được số liệu kênh (cần đăng nhập đúng tài khoản trong Safari).
- Chưa có `doi-thu.md`.
- Video overthinking: kịch bản chưa kiểm duyệt lần 2; chưa đăng.

## Kho ý tưởng video sau (lưu 2026-11-18, chưa tra số tìm kiếm, chưa kiểm duyệt)
Nguồn đầy đủ: `research/tu-khoa/2026-11-18-y-tuong-tam-ly-gay-to-mo.md` và `research/tu-khoa/2026-11-18-y-tuong-video-tiep-theo-the-quiet-within.md`.
Ưu tiên (tò mò, nhiều người gặp): 1) Why Do You Stay Up Late When You're Exhausted 2) Why Do You Feel Empty After Getting What You Wanted 3) Why Does Your Brain Replay Embarrassing Moments at Night 4) Why Does Time Feel Faster as You Get Older 5) Why Do You Miss Times That Weren't Even Good 6) Why Are You Tired Even When You Did Nothing.
Dự phòng (nối self-worth): Why Is It So Hard to Say No (And What Can Help); Why Do You Feel Guilty When You Rest; Why Do We Compare Ourselves to Others; Why Do You Procrastinate (It's Not Laziness); Why Can You Feel Lonely Around People; Burnout or Just Tired: How to Tell.
Trước khi làm: nghiên cứu đối thủ, kiểm duyệt khái niệm, người dùng thêm phần riêng, đổi khuôn so với self-worth.

- 2026-11-22: TẠM DỪNG ngách podcast (xem knowledge/quyet-dinh.md). Không sản xuất thêm cho đến khi người dùng chọn hướng mới.
