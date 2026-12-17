<!-- ngày: 2026-11-05 | loại: thiết kế nhân vật | nguồn: bộ skill cartoon-3d-short (bodyFront/Outfit/Expr trong toon.ts) + Remotion | tags: PantheonIF, Theo, nhân vật chính, cartoon-3d-short | tóm tắt: Theo v3 dựng bằng đúng hàm nhân vật của skill (đầu hạt đậu, viền plum, thân 3,5 đầu) + xu obol + godmark |
# Theo v3 — dựng bằng chính bộ công cụ của skill (05/11/2026)
Người dùng chỉ ra v2 (đầu đen tự vẽ) không đúng thiết kế của skill → làm lại bằng `bodyFront()` + `Outfit` + `Expr` của `toon.ts`.
- Đúng skill: đầu hạt đậu màu da (H/W ~0.93), viền mực plum dày–mỏng, thân ~3,5 đầu, tay chân nét mảnh + chấm mực, đổ bóng lưỡi liềm, bộ mặt có sẵn (neutral, grin, shock, smile...).
- Nhận dạng Theo: tóc đen xù (`hat:"hair"`), hoodie navy `#2b3a63`, quần xám, giày trắng. Xu obol đồng trên dây cổ; godmark phát sáng trên cẳng tay PHẢI (tham số `mark`, cyan = Zeus).
- Ảnh: `theo-sheet-v3.png`. Code: `theo.ts` (`drawTheo(pen, expr, opts, markColor)`), `Sheet.tsx`. Dự án: `~/cartoon-shorts`.
- `v2-dau-den-tu-ve/` = bản trước (đầu đen to theo chuẩn kênh mẫu, KHÔNG dùng hàm skill) giữ để đối chiếu.
- Lưu ý xung đột: chuẩn kênh mẫu (Iflord) là đầu đen to; skill là đầu hạt đậu. v3 theo skill theo yêu cầu người dùng. Godmark đặt theo tọa độ cố định nên lệch khi tay chuyển động (pose stroll) — cần gắn vào khớp tay nếu animate.
- Chưa làm: Max, nhìn nghiêng (`bodySide`), cảnh 3D.

## v4 (05/11/2026): tay chân dày hơn
- Người dùng yêu cầu "tay và chân dày hơn xíu" → thêm tham số `limb` (hệ số độ dày tay/chân/giày/bàn tay, mặc định 1) vào `Outfit` trong `toon.ts`; Theo dùng `limb: 1.5`. Nhân vật khác không đổi.
- Ảnh: `theo-sheet-v4.png`. `toon-limb-patch.ts` = bản `toon.ts` đã vá (bản chạy thật nằm ở `~/cartoon-shorts/src/videos/bridge/toon.ts`). Muốn dày hơn/mỏng hơn: đổi `limb` trong `theo.ts`.
- Godmark nay nằm sát bàn tay (chấm tay to hơn che một phần) — vẫn cần gắn vào khớp tay khi animate.

## v5 (05/11/2026): dày hơn nữa
- `limb: 2.1` (v4 là 1.5). Ảnh `theo-sheet-v5.png`. Bàn tay chấm to theo nên hơi tròn mập; godmark bị bàn tay che mép ở 3 ô đầu.

## v6 (05/11/2026): phụ kiện gắn vào thân + mặt nghiêng rõ
`Outfit` có thêm `charm`, `hairCut`, `hairCutSide`, `faceK` (xem `toon-limb-patch.ts`); `theo.ts` có `theoOutfit(mark)`, `drawTheo`, `drawTheoSide`. Ảnh: `theo-sheet-v6.png` (chính diện), `theo-side-sheet-v2.png` (nghiêng 4 pha bước). Bản v3–v5 ở trên dùng overlay cố định, đã thay thế.

## v7 (05/11/2026): mặt nghiêng vẽ lại
Xem `theo-side-sheet-v3.png`, `theo-side-zoom-v3.png`. Tùy chọn mới trong Outfit: `headLevel`, `hairBackSide` (cùng `hairCutSide`, `faceK`). Chi tiết ở `../../videos/theo-power-on/README.md` mục v4.

## v8 (05/11/2026): bỏ mũi góc nghiêng, limb 2.7
Ảnh: `theo-sheet-v7.png` (chính diện), `theo-side-sheet-v4.png` (nghiêng). `Outfit.nose` (mặc định true) tắt mũi nghiêng; Theo `limb: 2.7`.
