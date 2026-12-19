import {moves} from '/ifk/drift-motion/motion.mjs'
import {forms,performer} from '/ifk/drift-motion/forms/sequence.mjs'
import {trainingLook} from '/ifk/drift-motion/athletic/style.mjs'

export const library=[...forms,...moves]
const limbs=['thigh','shin','shoe','upper','lower','hand']

// City and Crowd bake each eye, brow and catchlight into a single indexed head.
// Match entire sphere blocks by center so hair, glasses and earrings stay intact.
function removeBakedEyes(g){
 const pos=g.attributes.position,remove=new Set(),stride=13*9
 for(let i=0;i+stride<=pos.count;i+=stride){
  const x=Math.abs((pos.getX(i)+pos.getX(i+stride-1))/2)
  const y=(pos.getY(i)+pos.getY(i+stride-1))/2
  if([[.36,-.115],[.347,-.116],[.325,-.085],[.369,-.085],[.366,.055]].some(([a,b])=>Math.abs(x-a)<.001&&Math.abs(y-b)<.001))remove.add(i/stride)
  if(remove.size===8)break
 }
 if(remove.size!==8)return false
 g.setIndex(Array.from(g.index.array).filter(i=>!remove.has(Math.floor(i/stride))))
 return true
}

function expression(T,head,face,source){
 const eyes=source.children
 if(face?.children.length>9){
  // Preserve the custom eye shapes and lashes of the named cast.
  const pairs=face.children.flatMap((eye,i)=>eye.children.length>=8?[{eye,brow:face.children[i+2]}]:[])
  return ()=>{
   pairs.forEach(({eye,brow},i)=>{
    const [x,y,lid,blink,half]=eyes[3*i].children[0].morphTargetInfluences
    eye.scale.y=Math.max(.055,1-blink-.5*half-.24*lid)
    for(const layer of eye.children.slice(1,6)){
     layer.userData.origin??=layer.position.clone()
     layer.position.copy(layer.userData.origin)
     layer.position.x+=x*.007;layer.position.y+=y*.005;layer.position.z+=.005
    }
    brow.position.y=eyes[3*i+2].position.y-.08
    brow.rotation.z=eyes[3*i+2].rotation.z*.34
   })
  }
 }
 const mask=new T.Group()
 if(!face){
  if(!removeBakedEyes(head.children[0].geometry))return ()=>{}
  mask.scale.set(2.54,2.32,2.46)
  mask.position.y=-.012
 }else{
  face.children.slice(0,-1).forEach(o=>o.visible=false)
 }
 head.add(mask)
 const pairs=[0,2,3,5].map(i=>{
  const copy=eyes[i].clone()
  mask.add(copy)
  return [copy,eyes[i]]
 })
 return ()=>{
  for(const [a,b] of pairs){
   a.position.copy(b.position);a.quaternion.copy(b.quaternion)
   const w=b.children[0].morphTargetInfluences
   if(w)Object.assign(a.children[0].morphTargetInfluences,w)
  }
 }
}

