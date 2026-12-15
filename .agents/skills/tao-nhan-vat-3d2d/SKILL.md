---
name: tao-nhan-vat-3d2d
description: Tạo nhân vật hoạt hình 3D giả 2D bằng Blender 5.3 EEVEE chuẩn hệ Võ Sĩ (A-Pose chống dính tay-thân, thân & quần chữ Y liền khối Voxel Remesh, Soft Skinning + Corrective Smooth + viền mực đen sắc nét, bàn tay 5 ngón 30 xương thật cầm nắm đạo cụ khít lòng bàn tay). Dùng mỗi khi người dùng yêu cầu tạo nhân vật mới, mở rộng dàn cast, thay đổi trang phục/phong cách hoặc gắn đạo cụ cầm tay cho nhân vật Blender 3D giả 2D.
---

# Skill: Tạo Nhân Vật 3D Giả 2D Chuẩn Võ Sĩ (`tao-nhan-vat-3d2d`)

Skill này đóng gói toàn bộ quy trình và thư viện `scripts/char_factory.py` đã kiểm chứng để tạo hàng loạt nhân vật đa phong cách (võ sĩ, cao nhân, côn đồ, phản diện khổng lồ, chiến giáp sci-fi, dân thường...) **nhanh, đồng bộ 100% phong cách và không bao giờ dính lỗi khớp/skinning**.

## 1. Quy tắc chống lỗi bắt buộc (5 khóa an toàn đã tích hợp sẵn)

1. **A-Pose dang tay 28° (Chống dính cánh tay vào thân):**
   - Toàn bộ xương & mesh cánh tay được dựng ở tư thế A-Pose (`Vai ±0.23 → Khuỷu ±0.35 → Cổ tay ±0.44`, cách sườn >14cm) trước khi `Voxel Remesh` và `ARMATURE_AUTO`.
   - **Cấm** dựng cánh tay buông thẳng sát sườn rồi mới remesh/skin (sẽ làm cánh tay dính nách và kéo méo áo/thân).
2. **Dọn Weight 2 chiều (`skin_clean_mesh`):**
   - Vùng thân (`|x| < 0.215*sx, z < 1.28*sz`): xóa sạch weight `UpperArm/Forearm`.
   - Áo giáp/vest không tay (`mode="torso_only"`): xóa sạch weight tay & chân để cử động tay không kéo áo.
   - Quần chữ Y (`mode="pants"`, hở đùi trong 8.4cm): xóa sạch weight chéo `.L/.R` dưới `z = 0.76*sz`.
   - Luôn chạy `vertex_group_limit_total(4)` + `vertex_group_normalize_all`.
3. **Thứ tự Modifier bất biến:**
   - `1. Armature` → `2. Corrective Smooth (factor=0.65, iterations=8, rest_source='ORCO')` → `3. Solidify InkHull (thickness=0.0095–0.0115, flip_normals=True, material_offset=1)`.
4. **Bàn tay 5 ngón 30 xương thật (`clone_vosi_hand_apose`):**
   - Nhân bản trực tiếp `HandRig_R/L` từ file gốc `vo_si_v6_fullrig.blend`, tự nghiêng cổ tay `±22°` khớp cánh tay A-Pose.
   - Đổi vật liệu da hoặc găng thép tùy nhân vật, điều khiển nắm/mở từng ngón bằng `set_hand_kf(hand_rig, side, frame, fist_amt)`.
5. **Cầm nắm đạo cụ khít lòng bàn tay (`attach_prop_in_palm`):**
   - Gắn đạo cụ (gậy trúc, ống thép, kiếm, cốc nước...) trực tiếp vào xương `Palm` tại tâm nắm `(side * -0.022, -0.004, -0.088)` và set `fist_amt = 0.90–0.94` để 5 ngón ôm khít thân vật, không bao giờ trôi lệch.

## 2. Cách sử dụng nhanh `scripts/char_factory.py`

