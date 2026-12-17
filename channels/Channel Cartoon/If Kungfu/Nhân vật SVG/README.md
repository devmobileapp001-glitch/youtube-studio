---
ngày: 2026-12-13
loại: Nhân vật SVG chuyển động
nguồn: Reed V15 và bảng mẫu ImageGen reference.png
tags: [If Kungfu, Reed, V16, SVG, IK]
tóm tắt: Reed và 12 nhân vật dùng chung bộ xương, bàn chân có khớp và năm ngón.
---

# If Kungfu · Studio V16

Mở [Studio.html](Studio.html) bằng trình duyệt. Bản này chạy ngoại tuyến và mở sẵn Yuna. Bấm tên để chuyển nhân vật ngay tại tư thế đang xem. Mỗi thư mục nhân vật cũng có rig.html mở sẵn đúng người.

Kéo ngang để xoay 360°, kéo dọc để thay đổi góc cao thấp trong khoảng ±28°. Bấm **Hiện xương** để theo dõi đầu, thân, các khớp tay chân và ngón. Dùng **Quay đầu** để đổi hướng mặt riêng. Thanh **Nắm tay** điều khiển cả hai bàn tay, kéo về hết trái để trở về tự động. Tua hoặc tạm dừng rồi bấm **Lưu SVG nền trong** để lấy tư thế hiện tại, không kèm xương.

**Xem 10 động tác mới** chạy lần lượt các động tác bổ sung. Chọn một nút để lặp riêng động tác đó. Góc máy tự chuyển về góc gợi ý cho từng động tác. Bạn vẫn có thể kéo để xoay. [Video mẫu](actions.mp4) · [Bảng tư thế](actions.png).

**Liên hoàn** chạy 21 giây qua bảy động tác gốc. Có thể chọn riêng từng động tác để lặp. Mỗi thư mục có tám góc cách nhau 45°, bảy tư thế tĩnh và skeleton.svg hiển thị xương lúc thủ thế. Các SVG rời là ảnh tĩnh. Chuyển động được tính bằng JavaScript trong HTML.

## Xem nhanh

- [Các mẫu mới](cast.png) và [bảng xương](skeletons.png)
- [Chi tiết bàn chân Reed](feet.png) ở sáu góc. Ngón cái phía trong, bốn ngón nhỏ dần, có móng, gót, vòm và mắt cá. Các ngón gập theo bước chân.
- [Video 12 nhân vật](motion.mp4) dài 27 giây, không âm thanh. Sáu giây đầu xoay một vòng khi đi bộ, tiếp theo là bảy động tác lệch nhịp.

## Mã nguồn

Bộ xương 3D dùng động học ngược cho tay và chân. Hình thể và trang phục được vẽ thành các lớp SVG 2,5D. Tóc và phụ kiện cách điệu theo góc nhìn. Khi các chi giao nhau, thứ tự lớp có thể thay đổi đột ngột. Không có mô phỏng va chạm hay điều khiển từng ngón riêng trong giao diện.

Trong design.json, giữ nguyên tên ở vị trí đầu. Hai số tiếp theo là tỉ lệ ngang và dọc. Các màu lần lượt dành cho tóc, bóng tóc, sáng tóc, áo, đường may, quần, sáng quần, bóng quần và điểm nhấn. Một số nhân vật có chi tiết riêng trong rig.mjs.

Chạy node build.mjs ngay trong thư mục này để tạo lại HTML và SVG. Chạy node check.mjs để kiểm tra bộ điều khiển và tư thế, node movie.mjs để xuất bảng mẫu và phim. Hai lệnh sau cần @resvg/resvg-js hoặc đường dẫn thư viện trong biến RESVG. Xuất phim cần FFmpeg. Chỉ xem bản tương tác thì không cần cài đặt gì.

## 2026-12-14 · 20 nhân vật bổ sung

