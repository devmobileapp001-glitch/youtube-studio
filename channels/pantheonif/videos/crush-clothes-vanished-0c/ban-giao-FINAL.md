---
ngày: 2026-12-05
loại: bàn giao dựng phim (FINAL)
nguồn: film3/ (bản final 1.25× hoàn chỉnh sau toàn bộ kiểm duyệt Gatekeeper 7/7)
tags: pantheonif, crush-clothes-vanished, final, 1.25x
tóm tắt: Bản FINAL 9:34 (1.25×, 17.232 khung 1080p/30fps, 16 chương, âm thanh sạch 48 kHz −14.5 LUFS): 2 tay chạm đồng hồ dùng 100% rig char2d.js, Tanner đá trúng cửa kèm sóng xung kích + cửa rung + SFX, cắt cảnh mượt từ 8:00 trở đi, HUD nhiệt độ & thời gian nổi bật có màu sắc; đã xóa toàn bộ bản lỗi cũ.
---

# Bàn giao FINAL (1.25×): crush-clothes-vanished-0c

- **Video FINAL duy nhất:** `crush-clothes-vanished-0c-FULL-9m34-FINAL-1.25x.mp4` (**9:34**, `17.232` khung 1080p/30fps, 16 chương quy đổi `1.25×`, âm thanh sạch 48 kHz `atempo=1.25` giữ cao độ, `−14,5 LUFS`).
- **Phụ đề rời:** `captions-en-US-v10-1.25x.srt`.
- **Kiểm duyệt QA:** **0 lỗi va chạm / 21.540 khung gốc** (`qa-claude-v12/`).

## Các cập nhật cuối lên bản FINAL
1. **2 tay Bo & Cleo chạm đồng hồ dùng 100% rig chuẩn `char2d.js`:** Bỏ hoàn toàn code tự vẽ tay rời trong `sets.mjs`; dùng trực tiếp Bo và Cleo (`arm: 'warmClock'`, `floor: 1.08`) áp bàn tay chuẩn lên vành đồng hồ băng.
2. **Tanner đá trúng cửa + hiệu ứng va chạm & âm thanh:** Đặt Tanner ngay trước cánh cửa (`[-0.15, 5.65]`, `action: 'kick'`), thêm vòng sóng xung kích + tia lực + cánh cửa rung đồng bộ pha đá trong `sets.mjs` và SFX va chạm mạnh (`door` + `wood`) trong `mix.py`.
3. **Làm mượt góc quay chuyển cảnh từ phút 8 trở đi:** Bỏ cắt vụn giật cục và cảnh tay rời `rangerCloth`, giữ nhịp cắt mượt mà ổn định.
4. **Nâng cấp HUD nhiệt độ & đồng hồ góc trên bên phải:** Hộp gradient viền xanh băng nổi bật hơn, có icon nhiệt kế xanh + icon đồng hồ (chuyển đỏ cam cảnh báo khi dưới 1 giờ), chữ số to đậm `34px`.
5. **Đã xóa sạch toàn bộ các bản video cũ (`v1`–`v11`), chỉ giữ lại duy nhất bản FINAL.**
