---
ngày: 2026-11-06
loại: phân tích đối thủ (mô tả từng shot, xem bằng mắt)
nguồn: 8 file tải tay của người dùng trong ~/Downloads/videoifanime (kênh @IFANIME3D), chỉ để nghiên cứu phong cách riêng
tags: PantheonIF, IFANIME3D, từng shot, cỡ cảnh, góc máy, HUD, hiệu ứng, bối cảnh
tóm tắt: Xem và mô tả đủ 1.287 shot của 8 video (3 frame/shot): chủ thể, hành động, cỡ cảnh, góc máy, bối cảnh, hiệu ứng; rút ra công thức dựng để áp cho PantheonIF.
---

# Mô tả từng shot, 8 video @IFANIME3D

## Phạm vi (nói thẳng)
| Việc | Cách làm | Phủ |
|---|---|---|
| Xem hình | Ghép **3 frame (12%, 50%, 88% thời lượng shot)** của từng shot vào contact sheet, xem từng tấm (162 tấm) | **1.287 / 1.287 shot** (1.267 shot do bộ tách shot nhận ra + 20 shot "hit-frame" dài đúng 1 khung hình do tôi dò thêm) |
| Mô tả | chủ thể, hành động, cỡ cảnh, góc máy, bối cảnh/hiệu ứng, có HUD hay không | từng shot |
| Số frame thực sự được nhìn bằng mắt | ~3.900 trên ~112.000 frame (3,5%) | Phần giữa các frame này **không** được nhìn |
| Số đo máy trên mọi frame | độ sáng, màu, chuyển động máy (file 09) | 112.263 frame |

**Hạn chế đã biết**
- Với shot dài (≥ 8 s: 98 shot, đa số là thẻ HUD và màn kết thúc) 3 frame có thể bỏ sót các nhịp bên trong. Những shot này đánh dấu "(LONG)" trong mô tả; các nhịp tôi thấy được đã ghi, nhưng không đảm bảo đủ.
- Chuyển động máy trong cột `angle_move_viewed` là suy từ 3 frame; số đo chính xác nằm ở cột `auto_motion` (máy đo).
- Chữ trên màn hình (số liệu, tên) đọc từ ảnh thu nhỏ nên có thể sai chữ nhỏ.
- Cỡ cảnh tự động ở bản trước sai nhiều; dùng số trong file này.

## Kết quả
### Cỡ cảnh (xem mắt, % số shot)
| Video | Shot | ECU | CU | MS | WS | ENV | HUD toàn màn hình | Hit-frame |
|---|---|---|---|---|---|---|---|---|
| 1 Dragon | 151 | 4,0 | 29,1 | 36,4 | 27,8 | 0,7 | 0 | 0 |
| 2 What If We (2D) | 129 | 1,6 | 20,2 | 50,4 | 27,1 | 0 | 0 | 0,8 |
| 3 Saiyan x50 | 163 | 3,7 | 9,2 | 55,2 | 26,4 | 1,2 | 0,6 | 2,5 |
| 4 Level-up | 179 | 0 | 19,6 | 46,4 | 24,6 | 1,1 | 7,8 | 0,6 |
| 5 Infinity | 189 | 3,2 | 19,0 | 38,1 | 26,5 | 2,6 | 3,2 | 5,3 |
| 6 Ultra Instinct | 200 | 2,5 | 23,0 | 49,5 | 17,0 | 0 | 6,0 | 2,0 |
| 7 Death note | 113 | 8,0 | 32,7 | 36,3 | 9,7 | 0 | 9,7 | 0 |
| 8 Borrowed eyes | 163 | 14,1 | 13,5 | 36,2 | 25,2 | 1,2 | 9,2 | 0 |
| **Tất cả** | **1.287** | 4,4 | 20,3 | 43,8 | 23,3 | 0,9 | 4,6 | 1,6 |

Thời lượng trung vị theo cỡ cảnh: ECU 1,7 s · CU 2,1 s · MS 3,0 s · WS 3,0 s · thẻ HUD toàn màn hình 6,9 s · hit-frame 0,04 s.

