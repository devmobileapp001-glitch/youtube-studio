---
name: dung-phim-pantheon
description: Dựng phim hoạt hình 2D trông như 3D cho kênh PantheonIF bằng bộ nhân vật 2D đã duyệt và renderer của dự án, gồm Remotion hoặc lemo-opuscar. Có luật diễn xuất, máy quay, xếp lớp, đi/chạy/ngồi, cử chỉ tay, và luật viết component mới, rút từ góp ý của người dùng. Dùng khi người dùng muốn dựng/làm/sửa/render video, cảnh hoặc shot cho PantheonIF, hoặc gọi /dung-phim-pantheon kèm tên phim.
---

# Dựng phim PantheonIF

> **CẬP NHẬT 28/11/2026 (người dùng chốt):** kit cũ đã bị XOÁ. Nhân vật PantheonIF giờ dựng bằng chuẩn 2D mới:
> `channels/pantheonif/bo-cong-cu/nhan-vat-2d/` (README.md = bản thiết kế + luật bàn tay, chân, chuyển động; char2d.js = component).
> Phim mẫu: `channels/pantheonif/videos/crush-mafia/film2d/`. Các mục bên dưới nói về kit cũ, chỉ để tham khảo luật diễn xuất.

## Quy tắc áp dụng khi dựng hoặc sửa phim 2D

Đọc [quy tắc dựng và kiểm tra phim 2D](references/quy-tac-dung-va-kiem-tra.md), [hướng dẫn bối cảnh, đạo cụ & nhịp cắt cảnh 2D như 3D](references/boi-canh-va-dao-cu-2d.md) và **[đạo diễn tương tác, quần chúng, scale & nhịp cắt cảnh](references/dao-dien-tuong-tac-va-nhip-cat.md)** trước khi lên shot hoặc chỉnh cảnh. Áp dụng bảng kiểm trong file cho bản xuất, kể cả khi sửa riêng một đoạn.

- **BẮT BUỘC "Show, Don't Tell" — Chuỗi 4–5 nhịp cho MỌI sự cố / hành động cụ thể:** Tuyệt đối **không** để nhân vật đứng yên rồi chỉ kể sự việc (tai nạn, va chạm, cháy nổ, làm đổ đồ, sửa xe, trao nhận...) bằng lời thoại. Mọi sự kiện phải dựng đủ chuỗi: *Thiết lập/tín hiệu (`1.0–1.5s`) → Hành động chạm vật/người (`0.8–1.4s`) → Khoảnh khắc tác động & bối cảnh đổi trạng thái vật lý (`0.6–1.2s`: lon đổ, đường nứt, khói luồn khe cửa, xe phanh bụi) → Phản ứng & tương tác 2 người (`1.2–1.8s`) → Shot phản ứng quần chúng (`1.0–1.5s`)*.
- **Tương tác vật lý thật giữa Nhân vật ↔ Nhân vật & Nhân vật ↔ Bối cảnh/Xe hơi/Đạo cụ:** Nhân vật phải có hành động chạm/trao-nhận đồ, vịn vai/kéo lại, mở cốp xe xếp đồ, ngồi trong cabin nắm vô lăng nhìn đường mờ `DOF`, đẩy xe đẩy, mở cửa, làm thay đổi trạng thái bối cảnh và giữ nguyên hậu quả ở các shot sau.
- **Mật độ quần chúng 3 tầng (Xa – Giữa – Gần) & cá tính riêng:** Cảnh công cộng (sân bay, trường, siêu thị, hội trường) phải có tối thiểu **8–18+ quần chúng**; phố/quán ăn **5–10 người**; lớp học/văn phòng **4–8 người** — chia 3 tầng chiều sâu (tầng xa mờ `DOF`, tầng giữa diễn hành vi riêng bằng `crowdAct`, tầng gần tạo khung/parallax). Chỉ đồng bộ hướng nhìn khi có biến cố xảy ra.
- **Nhịp cắt nhanh & Đổi Scale rõ rệt (đo thực tế `u4: 1.95s`, `u5: 2.74s`):** Mục tiêu **`1.8–2.8s/shot`** (cao trào **`0.5–1.1s/shot`**), luôn luân phiên 3 bậc `H` (*Wide `85–117px`* ↔ *Medium `130–162px`* [trần tối đa ~30% khung / 324px] ↔ *Close-up / zoom focus giữ nguyên `210–290px` + `DOF`*), kết hợp `camDolly` nhẹ, `camFollow` và **Foreground Wipe** (cột trụ/xe hơi lướt qua tiền cảnh để chuyển cảnh mượt).
- Bám mẫu nhân vật đã duyệt. Kiểm chân trụ, nhịp đổi hướng, tóc cùng phép biến đổi với đầu, chiều dài tay, điểm cầm và lớp ở chỗ tiếp xúc.
- Giữ vị trí và trạng thái bối cảnh qua cú cắt. Giữ điểm chạm trong khung trước khi cắt sang hệ quả. Căn hướng nhìn và phân biệt phản ứng đám đông khi kịch bản có hai trạng thái đối lập.
- Kiểm nhịp hình, thoại, hiệu ứng và phụ đề ở tốc độ giao thực tế. Với dự án Remotion đang chạy, dùng composition và tài sản của dự án cho đoạn cần render.

## CỔNG KIỂM DUYỆT BẮT BUỘC TỪNG PHÂN CẢNH (Gatekeeper — Không đạt = Cấm qua cảnh mới)

Sau khi dựng **mỗi phân cảnh** (từng scene/shot), **BẮT BUỘC** xuất ảnh kiểm tra và tự kiểm duyệt trực quan đủ **7 tiêu chí bắt buộc** dưới đây. Nếu có bất kỳ vi phạm nào, **phải sửa triệt để ngay tại phân cảnh đó** rồi kiểm lại bằng hình ảnh trước khi làm cảnh tiếp theo hoặc render cuối:

