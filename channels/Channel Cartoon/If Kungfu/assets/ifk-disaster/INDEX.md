---
ngày: 2026-12-17
loại: Thư viện âm thanh
nguồn: If Kungfu và OpenGameArt
tags: [sfx, vehicles, destruction]
tóm tắt: 39 WAV stereo 48 kHz 24 bit.
---
# Nổ, sập và phương tiện

[Nghe từng tiếng](Nghe.html) · [Demo 45 giây](Demo.wav) · [Danh mục](sounds.csv) · [Mốc demo](demo.csv) · [Đo đỉnh 4×](check.csv)

Bắt đầu ở âm lượng thấp. Demo lần lượt có bom rơi (0 giây), nhà sập (5,4), nổ núi (10), xe va chạm (16), máy bay rơi (23), trực thăng (30,3), xe cảnh sát (37). Các tiếng có đuôi vang, nên để chồng nhẹ qua điểm cắt.

Muốn tự căn hình, đặt 35 hoặc 37 vào khung lóe lửa, cho 23 hoặc 34 chạy trước rồi hạ nhanh khi nổ. Cảnh sập có thể ghép 05 trước va chạm, 02 lúc khối lớn rơi, 01 muộn hơn 0,2 giây và 07 sau 0,5 giây. Bản phối 36, 38 và 39 đã có động cơ. Còi 26 và 27 được hạ mức riêng.

## Nguồn

Các trang sau ghi CC0. Âm được cắt, đổi tốc độ, lọc, ghép lớp và tạo không gian stereo. Đây là mô phỏng điện ảnh. Còi, động cơ xe và phản lực được tổng hợp. Tiếng sập được dựng từ va chạm và nhiễu, không phải bản thu hiện trường thảm họa.

