---
ngày: 2026-12-11
loại: kịch bản + kế hoạch phim trường (Phần 2 của Tập 2 v7, nối sau s06 mới)
nguồn: ý tưởng người dùng 11/12 (Kai và Boss lao vào nhau → đánh từ Trái Đất ra khí quyển → Mặt Trăng → Sao Hoả → Boss bắn chiêu lớn vào Trái Đất → Kai thi triển Pháp Tướng, một tay che Trái Đất, một tay đỡ chiêu, tung nắm đấm khổng lồ, Boss nổ tung) + dàn ý cũ s07–s10 trong tap-2-v6-full-director.md
tags: earth-defender, tap-2, v7, dai-chien, vexar, mat-trang, sao-hoa, phap-tuong, astral-titan, toon-threejs
tóm tắt: 8 phân cảnh s07–s14 (~8:10) đánh liên tục không đứng nói; mỗi cảnh có bảng hành động – máy quay – hiệu ứng – lời Mỹ; tập 2 tổng ~14:30
---

# Tập 2 v7 · Phần 2: ĐẠI CHIẾN KAI vs OVERLORD VEXAR (Trái Đất → khí quyển → Mặt Trăng → Sao Hoả → Pháp Tướng)

**Nối tiếp:** s06 kết bằng Vexar lơ lửng dưới bầu trời đỏ, Kai ngước nhìn ("the real battle was about to begin").
**Thời lượng phần 2:** ~8:10 (490 s) → cả tập ≈ 6:20 + 8:10 = **14:30** (yêu cầu tối thiểu 13:00).
**Giọng dẫn:** như phần 1 (Kokoro `am_michael`, tốc độ 1,2, nghỉ 0,15–0,3 s). Lời dẫn chiếm ~55% thời lượng; phần còn lại là tiếng đánh + nhạc.
**Nhịp shot:** trung bình 1,3–1,8 s (~300 shot). Va chạm lớn: impact frame đen-trắng + rung ≥ 1,0 + SFX nhiều tầng (luật 20).
**Show, don't tell (luật 18):** không cảnh nào đứng nói. Mọi lời dẫn phủ lên hành động đang diễn ra.
**Cái kết (CLAUDE.md mục 10):** thắng nhưng có giá. Kai cạn sức rơi về Trái Đất, và một mảnh lõi đỏ của Vexar trôi ra sau Mặt Trăng (móc sang tập 3).

> Ghi chú: trong tin nhắn có chữ "Bo thi triển pháp tướng". Mình hiểu là **Kai** (Bo là nhân vật kênh PantheonIF). Nếu muốn khác thì báo lại.

---

## 0. Bộ chiêu thức (thiết kế trước khi dựng, luật 19 + 24)

### Kai: Kinetic Resonance Overdrive (tóc trắng dựng, hào quang cyan)
| Chiêu | Kiểu | Hình ảnh | Đã có trong engine |
|---|---|---|---|
| **Resonance Punch** (đấm luồng lực) | gần → xa | nắm đấm ra, luồng lực + vòng sóng âm (s05) | `forceBeam` + `punchNova` |
| **Ripple Barrage** (liên hoàn đấm) | gần | 12 cú đấm/giây, mỗi cú để lại vòng sóng nhỏ trên giáp Boss | `punchCombo` + `impactBurst` (4 bộ luân phiên) |
| **Pressure Blade** (chém ép khí) | xa | sống bàn tay chém ngang, lưỡi khí mỏng cyan xẻ mây / xẻ miệng núi lửa | `bladeArc`, `skySplit` |
| **Meteor Heel** (gót sao băng) | gần | lộn người, gót chân bổ dọc kéo vệt cyan, đóng Boss xuống đất | `fighterTrail` + mới: `heelArc` |
| **Resonance Rings** (búng vòng) | xa | búng ngón, vòng sóng xoay bay ra như đĩa, nổ khi chạm | mới: `ringShot` (dùng torus của punchNova) |
| **Kinetic Dome** (khiên) | thủ | bán cầu lục giác | `buildGiantDomeShield` |
| **ASTRAL TITAN** (Pháp Tướng) | tuyệt kỹ | Pháp Tướng cao gấp 10 lần Trái Đất, Trái Đất như viên bi trước ngực | `astralTitanEarth` + `deepSpaceCosmos` |

