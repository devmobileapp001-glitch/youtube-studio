import bpy,struct
from pathlib import Path
root=Path(__file__).parent
s=bpy.context.scene
s.render.resolution_x=3840;s.render.resolution_y=2160;s.cycles.samples=8
s.render.image_settings.file_format='PNG';s.render.filepath='//uhd/'
s.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Pine-Crossing-UHD.blend'),compress=True)
with open('/tmp/pine-model.bin','wb') as f:
 def write(fmt,*a):f.write(struct.pack('<'+fmt,*a))
 def mat(m):write('16f',*[x for row in m for x in row])
 light=next(o for o in s.objects if o.type=='LIGHT')
 write('3f',*light.matrix_world.col[2][:3])
 mesh=[o for o in s.objects if o.type=='MESH']
 write('i',len(mesh))
 for o in mesh:
  m=o.data;a=m.color_attributes['Pigment'].data
  write('ii',int(o.visible_shadow),len(m.loop_triangles))
  for t in m.loop_triangles:
   write('3f',*t.normal)
   for i in t.vertices:write('6f',*m.vertices[i].co,*a[i].color[:3])
 for i in range(1,193):
  s.frame_set(i);mat(s.camera.matrix_world.inverted())
  for o in mesh:mat(o.matrix_world)
s.render.resolution_percentage=50;s.cycles.samples=4
s.frame_set(109);s.render.filepath='/tmp/pine-ref.png';bpy.ops.render.render(write_still=True)
