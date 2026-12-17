<!-- ngày: 2026-11-01 | loại: ngôn ngữ hình ảnh + character sheet + công thức vẽ tướng | nguồn: videos/terrifying-lore/brief.md, kenh.md, .claude/skills/dung-phim-tuesday/SKILL.md (pipeline rig SVG/GSAP) | tags: HimiGame, LoL lore, hoạt hình 2D, branding, narrator, Wick, vẽ lại tướng, SVG rig | tóm tắt: hệ hình ảnh "thư viện đêm + nến" cho HimiGame — bảng màu 2 nguồn sáng (nến ấm vs ánh ma lạnh), narrator Wick (thực tập sinh thư viện), công thức silhouette-first vẽ lại 12 tướng LoL không chạm asset Riot -->

# HimiGame — Phong cách hình ảnh (định vị hoạt hình 2D lore LoL)

> Kênh này KHÔNG dùng Milo/NOVA, không màu cam After AI, không nhân vật TUE của Tuesday Glitch. Chỉ tái dùng **kiến trúc kỹ thuật** rig SVG/GSAP + HyperFrames của pipeline Tuesday (`.claude/skills/dung-phim-tuesday/`). Mọi nhân vật LoL **tự vẽ lại** — không trace splash art, không model/asset/logo Riot (brief mục 6).

---

## 1. Ngôn ngữ hình ảnh của kênh

### 1.1 Ý tưởng lõi: "Thư viện lúc 2 giờ sáng"

Toàn kênh diễn ra trong một không gian duy nhất có thể tái dùng vô hạn: **thư viện lưu trữ cổ về đêm** (gọi chung là *the Archive* — không dùng tên riêng của Riot làm tên bối cảnh). Narrator ngồi đọc dưới ánh nến; mỗi tướng xuất hiện trong **"trang sách sống"** — trang giấy da phát sáng lạnh, bóng của câu chuyện tràn ra ngoài mép trang vào thư viện. Thiết bị này:
- Giải quyết kinh dị không gore: cái đáng sợ là **bóng tràn ra khỏi trang**, không phải hình cận cảnh.
- SVG-friendly: mỗi mục lore = 1 "trang" tự chứa, bối cảnh thư viện dùng chung.
- Shorts-friendly: trang sách dựng đứng vừa khít khung dọc.

### 1.2 Bảng màu — quy tắc "2 nguồn sáng"

Thế giới có đúng **2 loại ánh sáng** mang nghĩa đối lập:
- **Nến (ấm)** = narrator, an toàn, hài → mọi khoảnh khắc xả áp tắm trong màu này.
- **Ánh ma (lạnh)** = trang sách / tướng / nguy hiểm → leo thang kinh dị bằng cách cho màu lạnh **lấn dần** màu ấm qua 10 mục; mục 10 (Fiddlesticks) nến chỉ còn một đốm.

| Vai trò | Tên | Hex | Dùng cho |
|---|---|---|---|
| Nền sâu nhất | Mực đêm | `#0D1118` | nền khung hình, bóng đổ, silhouette tướng |
| Nền phụ | Gỗ kệ sách | `#1E2630` | kệ sách, bàn, kiến trúc thư viện |
| Trung gian | Sương đá | `#39465A` | lớp giữa, sách xa, sương |
| Giấy da | Parchment | `#E9D9AE` | trang sách, giấy tờ, da mặt narrator (biến thể `#F2E6C4`) |
| Da sách / mực nâu | Sepia | `#A98C5F` | bìa sách, nét vẽ trên trang, khung trang |
| **Nhấn ẤM (duy nhất)** | Lửa nến | `#FFAE34` | ngọn nến, quầng sáng narrator, chữ nhấn; lõi lửa `#FFE3A1` |
| **Nhấn LẠNH** | Ánh ma | `#5FD6C4` | phát sáng của trang sống, hồn, đèn lồng Thresh, mắt ma |
| Nhấn hiếm (≤5% khung) | Mắt đỏ | `#E8453C` | CHỈ mắt/lõi năng lượng của Warwick, Fiddlesticks, Elise; không bao giờ làm màu nền |

Quy tắc cứng:
- Mỗi khung hình: tối đa **nền tối + giấy da + 1 nguồn ấm + 1 nguồn lạnh**. Không thêm màu thứ ba rực rỡ.
- Không dùng cam `#FF6B2B` (After AI), không dùng bảng pastel/glitch RGB (Tuesday Glitch).
- Mỗi tướng được cấp tối đa **1 màu riêng phụ** (xem mục 3) và màu đó chỉ sống bên trong/quanh trang sách của tướng đó.

