import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {createStudio} from 'engine/studio.js'
import * as cast from 'engine/cast.js'
import {walkStep} from 'engine/walk.js'
import {bossVexar,poseBoss} from 'engine/boss-and-titan.js'
import {alienTrueForm} from 'engine/alien-assets.js'
import {thugBrute,thugSlick} from '/youtube-studio/channels/If do/videos/100k-punches-10-years/nhan-vat-3d/thugs-iron-fang.js'
const S=createStudio({W:360,H:360,ss:1,fog:null})
export async function build(name){
 let p,advance,duration=1.2
 if(name==='Vexar'){p=bossVexar(S);duration=3.2;advance=t=>poseBoss(p,'hover',t,.5)}
 else if(name==='Alien'){p=alienTrueForm(S);duration=2;advance=t=>p.set(t)}
 else{
 const o=cast[name.toUpperCase()]
 p=o?cast.accessories(S,S.person({...o,main:true}),o):name==='Brute'?thugBrute(S):thugSlick(S)
 if(o)p.setFace({open:1,smile:.26,look:[0,0]})
 advance=t=>{let {headBob}=walkStep(S,p,t,{x0:0,z0:0,ang:0,speed:1.1/duration})
 p.root.position.z=0;p.head.rotation.set(headBob[0],headBob[1],0);p.update();p.tick(t,.5)}
 }
 const root=p.root,scene=new T.Scene(),bones=[],motions=[],parts=[]
 function joint(parent,sample){
  const b=new T.Bone();b.name='Joint_'+bones.length;bones.push(b);parent.add(b)
  motions.push({b,sample,positions:[],rotations:[],scales:[]})
  return b
 }
 const tubes=new Set([...(p.arms||[]),...(p.legs||[])].map(a=>a.tube?.mesh))
 advance(0);root.updateMatrixWorld(true)
 function visit(obj,parent){
  if(!obj.visible||obj.isSprite||obj.isPoints||obj.isLight)return
  const isTube=tubes.has(obj)
  const b=joint(parent,()=>obj.matrix)
  if(obj.isMesh&&!Array.isArray(obj.material)&&obj.material.side!==T.BackSide&&obj.material.blending!==T.AdditiveBlending){
   const mat=obj.material,geo=obj.geometry.clone(),count=geo.attributes.position.count
   if(!count)return
   let indices=new Uint16Array(count*4),weights=new Float32Array(count*4)
   if(isTube){
    const span=count/94
    const ring=(r,k)=>new T.Vector3().fromBufferAttribute(obj.geometry.attributes.position,r*span+k)
    let ids=[]
    for(let i=0;i<=16;i++){
     const r=Math.round(5+i*83/16)
     ids.push(bones.length)
     joint(b,()=>{
      const a=ring(r,0),c=a.clone().lerp(ring(r,(span-1)/2),.5)
      const x=a.sub(c).normalize(),y=ring(r,Math.round((span-1)/4)).sub(c).normalize(),z=x.clone().cross(y).normalize()
      return new T.Matrix4().makeBasis(x,y.crossVectors(z,x).normalize(),z).setPosition(c)
     })
    }
    for(let i=0;i<count;i++){
     const v=T.MathUtils.clamp((Math.floor(i/span)-5)*16/83,0,16),j=Math.min(15,Math.floor(v))
     indices[i*4]=ids[j];indices[i*4+1]=ids[j+1];weights[i*4]=1-v+j;weights[i*4+1]=v-j
    }
   }else for(let i=0;i<count;i++){indices[4*i]=bones.indexOf(b);weights[4*i]=1}
   geo.applyMatrix4(obj.matrixWorld)
   geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
   const material=new T.MeshStandardMaterial({color:mat.color||0xffffff,roughness:.9,map:mat.map||null,side:T.DoubleSide,vertexColors:!!mat.vertexColors,transparent:mat.transparent,opacity:mat.opacity??1})
   const mesh=new T.SkinnedMesh(geo,material);parts.push(mesh);scene.add(mesh)
  }
  obj.children.forEach(c=>visit(c,b))
 }
 visit(root,scene)
 const times=[],steps=Math.round(duration*20)
 let sk
 for(let i=0;i<=steps;i++){
  const t=duration*i/steps;times.push(t);advance(t);root.updateMatrixWorld(true)
  for(let m of motions){
   const {b}=m;m.sample().decompose(b.position,b.quaternion,b.scale)
   if(i&&b.quaternion.dot(new T.Quaternion().fromArray(m.rotations,(i-1)*4))<0)b.quaternion.set(...b.quaternion.toArray().map(x=>-x))
   m.positions.push(...b.position.toArray());m.rotations.push(...b.quaternion.toArray());m.scales.push(...b.scale.toArray())
  }
  if(i===0){scene.updateMatrixWorld(true);sk=new T.Skeleton(bones);for(let mesh of parts)mesh.bind(sk,new T.Matrix4())}
 }
 let tracks=[]
 for(let {b,positions,rotations,scales} of motions){
  for(const [kind,val,n] of [['position',positions,3],['quaternion',rotations,4],['scale',scales,3]]){
   b[kind].fromArray(val)
   if(val.some((x,i)=>Math.abs(x-val[i%n])>1e-5))tracks.push(new (n===4?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(b.name+'.'+kind,times,val))
  }
 }
 scene.updateMatrixWorld(true)
 if(!tracks.length)throw Error('No tracks')
 const glb=await new GLTFExporter().parseAsync(scene,{binary:true,animations:[new T.AnimationClip(name,duration,tracks)],maxTextureSize:512})
 root.removeFromParent()
 const data=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(new Blob([glb]))})
 return {data,count:bones.length,duration,tracks:tracks.length}
}