### Overlord Vexar: giáp đen–vàng, visor đỏ, áo choàng; Form 2 mọc 4 cánh năng lượng tím
| Chiêu | Kiểu | Hình ảnh | Engine |
|---|---|---|---|
| **Plasma Talons** | gần | móng vuốt vàng cào, để lại 3 vệt tím–hồng | `poseBoss('slash')` + mới: `clawTrail` |
| **Crimson Lance** | xa | tia đỏ từ 2 lòng bàn tay | `poseBoss('beamFire')` |
| **Gravity Well** | khống chế | quả cầu đen viền tím hút đá, xe, mảnh nhà | mới: `gravityOrb` |
| **Form 2: Void Wings + Eclipse Sword** | gần | 4 cánh tím, kiếm năng lượng dài 3 m | `setForm(form2 = 1)` + `bladeArc` màu tím |
| **Meteor Hail** | diện rộng | giật đá Mặt Trăng / Sao Hoả bay thành mưa thiên thạch | `meteor` + `impactBurst` |
| **CORE BREAKER** (chiêu lớn cuối) | tuyệt kỹ | tụ lõi đỏ–tím trước ngực, bắn cột tia hủy hành tinh thẳng vào Trái Đất | mới: `coreBreakerBeam` |

**Ngôn ngữ hình ảnh va chạm (dùng xuyên suốt):** mỗi lần hai nắm đấm hoặc đòn chạm nhau có:
- lóe sao nhọn và 2 vòng sóng (cyan phía Kai, tím phía Boss);
- tia lửa vệt hai màu đan xen;
- rung máy, impact frame 2 tông;
- vòng không khí vỡ (vòng trắng mỏng) lan rộng.

Trên trời thì mây bị thổi thủng thành lỗ tròn. Ngoài không gian thì không có lửa và khói, chỉ có tia lửa, ánh sáng và mảnh giáp.

---

## s07 · VA CHẠM ĐẦU TIÊN (bầu trời đỏ trên thành phố) · 6:20–7:20 (60 s)
**Bối cảnh:** quảng trường + phố đổ nát của s05/s06, trời đỏ mây tách (`buildBossCrimsonSky`), phông Codex `thanh-pho-chien-su` nhuộm đỏ.

| t | Hành động trên hình | Máy quay | Hiệu ứng | Lời |
|---|---|---|---|---|
| 0–2,5 | Vexar chúc đầu lao thẳng xuống. Kai khuỵu gối, đất lõm, bật thẳng lên. | chia đôi nhịp: góc từ trên đỉnh Vexar nhìn xuống → góc thấp sát chân Kai | vệt tím / vệt cyan, bụi vòng | L25 |
| 2,5–4 | Hai vệt sáng lao vào nhau giữa trời. | toàn cảnh rất rộng, máy đứng (tạo nín thở 0,4 s) | `speedLines` | — |
| 4–5,5 | **NẮM ĐẤM CHẠM NẮM ĐẤM.** Sóng chấn động thổi thủng mây thành lỗ tròn khổng lồ, kính cả khu phố vỡ. | head-on cận 2 nắm đấm → cắt toàn cảnh từ mặt đất | impact frame, vòng không khí vỡ 60 m, kính vỡ lấp lánh | — |
| 5,5–14 | Đánh liên hoàn trên không: đấm–đỡ–đá xoay–cùi chỏ. Mỗi chạm nổ một chùm lửa 2 màu. Máy quay vòng quanh hai người. | orbit 270°, 6 shot cắt nhanh 0,8–1,4 s, 2 cận đòn | `clashBurstPool` 5 bộ, `fighterTrail` | L26 |
| 14–17 | Vexar cào Plasma Talons, Kai ngửa người né, 3 vệt tím xẻ qua một toà nhà sau lưng: toà nhà trượt chéo theo vết cắt. | qua vai Vexar → toàn cảnh toà nhà trượt | `clawTrail`, nhà tách đôi | L27 |
| 17–21 | Kai xoay người dồn lực, **Resonance Punch** vào ngực Vexar. | góc bên rộng, rồi head-on vào ống kính | `punchNova` thu nhỏ | — |
| 21–25 | **Boss bị đấm xuống, đâm xuyên một toà cao ốc**: xuyên 4 tầng kính, cả toà sụp như domino, bụi cuộn cao 40 m. | bám theo Boss (`followThrow`) → cắt `topDown` cột bụi | `ruinsTimed` + bụi, kính, khung thép | L28 |
| 25–31 | Kai lơ lửng thở dốc nhìn xuống. Dân dưới phố nhìn lên. | cận mặt Kai → cận mặt dân (2 shot) | — | — |
| 31–38 | Trong bụi, hai mắt đỏ sáng lên. Vexar bước ra khỏi đổ nát, nhấc một tấm bê tông ném sang một bên, giáp nứt nhưng cười. | góc thấp uy áp, máy lùi chậm | mắt đỏ (như s06), đá rơi | L29 |
| 38–44 | Vexar dồn **Gravity Well**: quả cầu đen hút xe, cột đèn, mảnh nhà bay về phía nó → ném cả khối vào Kai. | toàn cảnh phố → cận quả cầu | `gravityOrb`, vật bay quỹ đạo xoắn | L30 |
| 44–50 | Kai dùng **Pressure Blade** chém đôi khối đổ nát đang bay tới, xuyên qua khe chém lao thẳng vào Vexar. | máy bay theo Kai xuyên qua khe (POV) | `bladeArc` cyan, mảnh rơi 2 bên | — |
| 50–56 | Kai húc Vexar đi lên: cả hai xé thẳng lên tầng mây đỏ. | ngửa máy dưới đất nhìn 2 vệt lên trời | 2 vệt quấn nhau | L31 |
| 56–60 | Dân, cảnh sát, một em bé nhìn theo hai vệt sáng biến mất trong mây. | cận dân, máy cẩu lên | — | — |

