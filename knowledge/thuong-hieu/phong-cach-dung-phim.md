<!-- ngày: 2026-10-28 | loại: chuẩn phong cách dựng phim (đã chốt) | nguồn: người dùng duyệt video thử videos/_thu-nghiem/day5-phong-cach-doi-thu/, research/cach-dung-doi-thu/2026-10-28/PHAN-TICH.md | tags: After AI, phong cách, dựng phim, hoạt hình 2D, HyperFrames, Milo, NOVA | tóm tắt: chuẩn hình ảnh, máy quay, chữ, âm thanh và chuyển động nhân vật cho mọi video After AI -->
# Chuẩn phong cách dựng phim After AI

**Người dùng chốt ngày 28/10/2026**, sau khi xem video thử `videos/_thu-nghiem/day5-phong-cach-doi-thu/renders/day5-thu-final.mp4`. Mọi video After AI từ nay dựng theo file này.

- **Mẫu code gốc:** `videos/_thu-nghiem/day5-phong-cach-doi-thu/src/build.py`. Chép project này làm khởi điểm, không chép project video 2 hay 3 (phong cách nền sáng cũ).
- **Công cụ:** chỉ dùng Claude + HyperFrames (hoạt hình 2D vẽ bằng code). Không dùng Google Flow hay Veo cho phim, nên không có logo.

## 1. Hình ảnh
- **Nền:**
  - Gần đen `#0f1114` / `#101216`.
  - Bối cảnh vẽ nét mảnh xám tối `#3a3f4b`, ít đồ vật: chỉ những gì kể chuyện (bàn, màn hình, cửa sổ, sàn).
- **Ánh sáng:**
  - Một nguồn sáng màu chính là **cam `#FD8D1D`**, màu của AI (NOVA, màn hình). Tạo vùng sáng bằng radial-gradient và nhấp nháy nhẹ.
  - Con người đứng trong ánh lạnh xanh xám.
  - Đoạn kết hy vọng thì đổi sang tông ấm hơn (bình minh, ánh vàng).
- **Nhân vật:**
  - Milo và NOVA đúng thiết kế chuẩn (`knowledge/thuong-hieu/nhan-vat/`, rig `src/rig.js`).
  - Milo có viền sáng mảnh (`.rim`) để nổi trên nền tối. NOVA có hào quang cam (`.hot`).
- **Hậu kỳ:**
  - Viền tối 4 góc (`.vig`).
  - Hậu cảnh mờ với đốm sáng (bokeh) ở các cảnh cận.
  - Mưa hoặc bụi nhẹ để cảnh không chết.

## 2. Máy quay và nhịp cắt
- **Mỗi cảnh dài 2,5–4,5 giây.** Không giữ một góc máy quá 5 giây.
- **Xen kẽ các cỡ cảnh:**
  - toàn cảnh (giới thiệu nơi chốn)
  - cận đồ vật kể chuyện (biển tên, màn hình, đồng hồ, lịch)
  - cận mặt (cảm xúc)
  - cận AI
  - quay lại toàn cảnh
  - Cứ 10–15 giây phải có một cận cảnh chèn.
- **Máy quay luôn chuyển động nhẹ:**
  - đẩy vào hoặc kéo ra chậm (`R.frame` với zoom 1.3–1.4 ở toàn cảnh)
  - rung nhẹ như cầm tay (`R.drift`, biên độ 3–6px)
- **Cảnh mốc lặp lại:** một khung toàn cảnh quay lại nhiều lần, chỉ đổi chi tiết, để người xem thấy thời gian trôi.
- **Chuyển chương:** màn đen ngắn hoặc cắt thẳng. Không dùng hiệu ứng chuyển cảnh màu mè.

## 3. Chữ
- **Không giọng đọc:** kể bằng chữ, bong bóng thoại và nhạc.
- **Câu dẫn hiện 2 nhịp:**
  - Dòng 1 thường, dòng 2 đậm là câu chốt.
  - Font Chalkboard SE (`local()`), màu trắng ngà, đặt giữa phía trên hoặc giữa màn đen.
- **Lời thì thầm của AI:** Bradley Hand, màu cam phát sáng, đặt gần NOVA, nghiêng nhẹ.
- **Bộ đếm cố định ở góc trên trái** khi câu chuyện có con số (ví dụ "MILO 0 · NOVA 4,812").
- **Mở và kết:**
  - Câu mở có cặp ở câu kết (ví dụ "On Day 1, he did everything." rồi "On Day 5, he did nothing.").
  - Màn kết 4 giây trở lên: tên phim cỡ lớn, gạch chân cam tự vẽ ra, câu hỏi bình luận màu cam.
- **Thời gian đọc:** mỗi dòng giữ ít nhất 0,5 giây + 0,3 giây mỗi từ.

