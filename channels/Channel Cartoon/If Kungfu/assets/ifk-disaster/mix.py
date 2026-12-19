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
 x=(.32 if i in (26,27) else .76)*norm(band(x,32,17200));x[-960:]*=np.linspace(1,0,960)[:,None]
 if i in (26,27):x[:1440]*=np.linspace(0,1,1440)[:,None]
 p=f'{folder}/{i:02}-{name}.wav';sf.write(p,x,R,subtype='PCM_24');A[i]=x
 rows.append([g,title,hint,round(len(x)/R,3),'','','One-shot',p])
 y,r=sf.read(p);pk=abs(sp.resample_poly(y,4,1,axis=0)).max()
 assert r==R and pk<1 and np.isfinite(y).all()
 qa.append([p,round(20*np.log10(pk),2),round(1000*abs(y).max(1).argmax()/R),round(20*np.log10(np.std(y[:N(.15)])),2)])
def combo(items):
 y=np.zeros((max(N(t)+len(A[i]) for t,i,v,p in items),2))
 for t,i,v,p in items:y[N(t):N(t)+len(A[i])]+=A[i]*v*np.sqrt([1-p,1+p])
 return y
def stereo(x,p=0):
 p=np.broadcast_to(p,len(x))
 return x[:,None]*np.sqrt(np.stack([1-p,1+p],1))
def layer(*parts):
 y=np.zeros((max(N(t)+len(x) for t,x,v,p in parts),2))
 for t,x,v,p in parts:y[N(t):N(t)+len(x)]+=v*(stereo(x,p) if x.ndim==1 else x)
 return y
def rum(d,rise=.035):
 t=T(d)
 return norm((noise(d,32,114)+.55*noise(d,118,380)+.18*noise(d,410,2100))*(1+.13*np.sin(26*t)+.11*np.sin(47*t))*np.minimum(1,t/rise)*np.exp(-4*t/d))
def boom(k,d):
 x=sumx((0,sample('Black%20Powder.wav',.66-.055*k,.75,.105),.8),(.007,sample('Shotgun %s.wav'%(1+k%4),.72-.06*k,1.5),.63),(.029,sample('muffled-distant-explosion.wav',1.14-.07*k,2),.8),(.009,rum(d),1.14),(.095,noise(d,120,1800)*np.exp(-7*T(d)/d),.47))
 return norm(space(np.tanh(x*1.58),1.4+.21*k,.29))
def rubble(d,count,kind):
 y=np.zeros((N(d),2))
 bank=[]
 for i in range(12):
  s=U(.46,.88) if kind==0 else U(1.18,2.55)
  z=impact(1+i%10,s,.39/s)
  if kind==2:
   t=T(.23);f=U(1450,5300);z=norm((np.sin(6.283*f*t)+.53*np.sin(9.79*f*t)+noise(.23,2590,13500)*2)*np.exp(-t*U(24,66)))
  elif kind==1:z=norm(band(z,560,12500))
  bank.append(z)
 for i in range(count):
  a=U(0,1)**1.45;s=N(a*(d-.28));z=bank[i%12][:len(y)-s];pan=U(-.85,.85)
  y[s:s+len(z)]+=stereo(z,pan)*U(.21,1)*(1-.77*a)
 y[-N(.2):]*=np.linspace(1,0,N(.2))[:,None]
 return norm(y)
def roar(d):
 t=T(d);return norm((noise(d,45,145)+noise(d,170,650)*.45+noise(d,880,3800)*.13)*np.sin(np.pi*t/d)**.72*(1+.18*np.sin(17*t)+.22*np.sin(9*t)))
metal=sample('mechanical-explosion.wav',.79,1.63)
g='01 Lớp tiếng rời'
save('gravel','Sỏi đá rơi',rubble(3,94,1),'Rải sau lúc nứt')
save('boulders','Đá tảng lăn',rubble(4.3,38,0),'Chồng lên nền rung')
save('glass','Kính vỡ tung',layer((0,impact('Gun 3',1.8),.9,0),(.014,rubble(1.9,166,2),1,0),(.025,rubble(1.4,71,1),.64,0)),'Kính xe hoặc cửa sổ')
save('steel','Kim loại bung ra',metal,'Cửa xe, thân máy bay',.81,.2)
save('cracks','Dầm gãy liên tiếp',sumx(*[(s,impact(i,v),w) for s,i,v,w in [(0,6,1.6,.57),(.1,1,.95,.7),(.33,4,1.4,.6),(.37,8,.67,1),(.76,2,.58,.74)]]),'Căn trước lúc sập',.84,.22)
save('quake','Địa chấn tăng dần',roar(7.5),'Tâm rung ở giây 3,75',1.18,.18)
save('dust','Bụi cuộn qua máy',air(3.2,415),'Sau khi sập khoảng 0,5 giây')
save('fire','Lửa cháy và tàn lửa',layer((0,roar(7),.72,0),(0,rubble(7,106,1),.34,0),(0,noise(7,300,4700)*np.sin(np.pi*T(7)/7),.24,0)),'Nền sau nổ')
g='02 Vụ nổ'
for i,(n,h,d) in enumerate([('pop','Nổ gọn sát máy',1.4),('bomb','Bom nổ ngoài trời',3.6),('heavy','Bom lớn rung mặt đất',5.2)]):
 save(n,h,layer((0,boom(i,d),1,0),(.16,A[1],.15+i*.055,0),(.3,rum(d),.24*i,0)),'Căn đầu file vào ánh chớp')
