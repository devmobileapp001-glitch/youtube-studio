# Frame Studio · 14/12/2026
- 2026-12-18 · Gió Bụi V6 · [24 sắc thái ánh mắt](../channels/Channel%20Cartoon/If%20Kungfu/assets/drift-motion/expressions.jpg) · [So sánh 12 biểu cảm khi chuyển động](../channels/Channel%20Cartoon/If%20Kungfu/assets/drift-motion/gaze.mp4) · [Bộ biểu cảm và Studio](../channels/Channel%20Cartoon/If%20Kungfu/assets/drift-motion/DriftPlus-Faces.zip).
- 2026-12-18 · Gió Bụi V6 · [24 biểu cảm](../channels/Channel%20Cartoon/If%20Kungfu/assets/drift-motion/expressions.jpg) · [Studio](http://127.0.0.1:4178/#motions) · [GLB mặc áo](../channels/Channel%20Cartoon/If%20Kungfu/assets/drift-motion/DriftPlus-Faces.glb) · [GLB không mặc áo](../channels/Channel%20Cartoon/If%20Kungfu/assets/drift-motion/athletic/Athletic-Faces.glb). Chọn Biểu cảm và Cận mặt. Chọn Theo động tác để khôi phục diễn xuất tự động.
- 2026-12-18 · Chỉ giữ [Gió Bụi V6 Final](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/DP004) trong dự án và Frame Studio. Hai trạng thái trang phục dùng chung 160 động tác và trình ghép combo.
- 2026-12-18 · [Gió Bụi V6](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/idle) · Tùy chọn **Không mặc áo** trong Mô hình 3D, Động tác và Combo. Áp dụng cho 160 động tác và ghi nhớ trên trình duyệt theo khóa `frame.driftplus.shirtless`.
- 2026-12-18 · [Ghép bài võ / Combo](http://127.0.0.1:4178/#combo) trong Động tác. Tạo chuỗi, nhấn ＋ để thêm đòn hoặc bài quyền, sắp xếp, nhân đôi, phát và lặp. Lưu tự động trong trình duyệt. Các đòn DP liền nhau chuyển dần mục tiêu tay chân trong tối đa 0,18 giây. Bài quyền, bài tập, phản ứng và clip cơ bản phát đủ từng đoạn.
- 2026-12-18 · [Quản lý động tác nhân vật](http://127.0.0.1:4178/#motions) trong Tư liệu → Động tác. Tìm theo tên, mã và ghi chú, lọc nhóm, xem thử trên nhân vật Toon. Tên riêng, ghi chú và yêu thích được lưu tại trình duyệt trong `frame.motionLibrary.v1`.
- 2026-12-18 · Bộ lọc động tác Toon trong Studio · [Cơ bản](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/walk) (3) · [Thường ngày](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/DP004) (15) · [Tấn pháp cơ bản](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/DP016) (12)
- 2026-12-18 · [Frame Studio · 160 động tác Toon](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/KF05) · [Đá xoay trên không](http://127.0.0.1:4178/#models/e7a5fa0a0cbe75ca/TK01) · 201 mẫu If Kungfu và 62 mẫu Toon khác. Chọn **Đổi nhân vật · Giữ động tác** để chuyển mẫu hoặc **Cận mặt** để xem biểu cảm.

Thư viện gồm 3 chuyển động gốc, 126 động tác DP, 6 bài võ KF, 4 bài tập EX, 20 phản ứng RX và 1 cú đá TK01. Studio tính tư thế khi phát. Tệp GLB gốc của từng mẫu vẫn giữ nguyên. Mẫu có mắt và mi riêng sử dụng hình dáng gốc khi chớp mắt và chuyển ánh nhìn. Bản không mặc áo hỗ trợ cả 160 động tác của DriftPlus V6.

Kiểm tra từ gốc kho bằng `node studio-web/test-kungfu.mjs`. Ngày 18/12/2026 đã nạp 263 GLB, thử tại mốc 46% của 160 động tác trên mỗi mẫu và đặt lại tư thế sau mỗi lần thử. Đây là kiểm tra dữ liệu ở một thời điểm. Cần xem trực tiếp khi chọn góc máy để đánh giá tiếp xúc chân, tay và vạt áo.


17/12/2026 · [Kho âm thanh](http://127.0.0.1:4178/#sounds) vào thẳng bàn dựng. Chọn bộ hoặc loại, bấm tên để nghe, ＋ để thêm tại vạch phát. Đổi nguồn sang tên kênh để xem tệp khác. Đồng bộ từ ba sounds.csv bằng [sync-studio-sounds.py](../channels/Channel%20Cartoon/If%20Kungfu/assets/sync-studio-sounds.py).

Ứng dụng chạy trên Mac bằng Node.js. Mở [Mở Frame Studio.command](../Mở%20Frame%20Studio.command), giữ Terminal chạy và truy cập [trang quản lý](http://127.0.0.1:4178). Nếu ứng dụng đang chạy, lệnh mở lại trang. Dừng bằng Ctrl+C sau khi tác vụ hoàn tất. Máy chủ chỉ lắng nghe 127.0.0.1. Không chuyển tiếp cổng ra Internet.

Mã nguồn đặt trong youtube-studio/studio-web. Tệp khởi động nằm ở gốc youtube-studio. Dữ liệu kênh nằm trong channels/.

## Quy trình sản xuất

1. Bấm tên kênh để chuyển. Biểu tượng thư mục trong danh sách kênh duyệt thư mục con và mở vị trí hiện tại trong Finder. Tạo kênh sẽ tạo thư mục bên cạnh If Kungfu cùng videos, kich-ban, thumbnails, nhan-vat, bo-canh và INDEX.md. Không tạo tài khoản YouTube. Liên kết tượng trưng himi-game dùng chung pantheonif nên chỉ liệt kê pantheonif.
2. Quét lại sau khi có tệp mới. Web nhận diện video MP4, M4V, MOV và WebM, nhóm theo thư mục dự án. Chọn bản xuất trong cửa sổ chi tiết. Tệp không hỗ trợ phát trong trình duyệt vẫn dùng được qua Finder. Thư mục đặc biệt, thư mục ẩn, liên kết mềm, thư mục frames và node_modules được bỏ qua.
3. Trong Nhân vật, mở một trong 33 mẫu rig If Kungfu, đổi tư thế, bật xương, xoay và tải SVG. Bản tĩnh và ảnh nhập chỉ có xem ảnh. Các thẻ Bối cảnh bao gồm ảnh góc máy, cảnh nguồn và mẫu Blender đã dựng.
4. Kịch bản nhận diện tệp Markdown và TXT theo tên script, kich-ban, vo hoặc thư mục kich-ban, scripts. Có thể tạo mới hoặc nhập thủ công. Tìm kiếm bằng tên, đường dẫn, nhãn và ghi chú, không phân biệt dấu. Nhấn / để tìm. Bấm trái tim để đánh dấu. Nút ba chấm cho phép lưu trữ và khôi phục, không xóa nguồn.
5. Trong Video hay Nội dung đăng, chỉnh tiêu đề, mô tả, tags, trạng thái, liên kết nhân vật, cảnh và kịch bản. Chọn ảnh đã nhập ở Thumbnail. Có thể gắn ngược từ ảnh sang video. Bản nháp video cho phép liên kết một video sẵn có. Tệp upload, youtube hoặc metadata Markdown nhận diện theo tiêu đề mục thông dụng. Khi có phương án A/B, kiểm tra kỹ tiêu đề nhập sẵn trước khi dùng. Có thể xuất Markdown hoặc sao chép. Không tự đăng lên mạng.
6. Lưu thay đổi trước khi đóng. Kịch bản và nội dung đăng có tối đa 15 bản nội dung trước. Chọn phiên bản để đưa vào trình soạn rồi bấm lưu để khôi phục. Nguồn của dự án cũ giữ nguyên. Bản nháp được quản lý riêng dưới studio-web, kể cả khi đang xem kênh khác. Khi đổi tên hoặc di chuyển nguồn bằng Finder, đường dẫn thay đổi có thể làm mất liên kết với bản nháp trước.

## AI và Blender

- Chọn AI & Blender ở cuối thanh bên. Dấu xanh cho biết tìm thấy chương trình trên máy. Không xác nhận tài khoản, hạn mức hay kết nối mạng. Claude, Agy, Codex dùng CLI đăng nhập riêng trong tài khoản macOS. Không nhập mật khẩu hoặc khóa API vào ô yêu cầu.
- Soạn cùng AI lưu nội dung, mở khung soạn và chờ bấm Gửi. Kiểm tra lại phần gửi trước khi chạy vì nhà cung cấp có thể nhận nội dung và tính phí. CLI chạy trong thư mục tác vụ riêng. Claude tắt công cụ, Codex dùng read-only, Agy dùng plan và sandbox. Phiên bản hoặc chính sách CLI có thể yêu cầu đăng nhập hoặc từ chối thao tác.
- Hàng đợi xử lý lần lượt, giới hạn 15 phút mỗi lượt. Có thể dừng, xem kết quả, sao chép, xuất Markdown hoặc tạo kịch bản. Đóng trình duyệt vẫn chạy nếu Terminal còn mở. Khởi động lại máy chủ đánh dấu các lượt dở là đã dừng. Các yêu cầu và kết quả được lưu cục bộ dưới dạng văn bản.
- Blender 5.3 chạy nền bằng hai mẫu hình học, cho chọn màu và tên. Khi xong, bấm Xem mô hình để mở ảnh, tải .blend hoặc mở Blender. Mẫu võ sinh là mô hình tĩnh. Đây là công cụ dựng theo mẫu, chưa tạo mô hình tùy ý từ mô tả hay tự gắn xương 3D.

## Tệp hệ thống

- [Giao diện](index.html) · [Tương tác](app.js) · [Kiểu hiển thị](style.css) · [Máy chủ](server.mjs) · [Hàng đợi](work.mjs) · [Mẫu Blender](model.py)
- [Thử giao diện Chrome](test.cjs) dùng Playwright của ThreeJS. Chạy node test.cjs từ studio-web khi web đang mở. Thêm --model để tạo một mẫu Blender thật. [Thử lưu dữ liệu](test-storage.py) chạy bằng python3 studio-web/test-storage.py từ gốc youtube-studio, dùng thư mục tạm riêng.
- Dữ liệu phát sinh gồm library.json, drafts/ với draft.md và record.json từng mục, uploads/ chứa bản sao nhập, jobs/ chứa job.json cùng model.blend và preview.png nếu dựng 3D. Sao lưu các mục này cùng thư mục kênh. cache/ chỉ chứa ảnh trích video.
- [Mẫu đã thử](jobs/9524d35b-1bae-4845-9faf-332ea8c7326e/model.blend) · [Ảnh](jobs/9524d35b-1bae-4845-9faf-332ea8c7326e/preview.png) · [Nhật ký](jobs/9524d35b-1bae-4845-9faf-332ea8c7326e/job.json)
- Phụ thuộc vào vị trí tương đối của bộ rig If Kungfu và blender_kit.py trong kho youtube-studio. FFmpeg và ffprobe dùng cho ảnh video. Không cần cài gói npm riêng cho máy chủ.

## Model 3D · Bộ sưu tập dùng chung

[Mở thư viện](http://127.0.0.1:4178/#models) · [Danh sách CSV](models/catalog.csv) · [Dữ liệu](models/models.json) · [Trình xem](viewer.js) · [Xuất Blender](catalog.py) · [Tạo ảnh](thumbs.cjs) · [Kiểm tra giao diện](test-models.cjs)


Thư viện chính giữ một GLB có xương và chuyển động cho mỗi tên nhân vật. Đã thay 59 bản tĩnh bằng 10 bản động và bổ sung 13 model Three.js từ If do. Hai mẫu tên Girl dùng chung một mục, ưu tiên bản cast-rigged-v3. Stride sử dụng khớp tạo từ các nút điều khiển. Dữ liệu nguồn vẫn nằm ở dự án gốc, có thể chứa nhiều nhân vật và các phiên bản khác. Màu, lưới giày và một số biến dạng là phiên bản tối ưu cho web.

Mở thẻ để tự phát, bấm Tạm dừng hoặc kéo thanh thời gian. Có thể hiện xương, chuyển sang lưới, chỉnh tốc độ 0,25–2×, xoay góc và tải GLB kèm chuyển động. Ảnh thẻ là tư thế đầu. Nút Làm mới đọc lại danh mục trên đĩa.

Quy trình tái tạo từ thư mục youtube-studio dùng Blender nền với --factory-startup --disable-autoexec --python-exit-code 1 -P studio-web/catalog.py để lấy tư thế gốc vào .bind-poses. Tiếp tục với [bake.py](bake.py) theo cùng cách để ghi trọng số, khớp và chuyển động. Chạy node studio-web/thumbs.cjs để tạo ảnh và node studio-web/test-rigs.cjs để [kiểm tra khung](test-rigs.cjs). Các tệp hỗ trợ gồm [mặt nam](faces/boy_0001.png), [mặt nữ](faces/girl_0001.png), [Three.js](vendor/LICENSE), vendor/three.module.min.js, controls/OrbitControls.js, loaders/GLTFLoader.js và utils/BufferGeometryUtils.js.

- Master · cast-factory-v5 · 52 khớp · 5.96 giây · [GLB](models/93f089f0e994f5e0.glb) · [Ảnh](models/93f089f0e994f5e0.png)
- Razor · cast-factory-v5 · 52 khớp · 5.96 giây · [GLB](models/81c07d22eed75fd0.glb) · [Ảnh](models/81c07d22eed75fd0.png)
- Viktor · cast-factory-v5 · 52 khớp · 5.96 giây · [GLB](models/f029ea95f8444ad9.glb) · [Ảnh](models/f029ea95f8444ad9.png)
- Kurogane · cast-factory-v5 · 52 khớp · 5.96 giây · [GLB](models/a6eb34d7cebabf7b.glb) · [Ảnh](models/a6eb34d7cebabf7b.png)
- Girl · cast-rigged-v3 · 12 khớp · 5.96 giây · [GLB](models/596c188f1a59f59c.glb) · [Ảnh](models/596c188f1a59f59c.png)
- Buster · cast-rigged-v3 · 8 khớp · 5.96 giây · [GLB](models/b92b1dd076367ee4.glb) · [Ảnh](models/b92b1dd076367ee4.png)
- Boy · u8_nhanvat_v3 · 49 khớp · 2.97 giây · [GLB](models/e49a8aa88c4a8bc8.glb) · [Ảnh](models/e49a8aa88c4a8bc8.png)
- Stride · Stride · 15 khớp · 11.67 giây · [GLB](models/be1f877752fdaf35.glb) · [Ảnh](models/be1f877752fdaf35.png)
- Reed · jade-06 · 56 khớp · 5.21 giây · [GLB](models/88bd125779e2663a.glb) · [Ảnh](models/88bd125779e2663a.png)
- Võ sĩ · vo-si-action-v6 · 55 khớp · 9.96 giây · [GLB](models/56de5629fa271234.glb) · [Ảnh](models/56de5629fa271234.png)

## If do · Nhân vật và bối cảnh dùng chung

[Model 3D](http://127.0.0.1:4178/#models) · [Bối cảnh](http://127.0.0.1:4178/#sets) · [Danh sách cảnh](locations/catalog.csv) · [Nguồn](locations/index.json)

Các nhân vật Three.js được xuất từ hệ thống khớp của If do. Hoạt ảnh bước đi và chuyển động mẫu được ghi thành GLB. Biểu cảm, vật liệu, vải và hiệu ứng thời gian thực có thể khác khi chuyển đổi. Các tệp JavaScript gốc được giữ trong kênh If do. Để tạo lại thư viện, chạy quy trình Blender riêng cho 10 mẫu gốc trong thư mục tạm, giữ nguyên 13 mục Three.js khi gộp. [Bộ xuất Three.js](ifdo-source/pack.cjs) và [mã tạo chuyển động](ifdo-source/make.js) chạy từ gốc youtube-studio, dùng thư mục tạm để tạo dữ liệu trước khi gộp theo tên.

[Khung xem](set.html) và [cấu hình cảnh](sets.js) dùng các module gốc của kênh, OrbitControls và vendor/geometries/RoundedBoxGeometry.js. Cảnh Three.js cho phép di chuyển máy trong bố cục tĩnh, không phát toàn bộ phim. Một số cảnh có thêm mặt đất hoặc ánh sáng phục vụ xem trước. Mục Blender mở tệp gốc. Ảnh nền hiển thị và tải từ nguồn. Các nguồn có thể dùng chung giữa các kênh, còn ghi chú và liên kết được lưu theo kênh.

- Kai · [GLB](models/e1ea454e37c1d1b4.glb) · [Ảnh](models/e1ea454e37c1d1b4.png)
- June · [GLB](models/de4c78dab9353e61.glb) · [Ảnh](models/de4c78dab9353e61.png)
- Max · [GLB](models/cc882942164f31cf.glb) · [Ảnh](models/cc882942164f31cf.png)
- Cleo · [GLB](models/dc4866f830ed49b7.glb) · [Ảnh](models/dc4866f830ed49b7.png)
- Tanner · [GLB](models/c228e0c88a53272d.glb) · [Ảnh](models/c228e0c88a53272d.png)
- Okafor · [GLB](models/5f77bb63ef18df62.glb) · [Ảnh](models/5f77bb63ef18df62.png)
- Mom · [GLB](models/8372c8574b05a6a2.glb) · [Ảnh](models/8372c8574b05a6a2.png)
- Reyes · [GLB](models/73ab3c244fbbc77c.glb) · [Ảnh](models/73ab3c244fbbc77c.png)
- Walt · [GLB](models/816fa877afcae9ca.glb) · [Ảnh](models/816fa877afcae9ca.png)
- Brute · [GLB](models/4cb2932719e1eff4.glb) · [Ảnh](models/4cb2932719e1eff4.png)
- Slick · [GLB](models/3f620dfb9a6e31b7.glb) · [Ảnh](models/3f620dfb9a6e31b7.png)
- Alien · [GLB](models/949866950ecf1318.glb) · [Ảnh](models/949866950ecf1318.png)
- Vexar · [GLB](models/f6ea0bbf11b90cd7.glb) · [Ảnh](models/f6ea0bbf11b90cd7.png)
- Lớp học Westbrook · [Ảnh cảnh](locations/lop-hoc.jpg)
- Phòng ngủ · [Ảnh cảnh](locations/phong-ngu.jpg)
- Bếp nhà Kai · [Ảnh cảnh](locations/bep-nha.jpg)
- Nhà ăn trường học · [Ảnh cảnh](locations/nha-an.jpg)
- Siêu thị · [Ảnh cảnh](locations/sieu-thi.jpg)
- Khu phố nhà Kai · [Ảnh cảnh](locations/pho-nha.jpg)
- Bãi phế liệu · [Ảnh cảnh](locations/bai-phe-lieu.jpg)
- Sân vận động · [Ảnh cảnh](locations/san-van-dong.jpg)
- Đài thiên văn · [Ảnh cảnh](locations/thien-van.jpg)
- Tháp truyền hình · [Ảnh cảnh](locations/thap-truyen-hinh.jpg)
- Ga tàu điện ngầm · [Ảnh cảnh](locations/ham-ga.jpg)
- Cung điện Vexar · [Ảnh cảnh](locations/cung-dien-boss.jpg)
- Thành phố về đêm · [Ảnh cảnh](locations/thanh-pho-dem.jpg)
- Quảng trường đổ nát · [Ảnh cảnh](locations/chien-truong-v6.jpg)
- Hẻm núi sa mạc · [Ảnh cảnh](locations/thien-nhien.jpg)
- Đại dương · [Ảnh cảnh](locations/dai-duong.jpg)

- [Kiểm tra If do trên Chrome](test-ifdo.cjs) · [Nguồn tạo ảnh cảnh](ifdo-source/sets.js)

## Bộ lọc thư viện · 15/12/2026

Nhân vật, Model 3D và Bối cảnh có bộ lọc Kênh và Thư mục theo nguồn. All đặt lại điều kiện tìm kiếm và xem tất cả nguồn. Chọn thư mục cha bao gồm thư mục con. Bộ lọc nguồn độc lập với kênh đang làm việc. Mục dùng chung chỉ hiện một lần, dùng ghi chú của kênh đang làm việc. Mục riêng của kênh khác khi chỉnh sửa vẫn ghi về kênh sở hữu. Ba mục nhớ riêng lựa chọn trong lúc chuyển trang. [Kiểm tra bộ lọc bằng Chrome](test-filters.cjs).

- 15/12/2026 · PantheonIF — Bo 3D giả 2D v1, 49 xương, vẫy chào 4 giây. Thư mục từ gốc dự án `channels/pantheonif/bo-cong-cu/nhan-vat-3d/bo-v1/` có Bo.blend, Bo.glb và Bo-sheet.png. Frame Studio dùng mã `725230db43f0bc3f`.

- 15/12/2026 · PantheonIF — Bo v2 thay v1 trong Frame Studio, giữ nguồn v1. Cận mặt và mẫu mới ở `channels/pantheonif/bo-cong-cu/nhan-vat-3d/bo-v2/` gồm Bo-face.png, Bo.blend và Bo.glb.

- 15/12/2026 · PantheonIF — Thêm Cleo, Max, Tanner và 18 vai phụ 3D vào Frame Studio. Bảng mẫu và so sánh với If Kungfu V16 ở `channels/pantheonif/bo-cong-cu/nhan-vat-3d/cast-v2/INDEX.md`.

- 15/12/2026 · PantheonIF — Đã đưa Bo V1 và bản sao GLB vào Thùng rác. Thư viện Nhân vật lấy ảnh chính diện của 22 mẫu 3D từ danh mục và ảnh chuẩn Theo. Giữ ảnh tham chiếu, các góc khác và khung phim thử ở nguồn. Các GLB web PantheonIF liên kết đến bản trong thư mục nhân vật.

## Thùng rác nhân vật

Trong Model 3D hoặc Nhân vật, mở menu ba chấm hoặc trang chi tiết. Chọn Xóa và xác nhận. Mở Thùng rác trong một trong hai mục để khôi phục. Model dùng chung có một trạng thái xóa theo mã model cho tất cả kênh, gồm cả ảnh đại diện liên kết. Nhân vật độc lập dùng ID riêng. Trạng thái lưu ở characterTrash trong library.json. Tệp nguồn, ghi chú và liên kết video được giữ lại.

## Kịch bản chưa làm video

[Mở danh sách](http://127.0.0.1:4178/#pending) để lọc theo kênh, thư mục, tình trạng sản xuất và tên. Bấm Làm mới sau khi thêm tệp. Mỗi dự án ưu tiên kịch bản chính, phiên bản cao hơn, sau đó đến bản dịch, lời thoại và đề cương. Tệp series có tiêu đề từng phần được tách thành mục riêng trong thư viện. Các chỉnh sửa được lưu trong Frame Studio, giữ nguyên tệp Markdown gốc.

Kết quả dựa trên tệp video của dự án, liên kết trong thư viện và [ghi nhận bản dựng cũ](script-progress.json). Bản dựng một phần và các trường hợp cần kiểm tra có bộ lọc riêng. Với video lưu ngoài dự án, đánh dấu Đã có video ở nơi khác rồi lưu. Có thể bỏ dấu này trong Kịch bản của kênh gốc. Danh sách không đồng bộ với tài khoản YouTube.

## 2026-12-15 · Âm thanh và Dựng video

- Mở /edit.html#sounds để tìm theo kênh, nghe thử, đánh dấu sao, sửa tên và loại. Dùng dấu cộng để đặt âm thanh tại vạch phát. Thư viện quét kênh và tệp đã nhập. Tệp nhập riêng và nhãn ở studio-web/editor-data, không ghi đè nguồn.
- Mở /edit.html hoặc chọn Dựng video từ một bản phim. Dự án tự lưu theo kênh trong localStorage của trình duyệt và địa chỉ đang dùng. Kéo giữa đoạn để đổi thứ tự, kéo hai mép để cắt, S để tách, Space phát, Cmd Z hoàn tác. Âm thanh dùng thời gian tuyệt đối. Phần sau cuối phim bị cắt khi xuất.
- Xuất FFmpeg MP4 H.264/AAC 30 fps theo 16:9, 9:16 hoặc 1:1, giữ tỉ lệ và thêm viền khi cần. Bản xuất vào channels/<kênh>/videos/frame-*/. Giới hạn 500 đoạn, 64 lớp âm, 4 GB mỗi tệp nhập. Dự trù dung lượng trống cho các đoạn tạm MKV.
- AI sửa hoặc dựng lại từ đoạn gốc bằng đề xuất JSON giới hạn ở cắt, tốc độ, thu phóng, màu và âm lượng. Bấm gửi mới gọi CLI. Codex nhận thêm ảnh ghép 6 khung hình, lưu trong jobs cùng yêu cầu. Agy và Claude nhận chữ và thông số. Duyệt trước khi áp dụng.
- Tạo cảnh mới chỉ bật nếu máy chủ được khởi động với FRAME_VIDEO_GENERATOR trỏ tới đường dẫn tuyệt đối của chương trình tạo video tin cậy. Chương trình chạy trong thư mục tạm, nhận ba đối số ref.mp4 prompt.txt result.mp4, phải ghi MP4 vào đối số thứ ba trong 30 phút. Không có dịch vụ tạo video mặc định.
- Mã nguồn edit.html, edit.css, edit.js, editor.mjs, tích hợp qua app.js, server.mjs và work.mjs. Kiểm tra bằng python3 studio-web/test-editor.py và python3 studio-web/test-storage.py từ gốc dự án.

## Frame Studio · Bàn dựng tích hợp

- Chọn **Dựng video & âm thanh** trong thanh bên hoặc vào /#edit. Kho video và kho âm thanh dùng chung timeline, dự án và kênh. Nút ☰ thu gọn hoặc mở menu.
- /#sounds mở thẻ âm thanh. Các đường dẫn /edit.html cũ chuyển về giao diện chung. Chuyển mục tạm dừng phát và giữ phiên dựng, gồm cả lịch sử hoàn tác. Bản xuất cập nhật thư viện Video.

## 16/12/2026 · Toon World Final

[Bối cảnh Toon](http://127.0.0.1:4178/#toon) · [Studio 360°](http://127.0.0.1:4178/toon/Studio.html#city-block) · [Danh mục](../channels/Channel%20Cartoon/If%20Kungfu/assets/toon-world-kit/INDEX.md). Frame Studio dùng chung 57 mẫu cho mọi kênh, mỗi mẫu có một thẻ, ảnh, xem trực tiếp, tải GLB và liên kết với video. Nguồn duy nhất là world.json, cards, models và Studio.html trong assets/toon-world-kit của If Kungfu. Quét lại sau khi cập nhật.

## 17/12/2026 · Nhân vật Three.js

[260 thẻ Toon · 263 GLB](http://127.0.0.1:4178/#cast) · [Model 3D](http://127.0.0.1:4178/#models) · [Danh sách](models/catalog.csv) · [Dữ liệu](models/models.json) · [116 thẻ đã dọn](character-cleanup-2026-12-17.csv)

Nhân vật và Model 3D dùng chung mã của từng mẫu Toon. Gồm 201 mẫu If Kungfu và 62 mẫu PantheonIF. Tệp GLB trong models là liên kết tới nguồn ở Channel Cartoon. Gió Bụi V6 có bộ chọn bốn phiên bản V3–V6. Các thẻ đã dọn có thể khôi phục ở Thùng rác của Nhân vật. Các ảnh thử và tệp gốc không bị xóa khỏi dự án.

- 2026-12-17 · [Frame Studio · Toon If Kungfu](http://127.0.0.1:4178/#cast) · 201 model có viền đen trên ảnh thẻ và trong trình xem 3D. Viền ngoài theo bóng dáng nhân vật, nét trong theo độ sâu khi tay chân che nhau. Tắt viền khi xem lưới hoặc xương. Hiệu ứng do studio-web/viewer.js xử lý, không nhúng vào GLB. Mẫu JjM6StimdM4 ở 00:39, 02:30 và 06:45.

- 2026-12-17 · Tăng 20% độ dày viền ngoài cho 201 model Toon If Kungfu trong trình xem và ảnh thẻ. Giữ nguyên độ dày nét bên trong.

- 2026-12-17 · 263 model Toon có ba clip đứng, đi và chạy. 192 nhân vật quần chúng If Kungfu đã được chỉnh hình và khớp. Xem [kết quả kiểm tra vải](<../channels/Channel Cartoon/If Kungfu/assets/toon-motion-qa/INDEX.md>).

## 17/12/2026 · 13 Phim Trường 3D Quy Mô 8× (`Toon World Megasets v4`)

[13 Phim trường 3D](http://127.0.0.1:4178/#maps) · [Mở WorldStudio toàn màn hình](http://127.0.0.1:4178/toon/WorldStudio.html) · [Danh mục 13 map](<../channels/Channel Cartoon/If Kungfu/assets/toon-world-maps/INDEX.md>)

Đã tích hợp toàn bộ 13 phim trường 3D (8 ngoại cảnh rộng: New York, London, Rừng Núi Rậm, Vùng Biển, Núi Đá Hẻm Núi, Sa Mạc Ốc Đảo, Cây Cầu Treo Lớn, Con Sông Lớn; 5 nội thất: Phòng Ngủ, Nhà Bếp, Phòng Khách, Phòng Tắm, Nhà Nguyên Căn 4 Phòng) vào tab **Bối cảnh** của Frame Studio (dùng chung cho mọi kênh qua `maps.json`, `cards/*.jpg` và `/toon/WorldStudio.html?embed=1#<id>`). Đồng thời làm mới 6 ảnh thẻ cây/bụi tán lá rộng V4 trong `toon-world-kit/cards/`. Kiểm duyệt trực tiếp trên web đạt 0 lỗi console.

## Giao diện 17/12/2026
[Tổng quan](http://127.0.0.1:4178/#home) hiển thị ba video gần đây của kênh, kho tư liệu chung và kịch bản chờ dựng. Đổi kênh bằng ô trên đầu thanh bên. Chọn nhóm ngay cạnh ô tìm, mở Bộ lọc để xem kênh nguồn, thư mục, trạng thái hoặc thùng rác nhân vật. Bàn dựng hiển thị thuộc tính sau khi chọn đoạn, phần AI mở theo yêu cầu. Không thay đổi dữ liệu dự án.

- [Dựng từ kịch bản](http://127.0.0.1:4178/#auto) · [Mã Rust, trình dựng JS và hướng dẫn](../channels/Channel%20Cartoon/If%20Kungfu/assets/auto-cut/INDEX.md) · Bản nháp cục bộ, ghép video và âm thanh có sẵn.

## 19/12/2026 · Bản xem thử từ kho có sẵn

- [Xem MP4 16,2 giây](../channels/Channel%20Cartoon/If%20Kungfu/videos/frame-Frame%20Preview-a37a65a4/Frame%20Preview.mp4) · [Bảng cắt và cấu hình xuất](../videos/frame-preview-2026-12-19/README.md) · Bốn đoạn từ hai video võ thuật If Kungfu, nhạc `camera-3d/Mix.wav`, xuất 1920×1080 qua `/edit/export` với gain nhạc 0,75. Bản gain 0,34 đã đưa vào Thùng rác.

- [Son · Sân tập Đêm Trăng](../channels/Channel%20Cartoon/If%20Kungfu/videos/son-moonlit-courtyard/son-moonlit-courtyard.mp4) · [Bối cảnh Three.js mới](../channels/Channel%20Cartoon/If%20Kungfu/assets/drift-motion/scenes/moonlit-courtyard.html) · [Cấu hình và bảng động tác](../videos/son-moonlit-courtyard/README.md) · Năm động tác có sẵn của Son trong bối cảnh sân tròn, cổng võ đường, trăng và lồng đèn; render bằng Playwright + FFmpeg, 11,27 giây 720p.
