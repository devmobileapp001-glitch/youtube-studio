import bpy,sys,json,math
from pathlib import Path
from math import pi,sin,cos,sqrt,exp
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
D=Path(__file__).parent
sys.path.insert(0,'/Users/user/youtube-studio/.agents/skills/tao-nhan-vat-3d2d/scripts')
import char_factory as cf
s=bpy.context.scene;c=s.camera
O=bpy.data.objects;r=O['ProRig_Reed']
a={k:O['Reed_HandRig_'+k[-1]] for k in ['handL','handR']}
for arm in [r,*a.values()]:arm.data.pose_position='REST'
s.frame_set(1)
for o in list(s.objects):
 if o.name.startswith(('Curl','Clavicle','Pectoral','Armband','Tie','Knot','Trim')):bpy.data.objects.remove(o,do_unlink=True)
cloth=cf.make_toon_mat('Deep jade',(21,109,111),(16,52,68),(53,155,146),(83,213,188),.22)
strap=cf.make_toon_mat('Midnight',(27,32,51),(17,16,31),(51,56,78))
gold=cf.make_toon_mat('Ochre',(222,145,55),(140,67,29),(255,208,102))
bpy.data.materials['Clay'].user_remap(cloth)
bpy.data.materials['Slate'].user_remap(strap)
body=O['Reed_Upper_Unified']
print(body.matrix_world,flush=True)
def smooth(x):
 x=min(1,max(0,x));return x*x*(3-2*x)
def bell(x,w):return exp(-(x/w)**2)
mat=body.matrix_world.copy();inv=mat.inverted()
for v in body.data.vertices:
 x,y,z=mat@v.co;d=1 if x>0 else -1;u=abs(x)
 arm=smooth((u-.187)/.064)*smooth((z-.927)/.13)
 h=max(0,min(1,(1.34-z)/.2));j=max(0,min(1,(1.14-z)/.22))
 cx=.2162+.1128*h+.0846*j;cy=.014*h-.023*j
 b=bell(z-1.228,.061);f=bell(z-1.065,.063);shoulder=bell(z-1.345,.066)
 dx=(u-cx)*(.48*b+.42*f+.44*shoulder+.066)+.019*shoulder
 dy=(y-cy)*(.59*b+.47*f+.59*shoulder+.075)
 pec=exp(-((u-.094)/.098)**4-((z-1.285)/.081)**4)
 chest=smooth(-y/.09)*(1-arm)
 y+=dy*arm-chest*(.055*pec*(.55+.45*smooth(u/.033))+.013*bell(z-1.31,.12))
 x+=d*(dx*arm+(1-arm)*u*(.064*bell(z-1.33,.1)-.064*bell(z-1.025,.09)))
 z+=.019*arm*shoulder*smooth((z-1.30)/.087)
 # Three paired sections of rectus abdominis, sculpted directly into the weighted torso
 if y<0 and u<.18 and .959<z<1.224:
  envelope=smooth((z-.959)/.032)*smooth((1.224-z)/.035)*smooth(-y/.076)
  belly=0
  for h,w in [(1.162,.045),(1.09,.043),(1.018,.038)]:
   belly+=exp(-abs((u-w*1.08)/w)**2.6-abs((z-h-.005*(u/.085)**2)/.033)**2.65)
  y-=envelope*(.031*belly+.013*bell(u-.12,.029)*bell(z-1.11,.105)-.005*bell(u,.011))
 v.co=inv@Vector((x,y,z))
