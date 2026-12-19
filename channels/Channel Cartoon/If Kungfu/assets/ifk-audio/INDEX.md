---
ngày: 2026-12-17
loại: Thư viện âm thanh
nguồn: If Kungfu
tags: [audio, music, sfx]
tóm tắt: 130 WAV tổng hợp và một bản phối minh họa.
---
# If Kungfu • Âm thanh dựng phim

[Mở trình nghe](Nghe.html) · [Nghe phim mẫu 36 giây](Demo.wav) · [Mốc phối mẫu](demo.csv) · [Danh sách CSV](sounds.csv)

Giải nén cả thư mục, mở Nghe.html bằng trình duyệt. Kéo WAV từ các thư mục số vào phần mềm dựng. Giữ nguyên cấu trúc để liên kết hoạt động. Âm thanh được tạo bằng tổng hợp tín hiệu, gồm mô phỏng piano và hiệu ứng cách điệu. Không dùng bản thu hoặc sample bên ngoài.

## Chọn âm theo cảnh

- **Tâm sự** · 122 phòng yên tĩnh + 004 piano. Giảm nhạc thêm 4–8 dB khi có thoại. Chừa khoảng lặng trước câu trả lời.
- **Thiền trên núi** · 123 gió + 005 sân võ. Thêm 054 khi áo bay.
- **Rình rập** · 127 rừng đêm + 007 sau cánh cửa. Dừng nhạc trước khi lộ diện, giữ tiếng tim 099.
- **Đấm** · 047 trước điểm chạm 80–120 ms, 035 đúng lúc trúng bụng, 045 khi thân chạm sàn. Đổi 034 hoặc 036 cho đòn kế.
- **Đấu kiếm** · 064 lúc tuốt kiếm, 051 trước cú chém rồi 058 khi hai lưỡi chạm.
- **Tuyệt chiêu** · 116 tụ khí trong 3 giây, 043 khi phóng chưởng, 070 nổ lớn rồi 074 đá vụn sau 0,2 giây.
- **Hài** · 013 khi rón rén, cắt nhạc lúc bị bắt gặp, chờ khoảng 0,2 giây rồi bật 112 lò xo.
- **Kết phim** · 014 khi chiến thắng hoặc 033 cho đoạn kết tĩnh.

Các bản Loop dài 8 ô nhịp hoặc 24 giây môi trường. Lặp nguyên file, làm mờ cuối khi kết cảnh. Thử bắt đầu ở −12 dB cho nhạc, −18 dB cho nền và −6 dB cho hiệu ứng so với file gốc. Chỉnh theo thoại và kiểm tra tổng mức sau khi chồng lớp. Tiếng ù tai 103 nên mở nhỏ.

## Tệp hỗ trợ

[sounds.json](sounds.json) dùng cho phần mềm dựng. [check.csv](check.csv) ghi kiểm tra tín hiệu. Chạy Python với NumPy, SciPy và SoundFile theo thứ tự [build.py](build.py) tạo nhạc và [scores.json](scores.json), [effects.py](effects.py) tạo hiệu ứng, [pack.py](pack.py) tạo demo, kiểm tra và ghép [player.txt](player.txt) thành trang nghe. Chạy trong bản sao nếu cần tái tạo vì lệnh ghi lại các file cùng tên.

