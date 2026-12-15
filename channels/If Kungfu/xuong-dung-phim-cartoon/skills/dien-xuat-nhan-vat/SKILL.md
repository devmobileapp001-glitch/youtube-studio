---
name: dien-xuat-nhan-vat
description: Đạo diễn diễn xuất nhân vật hoạt hình. Chọn hướng nhìn, biểu cảm mặt, chớp mắt, động tác tay, khoảng lặng và phản ứng giữa các nhân vật. Dùng cho cảnh thoại, cảnh không lời và rig SVG If Kungfu.
---

# Diễn xuất theo nhịp

Đọc hành động, lời thoại và khung trước sau. Với mỗi người ghi điều họ muốn, điều họ vừa nhận ra và dấu hiệu nhỏ nhất giúp khán giả hiểu điều đó. Đặt mốc mắt nhìn thấy, mặt đổi, thân phản ứng và lúc bình tâm. Tránh cho cả hai đổi biểu cảm cùng khung nếu họ đang phản ứng với nhau.

- Đối thoại hai người, xác định đích nhìn trong không gian trước khi chọn góc mặt. Khi cắt ngược, mắt phải hướng về phía người đối diện. Nhìn đi chỗ khác cần có nguyên nhân. Để người nghe có hành động riêng khi câu nói tác động tới họ.
- Cận mặt, thử cho mắt hoặc đầu dẫn trước thay đổi thân vài khung. Chớp mắt gần lúc chuyển ý. Giữ rõ mắt ở khung cần đọc cảm xúc. Ở toàn cảnh ưu tiên dáng người và khoảng cách.
- Với tiếp xúc, đặt mốc tới gần, chạm, giữ và tách. Khi chuyển đồ vật, giữ một điểm neo chung ở khung chuyển chủ. Nếu đạo cụ cần giữ khít thì bổ sung điểm neo trong rig. Kiểm tra cả hai phía bằng góc nghiêng.

## Áp dụng cho phim If Kungfu

[scripts/acting.js](scripts/acting.js) đọc acting của từng diễn viên trong film.json. Mỗi kênh là các cặp [khung tuyệt đối, giá trị] tăng dần, giữ giá trị ở hai đầu. Ví dụ cho một đoạn 72 khung trở lên

~~~json
{"acting":{"look":[[0,0],[28,9],[56,0]],"blink":[[0,0],[32,0],[34,1],[37,0]],"smile":[[0,0],[32,0],[47,0.8]],"grip":[[0,0.2],[50,0.65]]}}
~~~

look xoay đầu từ −60 đến 60 độ, không điều khiển con ngươi độc lập. blink từ 0 mở đến 1 gần nhắm, có khóa thì thay nhịp chớp mặc định. smile từ −1 đến 1 cho nét miệng, giá trị 2 đổi sang cười mở miệng theo bước. smile áp dụng nhóm có spec từ Yuna trở đi. grip từ 0 đến 1 điều khiển độ nắm tay.

Chạy node film.cjs review ở thư mục phim. Soi trước và sau từng mốc, điều chỉnh khi cười quá sớm hoặc tay che mặt. Đây là điều khiển biểu cảm. Cần dựng riêng các dáng miệng theo âm vị khi đề bài yêu cầu khớp thoại.
