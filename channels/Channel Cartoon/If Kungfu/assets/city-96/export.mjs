import path from 'node:path'
import fs from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createActor,cycles,profile} from './crowd.mjs'
const dir=path.dirname(fileURLToPath(import.meta.url))
const lib=process.env.THREE_DIR||path.resolve(dir,'../../.toon-tools/node_modules/three')
const load=p=>import(pathToFileURL(path.resolve(lib,p)))
const T=await load('build/three.module.js')
const {GLTFExporter}=await load('examples/jsm/exporters/GLTFExporter.js')
const {GLTFLoader}=await load('examples/jsm/loaders/GLTFLoader.js')
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const pan=profile(1).code[0]==='P'
const count=pan?60:96
fs.mkdirSync(path.join(dir,'models'),{recursive:true})
for(let id=1;id<=count;id++){
 if(process.env.ONLY&&!process.env.ONLY.split(",").includes(String(id)))continue
 const a=createActor(T,id,pan?{ink:false}:false),{cloth,root}=a
 const code=profile(id).code,groups=[]
 root.traverse(o=>{
  if(o!==root&&o.name&&(o.isGroup||o.isMesh&&o!==cloth))groups.push(o)
  if(pan&&o.isMesh)o.material=new T.MeshStandardMaterial({color:o.material.uniforms?.base?.value||o.material.color,roughness:.92,side:T.DoubleSide})
 })
 const clips=[],frames=80,attrs={position:[],normal:[]}
 for(const [ci,m] of ['idle','walk','run'].entries()){
  const targets=[4,20,40][ci],base=[0,4,24][ci]
  const times=[],tracks=[],weights=[]
  const recs=groups.map(g=>({g,p:[],r:[],s:[]}))
  for(let j=0;j<=frames;j++){
   const t=j/(frames*cycles[m].hz);times.push(t);a.pose(j===frames?0:t,m)
   for(const {g,p,r,s} of recs){
    p.push(...g.position.toArray());s.push(...g.scale.toArray())
    const q=g.quaternion.toArray()
    if(r.length&&q.reduce((sum,x,i)=>sum+x*r[r.length-4+i],0)<0)q.forEach((x,i)=>q[i]=-x)
    r.push(...q)
   }
   if(cloth){
    const z=targets*j/frames,k=Math.floor(z)
    if(z===k&&j<frames)for(const key in attrs)attrs[key].push(cloth.geometry.attributes[key].clone())
    for(let i=0;i<64;i++)weights.push(i===base+k%targets?1-(z-k):i===base+(k+1)%targets?z-k:0)
   }
  }
  for(const {g,p,r,s} of recs)for(const [key,vals,n] of [['position',p,3],['quaternion',r,4],['scale',s,3]]){
   if(!vals.some((x,i)=>Math.abs(x-vals[i%n])>1e-6))continue
   const Track=n===4?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
   tracks.push(new Track(g.name+'.'+key,times,vals))
  }
  if(cloth)tracks.push(new T.NumberKeyframeTrack(cloth.name+'.morphTargetInfluences',times,weights))
  clips.push(new T.AnimationClip(m,-1,tracks))
 }
 a.pose(0,'idle')
 if(cloth){cloth.geometry.morphAttributes=attrs;cloth.updateMorphTargets()}
 const buf=await new GLTFExporter().parseAsync(root,{binary:true,animations:clips,trs:true})
 const g=await new GLTFLoader().parseAsync(buf,'')
 if(g.animations.length!==3||!Number.isFinite(new T.Box3().setFromObject(g.scene,true).max.y))throw Error(code)
 fs.writeFileSync(path.join(dir,'models',code+'.glb'),new Uint8Array(buf))
 console.log(code,cloth?.name||'-',buf.byteLength)
}
