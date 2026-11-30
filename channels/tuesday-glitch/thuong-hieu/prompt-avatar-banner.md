<!-- ngày: 2026-10-29 | loại: prompt ảnh | nguồn: channels/tuesday-glitch/bible.md | tags: Tuesday Glitch, avatar, banner, prompt | tóm tắt: prompt tiếng Anh để tạo lại avatar và banner Tuesday Glitch bằng công cụ tạo ảnh (Flow/Gemini, Midjourney, GPT Image, Ideogram) -->
# Prompt tạo lại avatar và banner: Tuesday Glitch

Dùng được cho Google Flow (Gemini/Imagen), Midjourney, GPT Image, Ideogram. Bản đang dùng trên kênh (vẽ bằng code): `avatar-800.png`, `banner-2560x1440.jpg`. Nên đính kèm `avatar-800.png` làm ảnh tham chiếu để giữ đúng nhân vật.

## Mô tả nhân vật (dán vào đầu mọi prompt)
```
TUE: a cute but grown-up flat 2D cartoon character shaped like a tall rounded bean (capsule shape, height 1.5x width), solid violet purple #7B4DFF, no arms or legs visible, two large white oval eyes with big black pupils and small white highlights, thick dark-indigo #2A1460 eyebrows, a small dark-indigo mouth. Clean vector style, smooth flat colors, no outlines, no texture, soft subtle shadow.
```

## Avatar (1:1, xuất 800×800)
```
[CHARACTER DESCRIPTION]
Square YouTube profile picture. TUE centered, face filling the upper-middle of the frame, looking slightly to the side with a curious, half-surprised expression, one eyebrow raised. A subtle RGB glitch effect on the character's edges: thin cyan #00E5FF offset on the left, thin hot pink #FF2E88 offset on the right, like a chromatic aberration glitch. Background: smooth vertical gradient from pastel mint #BFE9E0 at the top to warm cream #F6E7C8 at the bottom. Nothing else in the frame. Keep the important face area inside the central circle, because the image will be cropped into a circle. No text, no logo, no watermark, no border.
```
Kiểm tra: khuôn mặt phải nằm trong hình tròn ở giữa; nhìn rõ ở cỡ 48×48.

## Banner (16:9, xuất 2560×1440)
```
[CHARACTER DESCRIPTION]
Wide YouTube channel banner, 16:9. A calm pastel cartoon street: pastel mint #BFE9E0 sky fading to cream #F6E7C8, sandy ground #E6C9A0 along the bottom quarter, simple rounded rectangular buildings in mint, powder blue and peach on the far left and far right edges. TUE stands on the left side of the CENTER area, holding a small mustard-yellow #FFC93C coffee cup, friendly half-smile. The middle of the image to the right of TUE is clean empty sky for a title. One small glitch detail: a few pixels near TUE split into cyan #00E5FF and pink #FF2E88. Flat 2D vector style, soft light, uncluttered. No text, no logo, no watermark.
```
Sau khi tạo:
1. Đưa ảnh về đúng 2560×1440.
2. Chèn chữ vào **vùng an toàn ở giữa** (1546×423, tức x 507–2053, y 508–931):
   - Dòng 1: **TUESDAY GLITCH**, chữ đen đậm (font Anton/Impact), lệch màu xanh lơ/hồng 4–6 px.
   - Dòng 2: *Animated What If stories · New every week*, màu `#2A1460`.
   Công cụ tạo ảnh hay viết sai chữ, nên chèn chữ sau là chắc nhất.
3. Kiểm tra: nhân vật và chữ nằm trọn trong vùng an toàn, vì trên điện thoại chỉ hiện phần giữa.

## Nếu muốn công cụ tạo ảnh viết chữ luôn (Ideogram, GPT Image)
Thêm vào cuối prompt banner:
```
In the empty center area, the title "TUESDAY GLITCH" in heavy black condensed sans-serif capitals with a slight cyan and pink chromatic glitch offset, and below it the smaller line "Animated What If stories · New every week" in dark indigo. Keep all text and the character inside the central horizontal band (middle 60% width, middle 30% height).
```

## Lưu ý
- Ảnh từ Google Flow có biểu tượng ✦ Gemini ở góc: không xoá, không che (quy định của studio).
- Không dùng màu cam (của After AI), không nền tối.
- Giữ nhân vật giống avatar hiện tại để người xem nhận ra kênh.
