<!-- ngày: 2026-12-06 | loại: bản địa hóa phim | nguồn: dự án 11, videos/crush-succubus/film/ | tags: PantheonIF, tiếng Nhật, phim | tóm tắt: Bản Nhật của dự án 11. -->
# 好きな子がサキュバスだったら？

Bản Nhật dựa trên 5 phần hình và âm thanh của dự án 11, lấy bối cảnh khuôn viên đại học hư cấu Sakuragaoka và khu phố quanh ga. Nhân vật chính là Ren, Mio và Sōta. Hai tạo hình đời thường và siêu nhiên của Mio dùng chung bộ rig gốc.

Mã dựng, thoại Nhật và dữ liệu đồng bộ nằm trong `film/`.

## Bản địa hóa

- Ren (蓮) mặc blazer xanh than, sơ mi sáng và cà vạt đỏ trầm, tóc ngắn rẽ ngôi. Mio (澪) mặc cardigan, áo có nơ và váy xếp ly xanh, tóc bob đen. Hình dạng siêu nhiên và nhịp truyện bám bản gốc.
- Cổng trường có cây hoa và tên trường 桜ヶ丘大学. Cảnh ở nhà có khung cửa lưới kiểu shōji. Phố quanh ga có vạch sang đường, quán cà phê và khách sạn với biển hiệu tiếng Nhật.
- Lời dẫn và thoại tiếng Nhật dùng Kokoro ONNX v1.0, phiên âm bằng Misaki. Các vai nam dùng cùng mẫu giọng Nhật `jm_kumo` với tốc độ đọc riêng. Phụ đề tiếng Nhật lấy mốc trực tiếp từ năm phần dựng.
- Mã dựng cảnh và âm thanh nằm trong [film/](film/). Mã ghép năm phần nằm trong [assemble.py](film/assemble.py).

## Xuất lại

Môi trường Python dùng các gói trong [requirements-ja.txt](film/requirements-ja.txt). Sau khi cài, chạy `python -m unidic download` để chuẩn bị từ điển cho Misaki. Có thể đặt `KOKORO_JA_MODEL_DIR` trỏ tới thư mục chứa `kokoro-v1.0.onnx` và `voices-v1.0.bin`. Mặc định mã dùng bộ model Kokoro đã cài trong `~/lemo-opuscar/core/tts/`.

Chọn một thư mục làm việc. Chạy `python film/audio.py <thư-mục-làm-việc>/kokoro1` và `node film/render.mjs render <thư-mục-làm-việc>/video1`. Với phần 2 đến 5 dùng `audio-partN.py` và `render-partN.mjs`, đầu ra tương ứng là `kokoroN/` và `videoN/`. Ghép bằng `python film/assemble.py <thư-mục-làm-việc>`. Tệp MP4 xuất vào thư mục làm việc, còn SRT nằm cạnh README này.

Tham chiếu giọng và phiên âm tiếng Nhật: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) và [Misaki](https://github.com/hexgrad/misaki).

## Bản xuất 07/12/2026

- [MP4](crush-succubus-ja.mp4) · 11:45 · 1920 × 1080 · 30 fps · 21.150 khung.
- [Phụ đề Nhật SRT](crush-succubus-ja.srt) · 46 mục, trùng mốc thoại của bản dựng.
- Kiểm tra 44 ảnh đại diện và kiểm tra khoảng cách 3D ở cả 5 phần. Giải mã đủ khung hình. Âm thanh AAC 48 kHz, −14,4 LUFS, đỉnh thật −1,7 dBTP.
