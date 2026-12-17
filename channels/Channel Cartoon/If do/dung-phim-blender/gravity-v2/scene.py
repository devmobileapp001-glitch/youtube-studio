"""If do / 100K. Blender 5.3. Run with blender -b -t 6 -P scene.py -- 1 2 3 4"""
import bpy,sys,random,math
from pathlib import Path
from math import sin,cos,pi
out=Path(__file__).resolve().parent
U=random.uniform; C=random.choice
ink='241b35'
def rgb(s):
 return tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in [int(s[i:i+2],16)/255 for i in (0,2,4)])+(1,)
def layer(name,z):
 global verts,faces,colors,depth,objname
 flush()
 verts=[];faces=[];colors=[];depth=z;objname=name
def flush():
 if not globals().get('verts'):return
 m=bpy.data.meshes.new(objname);m.from_pydata(verts,[],faces);m.update()
 a=m.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
 a.data.foreach_set('color',[q for c in colors for q in c])
 m.materials.append(mat)
 o=bpy.data.objects.new(objname,m);sc.collection.objects.link(o)
 if 'Rain' in objname:
  o.keyframe_insert('location',frame=1);o.location=(6,-77,0);o.keyframe_insert('location',frame=120)
def poly(p,c,edge=0,stroke=ink):
 global depth
 if len(p)<3:return
 start=len(verts);depth-=.00065
 k=depth/1000
 if type(c)==tuple:
  a,b=map(rgb,c);ys=[y for x,y in p];lo=min(ys);r=max(ys)-lo or 1
 else:a=rgb(c)
 for x,y in p:
  verts.append(((x-500)*k,(281.25-y)*k,-depth))
  colors.append(a if type(c)!=tuple else tuple(v+(w-v)*(y-lo)/r for v,w in zip(a,b)))
 faces.append(tuple(range(start,start+len(p))))
 if edge:line(p+[p[0]],stroke,edge)
def line(p,c=ink,w=1):
 for (x,y),(u,v) in zip(p,p[1:]):
  d=math.hypot(u-x,v-y) or 1;a=(v-y)*w/d/2;b=(x-u)*w/d/2
  poly([(x+a,y+b),(x-a,y-b),(u-a,v-b),(u+a,v+b)],c)
def box(x,y,w,h,c,e=0):poly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],c,e)
def oval(x,y,w,h,c,e=0,n=24,j=0):
 poly([(x+w*cos(i*2*pi/n)*U(1-j,1+j),y+h*sin(i*2*pi/n)*U(1-j,1+j)) for i in range(n)],c,e)
def sky(night=False):
 layer('01 • Sky wash',2500)
 box(-100,-100,1200,800,('121a34','695375') if night else ('664888','ee9b97'))
 if not night:box(-100,-100,1200,540,('744f92','fa9dae'))
 for i in range(24):
  x=U(-80,1080);y=U(22,327);w=U(30,235);h=U(5,22)*(1.35-y/460)
  p=[(x+w*t/20,y+sin(t*.71)*h*.18+U(-2,2)-t*.085*h) for t in range(21)]
  p+=[(x+w*t/20,y+h*(sin(pi*t/20)**.48+U(-.16,.1))-t*.085*h) for t in range(20,-1,-1)]
  poly(p,('37405b','424665') if night else ('da859c','ffbc91'))
  poly([(x+(u-x)*.87,v-3) for u,v in p],C(['313851','2c354e']) if night else C(['b67498','c77f98','a86d96']))
def pine(x,y,h,far=False):
 shadow,mid,lit=('493451','50415b','77546a') if far else C([('29263d','343747','545344'),('25243b','343644','455047'),('312941','424049','606045')])
 box(x-h*.025,y-h*.76,h*.05,h*.78,shadow)
 for j in range(5):
  a=y-h*(.5+j*.125);w=h*(.245-j*.029);b=a+h*(.37-.028*j)
  pts=[(x,a)]
  for i in range(-10,11):
   t=i/10;pts.append((x+t*w,b-h*(abs(t)*.05+U(-.035,.04))+(i%2)*h*.034))
  poly(pts,shadow,.65)
  for sign in (-1,1):
   for t in (.9,.62,.39):
    poly([(x,a),(x+sign*w*t,b-h*U(.01,.09)),(x+sign*w*t*.52,b-h*.1),(x+sign*w*t*.75,b-h*.04),(x,b-h*.15)],mid if sign==1 else lit)
