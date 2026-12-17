---
name: am-thanh-long-tieng
description: Dựng âm thanh cho video, căn giọng kể và lồng tiếng theo hình, bố trí nhạc nền, tiếng môi trường, hiệu ứng, giảm nhạc khi có thoại và trộn AAC bằng FFmpeg.
---

# Âm thanh và lồng tiếng

Đọc kịch bản, tệp giọng, mốc cảnh và tốc độ khung. Lập danh sách cue theo khung hình từng câu, nhịp thở, điểm tiếp xúc và khoảng lặng. Giữ giọng kể tách khỏi lời nhân vật. Nếu đang dựng theo lời, đo độ dài bản thu thật trước khi khóa thời lượng hình. Giữ nguyên lời đã duyệt. Dùng nguồn âm thanh có quyền sử dụng và ghi rõ giọng tạm hoặc giọng tổng hợp.

1. Chọn chất giọng, nhịp, trọng âm và hướng cảm xúc cho từng câu. Kiểm tra tên riêng và con số. Dùng bản thu hoặc công cụ giọng nói được chọn để tạo file thoại. Với lời nhân vật cần đồng bộ miệng, đánh dấu âm tiết và dựng khẩu hình riêng.
2. Đặt tiếng nền xuyên suốt cùng không gian. Căn tiếng động theo điểm tiếp xúc. Có thể cho âm thanh cảnh sau vào sớm hoặc giữ âm cảnh trước qua điểm cắt. Khi nhạc cạnh tranh với lời, hạ nhạc lúc có thoại và phục hồi dần.
3. Đặt audio.json cạnh Film.mp4 và chạy `python3 mix.py audio.json` trong phim mới. Với phim có sẵn, chạy cùng lệnh bằng đường dẫn đến [scripts/mix.py](scripts/mix.py). Cần Python 3, ffmpeg và ffprobe. Đường dẫn tương đối tính từ thư mục chạy.

~~~json
{"video":"Film.mp4","output":"Master.mp4","duck":true,"tracks":[
 {"role":"voice","file":"voice.wav","frame":15,"db":0,"fade":0.02},
 {"role":"music","file":"music.wav","frame":0,"db":-12,"fade":0.5},
 {"role":"ambience","file":"wind.wav","frame":0,"db":-18,"fade":0.3},
 {"role":"sfx","file":"bell.wav","frame":76,"offset":0.1,"duration":1.8,"db":-10}
]}
~~~

frame là khung bắt đầu trong video tốc độ cố định. offset cắt bỏ đầu tệp âm thanh, duration là thời lượng dùng, fade là thời gian mờ ở mỗi đầu, đều tính bằng giây. db là mức tăng giảm tương đối. Bỏ các track không cần. Script giữ nguyên hình, thay toàn bộ âm thanh cũ bằng các track kê khai, cắt hoặc đệm theo độ dài hình và xuất AAC stereo 48 kHz. Nếu cần giữ âm gốc thì đưa nó vào danh sách. Không tự lặp nhạc ngắn và không ghi đè tệp đích đã có.

Nghe lại trên loa và tai nghe nếu có, kiểm tra tiếng bật đầu câu, giọng chìm, khoảng lặng, âm cuối bị cắt. Dùng skill kiem-tra-video để đo lại bản nén. Báo rõ nếu chỉ kiểm tra được thông số hoặc còn thiếu bản thu.
