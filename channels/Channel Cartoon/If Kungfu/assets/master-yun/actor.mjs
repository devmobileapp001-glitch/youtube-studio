// Standalone actor. Pass a Three.js namespace (tested with r170).
export const cycles={walk:{stride:1.45,hz:.96,stance:.62},run:{stride:2.74,hz:1.44,stance:.34},idle:{stride:0,hz:.4,stance:1}}
export function createActor(T,options={}){
options={id:3,...options}
const scene=new T.Group();scene.name=options.name||'Yun'
const V=(...a)=>new T.Vector3(...a),C=h=>new T.Color('#'+h),pi=Math.PI,up=V(0,1,0),ink='231e35'
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a),basic=c=>new T.MeshBasicMaterial({color:C(c)})
const cache={}
function toon(c,s,h=c){return cache[c+s+h]??=new T.ShaderMaterial({uniforms:{base:{value:C(c)},shade:{value:C(s)},hi:{value:C(h)}},
vertexShader:`varying vec3 n; void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 n; uniform vec3 base,shade,hi;void main(){vec3 N=normalize(n);float d=dot(N,normalize(vec3(-.32,.65,.89)));float w=max(.007,fwidth(d));vec3 c=mix(shade,base,smoothstep(-.065-w,-.065+w,d));c=mix(c,hi,smoothstep(.86-w,.86+w,d));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})}
const id=options.id??0, K=id===0,N=id===1,A=id===2,O=id===3,F=N||A
const pick=(...v)=>v[id]
const skin=toon(...pick(['e8a377','ae6151','f7bd8b'],['ffe0c6','d79386','ffebd7'],['ac6145','67343b','cf815a'],['da9e70','945548','efbb8c']))
const cloth=toon(...pick(['b1362c','601c2b','e35335'],['147c80','123e53','43b1a8'],['efb242','a64b26','ffdb75'],['f5edd7','91a6a2','fffcef']))
const pants=toon(...pick(['373647','201e30','514b5c'],['22425a','18273b','356477'],['443442','251f2f','705058'],['345456','1d303d','587876']))
const boot=toon('3a2d35','1e192a','685044'),wrap=toon('f7e8c9','b0958b'),black=basic('241a26')
const gold=toon('e7a443','9b4d25','ffe9a0'),jade=toon('20bfab','106274','b1f3dc'),trim=toon('302b3c','141322','494052')
const mane=toon(...pick(['343044','181525','5e5364'],['1e3342','10162b','405a70'],['572b29','2c1923','874431'],['f7f7ed','a5b7c8','fffffc']))
const streak=toon(...pick(['603d38','331e2c','aa6240'],['344d66','142034','6788a5'],['7e3728','441c24','ac5932'],['c9d5dc','748b9d','fffef2']))
const lip=basic(pick('9e5449','b34f5b','763540','914a43')),blush=basic(pick('b16451','cb8071','703235','874639')),crease=basic(pick('683836','925251','4e2128','673739'))
skin.fragmentShader=skin.fragmentShader.replace('-.065-w,-.065+w','-.17-w,.09+w').replace('.86-w,.86+w','.815-w,.998+w')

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
function limb(p,a,b,m,w=.007){return loft(p,[[-.11,.001],[-.08,a*.73],[0,a],[.2,a*1.02],[.78,b*1.05],[1,b],[1.085,b*.65],[1.1,.001]],m,w)}
let hero=group(scene),body=group(hero),head=group(hero)
head.scale.setScalar(pick(.311,.306,.319,.324))
const face=group(head),hair=group(head),eyes=[],brows=[],locks=[]
const neck=limb(hero,F?.063:.07,F?.051:.053,skin,.005)
const gauss=(u,v)=>Math.exp(-u*u-v*v)
const jaw=pick(1,.84,.92, .88),wide=pick(1,.966,1.027,.95)
const contour=[[-.485,.005,.229,.224],[-.474,.079,.289,.141],[-.444,.136*jaw,.334,.018],[-.397,.207*jaw,.338,-.094],[-.324,.27*jaw,.339,-.216],[-.24,.298*jaw,.351,-.337],[-.142,.32,.347,-.408],[-.068,.338,.351,-.438],[.04,.33,.345,-.461],[.145,.337,.368,-.468],[.25,.329,.34,-.427],[.337,.305,.291,-.36],[.422,.251,.218,-.274],[.479,.17,.131,-.188],[.511,.078,.042,-.105],[.52,.001,-.03,-.031]]
function section(y){
 let i=1;while(i<contour.length-1&&contour[i][0]<y)i++
 const b=contour[i-1],c=contour[i],a=contour[Math.max(0,i-2)],d=contour[Math.min(contour.length-1,i+1)]
 const delta=c[0]-b[0],u=Math.min(1,Math.max(0,(y-b[0])/delta))
 const interp=j=>b[j]+(c[j]-b[j])*u*u*(3-2*u)+delta*u*(1-u)*((1-u)*(c[j]-a[j])/(c[0]-a[0])-u*(d[j]-b[j])/(d[0]-b[0]))
 return [interp(1)*wide,interp(2),interp(3)]
}
function front(x,y){
 const [r,f,b]=section(y),u=Math.min(1,Math.abs(x/r)),q=Math.abs(x)
 let z=(f+b)*.5+(f-b)*.5*Math.pow(1-u*u,.375)
 const w=pick(.048,.04,.057,.049),nose=pick(.108,.085,.098,.121)
 z+=.014*gauss((q-.18)/.131,(y+.104)/.107)-.009*gauss((q-.14)/.112,(y+.002)/.062)
 z+=.018*gauss((q-.126)/.125,(y-.071)/.069)
 z+=nose*(.71*gauss(x/(w*1.09),(y+.065)/.131)+.57*gauss(x/(w*1.12),(y+.14)/.045))
 z+=.046*gauss((q-w*1.04)/.032,(y+.166)/.03)
 z+=.022*gauss(x/.125,(y+.272)/.064)+.015*gauss(x/.094,(y+.406)/.046)
 return z
}
grid(head,144,124,skin,.009)((a,v)=>{
 let y=-.4849+v*1.0048,[r,f,b]=section(y),x=r*Math.cos(a)
 return V(x,y,Math.sin(a)>=0?front(x,y):(f+b)/2+(f-b)*.5*Math.sin(a))
})
// Curved decals follow the local sculpt, including the far cheek in profile.
function patch(parent,n,m,fn,mat){
 const p=[],idx=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  p.push(...fn(i/n,j/m));if(i*j){let k=j*(n+1)+i;idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
 }
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 mat.side=T.DoubleSide;return mesh(parent,g,mat,0)
}
function paint(x,y,h=.003){return [x,y,front(x,y)+h]}
function stripe(p,x1,x2,fn,w,m,z=.004){patch(p,36,3,(u,v)=>{let x=x1+(x2-x1)*u;return paint(x,fn(u)+(v-.5)*w*Math.pow(Math.sin(pi*u),.42),z)},m)}
const iris=basic(pick('a25823','237679','b07432','337a70')),gloss=basic('fff8eb'),lash=basic('251824')
for(const s of [-1,1]){
 let ear=group(head,s*.329*wide,-.096,.004);ear.rotation.y=s*.54
 ball(ear,0,0,0,.061,.104,.032,skin,.006)
 ball(ear,s*.006,.007,.026,.036,.067,.008,blush,0)
 line(ear,[[s*.004,.048,.035],[s*.02,.023,.035],[-s*.002,-.006,.036],[s*.01,-.028,.032]],.008,skin)
 if(A||N||K&&s===-1){
  ball(ear,0,-.084,.027,.017,.017,.016,gold,.002)
  if(A){let hoop=mesh(ear,new T.TorusGeometry(.064,.009,10,48),gold,.002);hoop.position.set(0,-.15,.018);hoop.rotation.y=-s*.31}
  if(N){line(ear,[[0,-.094,.02],[0,-.17,.02]],.004,gold);ball(ear,0,-.184,.02,.016,.042,.016,jade,.002)}
 }
 let eye=group(face,0,-.014,0);eyes.push(eye)
 const center=pick(.143,.14,.149,.141),half=pick(.091,.094,.096,.084),height=pick(.042,.052,.055,.026),slant=pick(.019,.031,.019,-.009)
 const mid=u=>-.014+slant*(u-.5),top=u=>mid(u)+height*Math.sin(pi*u)**.82,bot=u=>mid(u)-.68*height*Math.sin(pi*u)**.86
 function ep(u,y,z){let x=s*(center+half*(u*2-1));return [x,y+.014,front(x,y)+.004+.012*Math.sin(pi*u)+z]}
 patch(eye,48,8,(u,v)=>ep(u,bot(u)+(top(u)-bot(u))*v,0),basic('fff6eb'))
 let R=height*.974
 for(const [r,mat,z] of [[1,lash,.001],[.87,iris,.002],[.51,black,.003]]){
  patch(eye,42,5,(t,v)=>{
   let h=(2*t-1)*R*r,u=.482+h/(2*half),dy=Math.sqrt(Math.max(0,(r*R)**2-h*h))
   let y=-.006,a=Math.max(y-dy,bot(u)),b=Math.min(y+dy,top(u))
   return ep(u,a+(b-a)*v,z)
  },mat)
 }
 for(let [x,y,size] of [[-.012,.017,.008],[.014,-.01,.0038]]){
  const X=s*(center-.003)+x,Y=y-.014
  ball(eye,X,y,front(X,Y)+.021,size,size,.0025,gloss,0)
 }
 patch(eye,54,2,(u,v)=>ep(u,top(u)-.004+v*(.003+.011*Math.sin(pi*u*.78)),.005),lash)
 patch(eye,40,1,(u,v)=>ep(u,bot(u)+v*.005*Math.sin(pi*u),.005),crease)
 if(F)patch(eye,18,2,(u,v)=>{let x=s*(center+half*(.59+u*.72)),y=top(.79)+.009*u-.017*(1-u)*v;return [x,y+.014,front(x,y)+.013]},lash)
 stripe(face,s*(center-half*.75),s*(center+half*1.08),u=>.017+.033*Math.sin(pi*u*.94)+slant*(u-.56),.004,blush)
 let brow=group(face);brows.push(brow)
 patch(brow,36,3,(u,v)=>{
 const x=s*(.052+.215*u),y=pick(.054,.082,.081,.043)+pick(.047,.028,.029,.045)*Math.sin(u*2.56)-.025*u**6
 return paint(x,y+(.5-v)*(F?.026:.046)*(1-.76*u**3)*Math.min(1,.5+u*8),.006)
 },basic(pick('38232a','3c2b35','351d25','eeeadd')))
 const nx=pick(.045,.037,.055,.044)
 stripe(face,s*(nx-.022),s*(nx+.02),u=>-.181+.008*Math.sin(pi*u),.009,crease,.005)
 stripe(face,s*.06,s*.082,u=>-.186+u*.032,.003,blush)
 if(O){
  for(let j=0;j<2;j++)stripe(face,s*.105,s*.251,u=>-.077-.021*j-.011*Math.sin(pi*u)+.025*u,.004,blush)
  stripe(face,s*.08,s*.162,u=>-.185-.122*u,.004,blush)
 }
 if(A||N&&s===1)for(let j=0;j<(A?12:1);j++){
 let x=s*(.14+.113*((j*7)%13)/13),y=-.10-.042*Math.sin(2.7*j)**2
 ball(face,x,y,front(x,y)+.003,.004+.002*(j%2),.004,.002,crease,0)
 }
}
const mw=pick(.114,.108,.132,.119)
const seamY=x=>-.28+.0015*Math.cos(x*6)+pick(.003,.021,.027,.021)*x*x
for(const d of [-1,1])patch(face,56,7,(u,v)=>{
 let x=2*u-1,y=seamY(x)+d*v*(1-x*x)*(d===1?(F?.028:.02)*(1-.22*Math.cos(x*8)):(F?.038:.026))
 return paint(x*mw,y,.004+(1-x*x)*(.007+.011*Math.sin(pi*v)))
},d===1?lip:basic(pick('ce7662','e88480','bf6260','b87769')))
stripe(face,-mw,mw,u=>seamY(u*2-1),.007,crease,.017)
stripe(face,-.044,.046,u=>-.301-.004*Math.sin(pi*u),.004,basic(pick('ecab86','ffc0a4','e39074','d49178')),.024)
stripe(face,-.056,.056,u=>-.338-.005*Math.sin(pi*u),.005,blush,.003)
if(K)stripe(face,.174,.23,u=>.141-.082*u,.01,basic('f7c6a5'),.01)
const style='cast'
grid(hair,80,36,mane,.006)((a,v)=>{
 const f=Math.sin(a),c=Math.cos(a)
 let edge=.36*Math.max(f,0)**.47-.25*Math.max(0,-f)**.84-.029+.04*Math.sin(3*a+.3)
 let y=edge+(.5199-edge)*v,[r,h,b]=section(y)
 return V(c*r*1.096,y+.045*v,(h+b)*.5+f*(h-b)*.56)
})
function strand(name,pts,w,d,m=mane,lag=.1){
 const vecs=pts.map(a=>V(...a)),origin=vecs[0].clone(),p=group(hair,...pts[0]);p.name=name
 const cr=new T.CubicBezierCurve3(...vecs.map(v=>v.sub(origin)))
 const ref=Math.abs(cr.getTangent(.5).z)>.83?V(0,1,0):V(0,0,1)
 grid(p,14,24,m,.004)((a,t)=>{
  let tangent=cr.getTangent(t),h=tangent.clone().cross(ref).normalize(),b=h.clone().cross(tangent)
  let r=.003+(.65+2.2*t)*(1-t)**1.12
  return cr.getPoint(t).addScaledVector(h,Math.cos(a)*r*w).addScaledVector(b,Math.sin(a)*r*d)
 })
 locks.push({pivot:p,delay:lag})
}
const pine=toon('17575a','122e3c','38827a')
ball(hair,0,.542,-.181,.159,.114,.152,streak,.007)
for(let i=-3;i<=3;i++)ball(hair,i*.033,.686-.005*i*i,-.17,.066,.147,.16,i%3===1?streak:mane,.003).rotation.z=-i*.088
loft(hair,[[.529,.164,.165,0,-.172],[.588,.173,.17,0,-.172]],pine,.005)
for(let y of [.536,.578])loft(hair,[[y,.177,.171,0,-.172],[y+.008,.177,.171,0,-.172]],gold,0)
line(hair,[[-.27,.491,-.158],[.02,.551,-.163],[.288,.614,-.169]],.014,gold,.003)
ball(hair,.289,.615,-.169,.044,.044,.036,jade,.005)
for(let side of [-1,1]){
 const u=side
 for(let i=0;i<5;i++)strand('Crown'+u+'_'+i,[[u*(.106+i*.048),.279-i*.032,.195-i*.037],[u*(.16+i*.055),.448-i*.041,.299-i*.035],[u*.224,.557,-.121],[u*.045,.54,-.235-i*.037]],.066,.088,i===3?streak:mane,.055)
 strand('Temple'+u,[[u*.245,.202,.147],[u*.383,.025,.13],[u*.295,-.286,.216],[u*.411,-.678,-.054]],.05,.043,mane,.56)
 strand('Feather'+u,[[u*.246,.219,.129],[u*.443,-.17,.102],[u*.291,-.19,.125],[u*.373,-.425,.107]],.021,.021,streak,.68)
 strand('Brow'+u,[[u*.063,.054,.391],[u*.127,.12,.385],[u*.243,.086,.304],[u*.334,.118,.176]],.027,.019,mane,.05)
 strand('Whisker'+u,[[u*.006,-.214,.394],[u*.122,-.203,.397],[u*.192,-.296,.362],[u*.221,-.593,.331]],.036,.032,mane,.36)
 strand('Wisp'+u,[[u*.018,-.224,.395],[u*.142,-.237,.401],[u*.167,-.28,.36],[u*.229,-.417,.327]],.018,.018,streak,.24)
 strand('Side'+u,[[u*.255,-.207,.151],[u*.255,-.355,.244],[u*.139,-.415,.289],[u*.067,-.69,.32]],.049,.054,mane,.22)
 for(let j=0;j<3;j++)stripe(face,u*.14,u*.267,z=>-.06-.018*j-.012*Math.sin(pi*z)+.019*z,.0034,blush)
}
for(let j=-3;j<=3;j++){
 let x=.04*j
 strand('Silk'+j,[[x,-.345+.004*j*j,.301],[x*1.4,-.515,.425],[x*.75,-.813,.514],[x*.36+.035,-1.012+.026*j*j,.629]],.056,.061,Math.abs(j)===2?streak:mane,.25)
}
for(let j=0;j<3;j++)stripe(face,-.16,.16,u=>.152+.032*j+.011*Math.cos(u*6.28),.0033,blush)
for(let j=-3;j<=3;j++)strand('Flow'+j,[[j*.06,.23,-.29],[j*.105,-.048,-.572],[j*.079,-.566,-.442],[j*.093+.035,-.96+.038*j*j,-.706]],.083,.082,j%2?streak:mane,.65)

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
 float u=x>.5?x-1.:x;
 vec3 pine=vec3(.015,.104,.107),brass=vec3(.88,.492,.115);
 float fold=.51*(y-.69);
 if(y>.44&&abs(u)<.254){
 if(y>.68&&abs(u)<fold)c=pine*.56;
 if(abs(u+fold)<.028&&y>.672)c=pine;
 if(abs(u-fold)<.035)c=pine;
 if(abs(abs(u-fold)-.029)<.0035)c=brass;
 }
 float ridge=.13+.046*cos(x*50.265)+.026*cos(x*87.96+1.2)+.009*cos(x*238.);
 if(y<ridge+.025)c=mix(c,pine,.31);
 if(y<ridge)c=mix(c,pine,.49);
 if(y<.056)c=pine;
 if(abs(y-.049)<.005||abs(y-.066)<.0025)c=brass;
 if(abs(y-.39)<.065)c=pine;
 if(abs(abs(y-.39)-.053)<.005)c=brass;
 if(abs(u)<.026&&abs(y-.39)<.04)c=brass;
 if(abs(u)<.019&&abs(y-.39)<.032)c=vec3(.04,.36,.26);
 gl_FragColor=vec4(c,1.);`)
const drape=grid(hero,64,40,dye,.007)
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
 // Below a bent knee the fabric falls freely rather than clinging under it.
 for(let k=rows-2;k>=0;k--)for(let n=0;n<N;n++){
  const j=k*N+n
  bound[j]=Math.max(bound[j],bound[j+N]-.21*step)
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
 const profile=[[0,.273,.305],[.16,.229,.293],[.38,.171,.236],[.55,.156,.198],[.74,.184,.224],[.85,.169,.255],[.91,.143,.249],[.965,.102,.149],[1,.082,.098]]
 drape((a,v)=>{
 let co=Math.cos(a),si=Math.sin(a),front=smooth(-.12,.74,co)
 let f=mix(lifts[0],lifts[1],smooth(-.88,.88,si))
 let pull=.6*Math.max(...lifts)+.4*f
 let hemi=(N?-.26:A?-.096:O?-.414:-.16)+.036*stress+.009*Math.sin(3*a+t)+.011*Math.sin(2*t+a)*stress
 let i=1;while(profile[i][0]<v)i++
 let l=profile[i-1],h=profile[i],q=(v-l[0])/(h[0]-l[0])
 let fold=(.005*Math.cos(a*7+v*2)+.003*Math.sin(a*11-4*t))*(1-v)**2
 let waist=(.004+.005*stress)*Math.sin(v*25+si*2+co*3+Math.sin(t*4))*Math.exp(-((v-.34)**2)/.026)
 let exp=1-.28*(1-smooth(.16,.52,v))
 let x=Math.sign(co)*Math.abs(co)**exp*(mix(l[1],h[1],q)-(F?.026:0)*Math.exp(-(((v-.4)/.18)**2))+fold+waist+.061*pull*front*(1-v)**3)
 let z=(O?.98:K?1.09:F?.94:1)*Math.sign(si)*Math.abs(si)**exp*(mix(l[2],h[2],q)+fold+waist-(F?.033:0)*Math.exp(-(((v-.4)/.18)**2))+.019*stress*(1-v)**2)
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
loft(body,[[.715,.118,.14],[.775,.096,.109],[.805,.083,.088]],pine,.005)
loft(body,[[.787,.097,.103],[.795,.095,.096]],gold,.001)
function handTone(c,s){let m=toon(c,s).clone();m.fragmentShader=m.fragmentShader.replace('-.32,.65,.89','-.25,.96,.095');return m}
const ivory=skin,linen=skin,nail=skin,seam=crease
function makeHand(parent,s){
 // Mirrored local frame, thumb toward +X. The back of the hand faces local +Z.
 const g=group(parent);g.scale.set(.96,.96,s*.96)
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
let thigh=limb(hero,O?.101:.11,O?.113:N?.083:.094,pants),shin=limb(hero,O?.122:.093,O?.088:.069,pants),shoe=group(hero),upper=limb(hero,A?.087:O?.112:.096,O?.106:.074,A?skin:cloth,.006),lower=limb(hero,O?.107:.073,.048,A?skin:K?trim:cloth,.006),hand=group(hero)
for(let j=0;j<(K?2:4);j++){
let y=.54+j*.1
loft(shin,[[y,.089-j*.002],[y+.032,.088-j*.002]],j===0?gold:trim,.002)}
loft(upper,[[.24,.115],[.254,.115]],gold,.001)
loft(upper,[[.26,.115],[.322,.115]],pine,.001)
ball(shoe,.057,-.043,0,.167,.042,.093,boot,.013)
ball(shoe,.067,-.019,0,.156,.059,.091,boot,.012)
ball(shoe,-.012,.021,0,.094,.087,.086,boot,.009)
line(shoe,[[.047,.03,.074],[.076,.038,.058],[.108,.028,.07]],.006,wrap)
for(let j=0;j<3;j++)line(shoe,[[.06+j*.023,.02,.062],[.067+j*.023,.044,0],[.061+j*.023,.021,-.064]],.004,basic('ad9780'))

loft(lower,[[.08,.105],[.4,.116],[.83,.134],[.88,.131],[.89,.044]],cloth,.006)
loft(lower,[[.74,.135],[.89,.138],[.9,.039]],pine,.004)
for(let y of [.732,.775,.861])loft(lower,[[y,.139],[y+.014,.139]],gold,0)
loft(lower,[[.878,.069],[1.055,.059]],pine,.003)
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
 let hip=V(0,idle?1.143+.003*Math.sin(phi):run?1.063-.078*Math.cos(2*(phi-.96)):1.106-.026*Math.cos(2*(phi-.35)),idle?0:(run?.018:.038)*Math.cos(phi-1.8))
 const turn=idle?0:(run?.15:.113)*Math.cos(phi+.19)
 const feet=sides.map(({s})=>{
  let f=footAt((phase+(s<0?.5:0))%1,s,gait)
  f.joint=V(.109*s*Math.sin(turn),0,.109*s*Math.cos(turn))
  const reach=f.point.y+Math.sqrt(Math.max(0,1.066**2-(f.point.x-f.joint.x)**2-(f.point.z-f.joint.z-hip.z)**2))
  const delta=hip.y-reach
  hip.y-=.5*(delta+Math.sqrt(delta*delta+.000016))
  return f
 })
 const tilt=idle?-.035:run?.225+.026*Math.cos(2*phi-.9):.051+.01*Math.cos(2*phi)
 body.position.copy(hip);body.rotation.order='YXZ';body.rotation.set(-hip.z*.24,-turn*.5, -tilt)
 const at=(x,y,z)=>V(x,y,z).applyQuaternion(body.quaternion).add(hip)
 const base=at(0,.74,0)
 head.position.copy(base).add(V(.04+(run?.052:0),.239,-hip.z*.28))
 head.rotation.order='YXZ';head.rotation.set(-.008+(idle?.033*Math.sin(phi):run?.05:0),1.44+look+(idle?.075*Math.sin(phi):0)-.27*turn,.023*Math.sin(phi))
 const amp=idle?.045:run?.105:.043
 hair.rotation.x=style!=="drift"?0:-(run?.095:idle?0:.036)+amp*Math.sin(2*phi-.45)
 hair.rotation.z=amp*.39*Math.cos(phi)
 for(const {pivot,delay} of locks){
  pivot.rotation.x=amp*delay*Math.sin(2*phi-1.2-delay)
  pivot.rotation.z=amp*.63*delay*Math.cos(phi-delay)
 }
 span(neck,at(0,.68,0),head.position.clone().add(V(-.04,-.17*head.scale.x,0)))
 eyes.forEach((e,i)=>{e.scale.y=1-.965*Math.max(0,1-Math.abs(t%3.1-1.7)*13);brows[i].rotation.z=(i?1:-1)*(run?.035:.006)})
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
  let shoulder=at(0,.663,s*(O?.222:K?.247:.211))
  function arm(a,len,z){let h=Math.sqrt(len*len-z*z);return V(h*Math.sin(a),-h*Math.cos(a),z*s)}
  let elbow=shoulder.clone().add(arm(alpha,.406,.101))
  let wrist=elbow.clone().add(arm(beta,.407,run?-.056*swing:.025))
  if(idle){
   wrist=hip.clone().add(V(-.286+.036*s,.133+.03*s,.075*s))
   let axis=wrist.clone().sub(shoulder),dist=axis.length();axis.normalize()
   let pole=V(-.76,0,s*.79);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   let h=(.406**2-.407**2+dist**2)/(2*dist)
   elbow=shoulder.clone().addScaledVector(axis,h).addScaledVector(pole,Math.sqrt(.406**2-h*h))
  }
  span(upper,shoulder,elbow);span(lower,elbow,wrist)
  hand.position.copy(wrist);hand.rotation.order='ZXY';hand.rotation.set(-.046*s,.2*s,beta-(run?.13:.075))
  if(idle)hand.rotation.set(s*.96,.08*s,-.1)
  flex(grip??(run?.74:.19),run?.05:.22)
 })
 dress(hip,tilt,knees,phi,run?.68:idle?.02:.24)
 fitFabric(T,shirt,hero,[pelvis,...sides.flatMap(o=>[o.thigh,o.shin])],hip,.024,64)
 return {hip,knees,feet,distance:offset,phase}
}
pose(0)
return {root:scene,pose,parts:names,sides}
}