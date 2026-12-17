# Nét phấn giải thích (rút từ u7, chốt 11/12/2026)

Phân tích gốc: `channels/If do/u7-tai-dung/phan-tich-camera/net-phan-va-goc-may-u7-2026-12-11.md` (+ `net-phan-u7.csv`). Phim mẫu chạy được: `films/thu-net-phan-u7.js`.

## Nguyên tắc
- Mỗi con số hoặc phép so sánh trong lời dẫn được **vẽ thành hình phấn đúng lúc nói từ khoá**. Ví dụ: "family car" thì bánh xe hiện đúng chữ "car".
- Nét phấn **nằm trong cảnh 3D, cùng tỉ lệ thế giới**:
  - người phấn cao ≈ 2,4, đứng cạnh nhân vật;
  - chữ nằm trên đất hoặc cỏ.
  - Không dán nét phấn lên màn hình. `chalkOverlay` chỉ dùng cho chế độ X-quang.
- Ưu tiên vật quen thuộc (xe hơi, người, nắm tay) thay vì biểu đồ.
- Dùng tiết chế: khoảng 1 lần mỗi 2 phút phim.

## Hình dạng nét
- Trắng ngà `#f4f6ff`, mép hơi rung, độ dày không đều.
- Không bóng, không phát sáng, không nền chữ.
- Bụi lấp lánh rơi quanh nét lúc đang vẽ, vẽ xong thì bụi thưa dần.
- Chữ viết tay tròn. Chữ số to gấp khoảng 2 lần chữ đơn vị ("98" / "METERS").

## 4 kiểu sinh nét

| Kiểu | u7 | Hàm | Thời gian |
|---|---|---|---|
| **A. Bụi tụ thành hình** | 0:12 lực sĩ phấn | `chalkShape(S, strokes, { mode: 'appear' })` | 0,5–0,7 s, hiện từ dưới lên |
| **B. Vệt chân thành hình** | 0:36 xe hơi bao quanh người chạy | `chalkShape(S, [fromTrail(chân, thânXe), bánh1, bánh2])` (mode `draw`) | ~1,5 s; **nét chốt vẽ CUỐI** |
| **C. Decal trong thế giới** | 1:30 "330 LB", 8:26 nắm tay, 13:02 "98 METERS" | `chalkDecal(S, { w, h, draw })` + `chalkText` / `chalkStroke` | hiện sẵn khi cắt vào (`set(1)`) |
| **D. Biến hình nhảy khung** | 0:12→0:14 đứng thành ngồi nâng tạ | `chalkMorph([hìnhA, hìnhB], [t0, t1])` | mỗi tư thế ~0,5 s, không nội suy |

```js
import { chalkShape, fromTrail, chalkMorph, chalkDecal, chalkText, chalkStroke } from '/youtube-studio/channels/If do/dung-phim-toon-threejs/engine/chalk.js';
// strokes: mảng nét, mỗi nét = [[x,y,z], ...] toạ độ thế giới, theo thứ tự vẽ
const car = chalkShape(S, [fromTrail([x, 0.03, z], thanXe), banhTruoc, banhSau], { mode: 'draw' });
car.set(S.ss(tTuKhoa - 0.3, tTuKhoa + 1.2, t), op, t);           // u 0→1, op, t (cho bụi nhấp nháy)
const d = chalkDecal(S, { w: 3.2, h: 2, draw(ctx, W, H, u) { chalkText(ctx, '98', W * .55, H * .36, 200); chalkText(ctx, 'METERS', W * .55, H * .66, 92); } });
d.mesh.position.set(x, 0.012, z); d.mesh.rotation.z = 0.12; d.set(1, op);
```
- Hình phấn là hiệu ứng (`markFx`): không viền mực, không tính va chạm. Bộ `check` không bắt lỗi nét phấn xuyên người, nên phải tự đặt nét tránh thân nhân vật (vd. xe đặt ở z = −0,4 sau lưng người).
- Khung dọc 9:16 hẹp: hình phấn đặt cách nhân vật ≤ 1,4 m. Nếu xa hơn thì bị cắt mép (lỗi đã gặp ở bản thử đầu).

## Máy quay phục vụ nét phấn
1. **Khi nét đang vẽ, máy đứng yên hoặc chỉ lia theo người.** Đẩy vào ≤ 4%, không rung.
2. **Chừa chỗ:** `thirds(f, lr)` đẩy nhân vật lệch một bên, nửa kia trống. Nét phấn phải nằm trên nền tối hoặc trung tính, không nằm trên trời trắng.
3. **Tiền cảnh dẫn mắt:** tay hoặc đạo cụ thật ở tiền cảnh, hình phấn so sánh ở bên kia khung.
4. **Shot có phấn dài 2–3 s**, gấp khoảng 2 lần nhịp thường. Sau đó cắt nhanh lại.
5. **Decal thì máy phải động** (`drift`, `topDown` có `rot` khác nhau ở a và b) để lộ thị sai.
6. **Chuỗi kết quả:** `followThrow` (sau lưng người, nhìn vật bay) → toàn cảnh mục tiêu → `topDown` thấy con số phấn.
7. **Chuỗi giới thiệu đạo cụ:** cận mặt → 2–3 `insert` liền nhau (tay, đạo cụ, đẩy vào + rung nhẹ) → shot phấn so sánh.
