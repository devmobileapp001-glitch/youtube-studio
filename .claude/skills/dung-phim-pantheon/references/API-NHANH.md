# API Nhanh — Bộ Công Cụ Dựng Phim 2D PantheonIF (Token-Optimized Cheat Sheet)

> **Mục tiêu:** Tra nhanh toàn bộ component sẵn có chỉ trong 1 file. **KHÔNG** đọc từng file JS dài trừ khi cần sửa nội bộ component.
> **Thư mục gốc:** `channels/pantheonif/bo-cong-cu/nhan-vat-2d/` (entry: `char2d.js`, `cam2d.js`).

---

## 1. Nhân vật & Dàn diễn viên (`char2d.js`)

### Hàm vẽ chính
- `person(ctx, spec, pose)` → trả về `{ head: [hx, hy], R, near, far, torsoBox, drawArmsOver, shift, legOut }`.
- `spec` thường dùng: `{ ...BO, H: 135 }` (đơn vị `H` = đường kính đầu chuẩn).
  - **Trần kích cỡ:** Wide `H = 85–117`, Medium `H = 130–162` (tối đa ~30% khung 1080p); Close-up/zoom `H = 210–290` (+ `cameraDOF`).
- `pose` thường dùng:
  ```js
  {
    x, y,                 // tọa độ mặt sàn (chân thấp nhất tự chạm y)
    turn,                 // -1 (trái) .. 0 (chính diện) .. +1 (phải)
    headTurn,             // góc đầu riêng (quay trước thân 0.1–0.2s)
    back: false,          // true = góc quay lưng (sau / 3/4 sau)
    look: 0, down: 0,     // hướng mắt (-1..1), nhìn lên/xuống
    expr: 'calm',         // 'calm'|'smile'|'happy'|'laugh'|'worried'|'angry'|'grit'|'shock'|'smirk'|'talk'
    blink: 0, mouthOpen,  // chớp mắt (0..1), độ mở miệng khi 'talk'
    legPose: STAND,       // STAND | walkPose(phi) | sitPose(...) | anim8(...)
    armNear, armFar,      // [upperRad, forearmRad] hoặc dùng armL / armR ở chính diện
    armLMode, armRMode,   // 'open' | 'point' | 'hold' | false (fist)
    prop, farProp,        // (ctx, arm, H) => ... (đặt vật tại arm.grip)
    yOff, bodyRot, sweat,
  }
  ```

### Dàn nhân vật đã chốt (`presets/cast.js`)
- **Nhân vật chính (CẤM tự ý đổi màu/tóc/áo):**
  - `BO` *(chốt 05/12)*: da kem nâu sáng `#f8ebde→#e2c7b0→#b8957a`, `faceInk: '#2d2124'`, tóc `hair: 'anime'` xanh đêm `#253b68`, cổ ngắn gọn, áo varsity `#2a2933` + tay kem + sọc cam + chữ `B` ở mặt ngực trước.
  - `CLEO` *(chốt 29/11, nhỏ hơn Bo ~5%)*: da trắng ngà, tóc sóng dài nâu + kẹp hoa, cardigan hồng trễ vai + váy xếp ly `drawSkirt`. Biến thể váy dạ hội: `CLEO_EVENING`, `CLEO_OUTFITS.straight`, `CLEO_OUTFITS.vNeck`.
  - **Biến thể Cleo đội mũ len trắng 3D (`knitBeanieHat`, chốt 05/12 — đủ 360°):**
    - `CLEO_BEANIE` (`CLEO_OUTFITS.beanie`): mũ len trắng + cardigan hồng & váy navy gốc.
    - `CLEO_MATCHA` (`CLEO_OUTFITS.matcha`): mũ len trắng + áo xanh bơ pastel `#8db49c` + váy nâu caramel `#8e5d44`.
    - `CLEO_SKY` (`CLEO_OUTFITS.sky`): mũ len trắng + áo xanh thiên thanh `#8ab4d8` + váy xám than `#4b5568`.
    - `CLEO_BERRY` (`CLEO_OUTFITS.berry`): mũ len trắng + áo kem sữa `#efe2d0` + váy đỏ burgundy `#8f3147`.
    - `CLEO_LAVENDER` (`CLEO_OUTFITS.lavender`): mũ len trắng + áo tím oải hương `#b69cd6` + váy xanh denim `#405b82`.