1. **Bối cảnh 2.5D/3D giàu chi tiết — CẤM sơ sài, khoảng trống rỗng hay khối vuông thô:**
   - Mọi không gian (nhà cửa, phòng ốc, bàn ghế, xe cộ, đường phố, cửa hàng…) bắt buộc dùng thư viện bối cảnh/đạo cụ đã dựng (`rooms.js`, `publicSets.js`, `exteriors.js`, `extraSets.js`, `worldSets.js`, `vehicles.js`, `props.js`, `component-25d/*`, `chair3D`, `table3D`, `box3D`, `pillar3D`), có tối thiểu 2–3 mặt sáng/tối tạo chiều sâu hơi 3D, đổ bóng tiếp xúc (`castGroundShadow`/`ambientOcclusion`) và lớp mờ hậu cảnh (`cameraDOF`).
   - Không vẽ đồ vật/kiến trúc bằng các hình chữ nhật/khối vuông phẳng một màu, không để mảng tường/sàn/khung hình bị trống trải hoặc bố trí vật thể sai công năng/lệch phối cảnh chân trời.
2. **Quần chúng đông, đa dạng & tự nhiên (Đứng + Ngồi + Đạo cụ + Tâm điểm đám đông):**
   - Quần chúng phải đủ mật độ (công cộng `8–18+`, phố/quán `5–10`, lớp/phòng `4–8`), phối đa dạng trang phục/dáng người (`DIVERSE_CAST`, `TEE_*`, `MOM_APRON`), bố trí **ngẫu nhiên hợp lý cả người đứng lẫn người ngồi** trên ghế/bàn đúng công năng.
   - Mỗi người có tư thế, cử chỉ và **đạo cụ cầm tay tự nhiên** (`prop`/`farProp`: điện thoại, sách/vở, ly nước, túi xách, tai nghe…). Khi có **sự việc gây chú ý (`eventTime`)**, hướng mặt (`turn`, `headTurn`), ánh mắt (`look`) và biểu cảm (`worried`, `shock`, `laugh`, `grit`…) của cả đám đông phải quay **chuẩn xác về đúng tâm điểm sự việc** với độ trễ pha tự nhiên (`crowdAct`).
3. **Hành động & Chuyển động nhân vật đúng chuẩn thiết kế:**
   - Dùng hệ 8 hướng × 8 hành động (`TURNAROUND_8`, `ACTIONS_8`, `anim8`, `pickDir8(dx, dz, { action })`, `ACTION_DIR_RULES`): ngang trục X (`|Δx| ≥ 2|Δz|`) dùng `right`/`left`; chéo gần/xa dùng `frontRight`/`frontLeft` hoặc `backRight`/`backLeft`; đi thẳng trục Z dùng `front`/`back` cùng tỉ lệ `worldToScreen`. Mặc định ưu tiên 3/4 trước cho đối thoại/diễn xuất, ngang (`right`/`left`) cho `kick`/`jump`/`lie`; xem bảng đầy đủ tại Mục 8 [quy-tac-dung-va-kiem-tra.md](references/quy-tac-dung-va-kiem-tra.md). Bước chân tính theo quãng đường (`walkPose`, `walkArms`), không trượt chân, không đứng đơ (`breathe`, `blinkWave`).
4. **Góc quay, Hướng nhìn chuẩn xác & CẤM CẮT XUYÊN VẬT THỂ (Bàn, Ghế, Giường, Tường…):**
   - **Hướng nhìn & Trục góc quay (180° rule):** Khi đối thoại, tương tác hoặc nhìn sự việc, hướng thân (`turn`/`f`), `headTurn` và mắt (`look`) giữa các nhân vật và qua các cú cắt phải khớp trục logic **(`Math.sign(targetX - selfX)`)** — **tuyệt đối không** nhìn ngược hướng nhau hay sai góc quay.
   - **Không cắt/xuyên vật thể:** Nhân vật không bao giờ đứng, đi hay chồng nét cắt vào bàn, ghế, giường, tủ, kệ, xe hơi, trụ cột hay tường.
   - **Tư thế ngồi chuẩn xác 100%:** Mọi cảnh ngồi ghế/bàn phải dùng `sitPose` + `sitFit` + `drawSeated` (khóa đáy hông khít `seatY`, chân chạm sàn `groundY`, yếm bàn cao hơn đỉnh đùi/váy `≥ 0.04H–0.05H`, tách lớp `back`/`front`/`under`/`top`/`props` để ghế không đè đùi ở góc trước, tựa ghế che hông ở `back: true`, mặt bàn che đùi & giữ tay đặt đúng trên mặt bàn khi `handsOnTable: true`).
5. **Bám sát 100% Skill & Component có sẵn:**
   - Mọi nhân vật, biểu cảm, động tác và bối cảnh phải gọi trực tiếp component chuẩn trong `char2d.js` / `bo-cong-cu/` và tuân thủ mọi luật trong `references/` (Bo/Cleo đã duyệt, `-5%` Cleo, váy co giãn `drawSkirt`, `Show, Don't Tell` 4–5 nhịp, âm thanh `-14 LUFS`, 0s khoảng lặng). Cấm tự vẽ chắp vá bên ngoài làm lệch chuẩn.
6. **Hiệu ứng & Hiện tượng (Lửa, Ánh sáng, Gió, Phép thuật, Siêu năng lực, Sấm sét…) — Vẽ code sống động, CẤM ảnh tĩnh:**
   - **Cấm tuyệt đối** chèn ảnh tĩnh (PNG/JPEG sticker hoặc hình đóng băng) cho ngọn lửa, tia sáng, luồng gió, vòng phép thuật, luồng siêu năng lực, tia sấm sét, khói, tia lửa, hào quang hay bất kỳ hiện tượng tự nhiên/hiệu ứng nào.
   - Bắt buộc vẽ hoàn toàn bằng code Canvas vector động theo thời gian `t`: nhiều lớp lõi sáng trắng–vàng + quầng glow/bloom (`screen`/`lighter`), lưỡi lửa/luồng gió/tia sét gấp khúc ngẫu nhiên có chuyển động liên tục, hạt tàn lửa (`particles`/`dustPuffs`), tia quét (`godRays`, `spotlightBeams`, `teleportRings`) và hắt ánh sáng màu hiệu ứng lên viền `crispRim` của nhân vật/vật thể xung quanh sao cho chuẩn sát và bắt mắt nhất.
