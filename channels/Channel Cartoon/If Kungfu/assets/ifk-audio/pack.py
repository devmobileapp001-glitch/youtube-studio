# ngày 2026-12-17 | loại QA | nguồn If Kungfu | tags audio | tóm tắt kiểm tra và phối mẫu
import csv,json,numpy as np,soundfile as sf,hashlib
from pathlib import Path
rows=json.load(open('sounds.json'));R=48000
seen=set()
with open('check.csv','w') as f:
 w=csv.writer(f);w.writerow(['file','peak_dbfs','rms_dbfs','loop_jump','channels'])
 for g,n,u,d,b,k,l,p in rows:
  x,r=sf.read(p,always_2d=True);h=hashlib.sha256(x).digest()
  assert h not in seen and r==R and sf.info(p).subtype=='PCM_24' and abs(len(x)/r-d)<.001 and .1<abs(x).max()<.85
  seen.add(h)
  jump=abs(x[0]-x[-1]).max() if l=='Loop' else 0
  w.writerow([p,round(20*np.log10(abs(x).max()),2),round(10*np.log10((x*x).mean()),2),round(jump,6),x.shape[1]])
  if jump>.01:print(n,jump)
y=np.zeros((36*R,2))
with open('demo.csv','w') as f:
 w=csv.writer(f);w.writerow(['start_s','file','duration_s','gain_db','fade_in_s','fade_out_s'])
 def add(s,i,v=0,d=40,a=0,b=.02):
  p=rows[i-1][-1];x=sf.read(p,always_2d=True)[0][:min(round(d*R),len(y)-round(s*R))]
  if a:x[:round(a*R)]*=np.linspace(0,1,round(a*R))[:,None]
  x[-round(b*R):]*=np.linspace(1,0,round(b*R))[:,None]
  y[round(s*R):round(s*R)+len(x)]+=x*10**(v/20)
  w.writerow([round(s,3),p,round(len(x)/R,3),v,a,b])
 add(0,130,-4,9,.4,2);add(0,1,-3,8.3,.4,1.4)
 for s in [4,4.65,5.3]:add(s,78,-8)
 add(6.6,64,-5);add(7,7,-4,8,.4,.6);add(7,123,-6,21,1,2)
 add(10,99,-5);add(12.8,95,-8);add(15,11,-4,11,.05,1)
 for s,i,j in [(15.9,47,34),(16.4,47,42),(17.15,49,40),(18.5,51,59),(20,51,60),(21.1,47,46)]:
  add(s-.13,i,-9);add(s,j,-2)
 add(22.3,116,-5);add(25.3,43);add(25.34,70,-2);add(25.6,77,-5);add(27,14,-3,9,.6,2);add(28,130,-6,8,1,1.6)
sf.write('Demo.wav',y*.85/abs(y).max(),R,subtype='PCM_24')
Path('Nghe.html').write_text(Path('player.txt').read_text().replace('DATASET',json.dumps(rows,ensure_ascii=False)))
meta='''---
ngày: 2026-12-17
loại: Thư viện âm thanh
nguồn: If Kungfu
tags: [audio, music, sfx]
tóm tắt: 130 WAV tổng hợp và một bản phối minh họa.
---
# If Kungfu • Âm thanh dựng phim

[Mở trình nghe](Nghe.html) · [Nghe phim mẫu 36 giây](Demo.wav) · [Mốc phối mẫu](demo.csv) · [Danh sách CSV](sounds.csv)

Giải nén cả thư mục, mở Nghe.html bằng trình duyệt. Kéo WAV từ các thư mục số vào phần mềm dựng. Giữ nguyên cấu trúc để liên kết hoạt động. Âm thanh được tạo bằng tổng hợp tín hiệu, gồm mô phỏng piano và hiệu ứng cách điệu. Không dùng bản thu hoặc sample bên ngoài.

## Chọn âm theo cảnh

- **Tâm sự** · 122 phòng yên tĩnh + 004 piano. Giảm nhạc thêm 4–8 dB khi có thoại. Chừa khoảng lặng trước câu trả lời.
- **Thiền trên núi** · 123 gió + 005 sân võ. Thêm 054 khi áo bay.
- **Rình rập** · 127 rừng đêm + 007 sau cánh cửa. Dừng nhạc trước khi lộ diện, giữ tiếng tim 099.
- **Đấm** · 047 trước điểm chạm 80–120 ms, 035 đúng lúc trúng bụng, 045 khi thân chạm sàn. Đổi 034 hoặc 036 cho đòn kế.
- **Đấu kiếm** · 064 lúc tuốt kiếm, 051 trước cú chém rồi 058 khi hai lưỡi chạm.
- **Tuyệt chiêu** · 116 tụ khí trong 3 giây, 043 khi phóng chưởng, 070 nổ lớn rồi 074 đá vụn sau 0,2 giây.
- **Hài** · 013 khi rón rén, cắt nhạc lúc bị bắt gặp, chờ khoảng 0,2 giây rồi bật 112 lò xo.
- **Kết phim** · 014 khi chiến thắng hoặc 033 cho đoạn kết tĩnh.

Các bản Loop dài 8 ô nhịp hoặc 24 giây môi trường. Lặp nguyên file, làm mờ cuối khi kết cảnh. Thử bắt đầu ở −12 dB cho nhạc, −18 dB cho nền và −6 dB cho hiệu ứng so với file gốc. Chỉnh theo thoại và kiểm tra tổng mức sau khi chồng lớp. Tiếng ù tai 103 nên mở nhỏ.

## Tệp hỗ trợ

[sounds.json](sounds.json) dùng cho phần mềm dựng. [check.csv](check.csv) ghi kiểm tra tín hiệu. Chạy Python với NumPy, SciPy và SoundFile theo thứ tự [build.py](build.py) tạo nhạc và [scores.json](scores.json), [effects.py](effects.py) tạo hiệu ứng, [pack.py](pack.py) tạo demo, kiểm tra và ghép [player.txt](player.txt) thành trang nghe. Chạy trong bản sao nếu cần tái tạo vì lệnh ghi lại các file cùng tên.

'''
Path('INDEX.md').write_text(meta+'\n'.join(f'- [{p[3:6]} · {n}]({p}) — {g} · {u}' for g,n,u,d,b,k,l,p in rows)+'\n')
