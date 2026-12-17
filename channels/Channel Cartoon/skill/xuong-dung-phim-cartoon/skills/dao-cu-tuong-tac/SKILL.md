---
name: dao-cu-tuong-tac
description: Gắn hoa hoặc cuộn giấy vào lòng bàn tay rig SVG khi diễn xuất. Dùng cho dự án If Kungfu.
---

# Đạo cụ tương tác

Thêm `"props":[{"kind":"flower","hand":"RightHand","start":0,"end":48,"angle":12,"scale":1}]` vào actor. Nhận flower hoặc scroll, LeftHand hoặc RightHand theo phía nhân vật. Chỉ một vật mỗi tay ở mỗi khung.

Chỉnh acting.grip và kiểm tra ngón che cán ở góc chính diện, nghiêng và lúc đổi tay. Khi trao vật, kết thúc ở tay cũ đúng khung bắt đầu bên mới. Tự đặt hai lòng bàn tay trùng nhau. Rig không tự tính đường bay của vật rời tay.

Xem [quy trình nhiều cảnh](../../references/series.md) và [mã thực thi](scripts/props.js). Các khoảng start và end dùng khung từ 0 trong cảnh, loại trừ end.