## 4. Âm thanh
- **Nhạc:** từ Thư viện âm thanh YouTube, ưu tiên giấy phép không cần ghi công, chạy suốt video, có fade.
- **SFX gắn vào hành động nhìn thấy được:** gõ phím, whoosh khi vật bay, cạch khi đặt vật, bass khi hiện tên phim.
- **Xử lý âm lượng sau khi xuất:**
  - `loudnorm=I=-14:TP=-1.5`
  - Nếu bị rè thì thêm `alimiter=limit=0.7`, AAC 256k.
  - Đo lại bằng ebur128: khoảng -14 LUFS, peak dưới -1 dB.

## 5. Chuyển động nhân vật (BẮT BUỘC, người dùng nhấn mạnh)
**Cử động tay chân phải rõ ràng, liền mạch, không đơ, và không lệch khỏi cơ thể.**

### Luật dựng
1. **Xoay đúng khớp:**
   - Tay và chân chỉ xoay quanh điểm khớp trong rig:
     - Milo: vai `88 300` / `212 300`, **khuỷu `75 362` / `225 362`**, hông `123 445` / `177 445`, **gối `121 505` / `179 505`**, cổ `150 270`
     - Dùng `R.pose` (vai + khuỷu), `R.elbow`. Gập vào trong thân: khuỷu trái âm, khuỷu phải dương.
     - NOVA: vai `96 264` / `204 264`, cổ `150 225`
   - Luôn dùng `svgOrigin` theo các điểm đó, không dùng `transformOrigin` phần trăm cho chi.
2. **Không tách rời:**
   - Đạo cụ cầm tay nằm trong cẳng tay (`#id-foreL/foreR`).
   - Nếu cẳng tay xoay làm đồ vật nghiêng (cốc, điện thoại) thì xoay ngược đồ vật lại cho thẳng. bàn tay, đạo cụ cầm tay (cốc, bút, điện thoại, giấy) phải nằm **trong nhóm của cánh tay** (`#id-armL/armR`) để đi theo tay. Đạo cụ ôm trước người (thùng đồ) gắn vào SVG của nhân vật. Không đặt đạo cụ thành lớp riêng rồi tự canh vị trí.
3. **Không nhảy cóc:**
   - Đổi tư thế bằng tween có ease (`power2.inOut`, 0,2–0,4 giây).
   - Không dùng `tl.set` cho tay chân giữa lúc đang chuyển động. `tl.set` chỉ dùng cho tư thế đầu cảnh.
4. **Liền mạch giữa các tween:**
   - Tween sau bắt đầu từ đúng góc tween trước kết thúc.
   - Không để 2 tween cùng ghi một thuộc tính chồng thời gian lên nhau.
   - Dao động lặp (gõ phím, vẫy tay) phải `fromTo` từ góc của tư thế trước đó.
5. **Có sức sống:**
   - Luôn có ít nhất một chuyển động nền: thở (`R.breathe`), chớp mắt không đều (`R.blink`), mắt liếc (`R.look`), đầu nghiêng (`R.tilt`), NOVA lơ lửng (`R.hover`).
   - Không để nhân vật đứng im hoàn toàn quá 1 giây.
6. **Động tác rõ:**
   - Biên độ đủ lớn để thấy ở cỡ cảnh đang dùng: toàn cảnh cần tay xoay 20° trở lên, cận cảnh thì nhỏ hơn.
   - Có lấy đà trước động tác lớn (vẫy, ném) và dư chấn sau đó (`back.out`).
7. **Đi ngang dùng góc nghiêng** (người dùng yêu cầu 28/10/2026):
   - Khi Milo đi sang trái hoặc phải, mặt, tay chân và dáng đi phải vẽ ở góc nhìn từ bên cạnh (`R.miloSide` + `R.walkSide`), không dùng góc chính diện.
   - Chính diện chỉ dùng khi đứng, ngồi, nói chuyện với người xem.
7b. **Đi bộ:**
   - Dùng `R.walk` / `R.walk2`: đùi đánh xen kẽ, **gối gập** khi chân nhấc lên, thân nhún 2 lần mỗi bước.
   - Tay đánh ngược chân, trừ khi đang cầm vật.
   - Quay đầu đổi hướng (`scaleX:-1`) bằng tween 0,15–0,2 giây trước khi bước.
8. **Tay bị che hay khó tạo dáng** (đang ôm vật, gõ phím sau màn hình): canh lại góc tay đến khi bàn tay chạm đúng vật. Không để tay lơ lửng cạnh vật.

### Kiểm tra trước khi xuất (bắt buộc)
- `npx hyperframes snapshot --at` ở **tư thế cực đại** của mỗi động tác (tay giơ cao nhất, bước dài nhất). Mở ảnh xem từng khớp: vai, khuỷu, hông còn dính liền không, bàn tay có chạm đạo cụ không.
- `npx hyperframes keyframes . --selector "#<id>-armR" --shot <file> --layout strip` cho các động tác chính, để chắc chuyển động đều, không giật.
- Lỗi nào thấy được thì sửa trong `build.py` rồi chụp lại, không xuất video khi chưa sạch.