def rock(x,y,w,h):
 oval(x+7,y,w*.61,h*.085,'402f39')
 p=[(x-w*.52,y),(x-w*.46,y-h*.6),(x-w*.23,y-h*.96),(x+w*.22,y-h),(x+w*.48,y-h*.66),(x+w*.53,y-h*.12),(x+w*.3,y+h*.05)]
 poly(p,('593849','2c203b'),1.4)
 q=(x+w*.25,y-h*.69)
 poly([p[1],p[2],p[3],q],('65404f','4d3347'))
 poly([p[3],p[4],p[5],p[6],q],('432a43','281e39'))
 line([p[1],q,p[6]],'37223b',.85)
 line([p[2],p[3]],'936052',1.2)
def forest():
 sky()
 layer('02 • Valley',1850)
 for i in range(2):
  p=[(x,290+i*31+sin(x*.015+i*5)*26+U(-8,8)) for x in range(-100,1120,20)]
  poly(p+[(1120,500),(-100,500)],('a5617e','74516d') if i==0 else ('694868','4b3a56'))
 box(-90,340,1180,70,'44334d')
 for i in range(85):
  x=U(-70,1070);pine(x,381+10*sin(x*.02),U(34,85),True)
 layer('03 • Timberline',1450)
 for i in range(49):
  x=U(-70,1070);pine(x,381+9*sin(x*.02),U(48,115)+max(0,abs(x-500)-310)*.45)
 layer('04 • Clearing',1120)
 box(-100,365,1200,280,('674b40','483539'))
 for i in range(160):
  x=U(-60,1060);y=U(363,580)
  poly([(x,y),(x+U(1,50),y-2),(x+U(0,40),y+U(0,4))],C(['5a413c','6a4d3d','533c3b']))
 for x in [-10,134,720,889,980]:rock(x,U(369,392),U(88,203),U(30,75))
def cabin():
 layer('05 • Cabin and porch',1010)
 poly([(15,440),(460,466),(748,412),(580,384)],'392938')
 box(66,235,370,179,('553340','835043'),2)
 for i in range(15):
  y=241+i*11;line([(66,y),(436,y)],'402d38',1.4);line([(66,y+2),(436,y+2)],'985f4b',.9)
 poly([(436,238),(522,160),(615,260),(615,391),(436,415)],('4b3340','382637'),2)
 for i in range(12):line([(439,268+i*12),(614,266+i*10)],'2c2234',1)
 box(141,112,42,100,'6c4144',2);box(136,108,52,10,'342439',2)
 poly([(30,244),(133,135),(525,148),(437,251)],('453145','261e36'),2)
 for i in range(19):line([(42+i*20,243),(142+i*20,137+i*.6)],'594057',1)
 line([(27,244),(438,251),(525,148),(632,266)],ink,12)
 line([(27,241),(438,248),(525,145),(632,263)],'ab6550',4)
 for x in [113,340,495]:
  box(x-5,276,75,77,'382338',2);box(x,281,65,65,('fcab64','ffe3a0'),1)
  for d in (21,43):box(x+d,281,3,65,'693c39')
  box(x,310,65,4,'593339');box(x-8,349,81,5,'a26954',1)
 box(225,268,78,147,'382337',2);box(232,275,64,137,('764440','583333'),2)
 box(240,285,48,46,'e89a5c',2);oval(283,356,4,4,'ffc576')
 for j in range(3):box(51-j*7,412+j*9,399+j*13,10,'855446' if j%2==0 else '59393c',1.5)
 for x in [75,198,319,425]:box(x,249,10,161,'57343b',1.4)
 layer('06 • Maple',930)
 poly([(739,434),(790,383),(803,252),(715,152),(660,139),(719,133),(796,191),(769,44),(839,160),(948,66),(877,183),(851,269),(875,399),(939,439),(828,423)],('49303c','2b2133'),2)
 line([(752,422),(804,382),(820,214),(798,151)],'7d4541',5)
 for i in range(58):
  x=U(565,1070);y=U(-60,115)+40*sin(x*.021)
  oval(x,y,U(32,115),U(27,65),C([('ab5147','693141'),('874041','52293e'),('d76b45','773641')]),1,17,.18)
 for i in range(245):
  x=U(561,1050);y=U(0,156)
  if U(0,1)<.9:poly([(x,y),(x+10,y-4),(x+6,y+3)],C(['db7644','f29b51','973e3c']))
 oval(716,442,63,8,'322537')
 box(674,361,60,77,('97807a','685462'),2);box(663,431,82,12,'584456',2)
 for i in range(3):line([(696,378+i*10),(710,378+i*10)],'564455',2)
 for i in range(115):
  x=U(0,1040);y=U(440,578);poly([(x,y),(x+9,y-4),(x+14,y),(x+7,y+2)],C(['ce7345','aa513d','83423a']))
