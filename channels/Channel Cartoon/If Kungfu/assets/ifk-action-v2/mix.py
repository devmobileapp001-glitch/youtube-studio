# ngày 2026-12-17 | loại âm thanh | nguồn xem INDEX.md | tags SFX | tóm tắt Phối bản thu cho cảnh hành động
import numpy as np, soundfile as sf,scipy.signal as sp,csv,json
from pathlib import Path
R=48000; rng=np.random.default_rng(845);U=rng.uniform
def N(d):return round(d*R)
def T(d):return np.arange(N(d))/R
def norm(x):return x/np.max(abs(x))
def band(x,l,h):return sp.sosfilt(sp.butter(2,[l,h],fs=R,btype='band',output='sos'),x,axis=0)
def noise(d,l,h):return norm(band(rng.normal(size=N(d)),l,h))
def cut(x,d):
 x=x[:N(d)].copy();n=min(len(x)//3,N(.065));x[-n:]*=np.linspace(1,0,n)**2;return x
def sample(name,speed=1,d=.65,start=0):
 x,r=sf.read('src/'+name,always_2d=True);x=x[round(start*r):].mean(1)
 x=band(sp.resample_poly(x,R,round(r*speed)),37,17000)
 i=np.where(abs(x)>.145*abs(x[:N(.45)]).max())[0][0]
 x=cut(x[max(0,i-38):],d);x[:15]*=np.linspace(0,1,15);return norm(x)
def impact(i,s=1,d=.38):return sample('Impact %s.wav'%i,s,d)
def sumx(*items):
 y=np.zeros(max(N(t)+len(x) for t,x,v in items))
 for t,x,v in items:y[N(t):N(t)+len(x)]+=v*x
 return y
def air(d,f):
 t=T(d);u=t/d
 return norm((noise(d,f,3*f)*(1-u)+noise(d,.36*f,f)*u+noise(d,2100,10200)*.22)*np.sin(np.pi*u)**2.7)
def space(x,d,wet):
 stereo=[]
 for c in [0,1]:
  t=T(d);ir=noise(d,140,4400)*np.exp(-6.8*t/d)*np.clip((t-.011)/.026,0,1)
  ir=ir/np.linalg.norm(ir)
  for s,v in [(.012,.53),(.028,.42),(.047,.32),(.084,.22)]:ir[N(s+U(0,.005))]+=v
  ir[0]=1/wet
  stereo.append(sp.oaconvolve(x,wet*ir))
 return np.stack(stereo,1)
rows=[];A={};qa=[]
def save(name,title,x,hint,d=.46,v=.14):
 i=len(rows)+1;folder=g.split()[0];Path(folder).mkdir(exist_ok=True)
 if x.ndim==1:x=space(np.tanh(norm(x)*1.82),d,v)
 x=.76*norm(band(x,32,17200));x[-960:]*=np.linspace(1,0,960)[:,None]
 p=f'{folder}/{i:02}-{name}.wav';sf.write(p,x,R,subtype='PCM_24');A[i]=x
 rows.append([g,title,hint,round(len(x)/R,3),'','','One-shot',p])
 y,r=sf.read(p);pk=abs(sp.resample_poly(y,4,1,axis=0)).max()
 assert r==R and pk<1 and np.isfinite(y).all()
 qa.append([p,round(20*np.log10(pk),2),round(1000*abs(y).max(1).argmax()/R),round(20*np.log10(np.std(y[:N(.15)])),2)])
def combo(items):
 y=np.zeros((max(N(t)+len(A[i]) for t,i,v,p in items),2))
 for t,i,v,p in items:y[N(t):N(t)+len(A[i])]+=A[i]*v*np.sqrt([1-p,1+p])
 return y
g='01 Giao đấu'
for j,(slug,title,m,s,k,w) in enumerate([
 ('jab','Đấm thẳng nhanh',1,1.19,5,.42),('cross','Đấm chéo',2,1,7,.54),('rib','Đấm vào sườn',4,.83,2,.84),('hook','Móc hàm',3,.93,8,.67),('slap','Tát giòn',5,1.32,10,.21),('block','Gạt tay đỡ đòn',2,1.22,6,.38),('knee','Lên gối',1,.79,9,.86),('kick','Đá ngang',5,.86,4,.77),('roundhouse','Đá xoay',3,.78,1,.87),('ko','Đòn kết liễu',4,.68,7,1)]):
 a=sample('qubodupPunch%02d.flac'%m,s);b=impact(k,s*.81)
 low=norm(band(b,53,238));snap=norm(band(impact(9-j%5,1.25,.11),850,10500))
 x=sumx((0,a,1),(.003,b,w),(.007,low,w*.66),(.001,snap,.68 if j in [4,5] else .31),(.014,air(.145,890),.115))
 save(slug,title,x,'Căn đầu file vào lúc chạm',.34+.46*w,.08+.1*w)
save('slam','Quật ngã xuống sàn',sumx((0,impact(2,.72),1),(.066,impact(6,.61),.8),(.16,impact(8,.84),.3),(.065,air(.36,570),.26)),'Căn theo vai chạm đất',.85,.23)
g='02 Chuyển động'
for n,h,d,f in [('fist','Cú đấm lướt qua',.145,620),('leg','Vung chân',.33,345),('dodge','Né sát mặt',.26,1140),('cloth','Tay áo phất',.39,1740)]:
 save(n,h,air(d,f),'Đặt giữa tiếng vào lúc lướt qua',.24,.08)
g='03 Súng'
def shot(m,j,s=1):
 a,b,c=[('22%20Pistol',[.1,.55,.91,1.35],.32),('22%20Magnum',[.2,.89,1.61],.44),('Black%20Powder',[.11,.8,1.51],.57),('Unkown',[.22,2.27,3.64],.93)][m]
 return sample(a+'.wav',s,c/s,b[j])
for n,h,m,j,s,layer,d,w in [('pistol','Súng ngắn cự ly gần',0,0,1,'Pistol 2',.58,.11),('pistol-b','Súng ngắn phát thứ hai',0,2,.96,'Pistol 3',.66,.12),('magnum','Phát súng hạng nặng',1,1,.86,'Gunshot 3',1.2,.22),('rifle','Súng trường ngoài sân',3,0,1,'Gunshot 5',1.7,.25),('shotgun','Súng săn vang sâu',2,1,.78,'Shotgun 2',1.32,.21),('hall','Súng trong hành lang',0,1,.94,'Pistol 1',1.9,.46),('far','Tiếng súng xa',3,1,.9,'Gunshot 1',2.35,.56)]:
 x=sumx((0,shot(m,j,s),1),(.004,sample(layer+'.wav',s,1.05),.62),(.009,norm(band(impact(4,.68),48,195)),.47))
 if n=='far':x=band(x,85,1320)
 save(n,h,x,'Đặt đầu file tại chớp lửa',d,w)
save('burst','Loạt ba phát',combo([(0,16,1,-.05),(.115,17,.85,0),(.237,16,.98,.08)]),'0 / 115 / 237 ms')
save('rapid','Loạt ngắn ngắt nhịp',combo([(t,16+i%2,U(.72,1),U(-.13,.13)) for i,t in enumerate([0,.092,.186,.28,.62,.713,.81])]),'Hai loạt 4 và 3 phát')
g='04 Hiệu ứng'
def ring(f,d):
 t=T(d);return norm(sum(np.sin(6.283185*f*r*t)*np.exp(-(4+r)*t/d)/r**.6 for r in [1,1.45,2.61,3.91,5.2]))
save('case','Vỏ đạn nảy trên nền',sumx(*[(s,ring(f,.32)+noise(.32,1800,13000)*np.exp(-T(.32)*216),v) for s,f,v in [(0,2420,1),(.18,2480,.6),(.29,2260,.36),(.352,2490,.21)]]),'Đặt khi vỏ đạn chạm sàn')
save('metal','Đạn va thép',sumx((0,impact('Gun 3',1.27),1),(.005,ring(1220,.74),.36)),'Đặt ở điểm trúng',.74,.21)
save('pass','Đạn xé gió ngang tai',sumx((0,air(.245,940),.84),(.107,shot(0,1,1.6),.47),(.08,air(.17,340),.59)),'Điểm gần nhất ở 110 ms',.35,.13)
save('wall','Đá văng khỏi tường',sumx((0,impact('Gun 1',.85),1),(.06,impact(12,1.19,1.34),.36),(.12,impact(13,1.56,.94),.32)),'Căn lúc va tường',.68,.16)
t=T(2.65)
save('blast','Vụ nổ và mảnh vỡ',sumx((0,shot(2,0,.58),.92),(.012,sample('Shotgun 3.wav',.62,1.7),.67),(.025,noise(2.65,39,185)*np.exp(-2*t),1.15),(.17,impact(14,.87,1.76),.51),(.39,impact(12,1.18,1.4),.34)),'Căn lúc lóe sáng',1.6,.28)
save('slide','Lên đạn hai nhịp',sumx((0,band(impact(6,1.9,.105),720,13000),1),(.009,air(.12,2100),.21),(.152,band(impact(8,1.64,.23),440,12000),1.18),(.162,ring(1520,.09),.08)),'Cơ khí mô phỏng',.26,.1)
g='05 Tổ hợp'
fight=[(0,12,.38,-.42),(.105,1,.82,-.17),(.24,12,.29,.28),(.345,2,.9,.1),(.62,14,.36,.42),(.9,15,.19,-.3),(1,6,.6,0),(1.21,13,.48,-.38),(1.435,9,1,.08),(1.92,11,.88,.24)]
save('duel','Giao đấu và quật ngã',combo(fight),'Hai đấm, né, đỡ, đá xoay, ngã')
save('counter','Phản đòn nhanh',combo([(0,6,.72,.25),(.14,3,.94,-.1),(.42,12,.42,.33),(.52,10,1,0)]),'Đỡ rồi phản công')
demo=[(.35,1,.75,0),(1.06,3,.9,0),(1.88,4,.91,0),(2.68,8,1,0),(3.72,31,.93,0),(6.8,32,.92,0),(8.4,30,.45,0),(9.05,16,.92,0),(9.5,25,.31,.5),(10.4,18,.9,0),(11.87,21,.79,0),(13.62,23,.76,-.23),(14.33,27,.53,.56),(14.57,26,.53,.4),(15.39,20,.96,0),(15.59,28,.51,-.19),(16.96,24,.7,-.27),(18.04,29,1,0)]
y=combo(demo);sf.write('Demo-V2.wav',norm(y)*.73,R,subtype='PCM_24')
for name,headers,data in [('sounds','category title scene seconds bpm key playback file',rows),('check','file peak_4x_dbfs peak_ms rms_first150_dbfs',qa),('demo','start_s file gain pan',[(t,rows[i-1][-1],v,p) for t,i,v,p in demo])]:
 with open(name+'.csv','w',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(headers.split());w.writerows(data)
html=Path('player.txt').read_text().replace('DATASET',json.dumps(rows,ensure_ascii=False)).replace('Demo.wav','Demo-V2.wav').replace('36s','22s').replace('Sân võ','Hành động V2').replace('Kho âm thanh dựng phim','Hành động V2').replace('p.slice(3,6)','p.slice(3,5)').replace('đấm, gió, buồn, 047','đấm, súng, nổ')
Path('Nghe.html').write_text(html)
print(len(y)/R)
