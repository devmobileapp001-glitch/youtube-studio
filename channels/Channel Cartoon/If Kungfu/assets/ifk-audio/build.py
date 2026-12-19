# ngày 2026-12-17 | loại DSP | nguồn If Kungfu | tags audio | tóm tắt Tạo WAV và danh mục
import numpy as np, soundfile as sf, scipy.signal as sp, json,csv,unicodedata,re
from pathlib import Path
R=48000
rng=np.random.default_rng(717)
U=rng.uniform
sin=np.sin
E=np.exp
pi=np.pi
def T(d):return np.arange(round(d*R))/R
def noise(t,l,h):
 x=sp.sosfilt(sp.butter(2,[l,h],fs=R,btype='band',output='sos'),rng.normal(size=len(t)))
 return x/x.std()
def tone(t,f,d,a=.001):return sin(2*pi*f*t)*E(-t/d)*np.minimum(1,t/a)
def fall(t,f,b,k,d):return sin(2*pi*(f*t+b*k*(1-E(-t/k))))*E(-t/d)
def put(y,x,s,v=1):
 i=round(s*R)%len(y); n=min(len(y)-i,len(x));y[i:i+n]+=v*x[:n]
 if n<len(x):y[:len(x)-n]+=v*x[n:]
def room(x,d,w,loop):
 t=T(d);ir=noise(t,160,5900)*E(-6*t/d)*np.minimum(1,t/.03)
 z=sp.oaconvolve(x,ir/np.sqrt((ir*ir).sum()))*w
 if loop:z[:len(ir)-1]+=z[len(x):]
 return x+z[:len(x)]
rows=[]
def save(g,title,use,x,bpm='',key='',loop=False,depth=0,peak=.74):
 folder=g.split()[0];Path(folder).mkdir(exist_ok=True)
 slug=re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFKD',title.lower().replace('đ','d')).encode('ascii','ignore').decode()).strip('-')
 path=f'{folder}/{len(rows)+1:03}-{slug}.wav'
 if depth:x=np.stack([room(x,depth,.26,loop) for _ in range(2)],1)
 if not loop:
  x.T[..., :24]*=np.linspace(0,1,24);x.T[..., -480:]*=np.linspace(1,0,480)
 x=x*peak/np.abs(x).max()
 sf.write(path,x,R,subtype='PCM_24')
 rows.append([g,title,use,round(len(x)/R,3),bpm,key,'Loop' if loop else 'One-shot',path])
 print(path,flush=True)
def note(m,kind,d):
 t=T(d);f=440*2**((m-69)/12)
 if kind=='pad':
  x=sum(sin(2*pi*f*r*t) for r in [.996,1,1.004,2.002])/3
  return x*np.sin(pi*t/d)**1.5
 if kind=='bell':return sum(tone(t,f*r,d/q,.003)/i for i,(r,q) in enumerate([(1,5),(2.71,9),(4.14,14)],1))
 x=np.zeros_like(t)
 for i,v in enumerate([1,.47,.25,.11,.075,.04,.03,.018],1):
  h=f*i*(1+.00009*i*i)
  for r in [1,.9986]:
   x+=.5*v*tone(t,h*r,(1.5 if kind=='keys' else .33)/(1+i*.38+f/1300),.004)
 x+=.045*noise(t,400,2700)*E(-t/.012)
 return x*np.minimum(1,(d-t)/min(.35,d*.44))
def drum(k):
 t=T(.85)
 return [lambda:fall(t,54,155,.028,.14)+.19*noise(t,200,2300)*E(-t/.028),lambda:noise(t,900,7700)*E(-t/.064)*.48+tone(t,192,.065),lambda:noise(t,6500,14000)*E(-t/.032)*.26,lambda:fall(t,103,46,.05,.19)+.38*noise(t,300,1700)*E(-t/.045)+tone(t,166,.12)*.5][k]()
