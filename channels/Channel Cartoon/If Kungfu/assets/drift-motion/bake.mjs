import fs from 'node:fs'
import * as T from '../../.toon-tools/node_modules/three/build/three.module.js'
import {rig as singleRig,moves as singles} from './motion.mjs'
import {performer,forms} from './forms/sequence.mjs'
const hook=process.argv.includes('--hook')
const onlyForms=process.argv.includes('--six')
const onlyReactions=process.argv.includes('--reactions')
const longForm=hook||onlyForms||onlyReactions||process.argv.includes('--forms')
const moves=longForm?forms.filter(m=>!!m.solo===hook&&!!m.react===onlyReactions&&(!onlyForms||!m.ground)):singles,rig=longForm?performer:singleRig
const base=fs.readFileSync('../magic-toon-v6/DriftPlus/model.glb'),end=20+base.readUInt32LE(12)
const doc=JSON.parse(base.subarray(20,end)),bins=[base.subarray(end+8)],actor=rig(T,true)
let size=bins[0].length
function accessor(raw,width,range=false){
 const nums=new Float32Array(raw)
 if(!nums.every(Number.isFinite))throw Error('nonfinite')
 const view=doc.bufferViews.push({buffer:0,byteOffset:size,byteLength:nums.byteLength})-1
 bins.push(Buffer.from(nums.buffer));size+=nums.byteLength
 const a={bufferView:view,componentType:5126,count:nums.length/width,type:['','SCALAR','VEC2','VEC3','VEC4'][width]}
 if(range){
  a.min=[];a.max=[]
  for(let j=0;j<width;j++){
   const vals=nums.filter((v,i)=>i%width===j)
   a.min.push(Math.min(...vals));a.max.push(Math.max(...vals))
  }
 }
 return doc.accessors.push(a)-1
}
const nodes=doc.nodes,idx=name=>nodes.findIndex(n=>n.name===name)
for(const side of actor.sides)nodes[idx(side.hand.name)].scale=side.hand.scale.toArray()
const tracks=[]
function bind(obj,n,paths){
 if(n<0)throw Error(obj.name)
 for(const path of paths){
  const key={translation:'position',rotation:'quaternion',scale:'scale'}[path]
  tracks.push({n,path,width:path==='rotation'?4:3,get:()=>obj[key].toArray()})
 }
}
for(const key of ['body','neck','shirt','pelvis','head','hair','hero']){
 const paths=key==='hair'?['rotation']:key==='hero'?['translation','rotation']:['translation','rotation']
 if(key==='neck')paths.push('scale')
 bind(actor.parts[key],idx(key),paths)
}
for(const o of actor.parts.hair.children.filter(o=>o.isGroup))bind(o,idx(o.name),['rotation'])
for(const side of actor.sides){
 for(const k of ['thigh','shin','shoe','upper','lower','hand']){
  let obj=side[k];bind(obj,idx(obj.name),['translation','rotation',...(['upper','lower','shin','thigh'].includes(k)?['scale']:[])])
 }
 const ids=nodes[nodes[idx(side.hand.name)].children[0]].children,objs=side.hand.children[0].children
 for(let j=4;j<14;j+=2){
  const digit=objs[j],tip=objs[j+1],n=ids[j],mesh=doc.meshes[nodes[n].mesh],prim=mesh.primitives[0]
  const pos=doc.accessors[prim.attributes.POSITION],v=doc.bufferViews[pos.bufferView]
  const ref=new Float32Array(base.buffer,base.byteOffset+end+8+(v.byteOffset||0)+(pos.byteOffset||0),pos.count*3)
  if(pos.count!==475||(v.byteStride&&v.byteStride!==12))throw Error('Unexpected finger geometry')
  prim.targets=[]
  for(const grip of [0,.25,.5,.75,1]){
   side.flex(grip,.1*(1-grip))
   const delta=digit.geometry.attributes.position.array.map((x,i)=>x-ref[i])
   prim.targets.push({POSITION:accessor(delta,3,true)})
  }
  mesh.weights=[0,0,0,0,0]
  tracks.push({n,path:'weights',width:5,get:p=>{
   const f=(side.s<0?p.l:p.r)[3]*4
   return [0,1,2,3,4].map(i=>Math.max(0,1-Math.abs(f-i)))
  }})
  bind(tip,ids[j+1],['rotation','translation'])
 }
}
// The upper and lower shirt rotate about the same waist pivot. Each weight
// stores one coefficient of the relative 3x3 rotation minus the identity.
{
 const n=idx('shirt'),mesh=doc.meshes[nodes[n].mesh],prim=mesh.primitives[0]
 if(doc.accessors[prim.attributes.POSITION].count!==actor.parts.shirt.geometry.attributes.position.count)throw Error('shirt topology changed')
 const original=prim.targets.length,added=9+actor.hemCount
 // Preserve all original idle/walk/run cloth channels. The weight vector has
 // one entry per target, so pad each original time sample for the additional waist and hem controls.
 for(const clip of doc.animations){
  for(const channel of clip.channels){
   if(channel.target.node!==n||channel.target.path!=='weights')continue
   const sampler=clip.samplers[channel.sampler],acc=doc.accessors[sampler.output],view=doc.bufferViews[acc.bufferView]
   if(acc.componentType!==5126||acc.count%original||view.byteStride>4)throw Error('shirt sampler layout')
   const values=new Float32Array(base.buffer,base.byteOffset+end+8+(view.byteOffset||0)+(acc.byteOffset||0),acc.count)
   const padded=new Float32Array((original+added)*acc.count/original)
   for(let k=0;k<acc.count/original;k++)padded.set(values.subarray(k*original,(k+1)*original),k*(original+added))
   sampler.output=accessor(padded,1)
  }
 }
 for(let c=0;c<3;c++)for(let r=0;r<3;r++){
  const {pos,norm}=actor.torsoBasis(c,r)
  prim.targets.push({POSITION:accessor(pos,3,true),NORMAL:accessor(norm,3)})
 }
 mesh.extras.targetNames.push(...Array.from({length:9},(_,i)=>'Waist'+i))
 for(let i=0;i<actor.hemCount;i++){
  const {pos,norm}=actor.hemBasis(i)
  prim.targets.push({POSITION:accessor(pos,3,true),NORMAL:accessor(norm,3)})
  mesh.extras.targetNames.push('Hem'+i)
 }
 mesh.weights.push(...Array(added).fill(0))
 tracks.push({n,path:'weights',width:original+added,get:p=>[...Array(original).fill(0),...p.fabric]})
}
for(const i of [0,3]){
 const eye=actor.parts.face.children[i].children[0]
 bind(actor.parts.face.children[i+2],idx('detail_'+(i+3)),['rotation','translation'])
 tracks.push({n:idx('EyeSurface'+i),path:'weights',width:eye.morphTargetInfluences.length,get:()=>eye.morphTargetInfluences})
}
const catalog=['id,group,name,duration_s,beats']
for(const m of moves){
 const anim={name:m.id+' - '+m.name,channels:[],samplers:[],extras:{style:m.group,beats:m.keys.map(k=>k.t)}}
 if(longForm)anim.extras.choreography=m.actions
 if(m.leaps?.length)anim.extras.leaps=m.leaps
 if(onlyReactions)anim.extras.events=m.events
 const times=[0]
 for(let j=1;j<m.keys.length;j++){
  const a=m.keys[j-1].t,b=m.keys[j].t,N=Math.ceil((b-a)*60)
  if(m.keys[j].hold)times.push(a+m.keys[j].hold)
  for(let k=1;k<=N;k++)times.push(a+(b-a)*k/N)
 }
 const samples=[...new Set(times.map(Math.fround))].sort((x,y)=>x-y)
 // Refine only intervals with a large fabric change. glTF interpolates
 // morph weights linearly even when the thigh crosses a panel tangentially.
 const coarse=samples.splice(0)
 let lastWeights
 for(const t of coarse){
  const weights=actor.apply(m,t).p.fabric
  if(lastWeights){
   const jump=weights.reduce((v,w,j)=>Math.max(v,Math.abs(w-lastWeights[j])),0)
   const steps=Math.min(6,Math.ceil(jump/.032)),prev=samples.at(-1)
   for(let j=1;j<steps;j++)samples.push(Math.fround(prev+(t-prev)*j/steps))
  }
  samples.push(t)
  lastWeights=weights
 }
 const input=accessor(samples,1,true)
 const data=tracks.map(()=>[])
 for(const t of samples){
  const {p}=actor.apply(m,t)
  for(const side of actor.sides){
   const g=(side.s<0?p.l:p.r)[3]
   if(side.last!==g){side.flex(g,.1*(1-g));side.last=g}
  }
  tracks.forEach(({get,path,width},i)=>{
   let vals=get(p),ar=data[i]
   if(path==='rotation'&&ar.length&&vals.reduce((s,x,j)=>s+x*ar[ar.length-4+j],0)<0)vals=vals.map(x=>-x)
   ar.push(...vals)
  })
 }
 tracks.forEach(({n,path,width},i)=>{
  const ar=data[i],orig=nodes[n][path]||({scale:[1,1,1],rotation:[0,0,0,1],translation:[0,0,0]})[path]
  if(orig&&ar.every((v,j)=>Math.abs(v-orig[j%width])<1e-6))return
  const output=accessor(ar,path==='weights'?1:width)
  const sampler=anim.samplers.push({input,output,interpolation:'LINEAR'})-1
  anim.channels.push({sampler,target:{node:n,path}})
 })
 doc.animations.push(anim)
 catalog.push([m.id,JSON.stringify(m.group),JSON.stringify(m.name),m.duration.toFixed(2),m.keys.length-1].join(','))
}
doc.buffers[0].byteLength=size
let json=Buffer.from(JSON.stringify(doc));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)])
const u=n=>{let b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
const file=Buffer.concat([base.subarray(0,8),u(28+json.length+size),u(json.length),Buffer.from('JSON'),json,u(size),Buffer.from('BIN\0'),...bins])
fs.writeFileSync(hook?'forms/DriftPlus-TK01.glb':onlyReactions?'forms/DriftPlus-Reactions.glb':onlyForms?'forms/DriftPlus-6.glb':longForm?'forms/DriftPlus-10.glb':'DriftPlus-126.glb',file)
if(!hook&&!onlyForms)fs.writeFileSync(onlyReactions?'forms/reactions.csv':longForm?'forms/catalog.csv':'catalog.csv','\ufeff'+catalog.join('\n'))
console.log(file.length,doc.animations.length)
