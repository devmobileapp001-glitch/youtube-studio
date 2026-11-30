<!-- ngày: 2026-10-30 | loại: prompt thumbnail cho ChatGPT | nguồn: bible.md (tông tối), thumbnail hiện tại, khung hình từ 4 video | tags: Tuesday Glitch, thumbnail, ChatGPT, prompt | tóm tắt: prompt + ảnh tham chiếu để tạo lại thumbnail 4 video Tuesday Glitch bằng ChatGPT (mỗi video 3 phương án A/B/C để A/B test) -->
# Tạo lại thumbnail Tuesday Glitch bằng ChatGPT

## Cách dùng
1. Với **mỗi phương án**, mở **một chat mới** trong ChatGPT.
2. Đính kèm ảnh:
   - Luôn đính kèm 2 ảnh nhân vật: `chung/tue-character-sheet.png` và `chung/tue-bieu-cam.png`.
   - Thêm 1–2 ảnh khung hình của video đó (thư mục `video-N/`), để ChatGPT giữ đúng bối cảnh và màu.
3. Dán nguyên khối prompt (tiếng Anh) của phương án đó.
4. Nếu chữ trên ảnh bị sai chính tả: bảo ChatGPT *"Same image, but with NO text at all"*. Gửi ảnh không chữ cho Claude, Claude sẽ chèn chữ bằng `scripts/thumbnail/chen_chu.py`.
5. Tải ảnh về (16:9), đặt tên `v<số video>-<A|B|C>.png` (ví dụ `v1-A.png`), bỏ vào thư mục `thumbnail-gpt/ket-qua/`. Claude sẽ đưa về 1280×720, kiểm tra ở cỡ nhỏ và tải lên Studio (A/B test khi kênh đã xác minh tính năng nâng cao).

## Quy tắc chung (đã có trong mọi prompt)
- **TUE** giữ đúng thiết kế: thân tím hình viên nhộng, mắt trắng to, lông mày đậm, áo hoodie vàng mù tạt mở khoá, cốc cà phê vàng. Nhân vật khác không bao giờ màu tím.
- **Tông tối** của kênh: đêm tím–xanh navy, 1 nguồn sáng ấm, viền sáng trên nhân vật. Không dùng pastel sáng.
- **Glitch** chỉ dùng 2 màu: xanh lơ `#00E5FF` + hồng `#FF2E88`, kiểu tách màu RGB, áp lên đúng 1 thứ bất thường.
- **Chữ:** 1–3 từ, chữ in đậm dạng hẹp, kết thúc bằng "?" hoặc ".", không lặp lại tiêu đề video.
- **Bố cục:** mặt TUE chiếm khoảng 1/2 khung, cảm xúc mạnh, đọc được ngay ở cỡ nhỏ.

