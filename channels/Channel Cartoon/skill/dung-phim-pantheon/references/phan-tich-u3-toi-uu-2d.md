# PHÂN TÍCH CHUYÊN SÂU VIDEO MẪU `u3.mp4` & CHUẨN TỐI ƯU THIẾT KẾ 2D

**Nguồn phân tích:** `/Users/user/Downloads/Video Mẫu/u3.mp4` (`1920x1080`, `30fps`, `508.1s`), phân tích trực tiếp trên 12 khung hình đa bối cảnh (`f_03`, `f_04`, `f_05`, `f_06`, `f_08`, `f_09`, `f_11`, `f_12`, `f_15`, `f_16`, `f_18`, `f_19`).

---

## 1. PHÂN TÍCH CHI TIẾT NHÂN VẬT & CÁC BỘ PHẬN

### 1.1. Đầu, Cổ & Phụ kiện khuôn mặt
- **Khối cầu 3D mềm (`f_03`, `f_04`, `f_12`, `f_19`):**
  - Không dùng màu đen bệt (`#000000`). Dùng gradient từ xanh-than đậm (`#12161c` / `#1b1a2c`) ở rìa tối lên xám-than nhạt (`#28303d` / `#3e3d4d`) ở vùng đón sáng.
  - **Viền sáng (Rim Light):** Chỉ chạy thành **vành cung mảnh ở cạnh đón sáng** (vàng kem `#f7e2b8` khi có nắng/đèn ấm, trắng xanh `#b8dcff` khi có ánh sáng lạnh/màn hình), không bao kín 360° cứng nhắc.
- **Cổ & Vùng giao cổ áo:** Đầu hơi lún nhẹ vào cổ áo, cổ ngắn cùng tông màu đầu; cổ áo là một vòng cung/elip hẹp tạo cảm giác đầu nằm bên trong cổ áo.
- **Kính, Tóc & Biểu cảm (`f_08`, `f_12`, `f_16`):**
  - Kính gọng mảnh sáng màu, tròng kính bán trong suốt để đọc rõ mắt và con ngươi bên trong.
  - Khi cười (`f_16`): hai mắt biến thành cung cong `^ ^`, miệng chữ D lấp lánh răng trắng.

### 1.2. Thân hình & Hệ thống Trang phục (5 kiểu áo chuẩn)
1. **Áo Hoodie (`f_03`, `f_04`, `f_09`, `f_19`):**
   - Thân áo hơi loe nhẹ từ vai xuống gấu (~`0.74H` → `0.78H`), vai bo tròn nối liền với tay áo (không có khe hở).
   - **Chi tiết bắt buộc:** Túi kangaroo phía trước (tối hơn màu áo ~8–10%), **2 dây rút trắng** rủ từ cổ, **mũ trùm sau cổ** tách 2 lớp sáng/tối.
2. **Áo Len Cổ Tròn (`f_04`, `f_08`, `f_16`):**
   - Bo cổ tay và bo gấu có **các vạch sọc dọc nhỏ (`ribbed`)**.
   - Trên thân áo có **họa tiết chữ `v` nhỏ lặp lại** mờ (~15% opacity) giả chất liệu len dệt.
3. **Áo Khoác Khóa Kéo (`f_06`, `f_16`):**
   - Đường khóa kéo thẳng hơi lệch theo hướng xoay người (`look`), cổ đứng + bo gấu + bo tay cùng một màu tối tương phản (`#2c2440`).
4. **Áo Gilê Len + Sơ Mi (`f_05`, `f_15`):**
   - Thân áo là **gilê cổ chữ V** để lộ **tam giác cổ áo sơ mi trắng** bên trong; **hai tay áo là tay sơ mi dài khác màu** có măng-sét gập ở cổ tay.
5. **Áo Vest / Blazer Công Sở & Áo Blouse (`f_12`, `f_15`):**
   - **Ve áo (lapels) gập chữ V** hai bên ngực, sơ mi trắng + cà vạt/nơ ở giữa, **khăn túi ngực (pocket square)** nhỏ màu trắng và 2 cúc áo.

