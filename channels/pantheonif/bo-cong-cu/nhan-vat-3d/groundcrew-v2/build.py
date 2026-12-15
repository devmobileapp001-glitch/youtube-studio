import bpy,sys,os
from math import *
from mathutils import Vector as V
from pathlib import Path
out=Path(__file__).resolve().parent
root=Path('/Users/user/youtube-studio')
sys.path.insert(0,str(root/'.agents/skills/tao-nhan-vat-3d2d/scripts'))
import char_factory as c
bpy.ops.wm.open_mainfile(filepath=c.VOSI_MASTER_BLEND,load_ui=False,use_scripts=False)
old=list(bpy.data.objects)
sc=bpy.context.scene
sc.render.engine='BLENDER_EEVEE';sc.eevee.taa_render_samples=8
sc.render.film_transparent=True;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.render.resolution_percentage=100;sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=0
sc.frame_start=1;sc.frame_end=97;sc.render.fps=24;sc.frame_set(1)
def mat(n,a,b=None,h=None):
 rgb=lambda x:tuple(bytes.fromhex(x))
 m=c.make_toon_mat('GroundCrew '+n,rgb(a),rgb(b or a),rgb(h or a),rim_fac=.036)
 m.diffuse_color=(*[i/255 for i in rgb(a)],1)
 return m
cfg='GroundCrew wool m e7aa76 31212a e36426 e36426 24314a 364359 322b26 .99 .14 1'
name,style,sex,tone,hc,tc,sl,ac,pc,sh,scale,jaw,eye=cfg.split()
scale,jaw,eye=map(float,(scale,jaw,eye))
girl=sex=='f';skirt=name in ('Cleo','StudentB');tee=name.startswith('Tee') or name.endswith('Gym') or name=='MomApron'
def tint(col,k):return bytes(min(255,int(x*k)) for x in bytes.fromhex(col)).hex()
def paint(n,col):return mat(n,col,tint(col,.78),tint(col,1.1))
skin=mat('Skin',tone,tint(tone,.87),tint(tone,1.045));dark=mat('Ink','241f32');cream=paint('Cream','fff3e5');white=mat('Glint','fffdf5')
hair=paint('Hair',hc);lock=paint('Strands',tint(hc,1.23));gloss=paint('Silk',tint(hc,1.67))
coat=paint('Top',tc);trouser=paint('Legs',pc);orange=paint('Contrast',ac);sole=paint('Sole',tint(sh,.64));pink=paint('Flush',tint(tone,.83))
shoe=paint('Shoes',sh);sleeve=paint('Sleeves',sl);cuff=cream if skirt else paint('Trim',tint(sl,.8));gold=paint('Honey Gold','ffcc5e')
sx=.89
rig,j=c.build_apose_armature('ProRig_GroundCrew',sx,1)
hands={}
for s,t in [(-1,'R'),(1,'L')]:
 hands[s]=c.clone_vosi_hand_apose(bpy.data.objects['HandRig_'+t],'GroundCrew',s,rig,j,(1.055 if girl else 1.18),skin,-18*s)
 hands[s].data.pose_position='POSE'
bpy.data.batch_remove(ids=old)
sc.world=bpy.data.worlds.new('Paper');sc.world.color=(.13,)*3
def part(n,o,m,b='Head',i=.004):
 bpy.context.view_layer.update()
 return c.put_part(n,o,m,rig,b,i)
def ball(n,p,r,m,b='Head',i=0,rot=0):
 o=c.raw_sphere(p,r);o.rotation_euler.z=rot
 return part(n,o,m,b,i)
def loft(n,rows,m,b,i=.004):return part(n,c.raw_loft(rows,48),m,b,i)
def line(n,pts,w,m=dark,b='Head'):
 d=bpy.data.curves.new(n,'CURVE');d.dimensions='3D';d.bevel_depth=w;d.bevel_resolution=3;d.use_fill_caps=True
 a=d.splines.new('POLY');a.points.add(len(pts)-1)
 for k,p in enumerate(pts):a.points[k].co=(*p,1)
 o=bpy.data.objects.new(n,d);sc.collection.objects.link(o);d.materials.append(m);c.bind_bone(o,rig,b)