7. **Nhân vật luôn chuyển động linh hoạt, tự nhiên — HẠN CHẾ TỐI ĐA đứng yên không nói gì chờ thoại dẫn chuyện:**
   - Trong mọi frame/shot (đặc biệt là các đoạn đang chạy lời dẫn chuyện voice-over), nhân vật phải luôn có chuyển động chủ động, linh hoạt và tự nhiên: đổi tư thế tay/cử chỉ, bước dịch vị trí, xoay đầu/liếc mắt quan sát xung quanh, tương tác với đạo cụ hoặc bối cảnh, đổi biểu cảm theo diễn biến (kết hợp `breathe`, `blinkWave`).
   - **Hạn chế tối đa** tình trạng nhân vật đứng yên bất động, không nói gì, không làm gì chỉ để chờ thoại dẫn chuyện chạy qua; nếu đoạn dẫn dài thì phải chia chuỗi hành động/cử chỉ hoặc cắt góc máy bám sát nội dung đang kể.

## Thiết kế và quy tắc nhân vật 2D

Dùng [bộ chuẩn 2D và hướng dẫn tư thế](references/nhan-vat-2d.md), [tài liệu tối ưu 2D từ u3.mp4](references/phan-tich-u3-toi-uu-2d.md), [nâng cấp đồ họa từ u5.mp4](references/phan-tich-u5-toi-uu-2d.md), [phân tích bối cảnh 4 video mẫu](references/phan-tich-boi-canh-video-mau.md), [phân tích nhân vật, hành động & âm thanh videomau1](references/phan-tich-videomau1-nhan-vat-hanh-dong-am-thanh.md) cùng [component char2d.js](../../../channels/pantheonif/bo-cong-cu/nhan-vat-2d/char2d.js) cho dàn chính, vai phụ, quần chúng và nhân vật mới (kể cả áo ngắn tay `shortSleeve` / `withShortSleeve` / `TEE_*`). Các thông số riêng nằm trong preset tương ứng. H là đường kính đầu chuẩn dùng làm đơn vị tỉ lệ.
- **Biểu cảm & Hành động chuẩn `videomau1`:** Dùng đủ 9 biểu cảm (`calm`, `worried`, `angry`, `smile`/`happy`, `laugh` mắt `^ ^` + miệng chữ D, `grit` cắn răng 4 vạch, `shock`/`gasp` miệng chữ O, `smirk`/`bored`, `talk`), 4 trạng thái bàn tay (`open`, `point`, `hold`, `fist`) và bộ `BODY_POSES` mở rộng trong `acting.js` (`run`, `holdHands`, `sitLean`, `falling`, `skidLand`, `proneReach`, `wave`, `headLean` qua `poseByAngle`).
- **Helper bối cảnh, hiệu ứng & HUD 2.5D (`env/scene2d.js`):** `wallBanded`, `doorwayLight`, `floorReflection`, `rugPerspective`, `plantPot`, `wallArt`, `buntingFlags`, `shakerCabinet`, `chainLinkFence`, `cableCord`, `crowdDots`, `spotlightBeams`, `bleachers`, `shelfPerspective`, `attemptBadge`, `teleportRings`, `dustPuffs`, `statusPill` — dùng kèm `crispRim` (`4.8px`, `alpha 0.94`, viền border sáng rõ nét) đổi màu theo ánh sáng sân khấu/phòng.
- **Chuẩn âm thanh `videomau1`:** Master `-14 LUFS` (`LRA ~5.6 LU`, đỉnh `≤ -1 dBTP`), **0 giây khoảng lặng chết** (luôn có `ambience.py` + nhạc nền + SFX lấp đầy), nhịp thoại trung bình `~99 WPM` chừa khoảng thở `1–3s` cho hành động & SFX tự kể chuyện.

