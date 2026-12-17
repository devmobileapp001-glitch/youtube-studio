import bpy,math,random,sys
from mathutils import Vector,Matrix
from math import sin,cos,pi
from pathlib import Path
root=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.samples=2;s.cycles.max_bounces=0;s.cycles.use_denoising=False
s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100
s.render.fps=24;s.frame_end=192;s.view_settings.view_transform='Standard'
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=97
s.render.use_persistent_data=True
random.seed(32);U=random.uniform;C=random.choice
def color(c):
 if type(c)!=str:return c
 return tuple((int(c[k:k+2],16)/255)**2.2 for k in [0,2,4])+(1,)
def mul(c,f):return tuple(q*f for q in color(c)[:3])+(1,)
def material(lit):
 m=bpy.data.materials.new('Alpine dusk' if lit else 'Luminous');m.use_nodes=True
 n=m.node_tree.nodes;l=m.node_tree.links.new
 a=n.new('ShaderNodeVertexColor');a.layer_name='Pigment'
 e=n.new('ShaderNodeEmission');l(a.outputs[0],e.inputs[0])
 if lit:
  e.inputs[1].default_value=.48
  geo=n.new('ShaderNodeNewGeometry')
  prev=a.outputs[0]
  for pos,r in [((0,.55,1.85),2.63),((-1.11,-2.2,1.4),1.63),((1.11,-2.2,1.4),1.63)]:
   v=n.new('ShaderNodeVectorMath');v.operation='DISTANCE';v.inputs[1].default_value=pos;l(geo.outputs[0],v.inputs[0])
   f=n.new('ShaderNodeMapRange');f.inputs[1].default_value=0;f.inputs[2].default_value=r;f.inputs[3].default_value=1;f.inputs[4].default_value=0;f.interpolation_type='SMOOTHSTEP';l(v.outputs[1],f.inputs[0])
   mix=n.new('ShaderNodeMixRGB');mix.blend_type='ADD';mix.inputs[2].default_value=(.49,.15,.018,1);l(f.outputs[0],mix.inputs[0]);l(prev,mix.inputs[1]);prev=mix.outputs[0]
  l(prev,e.inputs[0])
  d=n.new('ShaderNodeBsdfDiffuse');l(a.outputs[0],d.inputs[0])
  z=n.new('ShaderNodeAddShader');l(d.outputs[0],z.inputs[0]);l(e.outputs[0],z.inputs[1]);e=z
 l(e.outputs[0],n.get('Material Output').inputs[0]);return m
mats=[material(False),material(True)]
V=[];F=[];A=[]
def face(p,c):
 i=len(V);V.extend(p);F.append(tuple(range(i,i+len(p))));A.extend([color(c)]*len(p) if type(c)!=list else list(map(color,c)))
def finish(name,lit=1):
 m=bpy.data.meshes.new(name);m.from_pydata(V,[],F);m.update();m.materials.append(mats[lit])
 a=m.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
 a.data.foreach_set('color',[v for c in A for v in c])
 o=bpy.data.objects.new(name,m);s.collection.objects.link(o)
 if not lit:o.visible_shadow=False
 V.clear();F.clear();A.clear();return o