def flex(n,rows,m,bones,z,w):
 o=c.raw_loft(rows,40);o.name=n;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 gs=[o.vertex_groups.new(name=b) for b in bones]
 for v in o.data.vertices:
  t=min(1,max(0,.5+(v.co.z-z)/w));t=t*t*(3-2*t)
  for g,a in zip(gs,[1-t,t]):g.add([v.index],a,'REPLACE')
 o.parent=rig;md=o.modifiers.new('Bend','ARMATURE');md.object=rig;md.use_deform_preserve_volume=True;c.add_ink(o,.005)
C='Chest'
ball('Neck',(0,0,1.48),(.079,.076,.1),skin,'Neck',.004)
loft('Top',[(0,0,z,x,y) for z,x,y in [(.846,.18,.126),(.907,.198,.146),(1.05,.16 if girl else .191,.134),(1.27,.191 if girl else .211,.148),(1.37,.20,.134),(1.411,.166,.113),(1.442,.099,.088)]],coat,C,.005)
def band(n,z,w,x,y,m,b=C):
 loft(n,[(0,0,z+d,x,y) for d in [-w,w]],m,b,.001)
band('Collar',1.433,.017,.111,.1,cream if skirt else cuff)
if skirt:
 loft('Pleats',[(0,0,z,x,y,.032,20) for z,x,y in [(.672,.243,.187),(.684,.245,.188),(.938,.189,.149),(1.008,.173,.145)]],orange,'Pelvis',.004)
 band('Waist',1.002,.019,.185,.151,cuff,'Pelvis')
 for k in range(15):
  a=2*pi*k/15
  line('Pleat',[(r*sin(a),-h*cos(a),z) for r,h,z in [(.248,.191,.68),(.182,.149,.993)]],.002,dark,'Pelvis')
if name in ['Cleo','Agent','Pilot','Dad','Grandma','Busker','Tanner','Traveler','GroundCrew','Kid']:
 width=.009
 if name in ['Dad','Grandma','Busker']:width=.053
 line('Seam',[(0,-y,z) for z,y in [(1.01 if skirt else .86,.14),(1.05,.136),(1.27,.149),(1.37,.136),(1.425,.099)]],width,orange if name in ['Dad','Grandma'] else cuff,C)
 for z,y in [(1.076,.145),(1.19,.15),(1.31,.149)]:
  ball('Button',(0,-y-width,z),(.012,.007,.012),gold if name=='Pilot' else cream,C,.001)
if name in ['Agent','Pilot','Tanner','Traveler','Cleo']:
 for s in (-1,1):
  ball('Collar',(s*.057,-.119,1.389),(.061,.024,.038),cream,C,.002,s*.38)
if name in ['Agent','Pilot']:
 line('Tie',[(0,-.165,1.39),(0,-.17,1.19)],.022,orange if name=='Agent' else dark,C)
 for s in (-1,1):ball('Epaulette',(s*.182,0,1.415),(.068,.077,.014),gold,C,.002)
 ball('Badge',(-.105,-.135,1.26),(.044,.009,.014),gold,C,.002,-.35)
if name=='Max':
 ball('Hood',(0,.106,1.349),(.237,.117,.136),cuff,C,.004)
 for s in (-1,1):
  line('Cord',[(s*.05,-.122,1.402),(s*.055,-.154,1.30),(s*.061,-.157,1.20+.023*s)],.006,cream,C)
 ball('Pouch',(0,-.12,1.014),(.148,.035,.08),cuff,C,.003)
if name in ['Vendor','MomApron']:
 apron=orange if name=='MomApron' else paint('Apron','2e593b')
 for s in (-1,1):line('Bibs',[(s*.084,-.075,1.43),(s*.097,-.145,1.25)],.015,apron,C)
 loft('Apron',[(0,-.096,z,x,.077) for z,x in [(.77,.198),(1.048,.17),(1.28,.128)]],apron,C,.004)
 ball('Pocket',(0,-.163,.956),(.108,.025,.054),cream,C,.002)