save('remote','Tiếng nổ vọng xa',band(A[11],42,570),'Cho vào sau khi thấy chớp sáng')
save('chain','Chuỗi ba vụ nổ',combo([(0,9,.77,-.6),(.52,10,.8,.56),(1.44,11,1,0)]),'Ba chớp ở 0 / 0,52 / 1,44 giây')
t=T(1.85)
save('fall','Tiếng rít trước vụ nổ',np.sin(6.283*(1560*t-320*t*t)+2*np.sin(38*t))*(t/1.85)**2+air(1.85,1070)*.58,'Kết thúc ngay trước vụ nổ')
save('drop','Bom rơi và phát nổ',combo([(0,14,.22,0),(1.81,11,1,0),(2.16,2,.34,0)]),'Nổ ở giây 1,81')
g='03 Sập và phá hủy'
def scene(n,h,events,mark):
 save(n,h,combo(events),'Điểm chính ở giây '+str(mark).replace('.',','))
scene('wall','Tường gạch vỡ',[(0,5,.83,0),(.28,2,.65,0),(.33,1,.6,0),(.11,9,.5,0)],.28)
scene('roof','Mái nhà đổ',[(0,5,.72,-.46),(.27,4,.48,.37),(.61,3,.57,.42),(.75,2,1,0),(1,7,.46,0)],.75)
scene('house','Căn nhà đổ sập',[(0,5,.56,-.25),(.52,3,.43,.6),(.83,16,.95,0),(.91,12,.7,0),(1.29,17,.81,0),(2,7,.46,0),(3.4,1,.28,0)],.83)
scene('highrise','Cao ốc sập từng tầng',[(0,6,.55,0),(.25,5,.7,.34),(.94,18,.76,0),(1.58,16,.72,0),(2.12,17,.8,0),(2.69,11,.87,0),(3,2,.73,0),(3.36,3,.41,-.54),(4,7,.55,0),(5.3,1,.28,0)],2.69)
scene('slide','Sạt lở sườn núi',[(0,1,.36,0),(.51,6,.69,0),(.72,2,.57,0),(1.74,2,.79,0),(2.49,12,.61,0),(3.19,2,.83,0),(4.3,7,.43,0),(5,1,.31,0)],3.19)
scene('mountain','Nổ tung vách núi',[(0,11,1,0),(.4,12,.74,0),(.53,2,.64,0),(1.26,20,.76,0),(1.98,10,.53,.34),(3.5,7,.54,0)],0)
scene('volcano','Núi lửa phun trào',[(0,6,.81,0),(1.75,21,.98,0),(2.48,8,.59,0),(3.42,13,.63,0),(5.61,12,.52,0)],1.75)
g='04 Phương tiện'
def move(x,rate=.08):
 t=T(len(x)/R);u=t/t[-1];p=np.tanh((u-.5)*7)
 y=np.interp(np.cumsum(1-rate*p)-1,np.arange(len(x)),x)
 return stereo(y*np.sin(np.pi*u)**.66/(1+17*(u-.5)**2),.86*p)
def phase(f):return 2*np.pi*np.cumsum(f)/R
def engine(d):
 t=T(d);r=t/d;f=62+114*r-32*(r>.42)-26*(r>.79)+2*np.sin(17*t)
 q=phase(f)
 return norm(sum(np.sin(q*k)*k**(-.79) for k in range(1,13))+.72*noise(d,53,630)+noise(d,700,5800)*.41)
def jet(d):
 t=T(d);q=phase(1270+180*t/d+6*np.sin(9*t))
 return norm(noise(d,79,580)+.75*noise(d,580,5400)+.32*noise(d,40,118)+.09*np.sin(q)+.05*np.sin(q*1.72))
def police(d,hz):
 t=T(d);q=phase(1060-394*np.cos(6.283*hz*t));return norm(np.sin(q)+.37*np.sin(2*q)+.24*np.sin(3*q)+.14*np.sin(5*q))
