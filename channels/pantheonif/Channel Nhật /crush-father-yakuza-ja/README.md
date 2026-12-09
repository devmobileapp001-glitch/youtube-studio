# 好きな人の父親がヤクザだったら？

Bản Nhật chuyển thể dự án số 4 của PantheonIF. Ren phát hiện bố Mio đã cho Shun theo dõi hai người trong buổi hẹn. Ba chặng hẹn diễn ra ở quán cà phê, khu máy game và cầu ven sông. Ga Sakuragaoka và quán おかえり là các địa điểm hư cấu trong phim.

## Bản phim

- [MP4](crush-father-yakuza-ja.mp4) · 9:15 · 1920 × 1080 · 30 fps · tiếng Nhật Kokoro.
- [Phụ đề rời SRT](crush-father-yakuza-ja.srt) · Tiếng Nhật. Bản phim cũng có phụ đề gắn vào hình.
- [Kịch bản tiếng Nhật](script-ja.md) · [Bản tiếng Việt](script-vi.md) · [Tạo hình và bối cảnh](thiet-ke.md).

## Mã dựng

- [story.mjs](film/story.mjs) chứa 11 phân cảnh, góc máy và hành động.
- [sets.mjs](film/sets.mjs) dựng bối cảnh Canvas 2.5D, dùng phối cảnh và nhân vật của bộ công cụ PantheonIF.
- [film.mjs](film/film.mjs) dựng lớp phụ đề tiếng Nhật, ảnh chiếu, ảnh buồng chụp, giấy tờ và tin nhắn.
- [voice.py](film/voice.py) tạo 83 câu thoại bằng Kokoro ONNX và Misaki. [cues.json](film/cues.json) lưu mốc âm thanh hiện trường và nhạc. [mux.py](film/mux.py) ghép MP4 với 11 chương tiếng Nhật.

Chạy từ thư mục mã nguồn PantheonIF với Python có `kokoro_onnx`, Misaki tiếng Nhật và từ điển UniDic, SciPy, NumPy, SoundFile, cùng Node.js, Chrome, Playwright và FFmpeg. Nếu dùng đường dẫn cài đặt khác, đặt `KOKORO_JA_MODEL_DIR`, `PLAYWRIGHT_MODULE` và `PLAYWRIGHT_CHROME`.

```sh
project='Channel Nhật /crush-father-yakuza-ja/film'
work=/tmp/pantheon-yakuza-ja
python3 "$project/voice.py" "$work/voice"
python3 bo-cong-cu/drama2d/mix.py "$project" "$work/voice" "$work/mix.wav"
node bo-cong-cu/nhan-vat-2d/check-scene.mjs "$project/film.mjs"
node "$project/render.mjs" qa "$work/qa" 0 555 5 26 80 143 187 230 285 351 441 481 525
node "$project/render.mjs" render "$work/render" 0 555
python3 "$project/mux.py" "$work"
```
