---
name: dong-bo-loi-thoai
description: Tạo SRT, đường mở miệng theo âm lượng và mốc trộn giọng cho phim SVG. Dùng cho dự án If Kungfu.
---

# Đồng bộ lời thoại

Trong film.json thêm `"cues":[{"line":"a","start":23,"end":86,"text":"The garden is awake.","speaker":"Yuna","voice":"voice.aiff","offset":0}]`. Offset tính bằng giây. Cue tăng dần, không chồng. Bỏ speaker cho lời kể, bỏ cả voice nếu chỉ làm phụ đề.

Chạy node film.cjs plan trong cảnh để tạo mouth.json và Captions.srt. Dùng giọng sạch tách nhạc. So lúc mở, ngừng và im lặng. Mức RMS điều khiển độ mở, chưa phân biệt từng âm vị. Chạy movie.py plan tại gốc phim để lấy SRT toàn phim và audio-plan.json.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/dialogue.py). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.
