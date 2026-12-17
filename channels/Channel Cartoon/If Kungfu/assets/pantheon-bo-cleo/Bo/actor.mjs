// Standalone PantheonIF Bo toon actor (tao-nhan-vat-toon base, tested with Three.js r170).
export const cycles={walk:{stride:1.45,hz:.96,stance:.62},run:{stride:2.74,hz:1.44,stance:.34},idle:{stride:0,hz:.4,stance:1}}
export function createActor(T,options={}){
options={name:'Bo',skin:['f6e2ce','d6b59f','fff5ea'],coat:['2a2936','181724','454458'],trousers:['2b2e40','1a1c2c','474b64'],headSize:1,hair:'bo',...options}
const scene=new T.Group();scene.name=options.name||'Bo'
const V=(...a)=>new T.Vector3(...a),C=h=>new T.Color('#'+h),pi=Math.PI,ink='231e35'
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a),basic=c=>new T.MeshBasicMaterial({color:C(c)})
const cache={}
function toon(c,s,h=c){return cache[c+s+h]??=new T.ShaderMaterial({uniforms:{base:{value:C(c)},shade:{value:C(s)},hi:{value:C(h)}},
vertexShader:`varying vec3 n; void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 n; uniform vec3 base,shade,hi;void main(){vec3 N=normalize(n);float d=dot(N,normalize(vec3(.42,.74,.52)));float w=max(.007,fwidth(d));vec3 c=mix(shade,base,smoothstep(.02-w,.02+w,d));c=mix(c,hi,smoothstep(.84-w,.84+w,d));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})}
const skin=toon(...options.skin)
const cloth=toon(...options.coat)
const sleeve=toon('efe4cf','c6b8a2','fff9ee')
const cuff=toon('f07a2a','b84e14','ff9f58')
const collarDark=toon('1f1e27','121119','363544')
const pants=toon(...options.trousers)
const boot=toon('f3ecdf','c9c0b2','ffffff')
const sole=toon('2b2e40','181a28','474b64')
const hairMain=toon('253b68','152342','486ba8')
const hairHi=toon('365694','1d315c','6b94d0')
const black=basic(ink)
const edge={}
function mesh(p,geo,m,w=.016){
 let a=put(p,new T.Mesh(geo,m));if(w){
 let mat=edge[w]??=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:w},col:{value:C(ink)}},vertexShader:`uniform float w; void main(){vec4 q=modelViewMatrix*vec4(position,1.);q.xyz+=normalize(normalMatrix*normal)*w;gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`})
 let e=put(a,new T.Mesh(geo,mat));e.userData.edge=true}
 return a}
function ball(p,x,y,z,a,b,d,m,w){let o=mesh(p,new T.SphereGeometry(1,48,32).scale(a,b,d),m,w);o.position.set(x,y,z);return o}
function line(p,pts,a,m=black,w=0){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(10,pts.length*5),a,8),m,w)}
function loft(p,rows,m,w=.015){let g=new T.BufferGeometry(),v=[],ix=[],N=36
 rows.forEach(([y,a,b=a,x=0,z=0],j)=>{for(let i=0;i<N;i++){let t=i*2*pi/N;v.push(x+a*Math.cos(t),y,z+b*Math.sin(t));if(j){let k=(j-1)*N+i,l=(j-1)*N+(i+1)%N;ix.push(k,k+N,l,l,k+N,l+N)}}})
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m,w)}
function span(o,a,b){o.position.copy(a);let d=b.clone().sub(a);o.scale.y=d.length();o.rotation.order='ZXY';o.rotation.set(Math.asin(d.z/d.length()),0,Math.atan2(-d.x,d.y))}
function limb(p,a,b,m,w=.013){return loft(p,[[-.11,.001],[-.08,a*.73],[0,a],[.2,a*1.02],[.78,b*1.05],[1,b],[1.085,b*.65],[1.1,.001]],m,w)}
function grid(parent,N,M,mat,w){
 const g=new T.BufferGeometry(),ix=[],uv=[]
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  uv.push(i/N,j/M)
  if(j*i){let a=j*(N+1)+i;ix.push(a-N-2,a-1,a-N-1,a-N-1,a-1,a)}
 }
 g.setIndex(ix);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const pos=new T.BufferAttribute(new Float32Array((N+1)*(M+1)*3),3)
 g.setAttribute('position',pos)
 const obj=mesh(parent,g,mat,w);obj.traverse(m=>m.frustumCulled=false)
 return fn=>{
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let v=fn(i*2*pi/N,j/M,j);pos.setXYZ(j*(N+1)+i,v.x,v.y,v.z)}
  pos.needsUpdate=true;g.computeVertexNormals()
  const n=g.attributes.normal
  for(let j=0;j<=M;j++){let a=j*(N+1),b=a+N,v=V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,b)).normalize();for(let k of [a,b])n.setXYZ(k,v.x,v.y,v.z)}
  n.needsUpdate=true
 }
}

let hero=group(scene),body=group(hero),head=group(hero)
head.scale.setScalar(options.headSize??1)
ball(head,0,0,0,.398,.398,.398,skin,.022)
for(let s of [-1,1]){
 const ear=ball(head,s*.392,-.045,-.01,.050,.066,.042,skin,.011)
 ear.rotation.y=-s*.18
}

// Bo's midnight-blue center-parted fluffy anime hair
const hair=group(head,0,0,0);hair.name='BoHair'
const locks=[]
// Inner scalp shell tucked slightly higher at the front so M-bangs frame cleanly without a flat headband edge
grid(hair,48,24,hairMain,.013)((a,v)=>{
 const s=Math.sin(a),c=Math.cos(a)
 const frontPart=Math.max(0,s)
 const backEdge=-.27*Math.max(0,-s)**.75
 const sideDip=-.08*(1-Math.abs(s))
 const edge=.285*frontPart**.55+backEdge+sideDip+.02*Math.cos(2*a)
 const y=edge+(.436-edge)*v
 const rad=Math.sqrt(Math.max(.0004,.430**2-Math.min(.426,y)**2))
 const puff=1+.08*Math.sin(pi*v)*(.65+.35*Math.max(0,-s))
 return V(c*rad*puff,y+.022*v,s*rad*puff)
})
function lock(name,points,w,d,material=hairMain,outline=.008,delay=.4){
 const origin=V(...points[0])
 let pivot=group(hair,...origin.toArray());pivot.name=name
 let curve=new T.CubicBezierCurve3(...points.map(p=>V(...p).sub(origin)))
 let form=grid(pivot,16,24,material,outline)
 const rim=pivot.children[0].children[0]
 if(rim){
  rim.material=rim.material.clone()
  rim.material.vertexShader=rim.material.vertexShader.replace('*w;','*w*(1.-smoothstep(.76,1.,uv.y));')
 }
 form((a,q)=>{
  const t=1-(1-q)**1.25
  const pt=curve.getPoint(t)
  const worldPt=pt.clone().add(origin)
  const dir=curve.getTangent(t).normalize()
  let radial=V(worldPt.x,Math.max(-.15,worldPt.y*.65),worldPt.z)
  if(radial.lengthSq()<1e-4)radial=V(0,1,0)
  radial.normalize()
  let side=dir.clone().cross(radial)
  if(side.lengthSq()<1e-4)side=dir.clone().cross(V(0,0,1))
  side.normalize()
  const out=side.clone().cross(dir).normalize()
  const radius=.002+(1-t)**1.10*(.62+2.3*t)
  return pt.clone().addScaledVector(side,w*radius*Math.cos(a)).addScaledVector(out,d*radius*Math.sin(a))
 })
 locks.push({pivot,delay})
}
for(let s of [-1,1]){
 const tag=s<0?'R':'L'
 // Voluminous center-parted crown domes
 lock('CrownA_'+tag,[[s*.015,.39,.13],[s*.18,.535,.15],[s*.40,.44,.04],[s*.46,.14,-.08]],.115,.082,hairHi,.009,.35)
 lock('CrownB_'+tag,[[s*.02,.395,-.02],[s*.22,.545,-.05],[s*.42,.42,-.18],[s*.44,.06,-.24]],.118,.084,hairMain,.009,.45)
 lock('CrownC_'+tag,[[s*.02,.38,-.16],[s*.20,.50,-.26],[s*.36,.32,-.36],[s*.34,-.08,-.36]],.112,.082,hairMain,.009,.55)
 // Natural M-shaped comma bangs sweeping softly across forehead (clear of eyebrows)
 lock('BangMain_'+tag,[[s*.018,.385,.21],[s*.165,.430,.33],[s*.295,.270,.345],[s*.220,.115,.375]],.078,.054,hairHi,.008,.55)
 lock('BangInner_'+tag,[[s*.015,.365,.25],[s*.090,.355,.378],[s*.145,.235,.398],[s*.098,.145,.394]],.048,.036,hairMain,.006,.65)
 lock('BangSide_'+tag,[[s*.075,.365,.20],[s*.265,.38,.275],[s*.395,.21,.235],[s*.365,.01,.242]],.070,.048,hairMain,.008,.6)
 // Short tapered sideburns in front of ears
 lock('Sideburn_'+tag,[[s*.26,.25,.14],[s*.39,.16,.135],[s*.42,.01,.115],[s*.39,-.115,.11]],.048,.038,hairMain,.007,.5)
 // Layered side & back waves
 lock('WaveMid_'+tag,[[s*.18,.36,.02],[s*.39,.31,-.04],[s*.465,.11,-.12],[s*.42,-.16,-.16]],.082,.064,hairMain,.008,.7)
 lock('WaveBack_'+tag,[[s*.14,.33,-.14],[s*.35,.22,-.27],[s*.41,-.02,-.32],[s*.32,-.26,-.28]],.085,.068,hairMain,.008,.75)
 // Tapered nape locks
 lock('Nape_'+tag,[[s*.10,.14,-.34],[s*.22,-.04,-.42],[s*.22,-.22,-.40],[s*.15,-.33,-.33]],.068,.055,hairMain,.007,.85)
}
lock('BackCenter',[[0,.36,-.20],[0,.34,-.42],[0,.04,-.46],[0,-.31,-.39]],.105,.075,hairHi,.009,.7)
lock('BackLeft',[[.12,.33,-.21],[.20,.24,-.42],[.21,-.04,-.44],[.14,-.30,-.37]],.086,.065,hairMain,.008,.75)
lock('BackRight',[[-.12,.33,-.21],[-.20,.24,-.42],[-.21,-.04,-.44],[-.14,-.30,-.37]],.086,.065,hairMain,.008,.75)

// Minimalist expressive toon face (Bo)
let face=group(head),eyes=[],brows=[]
function mark(p,x,y,d,len,ang=0,curve=0){
 let o=group(p,x,y,Math.sqrt(Math.max(.01,.399**2-x*x-y*y)));o.rotation.y=Math.asin(x/.399);o.rotation.z=ang
 const pts=curve?[-1,-.5,0,.5,1].map(u=>[u*len/2,curve*(u*u-.35),0]):[[-len/2,0,0],[len/2,0,0]]
 line(o,pts,d,black,0);for(let i of [-1,1])ball(o,i*len/2,curve*.65,0,d,d,d,black,0);return o}
const whiteEye=basic('fffdfb'),irisBo=basic('294378'),blushBo=basic('f2a2a8')
for(let f of [-1,1]){
 let x=f*.132
 let e=group(face,x,-.040,.376);e.rotation.y=f*.34;eyes.push(e)
 ball(e,0,0,0,.048,.058,.014,black,0)
 ball(e,0,-.012,.007,.030,.034,.010,irisBo,0)
 ball(e,0,.003,.010,.021,.025,.009,black,0)
 ball(e,.014,.020,.016,.012,.014,.004,whiteEye,0)
 ball(e,-.010,-.019,.015,.007,.006,.003,basic('9ec4f8'),0)
 mark(face,x,.014,.009,.102,f*-.04,-.008)
 brows.push(mark(face,x,.088,.013,.130,f*-.04,-.007))
 let bl=ball(face,f*.215,-.114,.326,.030,.014,.006,blushBo,0)
 bl.rotation.y=f*.56
}
// Smooth friendly U-smile
let mouth=mark(face,0,-.166,.009,.104,0,.024)

const neck=limb(hero,.082,.084,skin,.012)

// Bo's Varsity Jacket shader using proper linear color uniforms (accurate sRGB -> linear!)
const dye=cloth.clone()
dye.uniforms={
 ...THREE_UNIFORMS_CLONE(cloth.uniforms),
 darkBand:{value:C('1b1a26')},
 placket:{value:C('12111b')},
 orange:{value:C('f07a2a')},
 cream:{value:C('f2e7d3')}
}
function THREE_UNIFORMS_CLONE(u){const r={};for(const k in u)r[k]={value:u[k].value.clone()};return r}
dye.vertexShader='varying vec2 fabric;'+dye.vertexShader.replace('main(){','main(){fabric=uv;')
dye.fragmentShader='varying vec2 fabric;\nuniform vec3 darkBand,placket,orange,cream;\n'+dye.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
 float x=fabric.x,y=fabric.y;
 float frontDist=min(x,1.-x);
 float backDist=abs(x-.5);
 float shadeFactor=mix(.68,1.,smoothstep(.02-w,.02+w,d));
 // Ribbed varsity waist hem band + double crisp orange stripes
 if(y<.135){
  c=darkBand*shadeFactor;
  if(abs(y-.045)<.013||abs(y-.092)<.013)c=orange*mix(.78,1.,smoothstep(.02-w,.02+w,d));
 }
 // Front center placket / zip stripe
 if(frontDist<.013&&y>=.135)c=placket;
 // Subtle back center seam & side seams
 if(backDist<.006&&y>=.135&&y<.88)c*=.72;
 float sideDist=abs(fract(x*2.)-.5);
 c*=1.-.18*(1.-smoothstep(.002,.008,sideDist));
 // Crisp varsity block letter "B" centered cleanly on Bo's right chest (x ~ 0.062, y ~ 0.66)
 // Screen-left -> screen-right maps as x decreases
 float bx=(.062-x)*20.5;
 float by=(y-.66)*10.8;
 if(abs(bx)<1.25&&abs(by)<1.25){
  // Vertical spine on left (bx in [-.58, -.26]) + crisp rounded D-bowls on right
  float stem=max(abs(bx+.42)-.16,abs(by)-.78);
  vec2 qT=vec2(max(bx+.28,0.)-.14,by-.39);
  float topOut=length(vec2(max(qT.x,0.),qT.y))-.39;
  topOut=max(topOut,-(bx+.46));
  float topIn=length(vec2(max(bx+.12,0.)*1.25,by-.39))-.15;
  topIn=max(topIn,-(bx+.24));
  float topLoop=max(topOut,-topIn);
  vec2 qB=vec2(max(bx+.28,0.)-.18,by+.37);
  float botOut=length(vec2(max(qB.x,0.),qB.y))-.41;
  botOut=max(botOut,-(bx+.46));
  float botIn=length(vec2(max(bx+.12,0.)*1.18,by+.37))-.17;
  botIn=max(botIn,-(bx+.24));
  float botLoop=max(botOut,-botIn);
  float dB=min(stem,min(topLoop,botLoop));
  if(dB<.13)c=cream*mix(.82,1.,smoothstep(.02-w,.02+w,d));
  if(dB<.015)c=orange*mix(.82,1.,smoothstep(.02-w,.02+w,d));
 }
 gl_FragColor=vec4(c,1.);`)
const drape=grid(hero,64,40,dye,.014)
const shirt=hero.children.at(-1)
let pelvis=ball(hero,0,0,0,.117,.122,.186,pants,.01)
// Intersect horizontal slices of the posed leg meshes with a set of tangent planes.
// A skirt spans both legs. The hull is shared, but front/back clearance varies with angle.
function fitFabric(T,cloth,frame,legs,center,pad,columns){
 const g=cloth.geometry,p=g.attributes.position,N=20,step=pad*.86
 const axes=Array.from({length:N},(_,i)=>[Math.cos(i*Math.PI*2/N),Math.sin(i*Math.PI*2/N)])
 const inv=new T.Matrix4()
 frame.updateWorldMatrix(true,false);inv.copy(frame.matrixWorld).invert()
 cloth.updateWorldMatrix(true,false)
 const toFrame=new T.Matrix4().multiplyMatrices(inv,cloth.matrixWorld),back=toFrame.clone().invert()
 const v=new T.Vector3(),low=center.y-.65,rows=Math.ceil(.92/step)
 const hull=new Float32Array(rows*N)
 for(const limb of legs){
  limb.updateWorldMatrix(true,false)
  const mat=new T.Matrix4().multiplyMatrices(inv,limb.matrixWorld)
  const geo=limb.geometry,a=geo.attributes.position,idx=geo.index.array
  const pts=Array.from({length:a.count},(_,i)=>new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(mat).sub(center))
  for(let j=0;j<idx.length;j++){
   const u=pts[idx[j]],w=pts[idx[j%3===2?j-2:j+1]]
   if(w.y<=u.y)continue
   const from=Math.max(0,Math.ceil((u.y+.65)/step)),end=Math.min(rows-1,Math.floor((w.y+.65)/step))
   for(let k=from;k<=end;k++){
    const t=(k*step-.65-u.y)/(w.y-u.y),x=u.x+(w.x-u.x)*t,z=u.z+(w.z-u.z)*t
    for(let n=0;n<N;n++){
     const h=x*axes[n][0]+z*axes[n][1],key=k*N+n
     if(h>hull[key])hull[key]=h
    }
   }
  }
 }
 // Keep the surface outside adjacent sections during interpolation and soften the transition.
 const bound=hull.slice()
 for(let k=0;k<rows;k++)for(let n=0;n<N;n++){
  const j=k*N+n
  for(let h=-4;h<=4;h++){
   const d=hull[j+h*N]-pad*.17*Math.max(0,Math.abs(h)-1)**2
   if(d>bound[j])bound[j]=d
  }
 }
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(toFrame)
  const level=(v.y-low)/step,k=Math.floor(level),f=level-k
  if(k<0||k>=rows-1)continue
  v.sub(center)
  let scale=Infinity
  for(let n=0;n<N;n++){
   const dot=v.x*axes[n][0]+v.z*axes[n][1]
   if(dot<=0)continue
   const j=k*N+n
   scale=Math.min(scale,(pad+bound[j]*(1-f)+bound[j+N]*f)/dot)
  }
  if(scale>.91&&Number.isFinite(scale)){
   const gain=.5*(scale-1+Math.hypot(scale-1,.055))
   v.x*=1+gain;v.z*=1+gain
   v.add(center).applyMatrix4(back)
   p.setXYZ(i,v.x,v.y,v.z)
  }
 }
 p.needsUpdate=true;g.computeVertexNormals()
 if(columns){
  const normal=g.attributes.normal,tmp=new T.Vector3()
  for(let j=0;j<p.count;j+=columns+1){
   v.fromBufferAttribute(normal,j).add(tmp.fromBufferAttribute(normal,j+columns)).normalize()
   for(const k of [j,j+columns])normal.setXYZ(k,v.x,v.y,v.z)
  }
 }
}

function dress(hip,angle,knees,t,stress){
 pelvis.position.copy(hip);pelvis.position.y-=.014
 const lifts=knees.map(k=>Math.max(0,Math.min(1,1+(k.y-hip.y)/.518)))
 const profile=[[0,.192,.232],[.14,.198,.238],[.36,.182,.222],[.56,.176,.216],[.74,.186,.232],[.86,.170,.248],[.92,.142,.238],[.968,.104,.145],[1,.086,.098]]
 drape((a,v)=>{
  let co=Math.cos(a),si=Math.sin(a),front=smooth(-.12,.74,co)
  let f=mix(lifts[0],lifts[1],smooth(-.88,.88,si))
  let pull=.5*Math.max(...lifts)+.35*f
  let hemi=-.055+.024*stress+.005*Math.sin(3*a+t)
  let i=1;while(profile[i][0]<v)i++
  let l=profile[i-1],h=profile[i],q=(v-l[0])/(h[0]-l[0])
  let fold=(.003*Math.cos(a*7+v*2)+.002*Math.sin(a*11-4*t))*(1-v)**2
  let exp=1-.22*(1-smooth(.16,.52,v))
  let x=Math.sign(co)*Math.abs(co)**exp*(mix(l[1],h[1],q)+fold+.045*pull*front*(1-v)**3)
  let z=Math.sign(si)*Math.abs(si)**exp*(mix(l[2],h[2],q)+fold+.014*stress*(1-v)**2)
  const near=knees[0].z<knees[1].z?0:1
 const leg=mix(knees[near].x-hip.x,knees[1-near].x-hip.x,smooth(-.85,.85,si))
 const cover=(.043*Math.abs(leg)+.012*Math.sin(2*t-.9)*stress)*(1-v)**2
 
  let tilt=angle*smooth(.44,.96,v),height=.782*v+(hemi+cover)*(1-v)**1.6
  let lean=Math.sin(angle)*.782*v*(.51+.49*smooth(.08,.78,v))
  let yy=height*(1-(1-Math.cos(angle))*smooth(.17,1,v))-x*Math.sin(tilt)
  let blend=smooth(.46,.72,v);lean=mix(lean,Math.sin(angle)*.782*v,blend);yy=mix(yy,v*.782*Math.cos(angle)-x*Math.sin(angle),blend)
  if(v===0){x*=.96;z*=.95;yy+=.004}
  return V(hip.x+lean+x*Math.cos(tilt)+.16*leg*(1-smooth(0,.43,v)),hip.y+yy,hip.z+z+.006*stress*Math.sin(t*2)*(1-v)**3)
 })
}
loft(body,[[.72,.118,.130],[.765,.106,.116],[.805,.098,.106],[.825,.092,.098]],collarDark,.009)
loft(body,[[.775,.109,.119],[.792,.106,.115]],cuff,.002)
for(let k=0;k<3;k++){
 ball(body,.184-.002*k,.62-k*.175,0,.016,.019,.019,boot,.004)
}

function handTone(c,s){let m=toon(c,s).clone();m.fragmentShader=m.fragmentShader.replace('.42,.74,.52','.25,.92,.28');return m}
const ivory=handTone(options.skin[0],options.skin[1]),nail=handTone('ebcbb8','c7a390')
function makeHand(parent,s){
 const g=group(parent);g.scale.set(1.04,1.04,s*1.04)
 loft(g,[[-.122,.001],[-.112,.052,.02],[-.095,.068,.029],[-.068,.065,.035],[-.038,.056,.035],[-.01,.044,.029],[.014,.039,.027],[.021,.001]],ivory,.0032)
 const digits=Array.from({length:5},(_,i)=>{
  let thumb=i===4,r0=[.014,.016,.017,.016,.019][i],len=[.097,.119,.129,.118,.109][i]
  let finger=grid(g,18,24,ivory,.00185)
  let tip=group(g)
  ball(tip,0,0,0,r0*.572,r0*.789,.00178,nail,.00085)
  return (curl,spread)=>{
   let root=thumb?V(.038,-.042,.008):V((i-1.5)*.032,-[.087,.094,.097,.092][i],0)
   let side=thumb?.91+.22*spread:(i-1.65)*(.027+.093*spread)
   let flex=curl*(1.02-i*.055)
   let p=root.clone(),path=[p.clone()],axes=[]
   for(let j=0;j<=24;j++){
    let u=j/24,ang=thumb?.04+curl*(.45+.88*smooth(.28,.82,u)):flex*(.99+1.42*smooth(.29,.52,u)+1.07*smooth(.63,.83,u))
    let a=side*(1-.42*u)-(thumb?curl*1.7*u:0)
    let d=V(Math.sin(a)*Math.cos(ang),-Math.cos(a)*Math.cos(ang),-Math.sin(ang))
    let right=V(Math.cos(a),Math.sin(a),0),out=d.clone().cross(right).normalize()
    axes.push([right,out,d])
    p.addScaledVector(d,len/24);path.push(p.clone())
   }
   finger((a,v,j)=>{
    let k=24-j,u=k/24,[right,out]=axes[k]
    let rad=r0*(1-.165*u+.071*Math.cos(5*pi*u))*(u>.84?Math.sqrt(Math.max(.0001,1-((u-.84)/.16)**2)):1)
    return path[k].clone().addScaledVector(right,rad*Math.cos(a)).addScaledVector(out,rad*.94*Math.sin(a))
   })
   let [right,out,d]=axes[19]
   tip.position.copy(path[18]).addScaledVector(out,r0*.833)
   tip.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,d.clone().negate(),out))
  }
 })
 return (curl,spread)=>digits.forEach((fn,i)=>fn(curl,spread))
}

