import bpy,time,math,mathutils,json
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=bpy.path.abspath('//Cloudcourt.glb') if bpy.data.filepath else __import__('os').path.abspath('Cloudcourt.glb'))
s.world=bpy.data.worlds.new('Sky')
s.world.color=(.78,.72,.66)
bpy.ops.object.light_add(type='SUN')
sun=bpy.context.object
sun.data.energy=2.36
sun.rotation_euler=mathutils.Vector((10,-7,-16)).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add()
cam=s.camera=bpy.context.object
cam.data.angle=2*math.atan(16/9*math.tan(math.radians(63)/2))
s.render.resolution_x=1920
s.render.resolution_y=1080
s.render.resolution_percentage=100
s.render.engine='CYCLES' if 'cycles' in __import__('sys').argv else 'BLENDER_EEVEE' if bpy.app.version>=(5,0,0) else 'BLENDER_EEVEE_NEXT'
if s.render.engine=='CYCLES':
 s.cycles.samples=8
 s.cycles.max_bounces=3
 s.cycles.use_denoising=True
 prefs=bpy.context.preferences.addons['cycles'].preferences
 prefs.compute_device_type='METAL'
 prefs.refresh_devices()
 for dev in prefs.devices:dev.use=dev.type=='METAL'
 s.cycles.device='GPU'
else:s.eevee.taa_render_samples=8
out=[]
for i in range(5):
 a=.245+i*.003
 cam.location=(7*math.sin(a)*math.cos(.195),1.75-7*math.cos(a)*math.cos(.195),1.77+7*math.sin(.195))
 cam.rotation_euler=(mathutils.Vector((0,1.75,1.77))-cam.location).to_track_quat('-Z','Y').to_euler()
 t=time.perf_counter()
 bpy.ops.render.render()
 out.append(time.perf_counter()-t)
 print('BENCH',out,flush=True)
 with open(s.render.engine+'.json','w') as f:json.dump(out,f)
 if i==0:bpy.data.images['Render Result'].save_render('/tmp/'+s.render.engine+'.png')
