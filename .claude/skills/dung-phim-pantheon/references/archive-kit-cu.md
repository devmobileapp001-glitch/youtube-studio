# Lưu trữ: Kit cũ PantheonIF (lemo-opuscar / One Small IF v21 — chỉ tra cứu lịch sử)

> **CHÚ Ý:** Kit cũ đã bị xoá và thay bằng bộ 2D mới tại `channels/pantheonif/bo-cong-cu/nhan-vat-2d/` (`char2d.js`, `cam2d.js`). File này chỉ giữ lại để tra cứu quy trình phim cũ (như `crush-angel`). **KHÔNG đọc file này khi dựng phim 2D mới.**

- Mẫu phim cũ: `channels/pantheonif/videos/crush-angel/film/` (`v3.js`, `shots_a/b/c.js`, `o1.js`, `mix3.py`).
- Lệnh cũ (lemo-opuscar):
  1. `sh channels/pantheonif/kit/new-film.sh channels/pantheonif/videos/<slug>/film`
  2. `node core/render/still.mjs <film> t1 t2 … --q scene=<engine> --out <film>/stills/x`
  3. `node core/render/video.mjs <film> --q scene=v4hook --workers 4 --out out/seg.mp4`
- Ghép đoạn sửa cục bộ bằng ffmpeg (khi chỉ sửa 1 đoạn trong bản cuối):
  ```bash
  ffmpeg -i seg.mp4 -i final.mp4 -filter_complex "[1:v]trim=0:A,setpts=PTS-STARTPTS[p];[0:v]setpts=PTS-STARTPTS[m];[1:v]trim=start=B,setpts=PTS-STARTPTS[n];[p][m][n]concat=n=3:v=1[v]" -map "[v]" -map 1:a -c:v libx264 -crf 14 -preset slow -tune animation -c:a copy out.mp4
  ```
- Xuất bản cuối 1080p: `-crf 14 -preset slow -tune animation` (~6 Mbps+).
