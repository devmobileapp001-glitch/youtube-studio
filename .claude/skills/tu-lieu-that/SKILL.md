---
name: tu-lieu-that
description: Tìm, tải và chèn xen kẽ hình ảnh/video tư liệu THẬT có giấy phép rõ ràng (Pexels, Wikimedia Commons CC0/public domain) làm minh chứng (b-roll) cho video kênh vàng bạc Que Soi Vàng Bạc, dùng xen với phong cách sticker + biểu đồ hiện tại. Dùng khi người dùng muốn "thêm hình/video thật", "cào tư liệu trên mạng làm evidence cho kịch bản", "chèn footage thật xen kẽ", hoặc gõ /tu-lieu-that <video>.
---

# Tư liệu thật xen kẽ vào video vàng bạc

Mục tiêu: những chỗ kịch bản nhắc vật thể/địa điểm thật (thỏi vàng, tiệm vàng, tàu chở dầu, tiền, Cục Dự trữ Liên bang, kho vàng...) thì chèn 3–4 giây ảnh/video thật, rồi quay lại cảnh sticker/biểu đồ. Không thay phong cách hiện tại.

## Luật bắt buộc (đọc trước khi tải)
1. **Chỉ dùng nguồn có giấy phép rõ**: video Pexels (Pexels License), ảnh/video Wikimedia Commons **chỉ CC0 / public domain / công chức Mỹ**. CC-BY chỉ khi ghi nguồn trong mô tả. Xem `references/nguon-hop-phap.md`.
2. **Không bao giờ** lấy: footage/ảnh từ báo, đài truyền hình, bảng giá, Getty/Shutterstock, YouTube, Facebook, TikTok; không dùng yt-dlp. Footage tin tức bị Content ID/bản quyền và có thể làm kênh mất kiếm tiền. Đây là luật của Studio (CLAUDE.md).
3. **Không vượt chống bot**: gặp 403/captcha thì dừng nguồn đó, đổi nguồn. Không giả User-Agent trình duyệt, không giải captcha.
4. **Không giả sự kiện thật**: cảnh tàu, chiến sự, ngân hàng chỉ là minh họa chung. **Không gắn chữ hay nhãn nào lên hình** (người dùng yêu cầu 08/12/2026); phần "chỉ minh họa" ghi trong mô tả video. Không để lời đọc nói "đây là cảnh ... ngày ...". Không dùng cảnh thương vong, tàu cháy, quân sự.
5. **Không người thật nhận diện được** (chính trị gia, CEO, người nổi tiếng); tránh mặt người rõ nét. Bàn tay, lưng người, đám đông xa thì được.
6. **Không màn hình giá/biểu đồ giả** (màn hình chứng khoán/crypto trong stock): số trên đó sẽ bị hiểu là dữ liệu thật. Bỏ clip có chữ, logo, thương hiệu đọc được.
7. Mỗi tư liệu dùng **một lần trong một video**, ghi vào `channels/vang-bac/tu-lieu-that/nguon.csv` (file, mô tả, nguồn, URL, giấy phép).
8. Mô tả video thêm dòng: "Hình ảnh tư liệu: Pexels, Wikimedia Commons (CC0/Public domain)." và vẫn bật nhãn nội dung tổng hợp.

## Thư viện
`channels/vang-bac/tu-lieu-that/` → `video/` (mp4 1080p30, không tiếng, ≤9 giây), `anh/` (jpg ≤2400 px), `nguon.csv`.
Danh sách đề xuất đã soạn sẵn trong `scripts/manifest-mau.json` (16 video Pexels + 9 ảnh Commons).

## Quy trình
1. **Bảng "câu → tư liệu"**: đọc `lines.py` của video, chọn 5–8 chỗ (xem `references/goi-y-theo-chu-de.md`). Mỗi chỗ 2,5–4 giây; không đặt hai đoạn tư liệu liền nhau; mở đầu và kết giữ phong cách cũ.
2. **Tìm và tải** (chỉ khi người dùng đồng ý tải; nói rõ số file và tổng dung lượng dự kiến):
   - Commons: `~/lemo-opuscar/.venv/bin/python .claude/skills/tu-lieu-that/scripts/tim_anh.py "gold bars" ...` (API công khai, lọc giấy phép).
   - Pexels: lấy slug/ID từ trang tìm kiếm bằng Safari (`scripts/safari/safari_read.sh` với JS liệt kê `a[href^="/video/"]`), rồi tải bằng `https://www.pexels.com/download/video/<ID>/` (chuyển hướng sang CDN, `curl -L` chạy được).
   - Tải hàng loạt: `~/lemo-opuscar/.venv/bin/python .claude/skills/tu-lieu-that/scripts/tai_tu_lieu.py <manifest.json>` (tự cắt 9 giây, bỏ tiếng, cắt 16:9 1080p, ghi nguon.csv).
3. **Soát từng tư liệu** bằng ảnh ghép khung (giây 1, 4, 8): đúng nội dung tên gọi? có chữ/logo/mặt người/màn hình giá? Loại bỏ nếu có.
4. **Trích khung vào video**: `ffmpeg -i video/<tên>.mp4 -vf fps=30 <film>/clips/real-<tên>/f_%03d.jpg` rồi thêm vào `clips.js` (`CLIPN["real-<tên>"]=N`). Ảnh tĩnh: dùng `references/engine-overlay.js` (Ken Burns).
5. **Chèn vào engine** theo `references/engine-overlay.js`: khai báo mảng `REAL=[{id,off,dur,k,label}]`, hook trong `draw()` để vẽ tư liệu thay cảnh trong khoảng thời gian đó, có chỉnh màu nhẹ cho hợp tông, không vẽ nhãn chữ. Phụ đề và giọng đọc giữ nguyên, nên không phải tạo lại giọng.
6. **Soát khung** quanh mỗi đoạn chèn (trước, giữa, sau), chữ phụ đề không bị che. Render bằng `core/render/video.mjs` + `mux.sh` như thường; xuất bản mới (v+1), giữ bản cũ.
7. **Ghi lại**: `INDEX.md`, `nguon.csv`, `ghi-chu.md` của video, mô tả video, `knowledge/quyet-dinh.md`.

## Đừng làm
- Tải trước khi người dùng đồng ý; tải số lượng lớn vượt nhu cầu.
- Cắt đoạn dài từ phim/tin; chỉ dùng clip stock ≤9 giây.
- Để tư liệu thật chiếm quá ~35% thời lượng; đây chỉ là minh chứng xen kẽ.