- **Bo đã chốt bản mới ngày 05/12/2026.** Dùng preset `BO` và [bảng chuẩn Bo tóc anime 360°](../../../channels/pantheonif/bo-cong-cu/nhan-vat-2d/tham-chieu/bo-anime-chuan.png) cùng [bảng xoay 7 góc](../../../channels/pantheonif/bo-cong-cu/nhan-vat-2d/tham-chieu/cast-turnaround-7-goc.png). Da mặt/cổ/tay tông kem nâu sáng ấm (`headPalette: ['#f8ebde', '#e2c7b0', '#b8957a']`, `faceInk: '#2d2124'`), tóc anime dấu phẩy gợn sóng xanh đêm bồng bềnh (`hair: 'anime'`, `hairCol: '#253b68'`, rẽ ngôi chữ M, lọn sóng 3D nhiều sợi tơ lụa, lộ tai nhỏ & tóc mai gọn, gáy tỉa ôm cổ đủ 360°), cổ ngắn gọn đúng trục cột sống kèm bóng cằm mềm. Giữ nguyên áo varsity `#2a2933`, tay áo kem `#efe4cf` tạo khối mềm, bo cam `#e8702a`/`#f07a2a`, chữ `B` + khóa/cúc ở mặt ngực trước, hai bàn tay cùng cỡ `0.22H` đồng tông da.
- **Cleo đã duyệt ngày 29/11/2026.** Lấy [bảng ba mẫu đã duyệt](../../../channels/pantheonif/bo-cong-cu/nhan-vat-2d/tham-chieu/cleo-ba-mau-toc-theo-huong-mat.jpg) và các preset `CLEO` (áo hồng trễ vai và váy xếp ly), `CLEO_OUTFITS.straight` (váy đen hai dây), `CLEO_OUTFITS.vNeck` (váy xanh xám cổ chữ V) làm chuẩn. Đầu trắng ngà có đổ khối, dùng 82% đường kính đầu gốc, để lộ cổ ngắn và bỏ vòng elip chân cổ. Mái nâu rẽ lệch, kẹp hoa, lọn ôm má và tóc sóng dài tới eo cùng lật ngang theo hướng quay mặt. Lớp tóc lưng nằm sau thân.
- **Thân, tay và chân Cleo.** Dùng đường cong từ vai qua ngực tới eo theo nét người dùng phác trên mẫu đen, với sáng và bóng dịu. Áo hồng giữ cổ ngang, góc trên màu trắng cùng vùng cổ, eo chiết và váy xếp ly. Gấu mẫu đen, xám và màu thay thế rộng tối thiểu 0,68H để phủ hai đùi ở hông. Cánh tay tạo khối bằng chuyển sắc mềm và bỏ viền cứng. Hai bàn tay trắng ngà cùng cỡ 0,18H. Hai chân trắng có chuyển sắc ngang, chân xa hơi sẫm để tách lớp.
- **Bàn tay.** Dùng khuôn nắm trong component và nối liền vào cánh tay. Hai bàn tay cùng cỡ, mặc định khoảng 0,22H và theo thông số riêng nếu preset có đặt. Giữ hướng tay theo tư thế. Tay xa giữ nét ngón. Tay gần tô một màu, kể cả khi chỉ, buông, đi bộ hoặc cầm đồ.
- **Thứ tự lớp tay, chân và đạo cụ.** Với `farProp`, vẽ vật trên bàn tay, tay áo xa và tóc lộ ngoài đầu. Chân, thân, đầu và phần mái phủ đầu che vùng vật giao với chúng. Nếu tay xa giao với đùi thì đùi che phần giao. Với `prop`, vật nằm trên thân, tóc, đầu và mặt ở vùng giao. Khi tay gần gập để nâng vật, xếp từ dưới lên theo thứ tự bắp tay (vai tới khuỷu), vật, cẳng tay (khuỷu tới cổ tay) và bàn tay. Căn điểm nắm của vật vào `arm.grip`, tâm lòng bàn tay tính theo hướng cẳng tay. Điện thoại đặt phần dưới thân máy vào lòng bàn tay, giữ điểm nắm khi nâng và hạ. Kiểm tra che mặt theo giao hình thực tế.
- **Chi tiết thân áo.** Thêm một hoặc hai nhóm chi tiết bám theo trang phục, như miệng túi, nếp vải, đường chiết eo hoặc gấu áo. Giữ nét trong hình thân và vẽ sau lớp tô khối, trước cúc, logo, tay và đạo cụ.
- **Chân và chuyển động.** Dùng chân có khớp hông, gối, cổ chân. Giữ bàn chân thấp nhất chạm sàn. Dùng `walkPose(phi)` và `walkArms(phi, amplitude)` cùng pha tính theo quãng đường. Hai tay đánh đối nhịp với chân, khuỷu chỉ gập về phía trước so với cánh tay trên kể cả lúc vung ra sau. Tính góc cẳng tay bằng góc cánh tay trên cộng độ gập dương và giảm biên độ khi dừng hoặc khi tay giữ vật. **Chọn góc người theo hướng đi:** đi ngang trục X dùng dáng nhìn ngang chuẩn (`TURNAROUND_POSES.side`, `turn = ±1`); đi tiến lại gần theo trục Z dùng dáng **chính diện hơi nghiêng** (`turn ≈ ±0.35..±0.55`); đi lùi sâu vào bối cảnh theo trục Z dùng dáng **quay lưng hơi nghiêng** (`back: true, turn ≈ ±0.35..±0.45`).
- **Ôm và hôn.** Bố trí hai người lệch nhau theo góc máy để đọc được cả hai gương mặt. Kiểm tra cổ tay, điểm đặt tay và hình phản chiếu ở tư thế áp sát nhất. Chọn góc nghiêng cho nụ hôn, đặt tay thấp hơn vùng mặt khi thích hợp. Khi ngồi mép giường hoặc ghế, hông có điểm tựa và chân đặt theo mặt sàn.
- **Không gian công cộng, đồ nội thất & bối cảnh 2D như 3D (chuẩn `u4.mp4`).** Bắt buộc đọc [hướng dẫn bối cảnh & đạo cụ 2D như 3D](references/boi-canh-va-dao-cu-2d.md) khi dựng mọi cảnh mới. Phải chia 5 lớp chiều sâu (ngoại cảnh mờ `cameraDOF` → vách kính phản chiếu 45° `windowGlass` & trụ cột tròn `pillar3D` → sàn phối cảnh 1 điểm tụ `floorGrid` → đồ nội thất/đạo cụ 2.5D nhiều mặt sáng/tối `box3D` → `godRays` + `vignette`), đồng bộ 1 hướng sáng cho `crispRim` nhân vật và `castGroundShadow`. Dùng cùng đường chân trời để đặt tỉ lệ người chính, quần chúng và nội thất; bàn phải ngang hông người lớn, vật dụng không phẳng bẹt một màu.

Phim mới dùng component 2D theo bộ chuẩn ở trên. Phần KIT cũ bên dưới dùng để tra cứu cách diễn ở các phim trước. Kịch bản viết trước bằng `/kich-ban-pantheon`. Thuần code: **cấm Google Flow/Veo** cho cả hình và thumbnail. Không đổi thiết kế Bo khi người dùng chưa duyệt.

Phim mẫu đã đạt chuẩn: `channels/pantheonif/videos/crush-angel/film/` (`v3.js` danh sách shot, `shots_a/b/c.js`, `o1.js` mở đầu, `mix3.py`).

## THIẾT KẾ NHÂN VẬT CỦA KIT CŨ (tham khảo)
`channels/pantheonif/bo-cong-cu/kit/CHUAN-NHAN-VAT.md` — phong cách One Small IF (`core/toon.js` v21). Tóm tắt:
- **Phong cách:** không nét viền đen, đầu cầu đen mờ, viền kép ấm/lạnh.
- **Vai, cổ:** vai tròn là đầu tay áo phồng; vòng cổ áo thấy rõ lòng tối; ở góc chính diện hai tay đẩy ra hai bên.
- **Chân:** ống cong liền, đứng thẳng hơi choãi, không cong vào nhau.
- **Tay:** khuỷu sát sườn, cẳng tay diễn, mỗi tư thế giữ 1.4–2.4 s.
- **Cầm đồ:** dùng `holdProp`. Nắm tay gắn liền đầu cẳng tay, nắm từ cạnh vật bằng 4 ngón ngắn, không chỉnh dx/dy bằng tay.
- **Tóc:** chi tiết theo kiểu. Lớp tóc sau luôn nằm SAU cổ, vai, thân.
- **Góc sau lưng:** `actFront(…, { back: true })`.

**Muốn đổi bất kỳ điểm nào trong chuẩn → hỏi người dùng trước.** Thư mục phim giữ bản sao kit → rsync từ `bo-cong-cu/kit/` trước khi render.