```python
import sys
sys.path.insert(0, "/Users/user/youtube-studio/.agents/skills/tao-nhan-vat-3d2d/scripts")
import char_factory as cf

# 1. Nạp file gốc Võ Sĩ để lấy HandRig_R/L chuẩn (đặt về Rest Pose trước khi nhân bản)
# 2. Tạo bất kỳ nhân vật mới nào chỉ trong 1 lệnh:
hero2 = cf.build_character_base(
    prefix="Razor",
    src_handR=vosi_handR, src_handL=vosi_handL,
    sx=1.0, sz=1.0,
    upper_mat=cf.make_toon_mat("Leather", (62, 66, 78)),
    lower_mat=cf.make_toon_mat("Denim",   (58, 88, 130)),
    skin_mat=cf.make_toon_mat("SkinTan",  (208, 158, 124)),
    lower_style="pants",          # "pants" (quần chữ Y) hoặc "robe" (áo dài cổ truyền)
    arm_r=(0.074, 0.058, 0.044),  # Độ dày vai / khuỷu / cổ tay
    hand_scale=1.40,
    ink=0.010,
)
# 3. Gắn thêm tóc (`make_ribbon`), phụ kiện (`put_part`/`make_box`), nét chi tiết (`make_line`),
#    và kẹp đạo cụ vào tay (`attach_prop_in_palm`).
```

## 3. Bảng Preset tỷ lệ nhanh (Tạo nhân vật đa dạng)

| Kiểu nhân vật | `sx` | `sz` | `lower_style` | `arm_r` | `hand_scale` | Gợi ý phụ kiện |
|---|---|---|---|---|---|---|
| **Võ sĩ / Chuẩn nam** | `1.00` | `1.00` | `"pants"` | `(0.074, 0.058, 0.044)` | `1.42` | Tóc lọn, băng quấn, còng tay |
| **Cao nhân / Sư phụ** | `0.96` | `0.96` | `"robe"` | `(0.088, 0.095, 0.106)` | `1.32` | Búi tóc, râu 5 lọn, tràng hạt, gậy trúc |
| **Côn đồ đường phố** | `1.00` | `1.00` | `"pants"` | `(0.076, 0.058, 0.045)` | `1.40` | Mohawk 9 lọn, kính râm, ống thép |
| **Khổng lồ / Cyber-Boss** | `1.34` | `1.22` | `"pants"` | `(0.105, 0.086, 0.068)` | `1.85` | Hàm thép, giáp ngực, găng 5 ngón thép |
| **Chiến giáp Sci-Fi** | `1.08` | `1.06` | `"pants"` | `(0.080, 0.066, 0.052)` | `1.48` | Mũ visor phát sáng, lõi ngực, áo choàng |
| **Trẻ em / Dân thường** | `0.66` | `0.62` | `"pants"` | `(0.062, 0.050, 0.040)` | `0.95` | Tóc mái + 2 chùm nơ, váy/hoodie, ba lô |

## 4. Quy ước trục xoay xương chuẩn (Chống gập ngược khớp)

- **Chân & Tay (`UpperArm`, `Forearm`, `Thigh`, `Shin`):**
  - `+rx` = hướng về **TRƯỚC (`-Y`)**, `-rx` = hướng về **SAU (`+Y`)**.
  - Khuỷu tay (`Forearm.rx`) **LUÔN DƯƠNG** (`+3°..+115°`). Đầu gối (`Shin.rx`) **LUÔN ÂM** (`-5°..-105°`).
  - Xoay sấp nắm đấm đặt trên **`Forearm.ry`** (`-75°` tay phải, `+75°` tay trái), **KHÔNG** đặt `ry` trên `UpperArm`.
  - Do Rest Pose là A-Pose dang tay `28°`, khi muốn hạ tay sát thân dùng `UpperArm.R.rz = +22°`, `UpperArm.L.rz = -22°`.
- **Thân & Đầu (`Pelvis`, `Spine`, `Chest`, `Head`):**
  - `+rx` = cúi trước.
  - **Vặn xoay thân trái/phải dùng `ry`** (`+ry` = đưa vai phải tiến trước, `-ry` = đưa vai trái tiến trước), **KHÔNG** dùng `rz` (`rz` là nghiêng ngang).

## 5. Cổng kiểm duyệt trước khi render video (Bắt buộc)

1. Luôn chạy `-- stills` render 2–3 góc ảnh (bao gồm cận cảnh **nách/vai khi giơ tay** và **bàn tay cầm đạo cụ**).
2. Tự soi ảnh bằng `read_file` kiểm tra 4 tiêu chí:
   - Không có cánh tay dính/kéo méo thân hoặc áo vest.
   - Không có vết đứt rời ở vai, khuỷu, hông, gối.
   - Đạo cụ nằm khít giữa 4 ngón & ngón cái, không trôi.
   - Viền mực đen (`Black Ink Border`) sắc nét rõ ràng kể cả trên đồ tối màu.
3. Chạy Blender headless ngoài sandbox (`BypassSandbox: true`):
   `/Applications/Blender.app/Contents/MacOS/Blender -b -P <script.py> -- stills`
