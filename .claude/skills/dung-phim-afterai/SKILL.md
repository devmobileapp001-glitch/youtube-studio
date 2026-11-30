---
name: dung-phim-afterai
description: Dựng phim hoạt hình 2D cho kênh After AI theo phong cách đã chốt (nền tối, 1 nguồn sáng cam, cắt cảnh 3–4 giây, máy quay chuyển động, chữ dẫn viết tay 2 nhịp, Milo + NOVA thiết kế chuẩn, chuyển động tay chân liền mạch). Chỉ dùng Claude + HyperFrames, không Flow/Veo. Dùng khi người dùng muốn dựng/làm video, cảnh, trailer cho After AI, hoặc gõ /dung-phim-afterai <slug hoặc kịch bản>.
---

# Dựng phim After AI theo phong cách chuẩn

Đọc trước, bắt buộc:
- `knowledge/thuong-hieu/phong-cach-dung-phim.md`: luật hình ảnh, máy quay, chữ, âm thanh và **chuyển động nhân vật**.
- `knowledge/thuong-hieu/nhan-vat/README.md`: thiết kế Milo và NOVA.
- `knowledge/bai-hoc.md`: đặc biệt là bài học không trùng tiền đề với video đã làm.

Mẫu code: `.claude/skills/dung-phim-afterai/mau/`:
- `build.py`: **mẫu chính**, bản điện ảnh video 3 (61 cảnh, mỗi cảnh một composition).
  - Các kiểu cảnh dựng sẵn: `card` (thẻ ngày + bộ đếm), `wide_desk`, `face` (camera sau màn hình), `pov` (góc nhìn thứ nhất, 2 tay gõ phím), `ots` (qua vai), `clock`, `insert`, `nova_cu`, `black_narr`.
  - Cảnh có 3 lớp `bg`/`mid`/`fg` để tạo chiều sâu.
- `rig.js` + `rig_extra.js`: Milo, NOVA, **Milo nghiêng (`R.miloSide`, `R.walkSide`)**, Milo sau lưng, tay góc nhìn thứ nhất, `R.walk2` (đánh tay), `R.shotCam` (máy quay 3 lớp + rung tay), `R.breathe`.
- `build-day5-pilot.py`: bản thử 7 cảnh đầu tiên.
- `package.json`, `hyperframes.json`.

Bài học kỹ thuật (đã sửa sẵn trong mẫu):
- Mỗi cảnh phải là một composition riêng. Gộp nhiều cảnh vào một file sẽ có quá nhiều lớp mờ/gradient và có thể xuất ra màn đen.
- Tư thế đầu cảnh đặt bằng `gsap.set` ngay khi dựng (hàm `set0`, `R.place` khi t = 0). Nếu không, khung hình đầu mỗi cảnh nhân vật bị lệch.
- Muốn nhân vật bay hoặc trồi vào thì dùng `fromTo` với x, y, scale tường minh, không dùng `from`.
- Kiểm tra sau khi xuất: `blackdetect` (không có đoạn đen) và peak âm thanh dưới -1 dB. Nếu chưa đạt thì dùng `loudnorm=I=-14:TP=-2` + `alimiter=limit=0.6`.

Video thử người dùng đã duyệt: `videos/_thu-nghiem/day5-phong-cach-doi-thu/renders/day5-thu-final.mp4`.

## Quy trình
1. **Kịch bản trước, dựng sau.**
   - Video cần có `videos/<slug>/script.md` đã được người dùng duyệt (điểm dừng trong CLAUDE.md).
   - So tiền đề, cảnh chính và đoạn kết với các video trong `videos/log.md`. Trùng từ 2 điểm trở lên thì báo người dùng trước.
2. **Viết shot list theo cảnh** vào `videos/<slug>/shotlist.md`. Mỗi cảnh ghi:
   - thời lượng (2,5–4,5 giây)
   - cỡ cảnh (toàn, trung, cận mặt, cận đồ vật, qua vai)
   - máy quay (đẩy vào, kéo ra, trôi)
   - ánh sáng
   - hành động tay chân cụ thể
   - chữ (câu dẫn 2 nhịp, bong bóng, lời thì thầm)
   - SFX
   - Cứ 10–15 giây phải có một cận cảnh chèn. Có một cảnh mốc lặp lại. Câu mở và câu kết là một cặp. Màn kết dài 4 giây trở lên.