const sides=[-1,1].map(s=>{
 let thigh=limb(hero,.108,.088,pants),shin=limb(hero,.087,.068,pants),shoe=group(hero)
 let upper=limb(hero,.098,.072,sleeve),lower=limb(hero,.074,.048,sleeve),hand=group(hero)
 ball(shoe,.057,-.043,0,.167,.042,.093,sole,.011)
 ball(shoe,.067,-.019,0,.156,.059,.091,boot,.012)
 ball(shoe,-.012,.021,0,.094,.087,.086,boot,.009)
 for(let j=0;j<3;j++)line(shoe,[[.06+j*.024,.022,.058],[.067+j*.024,.043,0],[.06+j*.024,.022,-.058]],.004,cuff)
 loft(lower,[[.82,.058],[.84,.062],[.98,.057],[1.01,.052]],cuff,.006)
 loft(lower,[[.88,.063],[.905,.063]],collarDark,0)
 const flex=makeHand(hand,s)
 return {flex,s,thigh,shin,shoe,upper,lower,hand}
})

const smooth=(a,b,x)=>{let f=Math.min(1,Math.max(0,(x-a)/(b-a)));return f*f*(3-2*f)},mix=(a,b,t)=>a+(b-a)*t
function bend(a,b,l,h,sign){let dir=b.clone().sub(a),d=dir.length();dir.normalize();let x=(d*d+l*l-h*h)/(2*d);let perp=V(-dir.y,dir.x,0).normalize().multiplyScalar(sign*Math.sqrt(Math.max(0,l*l-x*x)));return a.clone().addScaledVector(dir,x).add(perp)}
const names={hair,hero,body,head,shirt,pelvis,neck,face}
for(const [key,obj] of Object.entries(names))obj.name=key
for(const side of sides)for(const key of ['thigh','shin','shoe','upper','lower','hand'])side[key].name=(side.s===1?'Right':'Left')+'_'+key