Studio hiện mở bằng Yuna và có 33 nhân vật dùng chung rig V16. Bấm **Cận mặt** để theo dõi đầu khi di chuyển, **Nhân vật sau** để đổi người mà giữ nguyên góc nhìn. Bấm **Toàn thân** để trở lại. Lưu SVG luôn xuất toàn thân ở tư thế đang xem.

Xem [chân dung](portraits.png), [toàn thân](cast20.png) và [xương](bones20.png). Phim motion.mp4 và bảng cast.png vẫn là bộ cũ. Các bản thử nghiệm riêng của Mira và Reed Jade VII giữ nguyên.

Trong design.json của nhóm mới, phần tử cuối lưu màu mắt iris, tông da tone (0–5), kiểu tóc và phụ kiện style, mi mắt lashes, mã áo cũ cut (0–4), độ mở mắt eye (0–2) và nụ cười smile (-1 đến 2). Bản mặc định nằm trong ensemble.mjs. Sau khi sửa design.json, chạy node build.mjs rồi node gallery.mjs để xuất lại Studio và ba bảng ảnh. Kiểm tra bằng node check.mjs với thư viện @resvg/resvg-js. Mắt chớp theo chu kỳ, chân mày đổi khi thủ thế. Miệng giữ biểu cảm thiết kế, chưa đồng bộ lời thoại. Các lớp tóc và râu có thể đổi thứ tự khi quay ngang.

## 2026-12-14 · Dáng người và trang phục riêng

20 mẫu từ Yuna đến Kenzo dùng thông số body trong design.json. Các số đo theo đơn vị SVG. shoulder là khoảng cách từ trục giữa đến khớp vai. chest, waist, hip là nửa bề rộng. arm, thigh, knee, ankle quy định bề dày chi và ống quần. sleeve chọn kiểu tay áo, skirt điều khiển chiều dài tà ngoài. Số đo mặc định ở ensemble.mjs, đường cắt và họa tiết trong rig.mjs. Giữ nguyên cấu trúc xương, điều chỉnh vị trí vai và hông theo vóc dáng. Tà áo và váy thay đổi theo pha bước, chưa có mô phỏng va chạm vải.

| Nhân vật | Dáng người | Trang phục |
|---|---|---|
| [Asha](Asha/rig.html) | Cao, đẫy đà | Áo choàng chéo viền vàng, tà lệch và quần ôm |
| [Atlas](Atlas/rig.html) | Vai rộng, cơ bắp | Áo tập đô vật, quần viền đôi và băng cổ tay |
| [Bao](Bao/rig.html) | Thấp, bụng tròn | Trường sam lam, khuy tết và quần rộng |
| [Diego](Diego/rig.html) | Thể thao cân đối | Áo bóng chày tay lỡ và quần chạy sọc bên |
| [Ember](Ember/rig.html) | Săn chắc, gọn | Áo khoác lệch khóa, đai chéo và quần phối mảng |
| [Faye](Faye/rig.html) | Nhỏ nhắn | Áo cổ vuông, dây đan trước và váy xòe |
| [Greta](Greta/rig.html) | Thấp, đầy đặn | Áo len cài nút, cổ ren và váy chữ A |
| [Idris](Idris/rig.html) | Vai ngang, đậm người | Áo khoác hai hàng nút, cầu vai và thắt lưng |
| [Jett](Jett/rig.html) | Gầy, vai nhỏ | Áo khoác kéo khóa, quần túi hộp bo gấu |
| [Jun](Jun/rig.html) | Nhỏ, tròn người | Hoodie túi trước và quần thể thao bo gấu |
| [Kenzo](Kenzo/rig.html) | Lưng rộng, eo gọn | Võ phục tay rộng, đai vải và quần hakama |
| [Koa](Koa/rig.html) | To khỏe, thân dày | Áo choàng một vai và đai họa tiết hình học |
| [Leon](Leon/rig.html) | Cao, gọn | Sơ mi sáng, gile may đo và cà vạt |
| [Lyra](Lyra/rig.html) | Thanh thoát | Áo tay chuông, cổ cánh sen và váy cánh hoa |
| [Nia](Nia/rig.html) | Vận động viên cơ bắp | Áo thi đấu, quần đùi ngoài quần bó và băng tay |
| [Nova](Nova/rig.html) | Mảnh, chân thon | Bộ liền thân cổ đứng và nẹp phát sáng |
| [Ravi](Ravi/rig.html) | Tầm trung, chắc người | Áo kurta thêu, khăn vắt vai và quần phồng |
| [Suri](Suri/rig.html) | Nhỏ người, hông rộng | Áo tay phồng, quần harem và đai đồng xu |
| [Yuna](Yuna/rig.html) | Thanh mảnh | Áo giao lĩnh, đai obi và tà xếp nếp |
| [Zara](Zara/rig.html) | Dáng dài, vai xuôi | Áo dài cổ cao, vạt xẻ và quần suông |