# title, scene, bpm, tonic, root degrees (semitones), melody in scale degrees, arrangement
scores=[
('Sương trên mái ngói','Nhẹ nhàng · sáng sớm, thiền',72,48,[0,9,5,7],[4,7,9,8,7,4,2,1],0),
('Bức thư cũ','Buồn · hồi tưởng, chia tay',64,50,[0,8,3,10],[9,8,7,4,5,4,2,0],1),
('Bước đầu tiên','Hy vọng · đứng dậy sau thất bại',84,43,[5,7,9,0],[2,4,6,7,9,8,7,4],0),
('Lời hẹn dưới mưa','Tình cảm · tâm sự, đoàn tụ',76,45,[0,5,8,10],[7,4,2,3,1,2,4,0],1),
('Gió qua sân võ','Bình yên · mở toàn cảnh võ đường',80,50,[0,5,9,7],[7,8,11,9,8,7,4,2],2),
('Dấu chân lạ','Bí ẩn · lần theo manh mối',88,45,[0,8,5,0],[4,5,2,0,7,5,4,1],3),
('Sau cánh cửa','Hồi hộp · rình rập, chờ đối thủ',96,50,[0,0,8,5],[0,1,4,5,7,4,1,0],3),
('Còn mười giây','Căng thẳng · đếm ngược, nguy hiểm',120,47,[0,8,0,10],[7,6,4,2,1,2,4,6],4),
('Vượt tường','Rượt đuổi · chạy trốn trên mái nhà',150,45,[0,3,8,10],[0,4,7,8,9,8,7,4],4),
('Trăm lần ra đòn','Luyện tập · montage tiến bộ',112,48,[0,5,9,7],[0,2,4,7,8,9,11,7],6),
('Đấu trường','Hành động · giao đấu tay đôi',132,50,[0,10,8,5],[7,4,0,2,4,5,4,2],5),
('Phá thế trận','Cao trào · phản công, tung chiêu',144,43,[0,8,3,10],[0,2,4,7,9,11,9,7],5),
('Lén lấy bánh','Hài hước · rón rén, chơi khăm',108,48,[0,7,9,5],[2,4,7,9,8,4,1,0],7),
('Cờ trên đỉnh núi','Chiến thắng · kết phim, vinh danh',100,46,[0,7,9,5],[4,7,8,9,11,9,8,7],6)]
for title,use,bpm,root,ch,mel,k in scores:
 B=60/bpm;y=T(32*B)*0
 scale=[0,2,3,5,7,8,10] if k in [1,3,4,5] else [0,2,4,5,7,9,11]
 def pitch(j):return root+scale[j%7]+12*(j//7)
 def play(s,m,v,d,kind='keys'):put(y,note(m,kind,d*B),s*B,v*U(.89,1.06))
 for bar in range(8):
  a=4*bar;j=scale.index(ch[bar%4]);r=pitch(j)
  play(a,r-12,.55,3.7,'keys' if k<2 else 'pluck')
  if k not in [0,1,7]:
   for h in [0,2,4]:play(a-.4,pitch(j+h),.23,5,'pad')
  for l,p in enumerate([[0,4,7,9,7,4],[0,4,9,7,4,2],[0,4,7,4,2,4],[0,4,0,7,4,0]][bar%4]):
   if k==3 and l%2:continue
   s=[0,.5,1,2,2.5,3.5][l] if k!=7 else [0,.75,1.5,2,2.75,3.5][l]
   play(a+s+U(0,.018),pitch(j+p),.24,1.75 if k<3 else .46,'keys' if k<2 else 'pluck')
  for l,s in enumerate(([.5,2.5] if k!=3 else [1.5]) if bar<4 else [0,1.5,2,3.5]):
   if bar==7 and l>1:break
   h=mel[(2*bar+l)%8] if l<2 else j+[4,7][l-2]
   play(a+s,pitch(h+7),.43,2.4 if l<2 else .85,'bell' if k in [2,3,7] else 'keys')
  if k>=4:
   for n in range(8):
    if k!=7:put(y,drum(2),B*(a+n/2),.29 if n%2 else .16)
    if n in ([0,3,5,6] if k==5 else [0,4]):put(y,drum(3 if k in [5,6,7] else 0),B*(a+n/2),.6 if k!=7 else .18)
    if n in [2,6] and k!=7:put(y,drum(1),B*(a+n/2),.36)
    if k in [4,5]:play(a+n/2,r-12+(7 if n in [3,7] else 0),.48,.48,'pluck')
 save('01 Piano' if k<2 else '02 Nhạc nền',title,use,y,bpm,'C C# D Eb E F F# G Ab A Bb B'.split()[root%12]+('m' if scale[2]==3 else ''),True,1.8 if k<3 else .85,.61)
json.dump(rows,open('scores.json','w'))
