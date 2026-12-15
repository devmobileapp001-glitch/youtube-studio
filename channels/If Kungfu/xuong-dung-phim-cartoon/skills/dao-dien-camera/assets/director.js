// Injected in the scene module after Studio initialization. Uses the same renderer and depth pass.
function director(T,scene,cam,R,paint,rig,f){
 const out=document.createElement('canvas'),ctx=out.getContext('2d')
 out.width=f.width;out.height=f.height
 const V=p=>new T.Vector3(...p),clamp=t=>Math.max(0,Math.min(1,t))
 const curves=f.shots.map(s=>{
  let p=s.path.map(V)
  if(p.length===1)return {getPointAt:()=>p[0]}
  return p.length===2?new T.LineCurve3(...p):new T.CatmullRomCurve3(p,false,'centripetal')
 })
 const actors=f.actors.map(a=>{
  let index=rig.cast.findIndex(c=>c[0]===a.name)
  if(index<0)throw Error('Missing actor '+a.name)
  let map=new T.Texture();map.colorSpace=T.SRGBColorSpace
  let sprite=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,alphaTest:.45,side:T.DoubleSide}))
  let shade=new T.Mesh(new T.CircleGeometry(.32,40),new T.MeshBasicMaterial({color:0x301b3a,transparent:true,opacity:.38,depthWrite:false}))
  shade.rotation.x=-Math.PI/2;shade.scale.y=.59
  scene.add(sprite,shade)
  return {a,sprite,shade,map,index}
 })
 const wind=atmosphere(scene,f),animate=effects(T,scene,f),grade=cinematography(T,scene,R,f)
 let warnings=new Set(),firstSide
 async function draw(i,frame,opacity){
  const s=f.shots[i],v=clamp((frame-s.start)/(s.frames-1))
  const u=({linear:v,in:v*v,out:v*(2-v),smooth:v*v*(3-2*v)})[s.ease||'smooth']
  const states=actors.map(({a})=>stageActor(a,frame,f))
  const points=new Map(states.map(a=>[a.name,V(a.at)]))
  wind(frame);animate(frame)
  const eye=curves[i].getPointAt(u),target=(s.focus?points.get(s.focus).clone():V(s.target)).add(V(s.offset||[0,0,0]))
  if(eye.distanceTo(target)<.05)throw Error('Camera collides with target '+s.id)
  cam.position.copy(eye);cam.lookAt(target);cam.fov=s.fov+((s.endFov??s.fov)-s.fov)*u;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  if(f.axis){
   let [a,b]=f.axis.map(k=>points.get(k)),side=Math.sign((b.x-a.x)*(eye.z-a.z)-(b.z-a.z)*(eye.x-a.x))
   if(!firstSide)firstSide=side
   if(side!==firstSide&&!s.crossAxis)warnings.add(s.id+' crosses the established axis')
  }
  await Promise.all(actors.map(async({sprite,shade,map,index},j)=>{
   const a=states[j],act=performanceKeys(a,frame)
   const p=points.get(a.name),az=Math.atan2(eye.x-p.x,eye.z-p.z),row=rig.cast[index]
   const svg=rig.render({index,jaw:f.mouth?.[a.name]?.[frame]??0,props:propArt(a,frame),mode:a.mode,phase:a.phase,look:act.look,grip:act.grip,blinkKey:act.blink,smileKey:act.smile,angle:a.yaw-az*180/Math.PI})
   const im=new Image()
   im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('width="600" height="840"','width="1200" height="1680"'))
   await im.decode();map.image=im;map.needsUpdate=true
   const zoom=Number(svg.match(/data-zoom="([.0-9]+)"/)?.[1]||1)
   const unit=a.height/((row[12]?.body?704:685)*row[2]*zoom)
   const anchor=a.anchor??(a.mode<7?778:a.mode===12?515:([420,481,420,420,420,515,420,459,459,420][a.mode-7]+zoom*row[2]*363))
   sprite.scale.set(600*unit,840*unit,1);sprite.rotation.y=az
   sprite.position.copy(p);sprite.position.y+=(anchor-420)*unit
   shade.position.copy(p);shade.position.y+=.009-(a.lift||0);shade.material.opacity=.38/(1+(a.lift||0))
   let q=p.clone();q.y+=a.height*.84;q.project(cam)
   const head=p.clone();head.y+=a.height;head.project(cam)
   if(s.focus===a.name&&!s.cropHead&&head.y>.93)warnings.add(s.id+' check headroom '+a.name)
   if((!s.focus||a.name===s.focus)&&!s.allowOffscreen&&(Math.abs(q.x)>.97||Math.abs(q.y)>.97||Math.abs(q.z)>1))warnings.add(s.id+' check framing '+a.name)
  }))
  paint();ctx.globalAlpha=opacity;ctx.filter=grade(s);ctx.drawImage(R.domElement,0,0);ctx.filter="none"
 }
 return async frame=>{
  let i=f.shots.findIndex(s=>frame<s.start+s.frames),s=f.shots[i]
  let k=frame-s.start,progress=(k+1)/(s.blend+1)
  const black=opacity=>{ctx.globalAlpha=clamp(opacity);ctx.fillStyle='#100e19';ctx.fillRect(0,0,out.width,out.height)}
  if(k<s.blend&&s.transition==='dissolve'){
   await draw(i-1,frame,1);await draw(i,frame,progress)
  }else if(k<s.blend&&s.transition==='dip'){
   await draw(progress<.5?i-1:i,frame,1);black(1-Math.abs(2*progress-1))
  }else await draw(i,frame,1)
  graphics(ctx,f,frame)
  if(f.fadeIn&&frame<f.fadeIn)black(1-frame/f.fadeIn)
  if(f.fadeOut&&frame>=f.total-f.fadeOut)black(1-(f.total-frame-1)/f.fadeOut)
  return {image:out.toDataURL('image/jpeg',.96).split(',')[1],warnings:[...warnings]}
 }
}