function support(a){
 const c=Math.cos(a),s=Math.sin(a)
 return Math.max(.043*c-.057*s+Math.hypot(.167*s,.042*c),.019*c-.067*s+Math.hypot(.156*s,.059*c),-.021*c+.012*s+Math.hypot(.094*s,.087*c))
}
function arc(a){let total=0;for(let i=0;i<24;i++)total+=support(a*(i+.5)/24);return total*a/24}
function footAt(p,s,gait){
 const {stride:D,stance:F}=cycles[gait],run=gait==='run'
 if(gait==='idle')return {point:V(.02*s,.085,.126*s),roll:0,ground:true}
 const q=Math.max(0,(p-F)/(1-F)),heel=run?.075:.215,toe=run?.94:.615
 const ground=p<=F
 let roll=heel*(1-smooth(0,run?.078:.10,p))-toe*smooth(run?.145:.39,F,p)
 let lift=0,advance=0
 if(!ground){
  roll=-toe-(run?.31:.08)*Math.sin(pi*q)+(heel+toe)*smooth(.12,.91,q)
  let k=q*q*(3-2*q)
  advance=D*(k-(run?.36:.04)*q*q*(1-q)*(1-q))
  lift=(run?.42:.112)*Math.sin(pi*q)**1.45*(1+(run?.53:.21)*Math.cos(pi*q))
 }
 const x=(run?.305:.414)-p*D+advance-arc(roll)
 return {point:V(x,support(roll)+lift,s*(run?.083:.102)),roll,ground}
}
function pose(t,gait='idle',{travel=true,grip,look=0}={}){
 const {hz,stride}=cycles[gait],run=gait==='run',idle=gait==='idle'
 const phase=t*hz-Math.floor(t*hz),phi=2*pi*phase,offset=t*hz*stride
 hero.position.x=travel?offset:0
 let hip=V(0,idle?1.128+.005*Math.sin(phi):run?1.063-.078*Math.cos(2*(phi-.96)):1.106-.026*Math.cos(2*(phi-.35)),idle?0:(run?.018:.038)*Math.cos(phi-1.8))
 const turn=idle?0:(run?.15:.113)*Math.cos(phi+.19)
 const feet=sides.map(({s})=>{
  let f=footAt((phase+(s<0?.5:0))%1,s,gait)
  f.joint=V(.109*s*Math.sin(turn),0,.109*s*Math.cos(turn))
  const reach=f.point.y+Math.sqrt(Math.max(0,1.066**2-(f.point.x-f.joint.x)**2-(f.point.z-f.joint.z-hip.z)**2))
  const delta=hip.y-reach
  hip.y-=.5*(delta+Math.sqrt(delta*delta+.000016))
  return f
 })
 const tilt=idle?.023:run?.225+.026*Math.cos(2*phi-.9):.051+.01*Math.cos(2*phi)
 body.position.copy(hip);body.rotation.order='YXZ';body.rotation.set(-hip.z*.4,-turn,-tilt)
 const at=(x,y,z)=>V(x,y,z).applyQuaternion(body.quaternion).add(hip)
 const base=at(0,.74,0)
 head.position.copy(base).add(V(.02+(run?.05:0),.49+.398*(head.scale.x-1),-hip.z*.25))
 head.rotation.order='YXZ';head.rotation.set(.02+(run?.045:0),pi/2+look-.24*turn,.02*Math.sin(phi))
 const amp=idle?.012:run?.082:.036
 hair.rotation.x=-(run?.10:idle?0:.025)+amp*.45*Math.sin(2*phi-.45)
 hair.rotation.z=amp*.25*Math.cos(phi)
 for(const {pivot,delay} of locks){
  pivot.rotation.x=amp*.7*delay*Math.sin(2*phi-1.1-delay)
  pivot.rotation.z=amp*.42*delay*Math.cos(phi-delay)
 }
 span(neck,at(0,.68,0),head.position.clone().add(V(-.02,-.30*head.scale.x,0)))
 eyes.forEach((e,i)=>{e.scale.y=1-.965*Math.max(0,1-Math.abs(t%3.1-1.7)*13);brows[i].rotation.z=(i?1:-1)*(run?.10:.02)})
 const knees=[]
 sides.forEach(({s,thigh,shin,shoe,upper,lower,hand,flex},i)=>{
  let {point:foot,roll,joint}=feet[i],a=joint.add(hip)
  shoe.position.copy(foot);shoe.rotation.z=roll
  let k=bend(a,foot,.535,.535,1);knees.push(k)
  span(thigh,a,k);span(shin,k,foot)
  const swing=idle?.035*Math.sin(phi):-s*Math.cos(phi-(run?-.26:.14))
  const alpha=run?-.535+.754*swing:-.117+.393*swing
  const beta=alpha+(run?1.40+.17*swing:.285+.124*swing+.05*s*Math.sin(phi-.23))
  let shoulder=at(0,.663,s*.222)
  function arm(a,len,z){let h=Math.sqrt(len*len-z*z);return V(h*Math.sin(a),-h*Math.cos(a),z*s)}
  let elbow=shoulder.clone().add(arm(alpha,.406,.101))
  let wrist=elbow.clone().add(arm(beta,.407,run?-.056*swing:.025))
  span(upper,shoulder,elbow);span(lower,elbow,wrist)
  hand.position.copy(wrist);hand.rotation.order='ZXY';hand.rotation.set(-.046*s,.2*s,beta-(run?.13:.075))
  flex(grip??(run?.74:.19),run?.05:.22)
 })
 dress(hip,tilt,knees,phi,run?.68:idle?.02:.24)
 fitFabric(T,shirt,hero,[pelvis,...sides.flatMap(o=>[o.thigh,o.shin])],hip,.024,64)
 return {hip,knees,feet,distance:offset,phase}
}
pose(0)
return {root:scene,pose,parts:names,sides}
}