if name in ['GroundCrew','Commuter','Kid','StudentC'] or name.endswith('Gym'):
 for z in ([.98,1.22] if name!='Kid' else [.932,1.04,1.15,1.26]):
  band('Stripe',z,.015 if name!='Kid' else .005,.207,.15,cream if name=='GroundCrew' else cuff if name=='Kid' else orange)
if name=='Traveler':line('Strap',[(-.135,-.091,1.406),(0,-.17,1.165),(.162,-.105,.885)],.023,orange,C)
if name=='Busker':
 scarf=paint('Scarf','d95344')
 band('Scarf',1.414,.047,.167,.147,scarf)
 line('Knit',[(0,-.165,1.394),(.09,-.147,1.162)],.043,scarf,C)
for s,t in [(-1,'R'),(1,'L')]:
 x=.132*sx*s;ft='Foot.'+t;fa='Forearm.'+t
 flex('Denim '+t,[(x,y,z,r,r*1.09) for z,y,r in [(.132,0,.066),(.19,0,.072),(.22,0,.066),(.46,-.017,.079),(.5,-.018,.077),(.55,-.015,.08),(.77,0,.09),(.89,0,.088)]],trouser,['Shin.'+t,'Thigh.'+t],.50,.16)
 loft('Sneaker',[(x,y,z,r,h) for z,y,r,h in [(.027,-.05,.096,.15),(.06,-.05,.096,.15),(.096,-.05,.088,.14),(.125,-.024,.078,.107),(.164,0,.078,.084)]],shoe,ft,.005)
 loft('Outsole',[(x,-.05,z,r,h) for z,r,h in [(.006,.091,.142),(.016,.098,.151),(.04,.098,.151)]],sole,ft,.004)
 for k in range(3):line('Lace',[(x+a,-.155+.017*k+.012*abs(a)/.046,.113+.012*k-.012*abs(a)/.046) for a in [-.046,0,.046]],.006,white,ft)
 ball('Tab',(x+s*.077,.02,.121),(.007,.031,.016),orange,ft)
 flex('Sleeve '+t,[(s*u*sx,y,z,r,r) for z,u,y,r in [(.935,.434,-.01,.052),(.98,.415,-.004,.067),(1.09,.37,.009,.069),(1.14,.35,.015,.071),(1.19,.32,.011,.077),(1.31,.25,.002,.09),(1.35,.231,0,.088),(1.39,.226,0,.073),(1.417,.224,0,.048),(1.43,.22,0,.013)]],sleeve,[fa,'UpperArm.'+t],1.14,.18)
 for z,w,r,m in [(.94,.031,.062,cuff),(.954,.006,.064,sleeve)]:
  loft('Cuff',[(s*(.44*sx-.36*(a-.92)),-.01,a,r,r) for a in [z-w,z+w]],m if not tee else skin,fa,.002 if m==orange else 0)
 if tee:
  o=bpy.data.objects['Sleeve '+t];o.data.materials.append(skin)
  for poly in o.data.polygons:
   if poly.center.z<1.19:poly.material_index=2
def surface(n,rings,m,i=0):
 N=len(rings[0]);fs=[]
 for a in range(len(rings)-1):
  for b in range(N):
   u=a*N+b;v=a*N+(b+1)%N;fs.append((u,v,v+N,u+N))
 fs.extend([list(reversed(range(N))),list(range(len(rings)*N-N,len(rings)*N))])
 d=bpy.data.meshes.new(n);d.from_pydata(sum(rings,[]),[],fs);d.update()
 o=bpy.data.objects.new(n,d);sc.collection.objects.link(o);part(n,o,m,'Head',i)
peach=skin
next(n for n in peach.node_tree.nodes if n.type=='VALTORGB').color_ramp.elements[1].position=.122
def shape(z):
 t=(z-1.716)/.251
 r=sqrt(max(.000001,1-t*t))
 q=max(0,-t)
 return .246*r*(1-jaw*q**1.65),.232*r,-.073*q**2
def detail(x,z):
 def g(a,b,c):return exp(-(x/a)**2-((z-b)/c)**2)
 return (.016 if girl else .023)*g(.022,1.661,.018)+.012*g(.016,1.688,.046)+.005*g(.042,1.598,.035)-.006*exp(-((abs(x)-.086)/.06)**2-((z-1.72)/.044)**2)
