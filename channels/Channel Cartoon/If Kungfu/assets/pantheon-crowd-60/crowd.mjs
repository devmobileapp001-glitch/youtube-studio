// PantheonIF Crowd 60 — Standalone Three.js Toon Crowd Actors matching Bo & Cleo (tested with r170).
// Units: matches Bo/Cleo scale (base height ~2.76 at 170 cm), Y up, facing +X (walk direction +X).
export const roles=['Học sinh','Văn phòng','Thể thao','Gia đình','Phố xá','Chuyên môn']
export const builds=['Nhỏ nhắn','Mảnh','Cân đối','Vai rộng','Đậm']
export const cycles={idle:{stride:0,hz:.45,stance:1},walk:{stride:1.42,hz:.96,stance:.62},run:{stride:2.62,hz:1.42,stance:.34}}

const SKINS=[
 ['faf1ea','d8c1b0','ffffff'], // porcelain warm
 ['f6e2ce','d6b59f','fff5ea'], // peach (Bo tone)
 ['f8d9be','d1a686','ffeedd'], // light warm
 ['eac19a','bf8f68','fae0c2'], // golden tan
 ['d7a176','a8724b','eec098'], // olive caramel
 ['b87c54','885334','d69a72'], // warm brown
 ['8c563a','5e3420','ad7454'], // chestnut
 ['643b2a','3e2116','845440'], // deep espresso
]
const HAIR_COLS=[
 ['262230','15121c','443e54'], // jet ink-black
 ['3a2620','221410','5d4036'], // dark espresso
 ['5e3828','381e15','8a5842'], // chestnut brown
 ['8c5230','5c311a','b8784e'], // auburn copper
 ['c48e48','8e6128','e4b46e'], // honey blonde
 ['293f6b','172542','4a6ba3'], // midnight blue
 ['55364a','331e2c','7e5670'], // plum brown
 ['d8dce6','a5abc0','f5f7fc'], // silver white (seniors)
]
const TOP_PALETTE=[
 ['5fa35a','3e753c','86c780'], // sage green
 ['3b6598','254368','5e8cc4'], // cobalt blue
 ['d86452','a34032','f48b7a'], // coral red
 ['e2a648','ae7824','f8c872'], // mustard gold
 ['7a5ea2','503970','a284cc'], // lavender purple
 ['3c8c86','25605b','62b6b0'], // teal
 ['d986a4','a65a76','f6afc8'], // rose pink
 ['58647a','384152','7c8aa3'], // slate
 ['c95149','91302b','e87870'], // crimson
 ['48765c','2d4f3c','6ca082'], // forest
 ['b87a52','845132','d99e76'], // caramel
 ['e8decb','bfb29c','faf4e8'], // cream
]
const PANT_PALETTE=[
 ['2b2e40','1a1c2c','474b64'], // dark navy
 ['3c4e6e','26334a','5b7198'], // denim blue
 ['363946','22242e','55596c'], // charcoal
 ['6d5b4a','493c30','917c68'], // khaki brown
 ['283c4a','182630','425e72'], // petrol
 ['473642','2d2029','685261'], // plum slate
 ['8c7a66','625444','b09e88'], // beige chino
 ['222634','131620','3d4358'], // black-slate
]
const SHOE_PALETTE=[
 ['f3ecdf','c6bdb0','ffffff'], // cream sneaker
 ['2d3040','191b28','4a4f66'], // dark shoe
 ['8e2e3f','5c1926','ba4f62'], // burgundy
 ['4f392c','302119','735645'], // leather brown
 ['355b8a','203b5c','547fb3'], // blue sneaker
 ['c84b44','8e2c27','e5726b'], // red sneaker
]

// 60 curated PantheonIF character profiles (P001..P060), including 4 iconic supporting cast vibes at P001..P004
const SPECIALS={
 1:{label:'Max (Bạn thân)',r:0,f:false,b:2,cm:170,skin:5,hair:2,hairStyle:'afro',outfit:'hoodie',top:['5fa35a','3e753c','86c780'],pants:['3d4a6b','27314a','5c6d96'],shoe:0,acc:'none'},
 2:{label:'Tanner (Đối thủ)',r:0,f:false,b:3,cm:180,skin:2,hair:1,hairStyle:'cap',capCol:['d64040','9c2424','f26a6a'],outfit:'vest',top:['34495e','213142','526d88'],sleeve:['ece6da','c4bdb0','ffffff'],pants:['22303c','141d26','3c5062'],shoe:0,acc:'none'},
 3:{label:'Mẹ Bo (Gia đình)',r:3,f:true,b:2,cm:163,skin:1,hair:0,hairStyle:'bun',outfit:'apron',top:['6c3952','4a2437','945574'],accent:['ee7b68','bc5544','ff9e8e'],pants:['362d42','221c2b','544766'],shoe:2,shortSleeve:true,acc:'none'},
 4:{label:'Bé Học sinh',r:3,f:false,b:0,cm:128,skin:3,hair:1,hairStyle:'puffs',outfit:'puffer',top:['c9444c','922830','e86a72'],pants:['28334a','192030','455678'],shoe:0,acc:'headphones',kid:true},
}

const HAIR_M=['parted','fluffy','spiky','afro','short','cap']
const HAIR_F=['longWave','bob','ponytail','bun','puffs','beanie']

