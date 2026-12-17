---
name: xuong-dung-phim-cartoon
description: Dựng phim cartoon theo phong cách If Kungfu từ bối cảnh 3D Vân Đài, nhân vật SVG có xương và đường máy Three.js. Dùng khi cần phối hợp nhiều khâu từ dàn cảnh, diễn xuất, chia cú máy, chuyển cảnh đến xuất MP4 và kiểm tra hình ảnh.
---

# Xưởng dựng phim Cartoon

Từ ý tưởng của người dùng, xác định nhân vật chính, điều thay đổi trong cảnh, khung hình, thời lượng và sản phẩm được yêu cầu. Với dự án đang sửa, giữ nguyên phần đã duyệt. Khi chỉ cần một khâu, đi thẳng tới skill tương ứng.

- [Dựng bối cảnh 3D](skills/dung-boi-canh-3d/SKILL.md) cho môi trường WebGL và mây thể tích.
- [Vẽ nhân vật SVG](skills/ve-nhan-vat-svg/SKILL.md) cho 33 mẫu If Kungfu, gắn xương và diễn xuất.
- [Đạo diễn camera](skills/dao-dien-camera/SKILL.md) cho ý đồ cảnh, cỡ cảnh, trục nhìn, chuyển động máy và nhịp dựng.
- [Nhân vật Blender](skills/ve-nhan-vat-svg/SKILL.md#blender) khi cần mesh và rig 3D thật. Đây là quy trình riêng cần Blender cùng mẫu Võ Sĩ gốc. Bộ dựng tích hợp bên dưới nhận SVG. Khi dùng Blender, lập bảng cú máy chung rồi chuyển thông số sang camera Blender và kiểm tra lại hệ trục.

## Phối hợp dựng bối cảnh và quay phim

Ngay từ bố cục thô, đọc [góc đặt máy và vùng cấm](skills/dung-boi-canh-3d/references/goc-may.md). Chốt mốc địa lý, trục diễn, tiền cảnh đi qua và phần khuất sẽ lộ. Với máy động, áp dụng [bảng chuyển động, thời gian và 9 mẫu](skills/dung-boi-canh-3d/references/duong-may.md). Ghi ý đồ, cỡ cảnh, vị trí, điểm ngắm, FOV, tốc độ và frame cần kiểm tra. Cùng một địa điểm phải giữ đúng vị trí các mốc khi đổi góc.

Dự án tạo mới có camera-rig.cjs dùng chung giữa phim và tour. Từ thư mục phim chạy `node camera-audit.cjs film.json` trước review. Dùng camera-space.json để kiểm tra các hộp chặn đã khai báo. Xem lại đầu, hai mốc 1/4 và 3/4, giữa, cuối cú, thời điểm đổi đích và hai phía điểm cắt. Dự án cũ giữ mã riêng, thử trên bản sao tạo từ bộ mới trước khi chuyển.

## Các khâu chuyên biệt

Dùng từng skill theo nhu cầu. Mốc chung là khung tuyệt đối bắt đầu từ 0. Mọi tệp mới của dự án được scripts/new.cjs sao chép riêng.

- [Diễn xuất](skills/dien-xuat-nhan-vat/SKILL.md) dùng actors[].acting cho ánh mắt, chớp mắt và nét mặt.
- [Biên đạo](skills/bien-dao-hanh-dong/SKILL.md) dùng actors[].beats cho đường đi, hướng và pha cử động.
- [VFX](skills/hieu-ung-vfx/SKILL.md) dùng effects cho hạt 3D theo thời gian.
- [Ánh sáng và màu](skills/anh-sang-chinh-mau/SKILL.md) dùng lighting và grade trong film.json.
- [Âm thanh](skills/am-thanh-long-tieng/SKILL.md) dùng audio.json và các file thu riêng. Đo giọng kể trước khi chốt bảng máy nếu phim bám lời.
- [Kiểm tra](skills/kiem-tra-video/SKILL.md) đối chiếu kế hoạch, kiểm tra tệp và chỉ ra chỗ cần xem lại.

## V3 cho phim nhiều cảnh

Đọc [quy trình và lệnh mẫu](references/series.md). Bộ này gồm một skill điều phối và 19 skill thành phần.

- [Đạo diễn nghệ thuật](skills/dao-dien-nghe-thuat/SKILL.md) · Chốt bảng màu và đối chiếu phong cách giữa các cảnh If Kungfu.
- [Phân cảnh và storyboard](skills/phan-canh-storyboard/SKILL.md) · Chuyển kịch bản thành bảng máy, đối chiếu lời và kiểm tra nhịp qua ảnh giữa mỗi cú máy.
- [Quản lý tính liên tục](skills/quan-ly-lien-tuc/SKILL.md) · Kiểm tra trang phục, vị trí, hướng, đạo cụ và dàn nhân vật qua điểm cắt.
- [Thư viện tài sản](skills/thu-vien-tai-san/SKILL.md) · Theo dõi phiên bản mã dựng, thiết kế và tệp giọng dùng cho từng cảnh bằng SHA-256.
- [Đạo cụ tương tác](skills/dao-cu-tuong-tac/SKILL.md) · Gắn hoa hoặc cuộn giấy vào lòng bàn tay rig SVG khi diễn xuất.
- [Mô phỏng môi trường](skills/mo-phong-moi-truong/SKILL.md) · Tạo gió cho lá phong và đồng cỏ trong cảnh Vân Đài theo thời gian phim.
- [Đồng bộ lời thoại](skills/dong-bo-loi-thoai/SKILL.md) · Tạo SRT, đường mở miệng theo âm lượng và mốc trộn giọng cho phim SVG.
- [Đồ họa minh họa](skills/do-hoa-minh-hoa/SKILL.md) · Thêm thẻ tiêu đề, số đếm, thanh tiến trình và phụ đề in vào hình.
- [Dựng phim và hậu kỳ](skills/dung-phim-hau-ky/SKILL.md) · Ghép các cảnh theo thứ tự, phối tiếng và kiểm tra bản phim cuối.
- [Quản lý render](skills/quan-ly-render/SKILL.md) · Dựng nhiều cảnh, tiếp tục sau gián đoạn và chỉ dựng lại phần có đầu vào thay đổi.

## Phim mới

Đặt KIT là đường dẫn tuyệt đối đến thư mục chứa tệp này. Chạy từ thư mục kênh. Chọn court cho sân võ hoặc pavilion cho đình mở. Lệnh tạo yêu cầu tên thư mục mới để tránh ghi đè.

```sh
node "$KIT/scripts/new.cjs" videos/ten-phim court
cd videos/ten-phim
node film.cjs plan
```

Mỗi phim giữ nguồn cảnh, actors/ và film.json độc lập. Mẫu tự tìm ThreeJS/node_modules trong kho. Ngoài kho, dùng npm install trong thư mục phim hoặc đặt SCENE_DEPS trỏ tới thư mục có node_modules. Cần Node.js, Three.js r170, Playwright, Chrome hỗ trợ WebGL 2, FFmpeg và ffprobe. Nếu dùng trình duyệt Chromium của Playwright, đặt SCENE_BROWSER=chromium.

1. Đọc skill liên quan. Dựng cảnh trong scene.json, world.js, view.html và clouds.js. Chừa vị trí chân diễn viên và hành lang chạy máy. Đổi bố cục theo địa điểm trong đề bài.
2. Chọn diễn viên trong actors/cast.json. Sửa thiết kế và hành động bằng skill nhân vật. Giữ tên duy nhất. Đặt vị trí, chiều cao, hướng và chu kỳ trong film.json. Kiểm tra chân sát mặt đất và góc nhìn ở cỡ toàn.
3. Dựng từng nhịp theo skill camera. film.json điều khiển phim có người. shots.json là mặc định của tour.cjs quay cảnh trống. Có thể chọn camera-moves.json bằng SHOT_FILE. Studio.html là trình xem cảnh trống. Film.mp4 là phim ghép.
4. Chạy `node film.cjs plan` để kiểm tra dữ liệu và xuất shots.csv. Chạy `node film.cjs review` để dựng lại môi trường và lấy khung đại diện trong review/. Đọc review-qa.json và soi hình, nhất là hai phía điểm cắt. Các cảnh báo chỉ là ước tính.
5. Chạy `node film.cjs render`, kiểm tra render-qa.json, xem lại video, so số khung với tổng trong bảng máy. Dùng `ffprobe -v error -show_entries stream=width,height,nb_frames,duration Film.mp4`. Giữ bản trước khi xuất lại nếu cần so sánh. Ghi kết quả vào INDEX.md của dự án.

6. Film.mp4 là bản hình. Nếu cần tiếng, chạy `python3 mix.py audio.json` rồi `python3 qa.py Master.mp4 --plan film.json --require-audio`. Với bản không tiếng chạy `python3 qa.py Film.mp4 --plan film.json`. Đọc báo cáo, nghe và xem phim trước khi giao.

Bản mẫu mặc định giữ các hiệu ứng tùy chọn ở trạng thái tắt. Để thử, dùng [cấu hình ví dụ](references/film-demo.json) thay cho film.json trong một dự án court mới trước khi chỉnh. Để nâng cấp phim cũ, tạo dự án mới bên cạnh rồi ghép các thay đổi vào bản sao, giữ rig tùy chỉnh. Không chép đè bộ mã cũ. Mẫu thử không thay cho tác phẩm theo kịch bản.
