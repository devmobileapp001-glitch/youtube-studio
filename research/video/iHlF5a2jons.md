---
ngày: 2026-11-07
loại: phân tích video (kỹ thuật dựng)
nguồn: file mp4 tải về (Downloads), video YouTube iHlF5a2jons "What If You Have Infinite Superpowers"
tags: [pantheonif, what-if, 3d, kỹ thuật, đối thủ-mẫu]
tóm tắt: Video 2D-nhân-vật-trong-thế-giới-3D low-poly, dựng bằng game engine/WebGL (kiểu three.js), không phải AI video.
---
# Thông số file
- 1920x1080 (có letterbox đen trên/dưới ~70px => khung thực ~1920x940), 30 fps, H.264 High, bt709
- Thời lượng 769.4 s (12 phút 49 giây), bitrate video ~2.2 Mbps, audio AAC 128 kbps stereo 44.1 kHz
- Không có metadata công cụ (file đã qua YTSave nên bị xoá)

# Phong cách hình ảnh (nhìn 16 khung + 2 khung full)
- Nhân vật: đầu tròn đen to, mặt vẽ phẳng (mắt/miệng nét trắng), tóc dạng cục cam/vàng, thân hoodie, tay chân nhỏ. Viền trắng/cam dày quanh nhân vật (outline shader).
- Thế giới: 3D low-poly phẳng màu: cây cầu tròn, tủ hồ sơ, căng-tin, bếp, phố đêm; đổ bóng mềm (shadow map), depth of field, bloom (lửa, nến), vignette.
- UI: bảng xếp hạng tier S–E phát sáng kiểu HUD game, vẽ bằng HTML/CSS/canvas.
- Camera: dolly, orbit, top-down, FPV bay; speed lines, khói (sprite), hạt lửa (particles).
- Đám đông: nhiều nhân vật lặp (instancing), đổi màu áo/tóc.

# Kết luận công nghệ (suy luận từ hình, chưa có xác nhận từ tác giả)
Rất có khả năng là **cảnh 3D thời gian thực dựng bằng code (three.js / WebGL hoặc Unity/Godot), render từng khung ra video** + giọng TTS. Không phải Veo/Sora/Flow: AI video sẽ không giữ nhân vật, bố cục UI và chữ nhất quán suốt 12 phút. Các dấu hiệu: chữ UI sắc nét tuyệt đối, vật thể lặp y hệt, bóng đổ kiểu shadow-map, viền shader đồng nhất.
Quy trình khả dĩ: kịch bản → giọng đọc (TTS/ElevenLabs) → dựng cảnh bằng engine → camera/animation theo timeline → nhạc + SFX → ghép bằng ffmpeg/Remotion/HyperFrames.

# Liên hệ với Studio
Gần như trùng hướng của skill `cartoon-3d-short` (three.js trong Remotion) và kênh PantheonIF (nhân vật đầu đen to, thuần Claude Code).
