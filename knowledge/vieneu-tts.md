---
ngày: 2026-12-05
loại: hướng dẫn công cụ
nguồn: https://github.com/pnnbao97/VieNeu-TTS (commit a379529, bản 3.8.6)
tags: tts, giọng đọc, tiếng Việt, VieNeu
tóm tắt: VieNeu-TTS v3 Turbo đã cài tại ~/VieNeu-TTS, chạy CPU (ONNX) trên Mac M1.
---

# VieNeu-TTS

## Cài đặt
- Mã nguồn: `~/VieNeu-TTS` (cài bằng `uv sync`, Python 3.12, không cần torch).
- Dung lượng: khoảng 750 MB thư viện + 580 MB model trong `~/.cache/huggingface`.
- Giấy phép: Apache 2.0 (mã nguồn và model v3 Turbo).

## Dùng giao diện web
```bash
cd ~/VieNeu-TTS && uv run vieneu-web
```
Mở http://127.0.0.1:7860. Dừng bằng Ctrl+C.

## Dùng dòng lệnh (chạy từ thư mục youtube-studio)
```bash
scripts/audio/vieneu_doc.py --voices
```
```bash
scripts/audio/vieneu_doc.py --text "Xin chào các bạn" --voice "Hải Đăng" --out /tmp/chao.wav
```

## Đo thử ngày 2026-12-05
- 25 giọng có sẵn (Bắc, Trung, Nam).
- Nạp model lần đầu (gồm tải về): 44 giây.
- Tạo 7,4 giây âm thanh mất 3,5 giây (RTF 0,47).

## Lưu ý
- Có nhân bản giọng từ mẫu 3–8 giây: chỉ dùng giọng của chính mình hoặc giọng đã được cho phép.
- Bản v4 trên vieneu.io là dịch vụ trả phí qua API, không nằm trong bản cài này.
- Chưa đổi giọng của kênh nào; vàng bạc vẫn dùng edge-tts Nam Minh +8%.
