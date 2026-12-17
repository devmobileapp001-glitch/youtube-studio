---
ngày: 2026-11-06
loại: phân tích đối thủ (số liệu đo từng frame)
nguồn: 8 file tải tay của người dùng trong ~/Downloads/videoifanime (kênh @IFANIME3D), chỉ để nghiên cứu phong cách riêng, không sao chép
tags: PantheonIF, IFANIME3D, frame, cắt cảnh, cỡ cảnh, chuyển động máy, âm thanh, HUD
tóm tắt: Đo 105k frame của 8 video (độ sáng, bão hòa, màu, vignette, chuyển động máy) + 1.275 shot + âm thanh; rút ra công thức nhịp, cỡ cảnh, camera, giọng đọc để áp cho PantheonIF.
---

# Số liệu từng frame, 8 video @IFANIME3D

## Phạm vi (nói thẳng)
| Phần | Cách làm | Phủ |
|---|---|---|
| Chỉ số hình (độ sáng, bão hòa, màu, vignette, edge, navy/warm/teal, vết đầu đen) | máy đo **mọi frame** ở độ phân giải thu nhỏ | 105.000+ frame, 8/8 video |
| Chuyển động máy (pan/tilt/zoom, optical flow) | máy đo **mọi cặp frame liền nhau** (Farneback) | 8/8 |
| Cắt cảnh | ffmpeg scene-detect + cutscore từng frame | 1.275 shot |
| Lời thoại | Whisper small.en | 8/8 |
| Âm thanh | librosa trên toàn bộ track | 8/8 |
| Dựng hình nhân vật, bố cục, hiệu ứng, cỡ cảnh, góc máy | **người xem 3 frame (đầu/giữa/cuối) của từng shot, cả 1.287 shot**, kết quả ở file 10 | 1.287/1.287 shot, nhưng chỉ 3 frame mỗi shot (khoảng 3% tổng số frame) |
| Tỉ lệ nhân vật đo trên frame full-res | **chưa làm** | 0 |

Cỡ cảnh (ECU/CU/MS/WS/ENV) là **ước lượng tự động** từ cỡ vết đầu đen so với khung hình; "ENV" gồm cả cảnh không có nhân vật nên nghiêng cao. Phân loại chuyển động đã chuẩn hóa theo % khung hình/giây; shot < 0,5 s có thể nhiễu.

## Cỡ cảnh và chuyển động (đã sửa 06/11, xem file 10)
**Cảnh báo:** cột cỡ cảnh tự động (từ vết đầu đen) ở bản đầu **sai nhiều** (đa số shot bị xếp "ENV"). Số cỡ cảnh đúng là số **xem bằng mắt từng shot** trong `10-mo-ta-tung-shot-8-video.md` và `data/ifanime3d/ifanime3d-shot-size-viewed-summary.csv`. Phần chuyển động (static/drift/push-in…) vẫn là số máy đo trên từng cặp frame; xem `ifanime3d-scale-motion-summary.csv`, bỏ các cột `scale_*`.

Chuyển động máy (số máy đo, % số shot, 8 video): static 11–52%, drift 18–57%, push-in 5–26%, pull-out 2–10%, pan/tilt mỗi hướng 0–15%.

## Điều rút ra
1. **Máy gần như không bao giờ đứng yên hoàn toàn.** Chỉ 11–52% shot static; phần còn lại là drift chậm hoặc push-in. Quy tắc: mặc định drift/push-in nhẹ, static chỉ cho cảnh nhấn (video 7 có 50% static vì cảnh tù/đối thoại căng).
2. **Pan/tilt rất ít (0–18%); push-in chiếm ~20% còn pull-out ~7%.** Máy "đi tới" nhân vật nhiều gấp ~3 lần "lùi ra". Dùng pull-out để lộ quy mô (một nhịp), push-in để dồn cảm xúc.
3. **Cỡ cảnh (xem mắt, xem file 10):** MS 44%, WS 23%, CU 20%, ECU 4%, HUD toàn màn hình 5%. Video 7 và 8 (đời tư, hồi hộp) cận mặt nhiều nhất (CU+ECU 41% và 28%).
4. **HUD (số tự động navy-pixel) 13–41% shot; đếm bằng mắt chip/thẻ HUD là 18% (236/1.287 shot).** Video 3 (đếm ×50) dùng HUD nhiều nhất, video 6 ít nhất. Với PantheonIF: HUD cho cảnh số liệu/luật, bỏ HUD ở cảnh cảm xúc.
5. **Tông màu quyết định bằng nền, không bằng nhân vật:** video 4 nghiêng navy (0,34 vs 0,10–0,25) = chủ đề hệ thống; video 1, 3, 6 nghiêng ấm (0,36–0,40) = chủ đề năng lượng; video 7 và 2 tối nhất (luma 0,29–0,30) = chủ đề căng/giả lập.
6. **Vignette ≈ 1,0–1,27 là mức chuẩn** (khung hơi tối ở rìa): thêm vignette nhẹ cho InkPass/Grade của PantheonIF.

## Âm thanh (toàn bộ track)
| Video | Phút | Từ | Từ/phút | Nhạc nền trong khoảng nghỉ | Onset gõ/phút | Tempo ước |
|---|---|---|---|---|---|---|
| 1 | 8,7 | 1255 | 144 | có | 221 | 110 |
| 2 | 7,6 | 955 | 126 | có | 203 | 117 |
| 3 | 10,4 | 1459 | 140 | có | 218 | 125 |
| 4 | 10,5 | 1496 | 142 | có | 200 | 134 |
| 5 | 11,3 | 1602 | 142 | có | 208 | 125 |
| 6 | 9,3 | 1064 | 114 | có | 234 | 117 |
| 7 | 9,3 | 1264 | 136 | có | 213 | 110 |
| 8 | 8,9 | 1270 | 142 | có | 205 | 125 |

- Tốc độ đọc **126–144 từ/phút** (trung bình ~136) ≈ 2,3 từ/giây, chậm hơn Kokoro am_fenrir x1.1 của mình (~3,7 từ/s). Narrator của họ chậm, rõ, có khoảng nghỉ; cần hạ tốc độ TTS khi làm video dài.
- Nhạc nền luôn có mặt cả khi hết thoại (đáy −27…−37 dB), giọng cao hơn nền ~17–27 dB.
- Cột "pause > 0,4 s" và "speech%" **không đáng tin** (Whisper gộp segment dài), đừng dùng.
- Số: `../data/ifanime3d/ifanime3d-audio.csv`.

## Áp vào PantheonIF
- Video dài 8–11 phút: 110–200 shot (trung bình ~16 shot/phút), shot trung vị 2,1–3,75 s, shot cuối (end screen) 15–22 s.
- Mỗi cảnh: máy trôi chậm + push-in ở nhịp cảm xúc; một pull-out khi lộ quy mô.
- Giữ ≥ 35% shot có nhân vật cận mặt trở lên.

## Chưa làm / hạn chế
- Chưa đo tỉ lệ đầu/thân nhân vật trên frame full-res; số trong `video-*.md` là ước lượng bằng mắt.
- Chưa phân loại hiệu ứng (aura, bong bóng) tự động; đã mô tả bằng mắt từ keyframe.
- Cỡ cảnh là ước lượng (xem trên).
