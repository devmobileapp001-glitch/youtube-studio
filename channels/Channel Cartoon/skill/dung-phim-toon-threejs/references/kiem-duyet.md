# Quy trình kiểm duyệt dựng phim (bắt buộc trước khi render video)

Mục đích: chặn 6 nhóm lỗi trước khi render.
1. Bối cảnh quá đơn giản.
2. Nhân vật đi xuyên vật thể.
3. Nhân vật tương tác xuyên vào nhau.
4. Vị trí đứng không hợp lý: đè hoặc che vật, che mặt nhau, lơ lửng.
5. Máy quay đứng im.
6. Góc máy đơn điệu.

## Ba vòng kiểm

| Vòng | Lệnh | Tốn | Bắt được |
|---|---|---|---|
| 1. Số (nhanh) | `node "$R" <phim.js> check 2` | ~1 s, không vẽ | va chạm, xuyên, lún, lơ lửng, che mặt, mép khung, máy quay |
| 2. Duyệt đầy đủ | `node "$R" <phim.js> duyet` | ~5 s | vòng 1 + **độ dày bối cảnh đo trên khung thật** + báo cáo `.duyet.md` + ảnh tổng `-duyet.jpg` |
| 3. Mắt | đọc `-duyet.jpg` + tick 5 mục cuối báo cáo | ~1 ảnh | dàn cảnh vô lý mà số không bắt được |

`video` tự chạy lại vòng 1 và **từ chối render khi còn LỖI**. `FORCE=1` chỉ dùng khi người dùng đồng ý, và phải ghi lý do vào báo cáo.

## Luật tự động (engine/boot.js + render.mjs)

### LỖI: phải sửa
| Mã | Điều kiện | Cách sửa thường gặp |
|---|---|---|
| xuyên vật thể | hông, ngực, đầu, thân, gối, bàn chân hoặc bàn tay nằm trong khối bối cảnh (nhà, cây, thùng, rào, sạp…) | dời người/đạo cụ; rải đạo cụ bằng `scatter(..., { avoid })`; đi vòng |
| tay xuyên thân/đầu | tay mình hoặc **người khác** nằm trong thân/đầu | IK target ra ngoài; tăng khoảng cách |
| bàn tay xuyên nhau | 2 lòng bàn tay < 0,047 | vỗ tay theo `u8-tay.js` (CONTACT 0,046) |
| chồng người | tâm 2 người < 0,42 × (scale1 + scale2) | cách ≥ 1,1 m khi đứng cạnh |
| chân lún / lơ lửng > 0,7 s | đế giày dưới mặt đất / trên mặt đất quá lâu | `groundAt(x, z)` cho bậc/đá; kiểm tra `body.position.y` |
| mặt bị người khác che | tia từ máy tới mặt nhân vật chính trúng người khác | đổi góc (luật 180°), dùng `ots()` đúng phía, `twoShot()` |
| bối cảnh trống | > 72% khung là trời/đất trơn, hoặc < 4 khối bối cảnh (khi nhân vật < 25% khung) | thêm tiền/trung/hậu cảnh, `groundDetail()` |
| máy đứng im suốt phim | mọi shot không di chuyển | `cameraTrack` a ≠ b |
| góc máy đơn điệu | phim > 3 s chỉ 1 cỡ cảnh **và** 1 góc | thêm shot khác cỡ hoặc khác góc |

### Cảnh báo: sửa, hoặc ghi lý do giữ
- **Đầu hay tay bị cắt ở mép khung.** Tay chỉ xét ở cỡ toàn thân trở ra. Ở cỡ trung và cận, tay ra khỏi khung là bố cục bình thường.
- **Mặt bị vật che** (cột, cây chắn trước mặt).
- **Quay lưng vào máy** ở cỡ trung hoặc cận. Nếu cố ý (người đứng trước trong shot qua vai) thì khai báo `film.backOk = [i]`.
- **Đứng che vật quan trọng** quá 30% (biển hiệu, đạo cụ đã đánh dấu bằng `S.markImportant(obj, 'tên')`).
- **Tay hai người sát nhau** (dưới 0,11). Nếu cố ý thì khai báo `film.touch = ['0-1']`.
- **Bối cảnh thưa:** trời và đất trơn chiếm quá 55% khung, hoặc dưới 8 khối bối cảnh. Mốc hiệu chỉnh: shot cổng u8 trống 49% và có 15–17 khối.
- **Shot đứng im quá 1,2 s.**
- **Shot quá dài:** dài hơn 3,5 s, hoặc trung bình trên 2,5 s/shot. Mẫu u7 là 1,53 s, u8 là 1,4 s.
- **Cắt nhảy:** hai shot liền nhau cùng cỡ cảnh, cùng góc, lệch nhau dưới 30°.
- **Chỉ 1 cỡ cảnh** trong phim dài hơn 4 s.

Quần chúng nhỏ hoặc ở xa (đầu dưới 5% chiều cao khung) được bỏ qua ở các luật che mặt, mép khung và quay lưng. Nhân vật quan trọng nhưng nhỏ thì khai báo `person({ main: true })`.

## Checklist duyệt mắt (5 mục cuối báo cáo)
1. Bối cảnh có **tiền cảnh** (đồ vật hoặc cỏ sát máy), **trung cảnh** (đồ quanh nhân vật) và **hậu cảnh** (nhà, cây, trời), hợp với câu chuyện.
2. Nhân vật đứng, đi, ngồi hợp lý: không đè lên đồ, không đứng chắn giữa lối đi vô lý. **Hai người nói chuyện thì quay vào nhau.**
3. Tương tác (chạm, đưa đồ, vỗ tay) chạm đúng mặt tiếp xúc, không xuyên, không hở.
4. Ở nhịp thoại, mặt người đang nói luôn rõ.
5. Máy quay có chủ ý:
   - mỗi lần cắt đổi cỡ cảnh hoặc góc máy;
   - shot dài hơn 1,5 s có đẩy vào hoặc trôi;
   - đối thoại dùng shot đối shot qua vai **cùng một phía trục 180°**.

## Lỗi điển hình đã bắt được khi làm file mẫu (08/12/2026)
- **Qua vai thấy lưng:** shot qua vai mà hai nhân vật đều nhìn ra phía máy. Sửa: cho họ quay vào nhau trước.
- **Máy xuyên đầu người:** sau khi hai người quay vào nhau, máy đặt "trước mặt bé gái" lại xuyên qua đầu cậu bé ("P1 mặt bị P0 che"). Sửa: dùng shot ngược qua vai `ots(boy, girl)`.
- **Tay che mặt khi xoay người:** vẫy tay bằng IK trong lúc xoay người, bàn tay che mặt. Sửa: vẫy xong rồi mới xoay.
- **Góc thấp chỉ thấy trời:** cận góc thấp giữa bãi trống, chỉ thấy trời ("bối cảnh quá đơn giản"). Sửa: góc ngang tầm, có nhà phía sau.
- **Vũng nước dựng đứng:** xoay y trên mesh đã xoay x. Sửa: bọc trong group.