### 1.3 Ánh sáng

- **Một nguồn sáng chính mỗi cảnh**, hướng rõ (nến từ dưới-trước với narrator; ánh ma từ trong trang với tướng). Ánh sáng từ dưới lên = tín hiệu "sắp đáng sợ".
- Vignette tối ở 4 góc mọi khung (một lớp radial-gradient SVG dùng chung, opacity 0.35).
- Silhouette là công cụ chủ lực: tướng xuất hiện **tối trên nền sáng lạnh** hoặc **viền sáng (rim light) trên nền đen** — không bao giờ sáng đều toàn thân.
- Leo thang theo video (khớp leo thang nhạc trong brief mục 3): mục 1–3 nến sáng rõ; mục 4–6 ánh ma bắt đầu hắt lên mặt narrator; mục 7–9 nến lụi dần; mục 10 gần như chỉ còn ánh ma + 1 đốm lửa.

### 1.4 Texture (giữ SVG nhẹ)

- Hình khối **phẳng, dứt khoát**, không tỉa chi tiết; gradient chỉ cho nguồn sáng (quầng nến, phát sáng trang).
- Chất giấy: **1 lớp noise/grain mờ dùng chung** (SVG `feTurbulence` render sẵn thành PNG 512px lặp, opacity 0.05–0.08) phủ toàn khung — tạo cảm giác giấy da mà không tốn hiệu năng.
- Mép trang sách răng cưa nhẹ (path gấp khúc), vết mực loang (blob đen đơn giản) làm đạo cụ chuyển cảnh.
- Hình minh họa *bên trong* trang sách vẽ kiểu "mực trên giấy da": nét sepia 1 màu + mảng đen, như tranh khắc gỗ tối giản.

### 1.5 Tỷ lệ nhân vật

- **Narrator (Wick): chibi 3 đầu** — đầu to, thân ngắn, tay ngắn áo dài. Dễ rig, dễ thương, làm van xả hài.
- **Tướng LoL: bán thực 5–6 đầu** (hoặc to hơn, tràn khung) — tương phản tỷ lệ là công cụ kinh dị chính: tướng luôn **lớn hơn khung trang chứa nó**, như thể trang sách không giữ nổi.
- Tướng không cần mặt chi tiết: ưu tiên dáng + 2–3 đặc điểm khóa + mắt phát sáng.

### 1.6 Khung hình 16:9 và vùng an toàn dọc 9:16

Render chuẩn 1920×1080. Vì mỗi mục lore phải tự đứng được ở Shorts dọc (brief mục 3):

- **Vùng an toàn dọc = cột giữa 608px** (x từ 656 đến 1264 — đúng tỉ lệ 9:16 của chiều cao 1080). Mọi thứ *bắt buộc hiểu được*: trang sách, tướng, mặt narrator, chữ — nằm trong cột này.
- **Vùng khuyến nghị 900px giữa** (x 510–1410): hành động chính không ra ngoài vùng này.
- Hai bên rìa 16:9 chỉ chứa **không khí**: kệ sách, bóng, sương, nến phụ — mất đi không mất nghĩa.
- Bố cục chuẩn mỗi mục lore (dọc hóa được ngay): **trang sách/tướng chiếm nửa trên cột giữa, narrator + bàn nến chiếm nửa dưới** — cắt dọc là có sẵn composition "tướng đè lên đầu narrator".
- Chữ (tên tướng, "tội danh" 1 dòng): đặt trong cột 608px, cỡ tối thiểu 54px tại 1080p, màu `#E9D9AE` hoặc `#FFAE34`, không viền cầu vồng.
- Shorts dựng theo kiểu mk_shorts (nền mờ + crop giữa) vẫn đạt, nhưng ưu tiên cảnh đã tuân thủ cột giữa để crop thẳng không cần nền mờ.

---

## 2. Character sheet narrator — **WICK**

### 2.1 Hồ sơ

- **Tên làm việc: Wick** (tim nến — tên gọi được trên màn hình, dễ nhớ với khán giả Âu–Mỹ, không đụng trademark).
- Vai: **thực tập sinh không lương của the Archive**, nhận việc "tóm tắt 20 năm lore giúp mọi người" và càng đọc càng hối hận (brief mục 5a). Không phải chiến binh, không phải gamer — chỉ là người *đọc* và phản ứng với văn bản.
- Tính cách hình ảnh: cố tỏ ra chuyên nghiệp trong một cơ thể đang muốn bỏ chạy.