def city(night):
 sky(night)
 layer('02 • Distant skyline',1850)
 for j in range(2):
  x=-80
  while x<1100:
   w=U(42,110);y=U(66+j*85,260+j*18) if night else U(198+j*45,315)
   color=C(['33364e','3d425e','464760'] if not j else ['20273e','282941','262944']) if night else C(['a97082','b77d86','ac7885'] if not j else ['835f7a','96667a','946070'])
   box(x+w*.3,y-10,w*.5,16,color);box(x,y,w,365-y,(color,'444360' if night else 'c48580'))
   if night and U(0,1)>.6:line([(x+w*.5,y),(x+w*.5,y-37)],color,2);oval(x+w*.5,y-37,2,2,'ff8c76')
   for l in range(int(w/12)-1):
    for m in range(int((350-y)/15)):
     if U(0,1)<.38:box(x+7+l*12,y+7+m*15,6,8,C(['edc393','8995b4','7c869b','525977','a3a4ae'] if night else ['f6bd87','bb8a85']))
   x+=w+U(0,7)
def street():
 city(False)
 layer('03 • Avenue',1440)
 box(-70,333,1170,320,('70516a','352d4b'))
 for x in [-100,170,420,750,1130]:
  line([(738,334),(x,612)],'41344f',1.2)
 for y in [352,380,441,530]:
  box(720-(y-333)*.24,y,7+(y-333)*.08,(y-332)*.23,'e9bd94')
 for i in range(8):
  x=245+i*113
  poly([(x,487),(x+72,487),(x+68+(x-730)*.27,531),(x+(x-730)*.27,531)],'b9918c')
 poly([(-60,326),(712,333),(-60,583)],('d89d86','8a6368'),2)
 line([(-60,563),(697,333)],'503950',7)
 poly([(805,333),(1100,335),(1100,465)],'ae7d7c',2)
 layer('04 • Storefronts',1250)
 for side in [-1,1]:
  for j in reversed(range(5)):
   a=1/(1+.62*j);b=1/(1+.62*(j+1))
   def wall(t):return (751+side*870*t,333+93*t)
   def panel(t,u,y,z,c,e=1):
    x,h=wall(t);r,k=wall(u)
    poly([(x,h-y*t),(r,k-y*u),(r,k-z*u),(x,h-z*t)],c,e)
   panel(a,b,650,0,C(['855470','713f56','a96460','6b5166']))
   for row in (15,343,510):
    for col in range(5):
     d=a+(b-a)*(col+.06)/5;f=a+(b-a)*(col+.92)/5
     panel(d,f,row+139,row,('503b5d','e99872') if row>20 else ('483751','ffce88'),1.7)
     panel(d,f,row+111,row+106,'45324d',0)
   panel(a,b,260,177,'372942',2)
   panel(a,b,252,247,'eea579',0)
   panel(a,b,184,177,'ffc57e',0)
   panel(a,b,305,296,'4a3146',1)
 for x,y,k in [(611,347,.55),(544,357,.84),(421,374,1.08),(901,358,.86)]:
  poly([(x-7,y),(x+11,y),(x+91*k,y+33*k),(x+43*k,y+33*k)],"745265")
  line([(x,y),(x-4,y-111*k),(x+22,y-149*k)],'3a293b',12*k)
  line([(x,y-68*k),(x-43*k,y-135*k)],'3a293b',8*k)
  for t in range(17):
   a=U(-65,65);z=y-(176-abs(a)*.45+U(-20,31))*k
   oval(x+a*k,z,U(24,46)*k,U(23,44)*k,C([('93914a','53553e'),('778443','404239'),('8a954e','615d45')]),.9,17,.12)
   for l in range(6):line([(x+a*k+l*3,z-l),(x+a*k+l*3+5,z-l-3)],'b0ad65',1.5)
 for x,y,k in [(623,349,.46),(530,370,.72),(375,403,1.05),(935,384,.89)]:
  line([(x,y),(x,y-242*k),(x+40*k,y-242*k)],ink,4*k);oval(x+40*k,y-239*k,11*k,5*k,'ffd791',1)
 layer('05 • Noodle stand',956)
 poly([(-50,451),(274,447),(492,489),(148,508)],'433249')
 for x in [36,238]:
  oval(x,423,30,36,'251f32',2);oval(x,423,23,28,'af7460',2)
  for j in range(8):line([(x,423),(x+22*cos(j*pi/4),423+27*sin(j*pi/4))],ink,2)
 box(-22,331,301,84,('a6483b','642c39'),2)
 for j in range(12):box(j*23,336,3,74,'682f3a')
 for x in (16,257):box(x,185,9,148,'66353c',2)
 box(-25,322,320,13,'dfa068',2)
 for j in range(6):
  x=j*47-3;box(x,176,45,63,'94353d',1.6);box(x,180,45,3,'eda763')
  if j in (1,2,3,4):
   poly([(x+8,207),(x+36,207),(x+28,218),(x+17,218)],'ffd59a')
   for k in range(3):line([(x+15+k*6,203),(x+12+k*6,195)],'ffd59a',1.6)
 poly([(-60,174),(-20,116),(252,116),(307,174)],('b85244','732638'),2)
 for j in range(8):line([(j*34,118),(j*40,173)],'d4805a',2)
 box(-55,169,369,10,'382436',2)
 for x in (32,235):
  oval(x,269,19,30,('eb693a','ffd574'),2)
  for i in range(5):line([(x-17,256+i*7),(x+17,256+i*7)],'a74639',1)
  for y in (237,297):box(x-10,y,20,5,'392236',1)
 box(83,276,78,45,('ad8c81','584452'),2);oval(122,276,40,6,'e7c1a1',1)
 for j in range(4):poly([(177,295+j*5),(216,295+j*5),(206,306+j*5),(187,306+j*5)],'ffe8c4',1)
 layer('06 • Rain',720)
 for i in range(121):
  x=U(-30,1050);y=U(-150,610);line([(x,y),(x+2,y+U(9,52))],C(['d69d95','ac777a','f8d19f']),U(.35,1.05))
