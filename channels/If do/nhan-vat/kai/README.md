---
ngày: 2026-12-08
loại: thiết kế nhân vật
nguồn: engine dung-phim-toon-threejs (u8, tỷ lệ v8)
tags: [nhan-vat, kai, toc-trang, anime, threejs]
tóm tắt: KAI — nhân vật chính tóc trắng 2 mái kiểu anime, mắt xanh ngọc sắc, áo khoác than chì + khăn đỏ
---
# KAI — nhân vật chính (bản 1, 08/12/2026)

Dùng trong phim: `import { KAI } from '/youtube-studio/channels/If do/nhan-vat/kai/kai-gioi-thieu.js'` rồi `S.person({ ...KAI })`.

| Phần | Thiết kế | Tham số |
|---|---|---|
| Tóc | Trắng ánh lam, 2 mái rẽ ngôi giữa, mái rèm ôm mặt, lọn mai dài, gáy nhọn hất, 1 sợi ahoge | `style: 'anime2mai'`, `hair: 0xe9efff`, `hairGlow: 0.32` |
| Mắt | Hạnh nhân xếch, tròng xanh ngọc chuyển sắc, 2 đốm sáng, mi trên vuốt đuôi, mày sắc, không má hồng | `faceStyle: { sharp: true, iris: '#22c7da', blush: false }` |
| Áo | Áo khoác than chì có khoá kéo bạc, cổ tay xanh ngọc | `shirt: 0x2b3040`, `zipper: 0x9aa3b5`, `cuff: 0x22c3d2` |
| Khăn | Khăn đỏ quấn cổ, nút bên trái, 2 đuôi bay theo gió (`p.wind` 0–1) | `scarf: 0xd8342f` |
| Quần/giày | Quần xanh đen, tất xanh ngọc, giày trắng | `pants: 0x1c2130`, `sock: 0x22c3d2`, `shoe: 0xf2f2f5` |

Tham số mặt thêm: `squint`, `browIn`, `look`, `smile`, `open` (chớp).
Không mượn thiết kế nhân vật anime có sẵn (không bịt mắt, không cổ áo cao đen).

## File
- `kai-gioi-thieu.js`: phim giới thiệu khung ngang 16:9, 19 giây, 10 shot
- `kai-gioi-thieu-v1.mp4`: 1920×1080, 30 fps (bản chép ở ~/Downloads)
- `kai-gioi-thieu.duyet.md` / `-duyet.jpg`: kiểm duyệt: 0 lỗi; 16 cảnh báo "bối cảnh thưa" là trời ở các shot góc thấp, giữ lại có chủ ý

## Bản 2 tóc + nét mực (08/12/2026)
- Tóc vẽ lại: 33 lọn thuôn nhọn, mỗi lọn có mã phụ riêng → viền mực liền ở mọi mép lọn; mái rèm nằm TRÊN lớp đỉnh (không cắt nhau thành nét răng cưa); gáy 2 tầng gai hất ra; 1 sợi rủ giữa trán; ahoge 2 sợi
- Chi tiết bằng texture: sợi tóc mảnh dọc lọn, chân lọn và mặt trong tím nhạt, dải bóng sáng
- Nét mực: siêu lấy mẫu ×3 (`studio.ss: 3`), nét nhân vật mảnh dần khi ở xa, nét lọn tóc mảnh hơn nét viền ngoài, sửa viền ngoài bị mờ khi nền là trời xa
- Video: `kai-gioi-thieu-v2.mp4` (v1 giữ nguyên)

## Bản 3 tóc gọn (09/12/2026)
- Ngắn gọn hơn: tóc mai, hai bên, gáy rút ngắn (ngọn hai bên dừng ngang gò má, gáy gai ngắn)
- Mái trước: 3 mũi nhọn mỗi bên, vòm cong từ ngôi giữa ra thái dương, ngọn dừng ngay trên mày (lộ mắt), thêm 1 sợi mảnh lớp trên và 1 sợi ngắn lệch giữa trán
- Video: `kai-gioi-thieu-v3.mp4` (v1, v2 giữ nguyên)

## Bản 4: đuôi tóc + đầu nhỏ 10% (09/12/2026)
- Đuôi tóc buộc thấp ở gáy: dây buộc xanh ngọc có hạt, 5 lọn gom lại rủ xuống lưng, ngọn tách nhọn, đung đưa theo gió (`tail: { len: 1.25, tie: 0x22c3d2 }`)
- Đầu nhỏ hơn 10% (`headK: 0.9`, chỉ riêng KAI; tỷ lệ v8 chung giữ nguyên)
- Video: `kai-gioi-thieu-v4.mp4`

## Bản 5: mắt to tròn + phông Codex (09/12/2026)
- Mắt cute: bầu dục đứng, tròng xanh ngọc lớn chuyển sắc, 3 đốm sáng, mi trên dày + 2 sợi mi vểnh (`faceStyle.cute`)
- Phông xa vẽ bằng Codex: `bo-canh/lang-hoang-hon.png` (đồi, làng xa, cầu đá, cối xay gió, trời hoàng hôn) bọc 360° quanh cảnh
- Video: `kai-gioi-thieu-v5.mp4`

## Bản 6: mắt lạnh lùng (09/12/2026)
- Người dùng chê mắt cute (bản 5) quá nữ tính → đổi sang `faceStyle.cool`: tròng to xanh ngọc nhưng mí trên phẳng, nặng, sụp che khoảng 1/3 tròng, có bóng mí đổ xuống; đuôi mắt nhọn hơi xếch; 1 đốm sáng nhỏ; mày thẳng, thấp, sát mắt; miệng gần như thẳng (chỉ nhếch khi `smirk`)
- Tham số: `lid` (0–0,5, mặc định 0,3) độ sụp mí; `squint`, `browIn`
- Video: `kai-gioi-thieu-v6.mp4`