- [WuxiaScrub · Helicopter SFX](https://opengameart.org/content/helicopter-sfx)
- [Spring Spring · Mechanical Explosion](https://opengameart.org/content/mechanical-explosion)
- [NenadSimic · Muffled Distant Explosion](https://opengameart.org/content/muffled-distant-explosion)
- [Eldritch Grim · Impacts/Gun/sfx](https://opengameart.org/content/impactsgunsfx)
- [kurt · Gunshots](https://opengameart.org/content/gunshots)

Trong dự án, [mix.py](mix.py) dùng NumPy, SciPy và SoundFile với [mẫu trình nghe](player.txt) và src. Chạy lại sẽ ghi vào các tên file hiện tại. ZIP dành cho dựng chỉ chứa thành phẩm và tài liệu.

## Thành phẩm
- [01 · Sỏi đá rơi](01/01-gravel.wav) · Rải sau lúc nứt
- [02 · Đá tảng lăn](01/02-boulders.wav) · Chồng lên nền rung
- [03 · Kính vỡ tung](01/03-glass.wav) · Kính xe hoặc cửa sổ
- [04 · Kim loại bung ra](01/04-steel.wav) · Cửa xe, thân máy bay
- [05 · Dầm gãy liên tiếp](01/05-cracks.wav) · Căn trước lúc sập
- [06 · Địa chấn tăng dần](01/06-quake.wav) · Tâm rung ở giây 3,75
- [07 · Bụi cuộn qua máy](01/07-dust.wav) · Sau khi sập khoảng 0,5 giây
- [08 · Lửa cháy và tàn lửa](01/08-fire.wav) · Nền sau nổ
- [09 · Nổ gọn sát máy](02/09-pop.wav) · Căn đầu file vào ánh chớp
- [10 · Bom nổ ngoài trời](02/10-bomb.wav) · Căn đầu file vào ánh chớp
- [11 · Bom lớn rung mặt đất](02/11-heavy.wav) · Căn đầu file vào ánh chớp
- [12 · Tiếng nổ vọng xa](02/12-remote.wav) · Cho vào sau khi thấy chớp sáng
- [13 · Chuỗi ba vụ nổ](02/13-chain.wav) · Ba chớp ở 0 / 0,52 / 1,44 giây
- [14 · Tiếng rít trước vụ nổ](02/14-fall.wav) · Kết thúc ngay trước vụ nổ
- [15 · Bom rơi và phát nổ](02/15-drop.wav) · Nổ ở giây 1,81
- [16 · Tường gạch vỡ](03/16-wall.wav) · Điểm chính ở giây 0,28
- [17 · Mái nhà đổ](03/17-roof.wav) · Điểm chính ở giây 0,75
- [18 · Căn nhà đổ sập](03/18-house.wav) · Điểm chính ở giây 0,83
- [19 · Cao ốc sập từng tầng](03/19-highrise.wav) · Điểm chính ở giây 2,69
- [20 · Sạt lở sườn núi](03/20-slide.wav) · Điểm chính ở giây 3,19
- [21 · Nổ tung vách núi](03/21-mountain.wav) · Điểm chính ở giây 0
- [22 · Núi lửa phun trào](03/22-volcano.wav) · Điểm chính ở giây 1,75
- [23 · Xe tăng tốc](04/23-engine.wav) · Động cơ riêng
- [24 · Xe lao qua](04/24-pass.wav) · Qua giữa ở 2,75 giây
- [25 · Phanh gấp rê lốp](04/25-brakes.wav) · Căn trước va chạm
- [26 · Còi cảnh sát kéo dài](04/26-police.wav) · Còi riêng, giảm âm dưới thoại
- [27 · Còi cảnh sát ngắt nhanh](04/27-yelp.wav) · Còi riêng khi truy đuổi
- [28 · Xe cảnh sát chạy ngang](04/28-patrol.wav) · Qua giữa ở giây 4
- [29 · Đoàn xe truy đuổi](04/29-chase.wav) · Hai xe cảnh sát đuổi theo xe đầu
- [30 · Trực thăng tới gần rồi bay xa](04/30-heli.wav) · Gần nhất khoảng giây 15
- [31 · Trực thăng sượt qua](04/31-flyby.wav) · Qua giữa ở giây 5
- [32 · Trực thăng quần trên đầu](04/32-hover.wav) · Nền cánh quạt
- [33 · Máy bay phản lực bay thấp](04/33-jet.wav) · Qua giữa ở giây 4
- [34 · Máy bay lao xuống](04/34-dive.wav) · Động cơ trước va chạm
- [35 · Xe phát nổ](05/35-car-blast.wav) · Điểm chính ở giây 0
- [36 · Xe đâm rồi nổ](05/36-car-crash.wav) · Điểm chính ở giây 3,15
- [37 · Máy bay nổ trên không](05/37-plane-blast.wav) · Điểm chính ở giây 0
- [38 · Máy bay rơi và nổ](05/38-plane-crash.wav) · Điểm chính ở giây 3,76
- [39 · Trực thăng trúng đòn và nổ](05/39-heli-blast.wav) · Điểm chính ở giây 4,97

## Tệp nguồn tại máy
- [Black%20Powder.wav](src/Black%2520Powder.wav)
- [Gunshot 1.wav](src/Gunshot%201.wav)
- [Gunshot 10.wav](src/Gunshot%2010.wav)
- [Gunshot 11.wav](src/Gunshot%2011.wav)
- [Gunshot 12.wav](src/Gunshot%2012.wav)
- [Gunshot 13.wav](src/Gunshot%2013.wav)
- [Gunshot 14.wav](src/Gunshot%2014.wav)
- [Gunshot 15.wav](src/Gunshot%2015.wav)
- [Gunshot 16.wav](src/Gunshot%2016.wav)
- [Gunshot 18.wav](src/Gunshot%2018.wav)
- [Gunshot 19.wav](src/Gunshot%2019.wav)
- [Gunshot 2.wav](src/Gunshot%202.wav)
- [Gunshot 20.wav](src/Gunshot%2020.wav)
- [Gunshot 21.wav](src/Gunshot%2021.wav)
- [Gunshot 3.wav](src/Gunshot%203.wav)
- [Gunshot 4.wav](src/Gunshot%204.wav)
- [Gunshot 5.wav](src/Gunshot%205.wav)
- [Gunshot 6.wav](src/Gunshot%206.wav)
- [Gunshot 7.wav](src/Gunshot%207.wav)
- [Gunshot 8.wav](src/Gunshot%208.wav)
- [Gunshot 9.wav](src/Gunshot%209.wav)
- [Impact 1.wav](src/Impact%201.wav)
- [Impact 10.wav](src/Impact%2010.wav)
- [Impact 11.wav](src/Impact%2011.wav)
- [Impact 12.wav](src/Impact%2012.wav)
- [Impact 13.wav](src/Impact%2013.wav)
- [Impact 14.wav](src/Impact%2014.wav)
- [Impact 15.wav](src/Impact%2015.wav)
- [Impact 2.wav](src/Impact%202.wav)
- [Impact 3.wav](src/Impact%203.wav)
- [Impact 4.wav](src/Impact%204.wav)
- [Impact 5.wav](src/Impact%205.wav)
- [Impact 6.wav](src/Impact%206.wav)
- [Impact 7.wav](src/Impact%207.wav)
- [Impact 8.wav](src/Impact%208.wav)
- [Impact 9.wav](src/Impact%209.wav)
- [Impact Gun 1.wav](src/Impact%20Gun%201.wav)
- [Impact Gun 2.wav](src/Impact%20Gun%202.wav)
- [Impact Gun 3.wav](src/Impact%20Gun%203.wav)
- [Impact Gun 4.wav](src/Impact%20Gun%204.wav)
- [Impact Gun 5.wav](src/Impact%20Gun%205.wav)
- [Impact Rash 1.wav](src/Impact%20Rash%201.wav)
- [Impact Rash 2.wav](src/Impact%20Rash%202.wav)
- [Shotgun 1.wav](src/Shotgun%201.wav)
- [Shotgun 2.wav](src/Shotgun%202.wav)
- [Shotgun 3.wav](src/Shotgun%203.wav)
- [Shotgun 4.wav](src/Shotgun%204.wav)
- [heli.ogg](src/heli.ogg)
- [mechanical-explosion.wav](src/mechanical-explosion.wav)
- [muffled-distant-explosion.wav](src/muffled-distant-explosion.wav)
