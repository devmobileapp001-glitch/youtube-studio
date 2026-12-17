---
ngày: 2026-12-10
loại: phân tích kỹ thuật chuyên sâu (đối chiếu u7, u8, u8-tay.js vs lỗi bản Tập 2 v4) & lộ trình nâng cấp engine v5
nguồn: phản hồi chi tiết của người dùng 10/12/2026 + phân tích u7 (583 shot) + u8 (83 shot) + u8-tay.js
tags: animation, u7, u8, camera, boss-rig, planets, astral-titan, combat-fx, quality-gate
tóm tắt: Mổ xẻ 8 lỗi cốt lõi của Tập 2 v4 so với chuẩn u7/u8 và chốt 7 nâng cấp engine bắt buộc trước khi dựng bản v5 (thư viện chuỗi động tác toàn thân actions.js, rig khớp động cho Boss/Alien, Cung điện Ngai Vàng tối, module hành tinh thực tế planets.js, Pháp Tướng chuyển động, va chạm năng lượng tốc độ cao kiểu Dragon Ball/OPM, nhịp cắt 1.5–2.2s/shot góc rộng).
---

# PHÂN TÍCH CHUYÊN SÂU: VÌ SAO `v4` BỊ ĐƠ & LỘ TRÌNH NÂNG CẤP ENGINE CHUẨN `u7`/`u8`

## 1. Đối chiếu trực tiếp chuẩn `u7` / `u8` vs lỗi của `v4`

| Tiêu chí | Chuẩn gốc `u7` / `u8` (`u8-tay.js`, `ngon-ngu-dung-u7.md`) | Lỗi đã xảy ra trong `v4` | Giải pháp sửa tận gốc (Engine v5) |
|---|---|---|---|
| **Animation nhân vật** | Mỗi 6 giây (`u8-tay.js`) có **10 động tác toàn thân gối nhau**: nhún gối (`squat`) → bật nhảy (`jump`) → dồn trọng tâm hông (`body.position`) → xoay vai/thân (`torso.rotation.y`) → tay FK/IK đổi dáng liên tục (`mixPose`, cổ tay lắc, khuỷu trễ pha) → đầu dẫn trước thân. | Chỉ gọi `breathe()` + đặt 1 `ctl.target` đứng yên 3–5 giây → nhìn như chỉ biết đứng, đi, và giơ tay lên. | Tạo **`engine/actions.js`**: chuỗi đấm liên hoàn (`punchCombo`), đá xoay (`kickSpin`), né & lướt (`dodgeDash`), gồng Overdrive (`powerCharge`), phản ứng giật mình 3 thì, bay nhào lộn. |
| **Góc quay & Nhịp cắt** | **1,4–1,6 s/shot** (30 giây đầu 20 nhát cắt); nhảy 2 bậc cỡ cảnh (rất rộng → cận chi tiết mắt/nắm đấm/chân → góc thấp hất lên); cận chi tiết chiếm 20%. | Chỉ 4–5 shot cho 50 s (10–14 s/shot!); nhiều shot đặt `lookAt` cố định vào giữa ngực (`y = 1.3`) ở khoảng cách ngắn. | Cắt nhịp **1,5–2,5 s/shot**; mặc định toàn cảnh rộng (`fov 54–60°`, `8–14 m`, nhân vật chiếm 20–35% khung) + xen cận chi tiết mắt/nắm đấm/giáp (0,6–1,2 s). |
| **Boss & Lính Alien** | Nhân vật 2D-như-3D có đủ khớp vai/khuỷu/hông/gối bám đất, không trượt. | `bossVexar` & `alienTrueForm` là tượng tĩnh, di chuyển chỉ dịch `root.position` nên bị **trượt**, chân tay cứng đơ, hay cắt vào bối cảnh/tàu. | Gắn **rig khớp động** (`arms[0/1]`, `legs[0/1]`, `torso`, `head`) cho `bossVexar` & `alienTrueForm` với hàm `pose('sit'|'walk'|'punch'|'slash'|'guard', t)` + kiểm `banDo(S)`. |
| **Màn xuất hiện Boss** | Kẻ mạnh quay góc thấp hất lên, ánh sáng kịch tính theo chương. | Boss đứng lộ thiên trên boong sáng trưng, thiếu huyền bí. | Tạo bối cảnh **`engine/sets/cung-dien-boss.js`**: Đại sảnh Ngai Vàng tối om trong Tàu Mẹ, ngược sáng tím, chỉ lộ **hình bóng sừng/áo choàng ngồi trên ngai** & **đôi mắt đỏ rực phát sáng** trước khi bước xuống! |
| **Hành tinh & Địa cầu** | Luật #15: không dùng khối trơn cho vật quan trọng. | `mars` & `earth` trong `s02`, `s12` dùng khối cầu 1 màu xanh/đỏ trơn. | Tạo **`engine/planets.js`**: texture 1024×512 địa hình lục địa/đại dương/hố thiên thạch + lớp mây xoay + khí quyển Fresnel sáng + ranh giới ngày/đêm chân thực. |
| **Pháp Tướng 10x** | Cao trào phải chuyển động mạnh, dồn lực. | `astralTitanEarth` đứng im như tượng đá. | Thêm animation nhiều pha: tụ sáng hiện hình → ngẩng đầu mở mắt rực sáng → 2 tay khổng lồ vươn lên ôm Trái Đất → đẩy mạnh bàn tay nghiền nát tia đỏ → áo choàng năng lượng cuộn sóng. |
| **Đánh nhau tốc độ cao** | Khung va chạm 2 tông + vệt tốc độ + đòn nối tiếp dồn dập. | Chỉ có 1–2 cú đấm đơn lẻ, thiếu màn bay va chạm liên tục. | Thêm **`skyClashFX(S)`**: 2 luồng năng lượng xanh–tím bay rượt đuổi & va chạm liên hoàn trên không (6–10 điểm nổ sóng xung kích chớp nhoáng khắp bầu trời kiểu Dragon Ball / One-Punch Man). |
| **Quần chúng** | Đông đúc, đa dạng mặt/quần áo/dáng, chuyển động nhẹ. | Lặp lại cùng kiểu quần chúng. | Hàm `diverseCrowd(S, n)` đảm bảo không trùng bảng màu áo/quần/tóc/kiểu tóc & chiều cao trong cùng 1 cảnh. |

## 2. Quy trình kiểm duyệt bắt buộc mới (KHÔNG render 12 phút mù quáng!)
Trước khi dựng full 12 phút v5, bắt buộc dựng và mở cho người dùng duyệt **1 clip demo kỹ thuật 15 giây (`demo-v5-combat.mp4`)** kiểm chứng trực tiếp 5 thứ:
1. Chuỗi hành động linh hoạt toàn thân của Kai (`actions.js`: chạy → nhún nhảy → đấm liên hoàn → đá xoay → gồng Overdrive).
2. Màn xuất hiện Boss Vexar ngồi trên Ngai Vàng trong Cung Điện tối (lộ hình bóng + mắt đỏ rực) rồi đứng dậy có khớp tay chân động.
3. Hành tinh Sao Hỏa / Trái Đất chi tiết thực tế (`planets.js`).
4. Màn bay va chạm năng lượng liên tục xanh–tím giữa Kai & Boss Vexar (`skyClashFX`).
5. Pháp Tướng 10x Trái Đất chuyển động sống động ôm che Trái Đất.

Chỉ khi người dùng **chốt đạt 10/10** trên clip demo 15 giây này mới mở rộng dựng full 12 phút v5!