def dock():
 city(True)
 layer('03 • Reflections',1460)
 box(-80,344,1180,275,('484564','151d39'))
 for i in range(600):
  x=U(-60,1080);y=U(345,573);w=U(3,37)
  line([(x,y),(x+w,y+U(-1,1))],C(['dea97f','ffce8d','b58470']) if int(x)%171<16 else C(['242941','414969','6a6580','373c5e']),U(.5,2.5))
 layer('04 • Gantry',1230)
 for x,y,s in [(676,342,.59),(911,383,1.23)]:
  box(x-82*s,y-8*s,164*s,18*s,"191d31",1)
  def girder(a,b,c,d,w):line([(x+a*s,y+b*s),(x+c*s,y+d*s)],'171a30',w*s)
  for side in (-1,1):girder(side*60,0,side*18,-238,14)
  for j in range(5):girder((-1)**j*(55-8*j),-44*j,(-1)**(j+1)*(47-8*j),-44*(j+1),5)
  girder(-280,-192,84,-192,18);girder(-270,-197,0,-271,4);girder(0,-271,74,-196,4);girder(0,-270,0,-195,12)
  for g in (-212,-195):girder(g,-189,g,-105,1.6)
  girder(-216,-105,-191,-105,7)
  box(x-42*s,y-190*s,61*s,38*s,'23223b',2);box(x-39*s,y-185*s,29*s,17*s,'eda36b',2)
  oval(x,y-272*s,3,3,'fe785e')
 layer('05 • Pier nine',990)
 poly([(-80,385),(779,372),(1140,550),(1140,680),(-80,680)],('494158','242339'),2)
 for x in range(-500,1800,241):line([(578+(x-578)*.2,375),(x,597)],'1b1c31',1.8)
 for y in (401,443,519):line([(-40,y),(778+(y-372)*2,y)],'211e35',2)
 for i in range(144):
  x=U(-40,1010);y=U(422,580);line([(x,y),(x+U(1,26),y-2)],'3e4058',1.2)
 for x,y,w,h,c in [(211,394,182,96,'863d44'),(-30,405,277,136,'34516a'),(-52,269,299,147,'63364a'),(-86,473,211,165,'613747')]:
  box(x,y-h,w,h,(c,'24223b'),2)
  for j in range(1,16):
   box(x+w*j/16,y-h+7,4,h-15,'29253c');box(x+w*j/16+4,y-h+8,1,h-16,'a06460')
  poly([(x+w,y),(x+w+63,y-20),(x+w+63,y-h+12),(x+w,y-h)],'26263d',2)
  line([(x,y-h),(x+w,y-h)],'bb7060',2)
  for t in (11,32,51):line([(x+w+t,y-h+14),(x+w+t,y-22)],'111729',3)
  box(x+w-45,y-h+15,29,15,'c38d6d',1)
 for x,y in [(785,377),(885,428),(1007,492)]:
  box(x-17,y-28,34,32,'18172b',1);oval(x,y-28,22,6,'745562',2)
 for x,y,h in [(406,386,174),(742,375,136)]:
  box(x,y-h,5,h,'1b1a31');box(x-20,y-h,46,12,'191b34');box(x-17,y-h+3,40,7,'ffda94')
  for j in range(16):
   z=y+U(0,72);u=x+U(-28,28);line([(u,z),(u+U(2,25),z)],'b57961',1.2)
 layer('06 • Foreground',750)
 for x in (44,958):
  oval(x,574,92,48,'16172a',2);box(x-45,512,90,66,'171729',2);oval(x,510,59,16,'373044',2)
  for j in range(4):oval(x,529+j*8,51,9,'493643',2)