export function bindMotion(T,model,key){
 const get=name=>model.getObjectByName(name)
 const torso=get('Torso'),head=get('head')||get('Head'),pelvis=get('pelvis')||get('Pelvis')
 const native=key==='e7a5fa0a0cbe75ca'
 const shirt=get('shirt'),hem=get('Hem')
 const actor=performer(T,!native&&!shirt,native),p=actor.parts
 const cloth=(native?null:shirt||hem)?.geometry
 const base=cloth?.attributes.position.array.slice()
 const source=shirt&&!native?p.shirt.geometry.attributes.position.array.slice():null
 function fabric(){
  if(!cloth)return
  const pos=cloth.attributes.position
  if(shirt){
   // The named cast shares the 65 × 41 garment grid. Retain each cut and
   // transfer only the bend, lift and flare relative to the rest shape.
   const current=p.shirt.geometry.attributes.position.array
   for(let i=0;i<base.length;i++)pos.array[i]=base[i]+current[i]-source[i]
  }else{
   const hip=-get('Body').position.y
   const inv=torso.quaternion.clone().invert()
   const knees=sides.map(({parts})=>parts.shin.position.clone().sub(torso.position).applyQuaternion(inv))
   for(let i=0;i<pos.count;i++){
    const x=base[3*i],y=base[3*i+1],z=base[3*i+2]
    let lift=0
    for(const knee of knees){
     const dot=(x*knee.x+z*knee.z)/Math.max(.001,Math.hypot(x,z)*Math.hypot(knee.x,knee.z))
     const bend=Math.min(1,Math.max(0,1+knee.y/(.4*size)))
     lift=Math.max(lift,bend*Math.max(0,dot))
    }
    pos.setXYZ(i,x,y+lift*Math.max(0,hip+.045*size-y),z)
   }
  }
  pos.needsUpdate=true
  cloth.computeVertexNormals()
 }
 const originalFace=get('face')||get('Face')
 if(native)originalFace.visible=false
 const face=native?()=>{}:expression(T,head,originalFace,p.face)
 const original=pelvis.parent
 const size=torso?-get('Body').position.y/1.128:1
 const rotate=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),torso?-Math.PI/2:0)
 const inverse=rotate.clone().invert()
 const point=v=>v.clone().applyQuaternion(rotate).multiplyScalar(size)
 const orient=(a,b)=>a.quaternion.copy(rotate).multiply(b.quaternion).multiply(inverse)
 const body=torso||get('body')||get('Body')
 const headOffset=torso?0:head.position.y-body.position.y-1.23
 const sides=actor.sides.map(s=>{
  const prefix=(torso?s.s>0:s.s<0)?'Left_':'Right_'
  const parts=Object.fromEntries(limbs.map(n=>[n,get(prefix+n)]))
  const shoulder=parts.upper.position.clone().sub(body.position).applyQuaternion(body.quaternion.clone().invert())
  const armScale=(parts.upper.scale.y+parts.lower.scale.y)/.813
  return {s,parts,shoulder,armScale}
 })
 const rest=[]
 original.traverse(o=>{if(!o.isMesh||o.name)rest.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()])})
 const training=native?trainingLook(T,actor):null
 if(native){model.add(actor.root);actor.root.visible=false}
 let active=false,athletic=false
 function reset(){
  if(!active)return
  for(const [o,v,q,s] of rest){o.position.copy(v);o.quaternion.copy(q);o.scale.copy(s)}
  if(cloth){
   cloth.attributes.position.array.set(base);cloth.attributes.position.needsUpdate=true
   cloth.computeVertexNormals()
  }
  original.visible=true;actor.root.visible=false;active=false
 }
 function frame(clip,t,transition){
  if(native){
   const parent=clip.id||athletic?p.head:head
   if(p.face.parent!==parent)parent.add(p.face)
  }
  if(!clip.id){
   if(native){
    active=athletic;original.visible=!athletic;actor.root.visible=athletic
    if(athletic){
     p.hero.position.set(0,0,0);p.hero.quaternion.identity()
     p.shirt.position.set(0,0,0);p.shirt.quaternion.identity()
     actor.pose(t,clip.name,{travel:false})
     for(const side of actor.sides)delete side.hand.userData.g
     training(true)
     return
    }
   }
   actor.cycleEyes(t,clip.name);face()
   return
  }
  active=true
  actor.apply(clip,t,transition)
  if(native){
   original.visible=false;actor.root.visible=true;training(athletic)
   return
  }
  face()
  original.position.copy(point(p.hero.position));original.rotation.y=p.hero.rotation.y
  if(torso){
   torso.position.copy(point(p.pelvis.position));torso.position.y+=.014*size
   orient(torso,p.body)
   head.quaternion.copy(torso.quaternion).invert().multiply(rotate).multiply(p.head.quaternion)
   pelvis.position.copy(torso.position);orient(pelvis,p.pelvis)
  }else{
   for(const n of ['body','pelvis','head','neck','shirt']){
    const o=get(n)||get(n[0].toUpperCase()+n.slice(1))
    if(!o)continue
    o.position.copy(p[n].position);o.quaternion.copy(p[n].quaternion)
    if(n==='neck')o.scale.y=p.neck.scale.y
   }
  }
  if(!torso){
   const neck=get('neck')||get('Neck')
   const up=new T.Vector3(0,1,0)
   head.position.addScaledVector(up.clone().applyQuaternion(neck.quaternion),headOffset)
   const axis=head.position.clone().sub(neck.position)
   neck.scale.y=axis.length()-(head.scale.x<.5?.045:.28*head.scale.x)
   neck.quaternion.setFromUnitVectors(up,axis.normalize())
  }
  for(const {s,parts,shoulder,armScale} of sides)for(const n of limbs){
   const a=parts[n],b=s[n]
   a.position.copy(point(b.position))
   if(n==='upper'||n==='lower'||n==='hand'){
    a.position.copy(b.position).sub(s.upper.position).applyQuaternion(rotate).multiplyScalar(armScale)
    a.position.add(shoulder.clone().applyQuaternion(body.quaternion)).add(body.position)
   }
   orient(a,b)
   if(n==='hand')a.scale.setScalar(1.08)
   else if(n!=='shoe'){
    a.scale.y=b.scale.y*(n==='upper'||n==='lower'?armScale:size)
    if(torso){
     const next={upper:'lower',lower:'hand',thigh:'shin',shin:'shoe'}[n]
     a.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),point(s[next].position).sub(point(b.position)).normalize())
    }
   }
  }
  fabric()
 }
 return {frame,reset,expressions:native?actor.expressions:null,setExpression:actor.setExpression,travel:()=>native?p.hero.position:original.position,head:()=>native&&active?p.head:head,training:native?on=>{athletic=on}:null}
}