- **Vai phụ & quần chúng:** `MAX`, `TANNER`, `AGENT`, `PILOT`, `GROUND_CREW`, `DAD`, `GRANDMA`, `BUSKER`, `COMMUTER`, `TRAVELER`, `VENDOR`, `KID`, `TEE_ORANGE`, `TEE_TEAL`, `TEE_PURPLE_GYM`, `TEE_GREY_GYM`, `MOM_APRON`.
- **Trộn quần chúng:** `DIVERSE_CAST` (mảng đa dạng sẵn), `withShortSleeve(preset, opts)`.

---

## 2. Chuyển động 8 hướng, Ngồi & Quần chúng (`motion/acting.js`, `parts/legs.js`, `env/scene2d.js`)

### Hệ 8 hướng × 8 hành động (`DIR8` & `ACTIONS_8`)
- `DIR8`: `'front' | 'frontRight' | 'right' | 'backRight' | 'back' | 'backLeft' | 'left' | 'frontLeft'`.
- `ACTIONS_8`: `'idle' | 'walk' | 'run' | 'kick' | 'jump' | 'sit' | 'wave' | 'lie'`.
- `pickDir8(dx, dz, { action })` → tự chọn hướng chuẩn theo vector di chuyển `(Δx, Δz)` & hành động.
- `anim8(action, dir, t, opts)` → trả về pose hoàn chỉnh (`turn`, `back`, `legPose`, `armNear`, `armFar`, `yOff`...) để spread thẳng vào `person(ctx, S, { x, y, ...anim8(...) })`.
- `TURNAROUND_8`, `TURNAROUND_POSES`, `ACTION_DIR_RULES`, `BODY_POSES`, `poseByAngle`.

### Đi bộ, Xoay người, Thở & Chớp mắt
- `walkPose(phi, amp = 1)`, `walkArms(phi, amp = 1)` → `phi` tính theo quãng đường thực (KHÔNG trượt).
- `blendPose(a, b, u)`, `breathe(t, seed)`, `blinkWave(t, seed)`.
- `turnState(t, fromTurn, toTurn, t0, dur)` / `turnCycle(...)` → đầu quay trước thân, không lật tức thì.

### Ngồi ghế / bàn (BẮT BUỘC dùng bộ 3 này — cấm đặt tay thủ công)
- `sitPose(opts)` + `sitFit(seatY, groundY, H, opts)` + `drawSeated(ctx, S, P, furnitureOpts)` → khóa đáy hông khít `seatY`, chân chạm `groundY`, tách đúng lớp ghế/bàn/tay (`handsOnTable: true`).

### Quần chúng & Tỉ lệ chiều sâu 2.5D
- `worldToScreen(wx, wz, cam)` + `CROWD_CAM` → quy đổi `(x, z)` sang `(sx, sy, H)` chuẩn phối cảnh.
- `crowdLayout(list, cam)` → sắp xếp theo chiều sâu (xa trước, gần sau).
- `crowdAct(seed, t, { eventTime, targetX, selfX, ... })` → mỗi người 1 hành vi/đạo cụ riêng; khi `t >= eventTime` cả đám đông quay chuẩn về `targetX` có độ trễ pha tự nhiên.

---