body.data.update()
bpy.context.view_layer.update()
# Fit contour strokes to the sculpt, transferring weights from nearby surface vertices.
from mathutils.bvhtree import BVHTree
tree=BVHTree.FromPolygons([mat@v.co for v in body.data.vertices],[p.vertices[:] for p in body.data.polygons])
def mark(name,points):
 pts=[];weights=[]
 for x,z in points:
  loc,normal,face,_=tree.ray_cast(Vector((x,-1,z)),Vector((0,1,0)))
  if loc is None:continue
  pts.append(loc+normal*.002)
  weights.append(min([body.data.vertices[i] for i in body.data.polygons[face].vertices],key=lambda v:(mat@v.co-loc).length))
 if len(pts)<3:return
 o=cf.make_line(name,pts,.0036,r,'Chest',bpy.data.materials['Contour'])
 for j,p in enumerate(o.data.splines[0].points):p.radius=.14+.86*sin(j*pi/(len(pts)-1))**.5
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.object.convert(target='MESH');o=bpy.context.object
 mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw
 for v in o.data.vertices:
  near=min(range(len(pts)),key=lambda j:(pts[j]-mw@v.co).length_squared)
  for g in weights[near].groups:
   nm=body.vertex_groups[g.group].name
   (o.vertex_groups.get(nm) or o.vertex_groups.new(name=nm)).add([v.index],g.weight,'REPLACE')
 o.modifiers.new('Follow body','ARMATURE').object=r
for d in [-1,1]:
 for name,ps in [('Pec',[(.009,1.252),(.025,1.224),(.061,1.209),(.107,1.206),(.145,1.215),(.171,1.24),(.185,1.269)]),('Collar',[(.015,1.346),(.058,1.365),(.099,1.369),(.162,1.36)]),('Deltoid',[(.202,1.36),(.214,1.325),(.232,1.309),(.263,1.298),(.29,1.303)]),('Bicep',[(.263,1.244),(.27,1.213),(.28,1.19),(.309,1.176),(.329,1.18)]),('Forearm',[(.336,1.116),(.355,1.09),(.37,1.06),(.392,1.003)])]:
  mark(name,[(x*d,z) for x,z in ps])
mark('Sternum',[(0,1.331),(0,1.287),(0,1.25)])
for side in (-1,1):
 for z,w in [(1.127,.092),(1.055,.087),(.985,.074)]:
  mark('Abdominal edge',[(side*x,z+y) for x,y in [(.009,.004),(.031,0),(w*.73,-.001),(w,.012),(w+.004,.03)]])
 mark('Oblique',[(side*x,z) for x,z in [(.153,1.165),(.129,1.143),(.11,1.125),(.106,1.09)]])
mark('Linea alba',[(0,1.195),(0,1.16),(0,1.09),(0,1.056),(0,1.012)])
# Closed hair cap with a slanted part and tapered forelocks.
hair=cf.make_toon_mat('Ink black',(35,35,51),(19,18,32),(56,59,82),(110,127,161),.17)
glint=cf.make_glow_mat('Blue sheen',(88,94,123))
def piece(name,vs,faces,m,edge):
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],faces);me.update()
 ob=bpy.data.objects.new(name,me);s.collection.objects.link(ob)
 import bmesh
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
 cf.put_part(name,ob,m,r,'Head',edge)
def point(t,h,rad=.307):
 return Vector((rad*sin(t)*cos(h),-rad*cos(t)*cos(h),1.743+rad*sin(h)))
vs=[];fs=[];N=96
for j in range(23):
 for i in range(N):
  t=i*2*pi/N
  low=.595+.207*cos(t)+.07*sin(3*t+.3)+.04*cos(7*t)+.1*bell(abs(t-pi)-1.51,.34)
  h=low+(1.57-low)*(j/22)
  vs.append(point(t,h,.303+.034*sin(h)**2))
  k=j*N+i;l=j*N+(i+1)%N
  if j:fs.append((k-N,l-N,l,k))
for i in range(N):
 vs.append(vs[i].lerp(Vector((0,0,1.743)),.22))
 fs.append((i,(i+1)%N,23*N+(i+1)%N,23*N+i))