## 2026-12-14 · Chiều cao và bàn tay

[So sánh chiều cao](heights20.png) · [Thông số](heights20.csv) · [Cận bàn tay](hands20.png)

Trong body, heightCm là chiều cao thiết kế khi đứng thẳng, không tính tóc. heads là số lần chiều cao đầu từ đỉnh sọ tới cằm trong chiều cao toàn thân. spine là khoảng cách dọc từ vai tới hông theo đơn vị rig. slimHands điều khiển độ thon lòng bàn tay, đốt ngón, móng và độ cong tự nhiên. Các thông số này chỉ áp dụng từ Yuna đến Kenzo.

Bảng so sánh đặt cả nhóm trên cùng tỷ lệ. Để giữ chênh lệch chiều cao khi ghép cảnh, dùng cùng kích thước khung SVG và căn theo mặt đất. Tránh cắt sát từng người rồi kéo họ về cùng chiều cao. Tạo lại bằng node heights.mjs và node hands.mjs sau khi chạy node build.mjs và node gallery.mjs. Các bảng dùng cùng thư viện Resvg với check.mjs.

## 2026-12-14 · Chỉnh tỷ lệ đầu và dáng đứng

Trước khi bổ sung giày, tỷ lệ toàn thân là 5,28–5,73 đầu. Trong body, stance là nửa khoảng cách giữa hai mắt cá khi đứng, nhóm nữ dùng 28–34 và nhóm nam dùng 35–47 đơn vị rig. strideWidth là nửa khoảng cách ngang giữa hai mắt cá khi đặt chân xuống trong bước đi. Khi thủ thế vẫn dùng 110.

[Bảng tư thế](stance20.png) gồm thả lỏng, chống hông và hai góc đi bộ. [Video xem thử](walk20.mp4) dài 24 giây, bốn nhóm năm người, không âm thanh. Chạy node stance.mjs và node walk20.mjs để xuất lại với Resvg và FFmpeg.

## 2026-12-14 · Giày cho 20 nhân vật

[Xem từng đôi giày](shoes20.png) · [Dáng đứng và đi](stance20.png) · [Video](walk20.mp4)

Mỗi design.json từ Yuna đến Kenzo có mục shoe. Trường style chọn kiểu giày, upper là màu thân, panel là màu mảng trang trí, sole là màu đế. Studio vẽ hai nhóm LeftFootShoe và RightFootShoe theo hệ tọa độ của chân, giữ xương ngón chân bên trong. 13 mẫu gốc vẫn đi chân trần. Chạy node shoes.mjs để xuất bảng giày sau khi chỉnh thiết kế.

## 2026-12-14 · Tăng thêm 7% kích thước đầu sau khi bổ sung giày

[So sánh trước và sau](head-plus7.png) · [Toàn bộ 20 nhân vật](heights20.png). Giữ nguyên chiều cao thiết kế. Tỷ lệ mới là 4,93–5,36 đầu. Tăng đều cả hai chiều của nhóm Head, gồm tóc và phụ kiện. Thông số heads trong design.json đã tính mức tăng này.