## 3. Máy quay Điện ảnh & Chuyển cảnh mượt (`cam2d.js`)
- **Nguyên tắc:** Hạn chế cắt cảnh cứng! Trong cùng bối cảnh dùng **Move Camera liên tục**; khi đổi bối cảnh dùng **Chuyển cảnh điện ảnh** (`renderTransition`).
- **Move Camera điện ảnh (18 kiểu chính — `CAMERA_MOVES`):**
  - `camPushIn(tx, ty, u, { fromZoom, toZoom, fromCx, fromCy, fromDof, toDof })` — Move dần lại gần nhân vật / phân cảnh (zoom-in mượt + tăng DOF).
  - `camPullBack(tx, ty, u, { fromZoom, toZoom, toCx, toCy, fromDof, toDof })` — Move dần ra xa thu nhỏ nhân vật, mở rộng bối cảnh & đám đông.
  - `camSnapZoomIn(tx, ty, u, { fromZoom, toZoom, overshoot, shakeAmp })` — **Zoom nhanh kịch tính** (Crash Zoom-In `0.3–0.6s`, có nảy nhẹ + rung vi mô cho cảnh sốc / punchline / phát hiện bất ngờ).
  - `camSnapZoomOut(tx, ty, u, { fromZoom, toZoom, toCx, toCy, overshoot })` — **Scale mở rộng bối cảnh nhanh** (Snap Pull-Out `0.35–0.65s` hé lộ nhanh toàn cảnh / đám đông / cú twist).
  - `camOrbit(tx, ty, u, { turnFrom, turnTo, zoomFrom, zoomTo, bgParallax: 520, fgParallax: 340, arcY })` — Move vòng quanh nhân vật xoay đồng bộ **cả bối cảnh phía sau** (trả về `turn`, `headTurn`, `deltaTurn`, `bgShiftX`, `midShiftX`, `fgShiftX`, `vpShiftX`; dùng kèm `orbitLayerX(orb, depth)` và `camParallaxLayer`).
  - `camTrackPath(waypoints, u)` — Lia máy one-take mượt qua nhiều sự việc/điểm `[{ cx, cy, zoom, dofBgBlur }, ...]` trong cùng 1 bối cảnh không cắt cảnh.
  - `camVertigo(tx, ty, u, { subjectZoom, bgZoomFrom, bgZoomTo, fromDof, toDof })` — **Dolly Zoom / Vertigo** (nhân vật giữ nguyên cỡ `subjectCam`, hậu cảnh phóng to/thu nhỏ ngược chiều `bgCam` + `dofBgBlur`).
  - `camCrane(cx, fromY, toY, u, { fromZoom, toZoom, bgParallaxY, fgParallaxY })` — **Crane Up/Down** (cẩu máy dọc từ trên cao xuống nhân vật hoặc bay lên cao mở rộng bối cảnh).
  - `camRackFocus(u, { direction: 'fgToBg'|'bgToFg', maxBlur, zoomFrom, zoomTo })` — **Rack Focus** (chuyển tiêu cự mượt `fgBlur` ↔ `bgBlur` giữa tiền cảnh và hậu cảnh).
  - `camOTSSlide(xA, xB, y, u, { zoom, bgParallax, fgParallax })` — **OTS Slide Glide** (trượt máy ngang mượt qua vai người tiền cảnh giữa 2 nhân vật đối thoại).
  - `camPeekReveal(tx, ty, u, { dir, panSpan, zoomFrom, zoomTo, fgTravel })` — **Peek Reveal** (ló dần khỏi trụ cột/cửa tiền cảnh `fgCoverX` hé lộ nhân vật/sự việc).
  - `camActionTrack(tx, ty, u, { hitU, hitWindow, baseZoom, impactZoom, hitDirX, shakeAmp })` — **Action Track + Hit-Stop** (bám tốc độ + khựng va chạm `hitStop` + bật zoom + rung định hướng).
  - **Quay toàn cảnh bối cảnh không có nhân vật (5 kiểu Establish — mở đầu trước diễn biến: nhà, trường học, sân trường, tòa nhà, thành phố, đường, núi):**
    - `camEstablishOrbit(pivotX, pivotY, u, { dir, zoomFrom, zoomTo, bgParallax, fgParallax, arcY })` — **Drone Orbit quanh công trình** (lượn vòng quanh ngôi nhà, trường học, tòa nhà, ngọn núi với parallax 3D đa lớp).
    - `camEstablishApproach(targetX, targetY, u, { fromZoom, toZoom, fromCx, fromCy, driftX, driftY })` — **Zoom tiến từ từ vào bối cảnh** (từ toàn cảnh rộng tiến dần về phía cổng trường / cửa nhà / ô cửa sổ sắp có diễn biến).
    - `camEstablishFlyover(u, { fromX, toX, fromY, toY, zoomFrom, zoomTo, bgParallax, fgParallax })` — **Bay lia Panorama (Flyover)** lướt ngang qua thành phố, con đường, sân trường, dãy núi.
    - `camEstablishTiltReveal(u, { cx, fromY, toY, fromZoom, toZoom, bgParallaxY, fgParallaxY })` — **Hạ máy từ bầu trời xuống** (mở đầu bằng mây trời/mặt trời rồi hạ mượt xuống hé lộ ngôi nhà/trường học/thành phố bên dưới).
    - `camEstablishPullReveal(focusX, focusY, u, { fromZoom, toZoom, toCx, toCy })` — **Lùi dần từ chi tiết mở ra toàn cảnh** (từ 1 cửa sổ/biển trường lùi ra thấy cả khu phố, thành phố hay thung lũng núi).
    - `establishLayerOffset(est, depth)` — trả về `{ x, y }` dịch chuyển parallax chuẩn theo độ sâu (`depth > 0`: nền xa, `0`: công trình chính, `< 0`: tiền cảnh).
  - `camFollow(tx, ty, { zoom, leadX, leadY })`, `camDolly(fromCam, toCam, u)`, `camFocusHead(hx, hy, R, { side, zoom })`, `camShake(frame, amp)`, `easeCinema(u)`, `easeSnap(u)`.