fs.append(tuple(range(23*N,24*N)));fs.append(tuple(range(22*N,23*N)))
piece('Side sweep',vs,fs,hair,.007)
# Flattened, tapered cubic locks, from roots to tips
jet=cf.make_toon_mat('Indigo',(38,46,70),(19,20,40),(71,83,114),(92,172,183),.24)
jade=cf.make_toon_mat('Verdigris',(42,181,172),(19,102,112),(143,245,208),(180,255,222),.36)
pale=cf.make_glow_mat('Mint',(164,255,225))
def lock(label,pts,width,matl=jet,normal=(0,-1,.36),shine=False):
 a0,b0,c0,d0=[Vector((x,y,z+1.743)) for x,y,z in pts]
 vs=[];fs=[];streak=[]
 for j in range(33):
  t=j/32;q=1-t
  center=a0*q**3+3*b0*t*q*q+3*c0*t*t*q+d0*t**3
  tangent=((b0-a0)*q*q+(c0-b0)*2*q*t+(d0-c0)*t*t).normalized()
  side=tangent.cross(Vector(normal)).normalized()
  n=side.cross(tangent).normalized()
  w=width*(.011+sin(pi*t**.70)**.88)
  for i in range(16):
   angle=i*pi/8
   pt=center+w*(side*cos(angle)+n*.56*sin(angle))
   vs.append(pt)
   k=j*16+i;l=j*16+(i+1)%16
   if j:fs.append((k-16,l-16,l,k))
  if 8<=j<=21:streak.append(center+w*(.18*side+.56*n))
 fs.extend([tuple(range(16)),tuple(range(512,528))])
 piece(label,vs,fs,matl,.004)
 if shine:
  ln=cf.make_line('Silk',streak,.0036,r,'Head',pale if matl==jade else glint)
  for j,p in enumerate(ln.data.splines[0].points):p.radius=.08+.92*sin(pi*j/(len(streak)-1))
# Sweep the crown toward the nape in overlapping, uneven layers.
for k in [-1,1]:
 for j,(tip,end,width,sweep) in enumerate([(1.37,.49,.077,.49),(1.78,.44,.079,.7),(2.05,.304,.071,.52),(2.39,.259,.081,.67),(2.71,.129,.075,.54),(3.04,.205,.084,.55)]):
  end+=k*.042*cos(2.4*j)
  tip+=k*.042*sin(j)
  def strand(h,rad,offset):
   v=point(k*(tip+offset),h,rad);return (v.x,v.y,v.z-1.743)
  angle=k*(tip-sweep*.44)
  lock('Crown',[strand(1.26,.265,-sweep-.32),strand(1.11,.405,-sweep),strand(end+.12,.344,-sweep*.55),strand(end,.313,.04)],width,jet if j%3!=1 else hair,(sin(angle),-cos(angle),.38),j in (1,4))
  if j in (1,3,4):
   lock('Feather',[strand(.88,.28,-.54),strand(.76,.368,-.45),strand(end+.19,.328,-.26),strand(end+.089,.326,.17)],.044,jet,(sin(angle),-cos(angle),.28))
lock('Nape sweep',[(-.102,.154,.188),(-.125,.27,.224),(-.057,.30,.106),(.036,.303,.051)],.068,jet,(0,1,.25))
lock('Crest',[(.07,.05,.22),(.06,.01,.421),(-.16,.04,.333),(-.242,.135,.403)],.085,jet,shine=True)
lock('Quiff',[(.146,-.05,.19),(.17,-.13,.44),(-.15,-.14,.298),(-.321,-.03,.318)],.098,jet,shine=True)
lock('Temple',[(.105,-.13,.22),(.19,-.183,.29),(.226,-.119,.216),(.256,-.042,.177)],.061,hair)
lock('Part',[(.04,-.16,.2),(.149,-.245,.337),(.221,-.146,.246),(.309,-.075,.244)],.069,jet,shine=True)
lock('Bangs',[(.146,-.147,.205),(-.048,-.268,.335),(-.18,-.239,.195),(-.301,-.113,.167)],.08,jet,shine=True)
lock('Fringe',[(.101,-.157,.27),(.12,-.251,.245),(-.024,-.284,.204),(-.06,-.271,.13)],.058,hair)
lock('Jade streak',[(.122,-.177,.246),(.034,-.306,.312),(-.111,-.284,.218),(-.213,-.212,.161)],.04,jade,shine=True)
for sign in (-1,1):
 lock('Temple wisp',[(sign*.146,-.091,.232),(sign*.244,-.123,.226),(sign*.275,-.116,.156),(sign*.256,-.151,.086+sign*.012)],.049,jet,(sign*.75,-.66,.2))