def face(x,z):
 w,h,y=shape(z)
 return y-h*sqrt(max(0,1-(x/w)**2))-detail(x,z)
rings=[]
for k in range(119):
 z=1.716-.25098*cos(pi*k/118);w,h,y=shape(z)
 rings.append([(w*sin(a),y-h*cos(a)-(detail(w*sin(a),z) if cos(a)>0 else 0),z) for a in (2*pi*i/152 for i in range(152))])
surface('Sculpt',rings,peach,.0038)
for s in (-1,1):
 ball('Ear',(s*.238,-.015,1.678),(.037,.033,.051),peach,'Head',.0035)
 ball('Ear tint',(s*.248,-.042,1.681),(.016,.007,.026),pink)
 ball('Ear fold',(s*.243,-.049,1.669),(.012,.003,.013),peach)
def patch(n,m,fn,depth,N=48,M=8):
 vs=[];fs=[]
 for k in range(N+1):
  for l in range(M+1):
   x,z=fn(k/N,l/M)
   vs.append((x,face(x,z)-depth,z))
   if k*l:
    a=len(vs)-1;fs.append((a-M-2,a-1,a,a-M-1))
 d=bpy.data.meshes.new(n);d.from_pydata(vs,[],fs);d.update()
 if sum(p.normal.y for p in d.polygons)>0:d.flip_normals()
 o=bpy.data.objects.new(n,d);sc.collection.objects.link(o);part(n,o,m,'Head',0)
def oval(n,x,z,w,h,m,d):
 patch(n,m,lambda u,v:(x+w*cos(pi*u),z+h*sin(pi*u)*(2*v-1)),d,36,12)
def brush(n,fn,w,m,d):
 patch(n,m,lambda u,v:(fn(u)[0],fn(u)[1]+(v-.5)*w(u)),d,40,2)
umber=mat('Umber','673d40');honey=mat('Honey','b77346');copper=mat('Copper','f5b66d');rose=mat('Rose','f7ad94');shade=mat('Lash shade','d8c2bf');lip=mat('Lip','bd6c5c')
for s in (-1,1):
 def lid(u,top):
  return (s*(.037+.106*u),1.711+.008*u+(.030*eye if top else -.023*eye)*sin(pi*u)**.72)
 patch('Sclera',white,lambda u,v:(lid(u,1)[0],lid(u,0)[1]*(1-v)+lid(u,1)[1]*v),.0014)
 patch('Lid shadow',shade,lambda u,v:(lid(u,1)[0],lid(u,1)[1]-.012*v*sin(pi*u)),.0021)
 x=s*(.083 if girl else .086)
 oval('Limbus',x,1.719,.028*eye,.029*eye,dark,.003)
 oval('Coffee',x,1.718,.024*eye,.025*eye,umber,.0038)
 oval('Amber',x,1.709,.021,.014,honey,.0045)
 oval('Light',x,1.704,.015,.007,copper,.0051)
 oval('Pupil',x,1.722,.0175*eye,.021*eye,dark,.0057)
 oval('Catchlight',x-.011,1.729,.007,.0075,white,.0064)
 oval('Spark',x+.013,1.711,.0036,.0036,white,.0064)
 brush('Upper lid',lambda u:lid(u,1),lambda u:.013*sin(pi*u)**.45*(.56+.94*u),dark,.007)
 brush('Lower lid',lambda u:lid(u,0),lambda u:.0035*sin(pi*u)**.55,dark,.003)
 brush('Crease',lambda u:(s*(.052+.078*u),1.744+.015*sin(pi*u*.91)),lambda u:.003*sin(pi*u),lip,.002)
 brush('Brow',lambda u:(s*(.033+.115*u),1.771+.018*sin(pi*u*.94)+.003*u),lambda u:(.012 if girl else .019)*(1-u**2)*min(1,(u*8)**.5),dark,.002)
 for a in range(3):
  brush('Blush',lambda u:(s*(.116+.013*a+.007*u),1.66+.011*u+.003*a),lambda u:.0035*sin(pi*u)**.5,rose,.0018)
