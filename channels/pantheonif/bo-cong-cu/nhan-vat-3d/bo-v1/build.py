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
 m=c.make_toon_mat('Bo '+n,rgb(a),rgb(b or a),rgb(h or a),rim_fac=.036)
 m.diffuse_color=(*[i/255 for i in rgb(a)],1)
 return m
skin=mat('Peach','ffdfc5','f4c4a9','ffebd6');dark=mat('Ink','241f32');cream=mat('Oat','fff3da','d7beaa','fff9ed');white=mat('Glint','fffdf5')
hair=mat('Indigo','294779','172843','385989');lock=mat('Denim','34578c','1d3054','466fa9');gloss=mat('Sky','759ed0','567ab2')
coat=mat('College','302f40','201e32','414154');trouser=mat('Twill','303449','202339','41465b');orange=mat('Clementine','fa7427','c84920','ff9944');sole=mat('Gum','b29078','876655');pink=mat('Flush','ef9c84');iris=mat('Iris','635065')
sx=.89
rig,j=c.build_apose_armature('ProRig_Bo',sx,1)
hands={}
for s,t in [(-1,'R'),(1,'L')]:
 hands[s]=c.clone_vosi_hand_apose(bpy.data.objects['HandRig_'+t],'Bo',s,rig,j,1.18,skin,-18*s)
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
loft('Varsity',[(0,0,z,x,y) for z,x,y in [(.846,.185,.129),(.907,.202,.146),(1.05,.189,.141),(1.27,.209,.147),(1.37,.214,.137),(1.411,.166,.113),(1.442,.099,.088)]],coat,C,.006)
for z,w,x,y,m in [(.878,.037,.2,.145,dark),(.866,.006,.202,.147,orange),(.891,.004,.202,.147,orange),(1.44,.018,.112,.099,dark),(1.445,.004,.114,.101,orange)]:
 loft('Rib',[(0,0,z+d,x,y) for d in [-w,w]],m,C,0)
line('Placket',[(0,-y,z) for z,y in [(.91,.146),(1.05,.142),(1.27,.148),(1.37,.138),(1.43,.104)]],.012,dark,C)
for z,y in [(.96,.156),(1.086,.155),(1.215,.158),(1.34,.153)]:ball('Snap',(0,-y,z),(.014,.008,.014),cream,C,.002)
font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Georgia Bold.ttf')
for y,m,w in [(-.134,cream,.008),(-.143,orange,0)]:
 d=bpy.data.curves.new('Monogram','FONT');d.font=font;d.body='B';d.size=.161;d.align_x='CENTER';d.align_y='CENTER';d.extrude=.006;d.offset=w
 o=bpy.data.objects.new('Patch',d);sc.collection.objects.link(o);o.location=(-.097,y,1.269);o.rotation_euler=(pi/2,0,-.36);d.materials.append(m);bpy.context.view_layer.update();c.bind_bone(o,rig,C)
for s,t in [(-1,'R'),(1,'L')]:
 line('Pocket',[(s*x,-.145*sqrt(1-(x/.196)**2),.97+(x-.08)*.65) for x in [.075,.095,.115,.135,.155]],.009,dark,C)
 x=.132*sx*s;ft='Foot.'+t;fa='Forearm.'+t
 flex('Denim '+t,[(x,y,z,r,r*1.09) for z,y,r in [(.132,0,.066),(.19,0,.072),(.22,0,.066),(.46,-.017,.079),(.5,-.018,.077),(.55,-.015,.08),(.77,0,.09),(.89,0,.088)]],trouser,['Shin.'+t,'Thigh.'+t],.50,.16)
 loft('Sneaker',[(x,y,z,r,h) for z,y,r,h in [(.027,-.05,.096,.15),(.06,-.05,.096,.15),(.096,-.05,.088,.14),(.125,-.024,.078,.107),(.164,0,.078,.084)]],cream,ft,.005)
 loft('Outsole',[(x,-.05,z,r,h) for z,r,h in [(.006,.091,.142),(.016,.098,.151),(.04,.098,.151)]],sole,ft,.004)
 for k in range(3):line('Lace',[(x+a,-.155+.017*k+.012*abs(a)/.046,.113+.012*k-.012*abs(a)/.046) for a in [-.046,0,.046]],.006,white,ft)
 ball('Tab',(x+s*.077,.02,.121),(.007,.031,.016),orange,ft)
 flex('Sleeve '+t,[(s*u*sx,y,z,r,r) for z,u,y,r in [(.935,.434,-.01,.052),(.98,.415,-.004,.067),(1.09,.37,.009,.069),(1.14,.35,.015,.071),(1.19,.32,.011,.077),(1.31,.25,.002,.09),(1.35,.231,0,.088),(1.39,.226,0,.073),(1.417,.224,0,.048),(1.43,.22,0,.013)]],cream,[fa,'UpperArm.'+t],1.14,.18)
 for z,w,r,m in [(.94,.031,.062,orange),(.954,.006,.064,cream)]:
  loft('Cuff',[(s*(.44*sx-.36*(a-.92)),-.01,a,r,r) for a in [z-w,z+w]],m,fa,.002 if m==orange else 0)
