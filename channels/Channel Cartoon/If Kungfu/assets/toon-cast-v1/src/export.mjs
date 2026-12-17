import path from 'node:path'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createRequire} from 'node:module'
const lib=process.env.THREE_DIR||path.dirname(path.dirname(createRequire(path.resolve('local.cjs')).resolve('three')))
const load=p=>import(pathToFileURL(path.resolve(lib,p)))
const T=await load('build/three.module.js')
const {GLTFExporter}=await load('examples/jsm/exporters/GLTFExporter.js')
const {GLTFLoader}=await load('examples/jsm/loaders/GLTFLoader.js')
const dir=path.resolve(process.argv[2])
const {createActor,cycles}=await import(pathToFileURL(path.join(dir,'actor.mjs')))
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const a=createActor(T),shirt=a.parts.shirt
const sample=(m,t)=>a.pose(t,m,{travel:false,grip:.38})
sample('idle',0)
const groups=[...(a.parts.hair?[a.parts.hair,...a.parts.hair.children.filter(n=>n.isGroup)]:[]),...a.root.children[0].children,...a.parts.face.children.filter(n=>n.isGroup)],clips=[]
let next=0
for(const g of groups)if(!g.name)g.name='detail_'+(++next)
const N=40,M=path.basename(dir)==='Orin'?40:20,attrs={position:[],normal:[]}
for(const [ci,m] of ['idle','walk','run'].entries()){
 const times=[],tracks=[],weights=[]
 const records=groups.map(g=>({g,p:[],r:[],s:[]}))
 for(let j=0;j<=N;j++){
  let t=j/(N*cycles[m].hz);times.push(t);sample(m,t)
  for(const {g,p,r,s} of records){
   p.push(...g.position.toArray());s.push(...g.scale.toArray())
   const q=g.quaternion.toArray()
   if(r.length&&q.reduce((sum,x,i)=>sum+x*r[r.length-4+i],0)<0)q.forEach((x,i)=>q[i]=-x)
   r.push(...q)
  }
  let z=M*j/N,k=Math.floor(z)
  for(let i=0;i<3*M;i++)weights.push(i===ci*M+k%M?1-(z-k):i===ci*M+(k+1)%M?z-k:0)
 }
 for(let j=0;j<M;j++){
  sample(m,j/(M*cycles[m].hz))
  for(const key in attrs)attrs[key].push(shirt.geometry.attributes[key].clone())
 }
 for(const {g,p,r,s} of records){
  for(const [key,values,n] of [['position',p,3],['quaternion',r,4],['scale',s,3]]){
   if(!values.some((x,i)=>Math.abs(x-values[i%n])>1e-6))continue
   const Track=n===4?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
   tracks.push(new Track(g.name+'.'+key,times,values))
  }
 }
 tracks.push(new T.NumberKeyframeTrack('shirt.morphTargetInfluences',times,weights))
 clips.push(new T.AnimationClip(m,-1,tracks))
}
sample('idle',0)
shirt.geometry.morphAttributes=attrs;shirt.updateMorphTargets()
const remove=[]
a.root.traverse(o=>{
 if(o.userData.edge)remove.push(o)
 else if(o.isMesh){
 const color=o.material.uniforms?.base?.value||o.material.color
 o.material=new T.MeshStandardMaterial({color,roughness:.92,side:T.DoubleSide})
 if(o===shirt){
 const uv=o.geometry.attributes.uv,colors=[]
 const name=path.basename(dir),base=color
 for(let i=0;i<uv.count;i++){
 const x=uv.getX(i),y=uv.getY(i),u=x>.5?x-1:x,mid=.365+.022*Math.sin(6.283*x),sep=Math.abs(y-mid)
 let c=null
 if(y<.05)c=0x272334
 if(y===.05||Math.abs(y-.061)<.012)c=0xe9af53
 if(name==='Amara'&&Math.abs(y-.192)+Math.abs((16*x)%1-.5)*.2<.065)c=0x843b26
 if(name==='Kian'&&y>.425&&Math.abs(u)<.015)c=0x282231
 if(name==='Orin'&&Math.abs(Math.abs(u)-.14)<.032)c=0x282231
 if(name==='Nari'&&y>.425){
 const cross=.45*(y-.661)+.02
 if(Math.abs(u-cross)<.035||y>.64&&Math.abs(u+cross)<.03)c=0xffebcc
 }
 if(name==='Amara'&&y>.425&&Math.abs(u)<.07+.13*(y-.48))c=0x282231
 if(sep<.062)c=name==='Nari'?0xf4c78e:name==='Orin'?0xa4472c:0x282231
 if(Math.abs(sep-.055)<.01)c=0xe9af53
 colors.push(...(c===null?base:new T.Color(c)).toArray())
 }
 o.material.color.set(0xffffff);o.material.vertexColors=true
 o.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 }
 }
})
remove.forEach(o=>o.removeFromParent())
let buf=await new GLTFExporter().parseAsync(a.root,{binary:true,animations:clips,trs:true})
const gltf=await new GLTFLoader().parseAsync(buf,'')
if(gltf.animations.length!==3)throw Error('Missing clips')
for(let clip of gltf.animations){
 let mx=new T.AnimationMixer(gltf.scene);mx.clipAction(clip).play();mx.setTime(.319)
 gltf.scene.updateMatrixWorld(true)
 const weights=gltf.scene.getObjectByName('shirt').morphTargetInfluences
 if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>.001)throw Error('Missing cloth animation')
 console.log(clip.name,clip.duration,clip.tracks.length)
 mx.stopAllAction()
}
fs.writeFileSync(path.join(dir,'model.glb'),new Uint8Array(buf),{flag:'wx'})