**Lời (s07)**
- L25: *"Vexar dove like a falling star. Kai launched straight up to meet him."*
- L26: *"Their fists collided over the city, and the shockwave punched a hole clean through the clouds. Then it turned into a blur of strikes, too fast for anyone below to follow."*
- L27: *"Plasma talons raked the air. Kai bent backward. The building behind him slid apart like butter."*
- L28: *"Kai answered with a Resonance Punch, and drove the Overlord straight through a skyscraper."*
- L29: *"For a moment, the dust stood still. Then two red eyes lit up inside it."*
- L30: *"Vexar bent gravity itself, ripping cars and steel out of the street and hurling the whole storm at Kai."*
- L31: *"Kai cut a path straight through it, and slammed into Vexar so hard that they both kept rising."*

---

## s08 · CUỘC CHIẾN TRÊN NÓC THÀNH PHỐ · 7:20–8:20 (60 s)
**Bối cảnh:** đỉnh các cao ốc, cầu kính nối 2 toà, tháp ăng-ten, bảng LED khổng lồ; mây đỏ dưới chân. Phông Codex mới: *đường chân trời thành phố nhìn từ trên mây đỏ lúc hoàng hôn*.

| t | Hành động | Máy | Hiệu ứng | Lời |
|---|---|---|---|---|
| 0–6 | Hai người lao ngang qua nóc nhà, va vào nhau trên không 3 lần liên tiếp, mỗi lần đổi hướng gắt như bi-a. | máy theo sau Kai (`trackSide`) → toàn cảnh 3 vệt gấp khúc | 3 vụ chạm liên tiếp, nhịp tăng dần | L32 |
| 6–12 | Vexar túm cổ chân Kai, quật Kai xuyên qua bảng LED khổng lồ: màn hình vỡ, chập điện. | cận tay túm → toàn cảnh bảng LED nổ | tia điện, mảnh LED rơi | — |
| 12–18 | Kai trượt trên nóc nhà, chân cày thành 2 rãnh, dừng sát mép. | góc thấp sát nóc nhà, đá bay vào ống kính | `footDebris`, 2 rãnh nứt | L33 |
| 18–24 | Vexar bắn **Crimson Lance** liên tiếp, Kai lộn nhào né từ toà này sang toà kia, nóc nhà phía sau lần lượt nổ. | toàn cảnh ngang 3 toà, máy lia theo | `beam` đỏ + `impactBurst` nhiều | — |
| 24–32 | Kai **Ripple Barrage**: 12 cú đấm liên hoàn vào giáp Vexar, mỗi cú một vòng sóng nhỏ, giáp vai Vexar vỡ một mảnh. | 4 cận đòn 0,5 s + 1 toàn cảnh, có 1 shot đóng băng 0,3 s đúng lúc giáp vỡ | vòng sóng nhỏ, mảnh giáp vàng bay | L34 |
| 32–38 | Vexar gầm lên: **Form 2**, 4 cánh năng lượng tím bung ra, kiếm Eclipse mọc từ cổ tay. | orbit quanh Boss, góc thấp | `setForm(1)`, cánh tím, gió thổi mây xoáy | L35 |
| 38–46 | Kiếm tím chém, Kai đỡ bằng khiên tay nhỏ, tia lửa tím–cyan bắn tung, cầu kính nối 2 toà đứt đôi. | 2 cận đối mặt qua lưỡi kiếm → toàn cảnh cầu đứt | `bladeArc` tím, kính rơi | — |
| 46–54 | Kai **Meteor Heel**: lộn người bổ gót xuống, Vexar bắt chéo tay đỡ. Lực dồn làm cả toà nhà dưới chân họ sụp từ đỉnh xuống. | máy trên đầu nhìn thẳng xuống (`topDown`) | `heelArc`, nhà sụp tầng tầng | L36 |
| 54–60 | Từ bụi, Vexar vỗ cánh vút thẳng lên khí quyển. Kai đuổi theo. | ngửa máy theo 2 vệt | sóng mây tròn | — |

**Lời (s08)**
- L32: *"Across the rooftops, they ricocheted off each other like cannonballs, three collisions in a single heartbeat."*
- L33: *"Vexar whipped Kai through a billboard the size of a football field. Kai carved two trenches across the roof... and stopped one inch from the edge."*
- L34: *"Then Kai unleashed the Ripple Barrage. Twelve punches in one second. And for the first time, the Overlord's armor cracked."*
- L35: *"Vexar roared. Four wings of violet fire tore out of his back, and a blade of pure darkness grew from his wrist."*
- L36: *"Kai's Meteor Heel came down like a hammer. Vexar blocked it, but the tower beneath them didn't."*

