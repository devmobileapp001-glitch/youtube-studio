<!-- ngày: 2026-12-07 | loại: bản địa hóa phim | nguồn: dự án 12, videos/crush-clothes-vanished-0c/film3/ | tags: PantheonIF, tiếng Nhật, phim | tóm tắt: Bản Nhật của phim 0°C. -->
# 気温０度、好きな子と山小屋で服が消えたら？

Bản tiếng Nhật của dự án 12. Câu chuyện diễn ra tại núi hư cấu Yukimidake (雪見岳). Bản dựng dùng biển chỉ đường và đăng ký leo núi bằng tiếng Nhật, cờ dọc ở cổng đường mòn và khung cửa lưới gỗ kiểu shōji ở căn nhà trú bão. Ren, Mio, Sōta và Daiki có tóc và áo khoác mới. Hiệu ứng băng và các lớp vải che thân theo bản gốc.

Lời dẫn và thoại dùng Kokoro ONNX v1.0 với Misaki. Các vai nam dùng chung mẫu giọng Nhật `jm_kumo` với tốc độ khác nhau. Bản xuất dùng nhịp 1,25× của bản gốc.

## Xuất lại

Cài các gói trong [requirements-ja.txt](film/requirements-ja.txt), chạy `python -m unidic download` và đặt `KOKORO_JA_MODEL_DIR` trỏ tới thư mục chứa model và gói giọng Kokoro. Nếu biến này chưa được đặt, mã dùng bộ model trong `~/lemo-opuscar/core/tts/`.

Chọn một thư mục làm việc và chạy các lệnh sau từ thư mục dự án. Kết quả MP4 và SRT nằm trong thư mục làm việc.

```sh
python film/voice.py <thư-mục-làm-việc>/audio
node film/render.mjs qa <thư-mục-làm-việc>/qa 0 718 2 35 188 260 455 630 701
python film/mix.py <thư-mục-làm-việc>/audio <thư-mục-làm-việc>/qa/audit.json
SPEED=1.25 node film/render.mjs render <thư-mục-làm-việc>/render 0 718
python film/mux.py <thư-mục-làm-việc>
```

## Bản xuất 07/12/2026

- [MP4](crush-clothes-vanished-0c-ja.mp4) · 9:34,4 · 1920 × 1080 · 30 fps · 17.232 khung · 16 chương bằng tiếng Nhật.
- [SRT tiếng Nhật](crush-clothes-vanished-0c-ja.srt) · 70 đoạn phụ đề.
- Kiểm tra 36 ảnh đại diện, kiểm tra va chạm 21.540 khung nguồn với 0 phát hiện. Âm thanh AAC 48 kHz, -14.7 LUFS, đỉnh thật -2.2 dBTP.