- **Chuyển cảnh điện ảnh không cắt cứng (`TRANSITION_TYPES`):**
  - `renderTransition(ctx, W, H, type, drawFrom, drawTo, u, opts)` — `type`: `'swipe' | 'wipe' | 'zoom' | 'match' | 'dissolve' | 'memory' | 'dream' | 'rewind'`.
  - `drawSwipeTransition(ctx, W, H, drawFrom, drawTo, u, { dir: 'left'|'right'|'up'|'down', blurStrength })` — Vuốt hình ảnh sang 1 bên kèm vệt mờ tốc độ (Whip-Pan).
  - `drawForegroundWipe(ctx, W, H, drawFrom, drawTo, u, { dir, color, widthRatio })` — Vật tiền cảnh mờ (trụ cột, tường, bóng xe) lướt qua che điểm đổi cảnh.
  - `drawZoomTransition(ctx, W, H, drawFrom, drawTo, u, { focalX, focalY, peakZoom })` — Đẩy zoom xuyên tâm điểm hòa sang cảnh mới.
  - `drawMatchTransition(ctx, W, H, drawFrom, drawTo, u, { dirX, dirY, travel })` — **Match-Action** nối khớp theo cùng hướng chuyển động giữa 2 bối cảnh.
  - `drawCrossDissolve(ctx, W, H, drawFrom, drawTo, u)` — Hòa tan mềm chuyển thời gian/cảm xúc.
  - **Hồi ức · Giấc mơ · Tua lui thời gian:**
    - `drawMemoryTransition(ctx, W, H, drawFrom, drawTo, u, { focalX, focalY })` — Tưởng nhớ/Flashback (push-in vào mắt/đầu + lóe vàng kem ấm).
    - `drawDreamTransition(ctx, W, H, drawFrom, drawTo, u)` — Giấc mơ/Tưởng tượng (trôi bồng bềnh + sương tím-xanh mơ màng).
    - `drawRewindTransition(ctx, W, H, drawFrom, drawTo, u, { showHud: true })` — Tua lui thời gian (kéo ngược + sọc quét + `◀◀ REWIND`).
    - `drawMemoryGrade(ctx, W, H, 'memory'|'dream'|'past', strength)` — Giữ tông màu & viền nhận diện xuyên suốt đoạn hồi ức/giấc mơ/quá khứ.
- **Tiện ích khác:** `PACING`, `SHOT_PRESETS` (9 góc), `applyCamera(ctx, W, H, cam)`, `buildShotTimeline(beats, fps)`, `evalTimeline(tl, frame)`, `walkZ(zFrom, zTo, u, opts)`, `drawLetterbox(ctx, W, H, barH)`, `drawPOVPhone(ctx, W, H, drawScreenFn)`.

---

## 4. Bối cảnh, Đạo cụ & Hiệu ứng 2.5D/3D (`char2d.js`)