def room(arc=False):
 layer('01 • Paneling',1600)
 box(-80,-80,1160,740,('16172f','3d3356') if arc else ('392538','99583e'))
 for j in range(15):
  y=j*29;line([(-80,y),(1100,y)],'271e31',2)
  line([(-80,y+3),(1100,y+3)],'55405b' if arc else '995646',1)
 for x in (34,384,827):box(x,-66,31,480,'291f30',2)
 box(-80,388,1160,240,('34213a','212338') if arc else ('492e35','916047'))
 for x in range(-1400,2301,202):line([(520+(x-520)*.19,388),(x,650)],'241d32',1.7)
 for y in (398,420,457,523):box(-80,y,1160,2,'271b30')
 if arc:
  for x in range(-20,1100,166):box(x,50,137,5,'bc698a')
  for i in range(3):
   x=-55+i*169
   poly([(x,407),(x,263),(x+16,239),(x,105),(x+143,105),(x+147,407)],('332442','17142c'),2)
   box(x+6,111,130,35,C(['8260a7','b95774','4a8c9f']),1)
   box(x+15,158,110,80,('293256','45547a'),2)
   for j in range(24):box(x+U(21,117),U(167,228),4,4,'9daacc')
   for j in range(4):box(x+24+j*23,119,14,18,'ffcb89')
   box(x,254,146,17,'553755',2);box(x+45,303,51,39,'1e162c',2);box(x+65,311,8,19,'ff7961')
   line([(x+35,255),(x+29,236)],ink,5);oval(x+29,236,8,8,'eb545b',1)
  layer('02 • High score',1070)
  oval(768,486,231,23,'1a162c')
  box(613,450,315,36,'622041',2);box(795,81,113,374,('ac304e','421636'),2)
  box(609,60,298,105,('ed6552','802441'),3);box(625,76,264,70,'25162c',2)
  for j in range(4):
   x=663+j*52;box(x,88,29,45,'ffb05e');box(x+5,94,19,33,'352039')
  for x in range(627,905,22):oval(x,154,4,4,'ffe79d')
  box(670,165,19,39,'261930',2)
  oval(679,242,53,66,('e66150','811637'),3);oval(664,220,15,20,'f39367')
  box(642,275,76,15,'29182f',2)
  for j in range(3):box(819,338+j*15,63,5,'1e142a')
  return
 box(85,72,249,225,'392231',3);box(96,83,226,204,('694885','ef9680'))
 for j in range(11):pine(118+j*18,287,U(40,116))
 box(96,271,226,14,"363144")
 for x in (92,168,246,322):box(x,77,8,215,'352035',1)
 box(91,173,236,9,'352035',1);box(72,284,274,17,'562d32',2)
 for x in (435,852):
  box(x,203,155,12,'3a2130',2)
  for j in range(4):
   a=x+7+j*36;h=U(23,41);box(a,203-h,26,h,'804838',1);box(a-1,200-h,28,7,'361e2d');box(a+3,213-h,20,9,'d9975e')
 layer('02 • Three chairs',1250)
 def chair(x,y,s):
  for j in (-63,52):box(x+j*s,y,11*s,263*s,'542c2c',2)
  box(x-62*s,y+6*s,125*s,54*s,('af6542','6b3631'),2)
  for j in (-30,0,30):box(x+j*s,y+61*s,7*s,70*s,'70342e',1)
  box(x-72*s,y+126*s,147*s,16*s,'65322f',2)
 chair(503,231,.95);chair(760,259,.95)
 line([(486,248),(486,275)],'48222b',3);line([(505,248),(486,262),(505,276)],'48222b',3)
 layer('03 • Dinner',983)
 oval(509,482,359,43,'342132')
 for x in (259,654):box(x,365,27,156,('45202a','6e352e'),2)
 poly([(305,317),(702,317),(776,396),(185,396)],('a45736','db8650'),2)
 box(185,396,591,26,'6f3630',2)
 for x,y in [(495,341),(663,358),(325,377)]:
  oval(x-15,y+16,59,8,'6c3530')
  poly([(x-40,y-10),(x+40,y-10),(x+23,y+15),(x-23,y+15)],('fee4b6','9f6055'),2)
  oval(x,y-10,40,8,'ffcb8a',1.5);oval(x,y-10,32,5,'ba5a35')
  for d in (0,4):line([(x+4,y-9),(x+45+d,y-35+d)],'48242b',2)
 layer('04 • Lamp',902)
 box(486,-84,6,175,'22192a');oval(489,112,28,36,'ffdf97',2)
 poly([(454,73),(526,73),(568,116),(409,116)],('672f36','271829'),2)
 box(410,114,157,5,'ffb055')
 layer('05 • Near chair',720);chair(234,322,1.29)