---

## s09 · XUYÊN TẦNG KHÍ QUYỂN · 8:20–9:15 (55 s)
**Bối cảnh (đổi màu dần):** mây đỏ → tầng bình lưu xanh thẫm → đường cong Trái Đất, cực quang xanh lục, nền đen có sao. Phông Codex mới: *đường cong Trái Đất nhìn từ tầng bình lưu, cực quang, viền khí quyển xanh*.

| t | Hành động | Máy | Hiệu ứng | Lời |
|---|---|---|---|---|
| 0–8 | Truy đuổi thẳng đứng: Vexar bay lên trước, Kai đuổi sau. Hai người xuyên lớp mây, mỗi lớp mây thủng một lỗ tròn. | máy bay phía trên nhìn xuống 2 người lao tới ống kính | mây thủng, `speedLines` | L37 |
| 8–14 | Ma sát: lớp vỏ lửa (như tàu vũ trụ trở về khí quyển) bọc quanh mỗi người, vệt lửa cam phía sau. | ngang hông, máy rung | vỏ lửa cam + vệt plasma | — |
| 14–22 | Đánh nhau vừa bay vừa xoắn ốc: đấm, đỡ, đá. Mỗi lần chạm, vòng không khí vỡ hình đĩa. | orbit nhanh quanh trục bay | `clashBurstPool` | L38 |
| 22–30 | Ra khỏi khí quyển: tiếng gió tắt hẳn, chỉ còn tiếng tim đập. Đường cong Trái Đất xanh, cực quang dưới chân. | toàn cảnh cực rộng, máy trôi chậm (khoảng lặng có chủ ý) | lửa tắt dần, tóc Kai thôi bay | L39 |
| 30–38 | Vexar bắn Crimson Lance vào một vệ tinh viễn thông. Kai lao ra đỡ, vệ tinh bị sượt, tấm pin mặt trời rụng xoay vòng. | qua vai Kai thấy tia lao tới | tia đỏ, mảnh tấm pin | L40 |
| 38–46 | Kai đẩy vệ tinh về quỹ đạo, quay lại thì Vexar đã ở ngay sau: đấm Kai bay về phía Mặt Trăng. | cận mặt Kai giật mình → Kai thành chấm sáng nhỏ dần | vệt cyan dài | L41 |
| 46–55 | Kai bay xuyên không gian, sao kéo thành vệt, Mặt Trăng lớn dần chiếm cả khung. | máy theo sau lưng Kai, Mặt Trăng to dần | sao vệt | — |

**Lời (s09)**
- L37: *"They tore through every layer of cloud on the way up. Friction wrapped them both in fire, like two meteors falling the wrong way."*
- L38: *"They traded blows in a spiral, each impact cracking the thin air into rings."*
- L39: *"Then the wind simply stopped. Below them, the whole curve of the Earth glowed blue, and the northern lights danced over the ice."*
- L40: *"Vexar fired at a satellite, just to see if Kai would save it. He did."*
- L41: *"That second of kindness cost him. One blow sent Kai flying a quarter of a million miles... toward the Moon."*

---

## s10 · TRẬN ĐÁNH TRÊN MẶT TRĂNG · 9:15–10:25 (70 s)
**Bối cảnh:** mặt Trăng xám, miệng hố, đá tảng, bụi mịn; trên trời **Trái Đất mọc** ở chân trời. Dựng 3D: mặt đất có hố (displacement), đá, vết bánh xe tự hành cũ, lá cờ nhỏ ở xa (chỉ minh hoạ, không chữ). Phông Codex mới: *chân trời Mặt Trăng, Trái Đất xanh lơ lửng trên nền đen, không người, không chữ*.

