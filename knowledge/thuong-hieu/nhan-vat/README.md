<!-- ngày: 2026-10-28 | loại: thiết kế nhân vật (chuẩn) | nguồn: 2 character sheet người dùng tạo (Downloads/New Folder With Items 4) | tags: After AI, Milo, NOVA, character sheet, thương hiệu | tóm tắt: bản thiết kế CHUẨN của Milo và NOVA từ 28/10/2026; mọi video, thumbnail, prompt sau này vẽ theo 2 sheet này -->
# Thiết kế nhân vật chuẩn: Milo và NOVA

**Từ 28/10/2026, đây là thiết kế chuẩn** (người dùng chốt). Thay cho bản stickman tay que dùng trong video 6x-QGiyJvwk và glnDekiUTEc.
Mọi video, thumbnail, prompt Veo/Flow và rig hoạt hình phải vẽ theo 2 sheet này. Khi tạo ảnh AI: **luôn đính kèm sheet tương ứng làm ảnh tham chiếu**.

| File | Nội dung |
|---|---|
| `milo-character-sheet.png` (.webp gốc) | Milo: trước, 3/4, nghiêng, sau, toàn thân; vui, ngạc nhiên, lo lắng, suy nghĩ, vẫy tay |
| `nova-character-sheet.png` (.webp gốc) | NOVA: trước, 3/4, nghiêng, sau; vui, ngạc nhiên, tò mò, buồn; toàn thân vẫy tay |

## Milo (con người)
| Bộ phận | Thiết kế | Màu (lấy từ sheet) |
|---|---|---|
| Đầu | Tròn to (kiểu chibi, đầu lớn hơn thân), không tóc, không tai; mũi chỉ thấy ở góc nghiêng | Da kem `#FEE8C9` |
| Mắt | To, đen bóng, 2 đốm sáng trắng (1 lớn, 1 nhỏ); quầng mắt xám nhạt bên dưới | Đen + trắng |
| Lông mày | Ngắn, cong, màu nâu đậm | `#3B281C` |
| Miệng | Nét cong nhỏ; khi vui há miệng có lưỡi hồng | Đen |
| Áo | Áo len cổ tròn xanh navy, tay dài, có nếp | `#1E2447` |
| Phụ kiện | Dây đeo thẻ xanh dương + thẻ nhân viên trắng xám trước ngực | Dây `#2F5FD0` (xấp xỉ) |
| Quần, giày | Quần jeans xanh, giày đen | `#2B4D7D`, `#20212C` |
| Tay | Bàn tay tròn màu da (có ngón khi vẫy, chống cằm) | — |
| Nét vẽ | Viền đen đậm, đều, bo tròn; tô phẳng, bóng đổ nhẹ | — |
| Biểu cảm có sẵn | Vui (mắt lấp lánh sao), ngạc nhiên (miệng chữ O), lo lắng (lông mày nhíu, nếp trán), suy nghĩ (tay chống cằm), vẫy tay | — |

## NOVA (AI)
| Bộ phận | Thiết kế | Màu (lấy từ sheet) |
|---|---|---|
| Đầu | Vuông bo góc lớn, vỏ cam bóng; 2 "tai" tròn màu đen xám hai bên; ăng-ten đen mảnh lệch phải, đầu bóng tròn vàng | Cam `#FD8D1D`, tai `#24232C`, bóng `#FDDD24` |
| Mặt | Màn hình đen bo góc chiếm gần hết mặt trước | `#201721` |
| Mắt, miệng | Mắt tròn phát sáng vàng, miệng nét cong vàng phát sáng | Vàng `#FDE14F` |
| Thân | Thân cam tròn, cổ và các khớp (vai, khuỷu, gối) màu đen xám; tay chân từng đoạn cam | Cam + khớp `#282A3B` |
| Tay | Bàn tay đen xám, 3 ngón tròn | — |
| Nét vẽ | Viền đen đậm như Milo; tô phẳng, có vệt bóng nhẹ trên vỏ | — |
| Biểu cảm có sẵn | Vui (mắt cười ^^ + miệng há), ngạc nhiên (mắt to + miệng O), tò mò (mắt có đốm sáng, đầu nghiêng), buồn (lông mày xệ, mắt rưng) | — |

