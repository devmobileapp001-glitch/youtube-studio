"""Blender background exporter. Read evaluated geometry without changing source files."""
import bpy,sys,os,hashlib,json,re,math
from pathlib import Path
root=Path.cwd()
out=Path(__file__).parent/'.bind-poses'
chosen=['93f089f0e994f5e0', '81c07d22eed75fd0', 'f029ea95f8444ad9', 'a6eb34d7cebabf7b', '596c188f1a59f59c', 'b92b1dd076367ee4', 'e49a8aa88c4a8bc8', 'be1f877752fdaf35', '88bd125779e2663a', '56de5629fa271234']
out.mkdir(exist_ok=True)
items=[]
sources=[p for p in (root/'channels').rglob('*.blend') if any(s in str(p).lower() for s in ['nhan-vat','reed','rig-v4','nhanvat'])]
sources+=list((root/'ThreeJS/Stride').glob('*.blend'))
def color(m):
 if m is None:return (.4,.45,.48,1)
 if m.node_tree:
  nodes=list(m.node_tree.nodes)
  for n in nodes:
   if n.type=='RGB':return tuple(n.outputs[0].default_value)
  for n in nodes:
   if n.type=='VALTORGB':return tuple(n.color_ramp.evaluate(.74))[:3]+(1,)
  for n in nodes:
   if n.type in ['BSDF_PRINCIPLED','EMISSION','BSDF_DIFFUSE']:
    return tuple(n.inputs[0].default_value)[:3]+(1,)
 return tuple(m.diffuse_color)
def export(p,arm,s,dep):
 raw=arm.name
 name=re.sub('^(ProRig_|Rig_|Char_)|_Root$','',raw)
 if raw.startswith('VoSi'):name='Võ sĩ'
 if raw=='Hips':name='Stride'
 name=name[0].upper()+name[1:]
 version=p.parent.name if p.stem in ['Reed'] or p.parent.name.startswith(('cast-','vo-si-')) else p.stem
 rel=p.relative_to(root).as_posix()
 key=hashlib.sha256((rel+'#'+raw).encode()).hexdigest()[:16]
 if key not in chosen:return
 target=out/(key+'.glb')
 objs=[arm]+list(arm.children_recursive)
 stats=dict(key=key,name=name,part=raw,version=version,source=rel,channel=rel.split('/')[1] if rel.startswith('channels/') else 'ThreeJS',bones=sum(len(o.data.bones) for o in objs if o.type=='ARMATURE'))
 if raw in ('boy','girl') or '--rebuild' in sys.argv or not target.exists() or target.stat().st_size>30000000 or p.stat().st_mtime>target.stat().st_mtime:
  mats={};new=[]
  for ob in objs:
   if ob.type not in ['MESH','CURVE','SURFACE','FONT'] or ob.hide_render or 'profile' in ob.name.lower():continue
   ev=ob.evaluated_get(dep)
   mesh=bpy.data.meshes.new_from_object(ev,depsgraph=dep)
   if not mesh or not len(mesh.polygons):continue
   if len(mesh.vertices)>150000:
    import numpy as np
    v=np.empty(len(mesh.vertices)*3,dtype=np.float32)
    mesh.vertices.foreach_get('co',v)
    v=v.reshape((-1,3))
    step=np.ptp(v,axis=0).max()/58
    bins=np.rint((v-v.min(0))/step).astype(np.int32)
    _,idx,mapping=np.unique(bins@np.array([1,128,16384]),return_index=True,return_inverse=True)
    ids=np.empty(len(mesh.loop_triangles)*3,dtype=np.int32)
    mesh.loop_triangles.foreach_get('vertices',ids)
    tri=mapping[ids].reshape((-1,3))
    tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,0]!=tri[:,2])&(tri[:,1]!=tri[:,2])]
    mat=mesh.materials[0]
    mesh=bpy.data.meshes.new('Shoe');mesh.from_pydata(v[idx].tolist(),[],tri.tolist());mesh.materials.append(mat)
    mesh.validate();mesh.update()
   mesh.transform(ev.matrix_world)
   if ev.matrix_world.to_3x3().determinant()<0:mesh.flip_normals()
   if not mesh.materials:mesh.materials.append(None)
   for i,m in enumerate(list(mesh.materials)):
    c=color(m)
    face=raw in ('boy','girl') and m and 'face' in m.name
    slot=(c,bool(face))
    if slot not in mats:
     material=bpy.data.materials.new('StudioColor');material.diffuse_color=c;material.roughness=.82;material.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=c
     if m and any(t in m.name.lower() for t in ['outline','ink']):material.use_backface_culling=True
     if face:
      import numpy as np
      im=bpy.data.images.load(str(out.parent/'faces'/(raw+'_0001.png')))
      a=np.array(im.pixels[:],dtype=np.float32).reshape(-1,4)
      a[:,:3]=a[:,:3]*a[:,3:]+np.array(c[:3])*(1-a[:,3:])
      a[:,3]=1
      im.pixels[:]=a.flatten();im.update();im.pack()
      node=material.node_tree.nodes.new('ShaderNodeTexImage');node.image=im
      material.node_tree.links.new(node.outputs[0],material.node_tree.nodes.get('Principled BSDF').inputs[0])
     mats[slot]=material
    mesh.materials[i]=mats[slot]
   new.append(bpy.data.objects.new('View_'+ob.name,mesh))
  if not new:return
  bpy.ops.object.select_all(action='DESELECT')
  for o in new:s.collection.objects.link(o);o.select_set(True)
  bpy.context.view_layer.objects.active=new[0]
  bpy.ops.export_scene.gltf(filepath=str(target),use_selection=True,export_format='GLB',export_animations=False,export_skins=False,export_texcoords=raw in ('boy','girl'),export_attributes=False,export_all_vertex_colors=False,export_vertex_color='NONE')
  for o in new:bpy.data.objects.remove(o,do_unlink=True)
 stats['bytes']=target.stat().st_size
 items.append(stats)
 print('DONE',name,version,stats['bytes'],flush=True)
 (out/'models.json').write_text(json.dumps(items,ensure_ascii=False,indent=2))
for p in sorted(sources):
 bpy.ops.wm.open_mainfile(filepath=str(p),load_ui=False,use_scripts=False)
 s=bpy.context.scene
 s.frame_set(s.frame_start)
 for a in list(s.objects):
  if a.parent or not re.match('^(ProRig_|Rig_|Char_|VoSi_|boy$|girl$|Hips$)',a.name) or len(a.children_recursive)<4:continue
  export(p,a,s,bpy.context.evaluated_depsgraph_get())