def box(x,y,z,w,d,h,c,ry=0,rz=0):
 r=Matrix.Rotation(rz,3,'Z')@Matrix.Rotation(ry,3,'Y')
 p=[Vector((x,y,z))+r@Vector((i*w/2,j*d/2,k*h/2)) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
 for ids,f in [([0,2,3,1],.52),([4,5,7,6],1.18),([0,1,5,4],.96),([1,3,7,5],.76),([2,6,7,3],.72),([0,4,6,2],.86)]:face([p[i] for i in ids],mul(c,f))
def ring(x,y,z,r,n=9,b=1):
 return [(x+r*cos(i*pi*2/n),y+r*b*sin(i*pi*2/n),z) for i in range(n)]
def cone(x,y,z,r,t,h,c,n=9,b=1,j=0):
 p=ring(x,y,z,r,n,b);q=ring(x,y,z+h,t,n,b)
 if j:p=[(x1,y1,z1+U(-j,j)) for x1,y1,z1 in p]
 for i in range(n):face([p[i-1],p[i],q[i],q[i-1]],mul(c,U(.79,1.09)))
 face(q,c);face(p[::-1],mul(c,.53))
def stone(x,y,z,r,c):
 cone(x,y,z,r,r*.63,r*.56,c,7,.78,.08*r);cone(x,y,z+.56*r,r*.63,r*.29,r*.17,mul(c,1.2),7,.78)
# painted sky and ridges
for a,b,c,d in [(-40,0,'ffb081','ffc18d'),(0,11,'ffc18d','df8899'),(11,29,'df8899','945c98'),(29,70,'945c98','46396f')]:
 face([(-180,80,a),(180,80,a),(180,80,b),(-180,80,b)],[c,c,d,d])
for i in range(40):
 x=U(-96,95);z=U(4,29);w=U(4,24);h=U(.25,1.4)
 for k in range(2):
  face([(x+w*cos(t*pi/16),74-k*.15-i*.02,z+k*.26+h*sin(t*pi/16)*U(.8,1.2)+cos(t*pi/16)*.6) for t in range(32)],['ffb68a','ce829b'][k])
face([(-18+4*cos(t*pi/32),69,10+4*sin(t*pi/32)) for t in range(64)],(2,1.15,.55,1))
finish('Sky • peach light',0)
for j in range(2):
 for i in range(13):
  x=-85+14*i;y=52-19*j+U(-3,3);h=U(8,18)-j*3
  if -31<x<-10:h*=.44
  p=ring(x,y,-2,14,9,.68);q=[(x+(a-x)*.29,y+(b-y)*.29,h*U(.55,.8)) for a,b,_ in p]
  for t in range(9):
   f=U(.65,1.1);face([p[t-1],p[t],q[t],q[t-1]],mul(['a36887','64496d'][j],f));face([q[t-1],q[t],(x+1,y,h)],mul(['fac0ad','9e7892'][j],f))
finish('Distant peaks',0)
def pine(x,y,h):
 cone(x,y,-.15,h*.04,.03,h*.94,'483043',7)
 c=C(['263b42','374747','263542','334744'])
 for i in range(5):
  r=h*(.235-.03*i);z=h*(.18+.145*i)
  cone(x,y,z,r,.012,h*(.39-i*.035),mul(c,1+i*.09),13,1,h*.045)
  for k in range(8):
   a=k*pi/4+.21*i
   face([(x+r*.52*cos(a-.5),y+r*.52*sin(a-.5),z+.13*h),(x+r*1.13*cos(a),y+r*1.13*sin(a),z-h*.05),(x+r*.57*cos(a+.45),y+r*.57*sin(a+.45),z+.13*h)],mul(c,U(.7,1.3)))
for i in range(83):pine(U(-24,24),U(9,21),U(2.5,8))
for sign in [-1,1]:
 for i in range(17):pine(sign*U(5.1,13),U(-2,10),U(3.6,7.4))
for x,y,h in [(-7,-7,8),(-6.55,-6.4,6.4),(-5.7,-2,5),(5.6,-3,8),(7,-6,7)]:pine(x,y,h)
finish('Forest • serrated firs')
box(0,11,-.4,64,27,.8,'685144');box(0,-14,-.42,60,16,.84,'59413e')
for i in range(150):
 x=U(-14,14);y=C([U(-2.62,-2.28),U(-6.12,-5.9)])
 if abs(x)<1.36:continue
 stone(x,y,-.25,U(.24,.74),C(['514354','62505a','433849']))
for j in range(1300):
 x=U(-11,11);y=U(-9,6)
 if abs(x)<1.18 or -6<y<-2.5 or abs(x)<3.4 and y>0:continue
 h=U(.07,.36)
 for i in range(4):
  a=x+U(-.12,.12);face([(a,y,0),(a+.06,y,0),(a+U(-.21,.18),y+.03,h*U(.6,1.1))],C(['827040','556041','ac7043','4d483a']))
for i in range(100):
 x=U(-1,1);y=U(-2.5,.4);cone(x,y,.002,U(.04,.24),.07,.025,'997362',6,.66)
finish('Banks • stepping stones')
box(0,-4.25,-.32,47,4,.14,'524667')
for i in range(280):
 x=U(-17,17);y=U(-6,-2.5);box(x,y,-.24,U(.07,1.2),U(.01,.055),.005,C(['ac7181','95718a','705d80','e2a183']))
water=finish('Current',0);water.keyframe_insert('location',frame=1);water.location.x=1.6;water.keyframe_insert('location',frame=192)
for i in range(23):box(0,-6.44+i*.193,.083,2.46,.18,.14,C(['83523c','986049','744739']),0,U(-.016,.016))
for sign in [-1,1]:
 for y in [-6.32,-4.26,-2.2]:
  box(sign*1.11,y,.18,.15,.15,1.85,'573342');box(sign*1.11,y,1.12,.19,.19,.08,'aa7050')
 for z in [.5,.94]:box(sign*1.11,-4.26,z,.11,4.42,.103,'875345')
finish('Cedar footbridge')
# timber cabin facing south
box(0,4,.22,6.15,5.22,.5,'3c2936')
for i in range(15):
 z=.57+i*.195
 box(0,4,z,6.13,5.05,.185,C(['814135','8b4635','713736','904936']))
 for sign in (-1,1):box(sign*2.98,4,z,.18,5.35,.182,'774233')
for y in [1.48,6.52]:
 face([(-3,y,3.36),(3,y,3.36),(0,y,5.36)],'733139')
 for j in range(10):box(0,y,3.43+.18*j,5.81-j*.54,.1,.16,'893f32')
for sign in [-1,1]:
 box(sign*1.78,4,4.24,4.33,6.42,.17,'34263a',sign*.586)
 for i in range(12):
  x=.16+i*.306;box(sign*x,4,5.52-x*.663,.4,6.45,.08,C(['44314a','3a2d41','493146']),sign*.586)
 box(sign*1.78,.742,4.24,4.45,.19,.23,'b05436',sign*.586)
 box(sign*1.78,.635,4.24,4.45,.032,.064,'ed9450',sign*.586)
box(0,4,5.59,.23,6.64,.18,'392339')
box(1.93,4.78,4.83,.71,.75,2.51,'55404a')
for i in range(10):box(1.93,4.78,4.56+i*.162,.74,.78,.145,C(['80473c','6d3a39']))
box(1.93,4.78,6.22,.92,.94,.18,'372537')
for x in (-2.84,-1.02,1.02,2.84):box(x,1.26,1.93,.16,.21,3.1,'412333')
box(0,1.34,1.53,1.4,.15,2.36,'312132')
for j in range(7):box(-.48+j*.16,1.241,1.55,.15,.1,2.22,'754133')
box(.38,1.13,1.51,.12,.12,.12,'f6a954')
box(0,.76,.3,6.2,1.45,.27,'5a3634')
for j in range(4):box(0,-.36+j*.21,.052+j*.105,2.06,.23,.104+j*.105,'936147')
for x in [-2.8,2.8,-1.3,1.3]:box(x,.19,1.75,.128,.145,2.81,'462839')
box(0,.67,3.11,6.6,1.63,.18,'452a38')
box(0,-.15,3.09,6.7,.14,.18,'935439')
for sign in [-1,1]:
 for i in range(7):box(sign*(1.38+.217*i),.21,.828,.06,.065,.81,'633430')
 box(sign*2.05,.21,1.25,1.65,.12,.105,'a9573f')
finish('Lodge • porch and gables')
def window(x,y,z,w,h,side=0):
 def part(u,v,a,b,d,c):
  box(x+(-d if side else u),y+(u if side else -d),z+v,.058 if side else a,a if side else .058,b,c)
 part(0,0,w+.18,h+.18,0,'301d2d')
 part(0,0,w,h,.04,(2.4,.79,.18,1))
 for i in [-1,1]:part(i*w/6,0,.046,h,.085,'68332a')
 part(0,.05,w,.05,.085,'693329')
 part(0,-h/2-.06,w+.29,.103,.137,'aa5a39')
for x in [-1.92,1.92]:window(x,1.293,2.03,1.14,1.19)
for y in [2.68,4.98]:window(-3.108,y,2.03,1.18,1.19,1)
window(0,1.348,4.08,.85,.68);window(0,1.147,2.14,.72,.53)
finish('Amber panes',0)
for x,y,z in [(-1.11,-2.2,1.18),(1.11,-2.2,1.18),(-1.11,-6.32,1.18),(1.11,-6.32,1.18),(-1.3,.13,2.45),(1.3,.13,2.45)]:
 box(x,y,z+.17,.18,.18,.32,(3.1,1.04,.19,1))
 for a in [-.09,.09]:
  for b in [-.09,.09]:box(x+a,y+b,z+.17,.024,.024,.32,'412334')
 cone(x,y,z+.33,.21,.046,.15,'4e2a32',6)
finish('Lanterns',0)
for i in range(42):
 x=U(-6,6);y=U(-6,1.2);z=U(.16,2.4)
 cone(0,0,0,.018,.007,.032,(4,2,.3,1),5)
 o=finish('Firefly',0)
 for t in range(5):
  o.location=(x+.38*sin(t*1.6+i),y+t*.15,z+.16*cos(t*2+i));o.keyframe_insert('location',frame=1+t*48)
bpy.ops.object.light_add(type='SUN',location=(0,0,14));sun=bpy.context.object;sun.data.energy=2.55;sun.data.color=(1,.66,.52);sun.data.angle=0;sun.rotation_euler=Vector((.68,.5,-.59)).to_track_quat('-Z','Y').to_euler()
for x,y,z,w in []:
 bpy.ops.object.light_add(type='POINT',location=(x,y,z));o=bpy.context.object;o.data.energy=w;o.data.color=(1,.35,.094);o.data.shadow_soft_size=.15
bpy.ops.object.camera_add();cam=s.camera=bpy.context.object;cam.data.lens=28;cam.data.clip_end=300
for k in range(1,193):
 t=(k-1)/191;cam.location=(-8.4+10.7*t,-14+5*t,3.72-2*sin(t*2.22));target=Vector((-.36+.49*t,2,2.29+.31*t))
 cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
 for prop in ('location','rotation_euler'):cam.keyframe_insert(prop,frame=k)
s.frame_set(1)
s.render.filepath='//frames/';bpy.context.preferences.filepaths.save_version=0
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.overlay.show_overlays=False;area.spaces.active.shading.color_type='VERTEX'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Pine-Crossing.blend'),compress=True)
for f in [1,54,106,151,192]:
 s.frame_set(f);s.render.filepath='/tmp/pine-test%d.jpg'%f;bpy.ops.render.render(write_still=True)