save('engine','Xe tăng tốc',engine(4.7)*np.minimum(1,T(4.7)*5),'Động cơ riêng',.4,.1)
save('pass','Xe lao qua',move(engine(5.5)+.65*noise(5.5,360,6700)),'Qua giữa ở 2,75 giây')
t=T(2.15)
save('brakes','Phanh gấp rê lốp',norm(np.sin(phase(1030+68*np.sin(21*t)-180*t))+np.sin(phase(1210+42*np.sin(27*t)-208*t))+.97*noise(2.15,530,5200))*np.sin(np.pi*t/2.15)**.72,'Căn trước va chạm',.44,.18)
save('police','Còi cảnh sát kéo dài',police(7,.42),'Còi riêng, giảm âm dưới thoại',.49,.17)
save('yelp','Còi cảnh sát ngắt nhanh',police(4.6,3.5),'Còi riêng khi truy đuổi',.44,.14)
save('patrol','Xe cảnh sát chạy ngang',move(police(8,.48)*.49+engine(8)*.92+.36*noise(8,450,5800),.103),'Qua giữa ở giây 4')
save('chase','Đoàn xe truy đuổi',layer((0,A[24],.87,0),(1.42,A[28],.93,0),(3.19,move(police(6,3.32)*.38+engine(6),.092),.78,0)),'Hai xe cảnh sát đuổi theo xe đầu')
x,r=sf.read('src/heli.ogg',always_2d=True);x=norm(sp.resample_poly(x.mean(1),R,r))
save('heli','Trực thăng tới gần rồi bay xa',stereo(x,np.tanh((T(len(x)/R)-15)/5)*.7),'Gần nhất khoảng giây 15')
save('flyby','Trực thăng sượt qua',move(x[N(10):N(20)],.044),'Qua giữa ở giây 5')
t=T(7);u=t/7
save('hover','Trực thăng quần trên đầu',x[N(11):N(18)]*(1-.36*u)*np.minimum(1,6*t)*np.minimum(1,5*(7-t)),'Nền cánh quạt',.46,.1)
save('jet','Máy bay phản lực bay thấp',move(jet(8),.22),'Qua giữa ở giây 4')
save('dive','Máy bay lao xuống',jet(4)*np.minimum(1,T(4)/3)+.12*np.sin(phase(1690-246*T(4)))*(T(4)/4)**2,'Động cơ trước va chạm',.32,.08)
g='05 Tai nạn'
scene('car-blast','Xe phát nổ',[(0,10,1,0),(.045,4,.74,0),(.075,3,.49,0),(.59,8,.48,0)],0)
scene('car-crash','Xe đâm rồi nổ',[(0,24,.63,0),(1.15,25,.31,0),(2.48,4,.86,0),(2.56,3,.58,0),(3.15,35,1,0)],3.15)
scene('plane-blast','Máy bay nổ trên không',[(0,11,1,0),(.13,4,.54,0),(.47,13,.6,0),(.94,7,.55,0),(1.46,1,.4,0)],0)
scene('plane-crash','Máy bay rơi và nổ',[(0,34,.64,0),(3.76,37,1,0),(4.35,16,.65,0),(5.4,8,.46,0)],3.76)
scene('heli-blast','Trực thăng trúng đòn và nổ',[(0,31,.6,0),(4.97,35,1,0),(5.57,4,.6,0),(6.8,12,.62,0)],4.97)
demo=[(.1,15,.9,0),(5.4,18,.88,0),(10,21,.89,0),(16,36,.92,0),(23,38,.94,0),(30.3,31,.68,0),(37,28,.54,0)]
y=combo(demo);sf.write('Demo.wav',norm(y)*.75,R,subtype='PCM_24')
for name,headers,data in [('sounds','category title scene seconds bpm key playback file',rows),('check','file peak_4x_dbfs peak_ms rms_first150_dbfs',qa),('demo','start_s file gain pan',[(t,rows[i-1][-1],v,p) for t,i,v,p in demo])]:
 with open(name+'.csv','w',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(headers.split());w.writerows(data)
html=Path('player.txt').read_text().replace('DATASET',json.dumps(rows,ensure_ascii=False)).replace('Demo.wav','Demo.wav').replace('36s','45s').replace('Sân võ','Nổ, sập và phương tiện').replace('Kho âm thanh dựng phim','Nổ, sập và phương tiện').replace('p.slice(3,6)','p.slice(3,5)').replace('đấm, gió, buồn, 047','nổ, trực thăng, xe')
Path('Nghe.html').write_text(html)
print(len(y)/R)
