// Standalone actor. Pass a Three.js namespace (tested with r170).
export const cycles={walk:{stride:1.45,hz:.96,stance:.62},run:{stride:2.74,hz:1.44,stance:.34},idle:{stride:0,hz:.4,stance:1}}
export function createActor(T,options={}){
options={...{"name":"Magic · Gió Bụi V6","coat":["70665b","302935","a19488"],"headSize":1,"hair":"drift"},...options,...(options.curl===false&&options.hair===undefined?{hair:"plain"}:{})}
const scene=new T.Group();scene.name=options.name||'MagicToon'
const V=(...a)=>new T.Vector3(...a),C=h=>new T.Color('#'+h),pi=Math.PI,up=V(0,1,0),ink='231e35'
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a),basic=c=>new T.MeshBasicMaterial({color:C(c)})
const cache={}
function toon(c,s,h=c){return cache[c+s+h]??=new T.ShaderMaterial({uniforms:{base:{value:C(c)},shade:{value:C(s)},hi:{value:C(h)}},
vertexShader:`varying vec3 n; void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 n; uniform vec3 base,shade,hi;void main(){vec3 N=normalize(n);float d=dot(N,normalize(vec3(-.055,.82,.63)));float w=max(.007,fwidth(d));vec3 c=mix(shade,base,smoothstep(.045-w,.045+w,d));c=mix(c,hi,smoothstep(.86-w,.86+w,d));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})}
const skin=toon(...(options.skin||['faf7fb','9696c0'])),cloth=toon(...(options.coat||['70665b','302935','a19488'])),pants=toon(...(options.trousers||['605f6c','302d41','807c86'])),boot=toon('463842','211e32','886f61'),wrap=toon('fff4d6','aea5a1'),black=basic(ink)
const edge={}
function mesh(p,geo,m,w=.018){
let a=put(p,new T.Mesh(geo,m));if(w){
let mat=edge[w]??=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:w},col:{value:C(ink)}},vertexShader:`uniform float w; void main(){vec4 q=modelViewMatrix*vec4(position,1.);q.xyz+=normalize(normalMatrix*normal)*w;gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`})
let e=put(a,new T.Mesh(geo,mat));e.userData.edge=true}
return a}
function ball(p,x,y,z,a,b,d,m,w){let o=mesh(p,new T.SphereGeometry(1,48,32).scale(a,b,d),m,w);o.position.set(x,y,z);return o}
function line(p,pts,a,m=black,w=0){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(8,pts.length*4),a,8),m,w)}
function loft(p,rows,m,w=.018){let g=new T.BufferGeometry(),v=[],ix=[],N=36
rows.forEach(([y,a,b=a,x=0,z=0],j)=>{for(let i=0;i<N;i++){let t=i*2*pi/N;v.push(x+a*Math.cos(t),y,z+b*Math.sin(t));if(j){let k=(j-1)*N+i,l=(j-1)*N+(i+1)%N;ix.push(k,k+N,l,l,k+N,l+N)}}})
g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m,w)}
function span(o,a,b){o.position.copy(a);let d=b.clone().sub(a);o.scale.y=d.length();o.rotation.order="ZXY";o.rotation.set(Math.asin(d.z/d.length()),0,Math.atan2(-d.x,d.y))}
function limb(p,a,b,m,w=.015){return loft(p,[[-.11,.001],[-.08,a*.73],[0,a],[.2,a*1.02],[.78,b*1.05],[1,b],[1.085,b*.65],[1.1,.001]],m,w)}
let hero=group(scene),body=group(hero),head=group(hero)
head.scale.setScalar(options.headSize??1)
ball(head,0,0,0,.398,.398,.398,skin,.024)
const hair=group(head,0,.333,0);hair.name='WildTuft'
const ash=toon('423746','1e1929','685360'),umber=toon('553b3e','291f30','875746'),copper=toon('df7843','823f39','ffbf70')
const locks=[]
function lock(name,points,w,d,material=ash,outline=.0075,delay=0){
 const origin=V(...points[0]);origin.y-=.333
 let pivot=group(hair,...origin.toArray());pivot.name=name
 let curve=new T.CubicBezierCurve3(...points.map(p=>V(...p).sub(V(...points[0]))))
 let form=grid(pivot,22,28,material,outline)
 const rim=pivot.children[0].children[0]
 if(rim){
   rim.material=rim.material.clone()
   rim.material.vertexShader=rim.material.vertexShader.replace('*w;','*w*(1.-smoothstep(.75,1.,uv.y));')
 }
 let axis=V(0,0,1)
 form((a,q)=>{
  const t=1-(1-q)**1.35,dir=curve.getTangent(t),left=dir.clone().cross(axis).normalize(),out=left.clone().cross(dir)
  const radius=.001+(1-t)**1.18*(.72+2.43*t)
  return curve.getPoint(t).addScaledVector(left,w*radius*Math.cos(a)).addScaledVector(out,d*radius*Math.sin(a))
 })
 locks.push({pivot,delay})
}
const style=options.hair??(options.curl===false?'plain':'curl')
if(style==='curl')line(head,[[0,.38,0],[0,.47,0],[.04,.52,0],[.115,.526,0],[.15,.48,0],[.12,.44,0],[.08,.45,0],[.08,.48,0]],.021)
if(style==='drift'){
 ball(hair,0,.027,-.04,.218,.093,.194,ash,.009)
 // Low crown and a split, swept-back underlayer.
 ball(hair,.002,-.006,-.114,.266,.117,.184,ash,.006)
 lock('Wake',[[.008,.358,-.117],[-.003,.454,-.252],[.089,.380,-.376],[.151,.335,-.45]],.087,.088,umber,.006,.66)
 lock('SweepLow',[[-.041,.332,-.144],[-.19,.389,-.229],[-.199,.318,-.337],[-.249,.243,-.365]],.083,.085,ash,.007,.61)
 lock('Nape',[[-.015,.324,-.167],[-.063,.322,-.295],[-.021,.257,-.397],[-.097,.164,-.412]],.096,.072,ash,.006,.42)
 lock('Tail',[[.049,.308,-.172],[.155,.322,-.267],[.127,.255,-.364],[.183,.186,-.382]],.064,.062,ash,.006,.5)
 lock('TailSplit',[[.018,.358,-.186],[.143,.382,-.281],[.199,.287,-.372],[.287,.303,-.379]],.045,.053,umber,.006,.8)
 lock('Windward',[[-.096,.376,-.056],[-.21,.465,-.18],[-.287,.389,-.253],[-.348,.343,-.296]],.064,.076,umber,.007,.67)
 lock('RightLayer',[[.076,.372,-.061],[.199,.431,-.153],[.245,.369,-.257],[.343,.413,-.302]],.086,.075,ash,.007,.76)
 lock('CrownLift',[[.083,.387,-.021],[.155,.542,-.044],[.039,.583,-.091],[.053,.664,-.153]],.082,.078,ash,.008,.58)
 lock('SunTip',[[.08,.434,-.032],[.116,.511,-.019],[.193,.493,-.05],[.293,.555,-.113]],.046,.05,umber,.006,.93)
 lock('TempleLeft',[[-.106,.346,.039],[-.242,.404,.055],[-.293,.326,.065],[-.383,.263,.017]],.062,.074,ash,.007,.6)
 lock('TempleRight',[[.121,.342,.036],[.202,.412,.109],[.298,.313,.108],[.364,.282,.009]],.065,.076,umber,.007,.7)
 lock('SideburnLeft',[[-.172,.329,-.029],[-.292,.346,-.071],[-.29,.246,-.181],[-.351,.193,-.2]],.052,.064,umber,.006,.48)
 lock('SideburnRight',[[.166,.327,-.029],[.317,.34,-.067],[.272,.259,-.16],[.342,.182,-.179]],.065,.07,ash,.006,.47)
 lock('Flyaway',[[.183,.346,-.104],[.287,.376,-.15],[.317,.323,-.235],[.405,.348,-.258]],.022,.028,ash,.004,.98)
 lock('Forelock',[[-.059,.366,.131],[-.156,.408,.203],[-.21,.342,.24],[-.195,.234,.298]],.047,.05,umber,.006,.41)
 lock('Cowlick',[[.041,.372,.143],[.038,.408,.226],[-.017,.344,.271],[-.064,.304,.3]],.046,.045,ash,.006,.52)
 lock('BackSweep',[[.016,.354,-.06],[.061,.463,-.178],[-.109,.489,-.278],[-.175,.514,-.355]],.104,.114,ash,.008,1)
 lock('LeftWing',[[-.053,.34,-.033],[-.156,.385,-.063],[-.245,.493,-.049],[-.337,.434,-.143]],.067,.079,ash,.008,.9)
 lock('Flick',[[.035,.376,-.084],[.135,.456,-.16],[.197,.513,-.155],[.218,.585,-.205]],.07,.065,umber,.008,.7)
 lock('Ridge',[[-.008,.372,-.046],[-.144,.489,-.084],[-.045,.634,-.135],[-.171,.708,-.201]],.084,.087,ash,.008,.55)
 lock('Quiff',[[.035,.355,.003],[.015,.539,.043],[-.158,.59,.006],[-.347,.613,-.074]],.106,.127,umber,.009,.4)
 lock('Hook',[[.064,.352,.009],[.171,.457,.085],[.204,.424,.11],[.292,.493,.072]],.058,.073,ash,.007,.82)
 lock('Bang',[[-.117,.35,.085],[-.198,.45,.165],[-.081,.52,.17],[-.021,.577,.122]],.066,.077,ash,.007,.45)
 lock('Ember',[[.061,.375,.092],[.018,.467,.166],[-.055,.55,.163],[-.254,.596,.068]],.035,.038,copper,.004,.4)
 lock('Breeze',[[.045,.386,.156],[.06,.364,.268],[-.049,.305,.346],[-.042,.181,.387]],.043,.036,umber,.005,.48)
 lock('FineSweep',[[-.068,.373,.172],[-.118,.361,.234],[-.114,.252,.358],[-.163,.205,.334]],.025,.024,ash,.004,.55)
 lock('SplitTip',[[.089,.374,.167],[.102,.354,.274],[.055,.295,.335],[.095,.242,.346]],.028,.025,ash,.004,.59)
 lock('Wisp',[[.074,.373,.121],[.146,.383,.232],[.132,.326,.314],[.163,.231,.332]],.043,.043,umber,.006,.6)
 lock('Fringe',[[-.049,.369,.086],[-.124,.399,.177],[-.149,.334,.242],[-.224,.294,.239]],.029,.032,ash,.005,.84)
 lock('Whip',[[-.082,.438,-.047],[-.13,.555,-.105],[-.229,.541,-.132],[-.296,.543,-.198]],.018,.024,umber,.005,.98)
 lock('Stray',[[-.082,.393,-.004],[-.255,.409,.024],[-.271,.336,.091],[-.331,.322,.121]],.026,.031,ash,.005,.93)
 lock('Split',[[.018,.384,-.024],[.028,.55,-.203],[.146,.526,-.271],[.167,.646,-.319]],.026,.03,ash,.005,1.15)
}
let face=group(head),eyes=[],brows=[]
function mark(p,x,y,d,len,ang=0){let o=group(p,x,y,Math.sqrt(.399**2-x*x-y*y));o.rotation.y=Math.asin(x/.399);o.rotation.z=ang
line(o,[[-len/2,0,0],[len/2,0,0]],d);for(let i of [-1,1])ball(o,i*len/2,0,0,d,d,d,black,0);return o}
for(let f of [-1,1]){let x=f*.135
let e=group(face,x,-.044,.374);e.rotation.y=f*.35;eyes.push(e)
ball(e,0,0,0,.043,.05,.012,black,0);ball(e,.013,.018,.012,.006,.006,.003,basic('edeafa'),0)
mark(face,x,-.01,.011,.103);brows.push(mark(face,x,.077,.012,.137))}
let mouth=mark(face,.012,-.184,.01,.082)
const neck=limb(hero,.084,.087,skin)
// A single grid per continuous surface. Ring 0 is the distal end.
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
const dye=cloth.clone()
dye.vertexShader='varying vec2 fabric;'+dye.vertexShader.replace('main(){','main(){fabric=uv;')
dye.fragmentShader='varying vec2 fabric;'+dye.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
 float x=fabric.x,y=fabric.y;
 float hem=smoothstep(.057,.064,y);
 c=mix(vec3(.029,.021,.038),c,hem);
 float stitch=1.-smoothstep(.001,.004,abs(y-.087));
 c=mix(c,vec3(.55,.43,.30),stitch*.66*step(.44,fract(x*46.)));
 float side=abs(fract(x*2.)-.5);
 c*=1.-.27*(1.-smoothstep(.002,.009,side));
 vec2 mend=abs(vec2((x-.51)*1.5,y-.29));
 float edge=max(mend.x/.092,mend.y/.073);
 c=mix(c,c*1.26+vec3(.11,.084,.046),.9*(1.-smoothstep(.96,1.,edge)));
 if(abs(edge-.9)<.035 && fract(53.*(x+y))<.56)c*=.36;
 gl_FragColor=vec4(c,1.);`)
const drape=grid(hero,64,40,dye,.016)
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
 const profile=[[0,.228,.269],[.15,.206,.26],[.38,.166,.219],[.55,.156,.198],[.74,.184,.224],[.85,.169,.255],[.91,.143,.249],[.965,.102,.149],[1,.082,.098]]
 drape((a,v)=>{
 let co=Math.cos(a),si=Math.sin(a),front=smooth(-.12,.74,co)
 let f=mix(lifts[0],lifts[1],smooth(-.88,.88,si))
 let pull=.6*Math.max(...lifts)+.4*f
 let hemi=-.163+.036*stress+.009*Math.sin(3*a+t)+.011*Math.sin(2*t+a)*stress
 let i=1;while(profile[i][0]<v)i++
 let l=profile[i-1],h=profile[i],q=(v-l[0])/(h[0]-l[0])
 let fold=(.005*Math.cos(a*7+v*2)+.003*Math.sin(a*11-4*t))*(1-v)**2
 let waist=(.004+.005*stress)*Math.sin(v*25+si*2+co*3+Math.sin(t*4))*Math.exp(-((v-.34)**2)/.026)
 let exp=1-.28*(1-smooth(.16,.52,v))
 let x=Math.sign(co)*Math.abs(co)**exp*(mix(l[1],h[1],q)+fold+waist+.061*pull*front*(1-v)**3)
 let z=Math.sign(si)*Math.abs(si)**exp*(mix(l[2],h[2],q)+fold+waist+.019*stress*(1-v)**2)
 // Raise the skirt at the front as each thigh rotates upward.
 const near=knees[0].z<knees[1].z?0:1
 const leg=mix(knees[near].x-hip.x,knees[1-near].x-hip.x,smooth(-.85,.85,si))
 const cover=(.043*Math.abs(leg)+.012*Math.sin(2*t-.9)*stress)*(1-v)**2
 
 let tilt=angle*smooth(.44,.96,v),height=.782*v+(hemi+cover)*(1-v)**1.6
 let lean=Math.sin(angle)*.782*v*(.51+.49*smooth(.08,.78,v))
 let yy=height*(1-(1-Math.cos(angle))*smooth(.17,1,v))-x*Math.sin(tilt)
 let blend=smooth(.46,.72,v);lean=mix(lean,Math.sin(angle)*.782*v,blend);yy=mix(yy,v*.782*Math.cos(angle)-x*Math.sin(angle),blend)
 if(v===0){x*=.956;z*=.943;yy+=.004}
 return V(hip.x+lean+x*Math.cos(tilt)+.16*leg*(1-smooth(0,.43,v)),hip.y+yy,hip.z+z+.009*stress*Math.sin(t*2)*(1-v)**3)
 })
}
ball(body,.024,.748,0,.104,.065,.139,skin,.009)
for(let s of [-1,1]){
 line(body,[[.058,.768,s*.115],[.128,.706,s*.119],[.183,.588,0]],.014)
 line(body,[[.103,.709,s*.077],[.155,.653,s*.049],[.174,.605,0]],.029,basic('cbc6cc'))
}
function handTone(c,s){let m=toon(c,s).clone();m.fragmentShader=m.fragmentShader.replace('-.055,.82,.63','-.25,.96,.095');return m}
const ivory=handTone('fffdfd','c4bfd6'),linen=handTone('eee8c9','a29aaa'),nail=handTone('d9d3df','9f97b8'),seam=basic('776b80')
function makeHand(parent,s){
 // Mirrored local frame, thumb toward +X. The back of the hand faces local +Z.
 const g=group(parent);g.scale.set(1.09,1.09,s*1.09)
 loft(g,[[-.122,.001],[-.112,.052,.02],[-.095,.068,.029],[-.068,.065,.035],[-.038,.056,.035],[-.01,.044,.029],[.014,.039,.027],[.021,.001]],ivory,.003)
 loft(g,[[-.101,.068,.032],[-.09,.071,.035],[-.064,.069,.038],[-.039,.059,.038],[-.021,.052,.034],[-.009,.049,.031]],linen,.0022)
 for(let j=0;j<2;j++)line(g,[[-.056,-.075+j*.022,.021],[-.025,-.069+j*.021,.036],[.014,-.061+j*.021,.037],[.054,-.048+j*.017,.018]],.0008,seam)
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
let thigh=limb(hero,.11,.09,pants),shin=limb(hero,.089,.069,pants),shoe=group(hero),upper=limb(hero,.102,.073,cloth),lower=limb(hero,.077,.048,cloth),hand=group(hero)
for(let o of [thigh,shin]){for(let j=0;j<10;j++){let z=s*((o===thigh?.109:.089)-.02*j/10);line(o,[[0,j/10,z],[0,j/10+.052,z]],.0028,basic('b5aeb0'))}}
for(let i of [-1,1])line(shin,[[-.064,.18+.06*i,s*.065],[.003,.18,s*.092],[.069,.18-.06*i,s*.058]],.007,basic('353244'))
ball(shoe,.057,-.043,0,.167,.042,.093,boot,.013)
ball(shoe,.067,-.019,0,.156,.059,.091,boot,.012)
ball(shoe,-.012,.021,0,.094,.087,.086,boot,.009)
line(shoe,[[.047,.03,.074],[.076,.038,.058],[.108,.028,.07]],.006,wrap)
for(let j=0;j<3;j++)line(shoe,[[.06+j*.023,.02,.062],[.067+j*.023,.044,0],[.061+j*.023,.021,-.064]],.004,basic('ad9780'))

loft(lower,[[.64,.063],[.65,.071],[.67,.071],[.68,.064]],black,0)
loft(lower,[[.68,.067],[.69,.067],[1.062,.055],[1.094,.042],[1.107,.001]],wrap,.008)
for(let j=0;j<4;j++){let y=.72+.078*j;loft(lower,[[y,.068-.0027*j],[y+.009,.068-.0027*j]],basic('b3a68d'),0)}
const flex=makeHand(hand,s)
return {flex,s,thigh,shin,shoe,upper,lower,hand}})
const smooth=(a,b,x)=>{let f=Math.min(1,Math.max(0,(x-a)/(b-a)));return f*f*(3-2*f)},mix=(a,b,t)=>a+(b-a)*t
function bend(a,b,l,h,sign){let dir=b.clone().sub(a),d=dir.length();dir.normalize();let x=(d*d+l*l-h*h)/(2*d);let perp=V(-dir.y,dir.x,0).normalize().multiplyScalar(sign*Math.sqrt(Math.max(0,l*l-x*x)));return a.clone().addScaledVector(dir,x).add(perp)}
const names={hair,hero,body,head,shirt,pelvis,neck,face}
for(const [key,obj] of Object.entries(names))obj.name=key
for(const side of sides)for(const key of ['thigh','shin','shoe','upper','lower','hand'])side[key].name=(side.s===1?'Right':'Left')+'_'+key
// Bottom support of the three shoe ellipsoids, integrated for rolling contact.
function support(a){
 const c=Math.cos(a),s=Math.sin(a)
 return Math.max(.043*c-.057*s+Math.hypot(.167*s,.042*c),.019*c-.067*s+Math.hypot(.156*s,.059*c),-.021*c+.012*s+Math.hypot(.094*s,.087*c))
}
function arc(a){let total=0;for(let i=0;i<24;i++)total+=support(a*(i+.5)/24);return total*a/24}
function footAt(p,s,gait){
 const {stride:D,stance:F}=cycles[gait],run=gait==='run'
 if(gait==='idle')return {point:V(.02*s,.085,.131*s),roll:0,ground:true}
 const q=Math.max(0,(p-F)/(1-F)),heel=run?.075:.215,toe=run?.94:.615
 const ground=p<=F
 let roll=heel*(1-smooth(0,run?.078:.10,p))-toe*smooth(run?.145:.39,F,p)
 let lift=0,advance=0
 if(!ground){
  // Recovery: heel folds under the thigh before the shin extends forward.
  roll=-toe-(run?.31:.08)*Math.sin(pi*q)+ (heel+toe)*smooth(.12,.91,q)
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
 body.position.copy(hip);body.rotation.order='YXZ';body.rotation.set(-hip.z*.5,-turn, -tilt)
 const at=(x,y,z)=>V(x,y,z).applyQuaternion(body.quaternion).add(hip)
 const base=at(0,.74,0)
 head.position.copy(base).add(V(.025+(run?.052:0),.49+.398*(head.scale.x-1),-hip.z*.28))
 head.rotation.order='YXZ';head.rotation.set(.025+(run?.05:0),1.29+look-.27*turn,.023*Math.sin(phi))
 const amp=style!=="drift"?0:idle?.014:run?.077:.04
 hair.rotation.x=style!=="drift"?0:-(run?.095:idle?0:.036)+amp*Math.sin(2*phi-.45)
 hair.rotation.z=amp*.39*Math.cos(phi)
 for(const {pivot,delay} of locks){
  pivot.rotation.x=amp*delay*Math.sin(2*phi-1.2-delay)
  pivot.rotation.z=amp*.63*delay*Math.cos(phi-delay)
 }
 span(neck,at(0,.68,0),head.position.clone().add(V(-.022,-.30*head.scale.x,0)))
 eyes.forEach((e,i)=>{e.scale.y=1-.965*Math.max(0,1-Math.abs(t%3.1-1.7)*13);brows[i].rotation.z=(i?1:-1)*(run?.134:.014)})
 const knees=[]
 sides.forEach(({s,thigh,shin,shoe,upper,lower,hand,flex},i)=>{
  let {point:foot,roll,joint}=feet[i],a=joint.add(hip)
  shoe.position.copy(foot);shoe.rotation.z=roll
  let k=bend(a,foot,.535,.535,1);knees.push(k)
  span(thigh,a,k);span(shin,k,foot)
  // Forward kinematics for the arms: stay out of elbow singularities.
  const swing=idle?.035*Math.sin(phi): -s*Math.cos(phi-(run?-.26:.14))
  const alpha=run?-.535+.754*swing:-.117+.393*swing
  const beta=alpha+(run?1.40+.17*swing:.285+.124*swing+.05*s*Math.sin(phi-.23))
  let shoulder=at(0,.663,s*.224)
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