### Công thức rút ra (áp cho PantheonIF)
1. **Khung chuẩn là MS (44%) + WS (23%).** Nhân vật toàn thân hoặc nửa thân trong bối cảnh 3D chi tiết; cận mặt (CU/ECU) chỉ ~25% và dùng đúng lúc cảm xúc.
2. **Nhịp cận mặt:** ECU 1,7 s, CU 2,1 s, còn MS/WS 3 s. Cận mặt luôn ngắn hơn.
3. **Cảnh mở đầu (cold open):** 3–8 shot ngắn (0,3–2 s) cắt nhanh để tạo hook, thường có 1 shot "ngạc nhiên" (cận mặt) rồi hiện luật/hỏi.
4. **Thẻ HUD toàn màn hình (navy, hoặc đỏ sẫm khi chủ đề mắt/đau)** dài ~7 s, dùng để cho số liệu: bảng so sánh, thanh tiến trình, đồng hồ đếm, biểu đồ cột. HUD nhỏ (chip) đè lên cảnh có thật chiếm 18% số shot.
5. **Hit-frame (1 khung):** trắng toàn màn hình, đen toàn màn hình, solarize đen-trắng, đảo màu; xuất hiện ở điểm va chạm hoặc chuyển cảnh (20 lần trong 8 video, nhiều nhất video 5, 3 và 6).
6. **Strobe:** video 8 có chuỗi 13 shot dài 0,25 s sáng/tối xen kẽ (ngọn lửa đen), tạo cảm giác "nhấp nháy" đe dọa.
7. **Chuyển cảnh:** cắt thẳng là chính; whip pan (video 2, 6), rack focus ở cảnh đặc tả đồ vật (điện thoại, ly, cuốn sổ), flash trắng khi biến hình.
8. **Cấu trúc mỗi video:** mở bằng câu hỏi "what if" + cảnh hành động → luật 1–4 → thử nghiệm có số liệu → chi phí/hệ quả → khủng hoảng có đếm ngược → câu hỏi cho khán giả; shot cuối là cảnh nhân vật đứng yên trong bối cảnh, 15–22 s, trượt máy nhẹ (end screen). Video 6 kết bằng đúng cảnh mở đầu nhưng nhân vật đổi lựa chọn (callback).
9. **Ghi mốc thời gian bằng dải giấy dán** ("YEAR 1", "THREE WEEKS EARLIER", "A FEW DAYS LATER", "NEXT MORNING"), tên người/địa điểm bằng nhãn dải giấy dưới chân.
10. **Bối cảnh lặp lại:** phòng ngủ/bếp, đường phố ngoại ô, sân tập, sân vận động, phố đêm; cùng một bộ đạo cụ low-poly dùng đi dùng lại, thay màu giờ trong ngày (bình minh, hoàng hôn, đêm).
11. **Hiệu ứng nhân vật:** quầng sáng hình giọt nước vàng (video 3), bong bóng kính Voronoi xanh (video 5), mắt đổi màu (video 8), chip trạng thái, vòng sóng khi giác quan bật; nhân vật vẫn đầu đen tròn viền kem, mắt trắng lớn.

### Lưu ý bản quyền cho PantheonIF
Video tham chiếu dùng tên nhân vật/chiêu thức của các bộ truyện nổi tiếng ngay trên màn hình. Khi áp dụng, **chỉ lấy công thức dựng**, không lấy tên, hình, chiêu thức, thẻ nhân vật; hoạt hình và tiêu đề của PantheonIF phải dùng sức mạnh/hiệu ứng nguyên bản.

## Tệp dữ liệu
- `../data/ifanime3d/shots-visual-all.csv`: 1.287 dòng; cột `subject, action, size_viewed, has_hud_viewed, angle_move_viewed, setting_effect` (xem bằng mắt) và `auto_scale, auto_motion, auto_hud, head_h_median, narration` (máy đo / Whisper)
- `../data/ifanime3d/shots-visual-v1…v8.csv`: tách theo video
- `../data/ifanime3d/ifanime3d-shot-size-viewed-summary.csv`: tỉ lệ cỡ cảnh theo video