brush('Nose',lambda u:(-.013+.026*u,1.655-.006*sin(pi*u)+.002*u),lambda u:.004*sin(pi*u)**.7,lip,.0016)
oval('Nose glint',.004,1.668,.005,.0028,white,.0017)
brush('Smile',lambda u:(-.051+.105*u,1.609-(.016 if girl else .010)*sin(pi*u)+.008*u),lambda u:.0065*min(1,(sin(pi*u)*5)**.5),dark,.002)
brush('Lower lip',lambda u:(-.018+.039*u,1.587-.002*sin(pi*u)),lambda u:.003*sin(pi*u),rose,.0018)
rings=[]
for k in range(33):
 ring=[]
 for a in [2*pi*q/80 for q in range(80)]:
  b=(2.61-1.54*max(0,min(1,(cos(a)+.18)*1.18)))*(1-.999*k/32)
  ring.append((.274*sin(a)*sin(b),.015-.261*cos(a)*sin(b),1.744+.282*cos(b)))
 rings.append(ring)
surface('Crown',rings,hair,.005)
def curl(points,w,m,shine=True):
 A,B,C1,D=map(V,points);rings=[];beam=[]
 for k in range(33):
  t=k/32;r=1-t;p=A*r**3+3*B*r*r*t+3*C1*r*t*t+D*t**3
  T=((B-A)*r*r+2*(C1-B)*r*t+(D-C1)*t*t).normalized()
  U=T.cross(p-V((0,0,1.74))).normalized();W=T.cross(U);rad=w*(.012+.48*r+.66*sin(pi*t)**.8)
  rings.append([p+rad*(cos(a)*U+.54*sin(a)*W) for a in [pi*q/10 for q in range(20)]])
  if 6<=k<=22:beam.append(p+rad*(.20*U-.538*W))
 surface('Sweep',rings,m,.002)
 if shine:line('Silk',beam,.0023,gloss)
if girl:
 for s in (-1,1):
  for a in range(2):
   brush('Lashes',lambda u:(s*(.127+.009*a+.014*u),1.733-.006*a+.012*u*u),lambda u:.006*(1-u),dark,.008)
 brush('Tint',lambda u:(-.031+.066*u,1.591-.004*sin(pi*u)+.005*u),lambda u:.006*sin(pi*u),lip,.0017)
if style=='wave':
 for j in range(-4,5):
  x=j*.056
  rows=[]
  for k in range(44):
   t=k/43;r=.082*(.08+.92*min(1,(t*12)**.5,((1-t)*5)**.5))
   rows.append((x+.021*sin(t*6*pi+j*.6),.24-.002*j*j+.018*cos(t*pi*6+j),.97+.933*t+.027*cos(j*2),r,.095*r/.082))
  loft('Waves',rows,lock if j%3==1 else hair,C,.003)
  line('Ripple',[(x,y+h,z) for x,y,z,w,h in rows[4:-7]],.003,gloss,C)
 for s in [-1,1]:
  rows=[]
  for k in range(43):
   t=k/42
   rows.append((s*(.24+.032*sin(5*pi*t)-.063*t**9),.159+.019*cos(6*pi*t)-.132*t**4,1.01+.876*t,.071*min(1,.08+t*7,.07+(1-t)*7),.077*min(1,.1+t*8)))
  loft('Cascade',rows,lock,C,.003)
  line('Flow',[(x,y-h,z) for x,y,z,w,h in rows[5:-3]],.004,gloss,C)
 curl([(.072,-.152,1.952),(-.088,-.24,2.038),(-.264,-.207,1.876),(-.222,-.116,1.58)],.089,lock)
 curl([(.075,-.194,1.901),(-.089,-.279,1.946),(-.124,-.231,1.8),(-.248,-.099,1.68)],.061,hair)
 curl([(.053,-.174,1.933),(.183,-.202,1.963),(.264,-.172,1.787),(.257,-.071,1.612)],.064,lock)
 bloom=paint('Blossom','ff86ab')
 for k in range(5):
  a=k*2*pi/5
  ball('Petal',(-.207+.032*cos(a),-.239+.012*cos(a),1.837+.032*sin(a)),(.024,.019,.025),bloom,'Head',.001)
 ball('Pollen',(-.207,-.261,1.837),(.019,.017,.019),gold)
