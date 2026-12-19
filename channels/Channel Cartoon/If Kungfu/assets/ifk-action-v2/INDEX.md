---
ngày: 2026-12-17
loại: Thư viện hành động V2
nguồn: OpenGameArt và If Kungfu
tags: [audio, action]
tóm tắt: 32 hiệu ứng phối stereo 48 kHz 24 bit.
---
# Hành động V2

[Mở nghe](Nghe.html) · [Demo](Demo-V2.wav) · [Mốc demo](demo.csv) · [Danh mục](sounds.csv) · [Đo đỉnh 4×](check.csv)

Nghe thử từ đầu cho đòn đơn, từ 3,72 giây cho giao đấu, từ 8,4 giây cho súng, từ 18,04 giây cho vụ nổ. Dùng 01–11 tại khung va chạm. Cho 12 chạy trước đấm khoảng 100 ms hoặc 13 trước đá khoảng 220 ms. 31 và 32 đã ghép sẵn. Đặt tiếng súng trùng chớp lửa, vỏ đạn trễ khoảng 0,4 giây. Các tên vũ khí mô tả vai trò trong phim, là âm phối cách điệu.

## Nguồn ghi CC0 trên trang tải

- [Punch – qubodup](https://opengameart.org/content/punch) · các FLAC qubodupPunch.
- [Impacts/Gun/sfx – Eldritch Grim](https://opengameart.org/content/impactsgunsfx) · các WAV Impact, Gunshot, Flash, Pistol, Shotgun.
- [Gunshots – kurt](https://opengameart.org/content/gunshots) · 22 Pistol, 22 Magnum, Black Powder và Unkown.

Cắt, đổi tốc độ, lọc, ghép lớp, bổ sung tiếng gió, cộng hưởng và đuôi vang stereo. Bản ZIP dùng để dựng chỉ chứa thành phẩm, trang nghe và tài liệu. Trong thư mục dự án, chạy [mix.py](mix.py) bằng Python có NumPy, SciPy, SoundFile để tái tạo với [mẫu trình nghe](player.txt) và nguồn trong src. Lệnh ghi lại sản phẩm cùng tên.

## Thành phẩm
- [Đấm thẳng nhanh](01/01-jab.wav) · Căn đầu file vào lúc chạm
- [Đấm chéo](01/02-cross.wav) · Căn đầu file vào lúc chạm
- [Đấm vào sườn](01/03-rib.wav) · Căn đầu file vào lúc chạm
- [Móc hàm](01/04-hook.wav) · Căn đầu file vào lúc chạm
- [Tát giòn](01/05-slap.wav) · Căn đầu file vào lúc chạm
- [Gạt tay đỡ đòn](01/06-block.wav) · Căn đầu file vào lúc chạm
- [Lên gối](01/07-knee.wav) · Căn đầu file vào lúc chạm
- [Đá ngang](01/08-kick.wav) · Căn đầu file vào lúc chạm
- [Đá xoay](01/09-roundhouse.wav) · Căn đầu file vào lúc chạm
- [Đòn kết liễu](01/10-ko.wav) · Căn đầu file vào lúc chạm
- [Quật ngã xuống sàn](01/11-slam.wav) · Căn theo vai chạm đất
- [Cú đấm lướt qua](02/12-fist.wav) · Đặt giữa tiếng vào lúc lướt qua
- [Vung chân](02/13-leg.wav) · Đặt giữa tiếng vào lúc lướt qua
- [Né sát mặt](02/14-dodge.wav) · Đặt giữa tiếng vào lúc lướt qua
- [Tay áo phất](02/15-cloth.wav) · Đặt giữa tiếng vào lúc lướt qua
- [Súng ngắn cự ly gần](03/16-pistol.wav) · Đặt đầu file tại chớp lửa
- [Súng ngắn phát thứ hai](03/17-pistol-b.wav) · Đặt đầu file tại chớp lửa
- [Phát súng hạng nặng](03/18-magnum.wav) · Đặt đầu file tại chớp lửa
- [Súng trường ngoài sân](03/19-rifle.wav) · Đặt đầu file tại chớp lửa
- [Súng săn vang sâu](03/20-shotgun.wav) · Đặt đầu file tại chớp lửa
- [Súng trong hành lang](03/21-hall.wav) · Đặt đầu file tại chớp lửa
- [Tiếng súng xa](03/22-far.wav) · Đặt đầu file tại chớp lửa
- [Loạt ba phát](03/23-burst.wav) · 0 / 115 / 237 ms
- [Loạt ngắn ngắt nhịp](03/24-rapid.wav) · Hai loạt 4 và 3 phát
- [Vỏ đạn nảy trên nền](04/25-case.wav) · Đặt khi vỏ đạn chạm sàn
- [Đạn va thép](04/26-metal.wav) · Đặt ở điểm trúng
- [Đạn xé gió ngang tai](04/27-pass.wav) · Điểm gần nhất ở 110 ms
- [Đá văng khỏi tường](04/28-wall.wav) · Căn lúc va tường
- [Vụ nổ và mảnh vỡ](04/29-blast.wav) · Căn lúc lóe sáng
- [Lên đạn hai nhịp](04/30-slide.wav) · Cơ khí mô phỏng
- [Giao đấu và quật ngã](05/31-duel.wav) · Hai đấm, né, đỡ, đá xoay, ngã
- [Phản đòn nhanh](05/32-counter.wav) · Đỡ rồi phản công

## Tệp nguồn tại máy
- [22%20Magnum.wav](src/22%2520Magnum.wav)
- [22%20Pistol.wav](src/22%2520Pistol.wav)
- [Black%20Powder.wav](src/Black%2520Powder.wav)
- [Flash Gun 1.wav](src/Flash%20Gun%201.wav)
- [Flash Recive.wav](src/Flash%20Recive.wav)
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
- [Pistol 1.wav](src/Pistol%201.wav)
- [Pistol 2.wav](src/Pistol%202.wav)
- [Pistol 3.wav](src/Pistol%203.wav)
- [Pistol 4.wav](src/Pistol%204.wav)
- [Shotgun 1.wav](src/Shotgun%201.wav)
- [Shotgun 2.wav](src/Shotgun%202.wav)
- [Shotgun 3.wav](src/Shotgun%203.wav)
- [Shotgun 4.wav](src/Shotgun%204.wav)
- [Unkown.wav](src/Unkown.wav)
- [qubodupPunch01.flac](src/qubodupPunch01.flac)
- [qubodupPunch02.flac](src/qubodupPunch02.flac)
- [qubodupPunch03.flac](src/qubodupPunch03.flac)
- [qubodupPunch04.flac](src/qubodupPunch04.flac)
- [qubodupPunch05.flac](src/qubodupPunch05.flac)
