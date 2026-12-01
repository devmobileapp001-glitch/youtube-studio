- ngày: 2026-12-01
- loại: phân tích đồ họa bối cảnh
- nguồn: `/Users/user/Downloads/Video Mẫu/` (`mãu 1.mp4`, `mẫu 2.mp4`/`u4.mp4`, `u3.mp4`, `u5.mp4`)
- tags: `pantheonif`, `bối cảnh`, `2.5d`, `phối cảnh`, `ánh sáng`, `scene2d`
- tóm tắt 1 dòng: Phân tích chi tiết kỹ thuật dựng bối cảnh 2D trông như 3D từ 4 video mẫu (phối cảnh 2 hệ, tường phân dải, ánh sáng hắt, phản chiếu sàn, nhịp đạo cụ và phân lớp chiều sâu).

# Phân tích chi tiết cách vẽ bối cảnh từ 4 video mẫu (`Video Mẫu`)

Đối chiếu trực tiếp 96 khung hình trích xuất và 12 khung hình 1080p từ 4 video riêng biệt:
- `mãu 1.mp4` (`333.5s`, `1920x1080`, `30fps`) — nhiều cảnh nội thất gia đình, lớp học, cửa hàng tiện lợi, sân bóng đêm, phòng tắm tối.
- `mẫu 2.mp4` / `u4.mp4` (`629.5s`, `1920x1080`, `30fps`, trùng MD5) — nhà ga sân bay, cổng `C40`, quầy thủ tục, kính lớn nhìn ra đường băng đêm.
- `u3.mp4` (`508.1s`, `1920x1080`, `30fps`) — mặt cắt nhà 2 tầng, ngoại cảnh khu phố ngoại ô, trường học, phòng họp, hồ/biển.
- `u5.mp4` (`594.7s`, `1920x1080`, `30fps`) — phòng bếp, nhà trẻ, phòng khám, siêu thị 1 điểm tụ, phòng khách, nhà thi đấu thể thao 2 điểm tụ, hành lang tủ locker đêm.

---

## 1. Hai hệ phối cảnh chủ đạo (Perspective Systems)

Không dùng một kiểu phối cảnh cứng cho mọi cảnh; video mẫu luân phiên 2 hệ tùy loại không gian:

### 1.1. Hệ Front-Ortho 2.5D (Tường sau vuông góc + Sàn/Đồ vật phối cảnh)
- **Áp dụng:** Phòng ngủ (`mãu 1`), lớp học (`mãu 1`), tiệm tạp hóa (`mãu 1`), phòng khách (`mãu 1`, `u5`), phòng bếp (`mãu 1`, `u3`, `u5`), hành lang tủ locker (`u5`), phòng tắm (`mãu 1`).
- **Cấu trúc:**
  - Tường sau nằm **phẳng, vuông góc với camera** (giúp đọc rõ tranh treo tường, đồng hồ, bảng đen, tủ bếp, số tủ locker `208–218`).
  - **Chiều sâu 2.5D** tạo ra bởi:
    1. **Sàn nhà hội tụ 1 điểm tụ** (`floorGrid` hoặc ván gỗ / gạch caro thu nhỏ về đường chân trời).
    2. **Thảm trải sàn hình thang (`rugPerspective`)**: cạnh trên hẹp, cạnh dưới rộng, họa tiết thoi/caro thu nhỏ theo chiều sâu và có tua rua mảnh ở hai mép bên.
    3. **Khẩu độ mở sang phòng khác (`doorwayLight`)**: cửa mở hé lộ hành lang sáng hoặc tối hơn phía sau, thấy rõ khung cửa dày và cạnh cánh cửa mở nghiêng.
    4. **Đồ nội thất lệch trục nhẹ**: bàn học, giường, quầy thu ngân, tủ lạnh luôn lộ ít nhất 2 mặt (trên/trước hoặc trước/hông).

