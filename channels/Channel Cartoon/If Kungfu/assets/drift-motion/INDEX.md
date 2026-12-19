---
ngày: 2026-12-18
loại: Thư viện hoạt ảnh
nguồn: DriftPlus Gió Bụi V6
tags: [If Kungfu, Three.js, DriftPlus]
tóm tắt: 126 clip bổ sung cho nhân vật chính If Kungfu, 129 clip trong GLB.
---
# DriftPlus V6 · Phòng tập V4
- 2026-12-19 · **Son V6 Final** · [Bảng 4 trang phục Final](son-outfits.jpg) · [Gói Final (Studio + Tủ đồ + Biểu cảm)](Son-V6-Final.zip) · [Studio 126](Studio.html) · [Phòng tập 10 bài](forms/Studio.html) · [Mã tủ đồ](outfits.mjs). Hoàn thiện Áo Tanktop (vai rộng liền khối), Áo Học sinh (sơ mi trắng cộc tay & cà vạt sẫm), Cởi trần, Áo Gió Bụi; bỏ khối nhô dưới cổ, rút ngắn cổ cân đối, 5 ngón tay dài rõ nét viền mực đậm; đồng bộ lại toàn bộ 13 GLB & 7 gói ZIP.
- 2026-12-18 · Gió Bụi V6 · [24 sắc thái ánh mắt](expressions.jpg) · [So sánh 12 biểu cảm khi chuyển động](gaze.mp4) · [Bộ biểu cảm và Studio](DriftPlus-Faces.zip).
- 2026-12-18 · Gió Bụi V6 · [24 biểu cảm](expressions.jpg) · [Studio](http://127.0.0.1:4178/#motions) · [GLB mặc áo](DriftPlus-Faces.glb) · [GLB không mặc áo](athletic/Athletic-Faces.glb). Chọn Biểu cảm và Cận mặt. Chọn Theo động tác để khôi phục diễn xuất tự động.

Mỗi GLB Faces chứa 24 clip mặt dài 2,5 giây. Các clip điều khiển miệng, chân mày, mắt và má, không chứa chuỗi động tác toàn thân. Dùng Studio để kết hợp trực tiếp biểu cảm với động tác. Tạo lại bằng `node export-faces.mjs` và `node face-sheet.cjs` trong thư mục này.

- 2026-12-18 · Chỉ giữ [Gió Bụi V6 Final](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/DP004) trong dự án và Frame Studio. Hai trạng thái trang phục dùng chung 160 động tác và trình ghép combo.
- 2026-12-18 · Gió Bụi V6 · [Ánh mắt khi ra đòn](eyes.jpg) · [Thả lỏng, tung đấm và suy nghĩ](eyes.mp4). Hạ nhẹ đầu mày, nheo mí trong theo lực ra đòn. Giữ biểu cảm cũ cho các mẫu Toon khác.
- 2026-12-18 · Gió Bụi V6 không mặc áo · [Đai đỏ viền vàng, sẹo cũ và bụi trên thân, hai vai](athletic/belt.jpg) · [Đá xoay](athletic/belt-kick.jpg) · [Kiểm tra 6 GLB](athletic/validation.txt)
- 2026-12-18 · [Gió Bụi V6](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/idle) · Tùy chọn **Không mặc áo** trong Mô hình 3D, Động tác và Combo. Áp dụng cho 160 động tác và ghi nhớ trên trình duyệt theo khóa `frame.driftplus.shirtless`.
- 2026-12-18 · [Frame Studio · 160 động tác Toon](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/KF05) · [Đá xoay trên không](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/TK01) · 201 mẫu If Kungfu và 62 mẫu Toon khác. Chọn **Đổi nhân vật · Giữ động tác** để chuyển mẫu hoặc **Cận mặt** để xem biểu cảm.

Thư viện gồm 3 chuyển động gốc, 126 động tác DP, 6 bài võ KF, 4 bài tập EX, 20 phản ứng RX và 1 cú đá TK01. Studio tính tư thế khi phát. Tệp GLB gốc của từng mẫu vẫn giữ nguyên. Mẫu có mắt và mi riêng sử dụng hình dáng gốc khi chớp mắt và chuyển ánh nhìn. Bản không mặc áo hỗ trợ cả 160 động tác của DriftPlus V6.

Kiểm tra từ gốc kho bằng `node studio-web/test-kungfu.mjs`. Ngày 18/12/2026 đã nạp 263 GLB, thử tại mốc 46% của 160 động tác trên mỗi mẫu và đặt lại tư thế sau mỗi lần thử. Đây là kiểm tra dữ liệu ở một thời điểm. Cần xem trực tiếp khi chọn góc máy để đánh giá tiếp xúc chân, tay và vạt áo.

- 2026-12-18 · DriftPlus V6 · [Ánh mắt và biểu cảm](eyes.mp4) · [Cận mặt](Studio.html#DP001-face) · [Khoanh tay suy nghĩ](Studio.html#DP012-face) · [Thái Cực 36 thế](forms/Studio.html#KF05) · [Vân thủ](forms/Studio.html#KF05-6)

Chọn **Cận mặt** để xem chuyển động tròng mắt, mí và chân mày. Mỗi mắt có 10 kênh điều khiển hướng nhìn ngang và dọc, độ nheo, nhắm, khép nửa mi, độ mở, độ nghiêng, độ cong mí, kích thước mống mắt và đồng tử. Chuyển động được tính theo thời gian clip để giữ đúng biểu cảm khi tua. [Ảnh](eyes.jpg) · [Đối chiếu GLB](eye-check.mjs) · [Kết quả](eye-report.txt). KF05 và các clip DP091–107 có đường tay vòng cung và bước chuyển trụ.

- 2026-12-18 · [TK01 · Bay xoay móc sau 360°](forms/Studio.html#TK01) · [Quay chậm](forms/TK01-slow.mp4) · [Đòn kết bài Taekwondo](forms/Studio.html#KF02-36) · [GLB mặc áo](forms/DriftPlus-TK01.glb) · [GLB cởi trần](athletic/Athletic-TK01.glb)
- 2026-12-18 · [DP012 · Khoanh tay suy nghĩ](Studio.html#DP012) · Tay trái vào dưới, tay phải gác trên, sau đó cúi đầu. [Ảnh ở bốn góc](DP012.jpg) · [Kiểm tra ở 120 fps](fold-report.txt)
- 2026-12-18 · [DriftPlus cởi trần, bàn tay lớn hơn 8%](athletic/INDEX.md) · [Ảnh](athletic/preview.jpg) · [Taekwondo xoay 360°](forms/Studio.html#KF02-18) · [Thái Cực](forms/Studio.html#KF05) · [Vịnh Xuân](forms/Studio.html#KF06)
- 2026-12-18 · DriftPlus V6 · Gấu áo co giãn theo hai chân · [Đá cao](Studio.html#DP054) · [So sánh trước và sau](hem-comparison.jpg) · [Đo tiếp xúc](hem-report.txt)

Gấu áo nới theo góc mở chân và nâng cục bộ ở bên co gối. Áp dụng cho 126 clip rời, 6 bài võ, 4 bài thể lực và thiền, 20 phản ứng. Đã chỉnh tư thế thu chân khi đứng lên sau ngã ở RX14–20. Không thay quỹ đạo đá. Hàng trên trong ảnh so sánh là bản trước, hàng dưới là bản mới.

[Kiểm tra](hem-check.mjs) lấy mẫu 60 fps trên rig, so từng đỉnh áo với thể tích gần đúng của đùi và cẳng chân. Không phát hiện xuyên ở 35.567 mẫu. Phép đo không bao quát mọi tam giác hoặc mọi thời điểm giữa hai mẫu. [Đọc lại GLB](hem-glb.txt) kiểm tra cả các trọng số gấu áo. Dùng trình phát hỗ trợ morph target. Xuất bằng `node bake.mjs`, bổ sung lần lượt `--forms`, `--six`, `--reactions` cho từng bộ tương ứng.

- 2026-12-18 · [20 phản ứng trúng đòn, mất trụ và ngã văng](forms/INDEX.md) · [Xem RX16](forms/Studio.html#RX16) · [GLB](forms/DriftPlus-Reactions.glb) · [Thời điểm va chạm](forms/hit-timing.csv) · [ZIP](forms/DriftPlus-Reactions.zip)
- 2026-12-18 · [6 bài võ × 36 động tác, thiền, hít đất, plank và squat](forms/INDEX.md) · [Mở phòng tập](forms/Studio.html) · [GLB](forms/DriftPlus-10.glb) · [ZIP](forms/DriftPlus-Forms.zip)

Mở [bảng ảnh](Gallery.html) và chọn tư thế để xem [hoạt ảnh 3D](Studio.html). Giữ hai tệp HTML cùng thư mục. Trình xem chạy ngoại tuyến, dùng chuột kéo để xoay và cuộn để phóng to. Chọn 0.25× và **Mốc kế** để soi pha ra đòn. Chế độ liên tiếp chuyển thẳng giữa các bài độc lập.

[Ảnh giao diện](preview.jpg) · [Danh mục CSV](catalog.csv) · [GLB có hoạt ảnh](DriftPlus-126.glb) · [Gói xem và model](DriftPlus-126.zip)

| Mã | Nhóm | Số clip |
|---|---|---:|
| DP001–015 | Sinh hoạt | 15 |
| DP016–027 | Tấn pháp | 12 |
| DP028–046 | Boxing | 19 |
| DP047–061 | Taekwondo | 15 |
| DP062–078 | Karate | 17 |
| DP079–090 | Judo tập đơn | 12 |
| DP091–107 | Thái Cực Quyền | 17 |
| DP108–126 | Vịnh Xuân Quyền | 19 |

Các bài tập hoạt hình dùng nhịp biên đạo riêng, có cả biến thể và tổ hợp dùng chung thế thủ. Tên đòn và nguyên lý tham khảo [Kukkiwon](https://www.kukkiwon.or.kr/eng/board/read?boardManagementNo=56&boardNo=1368&menuLevel=3&menuNo=73&page=1&searchCategory=&searchType=&searchWord=), [England Boxing](https://www.englandboxing.org/wp-content/uploads/2026/02/EB_Boxing-Coaching-Handbook-Part-1_09_02_26.pdf#page=73) và [IJF](https://judo.ijf.org/techniques/Seoi-nage). Động tác đã điều chỉnh theo tỷ lệ đầu lớn, chi ngắn của DriftPlus. Chưa có võ sư thẩm định. Judo chỉ mô phỏng phần của người ra đòn, chưa có tiếp xúc hay ngã với bạn tập.

## Chuyển động V4 · 2026-12-18

Thử [đấm thẳng sau](Studio.html#DP029), [luồn chữ U](Studio.html#DP038) và [đá vòng](Studio.html#DP048). Phần ngực xoay quanh eo độc lập với hông. Vai, đầu và áo theo chuyển động này. Giữ nguyên các mốc thời gian V3.

- [Bảng biên độ](ranges.csv) so hướng từ hông đến giữa hai vai với thế xuất phát ở 60 Hz. Cả 126 clip đều có góc lệch cực đại lớn hơn V3. Trung bình của nhóm Boxing tăng từ 12,3° lên 24,0°, Taekwondo từ 19,6° lên 33,0°, Thái Cực Quyền từ 5,5° lên 10,0°.
- [Đo khớp V4](audit.csv) và [kiểm tra áo](cloth-check.mjs). Ba clip di chuyển gốc giữ 60 hình dạng vải. GLB dùng thêm 9 hình dạng cho eo và 64 hình dạng cho gấu áo, cần trình phát hỗ trợ morph target. Tại 520 điểm giữa mốc, sai lệch tối đa của 9 nút giữa GLB và rig là 0,01885 đơn vị và 2,67°.

## Lịch sử V3 · 2026-12-18

Mở [đá vòng](Studio.html#DP048), bấm **Mốc kế** hai lần để xem lúc co gối. Xem thêm [trung bình tấn](Studio.html#DP016), [đấm thẳng sau](Studio.html#DP029) và [đạp ngang](Studio.html#DP049).

- Sửa chiều mở gối và mô phỏng xoay quanh điểm tựa ở phần trước bàn chân. Thêm chuyển trọng lượng khi bước, xoay chậu và phối hợp nghiêng thân khi thu chân. 15 bài Taekwondo và DP126 dùng góc đùi, gối, cổ chân riêng khi chân rời đất. Thời lượng đá vòng giảm từ 1,73 xuống 1,42 giây.
- Thời lượng mới nằm trong [catalog.csv](catalog.csv). Ba clip gốc vẫn giữ nguyên.

## Lịch sử V2 · 2026-12-18

- Hông khởi động trước vai, thân nghiêng theo hướng dồn lực. Đầu hướng về mục tiêu, hạ cằm hoặc ngả theo nhịp thu. Đòn nhanh có khoảng chốt 35–54 ms. Thái Cực Quyền giữ chuyển động mềm. Xem [jab](Studio.html#DP028), [né chữ U](Studio.html#DP038), [đá ngang](Studio.html#DP049), [Vân thủ](Studio.html#DP096).
- Trên 520 mẫu giữa mốc, sai số lớn nhất giữa GLB và rig là 0,00764 đơn vị vị trí và 1,36° góc xoay. Phép thử khoảng cách cẳng tay và nắm tay với đầu dùng hình cầu xấp xỉ.

## Dùng trong phim

Nạp DriftPlus-126.glb bằng GLTFLoader và chọn clip theo tiền tố DP. Các clip gốc idle, walk, run vẫn có trong GLB. Rig điều khiển khối rời với morph target ngón tay và áo, không có skin. GLB dùng vật liệu gốc, trình xem dùng shader toon và rig chạy trực tiếp. Khi nối các thế xuất phát khác nhau, bố trí nhịp chuyển tấn và kiểm tra chân trụ.

```js
const mixer = new THREE.AnimationMixer(gltf.scene)
const clip = gltf.animations.find(c => c.name.startsWith('DP048 '))
const action = mixer.clipAction(clip).setLoop(THREE.LoopOnce, 1)
action.clampWhenFinished = true
action.play()
// Trong vòng lặp dựng hình, gọi mixer.update(deltaSeconds)
```

## Nguồn và kiểm tra

- [Biên đạo và IK](motion.mjs) dùng [actor V6](../magic-toon-v6/DriftPlus/actor.mjs). Truyền thời gian tính bằng giây vào rig(THREE).apply(move,t). Mã nguồn trong dự án dùng Three.js r170 từ .toon-tools.
- [Xuất GLB](bake.mjs) lấy mẫu ít nhất 60 Hz và giữ nguyên các mốc. [Nạp lại](verify.mjs) kiểm tra 129 clip và so khớp 646 mốc và 520 thời điểm giữa các mốc tại 9 nút đại diện.
- [Đo khớp](check.mjs) và [đo xoay](turns.mjs) trên rig ở 60 Hz. [Kết quả](qa.csv) có 13.233 mẫu. Khi chân trụ xoay, đo theo điểm tựa trước bàn chân. Phép đo không bao quát mọi va chạm lưới hoặc trượt khi chuyển clip.
- [Nguồn giao diện](viewer.html) → [đóng gói](build.py) → [chụp ảnh](test.cjs) → [tạo bảng ảnh](gallery.mjs) → [thử liên kết và bộ lọc](review.cjs). [Giấy phép Three.js](THREE-LICENSE.txt).

## Bối cảnh mới · 19/12/2026

- [Sân tập Đêm Trăng](scenes/moonlit-courtyard.html) · [Ảnh thẻ](scenes/moonlit-courtyard.jpg) · [Script render](scenes/render-son-scene.cjs). Dùng `?cinema` để tắt tự phát; các hàm `window.setMotion`, `window.setTime`, `window.setCamera` điều khiển Son trong bối cảnh.
- Bản xem thử: `channels/Channel Cartoon/If Kungfu/videos/son-moonlit-courtyard/son-moonlit-courtyard.mp4` (11,27 s, 1280×720). Chi tiết ở `videos/son-moonlit-courtyard/README.md`.