| t | Hành động | Máy | Hiệu ứng | Lời |
|---|---|---|---|---|
| 0–6 | Kai rơi xuống Mặt Trăng: hố mới rộng 80 m, bụi bay lên thành hình vòm chậm rãi (trọng lực thấp, bụi không cuộn). | toàn cảnh từ xa → cẩu xuống | `impactBurst` bụi xám, không khói, đá bay parabol chậm | L42 |
| 6–12 | Kai đứng dậy giữa hố. Vexar đáp xuống mép hố, cánh tím phản chiếu trên đá. Trái Đất mọc sau lưng họ. | góc thấp từ đáy hố, Trái Đất ở 1/3 trên | — | L43 |
| 12–22 | Đánh trọng lực thấp: mỗi bước nhảy cao 30 m, bụi bay theo đường cong; đấm làm hai người trượt xa hàng trăm mét. | toàn cảnh rộng (thấy hố, Trái Đất), có 1 shot slow-motion 0,5× đá bay | bụi parabol, vết trượt dài | — |
| 22–30 | Vexar chém Eclipse Sword: lưỡi tím xẻ đôi cả vành hố, vách đá sụp. | qua vai Vexar → toàn cảnh vành hố đứt | `bladeArc` tím khổng lồ | L44 |
| 30–38 | Kai đáp trả bằng **Pressure Blade**: lưỡi cyan và lưỡi tím va nhau giữa hố, chữ thập sáng chói. | head-on 2 lưỡi gặp nhau | 2 `bladeArc` giao nhau + vòng sáng | — |
| 38–48 | **Meteor Hail:** Vexar giật đá Mặt Trăng lên thành trăm thiên thạch, quăng mưa xuống Kai. Kai luồn lách giữa mưa đá, đấm vỡ tảng lớn nhất. | máy bay theo Kai giữa mưa đá (POV), rồi toàn cảnh | `meteor` × 60, `impactBurst` | L45 |
| 48–58 | Kai **Resonance Rings**: búng 5 vòng sóng xoay bay ra, phá cánh trái của Vexar. Vexar chao đảo. | toàn cảnh → cận cánh vỡ | `ringShot`, cánh tím tan thành hạt | L46 |
| 58–66 | Vexar túm Kai, dùng hết lực quăng Kai về phía một chấm đỏ xa xa: **Sao Hoả**. | cận tay túm → toàn cảnh Kai thành chấm sáng | vệt cyan dài | L47 |
| 66–70 | Vexar mở cánh lao đuổi theo. Mặt Trăng còn lại hố mới và vết chém. | toàn cảnh Mặt Trăng nhìn từ trên | — | — |

**Lời (s10)**
- L42: *"Kai hit the Moon at a speed no human body should survive. The dust rose in a perfect silent dome... and took a full minute to fall."*
- L43: *"Vexar landed on the crater's edge, with the Earth rising behind him like a trophy."*
- L44: *"His Eclipse Sword split the crater wall in two."*
- L45: *"Then he tore the Moon's own rocks loose and rained them down on Kai like a meteor shower."*
- L46: *"Kai flicked five resonance rings into the storm, and the fifth one shattered Vexar's wing."*
- L47: *"Furious, the Overlord hurled Kai across the solar system, straight at a small red dot. Mars."*

---

## s11 · TRẬN ĐÁNH TRÊN SAO HOẢ · 10:25–11:35 (70 s)
**Bối cảnh:** đồng bằng đỏ, sườn núi lửa khổng lồ (gợi Olympus Mons), hẻm vực sâu (gợi Valles Marineris), bão bụi đỏ cuộn ở chân trời, trời hồng nhạt, mặt trăng nhỏ Phobos trên cao. Dùng `realisticMars` khi nhìn từ xa. Phông Codex mới: *chân trời Sao Hoả, bão bụi, núi lửa khổng lồ xa xa, Phobos*.

| t | Hành động | Máy | Hiệu ứng | Lời |
|---|---|---|---|---|
| 0–6 | Kai xuyên khí quyển mỏng của Sao Hoả (lửa đỏ nhạt), cày một rãnh dài 1 km trên đồng bằng đỏ. | toàn cảnh từ trên → bám thấp theo rãnh | bụi đỏ, đá văng | L48 |
| 6–12 | Kai đứng dậy, phủi bụi đỏ trên vai. Bão bụi đang kéo tới phía chân trời. | cận → toàn cảnh có bão | bão bụi Codex + hạt bụi 3D | — |
| 12–20 | Vexar đáp xuống như thiên thạch tím, hai người lao vào nhau giữa đồng bằng, va chạm thổi bay một vùng bụi tròn. | toàn cảnh cực rộng, vòng bụi lan ra | vòng bụi đỏ 200 m | L49 |
| 20–32 | Đánh trong hẻm vực: đuổi nhau dọc vách đá, đá lở theo từng cú chạm. Vexar đá Kai xuyên một cột đá. | máy bay dọc hẻm vực (`trackSide`), 2 cận đòn | đá lở, `impactBurst` đỏ | L50 |
| 32–40 | Vexar dồn 3 **Gravity Well** cùng lúc, Kai bị kéo giằng 3 phía. Kai gầm lên, dồn Overdrive bùng nổ, phá cả 3 quả cầu. | orbit quanh Kai, rung mạnh | `gravityOrb` × 3, hào quang cyan bùng | L51 |
| 40–50 | Bão bụi ập đến, tầm nhìn còn 10 m. Chỉ thấy vệt cyan và vệt tím loé lên trong bão, rồi tiếng va chạm. | máy giữa bão, bóng 2 người, chớp sáng | bụi dày, chớp sáng va chạm | — |
| 50–60 | Kai tung combo 5 đòn kết thúc bằng **Resonance Punch** thẳng vào ngực. Vexar bị đánh văng lên sườn núi lửa, giáp ngực vỡ toác, lộ ra **lõi đỏ** đang đập như tim. | head-on cú cuối → toàn cảnh núi lửa | `punchNova`, mảnh giáp vàng | L52 |
| 60–70 | Vexar nhìn Kai, rồi nhìn lên chấm xanh nhỏ trên trời: **Trái Đất**. Hắn cười, mở cột truyền tống tím, biến mất. | cận mặt Vexar → chấm xanh trên trời → cột tím | `teleBeam` (như s06) | L53 |