### 2.2 Ngoại hình (mô tả chuẩn, dùng nhất quán mọi cảnh)

- Chibi 3 đầu, dáng tròn mềm.
- **Áo choàng học giả quá khổ** màu xanh xám `#2B3850`, tay áo dài trùm quá bàn tay (chỉ ló đầu ngón khi lật trang), gấu áo chạm đất.
- **Nến nhỏ gắn trên vành mũ chụp** (mũ học giả mềm sụp xuống, màu sepia `#A98C5F`) — ngọn lửa `#FFAE34` là "nhân vật phụ": phản ứng theo cảm xúc (xem rig).
- Da màu giấy `#F2E6C4`, **quầng mắt** xám tím nhạt `#8A7F93` đậm dần qua video.
- Mắt to tròn, đồng tử lớn; không mũi hoặc mũi chấm; miệng nét đơn.
- Khăn quàng mỏng màu `#FFAE34` (điểm ấm duy nhất trên người — nhận diện thương hiệu, trùng màu nhấn kênh).
- Đạo cụ cố định: **quyển sách khổ lớn** bìa sepia + bút lông gài sau tai + chồng bookmark nhét túi áo.
- Cấm: vũ khí, giáp, biểu tượng/phù hiệu giống Riot.

### 2.3 6 pose/biểu cảm chuẩn (theo cung bậc video)

| # | Tên | Dùng ở | Mắt/mày | Thân + nến |
|---|---|---|---|---|
| P1 | **Chuyên nghiệp** | hook, mục 1–2 | mắt mở vừa, mày ngang, miệng mím tự tin | ngồi thẳng, bút giơ lên; lửa nến đứng yên, sáng |
| P2 | **Nghi ngờ** | mục 3–4 | một mày nhướn, đồng tử liếc xuống trang | người ngả ra sau khỏi sách 10°, một tay áo che miệng; lửa nghiêng nhẹ |
| P3 | **Hoảng** | mục 5–7 | mắt tròn tối đa, đồng tử co nhỏ, mày dựng | hai tay áo ghì mép sách, vai rụt lên tai; lửa giật phần phật, quầng sáng co lại |
| P4 | **Đã thấy quá nhiều** | mục 8–10 | mí sụp nửa mắt, nhìn xuyên qua máy quay (thousand-yard stare), quầng mắt đậm nhất | lưng còng, tay áo buông thõng, trang sách tự lật; lửa chỉ còn đốm xanh lét |
| P5 | **"Just one more"** (bị cuốn) | twist mục 11 | mắt mở to nhưng *phản chiếu ánh ma lạnh* `#5FD6C4`, không chớp | người đổ về phía trang sách, mũi gần chạm giấy; lửa nến đổi màu lạnh — tín hiệu nguy |
| P6 | **Giả vờ bình thường** | CTA sau cắt đen | cười cứng, một mí giật, giọt mồ hôi | ngồi thẳng quá mức, sách đóng giấu sau lưng, tay áo vẫy chào máy quay; lửa đã sáng ấm lại nhưng *hơi run* |

### 2.4 Quy tắc rig SVG (tái dùng kiến trúc rig TUE, vẽ mới hoàn toàn)

Mô hình group SVG + GSAP, pivot đặt tại khớp, API kiểu `WICK(tl, p)` tương tự `TUE(tl, p)` trong `mau/src/rig_lib.js`:

Khớp bắt buộc:
- `#armF` / `#armS` (tay trước/sau): pivot vai + **khuỷu** — đủ cho động tác chủ lực *lật trang* (vai −15°→+25°, khuỷu bù ngược), chỉ tay, che miệng, vẫy.
- `#head`: nghiêng ±12°, gật; kéo theo mũ + nến.
- `#eyeL/R`: `#pupil` (offset nhìn 4 hướng), `#lid` (độ sụp 0–100% — tham số quan trọng nhất của Wick: phân biệt P1/P4), blink 120ms.
- `#browL/R`: translate-y + rotate ±20° (P2 lệch một bên).
- `#mouth`: 5 state swap — mím / nói (3 khẩu hình đủ) / há hốc O / nét run lượn sóng / cười cứng.
- `#flame` (ngọn nến trên mũ): scale-flicker loop riêng + tham số `mood` (đứng yên / nghiêng / giật / đốm lụi / đổi màu lạnh) + bán kính quầng sáng. **Lửa là kênh cảm xúc thứ hai, luôn khớp với pose.**
- `#book`: 2–3 trang rời để tween lật; trang "sống" có lớp glow `#5FD6C4` bật/tắt.
- Phụ: `#sweat` (giọt mồ hôi bật/tắt), `#scarf` đuôi khăn phất nhẹ theo gió.