export function profile(id){
 const sp=SPECIALS[id]
 if(sp){
  return {
   id,code:'P'+String(id).padStart(3,'0'),r:sp.r,role:roles[sp.r],b:sp.b,build:builds[sp.b],
   cm:sp.cm,female:sp.f,kid:!!sp.kid,senior:false,label:sp.label,
   skin:SKINS[sp.skin],hair:HAIR_COLS[sp.hair],hairStyle:sp.hairStyle,
   capCol:sp.capCol||null,outfit:sp.outfit,top:sp.top,sleeve:sp.sleeve||sp.top,
   accent:sp.accent||['f3ecdf','c6bdb0','ffffff'],pants:sp.pants,shoe:SHOE_PALETTE[sp.shoe],
   shortSleeve:!!sp.shortSleeve,shorts:false,skirt:false,acc:sp.acc||'none',glasses:false,facial:null,
  }
 }
 const r=(id-1)%6
 const idx=Math.floor((id-1)/6) // 0..9 within each role
 const h=(id*37+r*19+idx*11)
 const female=(idx+r)%2===1
 const kid=(r===3&&(idx===3||idx===8))
 const senior=(r===3&&(idx===4||idx===9))||(r===1&&idx===9)
 const b=kid?0:(idx*3+r*2)%5
 const cm=kid?(124+(idx*7%14)):senior?(female?156:168)+(idx*3%8):(female?156:168)+((idx*11+r*5)%16)
 const skin=SKINS[(id*3+r*2)%SKINS.length]
 const hair=senior?HAIR_COLS[7]:HAIR_COLS[(id*5+idx)%7]
 let hairStyle=female?HAIR_F[(idx+r)%HAIR_F.length]:HAIR_M[(idx+r*2)%HAIR_M.length]
 if(senior&&female)hairStyle=idx%2?'bun':'bob'
 if(senior&&!female)hairStyle=idx%2?'short':'parted'

 let outfit='sweater',top=TOP_PALETTE[(id*5+r*3)%TOP_PALETTE.length],sleeve=top,accent=['f3ecdf','c6bdb0','ffffff']
 let pants=PANT_PALETTE[(id*3+r)%PANT_PALETTE.length],shoe=SHOE_PALETTE[(id+r)%SHOE_PALETTE.length]
 let shortSleeve=false,shorts=false,skirt=false,capCol=null,acc='none',glasses=false,facial=null

 if(r===0){ // Học sinh (High school peers matching Bo & Cleo)
  const kind=idx%5
  if(kind===0){outfit='hoodie';accent=['f3ecdf','c6bdb0','ffffff']}
  else if(kind===1){outfit='varsity';sleeve=['efe4cf','c6b8a2','fff9ee'];accent=['f08038','b85418','ffaa68']}
  else if(kind===2){outfit='cardigan';skirt=female;accent=['f8efe0','cfc2ae','ffffff'];if(female)pants=['f4eff4','cfc8d6','ffffff']}
  else if(kind===3){outfit='blazer';top=['2d3b59','1c263b','495d85'];sleeve=top;accent=['c9444c','922830','e86c74'];skirt=female}
  else {outfit='sweater';skirt=female&&idx>4;shortSleeve=!female&&idx%2===0}
  if(idx===5||idx===8)acc='headphones'
  if(idx===3||idx===7)glasses=true
  if(hairStyle==='cap')capCol=TOP_PALETTE[(id*2)%TOP_PALETTE.length]
 } else if(r===1){ // Giáo viên & Văn phòng
  const kind=idx%3
  if(kind===0){outfit='blazer';top=PANT_PALETTE[(idx+2)%4];sleeve=top;accent=['b83c48','82222c','df606c'];pants=top;shoe=SHOE_PALETTE[1]}
  else if(kind===1){outfit='cardigan';accent=['f6f1ea','cdc6bc','ffffff'];skirt=female;shoe=SHOE_PALETTE[female?2:3]}
  else {outfit='vest';sleeve=['f4f1ec','cdc8c0','ffffff'];accent=top;shoe=SHOE_PALETTE[1]}
  glasses=(idx%2===0)||senior
  if(!female&&idx%3===0)facial='mustache'
  if(hairStyle==='cap'||hairStyle==='beanie')hairStyle=female?'bun':'parted'
 } else if(r===2){ // Thể thao & Gym
  outfit='sport'
  shortSleeve=idx%3!==0
  shorts=idx%2===1
  accent=['f4f6fa','c6ccd8','ffffff']
  shoe=SHOE_PALETTE[idx%2===0?0:4]
  if(female&&hairStyle==='longWave')hairStyle='ponytail'
  if(hairStyle==='cap')capCol=top
 } else if(r===3){ // Gia đình & Hàng xóm
  if(kid){
   outfit=idx%2?'puffer':'hoodie'
   acc=idx%2?'headphones':'none'
   shoe=SHOE_PALETTE[0]
  } else if(senior){
   outfit='cardigan'
   glasses=true
   if(!female)facial='mustache'
   shoe=SHOE_PALETTE[3]
  } else {
   outfit=female?(idx%2?'apron':'cardigan'):(idx%2?'coat':'sweater')
   shortSleeve=outfit==='apron'
   skirt=female&&outfit==='cardigan'
   if(!female&&idx%2===0)facial='mustache'
  }
  if(hairStyle==='cap')hairStyle='short'
 } else if(r===4){ // Phố xá & Dịch vụ
  const kind=idx%4
  if(kind===0){outfit='apron';accent=['315c45','1e3c2c','4f8468'];if(!female){hairStyle='cap';capCol=['c9444c','922830','e86c74'];facial='beard'}}
  else if(kind===1){outfit='coat';accent=['d65446','9e3429','f27c70'];acc='scarf';if(female)hairStyle='beanie'}
  else if(kind===2){outfit='vest';sleeve=['d2e0ef','a6b6c8','f0f6fc'];pants=['8d755a','64513d','b39a7d']}
  else {outfit='tee';shortSleeve=true;skirt=female&&idx%2===1}
  if(idx===6)glasses=true
 } else { // Chuyên môn (An ninh, Cảnh sát, Y tế, Phi công, Công trường)
  const kind=idx%5
  if(kind===0){ // An ninh / Vệ sĩ (Mafia/Valcrest scenes!)
   outfit='agent';top=['232c44','141a2b','3b486b'];sleeve=top;pants=top;accent=['c9403e','8f2624','ea6664'];shoe=SHOE_PALETTE[1];acc='shades'
   if(hairStyle==='cap'||hairStyle==='puffs'||hairStyle==='beanie')hairStyle=female?'bob':'parted'
  } else if(kind===1){ // Cảnh sát
   outfit='police';top=['2e486e','1c2e4a','4c6d9c'];sleeve=top;pants=['1e2b42','111929','344769'];accent=['e6b84c','b08628','ffd878'];shoe=SHOE_PALETTE[1];hairStyle='policeCap';capCol=['1e2b42','111929','344769']
  } else if(kind===2){ // Y tế (Bác sĩ / Y tá)
   outfit='medic';top=idx>4?['f4f5f8','c8ccd6','ffffff']:['2e8f8c','1d615e','52bab6'];sleeve=top;pants=['2e8f8c','1d615e','52bab6'];accent=['4ca8d8','2d79a3','78ccf4'];shortSleeve=idx<=4;shoe=SHOE_PALETTE[0]
   if(hairStyle==='cap'||hairStyle==='beanie')hairStyle=female?'bun':'short'
  } else if(kind===3){ // Công trường / Kỹ thuật
   outfit='hivis';top=['e36c2a','ab4914','ff9454'];sleeve=top;pants=['2e3648','1c222e','4b5670'];accent=['eef2f7','c0c7d4','ffffff'];shoe=SHOE_PALETTE[3];hairStyle='hardHat';capCol=['f0be38','b88b1a','ffdc6e']
  } else { // Phi công / Tiếp viên
   outfit='pilot';top=['1f2940','121829','384666'];sleeve=top;pants=top;accent=['e8c058','b28d2e','ffe086'];shoe=SHOE_PALETTE[1]
   if(hairStyle==='cap'||hairStyle==='beanie')hairStyle=female?'bun':'parted'
  }
 }

 return {
  id,code:'P'+String(id).padStart(3,'0'),r,role:roles[r],b,build:builds[b],
  cm,female,kid,senior,label:`${roles[r]} #${idx+1}`,
  skin,hair,hairStyle,capCol,outfit,top,sleeve,accent,pants,shoe,
  shortSleeve,shorts,skirt,acc,glasses,facial
 }
}