def valley():
 sky()
 for i in range(3):
  layer('0%d • Peaks'%(2+i),2050-340*i)
  for x,y,w in ([(-45,171,390),(208,209,278),(832,159,326),(1052,146,232)] if i==0 else [(567,91,422)] if i==1 else [(-25,239,395),(180,302,311),(937,265,361)]):
   p=[(x-w,502),(x-w*.47,y+133),(x-w*.33,y+118),(x-w*.17,y+38),(x-w*.12,y+46),(x,y),(x+w*.12,y+21),(x+w*.25,y+89),(x+w*.4,y+119),(x+w,505)]
   poly(p,('925779','eb947e') if not i else ('6b4263','ba7583') if i==1 else ('473453','84506a'),.8)
   poly([p[5],p[6],p[7],p[8],p[9],(x+22,467),(x+96,y+154),(x+14,y+82)],('533855','9b6278') if i==1 else ('533450','83516b'))
   poly([p[2],p[3],p[4],p[5],p[6],p[7],(x+36,y+47),(x+52,y+83),(x,y+27),(x-49,y+88),(x-48,y+65)],('ffdfb3','d78385') if i!=2 else '996076')
   for j in range(20):
    u=U(x-w*.68,x+w*.68);v=y+abs(u-x)*.88+U(40,84)
    poly([(u,v),(u-30,v+39),(u+10,v-4)],'a46377' if i<2 else '603958')
 layer('05 • Pine ridge',1260)
 box(-100,490,1200,170,('352c42','201932'))
 for j in range(69):
  x=U(-70,1090);pine(x,530,U(40,105)+abs(x-509)*.22)
 layer('06 • Cliff lip',895)
 poly([(-99,433),(220,431),(301,443),(487,436),(653,458),(762,489),(717,511),(829,531),(873,650),(-99,650)],('785040','352039'),2)
 poly([(-99,433),(220,431),(301,443),(487,436),(653,458),(762,489),(502,506),(-99,557)],('a66b4e','633c40'),2)
 for x in (78,165,233):rock(x,456,U(75,143),U(23,62))

