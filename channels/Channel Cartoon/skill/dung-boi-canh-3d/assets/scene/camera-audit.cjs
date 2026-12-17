// Geometric preflight, no browser or GPU. Timings match the selected renderer.
const fs=require('node:fs'),rig=require('./camera-rig.cjs')
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
async function audit(file){
 const T=await require('./deps.cjs').load('build/three.module.js')
 const spec=read(file),tour=Array.isArray(spec)
 const f=tour?{fps:24,actors:[],shots:require('./tour-plan.cjs')(spec,process.env.SHOT_SECONDS)}:require('./camera.cjs')(spec)
 const stage=f.actors.length?require('./motion.js'):null
 const settings=fs.existsSync('camera-space.json')?read('camera-space.json'):{}
 const {clearance=.2,boxes=[]}=settings
 if(!Number.isFinite(clearance)||clearance<0)throw Error('clearance')
 const V=p=>new T.Vector3(...p)
 const blocks=boxes.map(({id,min,max})=>{
  if(!id||![min,max].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))||min.some((x,i)=>x>=max[i]))throw Error('Invalid camera-space box '+id)
  const box=new T.Box3(V(min),V(max))
  return {id,box,padded:box.clone().expandByScalar(clearance)}
 })
 function hit(a,b,box){
  if(box.containsPoint(a)||box.containsPoint(b))return true
  if(a.equals(b))return false
  const p=new T.Ray(a,b.clone().sub(a).normalize()).intersectBox(box,new T.Vector3())
  return p&&p.distanceToSquared(a)<=a.distanceToSquared(b)
 }
 const shots=[]
 let side
 for(const s of f.shots){
  const sample=rig(T,s),issues={},marks=[]
  let prev,dir,dist=0,peak=0,turn=0,peakFrame=null,turnFrame=null
  for(let k=0;k<s.frames;k++){
   const frame=k+s.start
   const points=new Map(f.actors.map(a=>[a.name,V(stage(a,frame,f).at)]))
   const {eye,target,fov,roll}=sample(frame,points),forward=target.clone().sub(eye).normalize()
   const warn=key=>{(issues[key]??={first:frame,last:frame,count:0}).last=frame;issues[key].count++}
   if(prev){
    const step=eye.distanceTo(prev)
    dist+=step
    const angular=dir.angleTo(forward)*180/Math.PI*f.fps
    if(step*f.fps>peak){peak=step*f.fps;peakFrame=frame}
    if(angular>turn){turn=angular;turnFrame=frame}
   }
   if(Math.abs(forward.y)>.995)warn('near vertical · check up vector')
   if(f.axis){
    const [a,b]=f.axis.map(n=>points.get(n))
    const sign=Math.sign((b.x-a.x)*(eye.z-a.z)-(b.z-a.z)*(eye.x-a.x))
    if(!side)side=sign
    if(sign!==side&&!s.crossAxis)warn('axis')
   }
   for(const {id,box,padded} of blocks){
    if(hit(prev||eye,eye,padded))warn('clearance · '+id)
    if(hit(eye,target,box))warn('sightline · '+id)
   }
   if([0,.25,.5,.75,1].some(t=>Math.round((s.frames-1)*t)===k))
    marks.push({frame,eye:eye.toArray(),target:target.toArray(),fov,rollDeg:roll*180/Math.PI})
   prev=eye;dir=forward
  }
  shots.push({id:s.id,from:s.start,to:s.start+s.frames-1,meters:dist,peakMps:peak,peakFrame,peakAimDegSec:turn,turnFrame,issues,marks})
 }
 const report={file,fps:f.fps,boxCount:blocks.length,shots}
 fs.writeFileSync("camera-audit.json",JSON.stringify(report,(_,v)=>typeof v==="number"?+v.toFixed(4):v,2))
 console.table(shots.map(s=>({shot:s.id,meters:s.meters.toFixed(2),mps:s.peakMps.toFixed(2),degSec:s.peakAimDegSec.toFixed(1),warnings:Object.keys(s.issues).join(', ')})))
 if(!blocks.length)console.log('No obstruction tests: supply camera-space.json with boxes.')
 return report
}
if(require.main===module)audit(process.argv[2]|| (fs.existsSync('film.json')?'film.json':'shots.json')).catch(e=>{console.error(e);process.exitCode=1})
module.exports=audit