ball('Face',(0,0,1.714),(.253,.232,.253),skin,'Head',.005)
def face(x,z):return -.232*sqrt(max(.001,1-(x/.253)**2-((z-1.714)/.253)**2))
for s in (-1,1):
 ball('Ear',(s*.249,-.015,1.68),(.038,.033,.052),skin,'Head',.004)
 ball('Ear tint',(s*.257,-.042,1.68),(.016,.007,.024),pink)
 x=.078*s;z=1.714;y=face(x,z)
 for n,w,h,dy,dz,m in [('Lid',.041,.054,.001,0,dark),('Eye',.034,.046,.005,-.001,white),('Iris',.024,.036,.01,.002,iris),('Pupil',.02,.029,.014,.006,dark),('Star',.009,.011,.019,.02,white),('Spark',.004,.004,.018,-.015,white)]:
  ball(n,(x+(.009 if n=='Star' else -.006 if n=='Spark' else 0),y-dy,z+dz),(w,.007,h),m,rot=s*.3)
 line('Brow',[(s*a,face(a,b)-.005,b) for a,b in [(.039,1.791),(.061,1.797),(.086,1.798),(.111,1.79)]],.008)
 for k in range(3):
  a=.107+k*.014;line('Cheek',[(s*u,face(u,v)-.002,v) for u,v in [(a,1.642),(a+.009,1.658)]],.0026,pink)
line('Smile',[(x,face(x,z)-.004,z) for x in [k*.004 for k in range(-10,11)] for z in [1.607+12*x*x]],.006)
def surface(n,rings,m,i=0):
 N=len(rings[0]);fs=[]
 for a in range(len(rings)-1):
  for b in range(N):
   u=a*N+b;v=a*N+(b+1)%N;fs.append((u,v,v+N,u+N))
 fs.extend([list(reversed(range(N))),list(range(len(rings)*N-N,len(rings)*N))])
 d=bpy.data.meshes.new(n);d.from_pydata(sum(rings,[]),[],fs);d.update()
 o=bpy.data.objects.new(n,d);sc.collection.objects.link(o);part(n,o,m,'Head',i)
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
for s in [-1,1]:
 def wave(P,w,m=hair,h=True):curl([(.014+s*x,y,z) for x,y,z in P],w,m,h)
 wave([(0,-.108,1.98),(.132,-.116,2.076),(.251,-.061,1.982),(.283,.012,1.813)],.061)
 wave([(0,-.16,1.924),(.106,-.244,2.024),(.248,-.171,1.911),(.283,-.074,1.739)],.075,lock)
 wave([(0,-.194,1.854),(.043,-.261,1.978),(.19,-.215,1.886),(.175,-.177,1.74)],.041,hair,False)
 wave([(0,-.204,1.866),(.095,-.259,1.982),(.253,-.18,1.808),(.232,-.142,1.615 if s<0 else 1.66)],.059,lock)
 wave([(.073,-.213,1.914),(.196,-.224,1.889),(.271,-.117,1.774),(.279,-.084,1.68)],.041)
 for k in range(5):
  a=.27+k*.32
  def pt(r,z,d):return (s*r*sin(a+d),.017+r*cos(a+d),z)
  curl([pt(.05,2.01,-.19),pt(.293,1.962,-.12),pt(.31,1.72,.07),pt(.19+.013*k,1.492+.034*k,.19)],.069,lock if k%2 else hair)
  curl([pt(.034,2.018,.02),pt(.25,2.048,.22),pt(.324,1.874,.13),pt(.275,1.684+.019*k,-.04)],.057,hair if k%2 else lock)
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
sc.frame_set(1)
for p,e in [((3,-5,6),2.4),((-3,-1,2),.76)]:
 bpy.ops.object.light_add(type='SUN',location=p);o=bpy.context.object;o.rotation_euler=(-V(p)).to_track_quat('-Z','Y').to_euler();o.data.energy=e
bpy.ops.object.camera_add();cam=sc.camera=bpy.context.object;cam.data.type='ORTHO'
def pose(a,z,scale):
 cam.location=(5*sin(radians(a)),-5*cos(radians(a)),z);cam.rotation_euler=(pi/2,0,radians(a));cam.data.ortho_scale=scale
pose(0,1.03,2.21);sc.render.resolution_x=800;sc.render.resolution_y=1200
bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Bo.blend'),compress=True)
for name,a,f in [('front',0,1),('wave',6,43),('rear',153,1),('side',78,1),('close',18,1),('mid',0,26),('high',0,33)]:
 sc.frame_set(f);pose(a,1.71 if name=='close' else 1.03,.81 if name=='close' else 2.21)
 sc.render.resolution_y=800 if name=='close' else 1200
 sc.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
if (out/'export.py').exists():exec(compile((out/'export.py').read_text(),'export.py','exec'),{'__file__':str(out/'export.py')})