def industrial(lab):
 layer('01 • Concrete',1780)
 box(-100,-100,1200,800,('2d3b47','728c8b') if lab else ('181930','57516a'))
 if lab:
  for j in range(22):box(j*27-40,157,1,188,'293444')
  for j in range(8):box(-80,155+j*25,643,1,'293444')
  for j in range(8):line([(j*87,0),(j*87,160)],'283344',1.3)
  box(202,157,81,147,'252937',2)
  for j in range(4):
   x=277+j*54;box(x,166,53,51,'647781',2);box(x+7,192,4,10,'242534')
  box(54,165,141,83,'778b95',2)
  box(507,0,607,480,('523748','bf905e'))
  for j in range(7):
   x=500+71*j;box(x,156-j*12,40+j*7,147+j*36,'463542',3);box(x+5,165-j*12,29+j*7,58,'302638')
  layer('02 • Floor tiles',1500)
  box(-80,305,1200,337,('465860','728b8b'))
  for j in range(-9,14):line([(306+j*45,305),(306+j*170,629)],'344151',1.2)
  for y in [316,332,355,387,433,495,574]:line([(-70,y),(1100,y)],'344151',1.3)
  layer('03 • Observation glass',1220)
  poly([(515,243),(1100,235),(1100,558),(515,279)],('957059','413544'))
  poly([(512,48),(1100,-33),(1100,19),(512,162)],'414d5b',2)
  poly([(512,242),(1100,499),(1100,798),(512,307)],('637780','263344'),2)
  for t in [0,1,2,3,4]:
   x=512+56*t*1.48**t;w=(x-512)
   if x>1100:break
   box(x,148-w*.23,10+w*.035,97+w*.67,'40495f',2)
  line([(512,240),(1100,500)],'8e97a9',7)
  for t in range(5):line([(512,250+t*12),(1100,509+t*62)],'2c3949',1)
  layer('04 • Carts',990)
  for x,y,k in [(260,391,.73),(-91,509,1.74)]:
   oval(x+60*k,y,111*k,12*k,'344450')
   for j in [0,96]:
    box(x+j*k,y-105*k,6*k,99*k,'1e2635',1);oval(x+j*k,y-6,8*k,8*k,'202235',2)
   for m in (30,114):
    box(x-9*k,y-m*k,116*k,11*k,'295453',2);box(x-12*k,y-m*k-4,121*k,4*k,'779697',1)
   box(x+10,y-156*k,52*k,39*k,'263445',1);box(x+14,y-150*k,38*k,26*k,'326664')
   line([(x+15,y-135*k),(x+23,y-135*k),(x+26,y-144*k),(x+29,y-129*k),(x+36,y-134*k)],'add797',1)
 else:
  for x in range(-80,1120,129):
   line([(x,-20),(x,455)],'18182d',2)
   for y in range(0,460,133):
    line([(x,y),(x+129,y)],'18182d',2)
    for xx in (x+6,x+122):
     for yy in (y+6,y+126):oval(xx,yy,2,2,'777583',.8,8)
  for sign in [-1,1]:
   for j in range(5):
    x=500+sign*(225+13*j);box(x,-80,11,541,('16132a','393448'),2);box(x,0,2,451,'515067')
    for y in (101,292,374):box(x-2,y,15,7,'2f2a40',1)
   for j in range(4):
    x=500+sign*(279+62*j)
    poly([(x,0),(x+62*sign,-57),(x+62*sign,488-j*11),(x,499-j*11)],('1b1b34','353144'),1.5)
    for y in (110,273,403):line([(x,y),(x+62*sign,y-20)],'18172a',2)
  layer('02 • Observation booth',1520)
  box(343,-12,311,132,'27263f',3);box(355,-6,287,107,('233b5a','6082a2'),2)
  for x in (362,388,572):poly([(x,0),(x+13,0),(x+72,95),(x+57,95)],'7996ae')
  box(453,85,80,24,'18162c',2);box(462,90,63,11,'eef2ff')
  for x in [354,565]:
   box(x,125,91,19,'201f2e',1)
   for j in range(4):poly([(x+j*21,143),(x+j*21+13,125),(x+j*21+24,125),(x+j*21+11,143)],'ab7631')
  layer('03 • Dial',1300)
  box(432,127,133,127,'29243c',2)
  for r,c in [(57,'9e6026'),(49,'553022'),(46,('ffdc86','a57637'))]:oval(499,182,r,r,c,2,64)
  for j in range(23):
   a=.7+j*.22;line([(499+40*cos(a),182+40*sin(a)),(499+33*cos(a),182+33*sin(a))],ink,1.3)
  line([(499,182),(493,145)],ink,2);oval(499,182,4,4,ink)
  layer('04 • Floor rings',1080)
  box(-65,448,1180,193,('514051','976d62'))
  line([(-60,458),(1100,458)],'302437',5)
  for r in (80,173,304,449):
   line([(484+r*cos(j*pi/50),510+r*.134*sin(j*pi/50)) for j in range(101)],'b1887b',1.6)
 layer('05 • Scuffs',940)
 for j in range(830):
  x=U(-35,1050);y=U(0,562);w=U(.5,4)
  if 333<x<677 and y<244:continue
  poly([(x,y),(x+w,y-w*.4),(x+w*.6,y+w*.56)],C(['726774','26273a','94818a']))

