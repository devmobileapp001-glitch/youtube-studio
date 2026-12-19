const lib=require('./camera-108.json'),path='../..'+'/videos/camera-3d/',rig=require(path+'camera-rig.cjs'),plan=require(path+'camera.cjs')
;(async()=>{
 const T=await require(path+'deps.cjs').load('build/three.module.js')
 const rows=['id,frames,minimum_distance_m']
 for(const {shot} of lib.filter(x=>x.shot)){
 const spec=structuredClone(require(path+'film.json'));spec.shots=[lib[0].shot,shot].map(x=>structuredClone(x));spec.shots[0].id='before'
 const s=plan(spec).shots[1],fn=rig(T,s);let d=Infinity
 for(let k=0;k<s.frames;k++){
 const {eye,target,fov}=fn(s.start+k,new Map([['Kian',new T.Vector3(k/24,0,0)]]))
 d=Math.min(d,eye.distanceTo(target));if(!Number.isFinite(d+fov)||d<.05)throw Error(s.id)
 }
 rows.push([s.id,s.frames,d.toFixed(4)].join(','))}
 require('fs').writeFileSync('verify.csv',rows.join('\n')+'\n');console.log(rows.length-1)
})()