3. **Tạo project** `videos/<slug>/film/`:
   - Chép `mau/` vào `src/` (build.py, rig.js) và gốc project (package.json, hyperframes.json).
   - Tạo `meta.json`, thư mục `compositions/`, `assets/music`, `assets/sfx`, `renders/`.
   - SFX lấy từ `videos/_thu-nghiem/day5-phong-cach-doi-thu/assets/sfx/`.
   - Nhạc: Thư viện âm thanh YouTube (cách tải trong CLAUDE.md và nhật ký các video trước), ghi nguồn vào `assets/music/NGUON.md`.
4. **Sửa `src/build.py`** theo shot list:
   - Mỗi cảnh một `Shot`.
   - Giữ CSS, bảng màu, font và các hàm có sẵn. Cần bối cảnh mới thì viết hàm bối cảnh mới theo cùng kiểu: nét mảnh `LINE`, nền tối, vùng sáng `pool`.
5. **Milo đi sang trái hoặc phải: BẮT BUỘC dùng góc nghiêng** (người dùng yêu cầu 28/10/2026).
   - Không dùng `R.milo` (chính diện) để đi ngang.
   - Dùng `R.miloSide(id, "right" | "left")` + `R.walkSide(tl, id, t0, d, x0, x1)`.
   - Mặt nghiêng: 1 mắt, lông mày, mũi gồ, miệng lệch về phía trước theo hướng đi.
   - Tay chân gần và xa: phần xa tối màu nằm sau thân. Chân đánh trước/sau, gối gập khi nhấc chân, tay đánh ngược chân, thân nhún, đầu gật nhẹ.
   - Đổi hướng đi thì cắt sang nhân vật hướng ngược lại (hoặc tạo lại với `dir` khác), không lật nhân vật chính diện.
   - Đứng lại để nói hay nhìn người xem thì quay về `R.milo` chính diện (cắt cảnh hoặc chuyển ở khung hình nhân vật đứng yên).
   - Mẫu thử: `videos/_thu-nghiem/milo-nghieng/`.
6. **Chuyển động nhân vật** theo mục 5 của `phong-cach-dung-phim.md`:
   - Xoay đúng khớp (`svgOrigin`).
   - Đạo cụ nằm trong nhóm tay.
   - Đổi tư thế bằng tween có ease, không nhảy cóc, không để hai tween chồng nhau.
   - Luôn có thở, chớp mắt, liếc mắt.
   - Đi bộ dùng `R.walk`.
7. **Dựng và kiểm tra:**
   - `python3 src/build.py`
   - `npx --yes hyperframes@0.8.211 check`: sửa hết lỗi, xem lại từng cảnh báo.
   - `npx hyperframes snapshot --at <giữa mỗi cảnh + tư thế cực đại của từng động tác>`, rồi **mở ảnh xem từng khớp tay chân**: có dính liền thân không, bàn tay có chạm đạo cụ không. Xem cả chữ có bị che không.
   - Động tác chính: `npx hyperframes keyframes . --selector "#<id>-armR" --shot <file> --layout strip`.
   - Thấy lỗi thì sửa rồi chụp lại. Chưa sạch thì không xuất.
8. **Xuất và xử lý âm thanh:**
   - `npx --yes hyperframes@0.8.211 render -q delivery -o renders/<slug>.mp4`
   - `ffmpeg -i renders/<slug>.mp4 -af "loudnorm=I=-14:TP=-1.5,alimiter=limit=0.7:level=false:attack=1:release=50" -c:v copy -c:a aac -b:a 256k renders/<slug>-final.mp4`
   - Đo lại bằng `ebur128=peak=true`: khoảng -14 LUFS, peak dưới -1 dB.
9. **Mở video** (`open -a "QuickTime Player" ...`) để người dùng xem.
10. **Lưu và ghi sổ:**
   - Thêm dòng vào `INDEX.md`.
   - Cập nhật `videos/log.md` (trạng thái produced) và `channels/after-ai/kenh.md`.
   - Ghi các quyết định mới vào `knowledge/quyet-dinh.md`.
   - Báo người dùng các giới hạn còn lại một cách trung thực.

## Không làm
- Không dùng Google Flow hay Veo để làm phim, không xoá logo.
- Không quay lại phong cách nền sáng của video 2 và 3.
- Không chép nhân vật hay bố cục của đối thủ 1:1: chỉ học cách dựng.
