---
ngày: 2026-11-19
loại: hướng dẫn công cụ
nguồn: YouTube Data API v3, Facebook Graph API (tài liệu chính thức)
tags: dang-video, youtube-api, facebook-api, tu-dong
tóm tắt: Cách cài đặt 1 lần và dùng yt_upload.py / fb_post.py để tự động đăng lên YouTube và Facebook Page, miễn phí.
---

# Tự động đăng lên YouTube + Facebook (API chính thức, miễn phí)

Thay cho Linkme (đã gỡ 19/11/2026: gói free chỉ 10 bài/tháng, video tối đa 3 phút).
Thư viện nằm trong venv `~/youtube-studio/.venv-dang`. Thông tin đăng nhập lưu ở `~/.config/youtube-studio/` (quyền 600, không nằm trong thư mục dự án).

> Quy tắc: chỉ đăng khi người dùng nêu đích danh video + kênh. Mặc định YouTube = Riêng tư; luôn `--dry-run` trước.

## A. YouTube: cài 1 lần (~10 phút)

1. Vào https://console.cloud.google.com → tạo project mới (vd. `studio-uploader`).
2. **APIs & Services → Library** → bật **YouTube Data API v3**.
3. **OAuth consent screen**: User type = External, điền tên app + email; mục **Test users** thêm Gmail sở hữu các kênh.
   - Để ở chế độ *Testing* thì token hết hạn sau 7 ngày (phải `login` lại). Bấm **Publish app** để token dùng lâu dài (không cần Google duyệt vì chỉ mình bạn dùng; khi đăng nhập sẽ thấy cảnh báo "chưa xác minh" → Nâng cao → Tiếp tục).
4. **Credentials → Create credentials → OAuth client ID → Desktop app** → tải file JSON, đổi tên và đặt vào:
   `~/.config/youtube-studio/client_secret.json`
5. Đăng nhập từng kênh (mở trình duyệt, chọn đúng tài khoản/kênh Brand):
   ```
   cd ~/youtube-studio
   .venv-dang/bin/python scripts/dang/yt_upload.py login --account afterai
   .venv-dang/bin/python scripts/dang/yt_upload.py login --account tuesday
   ```

### ⚠️ Giới hạn quan trọng
- **Project chưa audit → mọi video tải bằng API bị khoá ở chế độ Riêng tư** (chính sách YouTube từ 2020). Gỡ bằng cách nộp đơn **YouTube API Services Audit** (miễn phí): https://support.google.com/youtube/contact/yt_api_form . Trong lúc chờ, dùng `scripts/safari/studio_upload.py`, hoặc tải bằng API rồi vào Studio đổi chế độ tay.
- Hạn mức miễn phí: 10.000 điểm/ngày, mỗi lần tải video tốn ~1.600 → khoảng **6 video/ngày**.

### Dùng
```
.venv-dang/bin/python scripts/dang/yt_upload.py upload --account afterai --channel UCxxxx \
  --file videos/<slug>/final.mp4 --title "..." --desc-file videos/<slug>/desc.txt \
  --tags "ai,future of work" --publish-at "2026-11-25 21:00" --thumb thumb.jpg --ai --dry-run
```
Bỏ `--dry-run` để đăng thật. Luôn "not made for kids". `--ai` = khai báo nội dung tổng hợp. Danh mục mặc định 1 (Film & Animation).

## B. Facebook Page: cài 1 lần (~10 phút)

1. Vào https://developers.facebook.com → **My Apps → Create App** → loại **Business** (hoặc "Other → Business").
2. Trong app: **App settings → Basic** → chép **App ID** và **App Secret**.
3. Mở **Graph API Explorer** (Tools → Graph API Explorer) → chọn app vừa tạo → **User Token** → thêm quyền:
   `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `publish_video`
   → **Generate Access Token** → chọn các Page muốn đăng → chép token.
4. Chạy (nhập bằng ô ẩn, không lưu vào lịch sử shell):
   ```
   .venv-dang/bin/python scripts/dang/fb_post.py setup
   ```
   Script đổi sang token Page **không hết hạn** và lưu ở `~/.config/youtube-studio/fb_pages.json`.
5. App để chế độ *Development* vẫn đăng được lên Page mà bạn là quản trị viên, không cần Meta duyệt.

### Dùng
```
fb_post.py pages
fb_post.py text  --page "Tên Page" --message "..." --link https://youtu.be/xxx
fb_post.py photo --page "Tên Page" --file anh.jpg --message "..."
fb_post.py video --page "Tên Page" --file v.mp4 --title "..." --message "..." --publish-at "2026-11-25 21:00"
fb_post.py reel  --page "Tên Page" --file short.mp4 --message "..."
```
(chạy bằng `.venv-dang/bin/python scripts/dang/fb_post.py ...`; thêm `--dry-run` để thử)

## Có bị coi là bot không?
Không. Đây là kênh đăng chính thức mà Buffer/Hootsuite cũng dùng. YouTube/Facebook phạt **nội dung** hàng loạt, lặp lại (inauthentic/reused content), không phạt cách tải lên. Vẫn giữ quy tắc: tối đa 3 video dài/tuần/kênh, không đăng lại cùng video trên nhiều kênh YouTube.

## Trạng thái cài đặt (cập nhật 2026-11-19)
- Google Cloud project: **AppStoryAudio** (`appstory-510014`), app OAuth `studio-uploader` (External, **Testing** → token hết hạn sau 7 ngày, chạy lại `login`), OAuth client Desktop `studio-uploader-desktop`.
- Test user: Gmail chính của người dùng.
- Đã đăng nhập: `--account afterai` → After AI (UCec_PRa-ZCf1SoGpgAkVwdw).
- Chưa làm: điền Branding + Publish app; nộp đơn audit API (video API đang bị khoá Riêng tư); các kênh Himi Music, Tuesday Glitch, PantheonIF; Facebook.

### Kênh đã kết nối (2026-11-19)
| --account | Kênh | Channel ID |
|---|---|---|
| afterai | After AI | UCec_PRa-ZCf1SoGpgAkVwdw |
| tuesday | Tuesday Glitch | UCUJHQS9E72jRfeXWFN_Aj4g |
| himi | Himi Music | UCh5HlLhWwlo95rSdcLrRxfw |
| pantheon | PantheonIF | UCeEorTOEdliU7A9CzlakQ_A |
| aivision | AI Vision Shorts | UCMJ_nrmjQmLYCwUNqRKkZMg |
| quiet | The Quiet Within | UCkFzRLmbvzgbnUIGSyh8xCw |
| auraapp | AuraApp (@AuraApp-z2n, kết nối 2026-11-21) | UCnbl3Pu9sUz5S1sJ03yLKqA |
| gtapov | GTA POV (@GTAPOV-n3z, kết nối 2026-11-23) | UCVJ3J8izAbpNii8SHdIPCJg |
Test users: 4 Gmail. App đang Testing → token hết hạn sau 7 ngày (đăng nhập lại từng kênh).

### Facebook đã kết nối (2026-11-19)
- App Meta: `studio-uploader` (ID 2344271666341132, chế độ Development, use case "Quản lý mọi thứ trên Trang"), Graph API v27.0.
- Quyền: pages_show_list, pages_read_engagement, pages_manage_posts.
- Page: **Đạo Hữu Tu Tiên** (id 1226607667212940) và **AI Vision Shorts** (id 1510197035500902, tạo 2026-11-19, ghép với kênh YouTube AI Vision Shorts): token Page, không hết hạn (expires_at = 0).
- Thêm Page khác: Graph API Explorer → Generate Access Token → tích thêm Page → chạy lại `fb_post.py setup`.
