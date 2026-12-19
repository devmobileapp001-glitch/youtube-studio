// Colour in bind space so the marks follow the skin through twists and flexion.
function weatheredSkin(rgb,lum,x,y,z,side=0){
 const seed=Math.sin(x*723.6+y*173.9+z*315.2)*43758.54
 const grain=.85*Math.sin(69*x+52*y+68*z+.74*Math.sin(109*y-87*z))+.5*Math.cos(178*x-81*y+136*z)+1.8*(seed-Math.floor(seed)-.5)
 let dust=0,scar=0,edge=0
 function smear(u,v,w,h,tilt){
  const radius=(u/w)**2+((v-u*tilt)/h)**2
  dust+=Math.max(0,1-radius*.55+grain*.19)*(.56+.15*grain)
 }
 function slash(u,v,len,slope,width){
  const k=u/len
  if(Math.abs(k)>=1)return
  const d=v-u*slope-.003*Math.sin(k*4)-.001*grain
  const f=width*(1-k*k)
  scar=Math.max(scar,Math.exp(-(d*d)/(f*f)))
  edge=Math.max(edge,Math.exp(-(((d-f*1.3)/f)**2)))
 }
 if(side){
  // The upper arm is unit length along Y, scaled to the shoulder-elbow span.
  const u=z*side,v=y*.406
  smear(u+.048,v-.018,.059,.043,side*.45)
  smear(u+.071,v-.077,.038,.016,-.5)
  smear(u-.061,v+.018,.043,.027,-.36)
  if(x>0){
   slash(u+.012,v-.048,.061,side*.74,.007)
   if(side<0)slash(u+.013,v-.072,.042,-.74,.004)
  }
 }else if(x>0){
  slash(z+.103,y-.568,.096,.89,.009)
  slash(z+.129,y-.584,.048,.89,.005)
  slash(z-.108,y-.322,.055,-1.27,.006)
  smear(z-.151,y-.60,.07,.04,-.48)
  smear(z-.153,y-.545,.044,.016,-.46)
  smear(z+.131,y-.281,.062,.053,.65)
  smear(z+.101,y-.225,.034,.013,.6)
  smear(z-.065,y-.41,.028,.019,-.5)
 }else{
  slash(z-.036,y-.52,.14,-.74,.008)
  smear(z+.129,y-.602,.082,.038,.44)
  smear(z-.104,y-.34,.078,.049,-.6)
 }
 const d=Math.min(.86,dust),v=lum*(1+.22*edge)
 rgb.push(v*(1-.69*d)*(1-.45*scar),v*(1-.82*d)*(1-.84*scar),Math.sqrt(v)*(1-.87*d)*(1-.78*scar))
}