Lưu ý nhất quán (học từ pipeline Tuesday):
- Nến gắn **lệch một bên mũ (bên trái màn hình)** — lật rig (scaleX −1) sẽ lộ; quy ước Wick mặc định quay mặt sang phải, cần quay trái thì vẽ góc nghiêng riêng, không lật.
- Thử rig bằng 1 cảnh xếp pose P1–P6 cạnh nhau, snapshot soát màu/khớp trước khi dựng cảnh thật (như bước 5 skill Tuesday).
- Không tween ở vị trí âm (lỗi khung trắng đã biết của pipeline).

---

## 3. Công thức vẽ lại 10 tướng LoL theo phong cách kênh

### 3.1 Nguyên tắc chung (bắt buộc, theo brief mục 6)

1. **Silhouette-first:** khán giả nhận ra tướng qua **dáng tổng thể + 2–3 đặc điểm khóa**, KHÔNG sao chép trang phục/hoa văn/skin của Riot. Test: tô đen toàn thân — vẫn đoán được tên ⇒ đạt. Không trace splash art, không logo, không chữ Riot.
2. **Mỗi tướng sống trong "trang sách sống":** xuất hiện như hình mực-trên-giấy-da trong trang Wick đang đọc → trang phát sáng `#5FD6C4` → **bóng/khói của tướng tràn ra ngoài mép trang** vào thư viện ở đỉnh kinh dị. Tướng không bao giờ "đứng cạnh" Wick như người thật — luôn qua trang sách, bóng đổ, hoặc phản chiếu.
3. **Kinh dị bằng ánh sáng + bố cục + thông tin, không gore:** luật thay thế — máu me ⇒ bóng trên tường, tiếng ngoài khung + lửa nến giật, mảng đen nuốt dần nguồn sáng, hàng silhouette lặp lại (quy mô nạn nhân), hoặc phản ứng của Wick. Bạo lực luôn **ngoài khung hoặc dưới dạng bóng 2 lớp**.
4. **Giới hạn màu:** thân tướng = silhouette `#0D1118` + nét sepia; mỗi tướng được đúng **1 màu phát sáng riêng** (ghi dưới). Mắt đỏ `#E8453C` chỉ dành cho 3 tướng được đánh dấu.
5. **SVG đơn giản:** mỗi tướng ≤ 12 shape chính, khớp rig tối thiểu (thứ cần cử động ghi ở từng mục). Chi tiết gợi bằng 1 nét, không tỉa.

### 3.2 Từng tướng (thứ tự theo brief mục 2)