### 1.3. Cánh tay, Khớp khuỷu & Bàn tay
- **Độ dày & Khớp nối (`f_16`, `f_19`):**
  - Nhìn cận cảnh ở `f_19`: tại điểm vai có **đường cong nếp vải nối vai**, tại **khớp khuỷu tay** khi gập có **đường cung khớp tròn mảnh** sẫm hơn màu áo ~15% giúp tay gập có khối 3D rõ ràng.
  - Bo cổ tay áo dày khoảng `0.12H` có 4–5 vạch sọc dọc nhỏ (`f_19`).
- **3 Tư thế Bàn tay chuẩn (`f_08`, `f_09`, `f_15`, `f_19`):**
  - *Nắm tay (`f_09`):* Khối tròn mập gọn (`~0.2H`), 4 ngón khép có nét sáng mảnh tách kẽ ngón, ngón cái tách rõ ở rìa.
  - *Cầm vật / Nắm vô lăng (`f_08`, `f_16`):* Thêm **viền sáng rim light mảnh ở mặt ngoài từng ngón tay** để tách ngón trên nền tối mà không dùng nét đen.
  - *Bàn tay mở đỡ vật lớn (`f_19`):* Các ngón tay thuôn dài cong nhẹ, viền sáng chạy dọc sống ngón tay, có **bóng đổ mềm** của vật đặt bên trên lòng bàn tay.

### 1.4. Chân & Bàn chân
- **Ống quần có vệt sáng gãy theo khớp gối (`f_06`, `f_11`, `f_15`):**
  - Vệt sáng mảnh chạy dọc mép trước đùi, gãy góc tự nhiên tại **khớp gối** rồi chạy tiếp xuống cổ chân.
- **Tư thế Ngồi ghế (`f_15`):** Đùi nằm ngang song song mặt ghế, đầu gối gập vuông ~90°, cẳng chân buông thẳng vuông góc với sàn, đế giày áp phẳng mặt sàn.
- **Tư thế Nằm (`f_09`, `f_11`):** Bóng đổ mềm chạy dọc dưới thân và hai chân dính sát mặt nền (cỏ hoặc mặt nước).
- **Bàn chân / Giày chữ D (`f_03`, `f_04`, `f_08`, `f_11`):**
  - Dáng **vòm chữ D** cân đối (không dài nhô quá mức), **đế phẳng dày** màu xám nhạt (`#cfd6dc`).
  - Ống chân cắm vuông góc vào phần vòm trên, và **viền sáng rim light** từ mép ống chân uốn cong liên tục lên đỉnh vòm giày.

---

## 2. KỸ THUẬT VẼ BỐI CẢNH 2D TRÔNG NHƯ 3D

1. **Đa dạng góc máy theo bối cảnh (không khóa cứng 1 góc ngang):**
   - *Mặt cắt 2 tầng (`f_03`):* Nhà cắt dọc để lộ 4 phòng (phòng ngủ, hành lang, bếp, phòng tắm), mỗi phòng có **tường bên nghiêng theo phối cảnh**, sàn gạch caro hội tụ và trần nhà có xà gỗ.
   - *Ngoại cảnh phố / trường học (`f_04`, `f_06`):* Tòa nhà luôn có **mặt trước (sáng)** và **mặt hông/mái (tối hơn 15–25%)**; đường nhựa và vạch bãi đỗ xe kẻ theo tia hội tụ về chân trời.
   - *Góc bậc thang thấp (`f_05`):* Bậc tam cấp dùng các dải ngang sáng–tối xen kẽ (mặt đứng tối, mặt bậc sáng) tạo độ nổi 3D.
   - *Góc nhìn từ trên cao (`f_09`):* Sân bóng bầu dục nghiêng nhẹ với vạch sân `10-20-30-40-50`, cột gôn 3D và đèn pha tiền cảnh.
   - *Nội thất có chiều sâu (`f_15`, `f_16`):* Bục gỗ có cạnh đứng tối và mặt trên sáng, tủ bếp nhiều lớp, màn hình phát sáng (`Q3 GROWTH`), cửa sổ kính có **vệt phản chiếu chéo** nhìn ra ngoại cảnh bên ngoài.