### 1.2. Hệ Full 1-Point / 2-Point Perspective & Mặt cắt (Cutaway)
- **1 điểm tụ sâu (`1-Point`):** Hành lang siêu thị `u5` (hai dãy kệ trái/phải + kệ đảo giữa + dầm trần và dải đèn tuýp chạy tụ về tâm), sảnh sân bay `u4`.
- **2 điểm tụ góc rộng (`2-Point`):** Nhà thi đấu `u5` (góc giao 2 bức tường đặt lệch ở ~62% bề ngang, 2 hệ dầm thép trần hội tụ về 2 hướng, vạch sân bóng rổ hình elip nằm phẳng trên sàn gỗ), phòng nhà trẻ `u5`.
- **Mặt cắt kiến trúc 2 tầng (`u3`):** Tường ngoài cắt ngang để lộ dầm sàn gỗ có đầu xà nâu đậm xen kẽ ô sáng, mái tam giác lộ vì kèo sọc chéo, mỗi phòng có 1 tường bên nghiêng tụ về tâm.

---

## 2. Cấu trúc Tường, Phào chỉ & Phong cách Lineless (Không viền đen)

- **Tuyệt đối không vẽ nét viền đen cho kiến trúc và đồ nội thất.** Tách khối hoàn toàn bằng chênh lệch sắc độ (value contrast `12–25%`), bóng đổ tiếp xúc và vệt highlight mảnh ở cạnh đón sáng.
- **Tường phân 2–3 dải ngang (`wallBanded`):**
  1. **Tường trên:** Tô gradient dọc nhẹ (trên tối hơn dưới ~6%, hoặc sáng dần về phía cửa sổ/đèn); có thể thêm sọc giấy dán tường cực mờ (`alpha 0.04–0.06`) hoặc gạch thẻ mờ ở bếp.
  2. **Nẹp ngang (`chair rail`):** Thanh ngang phân tách tại `~60–68%` chiều cao tường (từ trên xuống), luôn có **dải bóng đổ mảnh (`alpha 0.12`) ngay bên dưới** thanh nẹp.
  3. **Tường dưới (`wainscoting`):** Màu trầm hơn tường trên, hoặc ốp gỗ/gạch/đệm tường gym.
  4. **Chân tường (`baseboard`):** Cao `~4–6%` chiều cao tường, có **gờ sáng trên (+16% sáng)** để tách ranh giới tường và sàn.
  5. **Trang trí trần / viền trên:** Dây cờ tam giác treo võng nhẹ (`buntingFlags`) ở cửa hàng/nhà trẻ, hoặc dải băng màu trường học (`BADGERS!`, `OAKDALE`) chạy sát trần.

---

## 3. Ánh sáng, Vệt sáng hắt & Phản chiếu Sàn

### 3.1. Vệt sáng hắt từ cửa & cửa sổ (`Light Spill` & `God Rays`)
- **Cửa mở (`doorwayLight`):** Trong phòng tối/hơi tối (`mãu 1` phòng ngủ, phòng tắm đêm), ánh sáng từ hành lang hắt qua khe cửa thành **vùng sáng hình thang sắc nét** trên sàn, kèm **hạt bụi lơ lửng (`dust motes`)** trong luồng sáng.
- **Cửa sổ mái & cửa sổ bên (`godRays`):** Các dải sáng xiên song song (`alpha 0.08–0.16`) quét từ cửa sổ mái nhà thi đấu hoặc cửa kính lớn xuống sàn, kết hợp quầng sáng (`radialGradient`) quanh đèn trần/đèn bàn/hộp xà phòng.

### 3.2. Sàn bóng & Phản chiếu dọc (`floorReflection`)
- Các bề mặt sàn gạch hành lang (`u5`), sân bay (`u4`), sàn phòng khách gần nguồn sáng mạnh (`mãu 1` cảnh bếp cháy) đều có **lớp phản chiếu dọc lật ngược mềm (`alpha 0.08–0.16`)** của tủ locker, cột trụ, nhân vật hoặc ngọn lửa.
- Sàn gỗ nhà thi đấu (`u5`) dùng một mảng loang sáng rộng (specular sheen) tại vùng hứng sáng cửa sổ.

