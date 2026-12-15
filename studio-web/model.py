import bpy,sys,os,math
from mathutils import Vector
sys.path.insert(0,os.path.abspath(os.path.join(os.path.dirname(__file__),'../.agents/skills/dung-phim-blender-3d/scripts')))
import blender_kit as kit
out,kind,color=sys.argv[-3:]
kit.clear_scene()
def mat(c):
 return kit.make_mat(c,tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,))
main,black,wood,stone,skin,gold,leaf=[mat(c) for c in [color[1:],'282339','883e30','ddd3c3','ffc89b','ffb84e','257762']]
def ball(name,loc,size,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=loc)
 o=bpy.context.object;o.name=name;o.scale=size;o.data.materials.append(m);bpy.ops.object.shade_smooth()
box=kit.add_box
if kind=='sets':
 box('Courtyard',(0,0,-.17),(14,13,.3),stone,bevel=.1)
 for i in range(3):
  box('Stair',(0,0,.08+i*.16),(7-i*.45,5-i*.45,.16),stone,bevel=.04)
 for x in (-2.6,2.6):
  for y in (-1.55,1.55):
   kit.add_cyl('Pillar',(x,y,2),.17,3.1,wood)
   for z in (.56,3.3):kit.add_cyl('Brass',(x,y,z),.22,.14,gold)
  ball('Lantern',(x,-2.05,2.91),(.26,.26,.38),gold)
 for i in range(9):
  box('Roof',(0,0,3.5+i*.15),(7.6-.44*i,5.3-.57*i,.19),main,bevel=.07)
 for x,y in [(-5,2),(5,1),(-4,-3),(4,4)]:
  kit.add_cyl('Pine trunk',(x,y,1),.13,2,wood)
  for i in range(4):
   bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=1.25-i*.21,depth=2,location=(x,y,1.7+.66*i))
   bpy.context.object.data.materials.append(leaf)
 eye=(9,-16,8);target=(0,0,2)
else:
 kit.add_cyl('Base',(0,0,-.055),1,.1,stone,verts=64)
 ball('Jacket',(0,0,1.21),(.36,.24,.48),main)
 kit.add_cyl('Belt',(0,0,1.04),.328,.12,black)
 ball('Knot',(0,-.33,1.04),(.08,.06,.07),gold)
 ball('Face',(0,0,1.99),(.46,.41,.47),skin)
 ball('Hair',(0,.05,2.19),(.49,.438,.36),black)
 ball('Bun',(0,.14,2.55),(.22,.22,.21),black)
 kit.add_cyl('Tie',(0,.13,2.44),.203,.065,gold)
 for s in [-1,1]:
  ball('Pants',(s*.19,0,.56),(.174,.18,.46),black)
  ball('Boot',(s*.19,-.075,.135),(.175,.245,.13),main)
  ball('Sleeve',(s*.416,0,1.28),(.14,.177,.34),main)
  ball('Hand',(s*.425,-.02,.96),(.107,.115,.14),skin)
  ball('Eye',(s*.17,-.383,1.97),(.052,.033,.076),black)
  ball('Light',(s*.17-.017,-.414,1.999),(.014,.01,.016),stone)
  ball('Ear',(s*.451,0,1.97),(.08,.08,.11),skin)
 ball('Smile',(0,-.383,1.83),(.068,.015,.014),wood)
 eye=(2.3,-6,2.8);target=(0,0,1.36)
sc=bpy.context.scene
bpy.ops.object.camera_add(location=eye);cam=bpy.context.object;sc.camera=cam
cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=47
bpy.ops.object.light_add(type='SUN',location=(4,-4,7));sun=bpy.context.object;sun.rotation_euler=(.6,-.4,-.45);sun.data.energy=3;sun.data.angle=.18
sc.world=bpy.data.worlds.new("Sky");sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.69,.8,1,1)
sc.render.engine='CYCLES';sc.cycles.samples=5;sc.cycles.use_denoising=True
sc.render.resolution_x=900;sc.render.resolution_y=760;sc.render.resolution_percentage=100
sc.render.filepath=out+'/preview.png'
bpy.ops.wm.save_as_mainfile(filepath=out+'/model.blend')
bpy.ops.render.render(write_still=True)