2. **Độ sâu trường ảnh (DOF) & Ánh sáng khí quyển (`f_08`, `f_16`, `f_18`, `f_19`):**
   - Trong xe hơi (`f_08`): Nội thất xe, vô lăng, màn hình GPS, cốc cà phê nét căng; cảnh phố và chân nhân vật ngoài kính chắn gió **làm mờ (`blur`)** + phủ vệt phản chiếu kính.
   - Cảnh quy mô lớn (`f_18`, `f_19`): Xếp lớp mây cuộn tiền cảnh che dưới tay/người, quầng sáng mặt trời (`radialGradient`), vật thể nhỏ (máy bay, ngôi nhà) tạo cảm giác khổng lồ.

---

## 3. LOGIC BỐ TRÍ & CHUYỂN ĐỘNG TRONG BỐI CẢNH

1. **Quy tắc đường chân trời (`hz`) & Vùng chiếm chỗ:**
   - Mọi nhân vật, xe cộ, ghế, thùng rác đặt theo `y` chân chạm đất và tỷ lệ thu nhỏ dần khi tiến về `hz`.
   - Không đứng xuyên vật thể: xe đậu đúng ô vạch (`f_06`), người ngồi đúng mặt ghế (`f_15`), người chụp ảnh đứng sau 3 chân tripod (`f_05` — chân tripod vẽ ĐÈ lên người, bàn tay nắm đúng thân máy ảnh).
2. **Đồng bộ hướng nguồn sáng:**
   - Khi nguồn sáng ở trên-trái (`f_04`, `f_08`) hay trên-phải (`f_19`), toàn bộ **mảng sáng mặt trời, bóng đổ dài trên nền đất, vệt sáng trên quần áo và rim light trên ngón tay/đầu** phải cùng một hướng.
3. **Chuyển động bám vật lý:**
   - Đi bộ: bước chân tính theo quãng đường (`phi = distance / (0.5 * H) * Math.PI`) để đế giày chạm đất không bị trượt.
   - Cầm/đỡ đồ vật (`f_05`, `f_08`, `f_16`, `f_19`): đồ vật bám chính xác vào tọa độ lòng bàn tay `arm.grip` và đổ bóng mềm lên tay/mặt đỡ.

---

## 4. LỘ TRÌNH TỐI ƯU TRỰC TIẾP VÀO `bo-cong-cu/nhan-vat-2d/char2d.js`

1. **Mở rộng hệ thống áo (`OUTFIT_TYPES`):** Bổ sung `sweater` (họa tiết `v` + gấu sọc dọc), `vest` (gilê chữ V + tay sơ mi có măng-sét), `suit` (ve áo blazer + khăn túi ngực + cà vạt), `hoodie` (mũ sau cổ + túi kangaroo + dây rút).
2. **Nâng cấp khớp khuỷu & bo tay (`drawArm`):** Tự động vẽ cung khớp khuỷu mảnh khi góc gập lớn và bo cổ tay có sọc dọc cho áo len/hoodie.
3. **Chuẩn hóa bàn tay mở/đỡ vật & viền ngón tay:** Thêm chế độ `handMode: 'fist' | 'point' | 'open'` với `rimLight` mảnh ở mặt ngoài ngón tay khi cầm đồ vật.
4. **Chuẩn hóa vệt sáng ống quần gãy theo gối & giày chữ D:** Giữ tỷ lệ giày chữ D cân đối, đế phẳng dày và viền sáng nối liền từ ống chân xuống đỉnh vòm giày.
5. **Helper bối cảnh 3D (`cameraDOF`, `windowGlass`, `stepStairs`, `castGroundShadow`):** Tách lớp làm mờ hậu cảnh qua kính xe/cửa sổ và đổ bóng đồng hướng trên mặt đất.