elif style=='afro':
 for k in range(3):
  for i in range(14-3*k):
   a=(i+.39*k)*2*pi/(14-3*k);r=.242-.068*k
   ball('Coil',(r*sin(a),.012-r*cos(a),1.793+.114*cos(a)+k*.06+.015*sin(5*a)),(.1,.1,.10),lock if i%4==1 else hair,'Head',.002)
elif style in ['cap','wool']:
 loft('Hat',[(0,.017,z,r,r) for z,r in [(1.851,.275),(1.9,.289),(1.949,.268),(2.02,.206),(2.064,.135),(2.082,.049)]],orange,'Head',.004)
 if style=='cap':
  ball('Visor',(.024,-.213,1.89),(.278,.179,.027),orange,'Head',.004)
  ball('Button',(0,.015,2.087),(.031,.032,.018),orange,'Head',.002)
  ball('Emblem',(0,-.26,1.934),(.034,.01,.034),cream,'Head',.002)
 else:
  loft('Brim',[(0,.012,z,.302,.30) for z in [1.824,1.902]],orange,'Head',.004)
  for k in range(42):
   a=k*pi/21
   line('Rib',[(.302*sin(a),.012-.30*cos(a),z) for z in [1.83,1.896]],.0035,paint('Wool',tint(ac,.84)))
else:
 if style=='bob':
  for s in (-1,1):loft('GroundCrewb',[(s*x,.017,z,w,h) for x,z,w,h in [(.218,1.42,.078,.162),(.225,1.52,.081,.172),(.225,1.8,.068,.157),(.15,1.94,.047,.108)]],hair,'Head',.004)
 if style in ['bun','puffs']:
  for s in ([0] if style=='bun' else [-1,1]):
   ball('Bun',(s*.231,.103,1.993 if not s else 1.918),(.127,.131,.126),hair,'Head',.004)
   ball('Tie',(s*.194,.074,1.925 if not s else 1.89),(.115,.127,.041),orange,'Head',.002)
 flip=-1 if name in ('Dad','Traveler','GreyGym','StudentB') else 1
 for k in range(3 if style!='short' else 6):
  x0=.103-.032*k
  curl([(flip*x0,-.096,1.982),(flip*(x0-.134),-.239,1.988-k*.019),(-flip*(.23-.028*k),-.205,1.925-k*.018),(-flip*(.257-.026*k),-.128-.023*k,1.729+.015*k)],.053 if style!='short' else .039,lock if k%2==0 else hair)
 curl([(.07*flip,-.136,1.968),(.21*flip,-.16,1.961),(.27*flip,-.11,1.829),(.241*flip,-.088,1.699)],.058,hair)
if name in ('Agent','Dad','Grandma'):
 for s in (-1,1):
  pts=[]
  for a in range(65):
   t=a*pi/32;x=s*(.093+.075*cos(t));z=1.713+(.064 if name=='Grandma' else .053)*sin(t)
   pts.append((x,-.263+.42*abs(x),z))
  line('Specs',pts,.0065,dark)
  line('Temple',[(s*.165,-.19,1.734),(s*.256,-.02,1.716)],.005,dark)
 line('Bridge',[(-.019,-.255,1.72),(0,-.258,1.725),(.019,-.255,1.72)],.006,dark)
if name in ('Kid','GroundCrew','Traveler'):
 for s in (-1,1):
  if name=='Traveler':
   ball('Earbud',(s*.266,-.045,1.681),(.018,.02,.02),white)
   line('Stem',[(s*.267,-.045,1.681),(s*.267,-.045,1.633)],.009,white)
  else:
   ball('Headphones',(s*.283,-.012,1.716),(.063,.106,.108),dark,'Head',.004)
   ball('Pad',(s*.329,-.022,1.716),(.028,.069,.072),orange if name=='Kid' else cuff)
