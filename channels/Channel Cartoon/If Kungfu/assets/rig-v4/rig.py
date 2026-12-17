# If Kungfu | V4 | Blender 5.3 | 2026-12-12 | based on the V3 design
import bpy,sys,json,math
from pathlib import Path
from mathutils import Vector,Euler,Matrix
from math import pi,sin,cos,sqrt,radians as rad
from bpy_extras.object_utils import world_to_camera_view
D=Path(__file__).resolve().parent
root=D.parents[3]
sys.path.insert(0,str(root/'.agents/skills/tao-nhan-vat-3d2d/scripts'))
import char_factory as cf
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
src=root/'channels/If do/videos/100k-punches-10-years/nhan-vat-3d/vo-si-action-v6/vo_si_v6_fullrig.blend'
with bpy.data.libraries.load(str(src)) as (a,b):
 b.objects=['HandRig_R','HandRig_L','VoSi_Hand_R_Mesh','VoSi_Hand_L_Mesh']
for o in b.objects:
 s.collection.objects.link(o);o.animation_data_clear()
 if o.type=='ARMATURE':
  for pb in o.pose.bones:pb.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
skin=cf.make_toon_mat('Porcelain',(223,211,213),(155,150,181),(250,232,217),(255,179,93),.53)
cloth=cf.make_toon_mat('Clay',(141,125,119),(85,77,98),(182,152,131))
strap=cf.make_toon_mat('Slate',(87,77,89),(55,47,66),(138,125,121))
ink=cf.make_glow_mat('Aubergine',(26,17,39));detail=cf.make_glow_mat('Contour',(127,111,142));white=cf.make_glow_mat('Light',(255,245,225))
cf.get_ink_mat().node_tree.nodes.get('Emission').inputs[0].default_value=cf.srgb(24,16,37)
a=cf.build_character_base('Reed',b.objects[0],b.objects[1],sx=.94,upper_mat=skin,skin_mat=skin,lower_mat=cloth,hand_scale=1.34,arm_r=(.078,.061,.045),ink=.0098)
for o in b.objects:bpy.data.objects.remove(o,do_unlink=True)
r=a['rig'];r.show_in_front=True
for h in [r,a['handL'],a['handR']]:h.data.display_type='OCTAHEDRAL';h.show_in_front=True
for h in [a['handL'],a['handR']]:
 for ob in h.children:
  for md in ob.modifiers:
   if md.type=='SOLIDIFY':md.thickness=.004
bpy.data.objects.remove(a['head'],do_unlink=True)
def ball(n,p,sc,m,bone='Head',edge=0):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40,location=p)
 o=bpy.context.object;o.scale=sc;bpy.ops.object.transform_apply(scale=True)
 cf.put_part(n,o,m,r,bone,edge);return o
def line(n,pts,w,bone='Head',m=ink):
 o=cf.make_line(n,pts,w,r,bone,m);return o
ball('Neck',(0,0,1.49),(.085,.083,.126),skin,'Neck',.008)
ball('Moon',(0,0,1.743),(.282,.277,.282),skin,'Head',.012)
def face(x,z,e=.004):return (x,-.277*sqrt(1-(x*x+z*z)/.282**2)-e,1.743+z)
for side in (-1,1):
 x=side*.09
 ball('Eye',face(x,.009),(.026,.012,.034),ink)
 ball('Glint',face(x+.003,.022,.016),(.007,.003,.006),white)
 for name,z,w,span in [('Lid',.038,.006,.035),('Brow',.094,.008,.046)]:
  line(name,[face(x+span*u,z+side*u*.005+.004*(1-u*u),.008) for u in [-1,-.5,0,.5,1]],w)
line('Smile',[face(.047*u,-.107+.02*u*u) for u in [-1,-.5,0,.5,1]],.0065)
line('Curl',[(0,0,2),(.006,0,2.067),(-.045,.02,2.115),(-.104,.049,2.072),(-.086,.035,2.021),(-.036,.012,2.045)],.014)
def band(name,p,q,ra,rb,mat,bone,w):
 o=cf.raw_tube([(p,ra),(q,rb)]);cf.put_part(name,o,mat,r,bone,w)
band('Waist',(0,0,.925),(0,0,.964),.185,.182,strap,'Pelvis',.004)
wa=bpy.data.objects['Waist']
for v in wa.data.vertices:v.co.y*=.723
for d,t in [(-1,'R'),(1,'L')]:
 x=d*.124
 foot=cf.fuse_mesh('Bare foot.'+t,[cf.raw_sphere((x,0,.144),(.058,.061,.099)),cf.raw_sphere((x,-.047,.061),(.076,.126,.055)),cf.raw_sphere((x,-.125,.039),(.083,.085,.032))]+[cf.raw_sphere((x+d*(i-2)*.031,-.194+i*.008,.034),(.022-i*.001,.042-i*.002,.026-i*.001)) for i in range(5)],skin,voxel=.004,smooth_iters=3)
 cf.add_ink(foot,.006);cf.bind_bone(foot,r,'Foot.'+t)
 band('Hem.'+t,(x,0,.18),(x,0,.21),.071,.074,cloth,'Shin.'+t,.005)
 line('Clavicle',[(d*.021,-.145,1.344),(d*.07,-.14,1.36),(d*.146,-.105,1.36)],.003,'Chest',detail)
 line('Pectoral',[(d*.015,-.14,1.245),(d*.078,-.143,1.214),(d*.148,-.1,1.248),(d*.175,-.079,1.27)],.003,'Chest',detail)