**Lời (s11)**
- L48: *"Kai carved a mile-long scar across the plains of Mars before he finally stopped."*
- L49: *"Vexar landed seconds later. When they collided, the red dust blew outward in a ring you could see from orbit."*
- L50: *"They fought down a canyon deeper than the Grand Canyon, and the cliffs fell apart behind them."*
- L51: *"Three gravity wells pulled Kai in three directions at once. He didn't break. He overloaded."*
- L52: *"Inside the storm, one final Resonance Punch cracked Vexar's chestplate wide open, revealing a red core beating like a heart."*
- L53: *"The Overlord looked up at the tiny blue dot in the Martian sky... and smiled. If he couldn't beat the boy, he would take everything the boy loved."*

---

## s12 · CORE BREAKER NHẮM VÀO TRÁI ĐẤT · 11:35–12:30 (55 s)
**Bối cảnh:** quỹ đạo cao quanh Trái Đất, Mặt Trăng ở xa, tàu mẹ của Vexar; xen kẽ với quảng trường thành phố bên dưới. `deepSpaceCosmos` + `realisticEarth`.

| t | Hành động | Máy | Hiệu ứng | Lời |
|---|---|---|---|---|
| 0–6 | Cột tím giáng xuống ngay trước tàu mẹ, Vexar bước ra. Trái Đất to sau lưng hắn. | toàn cảnh vũ trụ: Vexar nhỏ trước Trái Đất khổng lồ | `teleBeam` | L54 |
| 6–16 | Vexar giang 2 tay, lõi đỏ trước ngực xoáy năng lượng từ tàu mẹ, từ không gian: **CORE BREAKER** tụ thành quả cầu đỏ–tím lớn dần, sấm tím bao quanh. | orbit chậm quanh Vexar, góc thấp ngửa lên | `coreBreakerBeam` giai đoạn tụ, hạt hút vào | L55 |
| 16–24 | Dưới mặt đất: trời đêm đỏ rực, dân ngẩng nhìn một ngôi sao đỏ lớn dần. Mẹ ôm con, cảnh sát buông bộ đàm. | 3 cận mặt dân + toàn cảnh quảng trường | trời ửng đỏ | L56 |
| 24–34 | Trên Sao Hoả, Kai nhìn thấy chấm sáng đỏ bên cạnh chấm xanh. Kai bật lên, bay hết sức xuyên không gian: tóc, hào quang kéo dài thành sao chổi. | cận mắt Kai → toàn cảnh Kai thành vệt | `fighterTrail` dài, sao vệt | L57 |
| 34–44 | **CORE BREAKER khai hoả:** cột tia đỏ–tím dày như một thành phố lao thẳng về Trái Đất. Mặt Trăng bị sượt, một miệng hố cháy đỏ. | theo đầu tia (máy bay cùng tia), rồi toàn cảnh | cột tia khổng lồ, Mặt Trăng cháy sượt | L58 |
| 44–55 | Kai bay chắn giữa tia và Trái Đất. Quá nhỏ: một chấm cyan trước cột tia khổng lồ. Kai nhắm mắt. | toàn cảnh cực rộng thấy tỷ lệ → cận mặt Kai nhắm mắt | im lặng 0,8 s trước cao trào | L59 |

**Lời (s12)**
- L54: *"Vexar reappeared above the Earth, with the whole mothership at his back."*
- L55: *"He began to charge the weapon his empire used to crack planets open. They called it the Core Breaker."*
- L56: *"Down in the city, the night turned red again. A second sun was rising... and it was aimed at them."*
- L57: *"Millions of miles away, Kai saw it. He pushed off Mars so hard the ground cracked for a mile."*
- L58: *"The Core Breaker fired. A beam wider than a city, carving past the Moon and straight toward home."*
- L59: *"Kai made it, just barely. But a single boy can't block a beam the size of a city. So he stopped being a single boy."*

---

## s13 · PHÁP TƯỚNG (ASTRAL TITAN) · 12:30–13:45 (75 s)
**Bối cảnh:** vũ trụ sâu (`deepSpaceCosmos`), Trái Đất `realisticEarth`, Pháp Tướng `astralTitanEarth` theo ảnh mẫu `assets/ref-astral-titan-earth.jpg`, `ref-astral-titan-v2-detail.jpg`, `ref-titan-head-fist-v3.jpg`.

