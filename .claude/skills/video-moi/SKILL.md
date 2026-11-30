---
name: video-moi
description: Quy trình sản xuất trọn gói một video cho kênh Stickman + AI, từ brief đến gói đăng tải, có các điểm dừng để người dùng đóng góp và duyệt. Dùng khi người dùng muốn làm một video mới, ví dụ /video-moi will AI replace accountants.
---

# Sản xuất video mới

Đầu vào: chủ đề hoặc tiêu đề làm việc trong `$ARGUMENTS`. Nếu trống, hỏi người dùng hoặc đề xuất 3 ý tưởng điểm cao nhất từ `chien-luoc`.

Trước khi làm: kiểm tra `knowledge/channel-bible.md` và đọc `knowledge/bai-hoc.md`. Còn `TODO` ở tên nhân vật hoặc prompt nhân vật thì đề nghị chạy `/thiet-lap-kenh` trước (người dùng vẫn có thể chọn làm tiếp với nhân vật tạm).

Nếu `videos/<slug>/` đã tồn tại, đọc các file có sẵn và **tiếp tục từ bước còn dở**, không làm lại từ đầu.

## Các bước

1. **Brief:** giao `chien-luoc`. Có thể giao `nghien-cuu` trước nếu chủ đề chưa có trong `research/`.
   → **DỪNG.** Đưa người dùng phần "PHẦN CỦA BẠN" trong brief, gợi ý sẵn để họ chọn hoặc sửa. Ghi câu trả lời vào brief.
2. **Kịch bản:** giao `bien-kich`.
   - Chuỗi "I Argued With AI": **DỪNG.** Đưa danh sách prompt để người dùng hỏi AI thật và dán câu trả lời. Sau đó giao `bien-kich` ghép vào.
3. **Kiểm duyệt:** giao `kiem-duyet`. Nếu FIX/BLOCK, giao `bien-kich` sửa rồi kiểm duyệt lại (tối đa 3 vòng; quá 3 vòng thì báo người dùng).
   → **DỪNG.** Đưa người dùng kịch bản đã PASS, nhắc đọc to và sửa chỗ nhàm. Chuyển trạng thái `approved` chỉ khi họ đồng ý.
4. **Hình ảnh + đóng gói:** giao `dao-dien` và `dong-goi` **song song**. Sau đó giao `kiem-duyet` rà nhanh tiêu đề, thumbnail (clickbait, người thật, logo).
5. **Người dùng sản xuất** (tạo ảnh, giọng đọc, dựng) theo shot list. Khi họ báo xong:
6. **Xuất bản:** giao `xuat-ban`.

## Kết thúc

Tóm tắt cho người dùng: đường dẫn các file trong `videos/<slug>/`, giờ hẹn đăng theo giờ Việt Nam, 3 việc cần làm tiếp. Nhắc chạy `/chan-doan` sau 48 giờ và sau 7 ngày.