## BỐI CẢNH, ÁNH SÁNG, BỐ TRÍ LỚP (26/11/2026, bản 1)
Đọc `channels/pantheonif/bo-cong-cu/kit/CHUAN-BOI-CANH.md` trước khi dựng cảnh. Tóm tắt:
- **Một lớp máy:** phòng và người cùng `layer d=1`.
- **Đồ giữa phòng:** bàn, ghế… vào `stage` theo gy, qua `room.items`.
- **Cỡ người:** theo chiều cao thật, `sizeByHeight`; bàn phải ngang hông người lớn.
- **3 lớp:** trước/giữa/sau; không xếp hàng ngang; không ai đứng xuyên đồ đạc hay chồng quá 1/3 thân người khác.
- **Cỡ khung:** cảnh rộng `WIDE_Z = .62` (người lớp giữa ≈ 35–45% khung); cảnh trung `MED_HEAD = 230` (đầu ≈ 1/5 khung).
- **Ánh sáng:** một nguồn sáng chính, bóng cùng hướng.
- **Phản chiếu:** chỉ có trên nước, kính và sàn bóng.

## Quy trình

Các lệnh dưới đây áp dụng cho renderer lemo-opuscar. Với phim Remotion hiện có, dùng các composition, công cụ preview và lệnh render của dự án.

1. `sh channels/pantheonif/kit/new-film.sh channels/pantheonif/videos/<slug>/film`.
2. Viết kịch bản đạo diễn (mỗi nhịp: `[hình]` hành động + nét mặt, rồi thoại). Đọc lại: **tắt tiếng có hiểu không?** Nếu không, thêm hành động, cận đồ vật hoặc `thinkPic`.
3. Giọng Kokoro: `lines.py` → `tts.py` → `dur.json`. Thời lượng shot bám theo độ dài thoại.
4. Viết shot theo mẫu `(g, e, t, lt, d, use)` trong các file `shots_*.js`, nối vào danh sách `LIST` của engine (như `v3.js`): `[id, dur, fn, [[lineId, offset]], featherUseOffset]`.
5. **Kiểm ảnh tĩnh trước khi render:** `node core/render/still.mjs <film> t1 t2 … --q scene=<engine> --out <film>/stills/x`. Ghép thành tờ liên ảnh bằng `ffmpeg tile` rồi xem một lần. Duyệt theo **bảng kiểm** bên dưới.
6. Trộn âm (mẫu `film/mix4.py`): **giọng Kokoro ra 24 kHz, bản trộn 48 kHz → BẮT BUỘC `resample_poly(v, SR, sr)` trước khi chèn** (quên là giọng nhanh gấp đôi, cao như chuột chũi — lỗi 25/11). Sau khi trộn, nghe thử 1 câu hoặc kiểm `len(v)/sr` khớp `dur.json`.
   Còn lại: thoại ở đúng mốc, tiếng nền theo bối cảnh, hiệu ứng theo hành động, nhạc theo tâm trạng, giảm nhạc khi có thoại. Kiểm tra thoại không chồng nhau. Làm mượt tiếng bằng cumsum, không dùng `np.convolve` dài.
7. Render (`video.mjs --workers 4`, chạy nền), ghép tiếng, xuất bản xem 720p, gửi người dùng, ghi vào `INDEX.md`.

## LUẬT DIỄN XUẤT (bắt buộc; mỗi luật là một lần người dùng đã phải nhắc)

### 1. Di chuyển = bước thật, không bao giờ trượt
- Người: `walkTo()` cho nhân vật chính; `stride()` cho quần chúng, kể cả chạy (`run: true`), lên/xuống cầu thang (`yAt = x => stairY(x)`) và đi ra khỏi khung (`vanish: true`). Nhịp chân tính theo quãng đường.
- **Cấm** đổi `x` bằng `lerp` rồi vẽ `actFront` hay `standFront`, và cấm nhún `abs(sin)` để giả bước.
- Linda tự dùng dáng đi riêng (`p.linda`) để giữ tóc và áo.
- Động vật (chó…) di chuyển phải có chân bước theo quãng đường: chó dùng `dogTo()` + `biscuit` (`kit/props/dog.js`). **Cấm `PROPS.dog` cũ khi di chuyển** (không có chân bước). Con vật nào chưa có dáng đi thì **thêm vào kit trước**, không trượt prop.
- Khi sửa luật di chuyển, **rà cả cảnh cũ được dùng lại** (mở đầu, cảnh copy từ bản trước): `grep -n "lerp(" *.js | grep -i "dog\|PROPS\.\|actFront\|standFront"` để tìm chỗ còn trượt.
- Xe cộ và đồ vật bay thì được trượt, nhưng phải có nghiêng, nảy hoặc vệt gió cho hợp vật lý.
- Dừng lại thì quay chính diện (walkTo đã làm). Quay đầu hay đổi hướng phải có nhịp xoay, không lật tức thì.

### 2. Ngồi, đứng, tựa phải có chỗ dựa thật
- Ngồi luôn **trên một vật được vẽ**: ghế, ghế dài, giường, bậc thềm, sàn. Vật đó nằm trong `stage` ngay trước người, cùng chiều sâu.
- Hông chạm mặt ghế, chân chạm sàn, có bóng tiếp xúc. Ngồi sau bàn thì dùng `seatFront(…, VP, deskFn)`. Ngồi ngang thì dùng `poseGround`/`lindaPoseSide 'sit'` với `gy` = mặt sàn và ghế đặt đúng dưới hông.
- Hai người ngồi chung một ghế thì quay vào nhau, ở khoảng cách hợp lý, không chồng thân.
- Ngồi xổm, quỳ, nằm cũng phải chạm sàn thật. Không lơ lửng, không xuyên ghế hay bàn (luật "không xuyên vật thể").

### 3. Cử chỉ tay đa dạng, đúng cảm xúc
- **Cấm** lặp `cheer` hay `shock` (hai tay giơ lên) làm phản ứng mặc định. Mỗi cảnh dùng `cheer` tối đa một lần, chỉ cho niềm vui lớn thật sự.
- Chọn từ `POSES` (`acting.js`) theo cảm xúc:

| Cảm xúc / việc | Tay |
|---|---|
| Nói, giải thích | `talkArms` tự đổi (`speaking: true`), `explainR/L`, `both` |
| Lo lắng, ngại | `chest`, `hug` (ôm mình), `hideBack`, xoa gáy |
| Sợ, giật mình | `shock` (ngắn, rồi chuyển sang `hug`/`chest`) |
| Buồn | `rest`, vai chùng + `lookDown`, `wipe` (lau mắt) |
| Giận, khó chịu | `cross`, `hips` |
| Suy nghĩ | `think` (tay chạm cằm) |
| Đưa hoặc nhận đồ | `holdOut`, `reach` (tay ra hướng người kia) |
| Chỉ, ra hiệu | `point` |
| Vui nhẹ, an ủi | `explainR` lòng bàn tay mở, `chest` |
| Thờ ơ | `shrug` |

