<!-- ngày: 2026-10-29 | loại: thiết kế nhân vật chuẩn | nguồn: 4 ảnh người dùng tạo bằng ChatGPT từ prompt-nhan-vat.md (Downloads/new channel) | tags: Tuesday Glitch, TUE, character sheet, biểu cảm, thiết kế | tóm tắt: thiết kế chuẩn TUE 2.0 (đã duyệt): character sheet + 9 biểu cảm + avatar + banner gốc; cách tạo lại và quy tắc giữ nhất quán -->
# Nhân vật chuẩn: TUE 2.0 (đã duyệt 29/10/2026)

Người dùng tạo bằng ChatGPT từ prompt trong `../prompt-nhan-vat.md`. **4 ảnh này là chuẩn**: luôn đính kèm `tue-character-sheet.png` (và `tue-bieu-cam.png` khi cần biểu cảm) mỗi khi tạo ảnh hoặc dựng cảnh có TUE.

| File | Nội dung | Dùng cho |
|---|---|---|
| `tue-character-sheet.png` | 5 góc nhìn (trước, ¾ trái, nghiêng, ¾ sau, sau) + 4 dáng (đi cầm cà phê, chạy hoảng, nhún vai, chỉ tay ngạc nhiên) | Ảnh tham chiếu chính; dựng cảnh |
| `tue-bieu-cam.png` | 9 biểu cảm: sốc, nhếch mép tự mãn, khóc, cười lớn, liếc nghi ngờ, kinh hãi ôm má, mặt lạnh, buồn rưng rưng, vui nhẹ | Thumbnail, cảnh cảm xúc |
| `tue-avatar-goc.png` | Cận mặt tò mò, viền glitch xanh lơ/hồng, nền mint → kem | Avatar kênh (bản 800×800: `../avatar-v2-800.png`) |
| `tue-banner-goc.png` | TUE trong phố pastel, cốc cà phê bay bên cạnh, trời trống bên phải | Banner kênh (bản 2560×1440 có chữ: `../banner-v2-2560x1440.jpg`) |

## Mô tả thiết kế (bám theo ảnh)
- **Dáng:** thân hình hạt đậu/viên nang tím, đầu và thân là một khối, cao ≈ 1,5–1,8 lần rộng; bóng mềm kiểu 3D nhẹ (không phải phẳng tuyệt đối).
- **Mặt:** 2 mắt trắng to hình bầu dục, đồng tử đen lớn với 2 chấm sáng; lông mày dày màu chàm đậm rất biểu cảm (thường 1 bên nhướn); miệng nhỏ, lưỡi hồng; **má hồng** khi có trang phục.
- **Trang phục (bản đầy đủ):** áo hoodie **vàng mù tạt** khoá kéo mở, mũ trùm phía sau; tay ngắn tròn (găng tay tròn màu tím); chân ngắn tím, **giày sneaker chàm đế trắng**.
- **Đạo cụ nhận diện:** cốc cà phê vàng có cà phê đen (luôn có).
- **Glitch:** viền tách màu **xanh lơ bên trái, hồng bên phải** quanh thân khi TUE đang "glitch" hoặc ở avatar.
- **Thế giới:** phố pastel kiểu Địa Trung Hải (nhà trắng/kem, mái hồng đào, cửa xanh, cây xanh), trời mint → kem, nền cát.

### Hai bản dùng song song
| Bản | Khi nào |
|---|---|
| **Đầy đủ** (hoodie, tay chân, giày): character sheet, biểu cảm | Mọi cảnh hành động trong video, thumbnail |
| **Tối giản** (chỉ thân đậu + mặt + viền glitch): avatar, banner | Biểu tượng kênh, khoảnh khắc "glitch" |

## Quy tắc giữ nhất quán
1. Luôn đính kèm `tue-character-sheet.png` + câu `Keep exactly the same character design as the attached sheet.`
2. Không đổi màu tím, không đổi màu hoodie, không thêm tóc, mũi, tai.
3. Nhân vật phụ cùng dáng đậu nhưng **không bao giờ tím** (prompt mục 3 trong `../prompt-nhan-vat.md`).
4. Không nền tối (trừ cảnh đêm cao trào), không màu cam (của After AI).
5. Ảnh tạo bằng Google Flow có ✦ Gemini ở góc: không xoá, không che.

## Cách tạo lại từ đầu
Theo thứ tự trong `../prompt-nhan-vat.md`: (1) character sheet → (2) bảng biểu cảm (đính kèm sheet) → (3) nhân vật phụ → (4) thumbnail thử. Prompt avatar và banner: `../prompt-avatar-banner.md` (đính kèm sheet thay cho avatar cũ).

## Lịch sử
- 29/10/2026 sáng: bản 1 vẽ bằng code (`../avatar-800.png`, `../banner-2560x1440.jpg`), quá đơn giản.
- 29/10/2026 chiều: TUE 2.0 từ ChatGPT, người dùng duyệt; avatar mới đã lên kênh.

## Nhân vật phụ (29/10/2026, bản code)
Dựng trên cùng rig với TUE (`{{NPC:prefix:type}}` trong `videos/what-if-1-dollar-thought/film/src/build.py`). Hình mẫu: `../style-frames-toi/khung-3.png`.
| Type | Vai | Màu da | Trang phục | Đặc điểm |
|---|---|---|---|---|
| `mom` | Mẹ | đào | cardigan hồng đất, nút vàng, vòng ngọc trai | búi tóc bạc, kính tròn |
| `friend` | Bạn thân | xanh bạc hà | áo khoác phao đỏ cam, áo phông "NY" | mũ lưỡi trai đội ngược |
| `boss` | Sếp | xám xanh | vest xanh than, sơ mi trắng, cà vạt đỏ | kính vuông, ria mép, tóc vuốt |
| `crush` | Crush | hồng | áo khoác xanh ngọc | tóc bob đen, kẹp tóc vàng, túi tote |
| `neighbor` | Hàng xóm già | be | áo len xanh rêu | mũ dạ, khăn quàng đỏ sọc, lông mày trắng rậm, gậy |
| `coworker` | Đồng nghiệp | nâu nhạt | áo blouse tím nhạt | tóc búi, thẻ nhân viên, bông tai vàng |