| t | Hành động | Máy | Hiệu ứng | Lời |
|---|---|---|---|---|
| 0–6 | Kai mở mắt (mắt sáng vàng–cyan), hai tay kết ấn. Từ lưng Kai, một bóng sáng khổng lồ bắt đầu hiện ra. | cận mắt → trung cảnh kết ấn | hào quang đổi vàng, vòng ký tự xoay | L60 |
| 6–16 | **PHÁP TƯỚNG** dựng lên: thân sáng xanh–vàng, tóc dựng, cao gấp 10 lần Trái Đất. Trái Đất nhỏ như viên bi trước ngực. | máy lùi cực xa liên tục (zoom out lộ tỷ lệ), rồi góc thấp từ Trái Đất ngửa lên Pháp Tướng | `astralTitanEarth`, tinh vân, sao | L61 |
| 16–24 | **Tay trái Pháp Tướng khum lại che chở Trái Đất**, lòng bàn tay sáng, khiên lục giác vàng phủ quanh hành tinh. | cận Trái Đất trong lòng bàn tay, từ quỹ đạo | khiên lục giác bao Trái Đất | L62 |
| 24–36 | **Tay phải đưa ra đỡ thẳng cột Core Breaker.** Tia đâm vào lòng bàn tay, toé ra hàng nghìn tia tím quanh các ngón; ngón tay khép dần **bóp nghẹt cột tia** thành quả cầu sáng rồi bóp vỡ. | head-on lòng bàn tay → cận ngón tay khép → toàn cảnh | tia toé, bàn tay bóp, nổ sáng trong lòng bàn tay | L63 |
| 36–42 | Dưới mặt đất: dân thấy trên trời một bàn tay vàng khổng lồ che cả bầu trời. | 2 cận mặt dân + toàn cảnh trời có bàn tay | — | — |
| 42–50 | Vexar lùi lại, lần đầu run sợ. Pháp Tướng siết nắm tay phải, kéo ra sau như Kai ở s02 (cùng nhịp siết ngón → kéo hông → gồng). | cận nắm tay khổng lồ siết (giống s02) → cận mặt Vexar | sét vàng quanh nắm tay | L64 |
| 50–58 | **ASTRAL PUNCH:** nắm đấm khổng lồ lao tới. Tàu mẹ bị xé như giấy. Vexar giơ tay đỡ, giáp tan từng lớp. | head-on nắm đấm khổng lồ lao vào ống kính → toàn cảnh tàu mẹ vỡ | `seriousPunchWave` cỡ vũ trụ, impact frame, sóng quét ngang khung | L65 |
| 58–66 | **Vexar nổ tung**: lõi đỏ vỡ thành vòng sáng trắng lan ra như một siêu tân tinh nhỏ, mảnh giáp vàng trôi khắp không gian. | toàn cảnh cực rộng, máy đứng (để cái đẹp tự nói) | vòng sóng trắng, mảnh vỡ | L66 |
| 66–75 | Pháp Tướng tan thành hạt sáng, rơi như tuyết vàng xuống quanh Trái Đất. | máy trôi chậm quanh Trái Đất | hạt vàng | — |

**Lời (s13)**
- L60: *"Kai closed his eyes, and remembered every face in that plaza."*
- L61: *"Behind him, something enormous began to rise. An Astral Titan, ten times the size of the Earth itself."*
- L62: *"With one hand, it cradled the planet like something fragile."*
- L63: *"With the other, it caught the Core Breaker... and slowly, finger by finger, crushed it."*
- L64: *"For the first time in a thousand years, the Overlord was afraid."*
- L65: *"The Titan's fist came down with the weight of a world."*
- L66: *"And Overlord Vexar was gone, in a flash brighter than the sun."*

---

## s14 · CÁI GIÁ (kết tập) · 13:45–14:30 (45 s)
**Bối cảnh:** quỹ đạo → khí quyển → quảng trường lúc bình minh (dùng lại s05 với trời sáng).

| t | Hành động | Máy | Hiệu ứng | Lời |
|---|---|---|---|---|
| 0–8 | Kai trôi giữa không gian, tóc trắng xẹp xuống chuyển lại màu đen, hào quang tắt. Kai bất tỉnh, rơi về Trái Đất. | cận mặt Kai nhắm mắt → toàn cảnh Kai nhỏ dần về hành tinh | tóc đổi màu, vệt lửa trở về khí quyển | L67 |
| 8–18 | Dưới quảng trường lúc bình minh: dân thấy một ngôi sao xanh rơi xuống. Họ chạy tới hố nhỏ: Kai nằm giữa hố, thở yếu. Một em bé (từ s05) quỳ xuống nắm tay Kai. | toàn cảnh quảng trường → cận tay em bé nắm tay Kai | bụi lắng, nắng sớm | L68 |
| 18–28 | Kai mở mắt, cười yếu. Thử nắm tay lại: **bàn tay run, không còn tia điện xanh nào**. Nụ cười tắt dần. | cận bàn tay run → cận mặt Kai | không hiệu ứng (sức mạnh đã cạn) | L69 |
| 28–38 | Phía sau Mặt Trăng, trong bóng tối: một mảnh lõi đỏ nhỏ trôi giữa các mảnh giáp vàng… và **đập một nhịp**. | toàn cảnh tối, máy đẩy chậm vào mảnh lõi | đỏ sáng lên một nhịp | L70 |
| 38–45 | Màn hình đen. Tiếng tim đập thứ 2. | đen | — | — |