- Đổi cử chỉ trong shot bằng keyframe `arms: [[t, pose], …]`, mỗi tư thế giữ 1.4–3 giây (không vung tay liên tục — chuẩn 26/11). Khuỷu sát sườn, cẳng tay diễn, một tay diễn tay kia buông.
- **Quần chúng phải trộn tư thế** theo `seed`/`i`: người khoanh tay, người chỉ trỏ, người ôm mình, người quay sang nói với nhau. Không để cả đám cùng một dáng.
- Cầm đồ vật: `actFront(…, { prop: [i, name, opts] })` rồi `holdProp(g, p, r, i, name, opts)`. Vật tự đặt vào lòng bàn tay theo bảng `GRIP` (không chỉnh dx/dy). Đồ mới thì thêm dòng vào `GRIP`.

### 4. Không ai đứng im; biểu cảm rõ
- Luôn có idle (`actFront`). Người nghe gật đầu hoặc nghiêng đầu. Mặt rõ cảm xúc (`expr`: smile/sad/worried/scared/angry, `lookDown`) và đổi theo diễn biến, kèm `symbol`/`FX.emote` khi cần.

### 4b. Ánh mắt hướng về tâm điểm
- Quần chúng hay người đứng xem phải **quay mặt và nhìn về tâm điểm** của cảnh: `turn` và `look` = `Math.sign(xTâmĐiểm − xNgười)`. Tâm điểm ở trên cao (bay lên) thì thêm `lookUp: true`; người ở trên nhìn xuống thì dùng `lookDown`. Không lấy hướng theo chiều đi tới (lỗi 25/11: đám đông vây xem mà nhìn ra chỗ khác).

### 5. Máy quay có chiều sâu cảm xúc & Nhịp cắt cảnh (chuẩn `u4.mp4`)
- **Nhịp chuyển cảnh nhanh & cuốn hút (~1.3s/shot):** Không giữ một góc máy quá `3s`. Luân phiên 3 tầng nhịp: cao trào/phản ứng (`0.4–0.9s/shot`), hội thoại chuẩn (`1.2–2.2s/shot`), thiết lập/lia máy (`3.0–4.5s/shot`).
- **Luân phiên 9 góc quay & diễn xuất 3D (trục Z):** Toàn cảnh kiến trúc → Trung cảnh nhóm → Over-the-shoulder → Cận mặt lệch 1/3 + `cameraDOF` → POV tay cầm điện thoại/máy quét → Top-down Flatlay → **Góc quay từ phía sau lưng (`back`)** → **Đi tới/đi lui theo trục Z 3D (`walkZ` / `worldToScreen`)** → **Xoay người nhìn qua nhìn lại (`turnState`, `turnCycle` với `headTurn` quay trước thân)** (chi tiết tại [boi-canh-va-dao-cu-2d.md](references/boi-canh-va-dao-cu-2d.md)). Tránh chỉ cho nhân vật đi ngang trái–phải 2D đơn điệu và tránh cắt 2 shot liên tiếp cùng cỡ cảnh, cùng góc.
- Cận mặt dùng `headY`/`seatHeadY`/`sitHeadY` để không cắt mất đầu. Quyết định quan trọng = cận mắt + im lặng + `dof`.

### 5b. Góc máy (người dùng chốt 25/11)
- **KHÔNG** dùng biến dạng phối cảnh (`perspective`), khung nghiêng (`rot`, `dutch`) hay lắc xoay khung: chúng làm ảnh bị mờ, người dùng đã bỏ. Cũng không dùng kiểu tiền cảnh/hậu cảnh (bóng mờ ở mép khung).
- Tạo cảm xúc bằng: cỡ cảnh (toàn → trung → cận → cận đồ vật), máy cẩu hạ/kéo lùi (đổi `cy`, `z`), đẩy chậm, khung màn ảnh rộng (`bars`), lóe sáng ống kính (`flare`), ánh sáng.

### 6. Xếp lớp đúng chiều sâu
- Mọi thứ đứng trên sàn vẽ qua `stage().add(gy, fn)`: xa trước, gần sau.
- Cánh, tóc sau, áo choàng vẽ **sau lưng** nhân vật.
- Chữ, biểu tượng trên màn hình vẽ sau `g.setTransform(1,0,0,1,0,0)`.

### 7. Tỉ lệ đồ vật hợp lý
- Đạo cụ quan trọng phải đủ to để đọc được: ô dù có tán rộng hơn đầu và vai, cán dài hơn đỉnh đầu. Đạo cụ đúng tỉ lệ thật (`SIZE`, 1 m = 460·s px) rồi phóng nhẹ nếu là đồ then chốt.
- Nhân vật dáng gọn (chuẩn 25/11).

### 7b. Hiệu ứng, ánh sáng & hiện tượng (lửa, gió, phép thuật, siêu năng lực, sấm sét…)
- Vòng năng lượng phép màu là **hình tròn** (`AF.miracleAura`, `teleportRings`, vòng tròn + vòng nét đứt xoay + tia quét), không dùng khung chữ nhật (người dùng sửa 25/11).
- **Cấm dùng ảnh tĩnh (PNG/JPEG) cho mọi hiệu ứng & hiện tượng:** Mọi ngọn lửa, ánh sáng, luồng gió, phép thuật, siêu năng lực, sấm sét, khói nổ, tia lửa phải vẽ thuần code vector động theo `t` (lõi sáng + bloom + chuyển động hạt/nhánh + hắt ánh sáng lên `crispRim` nhân vật xung quanh) thật sắc nét, chuẩn vật lý và bắt mắt.

### 7c. Hook mở đầu
- Hook vào thẳng khoảnh khắc chính trong 1–2 giây đầu. Không dùng đoạn đi bộ hay thiết lập dài: người dùng thấy thừa và đã cắt 8 giây đầu của hook crush-angel (25/11).