**Khối mô tả phong cách** (đã nằm sẵn trong từng prompt, không cần dán thêm):
> Style: polished 2D vector cartoon with soft gradients and gentle cel shading, exactly like the attached character sheet and frames. Dark night palette: deep navy and violet (#070B1F to #3B2A63), one warm key light (#FFB347), cool moonlight rim (#9DB4FF), TUE has a warm rim light on the right and a lavender rim on the left. Glitch effects ONLY in cyan #00E5FF and hot pink #FF2E88 (RGB split). High contrast, very readable at small size, 16:9, no watermark, no logo.

---

## Video 1 · What If You Got $1 Every Time Someone Thought About You?
Thumbnail hiện tại: "ONLY 3?" + "$3" lớn. Ảnh tham chiếu: `video-1/khung-1.jpg` (cận mắt có "$1" trong đồng tử), `khung-2.jpg` (+$48,912 trên thành phố), `khung-3.jpg` (TUE trong phòng với các bong bóng "+$1").

### 1A · "+$48,912?" (con số lớn, tham vọng)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design: purple capsule body, big white eyes, thick dark eyebrows, mustard-yellow open hoodie, yellow coffee cup).

TUE fills the LEFT half, close-up from the chest up, jaw dropped, pupils tiny, eyebrows shot up, coffee cup tilting so coffee splashes out. Around him float a dozen small chat-bubble tags like "+$1", "lol fountain guy +$1", "who IS this +$1", glowing softly.

On the RIGHT, a huge glowing number "+$48,912" with a strong cyan/hot-pink RGB glitch split and a few horizontal glitch slices, slightly tilted, over a blurred night city skyline full of lit windows.

Text: no extra words besides the number.

Style: polished 2D vector cartoon with soft gradients and gentle cel shading, exactly like the attached character sheet and frames. Dark night palette: deep navy and violet, one warm key light, cool moonlight rim, TUE has a warm rim light on the right and a lavender rim on the left. Glitch effects ONLY in cyan #00E5FF and hot pink #FF2E88. High contrast, very readable at small size, no watermark, no logo.
```

### 1B · "9:00 PM." (bí ẩn, gợi twist mà không lộ)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

Night, cozy small apartment (bookshelf, framed portrait, plant, window with moon, floor lamp) like the attached frame. TUE on the RIGHT, medium close-up, holding a glowing phone with both hands, the phone light on his face, eyes wide and glossy, eyebrows tilted up with emotion. The phone screen shows a single line "+$1" glowing.

On the LEFT, a big round wall clock showing exactly 9:00, its hands with a subtle cyan/pink glitch edge.

Text top-left, big bold condensed white capitals with a dark outline: "9:00 PM."

Style: polished 2D vector cartoon with soft gradients, exactly like the attached sheet and frames. Dark night palette, one warm lamp light, cool moonlight. Glitch only in cyan #00E5FF and hot pink #FF2E88. Emotional, mysterious, cinematic shallow depth of field. No other text, no watermark.
```

### 1C · "WHO?" (tò mò)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

Extreme close-up of TUE's face filling 60% of the frame from the LEFT, one eyebrow raised, squinting suspiciously. In each pupil a tiny reflected "$1". Behind him, out of focus, a dark city at night with hundreds of tiny glowing "$1" lights rising toward him like fireflies.

On the RIGHT, one single glowing "$1" coin floating, with a cyan/hot-pink glitch split.

Text top-right, big bold condensed yellow capitals (#FFD04D) with a dark outline: "WHO?"

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Dark navy/violet night palette, warm rim light. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no watermark.
```

---

## Video 2 · What If You Knew the Exact Day You'd Meet Your Soulmate?
Thumbnail hiện tại: "10 YEARS?" + "3652". Ảnh tham chiếu: `video-2/khung-1.jpg` (TUE với số 3652 trên đầu), `khung-2.jpg` (người trên phố có số), `khung-3.jpg` (tiệm giặt, cả hai có số 1).

### 2A · "3,652 DAYS?" (sốc, con số lớn)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design: purple capsule body, big white eyes, thick dark eyebrows, mustard-yellow open hoodie, yellow coffee cup).

TUE on the LEFT half, close-up, devastated face: eyes half-closed, mouth a small "o", shoulders dropped, coffee cup hanging. Floating above his head, a glowing rounded badge with the number "3652" in white, with a cyan/hot-pink RGB glitch split.

Background: his dark apartment at night, wall clock, moonlit window, blurred.

Text on the RIGHT, big bold condensed yellow capitals (#FFD04D) with a dark outline: "10 YEARS?"

Style: polished 2D vector cartoon with soft gradients, exactly like the attached sheet and frames. Dark navy/violet night palette, one warm lamp, cool moonlight rim. Glitch only in cyan #00E5FF and hot pink #FF2E88. High contrast, readable at small size, no other text, no watermark.
```

### 2B · "ONE DAY LEFT." (hy vọng, lãng mạn)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

Inside a cozy laundromat at night ("SPIN & SIP" neon, row of washing machines with colorful clothes spinning) like the attached frame. TUE on the LEFT and a young woman character (pink skin tone, dark hair, teal sweater, NOT purple) on the RIGHT, both turning toward each other in surprise, cheeks blushing. Above each head floats a glowing rounded badge with the number "1", both glitching in cyan and hot pink, the two badges almost touching.

Text top-center, big bold condensed white capitals with a dark outline: "ONE DAY LEFT."

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Dark palette with warm laundromat light. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no watermark.
```

### 2C · "IT WENT UP?" (twist: con số không phải đếm ngược)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

TUE lying on a purple couch at night, phone in hand, looking up in panic at the number badge above his head that changed from "3652" (crossed out, small) to "4200" (big, glowing, cyan/hot-pink glitch split, with a red up arrow). TUE's face: eyes huge, eyebrows high, sweat drop.

Text on the RIGHT, big bold condensed yellow capitals (#FFD04D) with a dark outline: "IT WENT UP?"

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Dark navy/violet night palette, warm lamp, moonlight. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no watermark.
```

---

## Video 3 · What If You Could Trade Hours of Sleep for Money?
Thumbnail hiện tại: "SELL YOUR SLEEP?" + nút "+$100 / HOUR". Ảnh tham chiếu: `video-3/khung-1.jpg` (2 nút trên giường), `khung-2.jpg` (ngày 11, thực tại glitch), `khung-3.jpg` (4 giờ sáng, ông Oak).

### 3A · "$800 A NIGHT?" (tiền, cám dỗ)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design: purple capsule body, big white eyes, thick dark eyebrows, mustard-yellow open hoodie, yellow coffee cup).

TUE sitting up in bed at night on the LEFT, close-up, eyes wide open with dark under-eye bags, a wild tempted grin. Floating in the air above the bed: a big glowing hot-pink pill-shaped button "SELL 1 HOUR · +$100" and next to it a tiny pale-cyan button "GIVE 1 HOUR". Stacks of cash on the blanket.

Text on the RIGHT, big bold condensed yellow capitals (#FFD04D) with a dark outline: "$800 A NIGHT?"

Background: dark bedroom, wall clock at 12:00, moonlit window, warm bedside lamp. Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no watermark.
```

### 3B · "DAY 11." (hậu quả, thực tại glitch)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

TUE standing in his kitchen at 3 AM, exhausted and wired: huge bloodshot eyes, one eye twitching, hair-thin smile, holding his coffee cup upside down. The whole room is glitching around him: the fridge and the toaster split into cyan and hot-pink copies, horizontal glitch slices across the frame, a coffee mug inside an open sock drawer. A laptop on the counter shows an email "3:07 AM".

Text top-left, big bold condensed white capitals with a dark outline: "DAY 11."

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Dark palette, cold monitor light plus one warm lamp. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no watermark.
```

### 3C · "THE SMALL BUTTON." (cảm xúc, gợi kết)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

Night bedroom. TUE's hand (purple) reaching toward a TINY glowing pale-cyan button "GIVE 1 HOUR" in the foreground, sharp focus. Behind it, out of focus, the big hot-pink button "SELL 1 HOUR · +$100". TUE's face on the RIGHT, close-up, soft and thoughtful, warm lamp light on his cheek. Through the wall/door in the far background, a warm light under the neighbor's door "4C".

Text top-left, big bold condensed white capitals with a dark outline: "THE SMALL BUTTON."

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Dark navy/violet palette, one warm lamp. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no watermark.
```

---

## Video 4 · What If You Could See Which Friends Will Last 10 Years?
Chưa có thumbnail. Ảnh tham chiếu: `video-4/khung-1.jpg` (Dez với nhãn 0.2 ở quán diner), `khung-2.jpg` (Friendsgiving, nhãn thành "?"), `khung-3.jpg` (Marnie với nhãn 47.0).
Ảnh nhân vật phụ: `video-4/dez.jpg` (cận Dez, nhãn 0.1; Dez: da nâu, mũ len đen viền đỏ có quả bông đỏ, kính đen, áo flannel xanh lá).

### 4A · "0.2 YEARS?" (sốc: bạn thân sắp hết hạn)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design: purple capsule body, big white eyes, thick dark eyebrows, mustard-yellow open hoodie, yellow coffee cup) and his best friend DEZ from the attached frame (brown capsule body, black beanie with a red band and red pompom, black glasses, green flannel shirt — never purple).

Inside a retro diner at morning (booth, window, neon "OPEN" sign). DEZ on the RIGHT laughing, waving a fork. Floating beside DEZ's shoulder, a small dark rounded tag with a cyan outline reading "YRS LEFT" in small monospace letters and a big monospace number "0.2", glitching in cyan and hot pink. TUE on the LEFT in close-up, frozen in shock, coffee cup stopped halfway to his mouth, pupils tiny.

Text top-left, big bold condensed yellow capitals (#FFD04D) with a dark outline: "0.2 YEARS?"

Style: polished 2D vector cartoon with soft gradients, exactly like the attached sheet and frames. Dark palette with warm diner light. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no watermark.
```

### 4B · "47 YEARS." (hài: đồng nghiệp phiền sẽ ở bên bạn cả đời)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

Office at night. A coworker MARNIE (peach skin, big curly red-orange hair, teal cardigan, never purple) leans over the cubicle wall on the RIGHT, beaming, holding up a phone with a photo of an orange cat in a tiny striped sweater. A dark rounded tag with cyan outline floats beside her shoulder: small "YRS LEFT", big monospace "47.0", glitching cyan/pink. TUE on the LEFT, close-up, horrified, sweat drop, coffee cup trembling.

Text top-left, big bold condensed white capitals with a dark outline: "47 YEARS."

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Dark palette, warm desk lamp. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no watermark.
```

### 4C · "WOULD YOU LOOK?" (cảm xúc, câu hỏi cho người xem)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

Close-up of TUE on the LEFT, emotional, eyes glossy, small hopeful smile, holding a plastic cup at a cozy Friendsgiving in an apartment full of moving boxes, string lights and paper bunting. On the RIGHT, his best friend DEZ (brown capsule body, black beanie with red band and red pompom, black glasses, green flannel, never purple). Beside DEZ's shoulder the dark rounded tag "YRS LEFT" is shattering into cyan and hot-pink shards that re-form into a big glowing "?".

Text top-left, big bold condensed yellow capitals (#FFD04D) with a dark outline: "WOULD YOU LOOK?"

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Warm string-light glow over the dark palette. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no watermark.
```

---

## Gợi ý chọn
- Mỗi video tải lên 3 phương án A/B/C để YouTube A/B test (7–14 ngày, chọn theo thời gian xem).
- Chỉ kịp 1 ảnh: dùng **A**. Con số lạ kèm mặt sốc là công thức của các outlier what if.
- Video 4 là video tuần Lễ Tạ ơn: phương án C (Friendsgiving) hợp mùa, nên cho vào A/B test.

---

## Video 5 · What If Your Luck Doubled Every Day?
Ảnh tham chiếu:
- `video-5/khung-1.jpg`: đồng hồ may mắn ×536,870,912
- `video-5/khung-2.jpg`: Tue và Morris ở sảnh chung cư
- `video-5/khung-3.jpg`: cửa hàng đêm ngày 30
- `video-5/morris.jpg`: cận Morris

Không dùng chữ "POWERBALL", logo hay quả bóng đỏ trên thumbnail (lưu ý của kiểm duyệt).

### 5A · "×536,870,912" (con số khổng lồ)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design: purple capsule body, big white eyes, thick dark eyebrows, mustard-yellow open hoodie, yellow coffee cup).

TUE on the LEFT half, close-up from the chest up, face lit from below by a glowing chunky wristwatch on his raised purple wrist. Wild, greedy-but-scared grin, pupils tiny. The watch screen (dark navy, glowing cyan rim) reads "DAY 30" small and, floating huge above it with a strong cyan/hot-pink RGB glitch split, the number "×536,870,912".

Background: a dark night city street in light rain, blurred, with a warm streetlight. Behind TUE, small and out of focus, a soaked neighbor (beige capsule body, messy brown hair, beige trench coat, never purple) holding an umbrella that is flipping inside out.

Text: no extra words besides the number.

Style: polished 2D vector cartoon with soft gradients, exactly like the attached character sheet and frames. Dark navy/violet night palette, one warm key light, glitch only in cyan #00E5FF and hot pink #FF2E88. High contrast, readable at small size, no logo, no watermark.
```

### 5B · "HE PAYS." (twist, tò mò)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design) and his neighbor MORRIS from the attached frame (beige capsule body, messy brown hair, beige trench coat, never purple).

Split composition. LEFT: TUE in warm golden light, laughing, money and confetti falling around him, a four-leaf clover glowing. RIGHT: MORRIS in cold blue rain, soaked, a pigeon on his head, his umbrella inside out, keys falling down a grate. A jagged cyan/hot-pink glitch line divides the two halves, with tiny glowing particles flowing from MORRIS's side into TUE's side.

Text top-right, big bold condensed yellow capitals (#FFD04D) with a dark outline: "HE PAYS."

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no logo, no watermark.
```

### 5C · "DAY 30." (khoảnh khắc lựa chọn)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

Inside an empty convenience store at night. Extreme close-up: TUE's purple thumb flicking a shining silver quarter into the air, the coin frozen mid-spin with a cyan/hot-pink glitch trail. Behind, slightly out of focus, TUE's face looking up at the coin, tense, sweat drop. On the counter a torn lottery playslip (generic, no brand name). Through the rainy window in the far background, a lone man waits at a bus stop under a streetlight.

Text top-left, big bold condensed white capitals with a dark outline: "DAY 30."

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Dark palette, fluorescent store light plus rain. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no logo, no watermark.
```

---

## Video 6 · What If Every Lie You Told Came True?
Ảnh tham chiếu:
- `video-6/khung-1.jpg`: con dấu TRUE NOW
- `video-6/khung-2.jpg`: Tue với áo len con ngỗng
- `video-6/khung-3.jpg`: Uncle Ron và tiệc BBQ
- `video-6/priya.jpg`: cận Priya

Lưu ý: không để Tue khóc hay xám u ám, không chữ "I'm fine" (lộ twist).

### 6A · "TRUE NOW." (con dấu, tò mò)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design: purple capsule body, big white eyes, thick dark eyebrows, mustard-yellow open hoodie, yellow coffee cup).

TUE on the LEFT half, close-up from the chest up, shocked and delighted, wearing striped pajamas and holding a toothbrush, standing on a city sidewalk at dawn while commuters stare. A giant rubber stamp mark slammed across the right side of the frame reading "TRUE NOW ✓" in tall condensed letters inside a double border, with a strong cyan #00E5FF / hot pink #FF2E88 RGB glitch split.

A white speech bubble next to TUE: "I'm 5 minutes away."

Style: polished 2D vector cartoon with soft gradients, exactly like the attached sheet and frames. Dark navy/violet palette with warm dawn light. High contrast, readable at small size, no other text, no logo, no watermark.
```

### 6B · "NOW THERE'S A HORSE." (hài, triệu phú)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

A backyard BBQ at dusk with string lights. TUE in the CENTER-LEFT, sweating, wide-eyed, holding a phone that shows "$1,000,000.00". Behind him: a driverless red sports car (no logo), a brown horse, and next to the horse a tiny lawyer in a suit holding a briefcase. On the RIGHT, a loud uncle character (peach skin, gray beard, teal Hawaiian shirt with cream dots, sunglasses on his head, never purple, never yellow) with his jaw dropped, holding a plate of ribs. A big glitch stamp "TRUE NOW ✓" (cyan/pink split) slammed at an angle over the car.

Text top-right, big bold condensed yellow capitals (#FFD04D) with a dark outline: "NOW THERE'S A HORSE."

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Warm string-light glow over the dark palette. No other text, no logo, no watermark.
```

### 6C · "ONE LIE COSTS EVERYTHING." (bí ẩn, gợi twist mà không lộ)
```
Create a 16:9 YouTube thumbnail using the attached character TUE (keep exactly the same design).

Office party, confetti falling, coworkers cheering in full bright color in the background. TUE in the foreground on the RIGHT, close-up, the only thing in the frame that is slightly faded and desaturated (soft lavender-gray, NOT sad, just quietly blank, a polite small smile). Dozens of tiny faded rubber-stamp marks "TRUE NOW ✓" scattered across his hoodie like stickers. One small cyan/pink glitch flicker on his hand.

Text top-left, big bold condensed white capitals with a dark outline: "ONE LIE COSTS EVERYTHING."

Style: polished 2D vector cartoon, exactly like the attached sheet and frames. Glitch only in cyan #00E5FF and hot pink #FF2E88. No other text, no logo, no watermark.
```
