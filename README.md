# YouTube Studio: hệ thống AI Agent xây kênh

Chạy trong Claude Code:

```
cd ~/youtube-studio
claude
```

## Sơ đồ

```
                        Bạn (góc nhìn, twist, duyệt)
                                   │
                      ┌────────────▼────────────┐
                      │  Showrunner (CLAUDE.md)  │  điều phối, điểm dừng
                      └────────────┬────────────┘
   ┌──────────┬──────────┬────────┼─────────┬──────────┬──────────┬──────────┐
nghien-cuu chien-luoc bien-kich kiem-duyet dao-dien  dong-goi   xuat-ban  phan-tich
 đối thủ    ý tưởng    kịch bản  sự thật +  nhân vật  tiêu đề + lịch đăng  số liệu
 outlier    brief      2 nhân vật chính sách shot list thumbnail SEO       chẩn đoán
                                   │
          knowledge/ (kế hoạch, playbook, channel bible) + videos/log.md
```

## Bắt đầu

1. `/thiet-lap-kenh`: chốt tên kênh và 2 nhân vật
2. `/nghien-cuu-doi-thu`: kiểm chứng nhu cầu
3. "Lập 20 ý tưởng video đầu tiên"
4. `/video-moi <chủ đề>`: làm video đầu tiên
5. `/ke-hoach-tuan` mỗi tuần, `/chan-doan` sau khi đăng 48 giờ và 7 ngày

## Thư mục

| Thư mục | Nội dung |
|---|---|
| `.claude/agents/` | 8 agent chuyên môn |
| `.claude/skills/` | 5 lệnh nhanh |
| `knowledge/` | Kế hoạch gốc, playbook, channel bible |
| `videos/<slug>/` | brief, script, review, shotlist, packaging, upload của từng video |
| `INDEX.md` | Mục lục mọi file dữ liệu, tìm ở đây trước |
| `research/doi-thu/` | Hồ sơ từng kênh đối thủ (1 kênh = 1 file) |
| `research/tu-khoa/` | Báo cáo nghiên cứu theo từ khóa |
| `research/outliers.csv` | Bảng cộng dồn video outlier |
| `knowledge/quyet-dinh.md`, `knowledge/bai-hoc.md` | Nhật ký quyết định, bài học |
| `data/analytics/` | CSV export từ YouTube Studio và báo cáo |
| `scripts/lich_dang.py` | Tính giờ hẹn đăng theo giờ Việt Nam, tự xử lý giờ mùa hè/đông của Mỹ |
