// Standalone actor. Pass a Three.js namespace (tested with r170).
export const cycles={walk:{stride:1.45,hz:.96,stance:.62},run:{stride:2.74,hz:1.44,stance:.34},idle:{stride:0,hz:.4,stance:1}}
export function createActor(T,options={}){
options={id:3,...options}
const scene=new T.Group();scene.name=options.name||'Orin'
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
const skin=toon(...pick(['e8a377','ae6151','f7bd8b'],['ffe0c6','d79386','ffebd7'],['ac6145','67343b','cf815a'],['d19673','95564a','e6b489']))
const cloth=toon(...pick(['b1362c','601c2b','e35335'],['147c80','123e53','43b1a8'],['efb242','a64b26','ffdb75'],['43486b','29293f','727da0']))
const pants=toon(...pick(['373647','201e30','514b5c'],['22425a','18273b','356477'],['443442','251f2f','705058'],['706d86','423f5c','8f91ad']))
const boot=toon('3a2d35','1e192a','685044'),wrap=toon('f7e8c9','b0958b'),black=basic('241a26')
const gold=toon('e7a443','9b4d25','ffe9a0'),jade=toon('20bfab','106274','b1f3dc'),trim=toon('302b3c','141322','494052')
const mane=toon(...pick(['343044','181525','5e5364'],['1e3342','10162b','405a70'],['572b29','2c1923','874431'],['d0ced0','807990','fff4df']))
const streak=toon(...pick(['603d38','331e2c','aa6240'],['344d66','142034','6788a5'],['7e3728','441c24','ac5932'],['878398','514e67','cdc6ce']))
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
const neck=limb(hero,F?.063:.079,F?.051:.062,skin,.005)
const gauss=(u,v)=>Math.exp(-u*u-v*v)
const jaw=pick(1,.84,.92,1.036),wide=pick(1,.966,1.027,.99)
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
const iris=basic(pick('a25823','237679','b07432','627785')),gloss=basic('fff8eb'),lash=basic('251824')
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
 const center=pick(.143,.14,.149,.141),half=pick(.091,.094,.096,.084),height=pick(.042,.052,.055,.035),slant=pick(.019,.031,.019,.009)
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
 const x=s*(.052+.215*u),y=pick(.054,.082,.081,.052)+pick(.047,.028,.029,.055)*Math.sin(u*2.56)-.025*u**6
 return paint(x,y+(.5-v)*(F?.026:.046)*(1-.76*u**3)*Math.min(1,.5+u*8),.006)
 },basic(pick('38232a','3c2b35','351d25','655461')))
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
const seamY=x=>-.28+.0015*Math.cos(x*6)+pick(.003,.021,.027,-.005)*x*x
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
 let edge=.295*Math.max(f,0)**.53-.232*Math.max(0,-f)**.84-.029+.04*Math.sin(3*a+.3)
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
if(K){
 for(let i=0;i<9;i++){
 let x=(i-4)*.071,a=1-(x/.35)**2
 strand('Crest'+i,[[x,.205,.24*a],[x-.088,.52*a+.11,.304*a],[x-.14,.61*a+.07,-.036],[x-.128,.51*a+.139,-.23-(i%3)*.093]],.105,.101,i===3||i===7?streak:mane,.24)
 }
 strand('Fringe',[[.11,.416,.221],[-.033,.574,.451],[-.288,.385,.327],[-.249,.065,.31]],.089,.075,mane,.43)
 strand('Split',[[-.1,.421,.263],[-.24,.426,.302],[-.336,.277,.21],[-.315,.149,.151]],.048,.061,streak,.44)
 strand('Cowlick',[[.072,.369,.231],[.229,.443,.249],[.29,.298,.227],[.332,.223,.201]],.06,.076,mane,.36)
}
if(N){
 ball(hair,0,.418,-.343,.219,.205,.193,mane,.009)
 for(let i=-3;i<=3;i++)ball(hair,.048*i,.435-.005*i*i,-.339,.069,.209-.006*i*i,.197-.004*i*i,i===-2||i===2?streak:mane,.002).rotation.z=-.17*i
 line(hair,[[-.275,.397,-.244],[.02,.454,-.226],[.32,.54,-.223]],.012,gold,.002)
 ball(hair,.32,.54,-.223,.036,.036,.036,jade,.003)
 for(let s of [-1,1]){
 strand('Drape'+s,[[s*.016,.372,.22],[s*.19,.344,.394],[s*.352,.362,.23],[s*.351,.032,.114]],.089,.079,mane,.16)
 strand('Frame'+s,[[s*.204,.276,.176],[s*.381,.217,.204],[s*.258,-.138,.284],[s*.303,-.336,.209]],.045,.04,mane,.64)
 strand('Silk'+s,[[s*.223,.231,.152],[s*.355,.138,.196],[s*.294,-.02,.275],[s*.259,-.124,.268]],.018,.023,streak,.73)
 }
 for(let j=0;j<3;j++)strand('Ribbon'+j,[[.03,.327,-.39],[.146*j,.12,-.565],[.142,-.122,-.574],[.08*j,-.47-j*.082,-.65]],.044,.036,j===1?gold:jade,.9)
}
if(A){
 let seed=31;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let j=0;j<55;j++){
 let a=j*2.39996,r=Math.sqrt((j+.5)/55),x=.465*r*Math.cos(a),y=.4+.332*r*Math.sin(a),z=-.23+.295*Math.sqrt(1-r*r)
 let d=.084+rand()*.069
 ball(hair,x,y,z,d,d*1.09,d,rand()>.7?streak:mane,.004)
 if(j%2===0)ball(hair,x*.97,y+.018,z+d*.65,d*.72,d*.72,d*.67,mane,.003)
 }
 for(let s of [-1,1])for(let j=0;j<4;j++)ball(hair,s*(.257+j*.026),.276-j*.065,.17-.05*j,.077,.092,.085,j===1?streak:mane,.003)
 for(let j=0;j<3;j++)strand('Spiral'+j,[[.067*j-.214,.36,.192],[.067*j-.344,.192,.379],[.067*j-.036,.231,.331],[.067*j-.182,.127,.34]],.038,.044,j===1?streak:mane,.62)
 line(hair,[[-.323,.146,.149],[-.21,.275,.299],[0,.333,.332],[.21,.275,.299],[.323,.146,.149]],.035,gold,.004)
}
if(O){
 for(let s of [-1,1])strand('Chin'+s,[[s*.245,-.17,.171],[s*.225,-.284,.284],[s*.183,-.394,.295],[s*.139,-.467,.302]],.057,.05,streak)

 ball(hair,0,.306,-.453,.174,.172,.16,streak,.008)
 for(let j=-2;j<=2;j++)strand('Pony'+j,[[j*.037,.26,-.45],[j*.1,.07,-.68],[j*.092,-.306,-.436],[j*.071,-.624+.043*j,-.642]],.089,.093,j%2===0?mane:streak,.64)
 for(let s of [-1,1]){
 for(let j=0;j<4;j++)strand('Silver'+s+'_'+j,[[s*(.044+j*.05),.322-j*.02,.241],[s*(.085+j*.065),.537-j*.06,.29],[s*(.25+j*.037),.501-j*.04,-.195],[s*.14,.347,-.427]],.094,.085,j===2?streak:mane)
 strand('Temple'+s,[[s*.251,.21,.119],[s*.36,.136,.154],[s*.325,-.032,.161],[s*.30,-.14,.15]],.042,.054)
 strand('Mustache'+s,[[s*.005,-.218,.38],[s*.056,-.218,.394],[s*.122,-.245,.334],[s*.172,-.33,.319]],.036,.032)
 }
 for(let j=-4;j<=4;j++){let x=.058*j
 strand('Beard'+j,[[x,-.342+.008*j*j,front(x,-.342+.008*j*j)-.061],[x*1.06,-.422,.382-.007*j*j],[x*.77,-.534,.32],[x*.36,-.68+.012*j*j,.27]],.072,.078,j%3===0?streak:mane,.14)}
}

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
 float a=abs(x-.5);
 vec3 belt=vec3(.026,.019,.039);
 vec3 edge=vec3(.92,.48,.13);
 if(y<.046)c=belt;
 if(${K?'true':'false'}&&y<.29&&a>.18&&a<.365&&abs(y-.165-.075*cos(26.*(a-.28)))<.008)c=vec3(.98,.33,.06);
 if(${A?'true':'false'}&&abs(y-.192)+abs(fract(16.*x)-.5)*.2<.065)c=vec3(.29,.068,.055);
 if(${O?'true':'false'}&&y<.3&&abs(y-.19-.024*cos(106.*x))<.012)c=vec3(.25,.25,.4);
 if(abs(y-.061)<.005)c=edge;
 float y0=.365+.022*sin(6.283*x);
 if(abs(y-y0)<.063)c=${N?'vec3(.9,.65,.38)':O?'vec3(.40,.106,.049)':'belt'};
 if(abs(abs(y-y0)-.05)<.006)c=edge;
 if(${N?'true':'false'}&&y>.425&&a>.235){
 float u=x>.5?x-1.:x;
 float crossing=.45*(y-.661)+.02;
 float r=abs(u-crossing);
 if(y>.66&&abs(u)<crossing)c=vec3(.018,.124,.158);
 if(y>.64&&abs(u+crossing)<.029)c=vec3(.66,.6,.5);
 if(r<.033)c=vec3(.95,.825,.63);
 if(abs(r-.029)<.004)c=edge;
 }
 if(y>.425&&a>.24){
 float off=abs(.5-a);
 if(${K?'true':'false'}&&off<.012)c=belt;
 if(${A?'true':'false'}&&off<.07+.13*(y-.48))c=belt;
 if(${A?'true':'false'}&&abs(off-.07-.13*(y-.48))<.006)c=edge;
 }
 if(${N?'true':'false'}&&y<.30&&abs(y-.164-.067*sin(x*62.83))<.008)c=vec3(.16,.66,.56);
 if(${O?'true':'false'}&&abs(.5-a-.14)<.032)c=belt;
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
 const profile=[[0,.228,.269],[.15,.206,.26],[.38,.166,.219],[.55,.156,.198],[.74,.184,.224],[.85,.169,.255],[.91,.143,.249],[.965,.102,.149],[1,.082,.098]]
 drape((a,v)=>{
 let co=Math.cos(a),si=Math.sin(a),front=smooth(-.12,.74,co)
 let f=mix(lifts[0],lifts[1],smooth(-.88,.88,si))
 let pull=.6*Math.max(...lifts)+.4*f
 let hemi=(N?-.26:A?-.096:O?-.28:-.16)+.036*stress+.009*Math.sin(3*a+t)+.011*Math.sin(2*t+a)*stress
 let i=1;while(profile[i][0]<v)i++
 let l=profile[i-1],h=profile[i],q=(v-l[0])/(h[0]-l[0])
 let fold=(.005*Math.cos(a*7+v*2)+.003*Math.sin(a*11-4*t))*(1-v)**2
 let waist=(.004+.005*stress)*Math.sin(v*25+si*2+co*3+Math.sin(t*4))*Math.exp(-((v-.34)**2)/.026)
 let exp=1-.28*(1-smooth(.16,.52,v))
 let x=Math.sign(co)*Math.abs(co)**exp*(mix(l[1],h[1],q)-(F?.026:0)*Math.exp(-(((v-.4)/.18)**2))+fold+waist+.061*pull*front*(1-v)**3)
 let z=(O?1.16:K?1.09:F?.94:1)*Math.sign(si)*Math.abs(si)**exp*(mix(l[2],h[2],q)+fold+waist-(F?.033:0)*Math.exp(-(((v-.4)/.18)**2))+.019*stress*(1-v)**2)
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
const collar=K?trim:N?jade:A?trim:streak
loft(body,[[.68,.125,.139],[.744,.114,.126],[.792,.099,.109],[.808,.091,.094]],collar,.005)
if(K){
 loft(body,[[.792,.102,.111],[.802,.102,.11]],gold,.001)
 for(let j=0;j<3;j++){
 let y=.647-.087*j,x=.182-.002*j
 line(body,[[x-.005,y,.076],[x+.008,y,0],[x-.005,y,-.076]],.01,trim,.002)
 for(let s of [-1,1])ball(body,x+.003,y,.054*s,.014,.014,.014,gold,.002)
 }
}
if(O){
 for(let s of [-1,1]){
 let path=[[.012,.759,s*.124],[.138,.681,s*.113],[.17,.547,s*.018],[.109,.392,-s*.096]]
 line(body,path,N? .031:.043,N?wrap:trim,.004)
 line(body,path.map(([x,y,z])=>[x+.018,y+.009,z+.015*s]),.006,gold)
 }
}
if(O)for(let i=0;i<25;i++){let a=2*pi*i/25
 ball(body,(.147+.059*Math.cos(a))*Math.cos(a),.628-.151*Math.cos(a),.194*Math.sin(a),.027,.027,.027,i%5===0?gold:boot,.002)}
if(A){
 line(body,[[-.06,.748,.126],[.105,.714,.124],[.177,.61,0],[.105,.714,-.124],[-.06,.748,-.126]],.007,gold)
 ball(body,.188,.603,0,.019,.042,.034,gold,.003)
 ball(body,.204,.603,0,.009,.026,.019,jade,.001)
}

if(N){
 line(body,[[.012,.778,.088],[.095,.74,.068],[.142,.722,0],[.095,.74,-.068],[.012,.778,-.088]],.008,gold)
 ball(body,.152,.72,0,.012,.034,.025,gold,.002)
 ball(body,.163,.72,0,.008,.026,.018,jade,.002)
}
if(O){
 for(let s of [-1,1]){
 ball(body,0,.669,.225*s,.176,.083,.138,trim,.005)
 line(body,[[.14,.656,.166*s],[.154,.639,.25*s],[.107,.629,.32*s],[0,.635,.355*s],[-.106,.635,.32*s]],.006,gold)
 }
}

function handTone(c,s){let m=toon(c,s).clone();m.fragmentShader=m.fragmentShader.replace('-.32,.65,.89','-.25,.96,.095');return m}
const ivory=skin,linen=K?trim:N?wrap:A?gold:streak,nail=skin,seam=crease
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
let thigh=limb(hero,O?.122:.11,O?.121:N?.083:.094,pants),shin=limb(hero,O?.122:.093,O?.088:.069,pants),shoe=group(hero),upper=limb(hero,A?.087:O?.112:.096,O?.106:.074,A?skin:cloth,.006),lower=limb(hero,O?.107:.073,.048,A?skin:K?trim:cloth,.006),hand=group(hero)
for(let j=0;j<(K?2:4);j++){
let y=.54+j*.1
loft(shin,[[y,.089-j*.002],[y+.032,.088-j*.002]],j===0?gold:trim,.002)}
loft(upper,[[.29,.105,.105],[.41,.103,.103]],K?trim:N?wrap:A?gold:cloth,.002)
loft(upper,[[.36,.106],[.377,.106]],gold,0)
ball(shoe,.057,-.043,0,.167,.042,.093,boot,.013)
ball(shoe,.067,-.019,0,.156,.059,.091,boot,.012)
ball(shoe,-.012,.021,0,.094,.087,.086,boot,.009)
line(shoe,[[.047,.03,.074],[.076,.038,.058],[.108,.028,.07]],.006,wrap)
for(let j=0;j<3;j++)line(shoe,[[.06+j*.023,.02,.062],[.067+j*.023,.044,0],[.061+j*.023,.021,-.064]],.004,basic('ad9780'))

loft(lower,[[.64,.063],[.65,.071],[.67,.071],[.68,.064]],black,0)
loft(lower,[[.68,.067],[.69,.067],[1.062,.055],[1.094,.042],[1.107,.001]],linen,.004)
for(let j=0;j<4;j++){let y=.72+.078*j;loft(lower,[[y,.068-.0027*j],[y+.009,.068-.0027*j]],gold,0)}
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
 body.position.copy(hip);body.rotation.order='YXZ';body.rotation.set(-hip.z*.24,-turn*.5, -tilt)
 const at=(x,y,z)=>V(x,y,z).applyQuaternion(body.quaternion).add(hip)
 const base=at(0,.74,0)
 head.position.copy(base).add(V(.04+(run?.052:0),.239,-hip.z*.28))
 head.rotation.order='YXZ';head.rotation.set(.025+(run?.05:0),1.44+look-.27*turn,.023*Math.sin(phi))
 const amp=idle?.012:run?.113:.043
 hair.rotation.x=style!=="drift"?0:-(run?.095:idle?0:.036)+amp*Math.sin(2*phi-.45)
 hair.rotation.z=amp*.39*Math.cos(phi)
 for(const {pivot,delay} of locks){
  pivot.rotation.x=amp*delay*Math.sin(2*phi-1.2-delay)
  pivot.rotation.z=amp*.63*delay*Math.cos(phi-delay)
 }
 span(neck,at(0,.68,0),head.position.clone().add(V(-.04,-.14*head.scale.x,0)))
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
  let shoulder=at(0,.663,s*(O?.261:K?.247:.211))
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