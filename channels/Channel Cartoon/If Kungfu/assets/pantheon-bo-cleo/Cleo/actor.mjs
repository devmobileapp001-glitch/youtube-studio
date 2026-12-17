// Standalone PantheonIF Cleo toon actor (tao-nhan-vat-toon base, tested with Three.js r170).
export const cycles={walk:{stride:1.45,hz:.96,stance:.62},run:{stride:2.74,hz:1.44,stance:.34},idle:{stride:0,hz:.4,stance:1}}
export function createActor(T,options={}){
options={name:'Cleo',skin:['fcf6f7','ded3e2','ffffff'],coat:['e8a2b8','bf728b','ffd0df'],trousers:['f6f1f5','d2cbd9','ffffff'],headSize:.96,hair:'cleo',...options}
const scene=new T.Group();scene.name=options.name||'Cleo'
const V=(...a)=>new T.Vector3(...a),C=h=>new T.Color('#'+h),pi=Math.PI,ink='2a2036'
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a),basic=c=>new T.MeshBasicMaterial({color:C(c)})
const cache={}
function toon(c,s,h=c){return cache[c+s+h]??=new T.ShaderMaterial({uniforms:{base:{value:C(c)},shade:{value:C(s)},hi:{value:C(h)}},
vertexShader:`varying vec3 n; void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 n; uniform vec3 base,shade,hi;void main(){vec3 N=normalize(n);float d=dot(N,normalize(vec3(.42,.74,.52)));float w=max(.007,fwidth(d));vec3 c=mix(shade,base,smoothstep(.02-w,.02+w,d));c=mix(c,hi,smoothstep(.84-w,.84+w,d));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})}
function cloneU(u){const r={};for(const k in u)r[k]={value:u[k].value.clone()};return r}
const skin=toon(...options.skin)
const cloth=toon(...options.coat)
const cuff=toon('f8efe0','cfc2ae','ffffff')
const pants=toon(...options.trousers)
const boot=toon('8e2a3c','571724','bc485c')
const sole=toon('561623','330b14','7c2838')
const hairMain=toon('6b3c2c','3b1f18','9c5e44')
const hairHi=toon('804b37','49281f','ba7658')
const petal=toon('ff8eb8','cc5884','ffc4dc')
const pollen=toon('ffe066','d4a428','fff5b0')
const black=basic(ink)
const edge={}
function mesh(p,geo,m,w=.015){
 let a=put(p,new T.Mesh(geo,m));if(w){
 let mat=edge[w]??=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:w},col:{value:C(ink)}},vertexShader:`uniform float w; void main(){vec4 q=modelViewMatrix*vec4(position,1.);q.xyz+=normalize(normalMatrix*normal)*w;gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`})
 let e=put(a,new T.Mesh(geo,mat));e.userData.edge=true}
 return a}
function ball(p,x,y,z,a,b,d,m,w){let o=mesh(p,new T.SphereGeometry(1,48,32).scale(a,b,d),m,w);o.position.set(x,y,z);return o}
function line(p,pts,a,m=black,w=0){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(10,pts.length*5),a,8),m,w)}
function loft(p,rows,m,w=.014){let g=new T.BufferGeometry(),v=[],ix=[],uv=[],N=36
 rows.forEach(([y,a,b=a,x=0,z=0],j)=>{for(let i=0;i<N;i++){let t=i*2*pi/N;v.push(x+a*Math.cos(t),y,z+b*Math.sin(t));uv.push(i/N,y);if(j){let k=(j-1)*N+i,l=(j-1)*N+(i+1)%N;ix.push(k,k+N,l,l,k+N,l+N)}}})
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m,w)}
function span(o,a,b){o.position.copy(a);let d=b.clone().sub(a);o.scale.y=d.length();o.rotation.order='ZXY';o.rotation.set(Math.asin(d.z/d.length()),0,Math.atan2(-d.x,d.y))}
function limb(p,a,b,m,w=.012){return loft(p,[[-.11,.001],[-.08,a*.73],[0,a],[.2,a*1.02],[.78,b*1.05],[1,b],[1.085,b*.65],[1.1,.001]],m,w)}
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
head.scale.setScalar(options.headSize??.96)
ball(head,0,0,0,.398,.398,.398,skin,.022)
for(let s of [-1,1]){
 const ear=ball(head,s*.388,-.048,-.015,.046,.060,.040,skin,.010)
 ear.rotation.y=-s*.18
}

// Cleo's long wavy chestnut-brown hair + iconic pink 5-petal flower clip
const hair=group(head,0,0,0);hair.name='CleoHair'
const locks=[]
grid(hair,48,24,hairMain,.013)((a,v)=>{
 const s=Math.sin(a),c=Math.cos(a)
 const frontPart=Math.max(0,s)
 const backEdge=-.30*Math.max(0,-s)**.7
 const sideDip=-.12*(1-Math.abs(s))
 const edge=.255*frontPart**.55+backEdge+sideDip
 const y=edge+(.436-edge)*v
 const rad=Math.sqrt(Math.max(.0004,.432**2-Math.min(.428,y)**2))
 const puff=1+.08*Math.sin(pi*v)*(.6+.4*Math.max(0,-s))
 return V(c*rad*puff,y+.025*v,s*rad*puff)
})
function lock(name,points,w,d,material=hairMain,outline=.008,delay=.5,wave=0,softTip=false){
 const origin=V(...points[0])
 let pivot=group(hair,...origin.toArray());pivot.name=name
 let curve=new T.CubicBezierCurve3(...points.map(p=>V(...p).sub(origin)))
 let form=grid(pivot,16,28,material,outline)
 const rim=pivot.children[0].children[0]
 if(rim){
  rim.material=rim.material.clone()
  rim.material.vertexShader=rim.material.vertexShader.replace('*w;','*w*(1.-smoothstep(.82,1.,uv.y));')
 }
 form((a,q)=>{
  const t=1-(1-q)**1.2
  const pt=curve.getPoint(t)
  const worldPt=pt.clone().add(origin)
  const dir=curve.getTangent(t).normalize()
  let radial=V(worldPt.x,Math.max(-.1,worldPt.y*.35),worldPt.z)
  if(radial.lengthSq()<1e-4)radial=V(0,0,-1)
  radial.normalize()
  let side=dir.clone().cross(radial)
  if(side.lengthSq()<1e-4)side=dir.clone().cross(V(0,1,0))
  side.normalize()
  const out=side.clone().cross(dir).normalize()
  const wavy=wave*Math.sin(t*pi*3.5)*Math.sin(t*pi)
  const taper=softTip?Math.pow(1-t,.42)*(t>.92?Math.sqrt(Math.max(.001,1-((t-.92)/.08)**2)):1):Math.pow(1-t,.72)
  const radius=.003+taper*(.76+1.45*t)
  return pt.clone().addScaledVector(side,w*radius*Math.cos(a)+wavy*.55).addScaledVector(out,d*radius*Math.sin(a)+wavy*.75)
 })
 locks.push({pivot,delay})
}
// Side-swept soft bangs
lock('BangSweepA',[[-.16,.385,.22],[.06,.455,.35],[.30,.33,.33],[.41,.07,.21]],.092,.064,hairHi,.008,.35)
lock('BangSweepB',[[-.13,.355,.26],[.04,.375,.392],[.22,.275,.378],[.35,.13,.29]],.072,.050,hairMain,.007,.45)
lock('BangRight',[[-.15,.38,.22],[-.31,.38,.27],[-.42,.23,.23],[-.41,.01,.18]],.082,.056,hairHi,.008,.4)
// Soft wavy cheek-framing front strands (tucked neatly behind bare shoulders so both off-shoulders stay visible!)
for(let s of [-1,1]){
 const tag=s<0?'R':'L'
 lock('Frame_'+tag,[[s*.34,.22,.16],[s*.44,.04,.13],[s*.44,-.24,.02],[s*.38,-.52,-.08]],.060,.046,s<0?hairHi:hairMain,.007,.75,.026*s,true)
 lock('Temple_'+tag,[[s*.24,.36,.08],[s*.43,.24,.02],[s*.49,-.06,-.10],[s*.45,-.48,-.20]],.084,.068,hairMain,.008,.85,.032*s,true)
}
// Lush long wavy chestnut hair cascading down the back & sides
for(let i=-5;i<=5;i++){
 const ang=pi+i*.255
 const cx=Math.sin(ang),cz=Math.cos(ang)
 const edgeFade=1-Math.abs(i)/6
 const len=-.82-.14*edgeFade
 const rTop=.32,rMid=.47+.04*edgeFade,rLow=.50+.05*edgeFade
 const zPush=-.05*edgeFade
 const mat=Math.abs(i)%2===0?hairHi:hairMain
 lock('BackWave_'+(i+5),[
  [cx*rTop,.34,cz*rTop+zPush],
  [cx*rMid,.08,cz*rMid+zPush-.04],
  [cx*rLow,-.36,cz*rLow+zPush-.06],
  [cx*(rLow*.92),len,cz*(rLow*.96)+zPush-.03]
 ],.096,.076,mat,.008,.7+.05*Math.abs(i),.038*(i%2===0?1:-1),true)
}
for(let s of [-1,1]){
 lock('TopWave_'+(s<0?'R':'L'),[[s*.04,.41,.08],[s*.22,.50,-.02],[s*.38,.36,-.20],[s*.34,.02,-.38]],.105,.074,hairHi,.008,.35)
}
// Iconic Pink 5-Petal Flower Hairclip sitting clearly ABOVE the right bangs (-X, +Y, +Z)
const clip=group(hair,-.355,.265,.325);clip.name='FlowerClip'
clip.lookAt(V(-.355,.265,.325).multiplyScalar(2).add(V(-.08,.04,.18)))
for(let k=0;k<5;k++){
 const a=k*2*pi/5+pi/2
 const p=ball(clip,Math.cos(a)*.052,Math.sin(a)*.052,0,.037,.044,.020,petal,.0065)
 p.rotation.z=a-pi/2
}
ball(clip,0,0,.015,.031,.031,.020,pollen,.005)

// Minimalist cute toon face (Cleo)
let face=group(head),eyes=[],brows=[]
function mark(p,x,y,d,len,ang=0,curve=0){
 let o=group(p,x,y,Math.sqrt(Math.max(.01,.399**2-x*x-y*y)));o.rotation.y=Math.asin(x/.399);o.rotation.z=ang
 const pts=curve?[-1,-.5,0,.5,1].map(u=>[u*len/2,curve*(u*u-.35),0]):[[-len/2,0,0],[len/2,0,0]]
 line(o,pts,d,black,0);for(let i of [-1,1])ball(o,i*len/2,curve*.65,0,d,d,d,black,0);return o}
const whiteEye=basic('fffdfb'),irisCleo=basic('6e3c2c'),blushCleo=basic('ff9eb8')
for(let f of [-1,1]){
 let x=f*.130
 let e=group(face,x,-.042,.376);e.rotation.y=f*.34;eyes.push(e)
 ball(e,0,0,0,.050,.060,.014,black,0)
 ball(e,0,-.012,.007,.032,.036,.010,irisCleo,0)
 ball(e,0,.004,.010,.021,.025,.009,black,0)
 ball(e,.015,.021,.016,.013,.015,.004,whiteEye,0)
 ball(e,-.011,-.020,.015,.007,.007,.003,basic('ffdcc8'),0)
 line(e,[[f*.032,.038,.006],[f*.058,.052,.004],[f*.078,.066,-.002]],.008,black,0)
 line(e,[[f*.042,.018,.005],[f*.066,.024,.002],[f*.082,.034,-.004]],.007,black,0)
 mark(face,x,.020,.009,.104,f*-.04,-.009)
 brows.push(mark(face,x,.094,.010,.122,f*-.08,-.010))
 let bl=ball(face,f*.212,-.116,.326,.038,.019,.006,blushCleo,0)
 bl.rotation.y=f*.56
}
let mouth=mark(face,0,-.164,.009,.100,0,.026)

const neck=limb(hero,.074,.076,skin,.011)

// Cleo's Off-Shoulder Pastel Pink Top (straight neckline across chest, exposing collarbones & shoulders) + Pleated Navy Skirt
const dye=cloth.clone()
dye.uniforms={
 ...cloneU(cloth.uniforms),
 skinBase:{value:C(options.skin[0])},
 skinShade:{value:C(options.skin[1])},
 skinHi:{value:C(options.skin[2])},
 skBase:{value:C('2f3b66')},
 skShade:{value:C('1b2342')},
 skHi:{value:C('465890')},
 skCrease:{value:C('11172f')},
 trimBase:{value:C('f8efe0')},
 trimShade:{value:C('cfc2ae')},
 beltPink:{value:C('b86a82')},
 inkCol:{value:C(ink)}
}
dye.vertexShader='varying vec2 fabric;'+dye.vertexShader.replace('main(){','main(){fabric=uv;')
dye.fragmentShader='varying vec2 fabric;\nuniform vec3 skinBase,skinShade,skinHi,skBase,skShade,skHi,skCrease,trimBase,trimShade,beltPink,inkCol;\n'+dye.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
 float x=fabric.x,y=fabric.y;
 float frontDist=min(x,1.-x);
 if(y<.44){
  // Pleated navy skirt with crisp cel-shaded accordion folds
  float pleatWave=cos(x*6.2831853*14.);
  vec3 sc=mix(skShade,skBase,smoothstep(.02-w,.02+w,d));
  sc=mix(sc,skHi,smoothstep(.84-w,.84+w,d));
  float crease=1.-smoothstep(-.75,-.25,pleatWave);
  sc=mix(sc,skCrease,crease*.62);
  sc*=1.+.07*smoothstep(.5,.95,pleatWave);
  if(y<.034)sc=skCrease;
  c=sc;
 } else if(y<.49){
  // Cream cardigan waist band
  c=mix(trimShade,trimBase,smoothstep(.02-w,.02+w,d));
  if(y<.452)c=beltPink;
 } else if(y<.782){
  // Pastel pink off-shoulder top body
  if(frontDist<.020){
   c=mix(trimShade,trimBase,smoothstep(.02-w,.02+w,d));
  }
  // Crisp off-shoulder straight-across neckline trim (cream piping + delicate dark edge)
  if(y>.756){
   c=mix(trimShade,trimBase,smoothstep(.02-w,.02+w,d));
  }
  if(y>.775){
   c=mix(c,inkCol,.72);
  }
  float sideDist=abs(fract(x*2.)-.5);
  c*=1.-.11*(1.-smoothstep(.002,.008,sideDist));
 } else {
  // Bare porcelain collarbone & upper shoulder skin above straight neckline
  vec3 sk=mix(skinShade,skinBase,smoothstep(.02-w,.02+w,d));
  sk=mix(sk,skinHi,smoothstep(.84-w,.84+w,d));
  // Subtle contact shadow right above the neckline rim
  if(y<.792)sk=mix(sk,skinShade,.55);
  c=sk;
 }
 gl_FragColor=vec4(c,1.);`)
const drape=grid(hero,64,40,dye,.014)
const shirt=hero.children.at(-1)
let pelvis=ball(hero,0,0,0,.105,.110,.165,pants,.008)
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

function dress(hip,angle,knees,t,stress,gait='idle'){
 pelvis.position.copy(hip);pelvis.position.y-=.014
 const idle=gait==='idle',run=gait==='run'
 const lifts=knees.map(k=>Math.max(0,Math.min(1,1+(k.y-hip.y)/.518)))
 const kOff=knees.map(k=>k.x-hip.x)
 // Flared pleated skirt (0..0.44) -> cinched waist (0.46) -> proportionate feminine torso & smooth bare upper shoulders (0.78..1.0)
 const profile=[[0,.262,.292],[.16,.236,.264],[.34,.204,.228],[.44,.150,.174],[.48,.142,.170],[.60,.150,.184],[.70,.158,.196],[.77,.152,.202],[.82,.138,.196],[.90,.120,.180],[.96,.096,.126],[1,.076,.088]]
 drape((a,v)=>{
  let co=Math.cos(a),si=Math.sin(a),front=smooth(-.12,.74,co)
  let sideBlend=smooth(-.82,.82,si)
  let f=mix(lifts[0],lifts[1],sideBlend)
  let pull=.55*Math.max(...lifts)+.45*f
  // Rhythmic skirt motion weights: 0 at waist (v>=0.44), 1 at hem (v=0)
  let skirtMask=1-smooth(.34,.45,v)
  let hemW=Math.pow(1-smooth(0,.44,v),1.45)
  // Rhythmic bounce & gentle traveling hem flutter synced to walking/running phase t (phi)
  let stepBounce=(idle?.002:run?.024:.014)*Math.sin(2*t-1.15)*hemW
  let hemWave=(idle?.004:run?.018:.012)*Math.sin(3*a-2*t+.5)*hemW+(idle?.002:run?.012:.007)*Math.cos(5*a+t)*hemW
  let hemi=-.248+.030*stress+stepBounce+hemWave
  let i=1;while(profile[i][0]<v)i++
  let l=profile[i-1],h=profile[i],q=(v-l[0])/(h[0]-l[0])
  // Dynamic 3D accordion pleats that breathe open slightly during stride
  let pleatAmp=(.010+(idle?0:run?.005:.003)*(.5+.5*Math.sin(2*t-1.1)))*skirtMask*(.42+.58*(1-v/.45))
  let pleat=pleatAmp*Math.cos(14*a)
  // Outward centrifugal flare pulse every step (2*t)
  let flarePulse=(idle?.003:run?.032:.019)*(.5+.5*Math.sin(2*t-1.15))*hemW
  // Natural proportionate bust contour on Cleo's front chest (v ~ 0.655, smoothly under off-shoulder neckline)
  let dyB=v-.655
  let bustY=Math.exp(-((dyB/(dyB<0?.082:.092))**2))
  let frontBust=smooth(.12,.92,co)
  let bustLobe=.86+.14*Math.exp(-(((Math.abs(si)-.34)/.24)**2))
  let bustX=.046*bustY*frontBust*bustLobe
  let bustZ=.012*bustY*frontBust
  // Subtle rolled edge lip at straight-across off-shoulder neckline (v ~ 0.77)
  let neckLip=.006*Math.exp(-(((v-.768)/.016)**2))
  let exp=1-.18*(1-smooth(.14,.46,v))
  // Alternating front-back leg stride push + phase-lagged side-to-side hip sway on skirt hem
  let legStride=idle?0:mix(kOff[0],kOff[1],sideBlend)*(run?.30:.34)*hemW
  let sideSway=(idle?.004:run?.034:.026)*Math.sin(t-2.35)*hemW
  let x=Math.sign(co)*Math.abs(co)**exp*(mix(l[1],h[1],q)+pleat+flarePulse+neckLip+.062*pull*front*(1-v)**2.5)+bustX+legStride
  let z=Math.sign(si)*Math.abs(si)**exp*(mix(l[2],h[2],q)+pleat+flarePulse+neckLip+bustZ+.018*stress*(1-v)**2)+sideSway
  // Smooth front thigh drape so legs never poke through the pleated skirt
  const near=knees[0].z<knees[1].z?0:1
 const leg=mix(knees[near].x-hip.x,knees[1-near].x-hip.x,smooth(-.85,.85,si))
 const cover=(.043*Math.abs(leg)+.012*Math.sin(2*t-.9)*stress)*(1-v)**2
 
  let tilt=angle*smooth(.44,.96,v),height=.782*v+(hemi+cover)*(1-v)**1.55
  let lean=Math.sin(angle)*.782*v*(.51+.49*smooth(.08,.78,v))
  let yy=height*(1-(1-Math.cos(angle))*smooth(.17,1,v))-x*Math.sin(tilt)
  let blend=smooth(.46,.72,v);lean=mix(lean,Math.sin(angle)*.782*v,blend);yy=mix(yy,v*.782*Math.cos(angle)-x*Math.sin(angle),blend)
  if(v===0){x*=.98;z*=.97;yy+=.003}
  return V(hip.x+lean+x*Math.cos(tilt),hip.y+yy,hip.z+z)
 })
}
// 3 pearl buttons sitting neatly below the straight-across off-shoulder neckline, following the gentle bust curve
const btnPts=[[.190,.535],[.188,.455],[.162,.378]]
for(const [bx,by] of btnPts){
 ball(body,bx,by,0,.013,.015,.015,cuff,.0035)
}

// Off-shoulder upper sleeve shader: bare porcelain shoulder cap (uv.y < 0.24), cream piping rim, pink sleeve below
const upperSleeve=cloth.clone()
upperSleeve.uniforms={
 ...cloneU(cloth.uniforms),
 skinBase:{value:C(options.skin[0])},
 skinShade:{value:C(options.skin[1])},
 skinHi:{value:C(options.skin[2])},
 trimBase:{value:C('f8efe0')},
 trimShade:{value:C('cfc2ae')},
 inkCol:{value:C(ink)}
}
upperSleeve.vertexShader='varying vec2 armUv;'+upperSleeve.vertexShader.replace('main(){','main(){armUv=uv;')
upperSleeve.fragmentShader='varying vec2 armUv;\nuniform vec3 skinBase,skinShade,skinHi,trimBase,trimShade,inkCol;\n'+upperSleeve.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
 float y=armUv.y;
 if(y<.245){
  vec3 sk=mix(skinShade,skinBase,smoothstep(.02-w,.02+w,d));
  sk=mix(sk,skinHi,smoothstep(.84-w,.84+w,d));
  if(y>.228)sk=mix(sk,skinShade,.5);
  c=sk;
 } else if(y<.262){
  c=mix(c,inkCol,.72);
 } else if(y<.305){
  c=mix(trimShade,trimBase,smoothstep(.02-w,.02+w,d));
 }
 gl_FragColor=vec4(c,1.);`)

function handTone(c,s){let m=toon(c,s).clone();m.fragmentShader=m.fragmentShader.replace('.42,.74,.52','.25,.92,.28');return m}
const ivory=handTone(options.skin[0],options.skin[1]),nail=handTone('f2dce2','cbb4c0')
function makeHand(parent,s){
 const g=group(parent);g.scale.set(.92,.92,s*.92)
 loft(g,[[-.122,.001],[-.112,.052,.02],[-.095,.068,.029],[-.068,.065,.035],[-.038,.056,.035],[-.01,.044,.029],[.014,.039,.027],[.021,.001]],ivory,.003)
 const digits=Array.from({length:5},(_,i)=>{
  let thumb=i===4,r0=[.013,.015,.016,.015,.018][i],len=[.097,.119,.129,.118,.109][i]
  let finger=grid(g,18,24,ivory,.00175)
  let tip=group(g)
  ball(tip,0,0,0,r0*.572,r0*.789,.00178,nail,.0008)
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
 let thigh=limb(hero,.096,.078,pants),shin=limb(hero,.076,.058,pants),shoe=group(hero)
 let upper=loft(hero,[[-.10,.001],[-.07,.060],[0,.080],[.18,.076],[.24,.074],[.265,.083],[.32,.081],[.78,.066],[1,.062],[1.085,.040],[1.1,.001]],upperSleeve,.012)
 let lower=limb(hero,.066,.042,cloth),hand=group(hero)
 ball(shoe,.057,-.043,0,.167,.042,.093,sole,.011)
 ball(shoe,.067,-.019,0,.156,.059,.091,boot,.012)
 ball(shoe,-.012,.021,0,.094,.087,.086,boot,.009)
 for(let j=0;j<2;j++)line(shoe,[[.065+j*.028,.024,.058],[.072+j*.028,.044,0],[.065+j*.028,.024,-.058]],.005,cuff)
 loft(lower,[[.82,.050],[.84,.054],[.98,.050],[1.01,.046]],cuff,.005)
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
 if(gait==='idle')return {point:V(.02*s,.085,.118*s),roll:0,ground:true}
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
 return {point:V(x,support(roll)+lift,s*(run?.080:.098)),roll,ground}
}
function pose(t,gait='idle',{travel=true,grip,look=0}={}){
 const {hz,stride}=cycles[gait],run=gait==='run',idle=gait==='idle'
 const phase=t*hz-Math.floor(t*hz),phi=2*pi*phase,offset=t*hz*stride
 hero.position.x=travel?offset:0
 let hip=V(0,idle?1.128+.005*Math.sin(phi):run?1.063-.078*Math.cos(2*(phi-.96)):1.106-.026*Math.cos(2*(phi-.35)),idle?0:(run?.018:.038)*Math.cos(phi-1.8))
 const turn=idle?0:(run?.14:.105)*Math.cos(phi+.19)
 const feet=sides.map(({s})=>{
  let f=footAt((phase+(s<0?.5:0))%1,s,gait)
  f.joint=V(.102*s*Math.sin(turn),0,.102*s*Math.cos(turn))
  const reach=f.point.y+Math.sqrt(Math.max(0,1.066**2-(f.point.x-f.joint.x)**2-(f.point.z-f.joint.z-hip.z)**2))
  const delta=hip.y-reach
  hip.y-=.5*(delta+Math.sqrt(delta*delta+.000016))
  return f
 })
 const tilt=idle?.020:run?.215+.025*Math.cos(2*phi-.9):.048+.01*Math.cos(2*phi)
 body.position.copy(hip);body.rotation.order='YXZ';body.rotation.set(-hip.z*.4,-turn,-tilt)
 const at=(x,y,z)=>V(x,y,z).applyQuaternion(body.quaternion).add(hip)
 const base=at(0,.74,0)
 head.position.copy(base).add(V(.02+(run?.048:0),.485+.398*(head.scale.x-1),-hip.z*.25))
 head.rotation.order='YXZ';head.rotation.set(.02+(run?.04:0),pi/2+look-.24*turn,.02*Math.sin(phi))
 const amp=idle?.014:run?.095:.042
 hair.rotation.x=-(run?.14:idle?0:.035)+amp*.4*Math.sin(2*phi-.4)
 hair.rotation.z=amp*.28*Math.cos(phi)
 for(const {pivot,delay} of locks){
  pivot.rotation.x=-(run?.09*delay:0)+amp*.72*delay*Math.sin(2*phi-1.2-delay)
  pivot.rotation.z=amp*.45*delay*Math.cos(phi-delay)
 }
 span(neck,at(0,.68,0),head.position.clone().add(V(-.02,-.30*head.scale.x,0)))
 eyes.forEach((e,i)=>{e.scale.y=1-.965*Math.max(0,1-Math.abs(t%3.3-1.9)*13);brows[i].rotation.z=(i?1:-1)*(run?.08:.02)})
 const knees=[]
 sides.forEach(({s,thigh,shin,shoe,upper,lower,hand,flex},i)=>{
  let {point:foot,roll,joint}=feet[i],a=joint.add(hip)
  shoe.position.copy(foot);shoe.rotation.z=roll
  let k=bend(a,foot,.535,.535,1);knees.push(k)
  span(thigh,a,k);span(shin,k,foot)
  const swing=idle?.032*Math.sin(phi):-s*Math.cos(phi-(run?-.26:.14))
  const alpha=run?-.535+.754*swing:-.117+.393*swing
  const beta=alpha+(run?1.40+.17*swing:.285+.124*swing+.05*s*Math.sin(phi-.23))
  let shoulder=at(0,.663,s*.195)
  function arm(a,len,z){let h=Math.sqrt(len*len-z*z);return V(h*Math.sin(a),-h*Math.cos(a),z*s)}
  let elbow=shoulder.clone().add(arm(alpha,.406,.092))
  let wrist=elbow.clone().add(arm(beta,.407,run?-.052*swing:.022))
  span(upper,shoulder,elbow);span(lower,elbow,wrist)
  hand.position.copy(wrist);hand.rotation.order='ZXY';hand.rotation.set(-.046*s,.2*s,beta-(run?.13:.075))
  flex(grip??(run?.68:.16),run?.05:.24)
 })
 dress(hip,tilt,knees,phi,run?.68:idle?.02:.24,gait)
 fitFabric(T,shirt,hero,[pelvis,...sides.flatMap(o=>[o.thigh,o.shin])],hip,.024,64)
 return {hip,knees,feet,distance:offset,phase}
}
pose(0)
return {root:scene,pose,parts:names,sides}
}
