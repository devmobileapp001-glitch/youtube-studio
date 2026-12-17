// Vân Đài • 2026-12-14 • If Kungfu
function build(T,config){
const {sin,cos,PI,abs}=Math,tau=2*PI,V=(...p)=>new T.Vector3(...p)
const world=new T.Group()
let seed=config.seed,r=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(r()*a.length)]
let g=new T.Group(),root=g
const ink=0x301e39,red=parseInt(config.wood,16),wine=0x712139,gold=0xfbad42,light=0xffde85,teal=parseInt(config.roof,16),jade=0x418589,plum=0x46283b,plaster=0xffdf9d
const cube=new T.BoxGeometry(),orb=new T.DodecahedronGeometry(1),ball=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,12)
function obj(geo,c,x,y,z,w,h,d,edge=false){
 let a=new T.Mesh(geo,null);a.position.set(x,y,z);a.scale.set(w,h,d);a.userData={c,edge};g.add(a);return a
}
const box=(x,y,z,w,h,d,c,e=false)=>obj(cube,c,x,y,z,w,h,d,e)
const post=(x,y,z,w,h,c,e=false)=>obj(cyl,c,x,y,z,w,h,w,e)
const lump=(x,y,z,w,h,d,c,s=orb)=>obj(s,c,x,y,z,w,h,d)
function rod(a,b,w,c){
 let p=V(...a),q=V(...b),mid=p.clone().lerp(q,.5)
 let o=post(...mid,w,p.distanceTo(q),c)
 o.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize());return o
}
function local(x,y,z,angle,fn,sz=1){
 let old=g;g=new T.Group();old.add(g);g.position.set(x,y,z);g.rotation.y=angle;g.scale.setScalar(sz);fn();g=old
}
// Batch immutable geometry by architectural element, preserving flat face normals.
let cache=new Map()
function flush(name,shade=true){
 let xyz=[],colors=[],edges=[]
 root.updateMatrixWorld()
 root.traverse(m=>{
 if(!m.isMesh)return
 let geom=m.geometry
 if(!cache.has(geom))cache.set(geom,geom.index?geom.toNonIndexed():geom)
 let a=cache.get(geom).attributes.position,p=V(),c=new T.Color(m.userData.c)
 for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);xyz.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b)}
 if(m.userData.edge){
 if(!cache.has(geom.uuid))cache.set(geom.uuid,new T.EdgesGeometry(geom,35).attributes.position)
 let e=cache.get(geom.uuid)
 for(let i=0;i<e.count;i++){p.fromBufferAttribute(e,i).applyMatrix4(m.matrixWorld);edges.push(p.x,p.y,p.z)}
 }
 })
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 let m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.name=name;m.castShadow=shade;m.receiveShadow=shade;world.add(m)
 if(edges.length){let e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(edges,3));let l=new T.LineSegments(e,new T.LineBasicMaterial({color:ink}));l.name=name+' • Ink';world.add(l)}
 g=root=new T.Group()
}
function sheet(pts,c){
 let a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));obj(a,c,0,0,0,1,1,1)
}
function roof(w,d,h,rise){
 // Four swept hip surfaces from ridge to eave
 const ridge=w-d
 for(let k=0;k<4;k++)local(0,h,0,k*PI/2,()=>{
 let end=k%2===1,b=end?d:w,depth=end?w:d,n=Math.round(b*6)
 let at=(a,v)=>[a*((end?0:ridge)*(1-v)+b*v),rise*((1-v)**2*.59+.41*(1-v))+(.13+.58*v)*abs(a)**5,(end?ridge:0)*(1-v)+depth*v]
 for(let i=0;i<=n;i++){
 let a=2*i/n-1,l=at(a,0)
 for(let j=1;j<=7;j++){
 let q=at(a,j/7)
 if(i<n){
 let b=2*(i+1)/n-1,B=at(b,j/7),A=at(b,(j-1)/7)
 sheet([l,q,B,l,B,A],j%2?teal:0x26475e)
 if(j===7){
 let under=([x,y,z])=>[x,y-.24,z]
 sheet([q,B,under(B),q,under(B),under(q)],wine)
 rod(under(q),under(B),.044,gold)
 }
 }
 if(!i||i===n||j>1||!end)rod(l,q,i===0||i===n?.091:.046,i===0||i===n?gold:jade)
 l=q
 }
 let [x,y,z]=l
 lump(x,y,z,.085,.085,.087,ink);lump(x,y,z+.052,.056,.056,.054,gold)
 }
 })
 rod([-ridge-.14,h+rise+.1,0],[ridge+.14,h+rise+.1,0],.13,teal)
 for(let s of [-1,1]){
 let x=s*ridge
 rod([x,h+rise+.1,0],[x+.4*s,h+rise+.37,0],.096,gold)
 for(let k of [-1,1]){let a=[s*w,h+.68,k*d],b=[s*(w+.22),h+.9,k*(d+.18)]
 rod(a,b,.095,teal);rod(b,[b[0],h+1.21,b[2]],.052,gold);lump(...b,.095,.105,.095,gold)}
 }
}
function lamp(x,y,z){
 post(x,y-.21,z,.019,.42,ink)
 lump(x,y-.67,z,.302,.389,.302,0xf43a2b,new T.SphereGeometry(1,16,12))
 for(let a=0;a<8;a++){
 let pt=v=>[x+.307*cos(v)*sin(a*PI/4),y-.67+.396*sin(v),z+.307*cos(v)*cos(a*PI/4)]
 for(let j=-3;j<3;j++)rod(pt(j*.34),pt((j+1)*.34),.009,0x992443)
 }
 for(let k of [-1,1]){
 post(x,y-.67+.36*k,z,.167,.083,plum)
 post(x,y-.67+.335*k,z,.175,.032,gold)
 }
 post(x,y-1.19,z,.029,.28,red);lump(x,y-1.106,z,.064,.07,.064,gold)
}
function column(x,z,y,H){
 post(x,y+H/2,z,.149,H,red,true)
 post(x,y+.12,z,.264,.24,0x514358,true)
 for(let j of [.26,.35,H-.43,H-.28])post(x,y+j,z,.178,.062,gold,true)
 for(let j=0;j<3;j++)box(x,y+H-.22+j*.123,z,.5+j*.27,.126,.49+j*.19,[wine,jade,red][j],true)
}
function hall(){
 box(0,.25,0,8.8,.51,5.65,0x8b6971,true)
 box(0,.534,0,8.97,.1,5.8,0xffc88e,true)
 box(0,2.21,0,7.54,3.32,3.86,plaster,true)
 for(let j=0;j<4;j++){
 box(0,.073*(j+1),3.95-j*.304,4.3,.146*(j+1),.32,0xb89183,true)
 box(0,.146*(j+1),3.95-j*.304,4.36,.037,.35,0xf9c997,true)
 }
 for(let k=0;k<4;k++)local(0,0,0,k*PI/2,()=>{
 let side=k%2,z=side?3.79:1.94,count=side?3:6,w=side?4.99:8.51
 for(let i=0;i<count;i++){
 let x=(i-(count-1)/2)*1.207
 box(x,2.08,z,1.16,2.92,.11,wine,true)
 box(x,2.393,z+.074,.978,1.968,.064,0xffba64,true)
 box(x,1,z+.074,.95,.55,.08,0xac4233,true)
 for(let a=-2;a<=2;a++)box(x+a*.18,2.39,z+.124,.033,1.97,.034,plum)
 for(let a=-3;a<=3;a++)box(x,2.39+a*.286,z+.129,.98,.046,.04,plum)
 box(x,2.39,z+.16,.55,.55,.047,red,true).rotation.z=PI/4
 box(x,2.39,z+.205,.38,.38,.04,gold).rotation.z=PI/4
 }
 for(let i=0;i<(side?3:5);i++)column((i-(side?1:2))*(side?2.46:2.08),z+(side?.36:.56),.58,3.31)
 for(let i=0;i<4;i++)box(0,3.98+i*.097,z+(side?.36:.56),w,.104,.46,[red,gold,teal,wine][i],true)
 if(!side)for(let i of [-3,-1,1,3])lamp(i*1.048,4.09,2.93)
 })
 box(0,4.14,0,8.92,.14,5.44,plum)
 roof(5.14,3.39,4.18,1.69)
}
function pavilion(){
 box(0,.18,0,5.4,.36,4.45,0x745967,true)
 box(0,.39,0,5.55,.092,4.52,plaster,true)
 for(let sign of [-1,1]){
  for(let z of [-1.77,1.77])column(sign*2.2,z,.43,3.02)
  box(sign*2.2,3.54,0,.3,.31,4.2,red,true)
  box(0,3.54,sign*1.77,5.1,.31,.3,red,true)
  lamp(sign*1.64,3.49,2.07)
  box(sign*2.2,.96,0,.14,.13,3.48,wine,true)
  for(let j=-3;j<=3;j++)post(sign*2.2,.69,j*.45,.04,.55,red)
 }
 for(let j=0;j<3;j++)box(0,.069*(j+1),2.96-j*.30,2.42,.138*(j+1),.32,plaster,true)
 roof(3.24,2.7,3.58,1.44)
}
for(let [kind,list,fn] of [['Hall',config.halls,hall],['Pavilion',config.pavilions,pavilion]]){
 for(let [i,[x,z,a]] of list.entries()){local(x,0,z,a,fn);flush(kind+' '+(i+1))}
}
box(0,-.48,0,26,.84,24,0x795b69)
for(let i=-9;i<=9;i++)for(let j=-10;j<10;j++)box(i*1.36,-.055,j*1.19+.595,1.354,.11,1.184,pick([0xd8b39d,0xd9b3a1,0xe6c4a8,0xd9ad98,0xe1baa3]))
function circle(a,b,c,h=.01){obj(new T.RingGeometry(a,b,128),c,0,h,0,1,1,1).rotation.x=-PI/2}
if(config.lotus){
circle(3.21,3.49,wine);circle(3.24,3.28,gold,.016);circle(3.42,3.46,gold,.016)
circle(0,.65,teal);circle(.65,.74,gold);circle(3.05,3.09,plaster)
for(let i=0;i<24;i++)local(0,0,0,tau*i/24,()=>{
 box(0,.021,3.35,.142,.01,.142,gold).rotation.y=.785
 if(i%2===0){
 sheet([[0,.017,.77],[-.38,.017,1.67],[0,.017,2.72],[0,.017,.77],[0,.017,2.72],[.38,.017,1.67]],0xffdf9b)
 sheet([[0,.021,1.21],[-.145,.021,1.7],[0,.021,2.4],[0,.021,1.21],[0,.021,2.4],[.145,.021,1.7]],0xb76d53)
 }
})
}
for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>{
 for(let j=-8;j<=8;j++){
 let a=j*1.46
 lump(a,-8,11.32,2.16,7.71+r()*.22,1.02+r(),pick([0x46465a,0x555171,0x41384e]))
 }
})
for(let i=0;i<22;i++){
 let z=-12.42-i*.93,x=Math.max(0,i-5)*.36,y=i*.048
 if(i%5===0)for(let k of [-1,1]){post(x+1.57*k,y-10,z,.205,20,wine);post(x+1.57*k,y-.64,z,.31,.24,gold)}
 box(x,y-.19,z,4.5,.38,.98,0xb89486,true)
 for(let k of [-1,1]){
 post(x+k*2.08,y+.32,z,.069,.77,red)
 box(x+k*2.08,y+.62,z,.127,.12,1.15,wine).rotation.y=i>5?-.37:0
 }
}
flush('Lotus court')
for(let k=0;k<4;k++)local(0,0,0,k*PI/2,()=>{
 for(let i=-10;i<=10;i++){
 let x=i*1.17,z=11.57
 if(k===2&&abs(i)<3)continue
 post(x,.52,z,.089,1.05,wine)
 lump(x,1.09,z,.132,.167,.132,gold)
 if(i<10&&!(k===2&&i===-3))for(let y of [.28,.82])box(x+.585,y,z,1.17,.095,.103,red,true)
 }
})
local(0,0,-9.43,0,()=>{
 for(let k of [-1,1]){
 for(let z of [-1,1])column(k*2.75,z,0,3.95)
 lamp(k*2,3.86,1.2)
 }
 for(let j=0;j<4;j++)box(0,4+j*.119,0,6.57,.121,2.54,[wine,gold,red,teal][j],true)
 box(0,3.9,1.35,2.64,.79,.116,gold,true);box(0,3.9,1.43,2.52,.68,.06,teal)
 for(let i=-1;i<=1;i++)box(i*.56,3.9,1.49,.31,.31,.05,gold).rotation.z=PI/4
 roof(3.98,1.96,4.36,1.19)
})
flush('Pass gate')
// Hand-painted vertex gradients on folded leaves and bent grass blades.
function brush(name,shadow=true){
 const xyz=[],rgb=[],idx=[]
 function point(x,y,z,c){
  xyz.push(x,y,z);rgb.push(c.r,c.g,c.b);return xyz.length/3-1
 }
 function finish(){
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name=name;mesh.castShadow=shadow;world.add(mesh)
 }
 return {point,finish,tri:(...a)=>idx.push(...a)}
}
const color=c=>new T.Color(c),mix=(a,b,t)=>a.clone().lerp(b,Math.min(1,Math.max(0,t)))
const foliage=brush('Japanese maple leaves'),grass=brush('Meadow and wildflowers'),fallen=brush('Fallen maple leaves',false)
function leaf(batch,x,y,z,size,a,tilt,c,flat=false){
 let s=sin(a),q=cos(a),b=sin(tilt),d=cos(tilt)
 function vertex(u,v,h,lum){
  return batch.point(x+size*(u*q+v*d*s),y+size*(v*b+h),z+size*(v*d*q-u*s),c.clone().multiplyScalar(lum))
 }
 let mid=vertex(0,0,flat?.025:.14,.72),prev
 for(let i=0;i<=12;i++){
  let rad=[.47,.78,.49,.96,.57,1.14,.57,.96,.49,.78,.47,.34,.47][i],angle=(i-5)*Math.PI/6
  let j=vertex(rad*sin(angle),rad*cos(angle),flat?0:.08*sin(i*2),i%2?1.34:.89)
  if(i)batch.tri(mid,prev,j)
  prev=j
 }
}
function branch(a,b,base,tip){
 let p=V(...a),q=V(...b)
 const wood=obj(new T.CylinderGeometry(tip,base,p.distanceTo(q)*1.07,8),pick([0x512b36,0x552d31,0x603537]),...p.clone().lerp(q,.5),1,1,1)
 wood.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize())
}
function maple(X,Z,scale,dir){
 const at=(x,y,z)=>[X+x*scale,y*scale,Z+z*scale]
 let trunk=[[0,-.12,0,.41],[.26,.95,.04,.26],[.07,1.82,-.12,.222],[-.31,2.7,.08,.153],[-.22,3.58,.15,.1],[.2,4.52,-.14,.04]]
 let prev
 for(let [x,y,z,w] of trunk){
  let p=at(x*dir,y,z)
  if(prev)branch(prev.p,p,prev.w,w)
  prev={p,w}
 }
 for(let i=0;i<8;i++)branch(at(.08,.49,0),at(sin(i*2.4)*.92,.012,cos(i*2.4)*.85),.16,.044)
 for(let i=0;i<13;i++){
  let a=i*2.4+dir*.6,radius=2.21-i*.11+r()*.74,level=2.91+i*.203+r()*.45
  let [x,y,z,w]=trunk[2+Math.floor(i/5)]
  const start=at(x*dir,y,z),fork=at(sin(a)*radius*.6,level-.79,cos(a)*radius*.6)
  branch(start,fork,w*.69,.068)
  for(let j=-1;j<=1;j++){
   let ang=a+j*.365,dist=radius*(.81+r()*.3),height=level+r()*.5
   let end=at(sin(ang)*dist,height,cos(ang)*dist)
   let elbow=at(sin(ang)*dist*.85,height-.51,cos(ang)*dist*.85)
   branch(fork,elbow,.074,.045);branch(elbow,end,.047,.013)
   let [cx,cy,cz]=end,base=(height-2.9)/3.6+r()*.18
   let rad=.62+r()*.46
   for(let l=0;l<4;l++){
    let b=l*2.4,tx=cx+.45*sin(b),tz=cz+.45*cos(b)
    branch(elbow,[tx,cy-.06,tz],.026,.008)
    lump(tx,cy-.04,tz,rad*.6,.294,rad*.57,pick([0xb32527,0xbd3020,0xcd381c,0x932136]),ball)
   }
   for(let l=0;l<110;l++){
    let b=l*2.4,rr=Math.sqrt(r())*rad*1.12,dx=sin(b)*rr,dz=cos(b)*rr
    let dy=.38-.49*(rr/rad)**2+(r()-.48)*.44
    let warmth=base*.47+dy*.77-dx*.14+r()*.34
    let col=warmth<.58?mix(color(0x801531),color(0xff4615),warmth/.58):mix(color(0xff4615),color(0xffce48),(warmth-.58)*1.85)
    leaf(foliage,cx+dx,cy+dy,cz+dz,.115+r()*.136,b+r()*.7,-.28-r()*.94,col)
   }
  }
 }
}
function tuft(x,z,base,h){
 const tint=pick([0x93af42,0xacc341,0x6d993b,0xc5bb52,0x68944b])
 for(let j=0;j<10;j++){
  let a=j*2.4+r(),u=sin(a),v=cos(a),b=h*(.5+r()*.68),w=.011+b*.042
  let X=x+u*.054,Z=z+v*.054,lean=b*(.18+r()*.67)
  let p=(t,offset,c)=>grass.point(X+u*lean*t*t+offset*v+t*t*b*.17,base+b*t,Z+v*lean*t*t-offset*u,color(c))
  let l=p(0,-w,0x34482d),m=p(0,w,0x34482d),n=p(.58,-w*.6,tint),o=p(.58,w*.6,tint),tip=p(1,0,0xffdb77)
  grass.tri(l,m,n,n,m,o,n,o,tip)
 }
 if(r()<.14){
  const c=color(pick([0xfffaf0,0xffc02b,0xff8664])),y=base+h*1.16
  let mid=grass.point(x,y,z,color(0xfda11c))
  grass.tri(grass.point(x-.011,base,z,color(tint)),grass.point(x+.011,base,z,color(tint)),mid)
  for(let i=0;i<5;i++){
   let a=i*tau/5
   let p=b=>grass.point(x+.05*sin(b),y+.021,z+.05*cos(b),c)
   grass.tri(mid,p(a),p(a+.98))
  }
 }
}
for(let k of [-1,1]){
 maple(k*7.41,-9.53,k>0?1.09:.95,k)
 maple(k*9.33,5.99,k>0?.92:1.06,-k)
 for(let [cx,cz,w,d] of [[6.54,-9.5,3.47,1.77],[9.37,5.91,2.36,2.44],[5.09,4.64,1.34,.84],[4.89,-5.61,.92,1.27]]){
  let X=k*cx
  lump(X,.021,cz,w,.176,d,0x455c31,ball)
  for(let j=0;j<17;j++){
   let a=j*2.4,q=.35+r()*.59,sz=.14+r()*.42
   let x=X+sin(a)*w*q,z=cz+cos(a)*d*q
   lump(x,.125,z,sz,.17+sz*r(),sz*.76,pick([0x615960,0x6c7072,0x364955,0x3c6037,0x718439])).rotation.y=a
  }
  for(let j=0;j<w*d*85;j++){
   let a=j*2.4,q=Math.sqrt(r())*(.97+.046*sin(a*7))
   tuft(X+sin(a)*w*q,cz+cos(a)*d*q,.002+.14*Math.sqrt(Math.max(0,1-q*q)),.124+r()*.28)
  }
 }
 for(let j=0;j<265;j++){
  let z=r()*18-10,x=k*(3.42+r()**1.52*6.41)
  if(Math.hypot(x,z)>3.68)leaf(fallen,x,.027,z,.04+r()*.074,r()*tau,0,color(pick([0xda3021,0xee6527,gold,0xc13a24])),true)
 }
}
flush('Maple trunks and moss')
foliage.finish();grass.finish();fallen.finish()
seed=1355609555
const cliffs=[]
function peak(x,z,y,b){
 let c=pick([0x255380,0x396198,0x324777,0x356786])
 for(let i=0;i<5;i++){
 let h=y+22-i*1.36
 obj(new T.CylinderGeometry(b*(.19+r()*.29),b,h,7),c,x+i*b*.24,h/2-22,z+sin(i)*b*.53,1,1,1)
 for(let j=0;j<5;j++){
   let X=x+i*b*.24+r()*b*.56-b*.28,Z=z+sin(i)*b*.53+r()*b*.48-b*.24
   if(j===0&&i<3)cliffs.push([X,h-22,Z])
   lump(X,h-22,Z,b*.26,.58,b*.23,0x234b51)
  }
 }
}
for(let j=0;j<49;j++){
 let a=j*2.399,d=29+r()*46
 peak(sin(a)*d,cos(a)*d,-1+r()*d*.23,d*(.061+r()*.085))
}
peak(6,-32,1,5)
for(let j=0;j<5;j++)local(6,1+j*2.28,-32,.37,()=>{
 box(0,1,0,4,2.86,4,red)
 for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>{
 for(let j=-2;j<=2;j++)box(j*.75,1.17,2,.31,1.44,.1,light)
 })
 roof(3.3,3.3,2.21,1.38)
},1-j*.092)
post(6,14,-32,.119,3.8,gold)
for(let [x,y,z] of cliffs){
 if(Math.hypot(x-6,z+32)<6)continue
 let h=1.4+r()*2.5,s=r()-.5
 rod([x,y,z],[x+s,h+y,z],.086,0x303241)
 for(let k=0;k<6;k++){
  let a=k*2.4,dx=sin(a)*(1-k/6),dz=cos(a)*(1-k/6),Y=y+h*(.42+k*.119)
  rod([x+s*.5,Y-.38,z],[x+s+dx,Y,z+dz],.055,0x283342)
  for(let j=-1;j<=1;j++)lump(x+s+dx+j*.38,Y+.14*cos(j*3),z+dz+j*.14,.63,.27,.54,pick([0x1c4651,0x234f53,0x36706a]))
 }
}
flush('Misty peaks',false)
return world
}
