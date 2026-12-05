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
  - `CLEO` *(chốt 29/11, nhỏ hơn Bo ~5%)*: da trắng ngà, tóc sóng dài nâu + kẹp hoa, cardigan hồng trễ vai + váy xếp ly `drawSkirt`. Biến thể: `CLEO_EVENING`, `CLEO_OUTFITS.straight`, `CLEO_OUTFITS.vNeck`.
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

## 3. Máy quay & Dựng nhịp (`cam2d.js`)
- `PACING`: nhịp cắt chuẩn (`1.8–2.8s/shot`, cao trào `0.5–1.1s/shot`).
- `SHOT_PRESETS`: 9 góc chuẩn (`wide`, `medium`, `ots`, `closeThird`, `pov`, `topdown`, `back`, `zApproach`, `lowAngle`).
- `applyCamera(ctx, cam, W, H)`, `camDolly(...)`, `camFollow(...)`, `camFocusHead(...)`, `camShake(...)`.
- `buildShotTimeline(shots)`, `evalTimeline(tl, t)` → tự động tính shot hiện tại & local time `lt`.
- `walkZ(t, z0, z1, ...)` → di chuyển trục Z 3D mượt.
- `drawLetterbox(ctx, W, H, barH)`, `drawPOVPhone(ctx, W, H, drawScreenFn)`.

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