// Shared by the live actor and GLB exporter. +X is forward, +Z is right.
export function sashParts(T){
 const parts=[]
 const add=(g,hex)=>{
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  parts.push({g,hex})
 }
 function wrap(y,h,r,color,tilt=0){
  const g=new T.CylinderGeometry(1,1,h,64)
  g.scale(.148*r,1,.202*r).rotateX(tilt).translate(0,y,0)
  add(g,color)
 }
 wrap(.071,.109,1,'491c29')
 wrap(.092,.052,1.016,'a43c35',.036)
 wrap(.055,.045,1.029,'852632',-.058)
 wrap(.113,.006,1.024,'e8ae68',.036)
 wrap(.039,.005,1.037,'db9955',-.058)
 for(const s of [-1,1]){
  const len=s<0?.157:.114
  for(const [at,h,col] of [[len/2,len,s<0?'862331':'a03934'],[len-.018,.008,'edb76d']]){
   const ribbon=new T.BoxGeometry(.019,h,.046)
   ribbon.translate(0,-at,0).rotateX(-s*.45).rotateZ(.21).translate(.151+(h===len?0:.002),.072,.036)
   add(ribbon,col)
  }
 }
 add(new T.DodecahedronGeometry(.056,0).scale(.68,.85,1.13).translate(.158,.075,.036),'9a3031')
 add(new T.BoxGeometry(.022,.082,.024).rotateX(.16).translate(.185,.075,.036),'df9f5b')
 return parts
}
// DriftPlus V6 training variant. Sculpt a continuous front, flanks and back
// from cross sections. The pelvis and rib cage drive the same blend in GLB.
export function trainingMesh(T){
 const rings=[[0,.113,.172],[.1,.124,.178],[.18,.127,.167],[.30,.131,.172],[.39,.136,.187],[.49,.144,.214],[.59,.153,.237],[.65,.14,.248],[.683,.126,.237],[.71,.112,.197],[.74,.095,.126],[.762,.083,.085]]
 const pos=[],rgb=[],weights=[],index=[],N=144,M=130
 const bell=x=>Math.exp(-x*x),smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 for(let j=0;j<=M;j++){
  const y=.762*j/M
  let k=1;while(k<rings.length-1&&rings[k][0]<y)k++
  const a=rings[k-1],b=rings[k],f=(y-a[0])/(b[0]-a[0])
  for(let i=0;i<N;i++){
   const theta=i*2*Math.PI/N,c=Math.cos(theta),s=Math.sin(theta)
   let z=s*(a[2]+(b[2]-a[2])*f),u=Math.abs(z),x=c*(a[1]+(b[1]-a[1])*f)
   const front=smooth(c*2.6),back=smooth(-c*2.6)
   const pec=bell(((y-.565-.073*u)/.096)**2)*bell(((u-.106)/.115)**2)
   const mid=bell(z/.012),chest=bell((y-.552)/.115)
   let relief=.038*pec-.015*mid*chest,dye=.37*mid*chest+.58*bell((y-.478-.61*u*u)/.010)*bell(((u-.096)/.105)**2)
   for(const [cy,w] of [[.416,.062],[.316,.059],[.216,.053]]){
    const d=y-cy+.091*u
    const muscle=bell(((u-w)/w)**2)*bell((d/.054)**2)
    relief+=.018*muscle
    dye+=.33*bell((d+.047)/.009)*bell(((u-w)/w)**2)+.21*bell((u-2*w)/.013)*bell(d/.053)
   }
   dye+=.23*mid*bell((y-.316)/.16)+.42*bell((y-.146)/.012)*bell(u/.011)
   dye+=.27*bell((y-.663-.118*u)/.009)*bell((u-.091)/.084)
   x+=front*relief+back*(.011*mid-.013*bell((u-.106)/.07))*bell((y-.49)/.2)
   const lum=1-Math.min(.69,front*dye+back*.23*mid*bell((y-.48)/.22))
   weatheredSkin(rgb,lum,x,y,z)
   pos.push(x,y,z);weights.push(smooth((y-.047)/.425))
   if(j){const m=(j-1)*N+i,n=(j-1)*N+(i+1)%N;index.push(m,m+N,n,n,m+N,n+N)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals()
 return {g,weights}
}
export function armShape(T,upper,side=1){
 const rows=upper?[[-.22,.003],[-.18,.057],[-.09,.092],[.036,.108],[.17,.106],[.30,.09],[.46,.096],[.575,.098],[.72,.086],[.9,.068],[1,.069],[1.092,.043],[1.124,.002]]:[[-.115,.002],[-.07,.055],[0,.071],[.18,.081],[.34,.077],[.56,.066],[.72,.059],[1,.05],[1.09,.002]]
 const points=[]
 for(let i=0;i<rows.length;i++){
  const [y,r]=rows[i],steps=upper&&y<.5&&i?8:1
  for(let j=1;j<=steps;j++){
   const [a,b]=rows[i-1]||rows[i]
   points.push(new T.Vector2(b+(r-b)*j/steps,a+(y-a)*j/steps))
  }
 }
 const g=new T.LatheGeometry(points,upper?72:36)
 if(upper){
  const rgb=[],p=g.attributes.position
  for(let i=0;i<p.count;i++)weatheredSkin(rgb,1,p.getX(i),p.getY(i),p.getZ(i),side)
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 }
 g.computeVertexNormals()
 return g
}
// [lit, shadow, highlight] for exposed skin. Leave wraps, eyes and nails intact.
export const trainingTones={
 faf7fb:['ebdac8','998b9c','f5e6d6'],
 fffdfd:['f0e0cf','bba8a4','f7ebdc']
}
export function trainingLook(T,actor){
 const {hero,neck,shirt,body,pelvis}=actor.parts
 const {g,weights}=trainingMesh(T),source=g.attributes.position.clone(),norm=g.attributes.normal.clone()
 const skin=neck.material.clone()
 skin.vertexShader='attribute vec3 color; varying vec3 muscle;'+skin.vertexShader.replace('main(){','main(){muscle=color;')
 skin.fragmentShader='varying vec3 muscle;'+skin.fragmentShader.replace('vec4(c,1.)','vec4(c*muscle,1.)').replace('smoothstep(.045-w,.045+w,d)','smoothstep(-.48,.24,d)')
 const chest=new T.Mesh(g,skin)
 const edge=new T.Mesh(g,shirt.children[0].material.clone());edge.material.uniforms.w.value=.01
 chest.add(edge);hero.add(chest);chest.frustumCulled=edge.frustumCulled=false
 const band=new T.Group()
 pelvis.add(band)
 for(const {g,hex} of sashParts(T)){
  const m=neck.material.clone(),color=new T.Color('#'+hex)
  m.uniforms.base.value.copy(color)
  m.uniforms.shade.value.copy(color).multiplyScalar(.55)
  m.uniforms.hi.value.copy(color).multiplyScalar(1.25)
  band.add(new T.Mesh(g,m))
 }
 const swaps=[]
 const originals=new Set([skin])
 actor.root.traverse(o=>{if(o.material?.uniforms?.base)originals.add(o.material)})
 for(const mat of originals){
  const u=mat.uniforms,tones=trainingTones[u.base.value.getHexString()]
  if(!tones)continue
  for(const [i,key] of ['base','shade','hi'].entries()){
   const original=u[key].value.clone(),tinted=new T.Color('#'+tones[i])
   swaps.push(on=>u[key].value.copy(on?tinted:original))
  }
 }
 for(const side of actor.sides)for(const part of [side.upper,side.lower]){
  const geo=armShape(T,part===side.upper,side.s)
  const material=part.material,old=part.geometry
  swaps.push(on=>{
   part.geometry=part.children[0].geometry=on?geo:old
   part.material=on?(part===side.upper?skin:neck.material):material
  })
 }
 let current
 const v=new T.Vector3(),w=v.clone()
 return on=>{
  if(on!==current){
   current=on;shirt.visible=!on;chest.visible=band.visible=on
   body.children.forEach(o=>{o.visible=!on})
   swaps.forEach(f=>f(on))
  }
  if(!on)return
  const pos=g.attributes.position,n=g.attributes.normal
  for(let i=0;i<weights.length;i++){
   v.fromBufferAttribute(source,i);w.copy(v)
   v.y+=.014;v.applyQuaternion(pelvis.quaternion).add(pelvis.position)
   w.applyQuaternion(body.quaternion).add(body.position)
   v.lerp(w,weights[i]);pos.setXYZ(i,v.x,v.y,v.z)
   v.fromBufferAttribute(norm,i);w.copy(v)
   v.applyQuaternion(pelvis.quaternion).lerp(w.applyQuaternion(body.quaternion),weights[i]).normalize()
   n.setXYZ(i,v.x,v.y,v.z)
  }
  pos.needsUpdate=n.needsUpdate=true
 }
}
