---
name: phan-canh-storyboard
description: Chuyển kịch bản thành bảng máy, đối chiếu lời và kiểm tra nhịp qua ảnh giữa mỗi cú máy. Dùng cho dự án If Kungfu.
---

# Phân cảnh và storyboard

Chia lời gốc thành các dòng có mã duy nhất theo thứ tự trong movie.script. Gắn mã vào cues[].line trong film.json từng cảnh. Một dòng ứng với một cue. Lời lặp vẫn cần mã riêng. Mỗi shot có id, intent và seconds theo mẫu garden.json.

Chạy `python3 movie.py plan`, kiểm tra khoảng khung trong Storyboard.csv và sửa thiếu, lặp hoặc sai lời trong checks.json. Chạy review rồi mở Storyboard.html. Kiểm tra hình kể đúng sự thay đổi của từng câu. Thời gian trong bảng là toàn phim, khung cuối được tính vào shot.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/board.py). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.

Với bảng 170 từ/phút có cột scene, name, words, start_170wpm và end_170wpm theo phút và giây, chạy `python3 scripts/outline.py timeline.csv outline.csv 24` từ thư mục skill. [Công cụ](scripts/outline.py) kiểm tra khoảng trống, cảnh trùng và ước tính số khung. Thay mốc dự kiến bằng thời lượng giọng thật trước khi khóa dựng.
