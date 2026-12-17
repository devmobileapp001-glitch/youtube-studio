---
ngày: 2026-12-11
loại: phân tích video mẫu (bổ sung)
nguồn: /Users/user/Downloads/Video Mẫu/u7 niw.mp4 (891,9 s, 1920×1080, 30 fps); xem từng khung 0,5 s ở 6 đoạn có nét phấn + 5 tờ tổng 6 s/ô
tags: u7, camera, goc-may, net-phan, chalk, giai-thich, if-do, toon-threejs
tóm tắt: Cơ chế vẽ phấn giải thích từng khung (4 kiểu sinh nét) + cách máy quay phục vụ nét phấn; so với chalk.js hiện có
---

# u7: góc máy, di máy và nét phấn giải thích (bổ sung 11/12)

Bổ sung cho `ngon-ngu-dung-u7.md` (08/12). File đó đã có số liệu cắt cảnh, cỡ cảnh, góc máy, di máy tổng thể. File này đi sâu từng khung.

## 0. Đo lại nhịp cắt (ffmpeg scene > 0,25, gộp cắt < 0,2 s)
540 shot, trung bình **1,65 s**, trung vị **1,30 s** (lần đo 08/12 ra 583 shot / 1,53 s vì ngưỡng khác).
- < 1 s: 207 · 1–2 s: 180 · 2–3 s: 86 · 3–5 s: 52 · ≥ 5 s: 15.
- Theo đoạn 3 phút: 1,58 · 1,88 · 1,78 · **1,44** (cao trào sân vận động) · 1,65 s.

## 1. Bảng các khoảnh khắc nét phấn đã xem từng khung

| Thời điểm | Lời dẫn (ý) | Hình phấn | Kiểu sinh nét | Máy quay |
|---|---|---|---|---|
| 0:12–0:14 | tạ nặng nhất người từng nâng | lực sĩ phấn đứng cạnh nhân vật rồi **đổi tư thế** sang ngồi nâng tạ | **A. Bụi tụ thành hình** + **D. biến hình** | trung cảnh, tay nhân vật làm tiền cảnh trái, máy gần như đứng, đẩy vào rất nhẹ |
| 0:36–0:39 | 4.000 pound, bằng 1 chiếc xe gia đình | vệt chân chạy kéo thành đường viền xe hơi bao quanh nhân vật, cuối cùng mới thêm 2 bánh xe | **B. Vệt chuyển động thành hình** | góc ngang, **lia theo bên hông** (máy chạy song song người), nét đi theo cảnh |
| ~1:30 | 330 LB | chữ số viết trên mặt đất gạch, có phối cảnh | **C. Decal nằm trên mặt phẳng** | góc thấp sau lưng, chéo |
| 3:12–3:18 | so sánh thân người | các hình người phấn đứng thẳng hàng cạnh nhân vật + vòng cung cánh hoa | A + vòng năng lượng | toàn thân, ngang, đứng |
| 8:26–8:32 | (dấu nắm đấm trên đá) | hình nắm tay vẽ phấn trên mặt đất cạnh hố, như vẽ hiện trường | **C. Decal** (đứng yên, đã vẽ sẵn) | **cao chúc chéo**, trôi ngang nhẹ, nét bám đất theo thị sai |
| 13:02–13:06 | ném lao 98 m | vạch trắng + chữ "98 METERS" trên cỏ, cây lao cắm cạnh | C. Decal, chữ to, **không vẽ dần** | **nhìn thẳng từ trên xuống**, trôi chéo + xoay nhẹ, ngay sau shot OTS dõi theo cây lao bay xa |

## 2. Bốn kiểu sinh nét phấn

**A. Bụi tụ thành hình** (0:12)
- Khung 1: vài hạt bụi trắng lấp lánh rơi thành 2 cột thưa ở vị trí sẽ có chân.
- Khung 2 (~0,5 s): hình đã đủ đường viền, đứng thẳng, nét đều dày.
- Bụi vẫn bay quanh nét. Hiện ra trong khoảng 0,5–0,7 s, từ dưới lên.

**B. Vệt chuyển động thành hình** (0:36)
- Nét bắt đầu từ **chân nhân vật đang chạy**, kéo dài phía sau như vệt bánh xe.
- Rồi cuộn lên, uốn thành nóc, mui, đuôi xe. Toàn bộ thân xe trong ~1,5 s, đúng thứ tự một người cầm phấn vẽ liền tay.
- **Bánh xe thêm vào sau cùng** = "nét chốt", khoảnh khắc người xem nhận ra đó là xe.
- Nét đóng khung lấy nhân vật làm tâm. Phép so sánh "anh mang cả 1 chiếc xe" thành hình đúng nghĩa đen.

**C. Decal nằm trong thế giới**
- Chữ, số và hình nằm phẳng trên đất, cỏ, gạch. Có phối cảnh, bị cỏ và kết cấu mặt đất xuyên qua nhẹ (nét không đặc 100%).
- Không vẽ dần: hiện sẵn khi cắt vào shot. Máy quay trôi để người xem cảm thấy nó là vật thật.
- Kiểu chữ: tay viết tròn, dày, hơi lem, chữ số to gấp ~2 lần chữ đơn vị (98 / METERS).

