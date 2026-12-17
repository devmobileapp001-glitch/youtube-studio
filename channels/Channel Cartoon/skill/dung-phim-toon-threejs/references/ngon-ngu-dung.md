# Ngôn ngữ dựng (rút từ video mẫu u7 và u8)

Phân tích đầy đủ: `channels/If do/u7-tai-dung/phan-tich-camera/ngon-ngu-dung-u7.md`, gồm số đo 583 shot, ảnh tổng và hiệu ứng giải thích.

## Nhịp
- **Độ dài shot:** trung bình 1,4–1,6 s, trung vị khoảng 1,1 s.
- **Theo cảm xúc:** hành động và hài 0,3–1 s; lập bối cảnh, lắng đọng hay giải thích dài 4–9 s.
- **Dồn nhịp:** khi đếm hoặc lên cao trào, cắt liên tiếp các shot 0,1–0,4 s xen kẽ (bảng đếm, khán giả, nhân vật).
- **Theo lời dẫn:** mỗi vế câu thoại là một hình mới. 30 giây đầu có khoảng 20 lần cắt.

## Cỡ cảnh (u7)
| Cỡ cảnh | Tỉ lệ |
|---|---|
| Toàn cảnh rất rộng | 4% |
| Toàn cảnh / toàn thân | 35% |
| Trung cảnh | 20% |
| Cận | 15% |
| **Cận chi tiết (tay, chân, mắt, đạo cụ)** | **20%** |
| Khung va chạm | 6% |

- Đạo cụ chính được quay cận lặp lại như điệp khúc bằng hình.
- Khi cắt, thường nhảy 2 bậc cỡ cảnh (toàn cảnh → cận chi tiết).
- Cận mắt kèm hình phản chiếu trong con ngươi: một shot vừa cho cảm xúc, vừa cho cái nhân vật đang nhìn.

## Góc máy
- **Thấp, hất lên** cho kẻ mạnh. Đổi phe thì đổi góc: cuối phim, nhân vật chính được quay từ dưới lên.
- **Qua vai** trong mọi đoạn đối thoại.
- **Góc nhìn nhân vật (POV)** cho màn hình điện thoại hay bàn tay.
- **Nghiêng khung** khi bất ổn.
- **Tiền cảnh mờ che bớt khung** để tạo chiều sâu; cận chi tiết luôn có hậu cảnh mờ.

## Di máy (engine/camera.js)
- **Đẩy vào chậm 3–8% trong mỗi shot** là mặc định.
- **Kéo ra** để lộ quy mô hay hậu quả.
- **Lia theo** chủ thể đang chuyển động.
- **Rung tay** trong đoạn hành động.
- **Lia nhanh có vệt mờ** khi chuyển nơi.
- **Kéo xuyên vật** làm chuyển cảnh liền mạch (cận mắt → kéo ra thẳng vào cảnh).
- **Thu khung vòng tròn tối** khi lời dẫn nói về tầm nhìn bị thu hẹp.

## Góc máy u7: hàm trong engine/camera.js (bổ sung 11/12/2026)
| Góc / di máy u7 | Hàm | Ghi chú |
|---|---|---|
| Đẩy vào chậm 3–8% (mặc định mọi shot ≥ 1,5 s) | `b: push(a, 0.05)` | âm = kéo ra |
| Trôi ngang nhẹ (cận, decal) | `drift(f, [dx, dy, dz])` | |
| Lệch 1/3 khung, chừa chỗ nét phấn/đồ hoạ | `thirds(f, lr, amt)` | lr +1 = chủ thể sang phải |
| Lia song song bên hông người chạy | `trackSide(S, p, 'full', { lr, lead })` | máy tự theo vị trí người |
| Cận chi tiết tay, đạo cụ (~20% shot) | `insert(S, vật, { from, dist })` | dùng kèm `fov: 35–42` |
| Cận mắt | `eyes(S, p, { dist, side })` | dist 0,55 = chỉ còn đôi mắt |
| Nhìn thẳng từ trên xuống (hố, vạch, con số) | `topDown(S, điểm, { h, rot })` | đổi `rot` giữa a và b để trôi xoay |
| Góc thấp sát đất (chân, kẻ mạnh) | `groundLow(S, p, { dist, side, y })` | |
| Sau lưng nhìn vật bay xa | `followThrow(S, p, vật)` | rồi cắt `topDown` |

- **Cỡ cảnh nhảy 2 bậc** khi cắt: toàn cảnh → cận chi tiết, cận mặt → toàn cảnh.
- **Đổi phe bằng góc máy:** kẻ mạnh quay từ dưới lên. Đến cao trào, góc thấp chuyển sang nhân vật chính, kẻ thua quay từ trên xuống.

## Dựng
- Khoảng 95% là cắt thẳng.
- **Khung va chạm:** 1–3 khung hai tông (kem `#efe5cf` / xanh đen `#1c2233`), đảo sáng tối, có tia nổ. Thường đi thành cặp tối rồi sáng.
- **Gieo trước, trả sau:** lặp lại shot mở đầu, khung va chạm và động tác ở cao trào.
- **Hồi tưởng:** chèn 1 shot cũ, giữ nguyên màu.
- **Bảng đếm ngày** nhỏ ở góc khung.
- **Mỗi chương một tông màu.**

## Hiệu ứng giải thích (đã có trong engine/chalk.js, xem `references/net-phan.md`)
- **Nét phấn trắng nằm trong cảnh 3D, vẽ dần trong 0,7–1,5 s, khớp đúng từ trong lời dẫn.**
  - Con số viết lên mặt đất, có phối cảnh.
  - Bóng ma so sánh: hình phấn của người hay vật đứng cạnh nhân vật.
  - Vật quen thuộc để so sánh khối lượng (ô tô).
  - Sơ đồ máy móc có đồng hồ kim quay.
- **Chế độ X-quang / bản vẽ:** nền navy, vật thể trong suốt phát sáng, hình phấn bên cạnh. Dùng cho giải thích khoa học.
- **Đồ họa nằm sẵn trong cảnh** (bảng điện, biển, bảng kẹp giấy, màn hình điện thoại) thay cho chữ dán lên màn hình.