if name=='Vendor':
 patch('Beard',hair,lambda u,v:((u*2-1)*(.08+.112*v),1.485+.078*(2*u-1)**2+v*(.091+.03*(2*u-1)**2)),.003,75,25)
 for s in (-1,1):brush('Moustache',lambda u:(s*(.004+.057*u),1.631-.015*u*u),lambda u:.016*sin(pi*u)**.55,hair,.003)
if name=='Grandma':
 for s in (-1,1):
  ball('Pearl',(s*.254,-.045,1.639),(.019,.016,.019),cream,'Head',.002)
  for a in range(2):brush('Crease',lambda u:(s*(.121+.037*u),1.662-.013*a+.003*u),lambda u:.003*sin(pi*u),umber,.003)
from mathutils import Quaternion as Q
def aim(name,direction,twist,f,a):
 b=rig.pose.bones[name];b.rotation_mode='QUATERNION'
 bpy.context.view_layer.update()
 initial=b.bone.matrix_local.to_quaternion()
 target=Q(direction,radians(twist)) @ (initial @ V((0,1,0))).rotation_difference(direction) @ initial
 relative=b.parent.matrix.to_quaternion() @ b.parent.bone.matrix_local.to_quaternion().inverted() @ initial
 target=relative.inverted() @ target
 rest=Q((0,0,1),radians(-18)) if 'Upper' in name else Q((1,0,0),radians(5))
 b.rotation_quaternion=rest.slerp(target,a)
 b.keyframe_insert('rotation_quaternion',frame=f)
for f,u,v in [(1,0,0),(16,.04,0),(33,1,-1),(43,1,1),(53,1,-1),(63,1,1),(81,.03,0),(97,0,0)]:
 c.kf_rot(rig,'Head',-3*u,8*u,4*u,f)
 for s,t in [(-1,'R'),(1,'L')]:
  a=u if s==1 else 0
  c.kf_rot(rig,'UpperArm.'+t,3+37*a,0,-s*19+58*a,f)
  c.kf_rot(rig,'Forearm.'+t,4+112*a,0,13*v if s==1 else 0,f)
  if s==1:
   aim('UpperArm.L',V((.86,-.20,-.37)).normalized(),0,f,a)
   aim('Forearm.L',V((.08+.265*v,-.19,.98)).normalized(),-72+38*(1-v),f,a)
  c.set_hand_kf(hands[s],s,f,.12)
  if s==1:
   for finger in ['Index','Middle','Ring','Pinky']:
    for k in range(1,4):
     b=hands[s].pose.bones[finger+'.0'+str(k)]
     b.rotation_euler.z*=1-.95*a
     b.rotation_euler.x*=1+.3*a
     b.keyframe_insert('rotation_euler',frame=f)
rig.scale=(scale,)*3
sc.frame_set(1)
for p,e in [((3,-5,6),2.4),((-3,-1,2),.76)]:
 bpy.ops.object.light_add(type='SUN',location=p);o=bpy.context.object;o.rotation_euler=(-V(p)).to_track_quat('-Z','Y').to_euler();o.data.energy=e
bpy.ops.object.camera_add();cam=sc.camera=bpy.context.object;cam.data.type='ORTHO'
def pose(a,z,height_factor):
 z*=scale;scale_camera=height_factor
 cam.location=(5*sin(radians(a)),-5*cos(radians(a)),z);cam.rotation_euler=(pi/2,0,radians(a));cam.data.ortho_scale=scale_camera*scale
pose(0,1.10,2.40);sc.render.resolution_x=800;sc.render.resolution_y=1200
bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'GroundCrew.blend'),compress=True)
for name,a,f in [('front',0,1),('wave',6,43),('rear',153,1),('side',78,1),('close',18,1),('portrait',0,1)]:
 sc.frame_set(f);pose(a,1.76 if name in ('close','portrait','turn','profile') else 1.10,.93 if name in ('close','portrait','turn','profile') else 2.40)
 sc.render.resolution_y=800 if name in ('close','portrait','turn','profile') else 1200
 sc.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
if (out/'export.py').exists():exec(compile((out/'export.py').read_text(),'export.py','exec'),{'__file__':str(out/'export.py')})
