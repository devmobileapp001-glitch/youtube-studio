# Bo V2 — PantheonIF · 15/12/2026

- Bo-sheet.png tổng hợp góc nhìn. Các ảnh rời có nền trong suốt.
- Bo.blend là mẫu gốc Blender 5.3 EEVEE có viền mực và tô màu theo mảng. 49 xương gồm thân và hai bàn tay, 24 fps, khung 1–97 vẫy chào. Mắt và miệng đang cố định.
- Bo.glb là bản xem 3D kèm chuyển động 4 giây. Ánh sáng dùng theo trình xem.
- Mẫu đối chiếu ở nhan-vat-2d/tham-chieu/bo-anime-chuan.png. Giữ nguyên bản 2D cũ.
- Để dựng lại, sao chép build.py, export.py, sheet.cjs vào thư mục tạm trống trên máy dự án. Chạy Blender -b --factory-startup -P build.py -- stills rồi node sheet.cjs. Cần char_factory.py, thư viện tay của If do, studio-web/catalog.py, bake.py và Chrome. GLB mới nằm trong models của thư mục tạm.

- Bo-face.png gồm 3 góc cận. Dựng lại hàm, má và mũi, thêm mí mắt, tròng mắt nâu, điều chỉnh lông mày và nụ cười.