- [001 · Sương trên mái ngói](01/001-suong-tren-mai-ngoi.wav) — 01 Piano · Nhẹ nhàng · sáng sớm, thiền
- [002 · Bức thư cũ](01/002-buc-thu-cu.wav) — 01 Piano · Buồn · hồi tưởng, chia tay
- [003 · Bước đầu tiên](01/003-buoc-dau-tien.wav) — 01 Piano · Hy vọng · đứng dậy sau thất bại
- [004 · Lời hẹn dưới mưa](01/004-loi-hen-duoi-mua.wav) — 01 Piano · Tình cảm · tâm sự, đoàn tụ
- [005 · Gió qua sân võ](02/005-gio-qua-san-vo.wav) — 02 Nhạc nền · Bình yên · mở toàn cảnh võ đường
- [006 · Dấu chân lạ](02/006-dau-chan-la.wav) — 02 Nhạc nền · Bí ẩn · lần theo manh mối
- [007 · Sau cánh cửa](02/007-sau-canh-cua.wav) — 02 Nhạc nền · Hồi hộp · rình rập, chờ đối thủ
- [008 · Còn mười giây](02/008-con-muoi-giay.wav) — 02 Nhạc nền · Căng thẳng · đếm ngược, nguy hiểm
- [009 · Vượt tường](02/009-vuot-tuong.wav) — 02 Nhạc nền · Rượt đuổi · chạy trốn trên mái nhà
- [010 · Trăm lần ra đòn](02/010-tram-lan-ra-don.wav) — 02 Nhạc nền · Luyện tập · montage tiến bộ
- [011 · Đấu trường](02/011-dau-truong.wav) — 02 Nhạc nền · Hành động · giao đấu tay đôi
- [012 · Phá thế trận](02/012-pha-the-tran.wav) — 02 Nhạc nền · Cao trào · phản công, tung chiêu
- [013 · Lén lấy bánh](02/013-len-lay-banh.wav) — 02 Nhạc nền · Hài hước · rón rén, chơi khăm
- [014 · Cờ trên đỉnh núi](02/014-co-tren-dinh-nui.wav) — 02 Nhạc nền · Chiến thắng · kết phim, vinh danh
- [015 · Nốt C4](03/015-not-c4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [016 · Nốt Db4](03/016-not-db4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [017 · Nốt D4](03/017-not-d4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [018 · Nốt Eb4](03/018-not-eb4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [019 · Nốt E4](03/019-not-e4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [020 · Nốt F4](03/020-not-f4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [021 · Nốt Gb4](03/021-not-gb4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [022 · Nốt G4](03/022-not-g4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [023 · Nốt Ab4](03/023-not-ab4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [024 · Nốt A4](03/024-not-a4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [025 · Nốt Bb4](03/025-not-bb4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [026 · Nốt B4](03/026-not-b4.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [027 · Nốt C5](03/027-not-c5.wav) — 03 Piano rời · Chấm câu thoại hoặc ghép giai điệu
- [028 · Vỡ lẽ](03/028-vo-le.wav) — 03 Piano rời · Nhấn khoảnh khắc vỡ lẽ
- [029 · Tin buồn](03/029-tin-buon.wav) — 03 Piano rời · Nhấn khoảnh khắc tin buồn
- [030 · Ký ức](03/030-ky-uc.wav) — 03 Piano rời · Nhấn khoảnh khắc ký ức
- [031 · Bất an](03/031-bat-an.wav) — 03 Piano rời · Nhấn khoảnh khắc bất an
- [032 · Phép màu](03/032-phep-mau.wav) — 03 Piano rời · Nhấn khoảnh khắc phép màu
- [033 · Khép lại](03/033-khep-lai.wav) — 03 Piano rời · Nhấn khoảnh khắc khép lại
- [034 · Đấm nhanh](04/034-dam-nhanh.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [035 · Đấm bụng](04/035-dam-bung.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [036 · Đấm móc](04/036-dam-moc.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [037 · Đấm thép](04/037-dam-thep.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [038 · Tát](04/038-tat.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [039 · Đá ngang](04/039-da-ngang.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [040 · Đá xoay](04/040-da-xoay.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [041 · Lên gối](04/041-len-goi.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [042 · Chặn đòn](04/042-chan-don.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [043 · Chưởng lực](04/043-chuong-luc.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [044 · Tiếp đất](04/044-tiep-dat.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [045 · Ngã sàn](04/045-nga-san.wav) — 04 Võ thuật · Đặt đầu tiếng tại khung va chạm
- [046 · Liên hoàn ba đấm](04/046-lien-hoan-ba-dam.wav) — 04 Võ thuật · Ba điểm chạm ở 0 / 0,17 / 0,46 giây
- [047 · Vung tay](05/047-vung-tay.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [048 · Né đòn](05/048-ne-don.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [049 · Vung chân](05/049-vung-chan.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [050 · Quét gậy](05/050-quet-gay.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [051 · Chém kiếm](05/051-chem-kiem.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [052 · Phi tiêu](05/052-phi-tieu.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [053 · Lướt sát đất](05/053-luot-sat-dat.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [054 · Áo choàng](05/054-ao-choang.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [055 · Lia máy](05/055-lia-may.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [056 · Chuyển cảnh chậm](05/056-chuyen-canh-cham.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [057 · Vút qua trái phải](05/057-vut-qua-trai-phai.wav) — 05 Chuyển động · Căn giữa tiếng vào lúc chuyển động nhanh nhất
- [058 · Kiếm giao nhau](06/058-kiem-giao-nhau.wav) — 06 Vũ khí · Khớp lúc lưỡi kiếm hoặc gậy chạm nhau
- [059 · Đỡ bằng khiên](06/059-do-bang-khien.wav) — 06 Vũ khí · Khớp lúc lưỡi kiếm hoặc gậy chạm nhau
- [060 · Đao nặng](06/060-dao-nang.wav) — 06 Vũ khí · Khớp lúc lưỡi kiếm hoặc gậy chạm nhau
- [061 · Chuông võ đài](06/061-chuong-vo-dai.wav) — 06 Vũ khí · Khớp lúc lưỡi kiếm hoặc gậy chạm nhau
- [062 · Cồng khai trận](06/062-cong-khai-tran.wav) — 06 Vũ khí · Khớp lúc lưỡi kiếm hoặc gậy chạm nhau
- [063 · Dao rơi](06/063-dao-roi.wav) — 06 Vũ khí · Khớp lúc lưỡi kiếm hoặc gậy chạm nhau
- [064 · Rút kiếm](06/064-rut-kiem.wav) — 06 Vũ khí · Bắt đầu lúc rút kiếm
- [065 · Gậy gỗ](06/065-gay-go.wav) — 06 Vũ khí · Khớp lúc lưỡi kiếm hoặc gậy chạm nhau
- [066 · Xích sắt](06/066-xich-sat.wav) — 06 Vũ khí · Vung xích
- [067 · Pháo nhỏ](07/067-phao-nho.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [068 · Súng ngắn](07/068-sung-ngan.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [069 · Nổ gần](07/069-no-gan.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [070 · Nổ lớn](07/070-no-lon.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [071 · Nổ xa](07/071-no-xa.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [072 · Sấm rền](07/072-sam-ren.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [073 · Động đất](07/073-dong-dat.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [074 · Đá vụn](07/074-da-vun.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [075 · Kính vỡ](07/075-kinh-vo.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [076 · Gỗ gãy](07/076-go-gay.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [077 · Tường sập](07/077-tuong-sap.wav) — 07 Nổ và đổ vỡ · Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ
- [078 · Bước sàn gỗ](08/078-buoc-san-go.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [079 · Chạy sàn gỗ](08/079-chay-san-go.wav) — 08 Sinh hoạt · Sáu bước chạy cách nhau 235 ms
- [080 · Bước đường đá](08/080-buoc-duong-da.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [081 · Chạy đường đá](08/081-chay-duong-da.wav) — 08 Sinh hoạt · Sáu bước chạy cách nhau 235 ms
- [082 · Bước đất mềm](08/082-buoc-dat-mem.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [083 · Chạy đất mềm](08/083-chay-dat-mem.wav) — 08 Sinh hoạt · Sáu bước chạy cách nhau 235 ms
- [084 · Bước cỏ khô](08/084-buoc-co-kho.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [085 · Chạy cỏ khô](08/085-chay-co-kho.wav) — 08 Sinh hoạt · Sáu bước chạy cách nhau 235 ms
- [086 · Cửa đóng](08/086-cua-dong.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [087 · Khóa bật](08/087-khoa-bat.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [088 · Gõ bàn](08/088-go-ban.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [089 · Bấm nút](08/089-bam-nut.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [090 · Rơi túi](08/090-roi-tui.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [091 · Gõ cửa](08/091-go-cua.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [092 · Lật giấy](08/092-lat-giay.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [093 · Vải sột soạt](08/093-vai-sot-soat.wav) — 08 Sinh hoạt · Căn gót chân với nền hoặc tay với đạo cụ
- [094 · Dâng cao 1s](09/094-dang-cao-1s.wav) — 09 Kịch tính · Đặt cuối file ngay trước cao trào
- [095 · Dâng cao 2s](09/095-dang-cao-2s.wav) — 09 Kịch tính · Đặt cuối file ngay trước cao trào
- [096 · Dâng cao 4s](09/096-dang-cao-4s.wav) — 09 Kịch tính · Đặt cuối file ngay trước cao trào
- [097 · Dâng cao 8s](09/097-dang-cao-8s.wav) — 09 Kịch tính · Đặt cuối file ngay trước cao trào
- [098 · Hút ngược](09/098-hut-nguoc.wav) — 09 Kịch tính · Dùng trước cú cắt hoặc khi phát hiện nguy hiểm
- [099 · Tim đập](09/099-tim-dap.wav) — 09 Kịch tính · Dùng trước cú cắt hoặc khi phát hiện nguy hiểm
- [100 · Đồng hồ](09/100-dong-ho.wav) — 09 Kịch tính · Dùng trước cú cắt hoặc khi phát hiện nguy hiểm
- [101 · Trầm rơi](09/101-tram-roi.wav) — 09 Kịch tính · Đặt tại khoảnh khắc sốc
- [102 · Điềm dữ](09/102-diem-du.wav) — 09 Kịch tính · Dùng trước cú cắt hoặc khi phát hiện nguy hiểm
- [103 · Ù tai](09/103-u-tai.wav) — 09 Kịch tính · Sau tiếng nổ, hạ nhỏ khi phối
- [104 · Nảy điểm](10/104-nay-diem.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [105 · Thành công](10/105-thanh-cong.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [106 · Thất bại](10/106-that-bai.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [107 · Cảnh báo](10/107-canh-bao.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [108 · Thắc mắc](10/108-thac-mac.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [109 · Lấp lánh](10/109-lap-lanh.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [110 · Mở khóa](10/110-mo-khoa.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [111 · Đếm ngược](10/111-dem-nguoc.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [112 · Lò xo](10/112-lo-xo.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [113 · Trượt ngã](10/113-truot-nga.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [114 · Bong bóng](10/114-bong-bong.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [115 · Khựng lại](10/115-khung-lai.wav) — 10 Hài và tín hiệu · Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số
- [116 · Tụ khí](11/116-tu-khi.wav) — 11 Nội lực · Đồng bộ với ánh sáng hoặc luồng khí
- [117 · Bùng sức mạnh](11/117-bung-suc-manh.wav) — 11 Nội lực · Đồng bộ với ánh sáng hoặc luồng khí
- [118 · Khiên năng lượng](11/118-khien-nang-luong.wav) — 11 Nội lực · Đồng bộ với ánh sáng hoặc luồng khí
- [119 · Dịch chuyển](11/119-dich-chuyen.wav) — 11 Nội lực · Đồng bộ với ánh sáng hoặc luồng khí
- [120 · Đạn khí](11/120-dan-khi.wav) — 11 Nội lực · Đồng bộ với ánh sáng hoặc luồng khí
- [121 · Hồi phục](11/121-hoi-phuc.wav) — 11 Nội lực · Đồng bộ với ánh sáng hoặc luồng khí
- [122 · Phòng yên tĩnh](12/122-phong-yen-tinh.wav) — 12 Môi trường · Lót dưới thoại · lặp cả file
- [123 · Gió trên núi](12/123-gio-tren-nui.wav) — 12 Môi trường · Lót dưới thoại · lặp cả file
- [124 · Mưa đều](12/124-mua-deu.wav) — 12 Môi trường · Lót dưới thoại · lặp cả file
- [125 · Bờ biển](12/125-bo-bien.wav) — 12 Môi trường · Lót dưới thoại · lặp cả file
- [126 · Lửa trại](12/126-lua-trai.wav) — 12 Môi trường · Lót dưới thoại · lặp cả file
- [127 · Rừng đêm](12/127-rung-dem.wav) — 12 Môi trường · Lót dưới thoại · lặp cả file
- [128 · Phố xa](12/128-pho-xa.wav) — 12 Môi trường · Lót dưới thoại · lặp cả file
- [129 · Suối chảy](12/129-suoi-chay.wav) — 12 Môi trường · Lót dưới thoại · lặp cả file
- [130 · Sân chim buổi sáng](12/130-san-chim-buoi-sang.wav) — 12 Môi trường · Lót dưới thoại · lặp cả file
