---
name: nghien-cuu-doi-thu
description: Nghiên cứu đối thủ và tìm video outlier cho một từ khóa hoặc ngách (ví dụ will AI replace, I argued with AI, stickman AI). Dùng trước khi chọn ý tưởng hoặc để kiểm chứng nhu cầu.
---

# Nghiên cứu đối thủ

1. Lấy từ khóa từ `$ARGUMENTS`. Nếu trống, dùng bộ mặc định trong kế hoạch: *will AI replace*, *I argued with AI*, *AI vs human animated*, *stickman AI*, *skills AI can't replace*.
2. Với nhiều từ khóa, giao nhiều agent `nghien-cuu` **song song**, mỗi agent 1–2 từ khóa.
   Trước khi giao, đọc `INDEX.md`: kênh hoặc từ khóa nào đã có dữ liệu thì đưa đường dẫn cho agent để cập nhật, không nghiên cứu lại từ đầu.
3. Tổng hợp thành bảng: từ khóa | nhu cầu | cạnh tranh format hoạt hình | outlier nổi bật | cơ hội. Lưu bảng này vào `research/tu-khoa/<YYYY-MM-DD>-tong-hop.md` và thêm vào `INDEX.md`. Kiểm tra `research/outliers.csv` không có dòng trùng.
4. Đưa người dùng: 3 phát hiện quan trọng nhất, danh sách việc họ cần tự kiểm chứng trên YouTube (lọc "This year", đếm video hoạt hình > 100k view, tìm kênh < 50k sub có video > 100k view).
5. Hỏi có muốn giao `chien-luoc` biến kết quả thành danh sách ý tưởng không.
