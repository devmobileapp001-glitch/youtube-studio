---
ngày: 2026-12-09
loại: tham chiếu dựng phim
nguồn: yêu cầu người dùng 09/12/2026 ("biểu cảm nhân vật đa dạng hơn và chuẩn xác với từng case hơn")
tags: toon-threejs, bieu-cam, setFace, dien-xuat
tóm tắt: bảng tra biểu cảm theo tình huống → tham số setFace + tư thế đầu/thân/tay đi kèm
---
# Biểu cảm theo tình huống (luật 16 SKILL.md)

## Nguyên tắc
- **Mỗi câu thoại/nhịp kịch bản = 1 cảm xúc cụ thể.** Trước khi dựng, ghi vào kế hoạch shot: `t → cảm xúc → preset`. Không để cả đoạn một mặt `smile: 0.2`.
- **Mặt + đầu + thân + tay cùng kể một cảm xúc:**
  - Sợ thì lùi người, vai co, tay đưa lên ngực.
  - Tự tin thì ưỡn ngực, cằm hơi ngẩng, tay chống hông.
- **Chuyển cảm xúc nhanh và có vượt đích:**
  - Giật mình mở mắt to trong 2–4 khung hình, vượt quá rồi dịu lại.
  - Cười tắt dần trong 0,3–0,5 s, không tắt phụt.
- **Mắt dẫn trước:** mắt liếc tới đối tượng trước, đầu quay theo sau 0,1–0,2 s. Khi nghĩ, mắt liếc lên hoặc ngang.
- **Bất đối xứng và vi biểu cảm:** nhếch một bên miệng, một mày cao hơn, chớp mắt khi suy nghĩ hoặc trước câu quan trọng. Nhân vật lạnh lùng (KAI) biểu cảm nhỏ nhưng phải ĐỌC được: mày, mí, khoé miệng.
- **Phản ứng của người nghe:** shot phản ứng 0,6–1,2 s, mặt phản ứng phải khớp đúng câu vừa nghe.
- **Đa dạng:** trong 1 phút phải có ít nhất 5–6 cảm xúc khác nhau cho nhân vật chính.

## Bảng preset (`p.setFace`), theo tham số hiện có
| Tình huống | setFace | Đầu / thân / tay đi kèm |
|---|---|---|
| Bình thường, nghe | `{ open: blink(t,[…]), smile: 0.15, look: [x,y] }` | thở, đầu nghiêng nhẹ, chớp 2–4 s |
| Vui, cười | `{ happy: 1, smile: 1, mouthOpen: 0.4 }` | đầu ngửa nhẹ, vai nhún |
| Cười lớn | `{ happy: 1, smile: 1, mouthOpen: 0.6 + 0.2·sin(t·16) }` | thân rung, tay ôm bụng/vỗ tay |
| Ngạc nhiên | `{ wide: 1, mouthO: 0.6, brow: 0.07 }` | đầu giật ra sau, vai nhô lên, lấy đà 3 khung hình |
| Sốc, hoảng | `{ wide: 1, mouthO: 0.9, brow: 0.1, look: [đối tượng] }` | lùi 1 bước, tay giơ lên (như Max đánh rơi snack) |
| Sợ | `{ wide: 0.7, mouthO: 0.3, browIn: 0.05, brow: 0.05, look: […] }` | co vai, tay lên ngực, nép sau người khác |
| Lo lắng | `{ open: 1, browIn: 0.04, brow: 0.04, smile: 0, look: liếc qua lại }` | nhìn quanh, gãi đầu, siết quai cặp |
| Nghi ngờ, nhướng mày | `{ squint: 0.3, browTilt: 0.06, smile: 0.1, look: [đối tượng] }` | đầu nghiêng, khoanh tay |
| Tự tin, ngầu (KAI) | `{ squint: 0.2, browTilt: 0.06, smile: 0.5, lid: 0.3 }` | cằm hơi ngẩng, tay đút túi/chống hông |
| Nhếch mép ranh mãnh | `{ smile: 0.55, browTilt: 0.08, look: [lệch] }` | đầu nghiêng, nửa người xoay |
| Quyết tâm | `{ squint: 0.4, browIn: 0.05, smile: 0, mouthOpen: 0 }` | siết nắm tay, cằm cúi nhẹ, nhìn thẳng |
| Giận | `{ squint: 0.5, browIn: 0.08, mouthOpen: 0.3 }` | vai gồng, tay nắm, nghiêng người tới |
| Buồn, thất vọng | `{ open: 0.7, look: [0, 0.6], smile: 0, browIn: 0.03 }` | đầu cúi, vai sụp, thở dài (`torso.scale.y`) |
| Suy nghĩ | `{ open: 1, look: [0.5, -0.6], mouthOpen: 0 }` | tay chống cằm, đầu nghiêng |
| Ngượng | `{ happy: 1, smile: 0.4, look: [-0.6, 0.4] }` | gãi gáy, nhìn đi chỗ khác |
| Kinh ngạc nhìn trời | `{ open: 1, look: [0, -0.8], mouthO: 0.3 }` | đầu ngửa, người hơi ngả sau |
| Đang nói | `mouthOpen: 0.25 + 0.25·|sin(t·14)|` + cảm xúc nền của câu | tay minh hoạ theo nhịp nói |
| Nhai | `mouthOpen: 0.25 + 0.2·sin(t·13)` | đầu gật nhẹ theo nhịp |

## Còn thiếu trong `drawFace`, thêm khi kịch bản cần (thêm vào engine, ghi vào api.md)
Miệng mếu, nhe răng, nghiến răng, cười một bên; mày giận chữ V và mày buồn chữ ∧ đúng hình; đỏ mặt (`blush`), giọt mồ hôi, nước mắt, gân giận, mắt xoáy (choáng), mắt sao (phấn khích), mắt vô hồn (sốc nặng).