**Lời (s14)**
- L67: *"The Titan faded. The Overdrive burned out. And Kai fell back toward the planet he'd just saved."*
- L68: *"He landed in the same plaza where it all began. This time, the people ran toward him."*
- L69: *"Kai smiled, and tried to make a fist. Nothing happened. Saving the world had cost him everything he had."*
- L70: *"And far behind the Moon, in the dark, a small red shard of Vexar's core... beat once."*

---

## Tổng thời lượng & khối lượng

| Cảnh | Thời gian trong tập | Dài | Shot (ước tính) | Bối cảnh / tài nguyên mới |
|---|---|---|---|---|
| s07 | 6:20–7:20 | 60 s | 40 | nhà bị cắt trượt, nhà sụp domino, `gravityOrb`, `clawTrail` |
| s08 | 7:20–8:20 | 60 s | 40 | **bộ nóc cao ốc** (bảng LED, cầu kính, ăng-ten), phông Codex trên mây |
| s09 | 8:20–9:15 | 55 s | 34 | phông Codex đường cong Trái Đất + cực quang, vỏ lửa, vệ tinh |
| s10 | 9:15–10:25 | 70 s | 45 | **bộ Mặt Trăng** (hố, đá, bụi trọng lực thấp), phông Codex Trái Đất mọc |
| s11 | 10:25–11:35 | 70 s | 45 | **bộ Sao Hoả** (đồng bằng, hẻm vực, núi lửa, bão bụi), phông Codex |
| s12 | 11:35–12:30 | 55 s | 34 | `coreBreakerBeam`, tàu mẹ trong quỹ đạo |
| s13 | 12:30–13:45 | 75 s | 40 | `astralTitanEarth` (đã có), bàn tay che Trái Đất / đỡ tia / nắm đấm |
| s14 | 13:45–14:30 | 45 s | 24 | quảng trường bình minh, mảnh lõi đỏ |
| **Cộng** | | **490 s (8:10)** | **~300** | Tập 2 ≈ **14:30** |

**Lời dẫn:** L25–L70 (46 câu, ~770 từ). Tạo bằng Kokoro như phần 1 (`gen_vo` mới cho L25–L70), đo độ dài thật rồi mới chia shot (luật 17).

## Việc cần làm trước khi dựng (luật 19: concept trước)
1. **Ảnh concept Codex** (lưu `assets/ref-*.jpg`, soi trước khi dựng):
   - `ref-vexar-form2-wings-sword`: Form 2, 4 cánh tím và kiếm Eclipse, nhiều góc;
   - `ref-gravity-well`, `ref-core-breaker` (quả cầu tụ và cột tia);
   - `ref-titan-hand-earth`: tay che Trái Đất và tay đỡ tia;
   - `ref-moon-fight`, `ref-mars-canyon-fight`: bố cục cảnh.
2. **Phông Codex** (`bo-canh/`): nóc thành phố trên mây đỏ · đường cong Trái Đất + cực quang · chân trời Mặt Trăng có Trái Đất mọc · chân trời Sao Hoả có bão bụi và núi lửa · quảng trường bình minh.
3. **Component mới** (đưa vào engine để tái dùng):
   - `sets/mat-trang.js`, `sets/sao-hoa.js`, `sets/noc-cao-oc.js`;
   - `fx-power.js`: `gravityOrb`, `coreBreakerBeam`, `ringShot`, `heelArc`, `clawTrail`, `atmoFire` (vỏ lửa khí quyển);
   - `actions.js`: thế đánh trên không (đấm–đỡ–đá xoay, bổ gót, túm quật, ném), bay xoắn ốc.
4. **Âm thanh:** nhạc nền hành động cho cả phần 2 (nhịp trống, dây, kèn), lặng hẳn khi ra khỏi khí quyển (s09 22–30 s) và trước Pháp Tướng (s12 44–55 s). SFX va chạm nhiều tầng (luật 20).

## Thứ tự sản xuất đề xuất
s07 → s08 (dùng lại phố có sẵn, nhanh nhất) → s09 → s10 → s11 → s12 → s13 → s14. Mỗi cảnh qua cổng 3 vòng duyệt (check, duyet, mắt) rồi render riêng, ghép dần vào bản full.
