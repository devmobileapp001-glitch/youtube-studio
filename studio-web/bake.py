"""Bind the evaluated first pose to sampled Blender bones, preserving rigid components."""
import bpy, mathutils, math, json, struct, os, sys, shutil, csv
import numpy as np
from pathlib import Path
out=Path(__file__).parent/'models';out.mkdir(exist_ok=True)
src=Path(__file__).parent/'.bind-poses'
C=mathutils.Matrix.Rotation(-math.pi/2,4,'X')
def bake(m):
 file=m['key']+'.glb'
 buf=(src/file).read_bytes()
 size=struct.unpack_from('<I',buf,12)[0]
 g=json.loads(buf[20:20+size]);binary=bytearray(buf[28+size:])
 def acc(a,fmt,kind=5126,bounds=False):
  a=np.array(a,dtype='<f4' if kind==5126 else '<u2')
  view=len(g['bufferViews'])
  g['bufferViews'].append(dict(buffer=0,byteOffset=len(binary),byteLength=a.nbytes))
  binary.extend(a.tobytes());binary.extend(bytes((-len(binary))%4))
  ent=dict(bufferView=view,componentType=kind,count=len(a),type=fmt)
  if bounds:ent.update(min=[float(a.min())],max=[float(a.max())])
  g['accessors'].append(ent);return len(g['accessors'])-1
 def positions(i):
  a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
  return np.frombuffer(binary,dtype='<f4',offset=v.get('byteOffset',0)+a.get('byteOffset',0),count=a['count']*3).reshape(-1,3).copy()
 bpy.ops.wm.open_mainfile(filepath=os.path.abspath(m['source']),use_scripts=False,load_ui=False)
 s=bpy.context.scene;root=s.objects[m['part']]
 s.frame_set(s.frame_start);obs=[root]+list(root.children_recursive)
 dep=bpy.context.evaluated_depsgraph_get()
 nodes=g['nodes'];meshes=list(nodes)
 # Object controls, armatures and pose bones share a single transform tree.
 pairs=[];parents=[];keys={}
 def reg(o,b=None):
  key=(o.name,b.name if b else '')
  if key in keys:return keys[key]
  parent=None
  if b:parent=reg(o,b.parent)
  elif o!=root and o.parent:
   p=o.parent;parent=reg(p,p.pose.bones.get(o.parent_bone) if o.parent_type=='BONE' else None)
  i=len(pairs);keys[key]=i;pairs.append((o,b));parents.append(parent)
  return i
 for o in obs:
  if o.type in ('EMPTY','ARMATURE') or o.animation_data or o==root:reg(o)
  if o.type=='ARMATURE':
   for b in o.pose.bones:reg(o,b)
 for node in meshes:
  o=s.objects.get(node['name'][5:])
  if not o or o not in obs:raise Exception(node['name'])
  if (o.name,'') in keys:default=reg(o)
  elif o.parent_type=='BONE':default=reg(o.parent,o.parent.pose.bones[o.parent_bone])
  else:
   par=o.parent
   while par and (par.name,'') not in keys:par=par.parent
   default=reg(par or root)
  mod=next((md for md in o.modifiers if md.type=='ARMATURE' and md.object and md.object in obs),None)
  tree=None
  if mod and o.type=='MESH':
   arm=mod.object
   groups={vg.index:reg(arm,arm.pose.bones[vg.name]) for vg in o.vertex_groups if vg.name in arm.pose.bones}
   ev=o.evaluated_get(dep);verts=ev.data.vertices
   tree=mathutils.kdtree.KDTree(len(verts))
   weights=[];world=C@ev.matrix_world
   for i,v in enumerate(verts):
    tree.insert(world@v.co,i)
    row=sorted([(w.weight,groups[w.group]) for w in v.groups if w.group in groups and w.weight>.00001],reverse=True)[:4] or [(1.,default)]
    total=sum(w for w,k in row);weights.append([(w/total,k) for w,k in row]+[(0,0)]*(4-len(row)))
   tree.balance();weights=np.array(weights)
  node['skin']=0
  for prim in g['meshes'][node['mesh']]['primitives']:
   attr=prim['attributes'];pos=positions(attr['POSITION'])
   if tree:
    ids=[tree.find(v)[1] for v in pos];w=weights[ids,:,0];j=weights[ids,:,1]
   else:
    w=np.zeros((len(pos),4));w[:,0]=1;j=w*default
   attr['JOINTS_0']=acc(j,'VEC4',5123);attr['WEIGHTS_0']=acc(w,'VEC4')
 # Deformation modifiers are no longer needed for transform sampling.
 for o in obs:
  if o.type=='MESH':
   for md in o.modifiers:md.show_viewport=False
 base=len(nodes)
 for i,(o,b) in enumerate(pairs):
  nodes.append(dict(name='J'+str(i)+'_'+(b.name if b else o.name)))
  if parents[i] is None:g['scenes'][0]['nodes'].append(base+i)
  else:nodes[base+parents[i]].setdefault('children',[]).append(base+i)
 frames=list(range(s.frame_start,s.frame_end+1));rate=s.render.fps/s.render.fps_base
 samples=[];inv=[]
 for f in frames:
  s.frame_set(f)
  mw=[C@o.matrix_world@b.matrix if b else C@o.matrix_world for o,b in pairs]
  if not inv:inv=[list(np.array(t.inverted_safe()).T.ravel()) for t in mw]
  pose=[]
  for i,t in enumerate(mw):
   local=mw[parents[i]].inverted_safe()@t if parents[i]!=None else t
   loc,r,sc=local.decompose()
   pose.append([*loc,r.x,r.y,r.z,r.w,*sc])
  samples.append(pose)
 samples=np.array(samples)
 assert np.isfinite(samples).all()
 g['skins']=[dict(inverseBindMatrices=acc(inv,'MAT4'),joints=list(range(base,len(nodes))))]
 anim=dict(name=m['name']+' · '+m['version'],channels=[],samplers=[])
 times=acc(np.arange(len(frames))/rate,'SCALAR',bounds=True)
 for i in range(len(pairs)):
  for prop,a,b in [('translation',0,3),('rotation',3,7),('scale',7,10)]:
   data=samples[:,i,a:b]
   if prop=='rotation':
    for f in range(1,len(data)):
     if data[f]@data[f-1]<0:data[f]*=-1
   nodes[base+i][prop]=data[0].tolist()
   if np.max(np.abs(data-data[0]))<.00001:continue
   anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=base+i,path=prop)))
   anim['samplers'].append(dict(input=times,output=acc(data,'VEC'+str(b-a)),interpolation='LINEAR'))
 assert anim['channels'],m
 g['animations']=[anim]
 g['buffers'][0]['byteLength']=len(binary)
 meta=json.dumps(g,separators=(',',':')).encode();meta+=b' '*((-len(meta))%4)
 output=struct.pack('<4sIIII',b'glTF',2,28+len(meta)+len(binary),len(meta),0x4e4f534a)+meta+struct.pack('<II',len(binary),0x004e4942)+binary
 (out/file).write_bytes(output)

 m.update(bytes=len(output),joints=len(pairs),duration=(len(frames)-1)/rate,tracks=len(anim['channels']))
 print('BAKED',m['name'],len(output),len(pairs),len(anim['channels']),flush=True)
allrows=json.loads((src/'models.json').read_text())
rows=[]
assert len(allrows)==len(set(a['name'] for a in allrows))==10
for row in allrows:
 bake(row);rows.append(row)
(out/'models.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
with open(out/'catalog.csv','w',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