// Shared toon shading & ink outline matching Bo & Cleo 100%
function makeToon(T,cache,c,s,h=c){
 return cache[c+s+h]??=new T.ShaderMaterial({
  uniforms:{base:{value:new T.Color('#'+c)},shade:{value:new T.Color('#'+s)},hi:{value:new T.Color('#'+h)}},
  vertexShader:`varying vec3 n;void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;uniform vec3 base,shade,hi;void main(){vec3 N=normalize(n);float d=dot(N,normalize(vec3(.42,.74,.52)));float w=max(.008,fwidth(d));vec3 c=mix(shade,base,smoothstep(.02-w,.02+w,d));c=mix(c,hi,smoothstep(.84-w,.84+w,d));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`
 })
}

function makeEdgeMat(T,edgeCache,w,ink='231e35'){
 return edgeCache[w+ink]??=new T.ShaderMaterial({
  side:T.BackSide,
  uniforms:{w:{value:w},col:{value:new T.Color('#'+ink)}},
  vertexShader:`uniform float w;void main(){vec4 q=modelViewMatrix*vec4(position,1.);q.xyz+=normalize(normalMatrix*normal)*w;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`
 })
}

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

export function createActor(T,id=1,options={}){
 const p=typeof id==='object'?id:profile(id)
 const inkOn=options.ink!==false
 const ink='231e35'
 const V=(...a)=>new T.Vector3(...a),C=h=>new T.Color('#'+h),pi=Math.PI
 const cache={},edgeCache={}
 const toon=(arr)=>makeToon(T,cache,arr[0],arr[1],arr[2]||arr[0])
 const basic=c=>cache['b_'+c]??=new T.MeshBasicMaterial({color:C(c)})

 const skinM=toon(p.skin),hairM=toon(p.hair),topM=toon(p.top),sleeveM=toon(p.sleeve)
 const accentM=toon(p.accent),pantsM=toon(p.pants),shoeM=toon(p.shoe)
 const soleM=toon(['282b3a','161824','454960']),black=basic(ink),whiteM=toon(['f8f6f2','d2cec8','ffffff'])
 const skinHandM=toon(p.skin)

 function put(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
 const group=(parent,...a)=>put(parent,new T.Group(),...a)
 function mesh(parent,geo,mat,w=.014){
  const m=put(parent,new T.Mesh(geo,mat))
  if(inkOn&&w>0){
   const e=put(m,new T.Mesh(geo,makeEdgeMat(T,edgeCache,w,ink)))
   e.userData.edge=true
  }
  return m
 }
 function ball(parent,x,y,z,a,b,d,mat,w=.013,seg=18){
  const m=mesh(parent,new T.SphereGeometry(1,seg,Math.max(10,seg*2/3|0)).scale(a,b,d),mat,w)
  m.position.set(x,y,z);return m
 }
 function cyl(parent,x,y,z,rt,rb,h,sx,sz,mat,w=.013,seg=20){
  const g=new T.CylinderGeometry(rt,rb,h,seg,1)
  if(sx!==1||sz!==1)g.scale(sx,1,sz)
  const m=mesh(parent,g,mat,w);m.position.set(x,y,z);return m
 }
 function tube(parent,pts,rad,mat=black,w=0){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(8,pts.length*4),rad,7)
  return mesh(parent,g,mat,w)
 }
 function loft(parent,rows,mat,w=.014,N=24){
  const g=new T.BufferGeometry(),v=[],ix=[]
  rows.forEach(([y,a,b=a,x=0,z=0],j)=>{
   for(let i=0;i<N;i++){
    const t=i*2*pi/N
    v.push(x+a*Math.cos(t),y,z+b*Math.sin(t))
    if(j){const k=(j-1)*N+i,l=(j-1)*N+(i+1)%N;ix.push(k,k+N,l,l,k+N,l+N)}
   }
  })
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals()
  return mesh(parent,g,mat,w)
 }
 function span(o,a,b){
  o.position.copy(a);const d=b.clone().sub(a),len=d.length()||.001
  o.scale.y=len;o.rotation.order='ZXY'
  o.rotation.set(Math.asin(Math.max(-1,Math.min(1,d.z/len))),0,Math.atan2(-d.x,d.y))
 }
 function limb(parent,a,b,mat,w=.012){
  return loft(parent,[[-.08,.001],[0,a],[.22,a*1.02],[.80,b*1.04],[1,b],[1.07,.001]],mat,w,16)
 }

 const root=new T.Group();root.name=p.code
 const rig=group(root);rig.name='Rig'
 const sc=p.cm/170
 rig.scale.setScalar(sc)

 // Build width multipliers (smooth toon silhouettes, never blocky)
 const wMul=[.88,.94,1.0,1.09,1.18][p.b]*(p.female?.92:1)
 const dMul=[.88,.94,1.0,1.06,1.20][p.b]*(p.female?.94:1)
 const headSc=(p.kid?1.12:p.female?.96:1.0)*(p.b===4?1.02:1)

 const body=group(rig);body.name='Body'
 const head=group(rig);head.name='Head'
 head.scale.setScalar(headSc)

 // ─── HEAD & FACE (Exact Bo & Cleo round toon head style) ───
 ball(head,0,0,0,.398,.398,.398,skinM,.020,26)
 for(const s of [-1,1]){
  const ear=ball(head,s*.390,-.045,-.01,.048,.062,.040,skinM,.010,12)
  ear.rotation.y=-s*.18
 }
 const face=group(head);face.name='Face'
 const eyes=[],brows=[]
 function mark(parent,x,y,rad,len,ang=0,curve=0){
  const o=group(parent,x,y,Math.sqrt(Math.max(.01,.399**2-x*x-y*y)))
  o.rotation.y=Math.asin(Math.max(-.99,Math.min(.99,x/.399)));o.rotation.z=ang
  const pts=curve?[-1,-.5,0,.5,1].map(u=>[u*len/2,curve*(u*u-.35),0]):[[-len/2,0,0],[len/2,0,0]]
  tube(o,pts,rad,black,0);return o
 }
 const whiteEye=basic('fffdfb'),blushCol=basic(p.female?'ff9eb8':'ee9ea4')
 const irisHex=p.hair[0]==='c48e48'?'3a6a9c':p.hair[0]==='293f6b'?'294378':'4a2c22'
 const irisM=basic(irisHex)
 for(const f of [-1,1]){
  const x=f*.130
  const e=group(face,x,-.042,.376);e.name=(f<0?'R':'L')+'_Eye';e.rotation.y=f*.34;eyes.push(e)
  ball(e,0,0,0,.047,.056,.013,black,0,12)
  ball(e,0,-.011,.006,.029,.033,.009,irisM,0,10)
  ball(e,0,.003,.009,.020,.024,.008,black,0,10)
  ball(e,.013,.019,.015,.012,.014,.004,whiteEye,0,8)
  if(p.female){
   tube(e,[[f*.032,.036,.005],[f*.058,.050,.003],[f*.076,.063,-.002]],.0075,black,0)
   tube(e,[[f*.042,.016,.004],[f*.066,.022,.002],[f*.080,.032,-.004]],.0065,black,0)
  }
  brows.push(mark(face,x,.086,p.female?.010:.013,p.female?.118:.128,f*(p.female?-.07:-.03),p.female?-.009:-.005))
  const bl=ball(face,f*.212,-.114,.326,p.female?.036:.026,p.female?.018:.012,.006,blushCol,0,10)
  bl.rotation.y=f*.56
 }
 const exprCurve=(p.id%4===0)?.008:(p.id%3===0)?.018:.024
 mark(face,0,-.166,.009,.094,0,exprCurve)

 // Facial hair (mustache / beard)
 if(p.facial==='mustache'||p.facial==='beard'){
  const fhM=p.senior?hairM:toon(['4a3226','2b1b14','6e4e3c'])
  for(const f of [-1,1])ball(face,f*.052,-.122,.366,.065,.022,.020,fhM,.005,10).rotation.z=-f*.18
  if(p.facial==='beard')ball(face,0,-.245,.295,.175,.115,.095,fhM,.008,14)
 }
 // Glasses or Shades
 if(p.glasses||p.acc==='shades'){
  const frameM=p.acc==='shades'?black:basic('2b2638')
  const lensM=p.acc==='shades'?basic('181926'):new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.22})
  for(const f of [-1,1]){
   const gx=f*.134,gy=-.040,gz=.396
   const rim=mesh(face,new T.TorusGeometry(.082,.011,8,20),frameM,0)
   rim.position.set(gx,gy,gz);rim.rotation.y=f*.26
   const lns=mesh(face,new T.CircleGeometry(.075,18),lensM,0)
   lns.position.set(gx,gy,gz+.002);lns.rotation.y=f*.26
  }
  tube(face,[[-.052,-.038,.402],[.052,-.038,.402]],.009,frameM,0)
 }

 // ─── SCULPTED TOON HAIR & HATS (12 distinct styles matching Bo & Cleo) ───
 const hair=group(head,0,0,0);hair.name='Hair'
 const capM=p.capCol?toon(p.capCol):accentM
 const hs=p.hairStyle

 // Base skull cap (for all hairstyles with hair)
 {
  const g=new T.BufferGeometry(),v=[],ix=[],N=32,M=12
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const a=i*2*pi/N,q=j/M,s=Math.sin(a),c=Math.cos(a)
   const edge=.24*Math.max(0,s)**.6-.24*Math.max(0,-s)**.75-.08*(1-Math.abs(s))
   const y=edge+(.432-edge)*q
   const rad=Math.sqrt(Math.max(.0004,.426**2-Math.min(.422,y)**2))
   const puff=1+.065*Math.sin(pi*q)
   v.push(c*rad*puff,y+.02*q,s*rad*puff)
   if(j*i){const k=j*(N+1)+i;ix.push(k-N-2,k-1,k-N-1,k-N-1,k-1,k)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals()
  mesh(hair,g,hairM,.013)
 }

 if(hs==='parted'){
  ball(hair,-.08,.36,.16,.28,.16,.24,hairM,.011,16).rotation.z=.22
  ball(hair,.18,.33,.18,.20,.14,.20,hairM,.010,14).rotation.z=-.32
  for(const f of [-1,1])ball(hair,f*.36,.08,.12,.075,.19,.11,hairM,.009,12)
 } else if(hs==='fluffy'){
  for(let k=-2;k<=2;k++){
   const bx=k*.115,by=.34-.02*k*k,bz=.24-.03*Math.abs(k)
   ball(hair,bx,by,bz,.13,.14,.14,hairM,.010,14).rotation.z=-k*.18
  }
  for(const f of [-1,1])ball(hair,f*.37,.05,.09,.085,.21,.13,hairM,.009,12)
 } else if(hs==='spiky'){
  for(let k=-2;k<=2;k++){
   const sp=cyl(hair,k*.09,.47-.03*Math.abs(k),.08-.04*Math.abs(k),.01,.095,.26,1,.9,hairM,.010,12)
   sp.rotation.z=-k*.26;sp.rotation.x=.22
  }
  ball(hair,0,.34,.18,.28,.13,.22,hairM,.010,14)
 } else if(hs==='afro'){
  for(let j=0;j<20;j++){
   const ang=j*2.39996,r=Math.sqrt((j+.5)/20)
   const ax=.45*r*Math.cos(ang),ay=.28+.32*r*Math.sin(ang),az=-.05+.32*Math.sqrt(1-r*r)*((j%3)-1)*.7
   const sz=.145+(j%3)*.022
   ball(hair,ax,ay,az,sz,sz*1.04,sz,hairM,.009,12)
  }
 } else if(hs==='short'){
  ball(hair,0,.35,.15,.30,.12,.22,hairM,.010,16)
  for(const f of [-1,1])ball(hair,f*.35,.10,.10,.065,.14,.09,hairM,.008,10)
 } else if(hs==='longWave'){
  ball(hair,-.10,.35,.18,.29,.16,.24,hairM,.010,16).rotation.z=.18
  ball(hair,.20,.31,.20,.20,.14,.18,hairM,.010,14).rotation.z=-.30
  for(let i=-3;i<=3;i++){
   const ang=pi+i*.34,cx=Math.sin(ang),cz=Math.cos(ang)
   const len=.92-.05*Math.abs(i)
   const strand=cyl(hair,cx*.40,-.22,cz*.40-.05,.12,.09,len,1.1,.75,hairM,.011,14)
   strand.rotation.y=ang;strand.rotation.x=-.08
   ball(hair,cx*.40,-.22-len*.46,cz*.40-.08,.10,.10,.08,hairM,.008,12)
  }
  for(const f of [-1,1])cyl(hair,f*.38,-.16,.06,.07,.055,.52,1,.85,hairM,.009,12)
 } else if(hs==='bob'){
  ball(hair,-.08,.35,.17,.29,.15,.23,hairM,.010,16).rotation.z=.18
  ball(hair,.19,.32,.19,.20,.14,.18,hairM,.010,14).rotation.z=-.28
  for(let i=-3;i<=3;i++){
   const ang=pi+i*.36,cx=Math.sin(ang),cz=Math.cos(ang)
   ball(hair,cx*.42,-.10,cz*.42-.02,.13,.24,.12,hairM,.010,14)
  }
  for(const f of [-1,1])ball(hair,f*.39,-.06,.08,.09,.24,.13,hairM,.009,12)
  // Cute side hair clip
  ball(hair,-.31,.22,.29,.055,.022,.018,accentM,.005,10).rotation.z=.45
 } else if(hs==='ponytail'){
  ball(hair,-.06,.35,.17,.28,.15,.22,hairM,.010,16).rotation.z=.15
  ball(hair,.16,.32,.19,.18,.13,.18,hairM,.010,14).rotation.z=-.25
  // Scrunchie + cascading high ponytail at back (-Z)
  ball(hair,0,.22,-.43,.09,.09,.07,accentM,.007,12)
  ball(hair,0,.12,-.52,.13,.15,.13,hairM,.010,14)
  cyl(hair,0,-.18,-.58,.13,.07,.54,1,.95,hairM,.011,14).rotation.x=-.18
  ball(hair,0,-.44,-.62,.08,.10,.08,hairM,.008,12)
 } else if(hs==='bun'){
  ball(hair,-.05,.35,.17,.28,.14,.22,hairM,.010,16)
  ball(hair,0,.48,-.24,.18,.16,.17,hairM,.011,16)
  const tie=mesh(hair,new T.TorusGeometry(.145,.025,8,20),accentM,.005)
  tie.position.set(0,.41,-.19);tie.rotation.x=pi/2+.45
 } else if(hs==='puffs'){
  ball(hair,0,.34,.16,.28,.13,.20,hairM,.010,16)
  for(const f of [-1,1]){
   ball(hair,f*.37,.35,-.04,.175,.175,.175,hairM,.011,16)
   const tie=mesh(hair,new T.TorusGeometry(.11,.022,8,16),accentM,.005)
   tie.position.set(f*.31,.28,-.03);tie.rotation.y=f*.9
  }
 } else if(hs==='beanie'){
  // Cute knit beanie with pom-pom + long bob hair peeking out
  for(const f of [-1,1])ball(hair,f*.39,-.08,.06,.09,.24,.12,hairM,.009,12)
  for(let i=-2;i<=2;i++)ball(hair,i*.16,-.14,-.38,.13,.22,.11,hairM,.009,12)
  const bCol=toon(['f6f2ed','cfc8c0','ffffff'])
  ball(hair,0,.22,-.02,.43,.34,.43,bCol,.013,20)
  const cuffB=mesh(hair,new T.TorusGeometry(.415,.068,10,28),bCol,.011)
  cuffB.position.set(0,.18,-.02);cuffB.rotation.x=pi/2-.18
  ball(hair,0,.61,-.08,.115,.115,.115,bCol,.010,14)
 } else if(hs==='cap'||hs==='policeCap'||hs==='hardHat'){
  // Baseball cap, police cap, or construction hard hat
  ball(hair,0,.24,-.02,.435,.29,.44,capM,.013,20)
  // Brim facing forward (+Z in head local space)
  ball(hair,0,.15,.36,.32,.042,.24,hs==='policeCap'?soleM:capM,.010,16).rotation.x=.12
  if(hs==='policeCap'){
   cyl(hair,0,.35,-.02,.45,.41,.16,1,1.02,capM,.012,20)
   ball(hair,0,.33,.40,.055,.065,.022,accentM,.005,12) // gold badge
  }
  if(hs==='hardHat'){
   ball(hair,0,.44,0,.075,.14,.42,capM,.010,14) // center helmet ridge
   cyl(hair,0,.18,0,.48,.48,.045,1,1.06,capM,.010,20) // brim ring
  }
  for(const f of [-1,1])ball(hair,f*.36,.04,.06,.065,.14,.09,hairM,.008,10)
 }

 // Over-ear Headphones accessory
 if(p.acc==='headphones'){
  const hpM=toon(['262838','161824','444860'])
  const band=mesh(head,new T.TorusGeometry(.435,.028,8,24,pi),hpM,.008)
  band.position.set(0,.02,0)
  for(const f of [-1,1]){
   cyl(head,f*.435,-.04,0,.095,.095,.075,1,1,hpM,.009,14).rotation.z=pi/2
   cyl(head,f*.465,-.04,0,.068,.068,.025,1,1,accentM,.004,14).rotation.z=pi/2
  }
 }

 // Neck
 const neck=limb(rig,.078,.080,skinM,.011);neck.name='Neck'

 // ─── TORSO & OUTFIT DETAILS ───
 const tx=.168*dMul,tz=.206*wMul
 const topRows=p.skirt
  ?[[.34,.145*dMul,.170*wMul],[.44,.152*dMul,.180*wMul],[.64,.164*dMul,.198*wMul],[.74,.145*dMul,.202*wMul],[.80,.100,.122],[.82,.001]]
  :[[.00,.180*dMul,.218*wMul],[.14,.186*dMul,.224*wMul],[.40,.174*dMul,.210*wMul],[.64,.182*dMul,.222*wMul],[.74,.155*dMul,.220*wMul],[.80,.102,.126],[.82,.001]]
 loft(body,topRows,topM,.014,26)
 // Subtle natural bust curve for adult/teen female characters (no interior ink line)
 if(p.female&&!p.kid){
  for(const s of [-1,1])ball(body,.142*dMul,.555,s*.068*wMul,.058,.060,.064,topM,0,14)
 }
 // Collar
 loft(body,[[.74,.106,.116],[.79,.096,.106],[.82,.090,.098]],p.outfit==='blazer'||p.outfit==='agent'||p.outfit==='pilot'?whiteM:accentM,.008,20)

 // Outfit-specific signature 3D details on body (+X is front!)
 const fx=tx+.012
 if(p.outfit==='hoodie'){
  ball(body,-.11,.74,0,.11,.085,.15*wMul,topM,.010,14) // hood on back
  for(const s of [-1,1])tube(body,[[fx-.03,.73,s*.055],[fx+.005,.52,s*.060]],.011,whiteM,.003) // drawstrings
  loft(body,[[.00,.185*dMul,.223*wMul],[.08,.189*dMul,.227*wMul]],accentM,.006,24) // hem band
 } else if(p.outfit==='varsity'){
  loft(body,[[.00,.185*dMul,.223*wMul],[.10,.189*dMul,.227*wMul]],soleM,.006,24)
  loft(body,[[.032,.191*dMul,.229*wMul],[.052,.191*dMul,.229*wMul]],accentM,0,24)
  for(let k=0;k<3;k++)ball(body,fx-.002,.60-k*.16,0,.015,.017,.017,whiteM,.003,10)
 } else if(p.outfit==='blazer'||p.outfit==='agent'||p.outfit==='pilot'){
  // White shirt V + tie + badge/epaulets
  tube(body,[[fx-.02,.75,-.065],[fx+.008,.48,0],[fx-.02,.75,.065]],.026,whiteM,.004)
  tube(body,[[fx+.008,.71,0],[fx+.018,.46,0]],.020,accentM,.004)
  if(p.outfit==='agent')ball(body,fx+.008,.56,.085*wMul,.016,.032,.042,toon(['e8c058','b28d2e','ffe086']),.003,10)
  if(p.outfit==='pilot')for(const s of [-1,1])ball(body,0,.745,s*.18*wMul,.065,.022,.055,accentM,.004,10)
 } else if(p.outfit==='police'){
  loft(body,[[.16,.188*dMul,.226*wMul],[.23,.188*dMul,.226*wMul]],soleM,.005,24)
  ball(body,fx+.014,.195,0,.016,.034,.044,accentM,.003,10) // belt buckle
  ball(body,fx+.006,.58,.085*wMul,.015,.034,.034,accentM,.003,10) // chest badge
 } else if(p.outfit==='medic'){
  // Stethoscope draped around neck
  tube(body,[[.02,.77,-.10],[fx+.01,.58,-.095],[fx+.015,.46,0],[fx+.01,.58,.095],[.02,.77,.10]],.011,soleM,.003)
  ball(body,fx+.020,.45,0,.014,.028,.028,accentM,.004,10)
 } else if(p.outfit==='hivis'){
  loft(body,[[.18,.189*dMul,.227*wMul],[.25,.189*dMul,.227*wMul]],accentM,.004,24)
  loft(body,[[.42,.184*dMul,.220*wMul],[.49,.184*dMul,.220*wMul]],accentM,.004,24)
 } else if(p.outfit==='apron'){
  // Clean proud wrap-around lower apron + raised front chest bib (zero z-fighting)
  loft(body,[[.00,.198*dMul,.236*wMul],[.26,.202*dMul,.240*wMul],[.32,.198*dMul,.234*wMul]],accentM,.008,24)
  const bib=mesh(body,new T.BoxGeometry(.032,.26,.22*wMul),accentM,.006)
  bib.position.set(fx-.006,.45,0)
  tube(body,[[.03,.76,-.08],[fx+.006,.56,-.088*wMul]],.012,accentM,.003)
  tube(body,[[.03,.76,.08],[fx+.006,.56,.088*wMul]],.012,accentM,.003)
 } else if(p.outfit==='cardigan'||p.outfit==='coat'){
  for(let k=0;k<3;k++)ball(body,fx-.003,.58-k*.12,0,.014,.016,.016,accentM,.003,10)
  if(p.acc==='scarf'){
   const scf=mesh(body,new T.TorusGeometry(.125,.046,10,22),accentM,.009)
   scf.position.set(.01,.75,0);scf.rotation.x=pi/2
   cyl(body,fx+.01,.56,.06,.042,.048,.28,1,.55,accentM,.008,12)
  }
 } else if(p.outfit==='sport'){
  loft(body,[[.44,.182*dMul,.220*wMul],[.52,.184*dMul,.222*wMul]],accentM,.003,24)
 } else if(p.outfit==='puffer'){
  for(const y of [.20,.38,.56])loft(body,[[y-.04,.196*dMul,.236*wMul],[y+.04,.196*dMul,.236*wMul]],topM,.006,22)
 }

 // Waist stays attached to the torso. Sample drape in rig space after leg IK.
 const longCoat=p.outfit==='coat'||p.outfit==='apron'||(p.outfit==='medic'&&!p.shortSleeve)
 const cols=48,rows=16
 const fabric=new T.BufferGeometry(),indices=[]
 const verts=new T.BufferAttribute(new Float32Array(cols*(rows+1)*3),3)
 for(let j=1;j<=rows;j++)for(let k=0;k<cols;k++){
  const a=j*cols+k,b=j*cols+(k+1)%cols
  indices.push(a-cols,b-cols,a,b-cols,b,a)
 }
 fabric.setIndex(indices);fabric.setAttribute('position',verts)
 const cloth=(p.skirt||longCoat)?mesh(body,fabric,p.skirt?(p.outfit==='blazer'?topM:pantsM):p.outfit==='apron'?accentM:topM,.008):null
 if(cloth){cloth.name='Drape';cloth.frustumCulled=false}
 if(p.skirt)loft(body,[[.33,.158*dMul,.186*wMul],[.39,.157*dMul,.185*wMul]],accentM,.005,24)
 function drape(hip,phi,motion){
  const top=p.skirt?.356:.136,drop=p.skirt?.575:p.outfit==='apron'?.335:.396
  for(let j=0;j<=rows;j++)for(let k=0;k<cols;k++){
   const q=j/rows,a=k*2*pi/cols,c=Math.cos(a),s=Math.sin(a),wave=q*q*motion
   const pleat=q*(p.skirt?.008:.003)*Math.cos(12*a+.34*motion*Math.sin(phi-.6))
   const rx=(p.skirt?.154+.119*q:.196+.06*q)*dMul+pleat
   const rz=(p.skirt?.18+.13*q:.234+.058*q)*wMul+pleat
   const forward=sides[0].shin.position.x*(1-s)*.5+sides[1].shin.position.x*(1+s)*.5
   verts.setXYZ(j*cols+k,c*rx+wave*(.24*forward-.013*Math.sin(2*phi-.84)),top-drop*q+wave*(.014*Math.cos(2*phi-.96)+.009*Math.sin(3*a-phi)),s*rz+.021*wave*Math.sin(phi-2.1))
  }
  fitFabric(T,cloth,rig,[pelvis,...sides.flatMap(o=>[o.thigh,o.shin])],hip,.025,0)
 }
 const pelvis=ball(rig,0,0,0,.115*dMul,.120,.178*wMul,p.skirt?whiteM:pantsM,.009,16);pelvis.name='Pelvis'

 // ─── ARMS & LEGS (Articulated for smooth idle, walk, run!) ───
 const sides=[-1,1].map(s=>{
  const tag=s===1?'Right':'Left'
  const legTopM=p.skirt?whiteM:pantsM
  const legBotM=p.shorts?skinM:(p.skirt?whiteM:pantsM)
  const thigh=limb(rig,.102*wMul,.082*wMul,legTopM);thigh.name=tag+'_thigh'
  const shin=limb(rig,.080*wMul,.062*wMul,legBotM);shin.name=tag+'_shin'
  if(p.shorts)loft(shin,[[.68,.066*wMul],[.98,.063*wMul]],whiteM,.005,14) // white sport socks
  const shoe=group(rig);shoe.name=tag+'_shoe'
  ball(shoe,.057,-.043,0,.167,.042,.093,soleM,.010,14)
  ball(shoe,.067,-.019,0,.156,.059,.091,shoeM,.011,14)
  ball(shoe,-.012,.021,0,.094,.087,.086,shoeM,.008,12)

  const armUpperM=sleeveM
  const armLowerM=p.shortSleeve?skinM:sleeveM
  const upper=limb(rig,.090*wMul,.068*wMul,armUpperM);upper.name=tag+'_upper'
  const lower=limb(rig,.068*wMul,.045*wMul,armLowerM);lower.name=tag+'_lower'
  if(!p.shortSleeve)loft(lower,[[.84,.052*wMul],[.98,.048*wMul]],accentM,.005,14)
  // Rounded sleeve caps bridge the elbow even on a strongly bent arm.
  ball(lower,0,0,0,.067*wMul,.158,.067*wMul,armLowerM,.004,16)
  const hand=group(rig);hand.name=tag+'_hand'
  ball(hand,0,-.065,0,.048,.076,.038,skinHandM,.009,12)
  ball(hand,.036,-.052,s*.012,.022,.040,.020,skinHandM,.006,10)
  return {s,thigh,shin,shoe,upper,lower,hand}
 })

 const smooth=(a,b,x)=>{const f=Math.min(1,Math.max(0,(x-a)/(b-a)));return f*f*(3-2*f)}
 function bend(a,b,l,h,sign){
  const dir=b.clone().sub(a),d=Math.max(.001,dir.length());dir.normalize()
  const x=(d*d+l*l-h*h)/(2*d)
  const perp=V(-dir.y,dir.x,0).normalize().multiplyScalar(sign*Math.sqrt(Math.max(0,l*l-x*x)))
  return a.clone().addScaledVector(dir,x).add(perp)
 }
 function support(a){
  const c=Math.cos(a),s=Math.sin(a)
  return Math.max(.043*c-.057*s+Math.hypot(.167*s,.042*c),.019*c-.067*s+Math.hypot(.156*s,.059*c),-.021*c+.012*s+Math.hypot(.094*s,.087*c))
 }
 function footAt(ph,s,gait){
  const {stride:D}=cycles[gait],run=gait==='run',F=run?.34:.62
  if(gait==='idle')return {point:V(.015*s,.085,.118*s*wMul),roll:0}
  const q=Math.max(0,(ph-F)/(1-F)),heel=run?.075:.21,toe=run?.90:.58
  const ground=ph<=F
  let roll=heel*(1-smooth(0,run?.08:.10,ph))-toe*smooth(run?.15:.39,F,ph)
  let lift=0,adv=0
  if(!ground){
   roll=-toe-(run?.28:.08)*Math.sin(pi*q)+(heel+toe)*smooth(.12,.91,q)
   const k=q*q*(3-2*q)
   adv=D*(k-(run?.34:.04)*q*q*(1-q)*(1-q))
   lift=(run?.40:.11)*Math.sin(pi*q)**1.45*(1+(run?.5:.2)*Math.cos(pi*q))
  }
  const x=(run?.29:.39)-ph*D+adv
  return {point:V(x,support(roll)+lift,s*(run?.085:.105)*wMul),roll}
 }

 function pose(t,gait='idle',{travel=false,look=0}={}){
  const {hz,stride}=cycles[gait],run=gait==='run',idle=gait==='idle'
  const phase=(t*hz)%1,phi=2*pi*phase,offset=t*hz*stride
  rig.position.x=travel?offset*sc:0
  const hip=V(0,idle?1.125+.008*Math.sin(phi):run?1.06-.074*Math.cos(2*(phi-.96)):1.102-.025*Math.cos(2*(phi-.35)),idle?0:(run?.018:.034)*Math.cos(phi-1.8))
  const turn=idle?0:(run?.14:.105)*Math.cos(phi+.19)
  const feet=sides.map(({s})=>{
   const f=footAt((phase+(s<0?.5:0))%1,s,gait)
   f.joint=V(.105*wMul*s*Math.sin(turn),0,.105*wMul*s*Math.cos(turn))
   const reach=f.point.y+Math.sqrt(Math.max(0,1.066**2-(f.point.x-f.joint.x)**2-(f.point.z-f.joint.z-hip.z)**2))
   const delta=hip.y-reach
   hip.y-=.5*(delta+Math.sqrt(delta*delta+.000016))
   return f
  })
  pelvis.position.copy(hip);pelvis.position.y-=.014
  const tilt=idle?.018:run?.21+.024*Math.cos(2*phi-.9):.045+.01*Math.cos(2*phi)
  body.position.copy(hip);body.rotation.order='YXZ';body.rotation.set(-hip.z*.4,-turn,-tilt)
  const at=(x,y,z)=>V(x,y,z).applyQuaternion(body.quaternion).add(hip)
  const base=at(0,.74,0)
  head.position.copy(base).add(V(.02+(run?.045:0),.485+.398*(headSc-1),-hip.z*.25))
  head.rotation.order='YXZ'
  head.rotation.set(.02+(run?.04:0)+.015*Math.sin(phi),pi/2+look+(idle?.06*Math.sin(phi):-.22*turn),.018*Math.sin(phi))
  span(neck,at(0,.68,0),head.position.clone().add(V(-.02,-.30*headSc,0)))
  eyes.forEach(e=>{e.scale.y=1-.96*Math.max(0,1-Math.abs((t+p.id*.43)%3.4-1.8)*14)})
  sides.forEach(({s,thigh,shin,shoe,upper,lower,hand},i)=>{
   const {point:foot,roll,joint}=feet[i],a=joint.add(hip)
   shoe.position.copy(foot);shoe.rotation.z=roll
   const k=bend(a,foot,.535,.535,1)
   span(thigh,a,k);span(shin,k,foot)
   const swing=idle?.032*Math.sin(phi):-s*Math.cos(phi-(run?-.25:.14))
   const alpha=run?-.52+.72*swing:-.11+.37*swing
   const beta=alpha+(run?1.35+.16*swing:.26+.12*swing)
   const shoulder=at(0,.663,s*.215*wMul)
   function arm(ang,len,z){const h=Math.sqrt(Math.max(.001,len*len-z*z));return V(h*Math.sin(ang),-h*Math.cos(ang),z*s)}
   const elbow=shoulder.clone().add(arm(alpha,.402,.095*wMul))
   const wrist=elbow.clone().add(arm(beta,.402,run?-.05*swing:.022))
   span(upper,shoulder,elbow);span(lower,elbow,wrist)
   hand.position.copy(wrist);hand.rotation.order='ZXY';hand.rotation.set(0,0,beta)
  })
  if(cloth)drape(hip,phi,idle?.043:run?1:.68)
  return {hip,distance:offset*sc,phase}
 }
 pose(0,'idle')
 return {root,rig,body,head,pose,profile:p,cloth,sides,pelvis}
}