band('Armband',(.254,.005,1.275),(.286,.01,1.218),.070,.067,strap,'UpperArm.L',.006)
band('Trim',(.266,.006,1.254),(.271,.007,1.245),.072,.072,cloth,'UpperArm.L',.001)
ball('Knot',(.336,.005,1.269),(.023,.022,.022),strap,'UpperArm.L',.004)
for j in [0,1]:
 line('Tie',[(.333,0,1.27),(.387,.024,1.24),(.425,.04+j*.06,1.215+j*.034)],.012,'UpperArm.L')
# FK poses. Values per side are upper arm, forearm, thigh, shin and finger closure.
neutral=[(4,0,16),(9,0,0),(0,0,0),-4,.03]
poses={
1: (neutral,[(4,0,-16),(9,0,0),(0,0,0),-4,.03],0,0,0),48:(neutral,[(4,0,-16),(9,0,0),(0,0,0),-4,.03],0,0,0),
60: ([(42,0,-31),(96,0,-38),(0,0,0),-4,.04],[(2,0,-14),(9,0,0),(0,0,0),-4,.05],0,-11,0),
67: ([(42,0,-31),(96,0,-38),(0,0,0),-4,.04],[(2,0,-14),(9,0,0),(0,0,0),-4,.05],0,-11,0),
80: ([(40,0,6),(103,-8,0),(0,0,0),-4,.96],[(37,0,-4),(85,7,0),(0,0,0),-4,.96],6,14,0),
88: ([(40,0,6),(103,-8,0),(0,0,0),-4,.96],[(37,0,-4),(85,7,0),(0,0,0),-4,.96],6,14,0),
102: ([(0,0,-47),(16,0,0),(82,0,-7),-92,.03],[(0,0,42),(16,0,0),(0,0,0),-4,.03],-5,0,.095),
112: ([(0,0,-47),(16,0,0),(82,0,-7),-92,.03],[(0,0,42),(16,0,0),(0,0,0),-4,.03],-5,0,.095),
126:(neutral,[(4,0,-16),(9,0,0),(0,0,0),-4,.03],0,0,0)}
for f,(R,L,bend,yaw,shift) in poses.items():
 def k(b,*angles):cf.kf_rot(r,b,*angles,f)
 amt=float(f in (80,88))
 p=r.pose.bones['Pelvis']
 p.location=(shift,-.092*amt-.009*(shift>0),0)
 p.keyframe_insert('location',frame=f)
 k('Chest',bend,yaw,0);k('Head',-bend*.6,-yaw*.58,yaw*.24)
 for tag,sd,(u,v,t,shin,cl) in [('R',-1,R),('L',1,L)]:
  if amt:t=(26,0,sd*10);shin=-49
  if shift and sd==1:t=(0,0,-7)
  k('UpperArm.'+tag,*u);k('Forearm.'+tag,*v);k('Thigh.'+tag,*t);k('Shin.'+tag,shin,0,0)
  cf.set_hand_kf(a['hand'+tag],sd,f,cl)
# Maintain flat soles and contact on planted feet during FK interpolation.
for f in range(1,127):
 s.frame_set(f)
 for tag in ['L','R']:
  shin=r.pose.bones['Shin.'+tag];foot=r.pose.bones['Foot.'+tag]
  foot.rotation_mode='QUATERNION'
  local=shin.bone.matrix_local.inverted()@foot.bone.matrix_local
  delta=(shin.matrix@local).inverted()@foot.bone.matrix_local
  foot.rotation_quaternion=delta.to_quaternion()
  foot.keyframe_insert('rotation_quaternion',frame=f)
s.render.engine='BLENDER_EEVEE';s.eevee.taa_render_samples=6;s.render.fps=24;s.frame_start=1;s.frame_end=126
s.render.resolution_x=s.render.resolution_y=1024;s.render.resolution_percentage=100;s.render.film_transparent=True
s.view_settings.view_transform='Standard';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.world=bpy.data.worlds.new('Studio');s.world.color=(.21,.20,.24)
bpy.ops.object.light_add(type='SUN');light=bpy.context.object;light.data.energy=3.4;light.data.use_shadow=False;light.rotation_euler=Vector((.65,1,-.8)).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add();c=s.camera=bpy.context.object;c.data.type='ORTHO';c.data.ortho_scale=2.42
for f in range(1,127):
 ang=(f-1)*2*pi/48 if f<=48 else -.51*sin((f-48)*pi/78)
 c.location=(6*sin(ang),-6*cos(ang),1.56);c.rotation_euler=(Vector((0,0,1.05))-c.location).to_track_quat('-Z','Y').to_euler()
 for prop in ('location','rotation_euler'):c.keyframe_insert(prop,frame=f)
for o in list(s.objects):
 if o.name.startswith(('Eye','Glint')):
  for f in (1,48,50,52,69,71,73,115,117,119,126):
   o.scale.z=.065 if f in (50,71,117) else 1
   o.keyframe_insert('scale',frame=f)
 if o.name.startswith('Smile'):
  for i,pt in enumerate(o.data.splines[0].points):
   orig=pt.co.copy()
   for f in (1,50,58,110,121):
    u=(i-2)/2
    pt.co=(*face(.047*u,-.107+(.002 if f in [58,110] else .02)*u*u),1)
    pt.keyframe_insert('co',frame=f)
s.frame_set(1)
bpy.ops.object.select_all(action='DESELECT');r.select_set(True);bpy.context.view_layer.objects.active=r
s.render.filepath='//frames/'
if 'stills' in sys.argv:
 for f in [1,7,13,25,60,80,102,94,90,98,107,66]:
  s.frame_set(f)
  if f in (1,60,80,102):
   print(f,[(b.name,tuple(round(x,2) for x in b.tail)) for b in r.pose.bones if b.name.startswith(('UpperArm','Forearm','Shin'))])
  s.render.filepath=str(D/f'test{f}.png');bpy.ops.render.render(write_still=True)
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