### 8. Câu chuyện và bối cảnh
- Bối cảnh đa dạng: mỗi nhịp lớn một nơi mới hoặc một giờ khác trong ngày.
- Mỗi 30–45 giây có một bất ngờ hoặc một manh mối gây tò mò. Kết thúc nối lại hình ảnh mở đầu.
- Tắt tiếng vẫn hiểu: hành động + nét mặt + cận đồ vật + `thinkPic`; thoại chỉ là lớp phụ.

### 9. Chữ trên màn hình
- Không đè lên nhau. Không nằm sát dải đen (letterbox) hay bộ đếm. Đo chiều rộng nhãn trước khi đặt số bên cạnh.

## LUẬT COMPONENT: vẽ mới thì vẽ để dùng lại
- Bối cảnh, đồ vật, đạo cụ hay hiệu ứng mới **không vẽ thẳng trong file shot**. Thêm vào kit:
  - **Đồ vật:** `props/props-extra.js` (hoặc file prop theo nhóm) bằng `def(name, cat, view, note, fn)`. Chữ ký `(g, x, y, s, o)`, `(x, y)` là điểm chạm đất hoặc tay cầm.
  - **Bối cảnh:** `sets/<tên>.js`, xuất hằng số toạ độ (`GY`, `VP`, `U`…) cùng `draw(g, e, t, {tod})`, và `front()` cho tiền cảnh nếu có.
  - **Hiệu ứng:** `fx/<nhóm>.js`.
  - **Diễn xuất, máy quay:** `core/acting.js`.
- **Tham số hoá mọi thứ có thể đổi:** màu (`o.col`), trạng thái (mở/đóng, lộn ngược, ướt, sáng đèn), góc xoay, kích thước, `t` cho chuyển động. Không viết cứng số theo một cảnh.
- Mỗi component có một dòng chú thích (`note`) nói cách dùng. Thêm một dòng vào bảng `kit/README.md`, chạy lại catalog để xem ảnh.
- Sửa ở `channels/pantheonif/bo-cong-cu/kit/` (bản gốc), rồi `new-film.sh <film> --update`. Nếu lỡ sửa trong bản sao của phim thì chép ngược về bản gốc ngay.
- Lần sau cần đồ giống: tìm trong `PROPS`/`META`/catalog trước khi vẽ mới.

## Bảng kiểm ảnh tĩnh (trước mỗi lần render)
- [ ] **BẮT BUỘC — Tuân thủ đúng thiết kế chuyển động & quy tắc góc quay nhân vật trong bối cảnh:** Soi từng frame kiểm tra trước khi render để xác nhận nhân vật bám sát bộ thiết kế chuyển động đã duyệt (`TURNAROUND_8`, `ACTIONS_8`, `anim8`, `pickDir8`, `ACTION_DIR_RULES`, Mục 8 `quy-tac-dung-va-kiem-tra.md`): góc quay thân khớp đúng vector di chuyển `(Δx, Δz)` và đúng loại hoạt động trong bối cảnh, không tự ý dùng sai góc (ví dụ đi ngang bằng `front`, đá/nằm bằng `front`/`back`, hay sai lớp tay góc sau).
- [ ] **BẮT BUỘC — Di chuyển/chạy đi qua đi lại linh hoạt bằng chuyển động có sẵn, TUYỆT ĐỐI KHÔNG TRƯỢT:** Mọi pha đi qua, quay đầu, chạy đi/chạy lại phải dùng chuyển động chuẩn có sẵn (`anim8('walk'/'run', ...)`, `walkPose`, `walkArms`, `pickDir8`) kết hợp logic quay qua quay lại mượt (`turnState` / `turnValue` đi qua góc trung gian khi đổi hướng), tuyệt đối không trượt tới trượt lui hay lật hướng đột ngột.
- [ ] **BẮT BUỘC — Quy tắc tư thế nằm (`lie`):** Nhân vật nằm xuống mặt đáy/sàn mặc định **luôn ở góc nhìn ngang cơ thể** (`turn = ±1`, `right`/`left`); **chỉ khi góc quay từ trên xuống (`topDown: true`)** mới được nằm ở góc chính diện (`front`, `turn = 0`).
- [ ] **BẮT BUỘC — Kiểm duyệt thứ tự lớp bộ phận khi tương tác tiếp xúc cơ thể (ôm, hôn, nắm tay, khoác vai, va chạm…):** Soi kỹ khung áp sát nhất giữa các nhân vật để xác nhận các lớp chồng lên nhau (tay gần/tay xa, vai, thân, đầu, tóc, chân) chuẩn xác theo chiều sâu 3D — không xuyên thân, không đè ngược lớp và bám đúng điểm tiếp xúc.
- [ ] Có ai trượt không bước (người, quần chúng, động vật)? Đã grep `lerp(` quanh `PROPS.dog`/`actFront` ở **mọi** file cảnh, kể cả cảnh mở đầu dùng lại?
- [ ] Giọng đúng tốc độ (đã resample 24k → 48k)?
- [ ] Ai đang ngồi mà không có ghế hoặc vật đỡ, hay ghế lệch so với hông?
- [ ] Tay có lặp một dáng (giơ hai tay) ở nhiều người hoặc nhiều shot không?
- [ ] Mọi người xem có nhìn đúng vào tâm điểm (kể cả nhìn lên/xuống)?
- [ ] Có ai đứng im như tượng, mặt vô cảm khi cảnh cần cảm xúc? Quần chúng đã có hành động/biểu cảm cá tính riêng (chỉ đồng bộ khi cảnh cần hiệu ứng đám đông) chưa?
- [ ] Đầu bị cắt ở cận cảnh? Cánh, đồ vật vẽ sai lớp?
- [ ] Kiểm ảnh tĩnh ở dáng đứng buông tay và tư thế có giao hình. Mái và kẹp tóc Cleo có lật theo hướng mặt? Gấu áo Cleo đổi màu có phủ hai đùi? Tay xa có bị đùi che đúng chỗ? Chi tiết áo có nằm trong thân?
- [ ] Đạo cụ chính có đủ to, cầm đúng tay? Khi nâng và gập tay gần, vật có che bắp tay và nằm dưới cẳng tay, bàn tay? Điện thoại có bám lòng bàn tay ở khung giữa động tác và lúc giữ yên? Vật có che đúng phần mặt ở vùng giao?
- [ ] Ở tư thế ôm hoặc hôn gần nhất, có thấy cả hai gương mặt và đọc được vị trí bàn tay? Nếu có gương, kiểm tra cả hình phản chiếu.
- [ ] Chữ có đè nhau hoặc bị dải đen che?
- [ ] Tắt tiếng xem lại vẫn hiểu chuyện?
- [ ] Đồ vật hay bối cảnh mới đã nằm trong kit chưa?
- [ ] Bối cảnh & đạo cụ đã đạt chuẩn `u4.mp4` ([boi-canh-va-dao-cu-2d.md](references/boi-canh-va-dao-cu-2d.md)): đủ 5 lớp chiều sâu, vách kính phản chiếu 45°, sàn phối cảnh, đồ vật 2.5D có 2–3 mặt sáng/tối + bóng tiếp xúc, và `crispRim` khớp hướng đèn/cửa sổ?
- [ ] **Show, Don't Tell & Tương tác ([dao-dien-tuong-tac-va-nhip-cat.md](references/dao-dien-tuong-tac-va-nhip-cat.md)):** Mọi sự cố/hành động quan trọng đều có chuỗi 4–5 shot hành động + điểm chạm + bối cảnh đổi trạng thái (không chỉ kể bằng lời)? Quần chúng đủ mật độ 3 tầng (8–18+ ở nơi công cộng, 5–10 ngoài phố)? Nhịp cắt trung bình đạt `1.8–2.8s/shot` và đổi Scale (`Wide`/`Medium`/`Close-up`) liên tục?
- [ ] **Nhân vật luôn chuyển động linh hoạt, tự nhiên (hạn chế tối đa đứng yên chờ thoại dẫn chuyện):** Trong các đoạn dẫn chuyện/không thoại, nhân vật vẫn có hành động, cử chỉ, bước dịch, đổi ánh nhìn/biểu cảm hoặc tương tác đạo cụ tự nhiên theo mạch kể — không đứng đơ chờ lời dẫn chạy hết.
- [ ] **Cổng Kiểm duyệt Phân cảnh (Gatekeeper 7/7):** Bối cảnh giàu chi tiết 2.5D/3D không trống/không khối vuông thô; quần chúng đông (có đứng + ngồi + cầm điện thoại/sách/vở/ly nước) nhìn chuẩn tâm điểm khi có biến cố; không ngược hướng nhìn; **không cắt xuyên bàn/ghế/giường/tường**; tư thế ngồi dùng chuẩn `sitPose`/`sitFit`/`drawSeated`; mọi hiệu ứng/hiện tượng (lửa, sáng, gió, phép thuật, siêu năng lực, sấm sét…) vẽ vector động sắc nét bắt mắt (**không dùng ảnh tĩnh**); nhân vật luôn chuyển động linh hoạt tự nhiên không đứng yên chờ thoại dẫn chuyện; bám sát 100% skill & component?
- [ ] **Chống tái lỗi 2D (Mục 9 `quy-tac-dung-va-kiem-tra.md`, 05/12/2026):** Không tự chế `p._legs` (`gaitLegs`/`seated`) hay hack `pelvis()`; ngồi đúng giữa mặt đệm (góc 3/4, không đè gối tựa); lớp mền/chăn đặt hẳn phía trước `z` người ngồi (không xuyên mền); hiệu ứng má hồng/máu mũi/emote bọc đủ phép biến đổi đầu (`yOff`/`bodyRot`/`shift`/`hipX`/`torsoRot`) + `faceYaw`/`down` + clip tròn đầu; làm mờ thân mất quần áo dày 2 pass phủ lên sát cổ/vai (`-0.06H`); nối cảnh liền mạch không giật ngược tọa độ; phụ đề tối đa 2 dòng cân bằng với hộp nền căn giữa chuẩn xác; âm thanh không dùng white noise thô/tanh gắt hay bước chân quần chúng gây rè; xuất `1.25×` render trực tiếp `SPEED=1.25` + `atempo=1.25` giữ cao độ + quy đổi chương & `.srt`?

