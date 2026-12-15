// World-space effects use absolute frame time so a review frame matches the film.
function effects(T,scene,f){
 const pool=[]
 for(const e of f.effects||[]){
  if(!['leaf','dust','glow'].includes(e.kind)||!Number.isInteger(e.count)||e.count<1||e.count>600||!Number.isInteger(e.start)||!Number.isInteger(e.end)||e.start<0||e.end<=e.start||e.end>f.total||![e.center,e.span].every(v=>v?.length===3&&v.every(Number.isFinite)))throw Error('Invalid effect '+e.kind)
  let seed=e.seed||8047,random=()=>((seed=seed*16807%2147483647)/2147483647)
  const leaf=e.kind==='leaf'
  let shape=new T.Shape();shape.moveTo(0,-1)
  for(let [x,y] of [[-.23,-.29],[-.91,.08],[-.43,.18],[-.61,.71],[-.14,.45],[0,1.1],[.2,.41],[.68,.71],[.46,.13],[.87,-.03],[.26,-.33]])shape.lineTo(x,y)
  shape.closePath()
  const geo=leaf?new T.ShapeGeometry(shape):new T.SphereGeometry(1,7,5)
  for(let j=0;j<e.count;j++){
   const material=new T.MeshBasicMaterial({color:e.color??(leaf?[0xff9638,0xcc442a,0xf7b442][j%3]:0xffe4a4),side:T.DoubleSide,transparent:true,depthWrite:false,blending:e.kind==='glow'?T.AdditiveBlending:T.NormalBlending})
   const m=new T.Mesh(geo,material)
   m.scale.setScalar((e.size??(leaf?.056:.014))*(.48+random()*.75));scene.add(m)
   pool.push({m,e,leaf,x:random()-.5,z:random()-.5,q:random(),v:.65+.7*random()})
  }
 }
 return frame=>{
  for(const {m,e,leaf,x,z,q,v} of pool){
   m.visible=frame>=e.start&&frame<e.end
   if(!m.visible)continue
   const t=(frame-e.start)/f.fps,b=q+t*(e.speed??.16)*v,u=b-Math.floor(b),a=b*6.283
   const [X,Y,Z]=e.center,[W,H,D]=e.span
   m.position.set(X+x*W+Math.sin(a*2)*.37+(e.wind??.15)*t,Y+H*(leaf?.5-u:u-.5),Z+z*D+.19*Math.cos(a))
   m.rotation.set(.8*Math.cos(a*2),a*2,a)
   m.material.opacity=(e.opacity??.87)*Math.min(1,7*u,7*(1-u),(frame-e.start)/5,(e.end-frame)/5)
  }
 }
}
