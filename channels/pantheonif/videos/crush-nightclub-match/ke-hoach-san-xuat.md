# Kế hoạch Sản xuất v3 (10 Địa điểm · 11:00) — *What If You Accidentally Matched With Your Crush in a Nightclub Room?*

- **Kịch bản chốt:** `script.md` v3 (`11:00` = `660.0s`, 11 nhịp qua **10 địa điểm bối cảnh khác nhau**, PASS 20/20 PantheonIF, 100% PG-13)
- **4 Lỗi cốt lõi đã chẩn đoán & khóa sửa triệt để trong v3:**
  1. **Mặt nạ to hơn (~1.35×) & hàn chết lên khuôn mặt:** bọc toàn bộ lớp mặt nạ/đỏ mặt/lóe mắt trong đúng phép biến đổi `torsoRot` + `hipX` quanh `(torsoBox.cx, torsoBox.hip)` khớp 100% `person.js` → không bao giờ bị lệch hay đung đưa khi nhân vật thở/di chuyển.
  2. **Không đi xuyên bàn ghế:** quy hoạch luồng đi sạch (`z` rõ ràng tách biệt bàn/ghế/sofa/kiosk) + kiểm tra tự động trong `auditSpacing()`.
  3. **Ngồi chuẩn trên ghế sofa & giảng đường:** `seat` khớp đúng cao độ đệm (`y = 0.46`), `z = 5.48` nằm gọn giữa tựa lưng sofa (`z = 5.95`) và bàn kính (`z = 4.45..4.95`).
  4. **Không trượt lơ lửng:** mọi chuyển vị đều dùng `continuousWalk` khóa pha bước chân theo quãng đường thực (`elev = 0`); cảnh khiêu vũ chậm khóa 2 chân vững trên sàn, chỉ đung đưa thân trên & tay.

## Phân chia 4 Phần (`660.0s = 11:00`) & 10 Bối cảnh (`SET_01` → `SET_10`)
- **Part 1 (`00:00–02:45`, `165.0s`, Beats 1–3):** `vipRoom07` (`SET_01`), `lectureHall` (`SET_02`), `clubExteriorStreet` (`SET_03`), `clubLobby` (`SET_04`)
- **Part 2 (`02:45–06:10`, `205.0s`, Beats 4–6):** `vipRoom07` → `vipHallwayCurtain` (`SET_05`), `backstageStorage` (`SET_06`), `glassElevator` (`SET_07`)
- **Part 3 (`06:10–09:05`, `175.0s`, Beats 7–9):** `clubRooftop` (`SET_08`), `danceFloorStage` (`SET_09`)
- **Part 4 (`09:05–11:00`, `115.0s`, Beats 10–11):** `danceFloorStage` (`SET_09`), `neonFootbridge` (`SET_10`)
