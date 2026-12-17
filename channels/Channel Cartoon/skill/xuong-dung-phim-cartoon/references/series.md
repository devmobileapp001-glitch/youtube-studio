# Xưởng dựng phim Cartoon v3 · Dự án nhiều cảnh

Dùng Node 22 trở lên, Python 3.10 trở lên, FFmpeg, ffprobe và bộ Three.js, Playwright, Chrome như trong [hướng dẫn chính](../SKILL.md). Dùng thư mục đích mới. Bản sao mỗi cảnh chạy độc lập. Khi đã tạo xong, sửa film.json bên trong cảnh. Trường film trong [movie.json](v3/movie.json) chỉ dùng lúc tạo.

## Chạy mẫu từ thư mục kênh trên macOS

```sh
KIT="$PWD/xuong-dung-phim-cartoon"
node "$KIT/scripts/series.cjs" videos/thu-v3 "$KIT/references/v3/movie.json"
cd videos/thu-v3
say -v Samantha -r 145 -o garden/voice.aiff "The garden is awake."
say -v Daniel -r 145 -o mist/voice.aiff "So are the clouds."
python3 movie.py plan
python3 movie.py review
```

Có thể thay hai lệnh say bằng bản thu riêng theo tên tệp trong [garden](v3/garden.json) và [mist](v3/mist.json). Nếu chỉ cần hình và phụ đề, bỏ cả speaker và voice trong cues, bỏ bước trộn. Mở Storyboard.html, soi cả ảnh cạnh điểm cắt trong review của từng cảnh. Đối chiếu checks.json và nghe giọng trước khi chốt thời lượng.

```sh
python3 movie.py render
cp -n audio-plan.json audio.json
python3 mix.py audio.json
python3 qa.py Master.mp4 --plan timeline.json --require-audio
```

Mỗi lần chạy, bảng máy, phụ đề toàn phim và audio-plan.json được cập nhật. Khi đổi mốc thoại, cập nhật các dòng giọng trong audio.json, giữ nhạc và hiệu ứng đã chỉnh. Đặt output tên mới để giữ bản cũ. Picture.mp4 chỉ có hình. Khi đổi thứ tự cảnh, sửa scenes và thứ tự lời trong script rồi chạy `python3 movie.py join`. Nếu đầu vào hình thay đổi, dùng render. Bộ nhớ đệm theo cảnh không theo khung.

## Dự án cũ

Lệnh `node scripts/new.cjs thu-muc-moi court` từ gốc bộ skill vẫn tạo một cảnh. Thư mục dự án đã tạo trước v3 giữ mã cũ. Khi cần chuyển đổi, tạo dự án mới, chép cấu hình và tài sản tùy chỉnh có chọn lọc, so ảnh trước và sau. Giữ bản gốc để đối chiếu.