### Hiệu ứng ánh sáng, chiều sâu & vật thể 2.5D (`env/scene2d.js`)
- **Ánh sáng & DOF:** `cameraDOF`, `windowGlass`, `castGroundShadow`, `ambientOcclusion`, `crispRim`, `doubleRim`, `vignette`, `godRays`, `spotlightBeams`, `doorwayLight`, `floorReflection`.
- **Vật thể 2.5D:** `box3D`, `pillar3D`, `chair3D`, `table3D`, `tableMetrics`, `floorGrid`, `car3D`, `device3D`, `machine3D`, `wallBanded`, `rugPerspective`, `plantPot`, `wallArt`, `buntingFlags`, `shakerCabinet`, `chainLinkFence`, `cableCord`, `bleachers`, `shelfPerspective`, `backsplashTiles`, `wallShelfProps`, `curtainWindow`, `wallClock`, `wallSwitch`.
- **Hiệu ứng & HUD động:** `teleportRings`, `dustPuffs`, `crowdDots`, `attemptBadge`, `statusPill`.

### Xe cộ & Đạo cụ ngoài trời (`env/vehicles.js`, `env/props.js`)
- Xe: `drawVehicle`, `wheel25D`, `sedan25D`, `suv25D`, `taxi25D`, `bus25D`, `truck25D`, `bike25D`.
- Đạo cụ: `palmTree`, `cityTree`, `trafficLight`, `beachUmbrella`, `building25D`, `archBridge`, `checkoutCounter`.

### 33 Bối cảnh có sẵn (dùng ngay, KHÔNG vẽ hộp vuông thô)
- **Trong nhà (`env/rooms.js`):** `drawKitchenRoom`, `drawLivingRoom`, `drawBedroom`, `drawBathroom`, `drawHouseCutaway`.
- **Công cộng (`env/publicSets.js`):** `drawSchoolHallway`, `drawClassroom`, `drawGymCourt`, `drawHospitalRoom`, `drawDoctorOffice`, `drawSupermarketAisle`, `drawConvenienceStore`, `drawAirportTerminal`.
- **Ngoại cảnh (`env/exteriors.js`):** `drawSkyClouds`, `drawDesertHighway`, `drawSuburbanStreet`, `drawParkingStorefront`, `drawSoccerFieldNight`, `drawStadiumNight`, `drawOceanPierSunset`, `drawCarCabinPOV`.
- **Mở rộng (`env/extraSets.js`):** `drawDaycareRoom`, `drawBoardroom`, `drawDinerExterior`, `drawTalkShowStage`, `drawSchoolExterior`, `drawFootballFieldTopDown`, `drawLakeDock`, `drawMountainPeak`.
- **Thế giới (`env/worldSets.js`):** `drawLibrary`, `drawCityDowntown`, `drawCrosswalkStreet`, `drawRiverBridge`, `drawTropicalBeach`, `drawSupermarketCheckout`.
- **Hệ 2.5D JSON (`component-25d/index.mjs`):** `drawSet`, `views`, `drawActor`, `drawAudience`, `finishes`, `finishWall`, `perspective`, `layer`, `path`, `shade`.

---

## 5. Âm thanh (`channels/pantheonif/bo-cong-cu/am-thanh/`)
- `tts_edge.py`: tạo giọng đọc + mốc thời gian; nếu dùng Kokoro 24 kHz → **bắt buộc** `resample_poly(v, 48000, 24000)`.
- `ambience.py`: nền âm thanh bối cảnh (đảm bảo **0 giây khoảng lặng chết**).
- Master chuẩn: **`-14 LUFS`**, đỉnh **`≤ -1 dBTP`**, duck nhạc nền khi có thoại.

---

## 6. Kiểm tra nhanh bằng script trước khi render
```bash
node channels/pantheonif/bo-cong-cu/nhan-vat-2d/check-scene.mjs <đường-dẫn-file-scene>
```
Script kiểm tự động: import tồn tại trong `char2d.js`/`cam2d.js`, cấm ảnh tĩnh cho hiệu ứng VFX, cấm trượt `lerp` thiếu `walkPose`, cảnh báo ngồi thiếu `drawSeated`/`sitFit`, cảnh báo sửa đè `BO` trái chuẩn.