| # | Tướng | 2–3 đặc điểm khóa (giữ) | Màu riêng | Khoảnh khắc rùng rợn bằng bóng/ánh sáng (không gore) | Khớp rig cần |
|---|---|---|---|---|---|
| 1 | **Urgot** | Khối thân khổng lồ hình quả lê lật ngược; **5–6 chân máy nhọn** kiểu cua; ống khói/ống xả sau lưng | xám thép lạnh `#7B8794` | Cửa nhà ngục là **khe sáng dọc duy nhất**; hàng silhouette người đi vào khe sáng, không ai đi ra; "cối xay" = **bóng bánh răng quay trên tường** + hơi nước + lửa nến Wick rung theo nhịp máy. Gag "HR": trang sách đóng dấu mực ĐẠT/LOẠI | chân máy nhịp bước, bóng bánh răng quay |
| 2 | **Elise** | Nửa trên dáng người mảnh quý tộc; **4 chân nhện cong mọc từ lưng**; cụm nhiều mắt nhỏ sáng trên trán | đỏ mắt `#E8453C` (hiếm) | Phòng tiệc nến ấm → **bóng đổ trên sàn hiện mạng nhện** trước khi người nhìn thấy nhện; đoàn tín đồ silhouette bước về phía quầng sáng đẹp; thần nhện = **chỉ 2 mắt khổng lồ** bật sáng trong mảng đen cuối trang. Sơ đồ "đa cấp" vẽ thành mạng nhện trên giấy | 4 chân nhện gập, cụm mắt bật sáng lần lượt |
| 3 | **Tahm Kench** | **Miệng cá trê rộng quá khổ** chiếm nửa thân; mũ chóp nhỏ lịch thiệp lệch trên đầu; bụng tròn áo khoác dài | vàng đục sông `#C9A84C` | Bến sông sương mù; miệng mở thành **ô cửa sáng ấm mời gọi** (đánh lừa bằng chính màu "an toàn" của kênh — lần duy nhất màu ấm là bẫy); nạn nhân silhouette **tự bước vào** quầng sáng, miệng khép = tắt đèn. Không răng cắn, không nhai | hàm mở/khép, mũ nghiêng chào |
| 4 | **Renata Glasc** | Dáng vest công sở sắc cạnh, vai nhọn; **một cánh tay máy vàng kim** dài quá gối; tóc vấn cao gọn | xanh hóa chất `#8FD14F` (chỉ khí ga) | Kinh dị doanh nghiệp = **cái bắt tay**: khi bà bắt tay đối tác, **bóng của bà nuốt trọn bóng họ** trên sàn; phòng họp mờ khí xanh từ ống thông gió; hàng "cộng sự" ngồi thẳng tăm tắp, mắt không chớp. Gag LinkedIn: trang sách thành đơn "chương trình trung thành bắt buộc" | tay máy duỗi/bắt, lớp bóng sàn morph |
| 5 | **Warwick** (+ Singed) | Lưng gù sói khổng lồ; **lõi bơm hóa chất phát sáng giữa ngực**; vuốt kim loại | đỏ lõi `#E8453C` + hơi xanh lab `#5FD6C4` | ĐỈNH GIỮA VIDEO. Phòng lab chỉ thấy **silhouette bàn mổ + bóng gầy của Singed (kính tròn lóe sáng)** — toàn bộ "quá trình" là bóng trên tấm rèm + nhịp lõi ngực sáng/tắt như nhịp tim. Khoảnh khắc người: Warwick nhìn vũng nước/kính — **phản chiếu là khuôn mặt người**, giơ vuốt chạm rồi mặt nước gợn tan. Không máu | lõi ngực pulse, đầu cúi/ngẩng, phản chiếu fade |
| 6 | **Jhin** | **Mặt nạ trắng trơn 4 góc nhọn**; dáng vũ công mảnh, một tay giơ kiểu nhạc trưởng; **vai pháo lệch một bên** | trắng sân khấu `#F4EFE4` + hoa `#E8453C` cách điệu | Mọi thứ **xếp bộ 4**: 4 ngọn nến, 4 cột sáng, 4 nhịp nhạc; "tác phẩm" = **tableau silhouette sau màn sân khấu** phủ hoa cách điệu (hoa thay máu — hoa nở ra từ bóng, đẹp đến khó chịu); spotlight tròn duy nhất, Jhin cúi chào trong đó. Chi tiết nhà nước bảo kê: bàn tay silhouette đóng dấu "THẢ" lên trang | tay nhạc trưởng, 4 đèn bật lần lượt, hoa nở từ bóng |
| 7 | **Nocturne** | **Không có chân — thân tan thành khói kéo dài**; 2 lưỡi dao cong thay tay; **mắt khe trắng** không đồng tử | trắng mắt `#EDEFF2` trên khói đen | Phòng ngủ đêm; **bóng dưới gầm giường dài ra** theo từng lần chớp mắt của nhân vật trang sách; hắn chỉ hiện trong **gương/cửa sổ phản chiếu**, quay lại thì không có gì; giấc mơ = trang-trong-trang tối dần. Gag espresso đặt TRƯỚC đoạn này, không sau | khói trail loop, bóng stretch, mắt khe mở |
| 8 | **Thresh** | **Đèn lồng xích** (đạo cụ định danh — vẽ kiểu đèn lồng giấy lạ hóa, không copy mẫu Riot); đầu khối sọ có **sừng cong + lửa xanh rỗng trong sọ**; áo choàng quản ngục lơ lửng | xanh ma `#5FD6C4` (chuẩn kênh) | Toàn cảnh chỉ sáng bằng **đèn lồng** — trong kính đèn, các **mặt người đơn nét xoáy chậm** (linh hồn = hình mực, không mặt thật); sự kiên nhẫn = hắn đứng yên ngoài cửa sổ một ngôi nhà trong khi **lá rụng → tuyết → lá** (năm tháng trôi), đèn không tắt. Gag subscription của Wick chen đúng sau cảnh này | đèn lồng đung đưa, mặt xoáy trong kính, mùa đổi sau cửa sổ |
| 9 | **Mordekaiser** | **Giáp khối hộp khổng lồ choán khung**; khe mắt ngang phát sáng duy nhất trên mũ trùm kín; **chùy to quá khổ** chống đất | xanh u linh `#49E0B0` (biến thể lạnh) | Máy quay góc **thấp hết cỡ** — hắn không vừa trang sách, trang chỉ chứa từ ngực xuống; cõi chết = **các hàng silhouette quỳ kéo dài tới đường chân trời** dưới bầu trời không sao; nhịp kinh dị: Wick lật sang trang sau để thoát — **trang sau vẫn là hắn, gần hơn** | khe mắt sáng dần, chùy nện (rung khung), hàng quỳ parallax |
| 10 | **Fiddlesticks** | **Bù nhìn rơm chắp vá lệch** (đầu bao tải nghiêng, thân gậy chữ thập lộ); **lưỡi hái cong**; **đàn quạ** + tư thế đứng im sai khớp | gần như KHÔNG màu — chỉ `#0D1118` + 1 đốm mắt `#E8453C` | CON BÀI CUỐI. Phá luật mọi mục trước: **không có trang sách** — Wick lật tới mục 10 thì trang trống, và tiếng động đến **từ trong thư viện**. Ánh nến của Wick là nguồn sáng duy nhất và **ngọn lửa bị bẻ cong về một hướng**; Fiddlesticks không bao giờ thấy toàn thân — chỉ silhouette giữa hai kệ sách, **mỗi lần chớp tối lại gần một đoạn** (di chuyển kiểu khựng hình, không tween mượt). Mimic giọng = **bong bóng thoại hình dạng của lời Wick** mở đầu video, méo dần; "a crow… a crow?" + im lặng tuyệt đối, khớp brief "kết mục bằng khoảng lặng, không nhạc" | di chuyển step-cut (ẩn/hiện theo blink), lửa nến bẻ cong, quạ bay rời khung |
| DỰ PHÒNG | **Lissandra** | Mũ băng trùm **che kín mắt**, chỉ hở miệng; vuốt băng dài; váy băng chảy liền sàn | xanh băng `#9FD8E8` | Giáo đoàn bị chôn = **các silhouette đóng băng trong tường băng mờ**, sáng xuyên qua như hổ phách; ánh sáng duy nhất từ dưới băng hắt lên. Watchers = mảng đen trên trần, không hình thù | vuốt băng vươn, tường băng lộ dần silhouette |
| DỰ PHÒNG | **Kalista** | Thân xám bán trong suốt **lơ lửng nghiêng về trước như mũi tên**; **giáo hồn**; mảnh giáp vỡ trôi quanh người | xanh ma `#5FD6C4` | Nghi thức hợp đồng: người gọi nắm nửa ngọn giáo trong quầng lạnh — cái giá = **bóng của người gọi tách làm đôi** trên nền, một nửa đi theo Kalista. Không đâm chém trên hình | trôi lơ lửng loop, bóng tách đôi |

### 3.3 Quy trình chuẩn cho mỗi tướng (khi vào sản xuất)

1. Vẽ silhouette đen trước, test nhận diện (đoán được tên trong 1 giây).
2. Thêm đúng 2–3 đặc điểm khóa + 1 màu riêng. Dừng. Không thêm chi tiết trang phục.
3. Dựng "trang sách sống" của tướng trong cột an toàn 608px (mục 1.6) — tự đứng được thành Short.
4. Soát chính sách: không trace, không logo/chữ Riot, không gore trong khung, bóng/ngoài khung thay mọi bạo lực.
5. Snapshot xếp cạnh Wick để kiểm tra tương phản tỷ lệ (tướng ≥ 1,8× chiều cao Wick trong cùng khung).

---

*Trạng thái: hệ phong cách bản 1 (01/11/2026). Bước sau: khi có `script.md` đã kiểm duyệt → shot list chi tiết + rig Wick thật + bg thư viện (the Archive) theo file này.*
