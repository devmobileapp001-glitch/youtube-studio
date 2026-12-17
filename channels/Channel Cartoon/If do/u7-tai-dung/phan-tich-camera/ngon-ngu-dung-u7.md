---
ngày: 2026-12-08
loại: phân tích ngôn ngữ điện ảnh video mẫu (góc máy, dựng, di máy, hiệu ứng giải thích)
nguồn: /Users/user/Downloads/Video Mẫu/u7 niw.mp4 (1920×1080, 30 fps, 14:52, 583 shot)
tags: video-mau, u7, goc-may, dung-phim, di-may, hieu-ung-giai-thich, phan-trang
tóm tắt: u7 cắt 1,53 s/shot, máy gần như luôn chuyển động nhẹ, cận chi tiết dày đặc, khung va chạm 1–3 khung hai tông; mọi con số trong lời dẫn được VẼ PHẤN TRẮNG ngay trong cảnh 3D, vẽ dần khớp lời
---

# Ngôn ngữ dựng phim của u7

Dữ liệu đi kèm (cùng thư mục):
- `shots-camera-u7.csv`: di máy đo tự động cho từng shot.
- `motion-u7.csv`: chuyển động từng khung.
- `tong-shot-01..13.jpg`: ảnh giữa của toàn bộ 583 shot.
- `hieu-ung-giai-thich-u7.jpg`: 16 hiệu ứng giải thích.
- `phan-ve-tien-trinh-u7.jpg`: nét phấn hiện ra theo thời gian.

