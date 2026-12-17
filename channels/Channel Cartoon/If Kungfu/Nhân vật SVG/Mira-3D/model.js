'use strict'
// Right-handed model coordinates expressed in design units, +y down, +z toward camera.
const {sin,cos,PI,sqrt,abs,min,max,hypot}=Math,rad=PI/180,TAU=PI*2
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=a=>mul(a,1/(hypot(...a)||1)),mix=(a,b,t)=>plus(a,mul(sub(b,a),t))
function rot([x,y,z],a,b,c){
 let u=x*cos(c)-y*sin(c),v=x*sin(c)+y*cos(c)
 let w=v*sin(b)+z*cos(b)
 return [u*cos(a)+w*sin(a),v*cos(b)-z*sin(b),w*cos(a)-u*sin(a)]
}
const paint={
ink:'291b31',dark:'191424',white:'fff8df',spark:'ffffff',lid:'813633',freckle:'9c4130',nostril:'632330',eye:'265450',eyeLight:'77bca0',mouth:'702330',lip:'c04b47',pink:'ef8269',cheek:'ed865c',
skin:'97413c c35b42 e48555 f7a96d ffca89',ear:'7a3138 a74439 ca5d45 df7853',nose:'ac4438 cd5942 ea8051 f69a61 ffc07d',
hair:'19152b 25192e 392038 50283f 6a3545',curl:'21172e 331e37 4b263e 683548 874651',
coat:'9d4025 d05a20 ef8420 ffaf2c ffd46a',cream:'bb7856 e4af7d ffe0a0 fff1c8',shirt:'946255 d29778 f0c99e fff2d7',
teal:'103343 10545e 077679 219692 54c7ac',mint:'3ea998 7be2be b0ffe6',gold:'9d4925 d88226 ffc650 fff3a2',pants:'191a30 252740 343953 474e6b 5d6980',pocket:'282a43 353954 474e6b 5b6683',boot:'2c1c2b 452637 6c3840 904a40 b16749',leather:'4c2433 793332 98432c be5c32 dc8145',trim:'542435 773839 a65c40 de9563'
}
let colors=['000000'],mats={},material=[0],shadeCount=[0]
for(const [name,p] of Object.entries(paint)){
 let cols=p.split(' '),idx=colors.length
 mats[name]=idx;shadeCount[idx]=cols.length
 colors.push(...cols);for(let c of cols)material.push(idx)
}
const rgb=colors.map(c=>parseInt(c,16))
function buildModel(){
 let meshes=[],bones=[],parent=-1
 function bone(name,p,callback){
  const a=parent;parent=bones.length
  bones.push({name,p,parent:a})
  callback();parent=a
 }
 function grid(m,rows,cols,get,closed=true){
  let points=[],tri=[],normals=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<cols;i++)points.push(get(j/rows,i/(closed?cols:cols-1),j,i))
  for(let j=0;j<=rows;j++)for(let i=0;i<cols;i++){
   let k=j*cols+i,n=i===cols-1?(closed?k-i:k):k+1,l=i?k-1:closed?k+cols-1:k
   let t=j?k-cols:k,b=j===rows?k:k+cols
   normals.push(unit(cross(sub(points[n],points[l]),sub(points[b],points[t]))))
   if(j<rows&&n!==k)tri.push(k,n,n+cols,k,n+cols,k+cols)
  }
  meshes.push({parent,m:mats[m],points,tri,normals})
 }
 function ball(m,[x,y,z],rx,ry=rx,rz=rx,n=16){
  grid(m,Math.max(6,n>>1),n,(v,u)=>{let a=u*TAU,b=(v-.5)*3.1415;return[x+rx*cos(b)*sin(a),y+ry*sin(b),z+rz*cos(b)*cos(a)]})
 }
 function loft(m,rings,n=32){
  grid(m,rings.length-1,n,(v,u,j)=>{let [y,w,d,x=0,z=0]=rings[j];return [x+w*sin(u*TAU),y,z+d*cos(u*TAU)]})
 }
 function pipe(m,ps,rr,n=10){
  let axes=[],q
  for(let j=0;j<ps.length;j++){
   let d=unit(sub(ps[min(ps.length-1,j+1)],ps[max(0,j-1)]))
   if(!q)q=abs(d[2])<.9?[0,0,1]:[1,0,0]
   let a=unit(cross(q,d));q=unit(cross(d,a));axes.push([a,q])
  }
  grid(m,ps.length-1,n,(v,u,j)=>{let r=Array.isArray(rr)?rr[j]:rr
   return plus(ps[j],plus(mul(axes[j][0],r*cos(u*TAU)),mul(axes[j][1],r*sin(u*TAU))))})
 }
 function curve(m,pts,r,n=12){
  const sample=(list,t)=>{let a=list.slice();while(a.length>1)a=a.slice(1).map((b,i)=>mix(a[i],b,t));return a[0]}
  let arr=Array.from({length:n+1},(_,i)=>sample(pts,i/n))
  pipe(m,arr,typeof r==='function'?arr.map((_,i)=>r(i/n)):r,8)
 }
 function patch(m,pts){
  let center=mul(pts.reduce(plus),1/pts.length)
  grid(m,1,pts.length,(v,u,j,i)=>j?pts[i]:center)
 }
 const skull=[[46,1,1,0,-6],[51,34,37,0,-6],[67,60,61,0,-6],[90,74,76,0,-6],[116,79,81,0,-6],[136,78,80,0,-5],[147,77,78,0,-4],[162,76,80,0,-2],[175,73,79,0,0],[192,66,74,0,4],[207,57,64,0,12],[221,43,50,0,23],[234,28,32,0,36],[240,17,20,0,43],[242,1,1,0,48]]
 function surface(x,y,o=0){
  let j=1;while(skull[j][0]<y&&j<skull.length-1)j++
  let [y0,w,d,,z]=skull[j-1],s=skull[j],t=(y-y0)/(s[0]-y0)
  w+=(s[1]-w)*t;d+=(s[2]-d)*t;z+=(s[4]-z)*t
  return [x,y,z+d*sqrt(max(0,1-(x/w)**2))+o]
 }
 function face(){
  loft('skin',skull,64)
  for(let k of [-1,1]){
   ball('skin',[k*75,166,0],14,23,12)
   ball('ear',[k*79,165,7],9,16,7)
   curve('skin',[[k*79,172,13],[k*71,151,14],[k*87,152,12],[k*85,167,12]],2)
   ball('gold',[k*80,183,10],4)
   let hoop=Array.from({length:37},(_,j)=>[k*(81+12*sin(j*TAU/36)),201-17*cos(j*TAU/36),9+6*sin(j*TAU/36)])
   pipe('gold',hoop,2.35)
   for(let [x,y,s] of [[26,163,1.2],[33,168,1.4],[42,164,1.2],[48,170,1.6],[53,165,1.1],[21,169,.9],[39,174,.85]])ball('freckle',surface(k*x,y+(k<0?1:0),1),s,s,s,8)
   bone('brow'+k,surface(k*35,122,0),()=>{
    let ps=[],rr=[]
    for(let j=0;j<=18;j++){let t=j/18;ps.push(surface(k*(14+43*t),125-8*sin(t*PI*.9)+t*2,3));rr.push(1+3.4*sin((.23+.77*t)*PI))}
    pipe('dark',ps,rr)
   })
   bone('lash'+k,surface(k*34,145,0),()=>{
    let arc=[]
    for(let j=0;j<=20;j++){
     let u=j/20;arc.push(surface(k*(13+42*u),145-4*u+4.2*sin(u*PI),8))
    }
    pipe('ink',arc,1.7)
   })
   bone('eye'+k,surface(k*34,145,0),()=>{
    function disc(m,cx,cy,rx,ry,o){
     grid(m,5,28,(v,u)=>surface(k*(cx+rx*v*cos(u*TAU)),cy+ry*v*sin(u*TAU),o-.7*v*v))
    }
    grid('white',6,25,(v,u)=>surface(k*(13+42*u),146-4*u+(v-.53)*18*sin(PI*u)**.77,2.4))
    disc('ink',33,144,9.2,9.4,3.9);disc('eye',33,144,8.1,8.2,4.8)
    disc('eyeLight',33,148,6.1,3.7,5.5);disc('dark',33,143,5.7,6.3,6.4)
    disc('spark',33-3.5*k,140.8,2.35,2.35,7.6);disc('spark',33+4*k,148,.95,.95,7.5)
    for(let side of [-1,1]){
     let arr=[],rs=[]
     for(let i=0;i<=24;i++){
      let t=i/24
      arr.push(surface(k*(13+42*t),146-4*t+side*9.1*sin(PI*t)**.77,4))
      rs.push(side===1?.4+.52*sin(PI*t):.75+1.75*sin(PI*t*.72))
     }
     pipe(side===1?'lid':'ink',arr,rs)
    }
    curve('ink',[surface(k*46,136,4),surface(k*55,140,6),surface(k*62,134,4)],t=>2.3*(1-t)+.1)
    curve('lid',[surface(k*18,132,2),surface(k*34,119,10),surface(k*52,130,2)],.72)
   })
  }
  loft('nose',[[132,2,3,0,72],[146,5,6,0,75],[160,7,10,0,79],[169,10,12,0,82],[174,11,9,0,82],[179,6,6,0,76],[180,1,1,0,74]],24)
  for(let k of [-1,1]){
   ball('nose',[k*9,174,78],6,4.7,6)
   ball('nostril',[k*8.7,176,83.2],3.3,1.5,1.6)
  }
  ball('cream',[0,167,93],3,1.6,1)
  bone('smile',[0,196,77],()=>{
   function lips(m,y1,y2,d){
    grid(m,6,40,(v,u)=>{let t=u*2-1;return surface(t*25,y1(t)*(1-v)+y2(t)*v,d+2*sin(v*PI)*(1-t*t))})
   }
   const upper=t=>193+1.5*cos(3*t*PI)-4*t*t,line=t=>196-6*t*t,lower=t=>204-14*t*t
   ball('lip',[0,197,75.7],19,8,4.8,24)
   lips('lip',upper,line,3.2);lips('mouth',line,lower,4.4)
   lips('white',t=>line(t)+.8*(1-t*t),t=>200-10*t*t,4.6)
   lips('pink',lower,t=>209-19*t*t,3.1)
   curve('lip',[surface(-8,213,1),surface(0,215,3),surface(8,213,1)],.85)
  })
  // Sculpted hair cap cut higher at the forehead.
  grid('hair',18,48,(v,u)=>{
   let a=u*TAU;let b=.01+v*(1.91-.54*cos(a)-.32*max(0,cos(a)))
   return [86*sin(b)*sin(a),143-108*cos(b),-6+94*sin(b)*cos(a)]
  })
  for(let k of [-1,1]){
   for(let i=0;i<5;i++){
    let a=k*(.73+i*.5)
    ball(i%2?'hair':'curl',[66*sin(a),85+12*i,-7+70*cos(a)],26,33,26)
   }
   curve('hair',[[k*56,88,50],[k*84,120,40],[k*57,137,50],[k*69,164,48]],t=>12*(1-t)+.7)
  }
  ball('teal',[-18,70,-80],56,49,50)
  ball('hair',[-28,94,-137],77,74,67,28)
  for(let j=0;j<13;j++){
   let a=TAU*j/13
   ball(j%3?'hair':'curl',[-28+56*cos(a),93+51*sin(a),-140+13*cos(3*a)],32,32,34)
   ball('hair',[-28+39*cos(a),93+37*sin(a),-178],27)
  }
  ball('curl',[-28,85,-196],30)
  for(let [x,y,z,w] of [[-44,78,55,31],[-20,68,58,32],[16,69,53,36],[43,76,46,27],[0,49,6,33],[-37,57,12,28],[40,54,15,27]])ball('curl',[x,y,z],w,w*.86,w)
  curve('hair',[[-56,110,59],[-32,64,105],[14,111,101],[34,84,72]],t=>5+12*sin(t*PI))
  curve('curl',[[4,64,79],[57,78,103],[9,128,94],[-15,95,95],[9,87,99]],t=>1.7+8*(1-t),24)
  curve('hair',[[-56,99,59],[-79,126,55],[-52,148,71],[-65,166,59]],t=>5.3*(1-t)+.6)
 }
 function arm(k){
  bone('shoulder'+k,[k*99,312,0],()=>{
   loft('coat',[[274,1,1,k*96],[281,27,31,k*99],[300,40,45,k*103],[325,41,44,k*106],[368,33,37,k*116],[394,37,42,k*123],[403,31,36,k*123],[423,31,33,k*125],[450,26,29,k*126],[458,5,6,k*126]])
   ball('teal',[k*143,347,7],7,24,20)
   ball('gold',[k*149,347,7],4,14,11)
   bone('elbow'+k,[k*126,438,0],()=>{
    loft('coat',[[408,5,6,k*125],[419,28,29,k*126],[441,33,34,k*127],[457,31,33,k*128],[487,34,32,k*128],[515,28,29,k*129],[524,31,32,k*129],[541,24,26,k*129],[547,2,3,k*129]])
    for(let [y,w,h,m] of [[550,24,15,'boot'],[550,25,3,'gold']])loft(m,[[y-h,w,w,k*129],[y+h,w,w,k*129]],20)
    bone('wrist'+k,[k*129,561,0],()=>{
     ball('skin',[k*129,581,0],16,32,21)
     for(let j=0;j<4;j++){
      let z=15-j*10,y=595+abs(j-1)*1.5,X=129*k,len=[31,35,32,26][j]
      bone('finger'+k+'_'+j,[X,y,z],()=>{
       pipe('skin',[[X,y-9,z],[X,y,z],[X-k*2,y+len*.5,z*1.1],[X-k*6,y+len,z*1.18]],[5.8,5.5,5,4.3])
       ball('skin',[X-k*6,y+len,z*1.18],4.4)
       bone('tip'+k+'_'+j,[X-k*6,y+len,z*1.18],()=>{})
      })
     }
     bone('thumb'+k,[k*125,573,14],()=>{
      pipe('skin',[[k*125,572,12],[k*119,581,22],[k*114,594,27],[k*111,607,26]],[8,8,6.8,5.6])
      ball('skin',[k*111,607,26],5.7)
     bone('tipThumb'+k,[k*111,607,26],()=>{})
     })
    })
   })
  })
 }
 function leg(k){
  bone('hip'+k,[k*49,547,0],()=>{
   loft('pants',[[484,32,48,k*46],[531,53,76,k*49],[564,54,74,k*51],[612,50,64,k*53],[695,39,46,k*59],[740,40,43,k*60],[763,27,36,k*60],[772,1,1,k*60]])
   ball('pocket',[k*98,637,3],14,48,40)
   ball('pants',[k*103,616,5],14,22,42)
   ball('gold',[k*116,623,7],4)
   bone('knee'+k,[k*60,741,0],()=>{
    loft('pants',[[704,2,2,k*60],[723,34,40,k*60],[746,39,43,k*60],[762,36,41,k*61],[796,43,48,k*63,-6],[854,39,42,k*66,-3],[880,36,40,k*68],[901,40,42,k*68],[917,32,36,k*68]])
    loft('pocket',[[884,41,44,k*68],[911,41,44,k*68],[917,34,36,k*68]])
    loft('boot',[[902,36,36,k*68],[926,39,42,k*68],[964,34,38,k*69],[996,37,40,k*70]])
    for(let y=928;y<969;y+=13)curve('gold',[[k*69-22,y,32],[k*69,y+5,52],[k*69+22,y,32]],2.3)
    bone('ankle'+k,[k*70,981,0],()=>{
     ball('boot',[k*70,994,9],39,34,51)
     ball('boot',[k*70,1003,45],42,26,66)
     loft('dark',[[1011,41,75,k*70,33],[1017,44,79,k*70,33],[1033,44,79,k*70,33],[1034,1,1,k*70,33]])
     curve('trim',[[k*70-33,996,73],[k*70,967,60],[k*70+33,996,73]],2.6)
    })
   })
  })
 }
 bone('root',[0,516,0],()=>{
  loft('pants',[[452,70,53],[481,83,61],[532,102,76],[566,94,70],[587,70,51],[601,10,12]])
  loft('boot',[[468,85,65],[501,94,71]])
  loft('gold',[[479,90,68],[487,92,70]])
  ball('gold',[0,484,68],28,18,6)
  ball('boot',[0,484,73],18,10,4)
  for(let k of [-1,1])leg(k)
  bone('spine',[0,480,0],()=>{
   loft('coat',[[262,39,38],[274,83,53],[291,110,61],[326,107,72,0,6],[361,100,80,0,8],[387,96,73,0,6],[435,81,59],[456,92,66],[478,88,64],[480,1,1]])
   loft('boot',[[457,93,67],[477,89,66]])
   loft('gold',[[462,93,68],[467,92,68]])
   // Front panel follows the curvature of the jacket.
   const rings=[[274,54,37],[291,63,40],[326,80,37],[361,90,28],[387,81,23],[435,61,20],[457,68,17]]
   grid('shirt',rings.length-1,15,(v,u,j)=>{let [y,z,w]=rings[j],x=(2*u-1)*w;return [x,y,z-.002*x*x]},false)
   for(let k of [-1,1]){
    pipe('boot',rings.map(([y,z,w])=>[k*w,y,z-.002*w*w]),2)
    patch('cream',[[k*36,280,49],[k*83,293,46],[k*67,311,55],[k*77,323,57],[k*30,367,87],[k*36,314,73]])
    pipe('trim',[[k*83,293,46],[k*67,311,55],[k*77,323,57],[k*30,367,87]],2)
    curve('trim',[[k*42,440,55],[k*61,413,52],[k*75,408,48]],4)
    arm(k)
   }
   // Leather harness and brass slide
   for(let k of [1,-1]){
    const ps=[[-68,275,2],[-67,281,54],[-53,302,72],[-43,322,82],[-19,359,95],[12,399,81],[50,444,58],[82,484,43],[101,516,30]].map(([x,y,z],j)=>[x,y,k===1?z:-z*(j===2?.67:j===3?.704:.816)])
    grid('boot',ps.length-1,5,(v,u,j)=>plus(ps[j],[(u-.5)*24,(.5-u)*18,0]),false)
    for(let t of [-1,1])pipe('trim',ps.map(p=>plus(p,[t*10,-t*7,0])),1.7)
   }
   pipe('gold',[[-8,388,89],[5,406,85],[29,388,89],[15,370,95],[-8,388,89]],4)
   ball('skin',[0,249,0],34,62,34)
   loft('teal',[[244,44,42],[250,66,54],[263,72,64],[277,70,62],[292,56,61],[301,38,53]])
   patch('teal',[[-62,266,52],[-19,259,74],[61,271,52],[46,296,81],[12,331,94],[-57,296,76]])
   curve('mint',[[-63,269,46],[-8,306,101],[46,283,70]],2.8)
   ball('teal',[-57,278,42],23,23,24)
   bone('silk',[-57,278,42],()=>{
    for(let h of [0,1])grid('teal',15,5,(v,u)=>[-57-151*v-9*u,266+v*(57+h*72)+27*u+19*sin(v*5),42-117*v+17*sin(8*v+u+h)],false)
   })
   bone('head',[0,224,0],face)
  })
  function bag(m,x,y,z,w,h,d){
   let profile=[[-1,.87],[-.93,.99],[-.83,1],[.83,1],[.93,.99],[1,.87],[1,0]]
   grid(m,profile.length-1,32,(v,u,j)=>{
    let [t,r]=profile[j],sq=c=>Math.sign(c)*Math.pow(abs(c),.38)
    return [x+w*r*sq(sin(u*TAU)),y+h*t,z+d*r*sq(cos(u*TAU))]
   })
  }
  bag('boot',102,553,-17,38,61,55)
  bag('leather',121,551,-17,22,55,52)
  bag('trim',137,522,-17,11,27,53)
  bag('gold',149,546,-17,4,10,12)
 })
 return {meshes,bones}
}
const model=buildModel()
const eyePos=[0,0,0]
function transform(scene){
 const {mode=0,phase=0,look=0,raise=0,expression=0}=scene
 const t=TAU*phase,step=sin(t),walk=mode===1?1:0,hi=mode===2?1:0,pose=mode===3?1:0
 let tr=[]
 for(let [i,{name,p,parent}] of model.bones.entries()){
  const k=name.endsWith('-1')?-1:1
  let A=0,B=0,C=0,scale=[1,1,1],motion=[0,0,0]
  if(name==='root'){motion=[0,walk*21*(1-cos(2*t))+2*sin(t),0];A=walk*5*step}
  if(name==='spine'){A=-walk*10*step+pose*10;C=2*step-3*pose;B=-3*walk}
  if(name==='head'){A=look+4*step-pose*8;B=2*cos(t)-1;C=-4*hi+step}
  if(name==='silk'){B=-7*sin(t);C=8*cos(t)+20*walk}

  if(name.startsWith('eye')){
   scale[1]=max(.08,1-1.06*Math.exp(-(((phase-.82)/.022)**2)))

  }

  if(name.startsWith('brow')){C=k*(expression===2?-14:expression===1?8:0);motion[1]=expression===2?3:0}
  if(name==='smile'&&expression===2)scale[1]=.35
  if(name.startsWith('shoulder')){
   C=-k*(11+3*sin(t+k)+5*pose);B=3-k*walk*29*step
   if(k===-1){C+=hi*62+raise*.6;B+=hi*12}
   if(pose){C=-k*39;B=6}
  }
  if(name.startsWith('elbow')){
   B=14+walk*14+6*cos(t+k);C=k*5
   if(k===-1){C+=hi*(83+10*step)+raise*.88;B-=hi*13}
   if(pose){C=k*65;B=29}
  }
  if(name.startsWith('wrist')){A=-k*39;C=-k*4;if(k===-1){A+=hi*62+raise;C+=hi*18*cos(t*2)}}
  if(name.startsWith('finger')){let side=name.includes('-1_')?-1:1;C=side*(13+walk*28-hi*10+pose*23)}
  if(name.startsWith('hip')){B=walk*(k*25*step+18*max(0,k*cos(t)));C=-k*(5+3*pose)}
  if(name.startsWith('knee'))B=-walk*(4+42*max(0,k*cos(t)))
  if(name.startsWith('ankle')){A=k*13;C=k*(5+3*pose);B=walk*(-k*25*step+26*max(0,k*cos(t)))}
  const parentT=tr[parent]
  const origin=parentT?parentT(p):plus(p,motion)
  const basis=[[scale[0],0,0],[0,scale[1],0],[0,0,scale[2]]].map(v=>{
   let w=rot(v,A*rad,B*rad,C*rad);return parentT?sub(parentT(plus(p,w)),origin):w
  })
  const o=plus(origin,parentT?motion:eyePos)
  tr.push(([x,y,z])=>{x-=p[0];y-=p[1];z-=p[2];let [a,b,c]=basis;return [o[0]+a[0]*x+b[0]*y+c[0]*z,o[1]+a[1]*x+b[1]*y+c[1]*z,o[2]+a[2]*x+b[2]*y+c[2]*z]})
 }
 // Ground the lowest sole for the current pose.
 let bottom=0
 model.bones.forEach(({name,p},i)=>{
  if(name.startsWith('ankle'))for(let j=0;j<32;j++){
   bottom=max(bottom,tr[i]([p[0]+44*sin(j*PI/16),1033,33+79*cos(j*PI/16)])[1])
  }
 })
 const correction=[0,1033-bottom,0]
 return tr.map(f=>v=>plus(f(v),correction))
}
function render(scene,W,H){
 const depth=new Float32Array(W*H).fill(-1e6),pixels=new Uint8Array(W*H)
 const tr=transform(scene),a=scene.angle*rad,b=scene.pitch*rad,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b)
 const close=scene.close,focus=close?tr[model.bones.findIndex(o=>o.name==='head')]([0,163,-21]):[0,529,0]
 const scale=close?min(W/465,H/390):min(W/735,H/1120)
 function project([x,y,z]){
  let u=x*ca+z*sa,w=z*ca-x*sa
  return [u,y*cb+w*sb,w*cb-y*sb]
 }
 function screen(p){let v=project(sub(p,focus));return [W/2+scale*v[0],H/2+scale*v[1],v[2]*scale]}
 function tri(p,q,r,m){
  let ax=p[0],ay=p[1],bx=q[0]-ax,by=q[1]-ay,cx=r[0]-ax,cy=r[1]-ay,d=bx*cy-cx*by
  if(abs(d)<.0001)return
  let minX=max(1,Math.ceil(min(ax,q[0],r[0]))),maxX=min(W-2,Math.floor(max(ax,q[0],r[0])))
  let minY=max(1,Math.ceil(min(ay,q[1],r[1]))),maxY=min(H-2,Math.floor(max(ay,q[1],r[1])))
  if(minY>maxY||minX>maxX)return;let n=shadeCount[m],inv=1/d
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   let u=((x-ax)*cy-(y-ay)*cx)*inv,v=(bx*(y-ay)-by*(x-ax))*inv
   if(u<-.00001||v<-.00001||u+v>1.00001)continue
   let j=y*W+x,z=(1-u-v)*p[2]+u*q[2]+v*r[2]
   if(z<=depth[j])continue
   depth[j]=z
   let light=(1-u-v)*p[3]+u*q[3]+v*r[3]
   pixels[j]=m+min(n-1,max(0,Math.floor(n*(.46+.57*light))))
  }
 }
 const matrices=tr.map(f=>{
  let o=f(eyePos)
  return [screen(o),...[[1,0,0],[0,1,0],[0,0,1]].map(v=>project(sub(f(v),o)))]
 })
 for(let mesh of model.meshes){
  let {points,tri:idx,normals,parent,m}=mesh
  let joint=model.bones[parent].name
  if(joint.startsWith('lash')||joint.startsWith('eye')){
   let shut=scene.expression===1&&joint.endsWith('-1')||abs(scene.phase-.82)<.011
   if(shut!==joint.startsWith('lash'))continue
  }
  let [o,X,Y,Z]=matrices[parent]
  let vs=mesh.vs??=points.map(()=>[0,0,0,0])
  let lx=.55*X[0]-.67*X[1]+.49*X[2],ly=.55*Y[0]-.67*Y[1]+.49*Y[2],lz=.55*Z[0]-.67*Z[1]+.49*Z[2]
  for(let j=0;j<vs.length;j++){
   let p=points[j],n=normals[j],out=vs[j]
   out[0]=o[0]+scale*(X[0]*p[0]+Y[0]*p[1]+Z[0]*p[2])
   out[1]=o[1]+scale*(X[1]*p[0]+Y[1]*p[1]+Z[1]*p[2])
   out[2]=o[2]+scale*(X[2]*p[0]+Y[2]*p[1]+Z[2]*p[2])
   out[3]=(n[0]*lx+n[1]*ly+n[2]*lz)*((n[0]*X[2]+n[1]*Y[2]+n[2]*Z[2])<0?-1:1)
  }
  for(let j=0;j<idx.length;j+=3)tri(vs[idx[j]],vs[idx[j+1]],vs[idx[j+2]],m)
 }
 let bones=model.bones.map(({p,parent},i)=>{
  let pt=screen(tr[i](p));return [parent,...pt]
 })
 return {pixels,depth,W,H,bones,scale}
}
function outlines({pixels,depth,W,H,scale}){
 let ink=new Uint8Array(pixels.length)
 const width=max(1,Math.round(scale*1.6)),n=W*H
 for(let j=0;j<n;j++){
  if(!pixels[j])continue
  for(let k=1;k<=W;k*=W){
   let delta=abs(depth[j]-depth[j+k])
   if(delta>scale*30||!pixels[j+k])ink[j]=1
   if(!pixels[j-k])ink[j]=1
  }
 }
 for(let j=0;j<n;j++)if(ink[j]){
  for(let r=0;r<width;r++)for(let c=0;c<width;c++){
   let k=j+(r-(width>>1))*W+c-(width>>1);if(pixels[k])pixels[k]=mats.ink
  }
 }
}