**Lưu ý màu:** sheet dùng cam `#FD8D1D` và mắt vàng, khác bản cũ (`#FF5A1F`, mắt cam). Từ nay màu nhấn của kênh theo sheet: **cam `#FD8D1D`**, ánh sáng mắt NOVA **vàng `#FDE14F`**.

## Khối prompt cố định (dán vào mọi prompt ảnh/video)
```
REFERENCE: Match the attached character sheets exactly (same proportions, colors, line weight, face design). Cute flat 2D cartoon with thick clean black outlines, soft flat shading. Not 3D, not realistic.

MILO: a cute chibi-style cartoon office worker with a very large perfectly round bald head (no hair, no ears), cream skin, big glossy black eyes with two white sparkle highlights and soft grey under-eye shadows, short curved dark-brown eyebrows, a small curved smile, wearing a dark navy crewneck sweater, a blue lanyard with a white ID badge, blue jeans and black shoes, round cream hands.

NOVA: a cute cartoon robot with a large rounded-square glossy orange head, round dark-grey ear pods on both sides, a thin black antenna with a yellow ball tilted to one side, a black rounded screen face showing glowing yellow round eyes and a glowing yellow curved smile, a round orange body with dark-grey neck and joints, segmented orange arms and legs, dark-grey three-finger hands.
```

## Khi dựng hoạt hình bằng code (HyperFrames)
Rig hiện tại (`videos/what-if-ai-took-your-job/film/src/rig.js`) vẽ bản cũ (tay que). Video sau phải vẽ lại rig theo sheet: Milo có áo len tay dài, bàn tay tròn, quần jeans, giày; mắt bóng 2 đốm sáng, lông mày nâu. NOVA có tai tròn, khớp đen xám, tay chân từng đoạn, mắt và miệng vàng, ăng-ten lệch.

## Cập nhật 28/10/2026 (người dùng yêu cầu): khớp tay chân Milo + NOVA tay chân ngắn
- **Milo:** tay có **khuỷu**, chân có **đầu gối** để cử chỉ và dáng đi nhịp nhàng hơn. Rig: `#id-foreL/foreR` (cẳng tay), `#id-shinL/shinR` (cẳng chân).
- **NOVA:** tay chân **ngắn, đơn giản, dễ thương**:
  - tay là 1 đoạn ngắn có bàn tay tròn
  - chân là 2 khúc ngắn có bàn chân tròn màu xám đen
  - **thân nhỏ hơn đầu** (đầu 220×174, thân 108×112)
  - **hai tay đối xứng**: gõ phím dùng `R.novaType` (2 tay cùng góc, cùng biên độ)
  - không còn tay chân dài nhiều khớp như sheet gốc
  - Đầu, mặt, tai, ăng-ten giữ nguyên.
- Khi tạo ảnh bằng AI theo sheet gốc, thêm vào prompt NOVA: "short stubby simple arms and legs, cute".
- Rig chuẩn: `.claude/skills/dung-phim-afterai/mau/rig.js` + `rig_extra.js`.

## Milo nhìn nghiêng (28/10/2026, người dùng yêu cầu)
- Khi đi sang trái hoặc phải: dùng `R.miloSide(id, "right" | "left")`.
- Mặt nghiêng: 1 mắt to bóng có đốm sáng, lông mày nâu, mũi gồ nhẹ (đúng sheet: mũi chỉ thấy ở góc nghiêng), miệng lệch về phía trước, má hồng.
- Thân hẹp hơn, thẻ đeo lệch ra mép trước.
- Tay chân gần và xa (xa tối màu), giày hướng về phía trước.
- Đi bằng `R.walkSide`.
