import fs from 'node:fs'
const T=await import(process.env.THREE_DIR+'/build/three.module.js')
const {GLTFLoader}=await import(process.env.THREE_DIR+'/examples/jsm/loaders/GLTFLoader.js')
const V=()=>new T.Vector3(),ray=new T.Ray(),hit=V()
const files=process.argv.slice(2)
if(!files.length)throw Error('Pass GLB paths')
let failed=false
function segments(a,b,c,d,e){
 ray.origin.copy(a);ray.direction.subVectors(b,a)
 if(!ray.intersectTriangle(c,d,e,false,hit))return false
 return hit.distanceToSquared(a)<ray.direction.lengthSq()
}
function vertices(o){
 const a=o.geometry.attributes.position,morph=o.geometry.morphAttributes.position||[]
 const points=o.points??=Array.from({length:a.count},V)
 for(let i=0;i<a.count;i++)points[i].fromBufferAttribute(a,i)
 const tmp=V()
 for(let j=0;j<morph.length;j++){
  const k=o.morphTargetInfluences[j]
  if(!k)continue
  for(let i=0;i<a.count;i++)points[i].addScaledVector(tmp.fromBufferAttribute(morph[j],i),k)
 }
 for(const v of points)v.applyMatrix4(o.matrixWorld)
 return points
}
function collision(cloth,legs){
 const grid=new Map(),h=vertices(cloth),idx=cloth.geometry.index.array
 let low=Infinity,high=-Infinity
 const bin=x=>Math.floor(x*19)
 for(let i=0;i<idx.length;i+=3){
  const a=h[idx[i]],b=h[idx[i+1]],c=h[idx[i+2]]
  const y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y)
  low=Math.min(low,y0);high=Math.max(high,y1)
  for(let y=bin(y0);y<=bin(y1);y++)for(let x=bin(Math.min(a.x,b.x,c.x));x<=bin(Math.max(a.x,b.x,c.x));x++)for(let z=bin(Math.min(a.z,b.z,c.z));z<=bin(Math.max(a.z,b.z,c.z));z++){
   const key=y*65536+x*256+z
   if(!grid.has(key))grid.set(key,[])
   grid.get(key).push(i)
  }
 }
 if(!isFinite(low))throw Error('bad vertices')
 for(const o of legs){
  const pts=vertices(o),ix=o.geometry.index.array
  for(let i=0;i<ix.length;i+=3){
   const a=pts[ix[i]],b=pts[ix[i+1]],c=pts[ix[i+2]]
   const y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y)
   if(y1<low||y0>high)continue
   const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x),z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z)
   for(let y=bin(y0);y<=bin(y1);y++)for(let x=bin(x0);x<=bin(x1);x++)for(let z=bin(z0);z<=bin(z1);z++){
    const ids=grid.get(y*65536+x*256+z)
    if(!ids)continue
    for(const k of ids){
     const d=h[idx[k]],e=h[idx[k+1]],f=h[idx[k+2]]
     if(Math.max(d.x,e.x,f.x)<x0||Math.min(d.x,e.x,f.x)>x1||Math.max(d.y,e.y,f.y)<y0||Math.min(d.y,e.y,f.y)>y1||Math.max(d.z,e.z,f.z)<z0||Math.min(d.z,e.z,f.z)>z1)continue
     if(segments(a,b,d,e,f)||segments(b,c,d,e,f)||segments(c,a,d,e,f)||segments(d,e,a,b,c)||segments(e,f,a,b,c)||segments(f,d,a,b,c))return [o.name,o.parent.name,k,...hit.toArray().map(x=>x.toFixed(3))]
    }
   }
  }
 }
}
for(const file of files){
 const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(fs.readFileSync(file)).buffer,'')
 const cloth=scene.getObjectByName('shirt')||scene.getObjectByName('Hem')||scene.getObjectByName('Drape')
 if(animations.length!==3)throw Error(file)
 if(!cloth){console.log(file,'short');continue}
 const legs=[]
 scene.traverse(o=>{if(o.isMesh&&/thigh|shin|pelvis/i.test(o.name+' '+o.parent?.name))legs.push(o)})
 if(legs.length<5)throw Error(file)
 const mixer=new T.AnimationMixer(scene)
 let total=0,bad=0
 for(const clip of animations){
  const action=mixer.clipAction(clip);action.play()
  const samples=clip.name==='idle'?4:+(process.env.FRAMES||80)
  for(let j=0;j<samples;j++){
   mixer.setTime(clip.duration*j/samples);scene.updateMatrixWorld(true)
   if(Math.abs(cloth.morphTargetInfluences.reduce((a,b)=>a+b,0)-1)>.001)throw Error(file)
   const result=collision(cloth,legs)
   if(result){if(bad<4)console.log('hit',file,clip.name,j,...result);bad++}
   total++
  }
  mixer.stopAllAction()
 }
 if(bad)failed=true
 console.log(file,bad,total)
}

if(failed)process.exitCode=1
