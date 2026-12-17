const rig=require('./camera-rig.cjs')
module.exports=(shots,seconds)=>{
 if(!Array.isArray(shots)||!shots.length)throw Error('Expected array of shots')
 let start=0
 return shots.map((raw,i)=>{
  let s={...raw}
  if(Array.isArray(raw)){
   if(raw.length!==2||!raw.every(v=>Array.isArray(v)&&v.length===7&&v.every(Number.isFinite)))throw Error('Invalid shots.json pair '+i)
   const [a,b]=raw
   s={path:[a.slice(0,3),b.slice(0,3)],aimPath:[a.slice(3,6),b.slice(3,6)],fov:a[6],endFov:b[6],ease:'legacy'}
  }
  if(s.focus||s.track||s.blend||s.transition&&s.transition!=='cut')throw Error('Use film.json for actors or blends')
  s.id??='tour-'+(i+1)
  s.frames=Math.round(24*Number(seconds??s.seconds??3))
  s.start=start
  rig(null,s)
  start+=s.frames
  return s
 })
}
