<!-- ngày: 2026-11-25 | loại: mục lục bộ công cụ kênh | nguồn: gom từ kit, nhan-vat, skill, research | tags: PantheonIF, bộ công cụ, skill, kit, nhân vật | tóm tắt: một chỗ chứa mọi thứ để làm video PantheonIF: skill kịch bản, kit dựng phim, thiết kế nhân vật, tài liệu phong cách -->

# PantheonIF · Bộ công cụ kênh

Mọi thứ cần để làm một video PantheonIF đều nằm trong thư mục này.

| Thư mục | Nội dung | Dùng khi |
|---|---|---|
| `skill/kich-ban-pantheon/` | Skill viết kịch bản phong cách riêng "Every power comes with fine print": `SKILL.md`, `references/phong-cach.md` (giọng kể, 6 dấu hiệu, dàn nhân vật, câu cửa miệng), `dan-bai.md` (9 nhịp), `checklist.md` (thang 20 điểm), `vi-du.md` | gõ `/kich-ban-pantheon <ý tưởng>` |
| [Component Canvas 2.5D](component-25d/index.mjs) · [Skill](skill/pantheon-component-25d/SKILL.md) | 12 góc bối cảnh, vật liệu nội thất, dàn phụ và dữ liệu mẫu. | Dùng `$pantheon-component-25d` để lắp tài sản vào cảnh mới. |
| `skill/channel-pantheonif/` | Skill mở hồ sơ kênh và Studio | gõ `/channel-pantheonif [việc]` |
| `kit/` | Bộ dựng phim vẽ sẵn: nhân vật (Bo + dàn Max/June/Mom/Tanner + quần chúng), 63 đồ vật, 9 bối cảnh, hiệu ứng, máy quay. Quy tắc ở `kit/README.md`, ảnh xem nhanh ở `kit/catalog/img/` | dựng phim: `sh kit/new-film.sh <thư mục phim>` |
| `nhan-vat/bo/` | Thiết kế Bo đã chốt (áo varsity, 25/11): `README.md`, `stick.js`, bảng thiết kế, video chuẩn, các bản cũ | khi cần xem hoặc so chuẩn Bo |
| `tai-lieu/kich-ban-doi-thu/` | Phân tích 5 kịch bản đối thủ + phụ đề sạch | khi viết hoặc sửa kịch bản |
| `tai-lieu/phan-tich-cach-ve-zqQZXZ-eUnE/` | Phân tích cách vẽ 2D trông như 3D (video mẫu) | khi thêm đồ vật hoặc bối cảnh vào kit |
| `tai-lieu/bai-hoc-tranh-flop.md` | 7 luật chống ý tưởng bão hòa | trước khi chọn ý tưởng |

## Quy trình một video
1. Chọn ý tưởng: tra bão hòa theo `tai-lieu/bai-hoc-tranh-flop.md`.
2. Viết kịch bản bằng `/kich-ban-pantheon`. Có 2 điểm dừng: bạn duyệt hợp đồng và góp twist; sau khi kiểm duyệt PASS thì bạn đọc to và duyệt kịch bản.
3. Dựng phim: `sh kit/new-film.sh ../videos/<slug>/film`, ghép cảnh theo `kit/README.md`.
4. Đóng gói và đăng: dùng `/dang`, rồi `/chan-doan` sau 48 giờ.

## Ghi chú kỹ thuật
- **Đổi tên thư mục (25/11/2026):** thư mục kênh đổi từ `channels/himi-game` sang `channels/pantheonif`. Tên cũ vẫn là lối tắt (symlink) trỏ về đây, nên đường dẫn cũ trong các video cũ không hỏng.
- **Lối tắt vẫn dùng được:**
  - `channels/pantheonif/kit` và `channels/pantheonif/nhan-vat` trỏ vào thư mục này.
  - `skill/*` là lối tắt tới `.claude/skills/*`. Skill thật phải nằm trong `.claude/skills/` thì lệnh `/…` mới chạy, nên sửa ở đâu cũng là sửa cùng một file.
- Skill mở kênh đổi tên từ `/channel-himigame` thành `/channel-pantheonif`.