## 2026-12-14 · 10 động tác bổ sung

Cả 33 nhân vật trong Studio có 17 lựa chọn động tác. Mỗi thư mục của 20 mẫu từ Yuna đến Kenzo có thêm thư mục actions chứa 10 ảnh SVG nền trong. Các tệp SVG cũ giữ nguyên. Tư thế bay và hít đất được căn khung riêng để thấy toàn thân. Một số góc nhìn dọc trục thân có thể khiến các chi che nhau.

| Động tác | Ví dụ | Tệp SVG |
|---|---|---|
| Chạy | Nova | [run.svg](Nova/actions/run.svg) |
| Bật nhảy | Yuna | [jump.svg](Yuna/actions/jump.svg) |
| Bay | Lyra | [fly.svg](Lyra/actions/fly.svg) |
| Đấm | Atlas | [punch.svg](Atlas/actions/punch.svg) |
| Đá cao | Nia | [kick.svg](Nia/actions/kick.svg) |
| Hít đất | Diego | [pushup.svg](Diego/actions/pushup.svg) |
| Squat | Faye | [squat.svg](Faye/actions/squat.svg) |
| Bật dang tay chân | Ember | [jack.svg](Ember/actions/jack.svg) |
| Vươn vai | Asha | [stretch.svg](Asha/actions/stretch.svg) |
| Vẫy tay | Suri | [wave.svg](Suri/actions/wave.svg) |

Chạy node build.mjs để cập nhật Studio và SVG. Chạy node actions.mjs --video để xuất bảng ảnh và phim minh họa không âm thanh. Dùng cùng thư viện Resvg và FFmpeg như walk20.mjs.

## 2026-12-14 · Chuyển động của váy và tà áo

[Xem video](skirt-motion.mp4) · [Bảng tư thế](skirt-review.png)

Các mẫu có body.skirt lớn hơn 0 đều dùng chung cách tính tà vải. Rig lấy vị trí hông và gối của cả hai chân để nâng gấu, mở sườn và điều chỉnh nếp gấp. Lớp đùi nằm sau vải. Ở cú đá hướng về máy quay, giày và một phần cẳng chân có thể xuất hiện trước gấu. Mô hình SVG này chưa mô phỏng va chạm vải trong không gian 3D.

Mở Studio, chọn Yuna, Faye, Lyra, Zara, Greta hoặc Asha rồi thử Đá cao, Nâng gối và Squat. Kéo góc xoay để kiểm tra hai bên. Chạy node skirt-review.mjs và node skirt-motion.mjs để xuất lại bảng ảnh và video.

## 2026-12-14 · Đá cao

[Video tốc độ thường và chậm](kick.mp4) · [Ảnh ba góc nhìn](kick.png)

Trong Studio chọn Đá cao. Một chu kỳ dài 1,55 giây. Chân trụ được cố định trong không gian của nhân vật. Khi chân còn lại rời sàn, rig chuyển dần từ vị trí đặt bàn chân sang góc đùi và cẳng chân riêng, giữ nguyên chiều dài xương. Độ nghiêng thân, hướng mặt và hai tay thay đổi theo nhịp nâng gối và thu chân.

Chạy `node kick.mjs` để xuất bản xem thử 60 fps với Nia, Yuna và Atlas. Chạy `node check.mjs 0 1 11` để kiểm tra riêng động tác này trên 33 nhân vật.

## 2026-12-15 · Cơ thể học động tác Chạy, hông và tóc bob góc ngang