**D. Biến hình** (0:12–0:14)
- Cùng 1 hình phấn đổi tư thế (đứng → ngồi nâng tạ), thêm thanh tạ phấn nằm ngang.
- Mỗi tư thế giữ ~0,5 s rồi nhảy, **không nội suy mượt**: kiểu hoạt hình vẽ tay 2s/2 khung.
- Có bụi rơi ra ở 2 đầu tạ khi thanh tạ hiện.

**Đặc tính chung của nét:**
- Trắng ngà (~#f4f6ff), dày ~3–4 px ở 1080p, mép hơi rung và không đều.
- Có hạt lấp lánh trắng rơi quanh nét lúc đang vẽ. Hết vẽ thì bụi thưa dần.
- Không có bóng, không có phát sáng mạnh, không có nền chữ.
- Luôn **cùng không gian với cảnh**: đứng cạnh nhân vật với cùng tỉ lệ (hình lực sĩ cao bằng người thật), hoặc nằm trên mặt đất.

## 3. Máy quay phục vụ nét phấn thế nào
1. **Khi nét đang vẽ: máy gần như đứng hoặc chỉ lia theo nhân vật.** Không đẩy vào mạnh, không rung, để mắt đọc được nét.
2. **Bố cục chừa chỗ trước:** nhân vật lệch 1/3 khung, nửa còn lại trống (tường xám, khán đài mờ) để nét phấn vẽ vào. Nét phấn luôn nằm trên nền tối hoặc trung tính, không bao giờ trên nền trắng.
3. **Tiền cảnh dẫn mắt:** 0:12 có cánh tay nhân vật cầm vòng tạ ở tiền cảnh trái, chỉ sang hình phấn bên phải. Vật thật và vật so sánh nằm cùng 1 khung.
4. **Shot dài hơn trung bình:** đoạn có phấn kéo 2–3 s (gấp ~2 lần trung vị 1,3 s), rồi cắt lại nhịp nhanh ngay sau.
5. **Decal thì máy phải động** (trôi, xoay nhẹ, hoặc nhìn từ trên xuống) để lộ thị sai: chứng minh nét nằm trên mặt đất chứ không dán lên màn hình.
6. **Chuỗi giải thích chuẩn (13:00–13:06):** OTS sau đầu nhân vật nhìn vật bay xa → toàn cảnh mục tiêu nhỏ dần → **cắt thẳng xuống góc trên cao** thấy kết quả + con số phấn. Hành động, rồi khoảng cách, rồi con số.
7. **Chuỗi chèn chi tiết (0:08–0:11):** cận mặt nhân vật → cận tay mở khóa vòng 1000 LB (3 shot cận liền nhau, máy đẩy vào và rung nhẹ, có tia lóe kim loại) → vòng tạ rơi, hậu cảnh mờ → shot phấn so sánh. Món đồ được giới thiệu bằng cận trước, sau đó mới giải thích nó nặng cỡ nào.

## 4. So với engine hiện có (`dung-phim-toon-threejs/engine/chalk.js`)

| u7 làm | chalk.js hiện có | Còn thiếu |
|---|---|---|
| Nét vẽ dần theo thứ tự nét bút | `chalkOverlay` (SVG phủ màn hình), `chalkRing3D`, `chalkLine3D` | hàm vẽ dần đường cong 3D theo % (`drawRange` trên Line2) + chữ tay viết |
| A. bụi tụ thành hình | không có | hạt bụi sinh dọc nét theo đầu bút, rơi chậm |
| B. vệt chân thành hình | không có | nét bắt đầu ở vị trí nhân vật rồi uốn theo đường cho trước |
| C. decal trên mặt đất/tường | `chalkLine3D` (đường) | chữ/hình phẳng dán mặt phẳng, alpha có hạt, bị cỏ xuyên |
| D. biến hình nhảy khung | không có | đổi bộ đường theo mốc thời gian, giữ 2 khung một |
| Nét cùng tỉ lệ người thật | overlay đặt theo % màn hình | đặt hình phấn trong toạ độ thế giới cạnh nhân vật |

Đề xuất: viết lại theo hướng **mọi nét phấn là vật thể trong cảnh 3D**, bỏ dần `chalkOverlay` kiểu dán màn hình (chỉ giữ cho chế độ X-quang).

## 5. Luật rút ra cho kịch bản và dựng
- Mỗi con số hoặc so sánh trong lời dẫn = 1 hình phấn, xuất hiện **đúng từ khóa** (vd. "family car" thì bánh xe hiện đúng chữ "car").
- Mỗi tập tối đa ~6–8 khoảnh khắc phấn trong 15 phút (u7 dùng tiết chế, ~1 lần mỗi 2 phút) để không thành phim giáo khoa.
- Hình phấn ưu tiên **vật quen thuộc** (xe hơi, người, nắm tay) thay vì biểu đồ.
