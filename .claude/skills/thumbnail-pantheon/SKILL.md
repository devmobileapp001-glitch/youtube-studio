---
name: thumbnail-pantheon
description: Tạo thumbnail YouTube cho kênh PantheonIF. Option A "Cartoon 2.5D bóng" (người dùng chốt 30/11/2026, mẫu là bộ thumbnail Cleo Mafia v8–v11) - Bo đầu tròn đen, Cleo đầu tròn trắng như trong phim, chữ to viền đen, vẽ bằng Codex image_gen, xuất JPG dưới 2 MB và chép ra Downloads. Dùng khi người dùng muốn tạo/sửa/làm lại thumbnail cho video PantheonIF, nói "tạo thumbnail như kiểu Cleo boss", "thumbnail chia đôi", hoặc gõ /thumbnail-pantheon <slug> [option] [ý tưởng].
---

# /thumbnail-pantheon <slug> [option] [ý tưởng]

Nói với người dùng bằng tiếng Việt. Chữ trên thumbnail viết bằng **tiếng Anh Mỹ**. Không dùng Google Flow (luật kênh). Ảnh do **Codex image_gen** vẽ, giống cách làm các thumbnail Cleo Mafia.

Hiện có 1 option. Thêm option mới vào cuối file khi người dùng chốt một phong cách khác.

---

## Option A · Cartoon 2.5D bóng (mặc định)

Mẫu chuẩn: `channels/pantheonif/videos/crush-mafia/thumb/out/thumbnail-cleo-tron-v8.jpg`, `-v9.jpg`, `-v11.jpg`. Bản mô tả gốc: `thumb/brief/cleo-tron-v8.md` … `v11.md`.

### Nhân vật (khoá, giống hệt trong phim)
- **Bo:** đầu tròn đen tuyền, mắt trắng hoạt hình, áo varsity đen tay kem, chữ **B** cam, sọc cam ở cổ tay.
- **Cleo:** đầu tròn **trắng tinh**, không mũi, mắt và miệng hoạt hình cute. Tóc nâu xoăn dài, **kẹp hoa hồng** bên trái. Bản "boss": vest đen viền vàng khoác vai, váy đen ôm ngắn cổ chữ V, dây chuyền và nhẫn vàng, kính đen (đeo hoặc gài trên tóc). Luôn ghi rõ "adult woman in her twenties".
- **Đàn em mafia:** đầu tròn đen, vest tối, kính đen, mỗi người một chi tiết riêng (mũ phớt, ria, tóc xù, mào đỏ).
- **Mẫu tham chiếu bắt buộc:** cắt 1 khung hình từ phim thật (`ffmpeg -ss <giây> -i <film.mp4> -frames:v 1 brief/frame-<cảnh>.jpg`) cộng 1 thumbnail Option A đã duyệt.

### Công thức (lấy từ đối thủ One Small If, xem `channels/pantheonif/research/doi-thu-onesmallif.md`)
1. Nhân vật **rất to, gần máy**, mặt đọc được khi ảnh nhỏ.
2. **Tương phản cảm xúc:** một bên tự tin, đắc ý, một bên hoảng sợ (Bo tròn mắt, đổ mồ hôi, có dấu "!" vàng).
3. **Chữ 2–3 từ**, cực to, viền đen dày: dòng trên trắng, dòng dưới **vàng**, thường kết bằng "?!". Đặt góc trên trái. Không che mặt.
4. Hoàn thiện kiểu **2.5D bóng**: viền sáng quanh nhân vật, màu bão hoà, vẫn nổi khi nền tối.
5. Chữ trên ảnh **bổ sung** cho title, không lặp lại title.

### Bố cục đã duyệt
| Kiểu | Mẫu | Mô tả |
|---|---|---|
| Áp tường | v8 | Ban ngày, hồ bơi sân thượng. Cleo một tay chống tường (tay phải nối rõ từ vai), ngón tay nâng cằm Bo. Đàn em khoanh tay sau lưng |
| Phòng boss tối | v9 | Đêm, phòng trùm: rèm sọc, khói, đèn bàn vàng, ghế da đỏ sẫm. Cleo đeo kính, vắt chân trên ghế. Bo há hốc ở cửa |
| Chia đôi 50/50 | v11 | Đường tia chớp trắng chia **đúng giữa**. Trái: nền xanh, Bo cận cảnh to (đầu khoảng 45% chiều cao). Phải: Cleo từ đùi trở lên, chỉ tay ra lệnh, phố đêm mưa neon, đàn em phía sau |

### Cách chạy
1. Viết bản mô tả tiếng Anh vào `videos/<slug>/thumb/brief/<tên>-vN.md`. Nội dung gồm: ảnh tham chiếu và cần giữ gì, cảnh, biểu cảm từng người, chữ, file ra `../out/<tên>-vN.png`, câu "Do not overwrite other files", "Reply with the saved file path only".
2. Chép ảnh tham chiếu vào `brief/`, rồi chạy nền:
   ```
   cd videos/<slug>/thumb/brief
   echo "Read <tên>-vN.md in the current folder and do exactly what it says. You may write to ../out/." \
     | codex exec --skip-git-repo-check -s workspace-write -C "$PWD" --add-dir "$PWD/../out" \
       -i <ảnh-tham-chiếu-1> -i <ảnh-tham-chiếu-2> > codex-run-vN.log 2>&1
   ```
   **Phải đưa câu lệnh vào qua stdin (echo |).** Nếu đặt câu lệnh sau `-i`, Codex hiểu nhầm nó là tên ảnh rồi đứng chờ mãi ("Reading prompt from stdin...").
3. Xong thì thu nhỏ để xem (`sips -Z 900`), rồi **tự kiểm tra trước khi đưa người dùng**: tay chân thừa hoặc lạc chủ, mặt bị che, chữ sai chính tả, nhân vật sai thiết kế. Có lỗi thì tạo bản mới, không ghi đè.
4. Xuất JPG: `sips -s format jpeg -s formatOptions 88 <png> --out <jpg>`. Thường ra 0,3–0,5 MB, dưới giới hạn 2 MB của YouTube.
5. Chép JPG vào `~/Downloads/<slug>-thumbnail/` (tạo thư mục nếu chưa có), rồi `open` thư mục đó.
6. Thêm 1 dòng vào `INDEX.md`. Gợi ý ghép thumbnail với title nào để A/B test.

### Giới hạn an toàn (nhắc người dùng khi cần)
- Cleo gợi cảm ở mức **mặc đủ, cổ chữ V nhẹ, không nội y, không góc máy soi cơ thể**. Bo mặc varsity nên trông như học sinh. Hở hơn mức này dễ bị giới hạn độ tuổi.
- **Súng** chỉ là đạo cụ hoạt hình, cầm bên hông hoặc vác vai, không chĩa vào người xem hay Bo, không bắn, không máu. Thumbnail có nhiều súng dễ bị hạn chế quảng cáo, nên dùng để A/B test chứ không làm bản duy nhất.
- Không tiền mặt, không máu, không logo hay nhân vật của kênh khác. Học công thức của One Small If nhưng **không vẽ hoodie xanh chanh hay tai nghe trắng** của họ.
