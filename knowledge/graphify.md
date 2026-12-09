---
ngày: 2026-12-02
loại: công cụ
nguồn: https://github.com/Graphify-Labs/graphify
tags: [graphify, viết kịch bản, dựng video, token]
tóm tắt: Tra tiêu đề tài liệu và component từ chỉ mục Graphify cục bộ.
---

# Graphify cho YouTube Studio

Graphify 0.9.124 chạy trong `.venv-graphify/` với Python 3.12. Chỉ mục tại `graphify-out/` dùng cấu trúc Markdown và mã nguồn, xây dựng cục bộ. Phạm vi bỏ qua media, phụ đề, dữ liệu analytics, nghiên cứu, mã OpenMontage và các thư mục video bị Git bỏ qua. Đọc bản thảo hay shot list của tập đang làm từ thư mục video khi cần.

## Tra cứu khi sản xuất

Chạy ở thư mục gốc. Truy vấn mặc định dùng ngân sách 600 token theo ước lượng của Graphify, sâu một bước. Số đếm theo tokenizer của mô hình có thể khác. Dùng `rg` và đọc đoạn liên quan khi đã biết tên file, mục hoặc hàm đủ cụ thể. Dùng Graphify khi cần tìm nguồn chưa rõ hoặc quan hệ giữa nhiều file.

```sh
# Tìm hướng dẫn kiểm duyệt đoạn mở đầu
.venv-graphify/bin/graphify query 'Kiểm hook và 30 giây đầu'
.venv-graphify/bin/graphify section '.claude/skills/kich-ban-pantheon/references/quy-trinh-kiem-duyet.md::2. Kiểm hook và 30 giây đầu' --max-chars 1800

# Tìm component và các liên kết trong bộ dựng
.venv-graphify/bin/graphify query 'cameraDOF'
```

Codex có skill dự án `$graphify`. Dùng các lệnh cục bộ ở trên cho tra cứu hằng ngày và đối chiếu phần liên quan của hồ sơ kênh, skill hoặc mã nguồn trước khi áp dụng.

## Làm mới chỉ mục

Sau khi đổi các tài liệu hoặc component cần tra cứu, chạy từ thư mục gốc:

```sh
.venv-graphify/bin/graphify update .
```

Nếu chuyển sang bản sao mới của repo, tạo lại môi trường trước khi lập chỉ mục:

```sh
uv venv .venv-graphify --python 3.12
uv pip install --python .venv-graphify/bin/python graphifyy==0.9.124
.venv-graphify/bin/graphify update .
```

## Đo thử ngày 2026-12-02

Đếm token bằng `o200k_base` trên hai lượt tra cứu PantheonIF. Cách Graphify tính cả đầu ra `query` mặc định và đoạn nguồn tương ứng. Cách `rg` tính dòng khớp và cùng đoạn nguồn. Mốc so sánh đọc toàn bộ file chứa đoạn cần tra. Các số này chỉ đo văn bản đưa vào ngữ cảnh, chưa đo tổng token của phiên sản xuất. Xem [kết quả CSV](graphify-token-benchmark-2026-12-02.csv).