def make(i):
 global sc,mat,verts
 bpy.ops.wm.read_factory_settings(use_empty=True)
 sc=bpy.context.scene;verts=[];random.seed(i+154)
 sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0
 sc.view_settings.view_transform='Standard';sc.render.resolution_x=1920;sc.render.resolution_y=1080
 sc.render.resolution_percentage=100
 mat=bpy.data.materials.new('Ink • paper grain');mat.use_nodes=True
 nd=mat.node_tree.nodes;L=mat.node_tree.links.new
 a=nd.new('ShaderNodeVertexColor');a.layer_name='Paint'
 em=nd.new('ShaderNodeEmission');L(a.outputs[0],em.inputs[0]);L(em.outputs[0],nd.get('Material Output').inputs[0])
 tc=nd.new('ShaderNodeTexCoord');noise=nd.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=900
 L(tc.outputs['Window'],noise.inputs[0])
 dist=nd.new('ShaderNodeVectorMath');dist.operation='DISTANCE';dist.inputs[1].default_value=(.5,.5,0);L(tc.outputs['Window'],dist.inputs[0])
 def mathnode(op,a,b):
  m=nd.new('ShaderNodeMath');m.operation=op;L(a,m.inputs[0])
  if type(b)==float:m.inputs[1].default_value=b
  else:L(b,m.inputs[1])
  return m.outputs[0]
 brightness=mathnode('SUBTRACT',mathnode('ADD',mathnode('MULTIPLY',noise.outputs[0],.43),.94),mathnode('MULTIPLY',dist.outputs[1],.63))
 L(brightness,em.inputs[1])
 wash=a.outputs[0]
 for x,y,r,opacity,tint in {8:[(.50,.67,.18,.27,"ffc85d"),(.68,.25,.39,.48,"f69b54"),(.37,.17,.26,.16,"9b91ff")],9:[(.74,.59,.33,.42,"ffc069"),(.27,.32,.36,.12,"80e5ff")],1:[(.3,.51,.44,.14,'fd927e')],2:[(.18,.45,.22,.22,'ffb55c'),(.78,.77,.44,.09,'ff843c')],3:[(.69,.56,.51,.26,'ffb087'),(.09,.5,.27,.16,'ffae49')],4:[(.408,.61,.115,.43,'ffd98c'),(.742,.565,.09,.32,'ffce8a'),(.65,.45,.49,.09,'6f89c8')],5:[(.49,.79,.37,.42,'ffad58'),(.22,.66,.24,.14,'a6afff')],6:[(.46,.76,.52,.14,'ffa881')],7:[(.745,.79,.33,.21,'ff554d'),(.22,.54,.25,.16,'647aff')]}[i]:
  d=nd.new('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=(x,y,0);L(tc.outputs['Window'],d.inputs[0])
  f=mathnode('MAXIMUM',mathnode('ADD',mathnode('MULTIPLY',d.outputs[1],-1./r),1.),0.)
  mix=nd.new('ShaderNodeMixRGB');mix.blend_type='SCREEN';mix.inputs[2].default_value=rgb(tint)
  L(wash,mix.inputs[1]);L(mathnode('MULTIPLY',mathnode('MULTIPLY',f,f),opacity),mix.inputs[0]);wash=mix.outputs[0]
 L(wash,em.inputs[0])
 bpy.ops.object.camera_add(location=(0,0,0));cam=sc.camera=bpy.context.object;cam.data.lens=36;cam.data.clip_end=5000
 cam.data.clip_start=10;sc.frame_end=120;sc.render.fps=30
 cam.keyframe_insert('location',frame=1);cam.location=(26,3,-54);cam.keyframe_insert('location',frame=120);sc.frame_set(1)
 if i<=2:
  forest()
  if i==2:cabin()
  else:
   layer('05 • Training stone',990);rock(175,397,238,106);rock(768,398,185,68)
   oval(398,442,42,6,'352339')
   oval(398,423,27,20,('c2833c','724029'),2);box(369,428,58,10,'41293a',2);box(394,394,8,10,'674038',1)
  layer('07 • Near rocks',710)
  for x in [-34,34,951,1063]:rock(x,585,U(145,277),U(66,138))
 elif i==3:street()
 elif i==4:dock()
 elif i==6:valley()
 elif i>7:industrial(i==9)
 else:room(i==7)
 flush()
 name=['','01-ridge','02-cabin','03-street','04-harbor','05-dinner','06-summit','07-arcade','08-gravity','09-lab'][i]
 sc.render.filepath=str(out/(name+'.png'));sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB'
 sc.render.use_file_extension=True;bpy.context.preferences.filepaths.save_version=0
 for ar in bpy.context.screen.areas:
  if ar.type=='VIEW_3D':
   ar.spaces.active.region_3d.view_perspective='CAMERA';ar.spaces.active.overlay.show_overlays=False;ar.spaces.active.shading.color_type='VERTEX'
 bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
 bpy.ops.render.render(write_still=True)
 if "--preview" in sys.argv:
  sc.render.resolution_percentage=50;sc.cycles.samples=2;sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=94
  for frame in range(1,121,4):
   sc.frame_set(frame);sc.render.filepath='/tmp/ifdoref14/seq/%04d.jpg'%((i-1)*30+frame//4)
   bpy.ops.render.render(write_still=True)
for number in sys.argv[sys.argv.index('--')+1:]:
 if number.isdigit():make(int(number))
