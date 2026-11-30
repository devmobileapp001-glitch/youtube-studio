---
name: dang
description: Đăng video/bài lên YouTube (Data API) và Facebook Page (Graph API) bằng công cụ scripts/dang. Dùng khi người dùng gõ /dang, hoặc nói "đăng ... qua API", "đăng bằng công cụ đăng", "đăng lên kênh/Page ..." kèm video và kênh cụ thể.
---

# /dang — đăng video/bài qua API chính thức

Cú pháp gợi ý: `/dang <file hoặc thư mục video> <kênh YT và/hoặc Page FB> [giờ hẹn VN "YYYY-MM-DD HH:MM" | ngay]`

Chạy bằng `cd ~/youtube-studio && .venv-dang/bin/python scripts/dang/<script> ...`. Hướng dẫn đầy đủ + bảng kênh: `scripts/dang/HUONG_DAN.md`.

## Bảng tra
| Kênh YouTube | --account | --channel |
|---|---|---|
| After AI | afterai | UCec_PRa-ZCf1SoGpgAkVwdw |
| Tuesday Glitch | tuesday | UCUJHQS9E72jRfeXWFN_Aj4g |
| Himi Music | himi | UCh5HlLhWwlo95rSdcLrRxfw |
| PantheonIF | pantheon | UCeEorTOEdliU7A9CzlakQ_A |
| AI Vision Shorts | aivision | UCMJ_nrmjQmLYCwUNqRKkZMg |
| The Quiet Within | quiet | UCkFzRLmbvzgbnUIGSyh8xCw |
| GTA POV | gtapov | UCVJ3J8izAbpNii8SHdIPCJg |

Facebook Page (`--page`): "AI Vision Shorts", "Đạo Hữu Tu Tiên" (xem `fb_post.py pages`).

## Quy trình (không bỏ bước)
1. **Đủ thông tin chưa?** Cần: file, đích (kênh/Page), giờ (hẹn hay ngay), tiêu đề + mô tả + tag (lấy từ `videos/<slug>/upload.md` hoặc hồ sơ kênh nếu có; nội dung lên kênh viết tiếng Anh Mỹ). Thiếu cái nào thì hỏi, không đoán kênh.
2. **Kiểm tra quy tắc** (CLAUDE.md): tối đa 3 video dài/tuần/kênh; không đăng lại cùng video trên nhiều kênh YouTube; nội dung AI → thêm `--ai`; luôn "not made for kids" (script đã đặt sẵn).
3. **Chạy thử** với `--dry-run`, cho người dùng xem bảng: đích, tiêu đề, mô tả rút gọn, tag, giờ hẹn VN, quyền riêng tư.
4. **Chỉ đăng thật khi người dùng trả lời "đăng"/đồng ý rõ ràng** cho đúng lần này (quy tắc [[khong-tu-dang-video]]).
5. Đăng:
   - YouTube: `yt_upload.py upload --account <a> --channel <UC..> --file <mp4> --title "..." --desc-file <txt> --tags "a,b" [--publish-at "YYYY-MM-DD HH:MM"] [--thumb jpg] [--ai]`
   - FB video: `fb_post.py video --page "<Page>" --file <mp4> --title "..." --message "..." [--publish-at ...]`
   - FB Reels (dọc, ngắn): `fb_post.py reel --page "<Page>" --file <mp4> --message "..."`
   - FB bài/ảnh: `fb_post.py text|photo ...`
6. **Báo lại** ID/link, rồi ghi vào `videos/log.md` (hoặc log của kênh, vd. `ai-vision-shorts/schedule-log.md`) và `INDEX.md` nếu có file mới.

## Định dạng metadata để người dùng dễ sao chép
- Khi liệt kê gói đăng cho nhiều video, mỗi video phải có đủ **Tiêu đề**, **Mô tả đầy đủ**, **Hashtag** và **Tags YouTube**; không bắt người dùng ghép phần dùng chung từ câu trả lời khác.
- Đặt toàn bộ danh sách trong một khối văn bản dễ sao chép, mỗi video có nhãn rõ ràng và nội dung riêng.
- Hashtag phải có dấu `#` trước từng từ (ví dụ `#AIFashion #AILookbook`). Không gọi tags YouTube là hashtag: tags YouTube là các cụm từ phân cách bằng dấu phẩy, không có `#`.
- Không tự thêm `#Shorts` vào tiêu đề hoặc hashtag trừ khi người dùng yêu cầu.
- Nếu người dùng yêu cầu “list ra lại”, xuất trọn bộ từng video theo định dạng trên, không chỉ phần bổ sung.

## Lỗi thường gặp
- "Chưa đăng nhập" / token hết hạn (app Google đang Testing → 7 ngày, lần đầu 2026-11-26): chạy `yt_upload.py login --account <a>` chạy nền, người dùng chọn đúng kênh; kiểm tra tên kênh in ra, sai thì xoá token và làm lại.
- Video API bị khoá **Riêng tư** (project chưa audit): báo người dùng; đổi công khai tay trong Studio hoặc dùng `scripts/safari/studio_upload.py`.
- Hạn mức YouTube ~6 video/ngày.
- FB lỗi token: Graph API Explorer → Generate Access Token → người dùng tự chạy `fb_post.py setup` trong Terminal (nhập ẩn, không dán khoá vào chat).