# Scale all head-bound parts about the chin without disturbing local animation.
from mathutils import Matrix
bpy.context.view_layer.update()
pivot=Matrix.Translation((0,0,1.461))
scale=pivot @ Matrix.Scale(.95,4) @ pivot.inverted()
for ob in list(s.objects):
 if ob.parent==r and ob.parent_type=='BONE' and ob.parent_bone=='Head':
  parent_space=ob.matrix_world @ ob.matrix_basis.inverted()
  ob.matrix_parent_inverse=ob.matrix_parent_inverse @ parent_space.inverted() @ scale @ parent_space
bpy.context.view_layer.update()
for z in [.929,.957]:
 o=cf.raw_tube([((0,0,z),.186),((0,0,z+.005),.186)])
 for v in o.data.vertices:v.co.y*=.73
 cf.put_part('Belt piping',o,gold,r,'Pelvis',0)
for arm in [r,*a.values()]:arm.data.pose_position='POSE'
s.frame_set(1)
assert sum(len(ob.data.bones) for ob in [r,*a.values()])==49
bpy.ops.object.select_all(action='DESELECT');r.select_set(True);bpy.context.view_layer.objects.active=r
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.overlay.show_overlays=False
   area.spaces.active.shading.type='MATERIAL'
if 'stills' in sys.argv:
 s.render.resolution_percentage=65
 for f in [1,7,13,25,37,60,80,102]:
  s.frame_set(f);s.render.filepath=str(D/f'p{f}.png');bpy.ops.render.render(write_still=True)
else:
 bpy.ops.wm.save_as_mainfile(filepath=str(D/'Reed.blend'))
 data=[]
 for f in range(1,127):
  s.frame_set(f)
  def pt(o,v):
   p=world_to_camera_view(s,c,o.matrix_world@v);return [round(1024*p.x,2),round(1024*(1-p.y),2)]
  data.append([[b.name,*pt(o,b.head),*pt(o,b.tail)] for o in [r,a['handR'],a['handL']] for b in o.pose.bones])
 for j,f in enumerate([60,80,102]):
  s.frame_set(f)
  for m in [r,a['handR'],a['handL']]+[ob for ob in s.objects if ob.name.startswith(('Eye','Glint'))]:
   for pb in (m.pose.bones if m.type=='ARMATURE' else [m]):
    for prop in (('rotation_euler','location') if m.type=='ARMATURE' else ('scale',)):
     if pb.rotation_mode=='QUATERNION' and prop=='rotation_euler':prop='rotation_quaternion'
     pb.keyframe_insert(prop,frame=127+j*24);pb.keyframe_insert(prop,frame=150+j*24)
  for i in range(24):
   ang=i*pi/12
   c.location=(6*sin(ang),-6*cos(ang),1.56);c.rotation_euler=(Vector((0,0,1.05))-c.location).to_track_quat('-Z','Y').to_euler()
   for prop in ('location','rotation_euler'):c.keyframe_insert(prop,frame=127+j*24+i)
 s.frame_end=198
 for f in range(127,199):
  s.frame_set(f)
  data.append([[b.name,*pt(o,b.head),*pt(o,b.tail)] for o in [r,a['handR'],a['handL']] for b in o.pose.bones])
 (D/'bones.json').write_text(json.dumps(data))
 s.render.filepath=str(D/'frames')+'/';bpy.ops.render.render(animation=True)
