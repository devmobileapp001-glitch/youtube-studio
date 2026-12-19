# ngày 2026-12-17 | loại DSP | nguồn If Kungfu | tags audio | tóm tắt Tổng hợp hiệu ứng
exec(open('build.py').read().split('# title,')[0])
rows=json.load(open('scores.json'))
def fx(title,x,use=None,d=0):save(g,title,use or hint,x,depth=d)
g='03 Piano rời';hint='Chấm câu thoại hoặc ghép giai điệu'
for m in range(60,73):fx('Nốt '+'C Db D Eb E F Gb G Ab A Bb B'.split()[m%12]+str(m//12-1),note(m,'keys',3.6),d=1.5)
for name,notes,step in [('Vỡ lẽ',[60,64,67,74],.095),('Tin buồn',[57,60,64,71],.026),('Ký ức',[76,71,67,62],.35),('Bất an',[38,45,51,52],.05),('Phép màu',[60,67,74,79,84],.145),('Khép lại',[48,55,64,67,72],.04)]:
 y=T(5)*0
 for i,m in enumerate(notes):put(y,note(m,'keys',3.5),step*i)
 fx(name,y,'Nhấn khoảnh khắc '+name.lower(),1.7)
def hit(f,b,h,d):
 t=T(d);return fall(t,f,b,.023,d*.135)+noise(t,100,h)*E(-t/(d*.09))*.55+noise(t,1900,10000)*E(-t/.009)*.34
def seq(parts,end=.05):
 y=T(max(s+len(x)/R for s,x,v in parts)+end)*0
 for s,x,v in parts:put(y,x,s,v)
 return y
g='04 Võ thuật';hint='Đặt đầu tiếng tại khung va chạm'
for name,f,b,h,d in [('Đấm nhanh',105,190,1800,.27),('Đấm bụng',61,140,470,.48),('Đấm móc',84,260,1250,.36),('Đấm thép',52,320,3000,.64),('Tát',210,410,7300,.18),('Đá ngang',76,150,950,.43),('Đá xoay',55,260,1950,.56),('Lên gối',89,120,460,.34),('Chặn đòn',162,240,2600,.22),('Chưởng lực',43,330,850,1.1),('Tiếp đất',71,62,530,.55),('Ngã sàn',49,84,710,.84)]:
 fx(name,hit(f,b,h,d),d=.58)
fx('Liên hoàn ba đấm',seq([(0,hit(114,200,1700,.26),1),(.17,hit(95,180,950,.3),1),(.46,hit(57,290,2000,.68),1.25)]),'Ba điểm chạm ở 0 / 0,17 / 0,46 giây',.65)
g='05 Chuyển động';hint='Căn giữa tiếng vào lúc chuyển động nhanh nhất'
def swoosh(d,f):
 t=T(d);u=t/d
 return (noise(t,f,f*3)*(1-u)+noise(t,f*.38,f)*u+noise(t,3000,11000)*.12)*np.sin(pi*u)**3
for name,d,f in [('Vung tay',.16,560),('Né đòn',.23,890),('Vung chân',.34,310),('Quét gậy',.47,520),('Chém kiếm',.29,1600),('Phi tiêu',.14,2650),('Lướt sát đất',.68,170),('Áo choàng',.64,940),('Lia máy',.52,440),('Chuyển cảnh chậm',1.45,240),('Vút qua trái phải',.85,720)]:
 x=swoosh(d,f)
 if name.startswith('Vút'):x=np.stack([x*np.linspace(1,.05,len(x)),x*np.linspace(.05,1,len(x))],1)
 fx(name,x)
def metal(f,d):
 t=T(d);return sum(tone(t,f*r,d/(4+r),.0004)/r**.55 for r in [1,1.47,2.14,3.66,5.04])+noise(t,850,9300)*E(-t/.018)*.52
g='06 Vũ khí';hint='Khớp lúc lưỡi kiếm hoặc gậy chạm nhau'
for n,f,d in [('Kiếm giao nhau',987,1.8),('Đỡ bằng khiên',373,1.1),('Đao nặng',615,2.1),('Chuông võ đài',802,3),('Cồng khai trận',127,5),('Dao rơi',1466,.65)]:
 fx(n,metal(f,d),d=1)
fx('Rút kiếm',seq([(0,swoosh(.48,2550),.62),(.22,metal(1230,1.3),.7)]),'Bắt đầu lúc rút kiếm')
def scatter(d,count,mode):
 y=T(d)*0
 for _ in range(count):
  s=U(0,1)**1.6;f=U(1,2)
  x=metal(1460*f,.32) if mode==1 else hit(f*(80 if mode==0 else 360),120,U(600,4300),U(.05,.19))
  put(y,x,s*(d-.34),U(.15,.8)*(1-s*.8))
 return y
fx('Gậy gỗ',hit(420,85,2200,.125)+tone(T(.125),736,.025),d=.4)
fx('Xích sắt',scatter(1.25,15,1),'Vung xích')
g='07 Nổ và đổ vỡ';hint='Căn tiếng đầu với ánh chớp hoặc điểm phá vỡ'
for n,d,f,h in [('Pháo nhỏ',.43,123,5000),('Súng ngắn',.73,94,8500),('Nổ gần',2.2,47,3000),('Nổ lớn',4,38,1560),('Nổ xa',5,42,380),('Sấm rền',6,34,290),('Động đất',7,41,164)]:
 t=T(d);u=t/d
 x=noise(t,32,155)*(.8+.35*sin(37*t)+.15*sin(89*t))*E(-5*u)+noise(t,150,h)*E(-13*u)+fall(t,f,125,.035,d*.09)
 if d>=6:x=x*np.minimum(1,t*.9)+.42*noise(t,55,h)*np.sin(pi*u)**2
 fx(n,np.tanh(.86*x),d=min(d,1.7))
for n,i in [('Đá vụn',0),('Kính vỡ',1),('Gỗ gãy',2),('Tường sập',0)]:
 fx(n,seq([(0,hit(63,220,2300,.59),.83),(.02,scatter(2.7 if n=='Tường sập' else 1.4,48 if i!=2 else 16,i),1)]),d=.85)
g='08 Sinh hoạt';hint='Căn gót chân với nền hoặc tay với đạo cụ'
for n,f,h in [('Sàn gỗ',152,780),('Đường đá',211,2900),('Đất mềm',86,480),('Cỏ khô',128,6500)]:
 def step():return seq([(0,hit(f*U(.91,1.08),45,h,.22),.55),(.064,hit(112,31,h,.15),.24),(.02,swoosh(.18,h*.43),.21)])
 fx('Bước '+n.lower(),step())
 fx('Chạy '+n.lower(),seq([(j*.235,step(),U(.76,1)) for j in range(6)]),'Sáu bước chạy cách nhau 235 ms')
for n,f,h,d in [('Cửa đóng',69,550,.78),('Khóa bật',850,6200,.07),('Gõ bàn',245,850,.16),('Bấm nút',623,5600,.055),('Rơi túi',82,962,.43)]:
 fx(n,hit(f,35,h,d),d=.35)
fx('Gõ cửa',seq([(s,hit(179,52,670,.19),v) for s,v in [(0,.8),(.21,1),(.49,.88)]]),d=.6)
fx('Lật giấy',swoosh(.33,2350))
fx('Vải sột soạt',seq([(0,swoosh(.27,1260),1),(.2,swoosh(.43,965),.7)]))
g='09 Kịch tính';hint='Dùng trước cú cắt hoặc khi phát hiện nguy hiểm'
for d in [1,2,4,8]:
 t=T(d);u=t/d
 fx(f'Dâng cao {d}s',(noise(t,290,6200)*.47+sin(2*pi*(87*t+510*t*u))+sin(2*pi*(174*t+1026*t*u))*.38)*u**2,'Đặt cuối file ngay trước cao trào')
fx('Hút ngược',hit(58,200,1450,1.45)[::-1])
fx('Tim đập',seq([(i*.79+s,hit(f,49,250,.29),v) for i in range(5) for s,f,v in [(0,57,1),(.154,76,.6)]]))
fx('Đồng hồ',seq([(i*.5,hit(850+320*(i%2),15,4100,.08),.8) for i in range(10)]))
t=T(3)
fx('Trầm rơi',fall(t,33,122,.33,.85),'Đặt tại khoảnh khắc sốc')
fx('Điềm dữ',sum(tone(t,f,.76,.06) for f in [55,82,111,116,165,233])+.35*noise(t,54,400)*E(-t),d=1.3)
fx('Ù tai',tone(t,3160,1.1,.06)+.16*noise(t,200,2800)*E(-t/.65),'Sau tiếng nổ, hạ nhỏ khi phối')
g='10 Hài và tín hiệu';hint='Căn với biểu cảm, chữ bật lên hoặc thay đổi điểm số'
for n,ns in [('Nảy điểm',[880,1320]),('Thành công',[523,659,784,1047]),('Thất bại',[370,349,294,220]),('Cảnh báo',[880,880,880]),('Thắc mắc',[440,622]),('Lấp lánh',[1320,1760,2093,2637,3520]),('Mở khóa',[659,988,1318]),('Đếm ngược',[523,523,523,1046])]:
 fx(n,seq([(i*(1 if n=='Đếm ngược' else .14),tone(T(.72),f,.13,.005)+.27*tone(T(.72),2*f,.08,.005),1) for i,f in enumerate(ns)]))
t=T(.86)
fx('Lò xo',sin(2*pi*315*t+18*sin(2*pi*12*t)*E(-t*4))*E(-t*4))
fx('Trượt ngã',sin(2*pi*(960*t-475*t*t))*sin(pi*t/.86)**2)
fx('Bong bóng',fall(T(.18),1120,-860,.028,.046))
fx('Khựng lại',swoosh(.36,780)*sin(2*pi*(51*T(.36)+237*T(.36)**2)))
g='11 Nội lực';hint='Đồng bộ với ánh sáng hoặc luồng khí'
for n,m in [('Tụ khí',0),('Bùng sức mạnh',1),('Khiên năng lượng',2),('Dịch chuyển',3),('Đạn khí',4),('Hồi phục',5)]:
 t=T([3,2.4,3.6,.86,.73,3.3][m]);u=t/t[-1]
 x=[lambda:sin(2*pi*(80*t+40*t*t))*(.7+.3*sin(45*t))*u**1.5,lambda:fall(t,48,340,.16,.56),lambda:sin(2*pi*146*t+3*sin(63*t))*sin(pi*u),lambda:sin(2*pi*(1340*t-1310*t*t))*sin(pi*u),lambda:fall(t,75,1200,.095,.15),lambda:sum(sin(2*pi*f*t) for f in [523,659,784,988])*sin(pi*u)*.33][m]()
 fx(n,x+.4*swoosh(len(t)/R,235 if m<3 else 860),d=.74)
g='12 Môi trường'
for i,n in enumerate(['Phòng yên tĩnh','Gió trên núi','Mưa đều','Bờ biển','Lửa trại','Rừng đêm','Phố xa','Suối chảy','Sân chim buổi sáng']):
 t=T(24)
 def bed():
  a=sin(2*pi*t/8+U(0,1));b=sin(2*pi*t/3+U(0,2))
  x=noise(t,52,230)*.09
  if i==0:x+=.03*sin(2*pi*100*t)+noise(t,280,2100)*.026
  if i==1:x+=noise(t,105,770)*(.34+.21*a+.09*b)
  if i==2:x+=noise(t,410,9600)*.43+noise(t,180,850)*.35
  if i==3:x+=noise(t,135,1100)*(.45+.27*a)+noise(t,1600,6700)*(.12+.1*sin(pi*t/4-.9))
  if i==4:x+=noise(t,120,650)*.24
  if i==6:x+=noise(t,100,590)*.16+noise(t,580,2250)*(.12+.08*a)
  if i==7:x+=noise(t,430,3600)*.26
  if i in [5,8]:x+=noise(t,490,2800)*.037
  for _ in range([0,0,650,0,240,96,7,490,25][i]):
   s=U(0,24)
   if i in [2,4]:z=noise(T(.05),900,8200)*E(-T(.05)*U(120,500))
   if i==5:
    q=T(.36);z=sin(2*pi*U(3640,4220)*q)*sin(pi*q/.36)**2*sin(2*pi*8*q)**8
   if i==6:z=swoosh(3,320)*.35
   if i==7:z=fall(T(.14),U(900,2400),-420,.026,.026)
   if i==8:
    q=T(.28);z=sin(2*pi*(U(1600,3400)*q+U(-1300,2400)*q*q)+4*sin(51*q))*sin(pi*q/.28)**2
   put(x,z,s,U(.18,.97))
  return x
 x=np.stack([bed(),bed()],1)
 x[:480]*=np.linspace(0,1,480)[:,None];x[-480:]*=np.linspace(1,0,480)[:,None]
 save(g,n,'Lót dưới thoại · lặp cả file',x,loop=True,peak=.28)
json.dump(rows,open('sounds.json','w'),ensure_ascii=False)
with open('sounds.csv','w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow('category title scene seconds bpm key playback file'.split());w.writerows(rows)