### 3.3. Độ sâu trường ảnh (`cameraDOF`) & Lớp không khí
- **Hậu cảnh ngoài cửa sổ / lớp xa:** Làm mờ `3–6px`, hạ độ tương phản và ngả nhẹ theo màu bầu trời (xanh nhạt ban ngày, tím-xanh đậm có chấm đèn vàng ban đêm).
- **Tiền cảnh tạo khung (Foreground Framing):** Đặt bàn học sinh (`mãu 1`), giỏ đồ chơi (`u5`), xe đẩy siêu thị (`u5`) hoặc thùng hàng sát mép dưới khung hình để tạo cảm giác camera đứng trong không gian thật.
- **Hạt & Khói:** Cảnh cháy (`mãu 1`) thêm dải khói cuộn xám mờ sát trần nhà; cảnh thu ngoài trời (`u5`) thêm lá vàng rơi.

---

## 4. Cách vẽ Đạo cụ, Kệ hàng & Trang trí Tường

| Thành phần | Kỹ thuật vẽ quan sát được trong 4 video mẫu | Helper tương ứng |
|---|---|---|
| **Kệ hàng & Tủ tạp hóa** | Không vẽ chi tiết từng món 100%; xếp theo **nhịp lặp 4–6 món/nhóm** cùng màu-cỡ, tem nhãn tối giản, mép kệ gắn **tag giá vàng nhỏ**, nóc kệ đặt thùng carton `box3D`. | `shelfPerspective`, `box3D` |
| **Cây xanh nội thất** | Chậu hình thang có vành miệng nổi + đai họa tiết thoi; lá oval nhiều sắc độ (lá sau tối hơn 15%) nối bằng cuống cong mảnh; không vẽ viền lá. | `plantPot` |
| **Cây ngoài trời & Nhà** | Tán cây gồm 2–3 khối tròn/mây sáng–tối; nhà có **mặt trước sáng, mặt hông tối hơn 18–25%**, cửa sổ chia ô + rèm/chớp, bóng đổ mái hiên. | `windowGlass`, `castGroundShadow` |
| **Tranh treo & Bảng** | Khung tối + **bo viền kem/trắng dày (`matting`)** + tranh tối giản (núi/mặt trời hoặc 2–3 khối tròn) + bóng đổ mảnh dưới khung; đồng hồ tròn 12 chấm giờ. | `wallArt` |
| **Cửa sổ & Tủ kính** | Khung chia ô chữ thập + **2–3 dải phản chiếu chéo 45°** + rèm sọc dọc xếp nếp 2 bên. | `windowGlass` |
| **Thiết bị & Xe cộ** | Vỏ 2 tông sáng/tối + viền bezel bo góc + màn hình phát sáng + đèn LED; xe có gân hông, kính phản chiếu 45°, vòm bánh tối. | `device3D`, `machine3D`, `car3D` |
| **Tủ bếp & Tủ y tế** | Cánh tủ kiểu Shaker có lòng panel lõm (`-8%`), tay nắm ngang/dọc tối giản, mặt đá nhô ra tạo **bóng đổ ngang 4–6px** dưới mép, gạch ốp tường lưới mờ. | `shakerCabinet` |
| **Hàng rào & Sân ngoài trời** | Lưới thép ô trám 45° + cột trụ + tường bê tông chân rào; mặt sân đêm có vũng sáng elip mềm dưới cột đèn và cụm cỏ chữ V nhỏ. | `chainLinkFence` |
| **Dây sạc & Trạm điện** | Dây cáp vẽ bằng `bezierCurveTo` rủ võng xuống sàn + đầu phích cắm bo tròn, ổ cắm nằm trong khung phát sáng xanh. | `cableCord` |
| **Đám đông khán đài lớn** | Hàng trăm chấm đầu + vai bo tròn thu nhỏ dần theo tầng khán đài (`rows`), phối màu đa dạng kèm đèn pha starburst 4 cánh. | `crowdDots` |
