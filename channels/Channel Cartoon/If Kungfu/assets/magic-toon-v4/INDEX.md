---
ngày: 2026-12-16
loại: Biến thể tóc Magic và skill dùng chung
nguồn: Magic Toon V3, thiết kế mới cho If Kungfu
tags: [Three.js, Magic, tóc, drift]
tóm tắt: Chỏm Gió Bụi với 13 lọn, có chuyển động độc lập, giữ nguyên mẫu V3.
---

# Magic · Gió Bụi

[Xoay 360°](Drift/viewer.html) · [Phim mẫu 6 giây](drift.mp4) · [Sáu góc](views.jpg) · [Chân dung](portrait.jpg)

Dùng nút Cận tóc, Toàn thân và Soi chân để đổi cỡ hình. Kéo chuột để xoay, dùng phím cách để dừng. Mỗi lọn là một khối vuốt nhọn theo đường cong, có độ trễ riêng. Tóc nâu than với vệt đồng Ember. Độ nghiêng tính theo nhịp chuyển động, chưa mô phỏng gió vật lý.

- [Module độc lập](Drift/actor.mjs) dùng hair bằng drift, plain hoặc curl. Mẫu này mở sẵn drift. Skill giữ mặc định curl. Xem [giấy phép Three.js](Drift/THREE-LICENSE.txt).
- [GLB](Drift/model.glb) có idle, walk, run. Đã kiểm tra ba clip đều chứa nhóm hair và 13 lọn. GLB dùng vật liệu chuẩn. Bản Three.js giữ đầy đủ shader toon và viền.
- [Kiểm tra bước chân](check.jsonl) · [Render](render.cjs) · [Ghép phim](encode.sh). Chạy node render.cjs film rồi sh encode.sh trong thư mục này.
- [Skill](../../tao-nhan-vat-toon/SKILL.md) · [Gói chuyển máy](../tao-nhan-vat-toon-drift.zip). Kho chung của studio tại ~/youtube-studio/.claude/skills/tao-nhan-vat-toon, liên kết từ .agents/skills. Bản người dùng ở ~/.codex/skills/tao-nhan-vat-toon, liên kết từ ~/.agents/skills và ~/.claude/skills. Đã thử dựng model mới từ /tmp, kiểm tra đi/chạy và đọc lại GLB.