- **Chạy (`mode = 7`, chu kỳ 0,74s):** Nghiêng thân trên ~15,5° về trước (`back`), giữ đầu và ánh mắt nhìn thẳng ổn định. Đồng bộ nhịp nhún trọng tâm (`rise`) đúng vật lý (thấp nhất khi hạ trụ hấp thụ lực, cao nhất ở pha bay trên không), chu kỳ chân 7 pha mượt (`runFoot`: tiếp đất, hạ trụ, đạp đẩy, bay, thu gót, nâng gối, vươn bước) và vặn vai đối kháng đúng chiều.
- **Tay & bàn tay khi chạy:** Khuỷu gập tự nhiên ~80°–95° (tay trước ngang ngực dưới, tay sau kéo khuỷu ra sau eo với bàn tay ngang hông), bàn tay xoay trung tính (ngón cái hướng lên, lòng bàn tay hướng vào trong).
- **Vùng hông–đùi (`dressed`):** Bo gọn chiều sâu hông ở góc nghiêng và đồng bộ gradient `cloth` để không tạo mảng che giữa eo và đùi trên nhóm nhân vật mặc quần.
- **Tóc `bob` ở góc 3/4 và ngang:** Bổ sung khối tóc `bob` cong tròn ôm gáy và ngang cằm, chuyển mượt theo góc xoay.
- Đối chiếu trước/sau trên Nova: [run-preview.html](Nova/run-preview.html) · [run-compare.png](Nova/run-compare.png). Đã chạy `node build.mjs` cập nhật đồng bộ toàn bộ 33 nhân vật và `Studio.html`.

## 2026-12-15 · Studio V17 · Cel-Shading & Trình xem xoay 3D Orbit (-30°..+35°)

- **Đồ họa V17 (giữ nguyên cách vẽ bàn tay gốc · cân tỷ lệ & HD shading, tóc `bob` 3D sạch mọi góc 0°–360°):** Nâng cấp hệ màu & đổ bóng Cel-Shading sắc cạnh trên mặt, cổ, thân áo, tay áo và chân + thêm dải ánh sáng viền ấm (Warm Rim Light). Tinh chỉnh tỷ lệ bàn tay hài hòa hơn với cẳng tay/thân người (`hs = 0.92` nhóm tay thon, `0.97` nhóm nam), tỷ lệ độ dài 5 ngón tự nhiên (`0.77 / 0.94 / 1.00 / 0.92` + ngón cái gọn), đồng bộ gradient 2-tone mượt cả lòng bàn tay và 5 ngón tay, thêm vệt sáng rim dọc ngón, rãnh kẽ ngón mảnh và móng tay có điểm sáng trắng tự khớp 6 tông da. Đối chiếu: [hand-refine-preview.html](hand-refine-preview.html) · [hand-refine-yuna.png](hand-refine-yuna.png).
- **Hình khối thân–vai–tay–đầu 3D chuẩn khi xoay 360° và nghiêng cao–thấp:** Chiếu đường biên thân người (`dressed` và `trunk`) theo mặt cắt elip 3D thật (có độ nghiêng `Z·sin(p)` và `skewY` cho họa tiết áo + thắt lưng), bổ sung cầu vai 3D (`ShoulderYoke`), neo khớp vai gọn vào hõm vai để 2 tay liền khối với thân, chỉnh thứ tự lớp tay gần luôn đè trước đầu ở góc ngang/đưa tay lên, và giới hạn góc cao–thấp trong dải tự nhiên **`-30°..+35°`**.
- **Trình xem 3D Orbit Viewer (`Studio.html` và 33 tệp `<Tên>/rig.html`):**
  - Xoay ngang `360°` có quán tính mượt kết hợp góc cao–thấp **`-30°..+35°`**.
  - Bổ sung **bàn xoay lưới sàn 3D phối cảnh** (bật/tắt bằng nút **Sàn 3D**, tự ẩn khi Lưu SVG nền trong), **la bàn trục 3D X–Y–Z**, **cuộn chuột để Zoom (55%–320%)**, **Shift+Kéo / Chuột phải để Pan**, **8 góc máy 3D nhanh** (Chính diện, 3/4 Trước, Ngang phải/trái, Sau lưng, Trên cao +32°, Góc thấp -26°, Đảo 3D) và nhấp đúp để đặt lại góc.