## SỬA PHIM ĐÃ DỰNG: CHỈ RENDER LẠI ĐOẠN BỊ LỖI (bắt buộc — người dùng nhắc 25/11)
Không bao giờ render lại cả phim khi chỉ sửa một đoạn (tốn thời gian và token).
1. **Chỉ sửa mã của đúng đoạn được yêu cầu.** Không "tiện tay" sửa các cảnh khác.
2. **Render riêng đoạn đó** bằng một scene bọc. Ví dụ `film/v4hook.js`:
   ```js
   import * as V from './v4.js';
   export const DUR = <giây kết thúc>;
   export const draw = (g, e, t) => V.draw(g, e, t + <giây bắt đầu>);
   export const fadeIn = 0, fadeOut = 0, post = V.post;
   ```
   Lệnh render: `node core/render/video.mjs <film> --q scene=v4hook --workers 4 --out out/seg.mp4`.
3. **Ghép đoạn sửa vào bản cuối và dùng lại bản âm đã duyệt khi các mốc vẫn khớp.** Ví dụ:
   ```
   ffmpeg -i seg.mp4 -i final.mp4 -filter_complex "[1:v]trim=0:A,setpts=PTS-STARTPTS[p];[0:v]setpts=PTS-STARTPTS[m];[1:v]trim=start=B,setpts=PTS-STARTPTS[n];[p][m][n]concat=n=3:v=1[v]" -map "[v]" -map 1:a -c:v libx264 -crf 14 -preset slow -tune animation -c:a copy out.mp4
   ```
   Đoạn ở đầu phim thì bỏ phần `[p]`.
4. Trộn lại âm thanh khi người dùng yêu cầu sửa âm, hoặc khi thoại, mốc hành động hay thời lượng đổi làm bản âm cũ lệch hình. Nếu thời lượng đoạn đổi, dịch các đoạn sau cho khớp.
5. Bản render toàn phim chỉ dùng cho lần dựng đầu tiên, hoặc khi người dùng yêu cầu.
6. **Chất lượng:** bản cuối xuất `-crf 14 -preset slow -tune animation` (1080p, ~6 Mbps trở lên). Bản xem dưới 30 MB chỉ để xem nhanh trên điện thoại nên mờ; muốn kiểm chất lượng thì cắt một đoạn ngắn ở chất lượng gốc để gửi.
