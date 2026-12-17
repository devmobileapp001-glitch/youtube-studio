// Piecewise time remapping, root position and facing for each actor.
function stageActor(a,frame,f){
 const beats=a.beats||[]
 let pose={...a,phase:(frame/f.fps/a.cycle+(a.phase||0))%1,at:a.at.map((v,j)=>v+((a.to||a.at)[j]-v)*frame/(f.total-1))}
 if(!beats.length)return pose
 for(let i=0;i<beats.length;i++){
  const b=beats[i]
  if(!Number.isInteger(b.frame)||b.frame>=f.total||(i?b.frame<=beats[i-1].frame:b.frame!==0)||!Number.isInteger(b.mode)||b.mode<0||b.mode>16||!Number.isFinite(b.phase)||!Number.isFinite(b.yaw)||b.at.length!==3||!b.at.every(Number.isFinite))throw Error('Invalid beat '+a.name+' '+i)
 }
 const i=beats.findLastIndex(b=>b.frame<=frame),b=beats[i],end=beats[i+1]||b
 let u=(frame-b.frame)/(end.frame-b.frame||1)
 const dt=(end.frame-b.frame)/f.fps
 const height=b.arcHeight??((b.gravity??0)*dt*dt/8)
 if(!Number.isFinite(height)||height<0||(height&&(b.mode===8||!dt))||(b.gravity!=null&&b.arcHeight!=null))throw Error('Invalid arc '+a.name)
 const lift=4*height*u*(1-u)
 if(b.ease==='smooth')u=u*u*(3-2*u)
 const delta=((end.yaw-b.yaw)%360+540)%360-180
 const phase=b.phase+((b.until??(b.mode===end.mode?end.phase:b.phase))-b.phase)*u
 if(!Number.isFinite(phase))throw Error('Invalid phase')
 return {...pose,lift,at:b.at.map((x,j)=>x+(end.at[j]-x)*u+(j===1?lift:0)),mode:b.mode,yaw:b.yaw+delta*u,phase:phase-Math.floor(phase)}
}

if(typeof module!=="undefined"&&module.exports)module.exports=stageActor
