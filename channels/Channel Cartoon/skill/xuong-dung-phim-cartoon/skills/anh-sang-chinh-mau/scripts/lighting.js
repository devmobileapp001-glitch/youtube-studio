// Static lights plus shot-specific Canvas color grading, applied before transitions.
function cinematography(T,scene,R,film){
 const lights=film.lighting||{}
 const key=scene.children.find(o=>o.isDirectionalLight),fill=scene.children.find(o=>o.isHemisphereLight)
 for(const [lamp,p] of [[key,lights.sun],[fill,lights.sky]]){
  if(!lamp||!p)continue
  if(p.color)lamp.color.set(p.color)
  if(p.intensity!=null)lamp.intensity=p.intensity
 }
 if(lights.sun?.at){key.position.set(...lights.sun.at);R.shadowMap.needsUpdate=true}
 if(lights.sky?.ground)fill.groundColor.set(lights.sky.ground)
 if(lights.rim){
  const edge=new T.DirectionalLight(lights.rim.color,lights.rim.intensity)
  edge.position.set(...lights.rim.at);scene.add(edge)
 }
 return shot=>{
  const g={...film.grade,...shot.grade}
  const values=['brightness','contrast','saturate'].map(k=>g[k]??1)
  if(!values.every(x=>Number.isFinite(x)&&x>=0&&x<=3))throw Error('Invalid grade')
  return values.every(x=>x===1)?'none':'brightness('+values[0]+') contrast('+values[1]+') saturate('+values[2]+')'
 }
}
