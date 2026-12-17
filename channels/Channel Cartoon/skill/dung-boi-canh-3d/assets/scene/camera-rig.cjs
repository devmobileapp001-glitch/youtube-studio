// Self-contained so Three r170 can run identical camera math in Node and Studio.html.
function cameraRig(T,s){
 const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
 const path=p=>Array.isArray(p)&&p.length>0&&p.every(vec)
 const check=(ok,key)=>{if(!ok)throw Error(s.id+' · '+key)}
 const ease=(k,t)=>({smooth:t*t*(3-2*t),linear:t,in:t*t,out:t*(2-t),legacy:.55*t+.225*(1-Math.cos(Math.PI*t))})[k]
 const {holdIn=0,holdOut=0,roll=0,endRoll=roll,startAim=0,endAim=1}=s
 check(path(s.path),'path')
 check([s.target,s.aimPath,s.focus].filter(x=>x!=null).length===1&&
  (vec(s.target)||path(s.aimPath)||typeof s.focus==='string'&&s.focus.length>0),'choose target, aimPath or focus')
 check(s.offset==null||vec(s.offset),'offset')
 check(s.track==null||typeof s.track==='string'&&s.track.length>0,'track')
 check([s.fov,s.endFov??s.fov].every(n=>Number.isFinite(n)&&n>=8&&n<=115),'vertical FOV')
 check([roll,endRoll].every(n=>Number.isFinite(n)&&Math.abs(n)<=180),'roll')
 check([s.frames,holdIn,holdOut].every(n=>Number.isSafeInteger(n)&&n>=0)&&s.frames-holdIn-holdOut>=2,'holdIn/holdOut')
 check([startAim,endAim].every(Number.isFinite)&&startAim>=0&&startAim<endAim&&endAim<=1,'startAim/endAim')
 const motion=s.ease??'smooth',aim=s.aimEase??motion
 check([motion,aim].every(k=>typeof k==='string'&&Number.isFinite(ease(k,.5))),'ease/aimEase')
 if(!T)return
 const V=p=>new T.Vector3(...p),clamp=n=>Math.max(0,Math.min(1,n))
 function curve(points){
  const p=points.map(V)
  if(p.length===1)return ()=>p[0].clone()
  const c=p.length===2?new T.LineCurve3(...p):new T.CatmullRomCurve3(p,false,'centripetal')
  return u=>c.getPointAt(u)
 }
 const eyeAt=curve(s.path),aimAt=s.aimPath&&curve(s.aimPath)
 return (frame,points)=>{
  const t=clamp((frame-s.start-holdIn)/(s.frames-1-holdIn-holdOut)),u=ease(motion,t)
  const eye=eyeAt(u)
  if(s.track)eye.add(points.get(s.track))
  const target=s.focus?points.get(s.focus).clone():aimAt?aimAt(ease(aim,clamp((t-startAim)/(endAim-startAim)))):V(s.target)
  if(s.offset)target.add(V(s.offset))
  check(eye.distanceTo(target)>=.05,'eye meets target at frame '+frame)
  return {eye,target,fov:s.fov+((s.endFov??s.fov)-s.fov)*u,roll:(roll+(endRoll-roll)*u)*Math.PI/180}
 }
}
module.exports=cameraRig