> Số đo di máy là **ước lượng**. Đo bằng dịch chuyển ảnh ở 4 góc khung, nên khi nhân vật đi về phía máy cũng bị tính là "đẩy vào" (ví dụ shot #22). Tỉ lệ cỡ cảnh là đếm bằng mắt trên 96 shot đầu, rồi kiểm lại sơ bộ trên các tấm ảnh tổng còn lại.

## 1. Nhịp cắt

| Chỉ số | Giá trị |
|---|---|
| Số shot | 583 trong 891,9 s |
| Độ dài shot | trung bình **1,53 s**, trung vị **1,14 s** |
| Phân vị 10/25/75/90% | 0,27 / 0,65 / 2,07 / 3,14 s |
| Phân bố | < 0,3 s: 62 shot (11%), 0,3–1 s: 188 (32%), 1–2 s: 182 (31%), 2–4 s: 120 (21%), ≥ 4 s: 31 (5%) |
| Số lần cắt mỗi phút | 44 · 47 · 32 · 36 · 26 · 38 · 48 · 29 · 27 · 37 · 48 · 49 · 39 · 49 · 34 |

**Quy luật nhịp:**
- **Nhịp thở theo cảm xúc.** Đoạn hành động và hài cắt 0,3–1 s. Đoạn buồn kéo dài: 4,2–9,1 s ở cảnh ngôi nhà cháy (4:04, 4:12) và cảnh trăng 7:13. Phút ít cắt nhất là phút 4 (26 lần), lúc chuyển từ đối thoại sang bi kịch.
- **Dồn nhịp đếm.** Đoạn kéo toa tàu 10:08–10:12 có 13 shot dưới 0,4 s, xen kẽ: bảng đếm 1→12, khán giả, nhân vật, xích. Mỗi con số là một nhát cắt, dồn tới cao trào.
- **Shot dài nhất** (5–9 s) chỉ dùng cho: cảnh lập bối cảnh mới (#95, 9,1 s), lắng đọng sau bi kịch (#279, 8,3 s), hoặc màn giải thích (#282, 6,3 s).
- **Câu mở:** 30 giây đầu có 20 lần cắt. Mỗi vế câu thoại là một hình.

## 2. Cỡ cảnh

| Cỡ cảnh | Tỉ lệ ước lượng | Dùng khi | Ví dụ |
|---|---|---|---|
| Toàn cảnh rất rộng (lập bối cảnh, nhìn từ trên cao) | ~4% | mở địa điểm mới, quy mô (sân vận động, khán đài) | #12, #13, #89, #336 |
| Toàn cảnh / toàn thân | ~35% | hành động, vị trí các nhân vật | #4, #22, #109, #325 |
| Trung cảnh (thắt lưng trở lên) | ~20% | đối thoại, phản ứng nhóm | #3, #26, #99, #105 |
| Cận vừa / cận mặt | ~15% | cảm xúc, câu thoại quan trọng | #9, #20, #110, #122 |
| **Cận chi tiết (đồ vật, tay, chân, mắt)** | **~20%** | **mô-típ, giải thích, nhấn lực** | vòng 1000 LB (#10, #125, #260–#274), tay (#14, #241–#248), chân (#15, #86, #389), mắt (#18, #218, #409, #532) |
| Khung va chạm (2 tông) | ~6% | cú đấm, cú va, tiếng súng | #5, #17, #38, #73, #127, #250, #339, #430, #468, #502 |

**Quy luật:**
- **Cận chi tiết là xương sống.** Món đồ chính (vòng 1000 LB) xuất hiện cận hơn 25 lần, như điệp khúc bằng hình. Mỗi lần trở lại, nó mang nghĩa mới: lúc đầu là gánh nặng, ở giữa là đau đớn, cuối phim là vũ khí.
- **Cận mắt là 1 cảnh có 2 lớp.** Con ngươi phản chiếu cảnh vật: lửa (#218), đối thủ (#575), sân đấu (#18, #492). Một shot vừa cho thấy cảm xúc vừa cho thấy cái nhân vật đang nhìn.
- **Không bao giờ hai lần cắt liền nhau cùng cỡ cảnh và cùng góc.** Khi đổi cỡ, họ thường nhảy hai bậc (toàn cảnh → cận chi tiết, cận mặt → toàn cảnh). Hiếm khi đi từ từ toàn → trung → cận.

## 3. Góc máy

| Góc máy | Tần suất | Ý nghĩa | Ví dụ |
|---|---|---|---|
| Ngang tầm mắt | phổ biến nhất | kể chuyện trung tính | #4, #99 |
| **Thấp, hất lên** | nhiều | sức mạnh, đe dọa, nhân vật lớn lao | #1, #2, #8 (lực sĩ), #86/#88 (chân sát đất), #350, #578 (cú đấm cuối) |
| Cao, chúc xuống | vừa | nhỏ bé, thua thiệt, quy mô | #12, #13, #148 (nhìn xuống hố), #535 |
| **Qua vai** | nhiều trong đối thoại | quan hệ hai người, đối đầu | #56, #59, #100, #413, #416, #567 |
| Góc nhìn nhân vật (POV) | vừa | khán giả quay điện thoại, bàn tay nhân vật | #25, #84, #280, #560 |
| Nghiêng khung | ít, có chủ đích | bất ổn, đe dọa | #45, #48, #208 (súng) |
| Đồ vật che tiền cảnh | rất nhiều | chiều sâu: tay, người, cột, lá mờ chắn trước | #3, #63, #79, #120, #413, #531 |
| Phản chiếu | điểm nhấn | vũng nước, mắt | #55 (vũng nước), #218, #565 |

**Quy luật:**
- **Đổi phe bằng góc máy.** Lực sĩ luôn được quay từ dưới hất lên khi còn mạnh. Đến cuối phim, góc thấp chuyển sang nhân vật chính (#578, nắm đấm vào ống kính) và lực sĩ bị quay từ trên xuống.
- **Độ sâu trường ảnh.** Cận chi tiết luôn có hậu cảnh mờ (#97, #320, #406, #439–#442), giúp tách vật chính và làm cảnh 3D trông như ống kính thật.

## 4. Di máy

Đo tự động trên 583 shot (ước lượng):

| Kiểu di máy | Tỉ lệ shot | Cách dùng |
|---|---|---|
| Đứng yên / trôi rất nhẹ | ~35% | cận mặt khi thoại, chèn chữ |
| **Đẩy vào chậm** (2–8% trong cả shot) | ~36% | gần như mặc định cho mọi shot từ 1,5 s trở lên: tăng căng thẳng, kéo người xem vào |
| Kéo ra | ~19% | mở cảnh, cho thấy quy mô hay hậu quả (#148 hố đá, #131 bụi tan) |
| Lia ngang / dọc theo người hoặc vật | ~20–24% | theo chuyển động (đi bộ, ném lao) |
| Rung tay | ~12% | đoạn hành động, va chạm, hoảng loạn |
| Lia nhanh có vệt mờ | ít, ở đoạn chuyển | chuyển nhanh giữa hai nơi (#170, #342, #360) |
| Xoay quanh / nghiêng khi bay | ít | cảnh hành động trên không (#504–#508 vệt tốc độ quanh nhân vật) |

**Quy luật:**
- **Hầu như không có shot chết.** Shot đứng yên chủ yếu là shot rất ngắn (dưới 1 s) hoặc cận mặt đang thoại. Shot dài hơn 1,5 s gần như luôn có đẩy vào nhẹ hoặc trôi ngang.
- **Kéo máy xuyên vật thể** (chuyển cảnh liền mạch). #21 mở bằng cận mắt có sân đấu phản chiếu trong con ngươi, rồi máy kéo ra đi xuyên qua con mắt vào chính sân đấu đó. Bộ dò cắt không bắt được vì đây là một chuyển động liên tục.
- **Thu khung kiểu ống nhòm** (#465–#467, 12:09–12:20): mép khung tối dần thành vòng tròn, đúng lúc lời dẫn nói "the edges of the stadium go dark". Hình minh họa trực tiếp cho lời dẫn.
- **Vệt tốc độ.** Khi bay hay ném, máy bám theo vật thể, nền thành vệt màu, có đường tốc độ kiểu anime (#504–#508, #511–#513).

## 5. Dựng và chuyển cảnh

1. **Cắt thẳng ~95%.** Gần như không dùng hòa cảnh. Chuyển đoạn bằng cắt cứng kèm âm thanh.
2. **Khung va chạm 1–3 khung** (6% số shot, ~0,03–0,1 s mỗi lần):
   - Cảnh bị thay bằng **2 tông màu**: kem `#efe5cf` và xanh đen `#1c2233`, đảo sáng tối, có tia nổ, nét vỡ, hình bóng.
   - Thường đi thành cặp: khung tối rồi khung sáng (#127/#128, #430/#431, #468/#469). Sau đó trở lại cảnh màu.
   - Đặt đúng khoảnh khắc va chạm: đấm, súng nổ, xuất phát, tiếp đất.
3. **Gieo trước, trả sau (callback):**
   - Shot mở đầu (#1, thanh tạ bay) được lặp lại ở #428 (11:20).
   - Khung va chạm mở đầu (#5/#6) lặp lại ở #430/#431.
   - Cảnh chọc mắt bằng lao (#18–#20) lặp lại ở #492–#495.
   - Cú đấm bị lực sĩ chặn (#74) lặp lại thành hồi tưởng ở #251. Cách này tạo cảm giác cấu trúc chặt chẽ.
4. **Hồi tưởng:** chèn 1 shot của cảnh cũ (#251, #563) giữa cảnh hiện tại, giữ nguyên màu gốc, không thêm hiệu ứng.
5. **Bảng đếm ngày ở góc trái dưới** (FINALS: 21 DAYS → 20 → 9 → 5 → 3 → 2 → 1 → TODAY; #277, #306, #321–#325):
   - Bảng phấn nhỏ dán góc khung, cho thấy thời gian trôi mà không cần câu thoại.
   - Cùng mục đích, họ dùng biển và bảng điện trong cảnh: bảng điểm GIANT, bảng REACTION 0.110, PULL 3 WAGONS, bảng đếm toa 1→12.
6. **Đổi tông màu theo phân đoạn:**
   - Sân vận động xanh trời → làng hoàng hôn hồng tím → đêm xanh tím (buồn) → lửa cam (bi kịch) → xám tro sáng hôm sau → sân vận động trưa rực rỡ → hành lang xám vàng (đối đầu cuối).
   - Mỗi màu là một chương.
7. **Âm thanh dẫn hình:** mỗi vế câu thoại thường ứng với một hình mới. Số liệu được nói ra ở đâu thì hình giải thích hiện ra ở đó (mục 6).

## 6. Hiệu ứng giải thích: cách họ "vẽ" vào phim

**Nguyên tắc cốt lõi: mỗi con số, so sánh hay khái niệm trừu tượng trong lời dẫn đều được VẼ THÀNH HÌNH ngay lúc nó được nói ra.** Cảnh không bao giờ đứng yên chờ lời dẫn.

### 6.1 Nét phấn trắng nằm trong cảnh 3D (hay dùng nhất)
- **Hình dạng:** nét trắng hơi nhòe, có bụi lấp lánh, độ dày không đều, như phấn hoặc bút sáp.
- **Vẽ dần theo lời:** nét hiện ra theo đúng thứ tự vẽ trong khoảng 0,7–1,5 s, khớp với từ đang đọc (xem `phan-ve-tien-trinh-u7.jpg`).
- **Gắn vào không gian 3D, không dán lên màn hình:**
  - chữ "330 LB / 4,000 LB" nằm trên mặt đất, có phối cảnh;
  - "98 METERS" kẻ trên cỏ như vạch sân;
  - khi máy di chuyển, nét phấn đi theo cảnh.
- **Các dạng đã gặp:**

| Dạng | Ví dụ (lời dẫn → hình) |
|---|---|
| **So sánh khối lượng bằng vật quen thuộc** | "4,000 pounds, about the weight of a family car" → vệt chuyển động của nhân vật biến thành hình xe hơi quanh người (#24) |
| **Bóng ma so sánh** | "the heaviest barbell a human has ever lifted" → hình lực sĩ nâng tạ vẽ phấn đứng cạnh (#11). "Athletes once wore a vest... jumped four inches higher" → 3 vận động viên phấn mặc áo tạ, nhảy lên, có ký hiệu "4 IN" (#134–#135) |
| **Con số viết trên nền** | "He weighs 330 pounds. He is shoving more than 4,000" → "330 LB" rồi "4,000 LB" viết lên nền gạch dưới chân (#68–#69). "98 meters" → số khổng lồ kẻ trên sân (#510, #514) |
| **Sơ đồ kỹ thuật vẽ quanh vật thật** | "Barbell steel takes about 50 tons to cut" → khung máy ép thủy lực + đồng hồ áp suất có kim quay + chữ "50 TONS" vẽ quanh bàn tay đang bóp thanh tạ (#446) |
| **Dấu vết, đường đi** | hình người nằm vẽ phấn trên đất như hiện trường, đường quỹ đạo (#316) |
| **Đối thủ "tưởng tượng"** | viền trắng của đối thủ chưa xuất hiện đứng giữa sân (#408) |
| **Vết năng lượng** | vòng phấn quanh chân và tay khi tập (#136) |

### 6.2 Chế độ "phim X-quang / bản vẽ" (đổi hẳn cảnh)
- Dùng khi giải thích **khoa học bên trong cơ thể** ("Bone is alive. It grows where it is loaded...", #281–#283, 7:24–7:33).
- Cảnh chuyển sang **nền xanh navy**, vật thể thành **kính trong phát sáng** (thấy xương bàn tay trong xô nước). Hình minh họa phấn hiện bên cạnh: 2 xương to dần, người que ném bóng, mặt cắt xương có vân tròn.
- Máy vẫn di chuyển (đẩy và ngửa chậm). Shot dài 6,3 s, dài nhất trong các đoạn giải thích.
- Chuyển vào và ra bằng một chớp sáng 1 khung (#281, 0,1 s).

### 6.3 Đồ họa nằm sẵn trong thế giới phim (thay cho chữ dán lên màn hình)
- **Bảng thông tin:** bảng điện REACTION 0.110 (#41), đồng hồ bấm giờ 40 (#23), bảng đếm toa (#372–#388), bảng tên GIANT trên tường trường (#31–#33, #538 bảng vỡ). Mọi thông tin là đồ vật trong cảnh, không có chữ phụ đề trên màn hình.
- **Kiểm đếm bằng tay:** bảng kẹp giấy có vạch đếm, bút khoanh số 0 (#27, "Pull-ups? Zero.").
- **Biển hiệu:** FINALS: 21 DAYS (#57), bảng đồng PULL 5 WAGONS (#393).
- **Màn hình điện thoại** của khán giả (#25, #84) dùng làm khung trong khung.

### 6.4 Ký hiệu cảm xúc kiểu manga
- Dấu giận đỏ, giọt mồ hôi, mắt `> <`, mắt tròn trắng khi sốc, nước mắt chảy dài, má hồng (#110, #116, #122, #249). Vẽ phẳng trên mặt 2D.
- Đường tốc độ tỏa tia quanh vật khi lao tới ống kính (#579–#582, cú đấm cuối).

## 7. Áp dụng vào engine Toon Three.js (`/dung-phim-toon-threejs`)

| Bài học u7 | Luật / công cụ đưa vào skill |
|---|---|
| 1,53 s/shot, không shot chết | kiểm duyệt cảnh báo nếu trung bình > 2,5 s/shot hoặc có shot > 1,2 s đứng im; mặc định đẩy vào chậm 3–8% trong mỗi shot (`cameraTrack` a→b) |
| không cắt cùng cỡ + cùng góc | kiểm duyệt bắt lỗi "cắt nhảy"; mỗi lần cắt nhảy ≥ 2 bậc cỡ cảnh hoặc đổi góc ≥ 30° |
| ~20% cận chi tiết, có mô-típ | mỗi phim ≥ 1 cận chi tiết (tay, đồ vật, mắt) mỗi ~6 s; đạo cụ chính quay cận nhiều lần |
| góc thấp = sức mạnh, qua vai trong đối thoại | `frameOf(..., {height: 'low'})`, `ots(A, B)` có sẵn trong `engine/camera.js` |
| khung va chạm 2 tông 1–3 khung | (đề xuất) thêm `impactFrame(t0)` vào outline: hai tông kem / xanh đen, đảo sáng tối, tia nổ |
| nét phấn vẽ dần trong không gian 3D | (đề xuất) thêm `chalk.js`: đường trong không gian 3D + chữ, vẽ dần theo thời gian, có bụi lấp lánh, khớp mốc lời dẫn |
| chế độ X-quang / bản vẽ | (đề xuất) công tắc `xray`: nền navy, vật thể trong suốt phát sáng, viền trắng |
| bảng đếm ngày góc khung | (đề xuất) lớp HUD DOM ở góc trái dưới, kiểu bảng phấn |

> Không sao chép thiết kế nhân vật, logo KIKO hay cảnh cụ thể của kênh gốc. Chỉ học **ngữ pháp**: nhịp, cỡ cảnh, cách minh họa số liệu.
