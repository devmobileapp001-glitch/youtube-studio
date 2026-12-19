// Wardrobe system for Son (Gió Bụi V6 / DriftPlus).
// Requires trainingLook, trainingMesh, armShape, trainingTones from athletic/style.mjs.
export const outfits=[
 ['original','Áo Gió Bụi'],
 ['athletic','Cởi trần'],
 ['tanktop','Áo Tanktop'],
 ['student','Áo Học sinh']
]

const TORSO_RINGS=[
 [0,.113,.172],[.1,.124,.178],[.18,.127,.167],[.30,.131,.172],
 [.39,.136,.187],[.49,.144,.214],[.59,.153,.237],[.65,.14,.248],
 [.683,.126,.237],[.71,.112,.197],[.74,.095,.126],[.762,.083,.085]
]

function sampleRing(y){
 const clamped=Math.max(0,Math.min(.762,y))
 let k=1
 while(k<TORSO_RINGS.length-1&&TORSO_RINGS[k][0]<clamped)k++
 const a=TORSO_RINGS[k-1],b=TORSO_RINGS[k]
 const f=(clamped-a[0])/(b[0]-a[0]||1)
 return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]
}

function clamp01(x){return Math.max(0,Math.min(1,x))}
function smooth01(x){const t=clamp01(x);return t*t*(3-2*t)}
function bell(x){return Math.exp(-x*x)}

function makeToonMat(T,refMat,baseHex,shadeHex,hiHex=baseHex,vertexColors=false,doubleSide=false){
 const m=refMat.clone()
 m.uniforms.base.value.set('#'+baseHex)
 m.uniforms.shade.value.set('#'+shadeHex)
 m.uniforms.hi.value.set('#'+hiHex)
 if(vertexColors){
  m.vertexShader='attribute vec3 color; varying vec3 vTint;'+m.vertexShader.replace('main(){','main(){vTint=color;')
  m.fragmentShader='varying vec3 vTint;'+m.fragmentShader.replace('vec4(c,1.)','vec4(c*vTint,1.)')
 }
 if(doubleSide)m.side=T.DoubleSide
 return m
}

function makeOutline(T,refEdge,w=.01){
 const m=refEdge.clone()
 m.uniforms.w.value=w
 return m
}

// Clean athletic torso skin (toned muscle shading, no heavy scars/dirt) for Tanktop.
export function cleanTorsoMesh(T){
 const pos=[],rgb=[],weights=[],index=[],N=120,M=96
 for(let j=0;j<=M;j++){
  const y=.762*j/M
  const [rx,rz]=sampleRing(y)
  for(let i=0;i<N;i++){
   const theta=i*2*Math.PI/N,c=Math.cos(theta),s=Math.sin(theta)
   const z=s*rz,u=Math.abs(z)
   let x=c*rx
   const front=smooth01(c*2.6),back=smooth01(-c*2.6)
   const pec=bell(((y-.565-.073*u)/.096)**2)*bell(((u-.106)/.115)**2)
   const mid=bell(z/.012),chest=bell((y-.552)/.115)
   let relief=.034*pec-.013*mid*chest
   let dye=.24*mid*chest+.34*bell((y-.478-.61*u*u)/.011)*bell(((u-.096)/.105)**2)
   for(const [cy,w] of [[.416,.062],[.316,.059],[.216,.053]]){
    const d=y-cy+.091*u
    const muscle=bell(((u-w)/w)**2)*bell((d/.054)**2)
    relief+=.014*muscle
    dye+=.16*bell((d+.047)/.011)*bell(((u-w)/w)**2)
   }
   dye+=.24*bell((y-.663-.118*u)/.009)*bell((u-.091)/.084)
   x+=front*relief+back*(.009*mid-.01*bell((u-.106)/.07))*bell((y-.49)/.2)
   const lum=1-Math.min(.36,front*dye+back*.14*mid*bell((y-.48)/.22))
   rgb.push(lum,lum*.985,Math.sqrt(lum)*.97)
   pos.push(x,y,z)
   weights.push(smooth01((y-.047)/.425))
   if(j){const m=(j-1)*N+i,n=(j-1)*N+(i+1)%N;index.push(m,m+N,n,n,m+N,n+N)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals()
 return {g,weights}
}

// Smooth athletic arm without dirt/scars.
export function cleanArmShape(T,upper){
 const rows=upper
  ?[[-.22,.003],[-.18,.057],[-.09,.092],[.036,.106],[.17,.104],[.30,.089],[.46,.094],[.575,.096],[.72,.085],[.9,.068],[1,.069],[1.092,.043],[1.124,.002]]
  :[[-.115,.002],[-.07,.055],[0,.071],[.18,.080],[.34,.076],[.56,.065],[.72,.059],[1,.050],[1.09,.002]]
 const pts=rows.map(([y,r])=>new T.Vector2(r,y))
 const g=new T.LatheGeometry(pts,upper?48:36)
 g.computeVertexNormals()
 return g
}

// Short-sleeve student shirt upper arm (white shirt sleeve + bare lower upper-arm).
export function studentArmParts(T){
 // Sleeve cap & short cuff covering shoulder to mid-bicep (y: -0.20 .. 0.55)
 const sleeveRows=[
  [-.215,.003],[-.19,.072],[-.12,.110],[-.02,.125],[.12,.124],[.28,.116],
  [.44,.114],[.49,.116],[.545,.118],[.555,.115],[.55,.103],[.48,.092]
 ]
 const sleeve=new T.LatheGeometry(sleeveRows.map(([y,r])=>new T.Vector2(r,y)),44)
 sleeve.computeVertexNormals()
 // Subtle seam cuff ring at y = 0.49
 const cuffRows=[[.492,.1175],[.504,.1185],[.510,.117]]
 const cuff=new T.LatheGeometry(cuffRows.map(([y,r])=>new T.Vector2(r,y)),44)
 cuff.computeVertexNormals()
 // Bare arm emerging from inside the sleeve down to elbow (y: 0.40 .. 1.124)
 const bareRows=[
  [.38,.084],[.48,.089],[.58,.090],[.72,.081],[.90,.066],[1,.067],[1.092,.043],[1.124,.002]
 ]
 const bare=new T.LatheGeometry(bareRows.map(([y,r])=>new T.Vector2(r,y)),36)
 bare.computeVertexNormals()
 return {sleeve,cuff,bare}
}

// Seamless one-piece Tanktop mesh: continuous from front chest over both shoulders
// to the back with zero seam/break on the straps, wider athletic shoulder coverage,
// smooth U-neck & armholes, and slate-grey rib trim strictly along real openings.
export function tanktopMesh(T){
 const rawPos=[],rawRgb=[],rawW=[],rawIdx=[]
 const yBot=.032,yPit=.465
 const zIn=.102,zOut=.194 // wider, natural athletic shoulder straps (width ~0.092)

 function padAt(y,theta=0){
  return .0165+.0055*(1-smooth01((y-.04)/.36))+.0032*Math.cos(theta*6+y*14)*(1-smooth01((y-.05)/.42))
 }
 function radii(y){
  const [rx,rz]=sampleRing(y)
  const p=padAt(y)
  return [rx+p,rz+p*.97]
 }
 // Invert Rz(y) on the upper shoulder dome y in [0.65, 0.762]
 function yCrest(absZ){
  let lo=.65,hi=.762
  for(let k=0;k<24;k++){
   const mid=.5*(lo+hi)
   if(radii(mid)[1]>absZ)lo=mid
   else hi=mid
  }
  return .5*(lo+hi)
 }

 const yStrapOut=yCrest(zOut)
 const yStrapIn=yCrest(zIn)
 const [,rzPit]=radii(yPit)
 const uIn=zIn/rzPit,uOut=zOut/rzPit

 // Evaluate 3D surface point on front (dir=+1) or back (dir=-1) given (y, z)
 function surfacePoint(dir,y,z,extra=0){
  const [rx,rz]=sampleRing(y)
  const p=padAt(y,0)+extra
  const Rx=rx+p,Rz=rz+p*.97
  const s=Math.max(-1,Math.min(1,z/Rz))
  const c=Math.sqrt(Math.max(0,1-s*s))
  const u=Math.abs(z)
  const front=dir>0?smooth01(c*2.4):0
  const pec=bell(((y-.56-.06*u)/.11)**2)*bell(((u-.105)/.125)**2)
  // Smooth chest relief that vanishes cleanly at shoulder crest (c -> 0)
  const x=dir*c*Rx+front*.024*pec*smooth01(c*4)
  return [x,y,s*Rz]
 }

 // Column u-coordinates for one half (front or back), partitioned into 5 clean bands:
 // [armhole L] [strap L] [neck] [strap R] [armhole R]
 const segs=[
  {kind:'armL',n:10,a:-1,b:-uOut},
  {kind:'strapL',n:12,a:-uOut,b:-uIn},
  {kind:'neck',n:20,a:-uIn,b:uIn},
  {kind:'strapR',n:12,a:uIn,b:uOut},
  {kind:'armR',n:10,a:uOut,b:1}
 ]
 const cols=[]
 for(const seg of segs){
  for(let k=0;k<seg.n;k++){
   const t=k/seg.n
   cols.push({u:seg.a+(seg.b-seg.a)*t,kind:seg.kind,t})
  }
 }
 cols.push({u:1,kind:'armR',t:1})
 const NC=cols.length // 65 vertices across [-1..1]

 function pushVert(x,y,z,colRgb){
  rawPos.push(x,y,z)
  rawRgb.push(colRgb[0],colRgb[1],colRgb[2])
  rawW.push(smooth01((y-.047)/.425))
  return rawPos.length/3-1
 }
 function addQuad(a,b,c,d,dir){
  if(dir>0)rawIdx.push(a,b,d,a,d,c)
  else rawIdx.push(a,d,b,a,c,d)
 }

 const TRIM=[.42,.43,.50]
 const STRIPE=[.62,.63,.70]
 const HEM=[.84,.84,.88]
 const bodyCol=y=>{const t=.985-.03*smooth01((.25-y)/.22);return [t,t*.995,t*.98]}

 for(const dir of [1,-1]){
  // --- Part 1: Lower torso from tucked hem (yBot) up to armhole base (yPit) ---
  const ML=28
  const lowGrid=[]
  for(let j=0;j<=ML;j++){
   const row=[]
   for(let i=0;i<NC;i++){
    const u=cols[i].u
    let y,extra=0,col
    if(j===0){
     y=yBot+.005;extra=-.010;col=HEM
    }else{
     const vv=(j-1)/(ML-1)
     y=yBot+(yPit-yBot)*vv
     if(vv<.08)extra=.0025*smooth01((.08-vv)/.08)
     const isSide=Math.abs(u)>.965&&y>.05
     const isHemLine=vv>.06&&vv<.085
     col=isSide?STRIPE:isHemLine?HEM:bodyCol(y)
    }
    const [,Rz]=radii(y)
    const [x,yy,z]=surfacePoint(dir,y,u*Rz,extra)
    row.push(pushVert(x,yy,z,col))
   }
   lowGrid.push(row)
   if(j){
    for(let i=0;i<NC-1;i++)addQuad(lowGrid[j-1][i],lowGrid[j-1][i+1],lowGrid[j][i],lowGrid[j][i+1],dir)
   }
  }

  // --- Part 2: Upper torso seamlessly extending from yPit into neck, armholes & continuous shoulders ---
  const MU=28
  const upGrid=[lowGrid[ML]] // share exact bottom vertices with lower torso!
  for(let j=1;j<=MU;j++){
   const q=j/MU
   // Denser sampling near shoulder crest so the dome curves smoothly without faceting
   const qDome=Math.sin(q*Math.PI*.5)
   const row=[]
   for(let i=0;i<NC;i++){
    const {u,kind}=cols[i]
    const zBot=u*rzPit
    let yTop,zTop,isStrap=false,isOpeningTrim=false,extra=0

    if(kind==='neck'){
     // Smooth U-neck scoop: deeper in front, higher in back, tangent into inner strap edge
     const s=u/uIn // -1..1
     const yCenter=dir>0?.592:.638
     const curve=Math.pow(Math.abs(s),1.85)
     yTop=yCenter+(yStrapIn-yCenter)*curve
     zTop=s*zIn
    }else if(kind==='strapL'||kind==='strapR'){
     const sign=kind==='strapR'?1:-1
     const f=(Math.abs(u)-uIn)/(uOut-uIn) // 0 = inner neck edge, 1 = outer armhole edge
     zTop=sign*(zIn+(zOut-zIn)*f)
     yTop=yCrest(Math.abs(zTop))
     isStrap=true
    }else{
     // Armhole left/right: smooth concave curve from armpit (yPit) up to outer strap shoulder (yStrapOut)
     const sign=kind==='armR'?1:-1
     const f=(1-Math.abs(u))/(1-uOut) // 0 at side seam (yPit), 1 at outer strap edge (yStrapOut)
     yTop=yPit+(yStrapOut-yPit)*Math.pow(f,.78)
     const [,RzTop]=radii(yTop)
     // Concave armhole curve smoothly meeting zOut at f=1 and side seam at f=0
     const zSide=Math.min(RzTop,rzPit*(1-f)+zOut*f)
     zTop=sign*(zSide-(1-f)*f*.014)
    }

    const qY=isStrap?qDome:q
    const y=yPit+(yTop-yPit)*qY
    const z=zBot+(zTop-zBot)*qY
    // Uniform-width rib trim strictly along the real neckline & armhole openings (never crossing straps)
    if(!isStrap&&(yTop-y)<.017&&(kind==='neck'||Math.abs(u)<.985)){
     isOpeningTrim=true
     extra=.0025
    }
    const [x,yy,zz]=surfacePoint(dir,y,z,extra)
    const col=isOpeningTrim?TRIM:bodyCol(yy)
    row.push(pushVert(x,yy,zz,col))
   }
   upGrid.push(row)
   for(let i=0;i<NC-1;i++)addQuad(upGrid[j-1][i],upGrid[j-1][i+1],upGrid[j][i],upGrid[j][i+1],dir)
  }
 }

 // Weld shared vertices across front/back side seams & shoulder crests so normals are 100% seamless
 const map=new Map(),pos=[],rgb=[],weights=[],index=[]
 const remap=new Int32Array(rawPos.length/3)
 for(let i=0;i<remap.length;i++){
  const x=rawPos[i*3],y=rawPos[i*3+1],z=rawPos[i*3+2]
  const key=`${Math.round(x*2000)},${Math.round(y*2000)},${Math.round(z*2000)}`
  let id=map.get(key)
  if(id===undefined){
   id=pos.length/3
   map.set(key,id)
   pos.push(x,y,z)
   rgb.push(rawRgb[i*3],rawRgb[i*3+1],rawRgb[i*3+2])
   weights.push(rawW[i])
  }
  remap[i]=id
 }
 for(let k=0;k<rawIdx.length;k+=3){
  const a=remap[rawIdx[k]],b=remap[rawIdx[k+1]],c=remap[rawIdx[k+2]]
  if(a!==b&&b!==c&&a!==c)index.push(a,b,c)
 }

 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals()
 return {g,weights}
}

// Athletic waistband with subtle drawstring for Tanktop (attached to pelvis).
export function tanktopWaistParts(T){
 const parts=[]
 const add=(g,hex)=>{
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  parts.push({g,hex})
 }
 const band=new T.CylinderGeometry(1,1,.064,56)
 band.scale(.146,1,.199).translate(0,.056,0)
 add(band,'3b3c4a')
 // Short subtle athletic drawstring knot & tips
 const knot=new T.SphereGeometry(.012,12,10)
 knot.scale(.7,.85,1.2).translate(.148,.055,0)
 add(knot,'b9b5ad')
 for(const s of [-1,1]){
  const cord=new T.CylinderGeometry(.0038,.0032,.048,10)
  cord.rotateX(s*.26).rotateZ(.10).translate(.149,.032,s*.013)
  add(cord,'c6c2ba')
 }
 return parts
}

// Student tucked white dress shirt torso (clean silhouette, subtle tucked blousing,
// front button placket, seamless shoulder cap blending into short sleeves).
export function studentShirtMesh(T){
 const pos=[],rgb=[],weights=[],index=[]
 const N=128,M=76,yBot=.045,yTop=.748

 for(let j=0;j<=M;j++){
  const v=j/M
  const y=yBot+(yTop-yBot)*v
  const [rx,rz]=sampleRing(y)
  for(let i=0;i<N;i++){
   const theta=i*2*Math.PI/N,c=Math.cos(theta),s=Math.sin(theta)
   const front=smooth01(c*2.4)
   // Shirt silhouette: crisp structured chest, slight natural tucked blousing above belt (y ~ 0.11..0.24)
   const blouse=.015*Math.exp(-(((y-.16)/.085)**2))*(1+.22*Math.cos(theta*6))
   const tuckTaper=smooth01((y-.045)/.075)
   const basePad=.013+.009*tuckTaper+blouse
   // Soft subtle shirt creases near waist
   const crease=.003*Math.sin(theta*8+y*18)*Math.exp(-(((y-.20)/.12)**2))
   // Front button placket slight raised strip at theta ~ 0
   const placket=front*Math.exp(-((s/.095)**2))*.0045*smooth01((.72-y)/.05)
   let x=c*(rx+basePad+crease)+front*.014*Math.exp(-(((y-.56)/.14)**2))+placket
   let z=s*(rz+basePad*.95+crease)
   // Neckline collar opening tuck at very top
   if(j===M){x*=.93;z*=.93}
   pos.push(x,y,z)
   weights.push(smooth01((y-.047)/.425))

   // Crisp white shirt vertex colour with subtle placket edge shading
   const placketEdge=front>.6&&Math.abs(Math.abs(s)-.095)<.014&&y<.72
   if(placketEdge)rgb.push(.84,.87,.93)
   else rgb.push(1,1,1)

   if(j){const m=(j-1)*N+i,n=(j-1)*N+(i+1)%N;index.push(m,m+N,n,n,m+N,n+N)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals()
 return {g,weights}
}

// Student shirt details attached to `body`: turn-down collar, dark navy striped necktie,
// chest pocket with subtle school crest, and shirt buttons.
export function studentBodyDetails(T,refMat,refEdge){
 const root=new T.Group()
 const white=makeToonMat(T,refMat,'f5f7fc','b4bed4','ffffff',false,true)
 const tieMat=makeToonMat(T,refMat,'243252','12192c','415580',true,true)
 const dark=makeToonMat(T,refMat,'2a3040','151824','4c556e')
 const gold=makeToonMat(T,refMat,'d8a956','7f5b28','fae0a0')
 const btnMat=makeToonMat(T,refMat,'d6dce8','8c96ab','ffffff')
 const outlineThin=makeOutline(T,refEdge,.0045)
 const outlineMed=makeOutline(T,refEdge,.0065)

 function addPart(geo,mat,outline=outlineThin){
  const m=new T.Mesh(geo,mat)
  if(outline)m.add(new T.Mesh(geo,outline))
  root.add(m)
  return m
}

 // 1. Collar stand wrapping neatly around base of neck
 {
  const N=48,pos=[],idx=[]
  for(let j=0;j<=6;j++){
   const v=j/6,y=.714+v*.052
   const rx=.108-.009*v,rz=.116-.011*v
   for(let i=0;i<=N;i++){
    // Leave small clean front opening for tie knot
    const a=.18+(2*Math.PI-.36)*(i/N)
    pos.push(rx*Math.cos(a)+.006,y,rz*Math.sin(a))
    if(j&&i){const r=N+1,k=(j-1)*r+(i-1);idx.push(k,k+r,k+1,k+1,k+r,k+r+1)}
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx);g.computeVertexNormals()
  addPart(g,white,outlineThin)
 }

 // 2. Turn-down pointed shirt collar wings (left & right)
 for(const side of [-1,1]){
  const U=24,V=8,pos=[],idx=[]
  for(let j=0;j<=V;j++){
   const v=j/V // 0 = top fold at neck, 1 = outer pointed tip
   for(let i=0;i<=U;i++){
    const u=i/U // 0 = front tip near tie knot, 1 = center back
    const a=side*(.18+u*(Math.PI-.18))
    // Collar flares outward and drops lower toward the sharp front point
    const pointDrop=(1-u)**1.35*.086+.040
    const flare=.022+.038*v+(1-u)**1.4*.024*v
    const y=.766-v*pointDrop-.014*u
    const rx=.104+flare,rz=.110+flare*.95
    const x=rx*Math.cos(a)+.008+(1-u)**2*.020*v
    const z=rz*Math.sin(a)+side*.009*(1-u)*v
    pos.push(x,y,z)
    if(j&&i){
     const r=U+1,k=(j-1)*r+(i-1)
     if(side>0)idx.push(k,k+1,k+r+1,k,k+r+1,k+r)
     else idx.push(k,k+r+1,k+1,k,k+r,k+r+1)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx);g.computeVertexNormals()
  addPart(g,white,outlineMed)
 }

 // 3. Necktie knot (sculpted crisp tapered knot)
 {
  const knot=new T.CylinderGeometry(.023,.015,.046,6)
  knot.scale(.72,1,1.15).rotateZ(-.18).translate(.122,.714,0)
  const kPos=knot.attributes.position,kCol=[]
  for(let i=0;i<kPos.count;i++)kCol.push(.95,.95,1)
  knot.setAttribute('color',new T.Float32BufferAttribute(kCol,3))
  addPart(knot,tieMat,outlineThin)
 }

 // 4. Left chest pocket + small school crest emblem (character left = -Z)
 {
  const U=10,V=10,pos=[],idx=[]
  const yTop=.565,yBot=.458,zCenter=-.112,halfZ=.042
  for(let j=0;j<=V;j++){
   const v=j/V,y=yTop+(yBot-yTop)*v
   const [rx,rz]=sampleRing(y)
   const taper=v>.82?1-.18*(v-.82)/.18:1
   for(let i=0;i<=U;i++){
    const u=(i/U)*2-1
    const z=zCenter+u*halfZ*taper
    const s=Math.max(-.95,Math.min(.95,z/(rz+.022)))
    const c=Math.sqrt(Math.max(.05,1-s*s))
    const x=c*(rx+.025)+.014*Math.exp(-(((y-.56)/.14)**2))+.0045
    pos.push(x,y,z)
    if(j&&i){const r=U+1,k=(j-1)*r+(i-1);idx.push(k,k+r,k+1,k+1,k+r,k+r+1)}
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx);g.computeVertexNormals()
  addPart(g,white,outlineThin)

  // Crisp pocket top hem bar & school crest badge
  const pocketTrim=makeToonMat(T,refMat,'a9b4cb','6e7a94','dce3f2')
  const trimBar=new T.BoxGeometry(.008,.010,.084)
  trimBar.rotateY(.46).translate(.160,.562,-.112)
  addPart(trimBar,pocketTrim,null)
  const crest=new T.CylinderGeometry(.020,.013,.007,5)
  crest.rotateZ(Math.PI/2).rotateY(.46).translate(.166,.514,-.112)
  addPart(crest,dark,null)
  const rim=new T.CylinderGeometry(.024,.016,.004,5)
  rim.rotateZ(Math.PI/2).rotateY(.46).translate(.164,.514,-.112)
  addPart(rim,gold,null)
 }

 // 6. Crisp shirt buttons visible below/near lower placket
 for(const y of [.205,.135]){
  const [rx]=sampleRing(y)
  const b=new T.SphereGeometry(.009,14,10)
  b.scale(.45,1,1).translate(rx+.039,y,0)
  addPart(b,btnMat,null)
 }

 return root
}

// Necktie blade mesh skinned identically to the shirt torso so it follows waist/chest twists seamlessly.
export function studentTieMesh(T){
 const M=36,W=8,pos=[],rgb=[],weights=[],idx=[]
 const yStart=.702,yEnd=.235
 for(let j=0;j<=M;j++){
  const q=j/M
  const y=yStart+(yEnd-yStart)*q
  const [rx]=sampleRing(y)
  const chestBump=.014*Math.exp(-(((y-.56)/.14)**2))
  const blouse=.015*Math.exp(-(((y-.16)/.085)**2))
  const tuckTaper=smooth01((y-.045)/.075)
  const frontX=rx+.013+.009*tuckTaper+chestBump+blouse+.014+.007*(1-Math.abs(q-.4))
  const tip=q>.86?Math.max(.001,(1-q)/.14):1
  const halfW=(.015+.030*Math.pow(q,.72))*tip
  for(let i=0;i<=W;i++){
   const u=(i/W)*2-1
   const crown=Math.sqrt(Math.max(0,1-u*u))*.007
   const x=frontX+crown
   const z=u*halfW
   pos.push(x,y,z)
   weights.push(smooth01((y-.047)/.425))
   const band=Math.sin((y*38+z*32)*Math.PI)
   const isStripe=band>.70&&q>.08&&q<.92
   if(isStripe)rgb.push(2.8,.88,.72)
   else rgb.push(1,1,1)
   if(j&&i){
    const r=W+1,k=(j-1)*r+(i-1)
    idx.push(k,k+r,k+1,k+1,k+r,k+r+1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 return {g,weights}
}

// Student leather belt + silver buckle + trouser belt loops (attached to pelvis).
export function studentBeltParts(T,refMat,refEdge){
 const root=new T.Group()
 const leather=makeToonMat(T,refMat,'26232c','121017','4b4557')
 const metal=makeToonMat(T,refMat,'cfd5e2','6f778a','ffffff')
 const loopMat=makeToonMat(T,refMat,'2c3142','161824','485068')
 const outline=makeOutline(T,refEdge,.005)

 const add=(geo,mat,useEdge=true)=>{
  const m=new T.Mesh(geo,mat)
  if(useEdge)m.add(new T.Mesh(geo,outline))
  root.add(m)
 }

 // Leather belt strap
 const belt=new T.CylinderGeometry(1,1,.054,56)
 belt.scale(.146,1,.199).translate(0,.070,0)
 add(belt,leather)

 // Silver rectangular buckle frame (4 bars around center front +X)
 const bx=.149,by=.070
 add(new T.BoxGeometry(.012,.010,.066).translate(bx,by+.025,0),metal,false)
 add(new T.BoxGeometry(.012,.010,.066).translate(bx,by-.025,0),metal,false)
 add(new T.BoxGeometry(.012,.060,.010).translate(bx,by,.028),metal,false)
 add(new T.BoxGeometry(.012,.060,.010).translate(bx,by,-.028),metal,false)
 add(new T.BoxGeometry(.014,.006,.028).translate(bx+.002,by,.011),metal,false)

 // Four trouser belt loops
 for(const ang of [.42,-.42,2.55,-2.55]){
  const lx=.149*Math.cos(ang),lz=.203*Math.sin(ang)
  const loop=new T.BoxGeometry(.014,.066,.016)
  loop.rotateY(-ang).translate(lx,by,lz)
  add(loop,loopMat,false)
 }
 return root
}

// Unified outfit controller for Son (Gió Bụi V6).
// Supports: 'original', 'athletic', 'tanktop', 'student'
export function outfitController(T,actor){
 const {hero,neck,shirt,body,pelvis}=actor.parts
 const refEdge=shirt.children[0].material
 const baseTraining=trainingLook(T,actor)

 // Capture pristine original references before any outfit toggles
 const neckPatch=body.children[0]
 if(neckPatch){
  // Tuck the legacy V-neck chest patch slightly lower so it never bulges above the neckline in original outfit
  neckPatch.position.set(.024,.726,0)
  neckPatch.scale.set(.96,.74,.92)
 }
 const origBodyChildren=body.children.slice(0)
 const origArms=actor.sides.map(side=>{
  const handGroup=side.hand.children[0]
  return {
   side,
   uGeo:side.upper.geometry,uMat:side.upper.material,
   lGeo:side.lower.geometry,lMat:side.lower.material,
   wristDecor:side.lower.children.filter(c=>!c.userData?.edge),
   handWraps:handGroup?handGroup.children.slice(1,4):[],
   legDecor:[...side.thigh.children,...side.shin.children].filter(c=>!c.userData?.edge),
   shoeLaces:side.shoe.children.filter((c,idx)=>idx>=3)
  }
 })

 // Fresh light-warm skin tone for Student outfit (contrasts cleanly against crisp white shirt)
 const studentTones={
  faf7fb:['f4e5d8','a497ad','fcf0e4'],
  fffdfd:['f7eadd','c0ada9','fff4ea']
 }

 // Locate pants & boot materials directly from legs/shoes
 const pantsMat=actor.sides[0].thigh.material
 const bootMat=actor.sides[0].shoe.children[0].material
 const saveToon=mat=>({base:mat.uniforms.base.value.clone(),shade:mat.uniforms.shade.value.clone(),hi:mat.uniforms.hi.value.clone()})
 const applyToon=(mat,hexes)=>{
  mat.uniforms.base.value.set('#'+hexes[0])
  mat.uniforms.shade.value.set('#'+hexes[1])
  mat.uniforms.hi.value.set('#'+hexes[2])
 }
 const restoreToon=(mat,saved)=>{
  mat.uniforms.base.value.copy(saved.base)
  mat.uniforms.shade.value.copy(saved.shade)
  mat.uniforms.hi.value.copy(saved.hi)
 }
 const origPants=saveToon(pantsMat)
 const origBoot=saveToon(bootMat)

 // Skin tone materials (same detection as trainingLook)
 const skinMats=[]
 const seen=new Set()
 actor.root.traverse(o=>{
  const m=o.material
  if(!m?.uniforms?.base||seen.has(m))return
  seen.add(m)
  const hex=m.uniforms.base.value.getHexString()
  if(trainingTones[hex])skinMats.push({mat:m,orig:saveToon(m),warm:trainingTones[hex],student:studentTones[hex]})
 })

 // --- Build TANKTOP outfit meshes ---
 const cleanTorso=cleanTorsoMesh(T)
 const cleanSrcP=cleanTorso.g.attributes.position.clone()
 const cleanSrcN=cleanTorso.g.attributes.normal.clone()
 const cleanSkinMat=makeToonMat(T,neck.material,'ebdac8','998b9c','f5e6d6',true)
 cleanSkinMat.fragmentShader=cleanSkinMat.fragmentShader.replace('smoothstep(.045-w,.045+w,d)','smoothstep(-.42,.24,d)')
 const tankSkinMesh=new T.Mesh(cleanTorso.g,cleanSkinMat)
 tankSkinMesh.add(new T.Mesh(cleanTorso.g,makeOutline(T,refEdge,.0095)))
 tankSkinMesh.frustumCulled=tankSkinMesh.children[0].frustumCulled=false
 tankSkinMesh.visible=false
 hero.add(tankSkinMesh)

 const tank=tanktopMesh(T)
 const tankSrcP=tank.g.attributes.position.clone()
 const tankSrcN=tank.g.attributes.normal.clone()
 const tankMat=makeToonMat(T,neck.material,'eeece6','a5a7b8','ffffff',true,true)
 const tankMesh=new T.Mesh(tank.g,tankMat)
 tankMesh.add(new T.Mesh(tank.g,makeOutline(T,refEdge,.010)))
 tankMesh.frustumCulled=tankMesh.children[0].frustumCulled=false
 tankMesh.visible=false
 hero.add(tankMesh)

 const tankWaist=new T.Group()
 for(const {g,hex} of tanktopWaistParts(T)){
  const m=makeToonMat(T,neck.material,hex,hex,hex)
  m.uniforms.shade.value.multiplyScalar(.55)
  m.uniforms.hi.value.multiplyScalar(1.2)
  const o=new T.Mesh(g,m)
  o.add(new T.Mesh(g,makeOutline(T,refEdge,.006)))
  tankWaist.add(o)
 }
 tankWaist.visible=false
 pelvis.add(tankWaist)

 const cleanUpperGeo=cleanArmShape(T,true)
 const cleanLowerGeo=cleanArmShape(T,false)

 // --- Build STUDENT outfit meshes ---
 const stuShirt=studentShirtMesh(T)
 const stuSrcP=stuShirt.g.attributes.position.clone()
 const stuSrcN=stuShirt.g.attributes.normal.clone()
 const stuShirtMat=makeToonMat(T,neck.material,'f5f7fc','b4bed4','ffffff',true)
 const stuShirtMesh=new T.Mesh(stuShirt.g,stuShirtMat)
 stuShirtMesh.add(new T.Mesh(stuShirt.g,makeOutline(T,refEdge,.0105)))
 stuShirtMesh.frustumCulled=stuShirtMesh.children[0].frustumCulled=false
 stuShirtMesh.visible=false
 hero.add(stuShirtMesh)

 const stuTie=studentTieMesh(T)
 const stuTieSrcP=stuTie.g.attributes.position.clone()
 const stuTieSrcN=stuTie.g.attributes.normal.clone()
 const stuTieMat=makeToonMat(T,neck.material,'243252','12192c','415580',true,true)
 const stuTieMesh=new T.Mesh(stuTie.g,stuTieMat)
 stuTieMesh.add(new T.Mesh(stuTie.g,makeOutline(T,refEdge,.0055)))
 stuTieMesh.frustumCulled=stuTieMesh.children[0].frustumCulled=false
 stuTieMesh.visible=false
 hero.add(stuTieMesh)

 const stuBodyDetails=studentBodyDetails(T,neck.material,refEdge)
 stuBodyDetails.visible=false
 body.add(stuBodyDetails)

 const stuBelt=studentBeltParts(T,neck.material,refEdge)
 stuBelt.visible=false
 pelvis.add(stuBelt)

 // Short-sleeve arm overlay groups attached to each side.upper
 const stuArmGeo=studentArmParts(T)
 const stuSleeveMat=makeToonMat(T,neck.material,'f5f7fc','b4bed4','ffffff',false,true)
 const stuCuffMat=makeToonMat(T,neck.material,'dce2f0','9aa6be','ffffff')
 const stuSleeves=actor.sides.map(side=>{
  const g=new T.Group()
  const sleeve=new T.Mesh(stuArmGeo.sleeve,stuSleeveMat)
  sleeve.add(new T.Mesh(stuArmGeo.sleeve,makeOutline(T,refEdge,.009)))
  const cuff=new T.Mesh(stuArmGeo.cuff,stuCuffMat)
  g.add(sleeve,cuff)
  g.visible=false
  side.upper.add(g)
  return g
 })

 const v=new T.Vector3(),w=new T.Vector3()
 function deform(geo,srcP,srcN,weights){
  const pos=geo.attributes.position,n=geo.attributes.normal
  for(let i=0;i<weights.length;i++){
   v.fromBufferAttribute(srcP,i);w.copy(v)
   v.y+=.014;v.applyQuaternion(pelvis.quaternion).add(pelvis.position)
   w.applyQuaternion(body.quaternion).add(body.position)
   v.lerp(w,weights[i]);pos.setXYZ(i,v.x,v.y,v.z)
   v.fromBufferAttribute(srcN,i);w.copy(v)
   v.applyQuaternion(pelvis.quaternion).lerp(w.applyQuaternion(body.quaternion),weights[i]).normalize()
   n.setXYZ(i,v.x,v.y,v.z)
  }
  pos.needsUpdate=n.needsUpdate=true
 }

 let active=null
 return id=>{
  const mode=outfits.some(o=>o[0]===id)?id:'original'
  if(mode!==active){
   active=mode
   // Reset athletic first (handles original & athletic cleanly)
   baseTraining(mode==='athletic')

   // Hide all extra outfit meshes first
   tankSkinMesh.visible=tankMesh.visible=tankWaist.visible=false
   stuShirtMesh.visible=stuTieMesh.visible=stuBodyDetails.visible=stuBelt.visible=false
   stuSleeves.forEach(s=>s.visible=false)

   // Restore pants, boots, skin, wrist/hand/leg decor to original defaults unless overridden
   restoreToon(pantsMat,origPants)
   restoreToon(bootMat,origBoot)
   origArms.forEach(a=>{
    a.wristDecor.forEach(o=>o.visible=true)
    a.handWraps.forEach(o=>o.visible=true)
    a.legDecor.forEach(o=>o.visible=true)
    a.shoeLaces.forEach(o=>o.visible=true)
   })

   if(mode==='original'){
    shirt.visible=true
    origBodyChildren.forEach(o=>o.visible=true)
    skinMats.forEach(s=>restoreToon(s.mat,s.orig))
    origArms.forEach(({side,uGeo,uMat,lGeo,lMat})=>{
     side.upper.geometry=side.upper.children[0].geometry=uGeo
     side.upper.material=uMat
     side.lower.geometry=side.lower.children[0].geometry=lGeo
     side.lower.material=lMat
    })
   }else if(mode==='athletic'){
    // baseTraining(true) already configured everything for athletic; ensure legacy neck patch stays hidden
    origBodyChildren.forEach(o=>o.visible=false)
   }else if(mode==='tanktop'){
    shirt.visible=false
    origBodyChildren.forEach(o=>o.visible=false)
    tankSkinMesh.visible=tankMesh.visible=tankWaist.visible=true
    skinMats.forEach(s=>applyToon(s.mat,s.warm))
    origArms.forEach(({side})=>{
     side.upper.geometry=side.upper.children[0].geometry=cleanUpperGeo
     side.upper.material=neck.material
     side.lower.geometry=side.lower.children[0].geometry=cleanLowerGeo
     side.lower.material=neck.material
    })
   }else if(mode==='student'){
    shirt.visible=false
    origBodyChildren.forEach(o=>o.visible=false)
    stuShirtMesh.visible=stuTieMesh.visible=stuBodyDetails.visible=stuBelt.visible=true
    stuSleeves.forEach(s=>s.visible=true)
    skinMats.forEach(s=>applyToon(s.mat,s.student))
    applyToon(pantsMat,['2c3142','161824','485068'])
    applyToon(bootMat,['2a252d','141118','595264'])
    origArms.forEach(({side,wristDecor,handWraps,legDecor,shoeLaces})=>{
     side.upper.geometry=side.upper.children[0].geometry=stuArmGeo.bare
     side.upper.material=neck.material
     side.lower.geometry=side.lower.children[0].geometry=cleanLowerGeo
     side.lower.material=neck.material
     wristDecor.forEach(o=>o.visible=false)
     handWraps.forEach(o=>o.visible=false)
     legDecor.forEach(o=>o.visible=false)
     shoeLaces.forEach(o=>o.visible=false)
    })
   }
  }

  // Per-frame skinning / deformation
  if(mode==='athletic')baseTraining(true)
  else if(mode==='tanktop'){
   deform(cleanTorso.g,cleanSrcP,cleanSrcN,cleanTorso.weights)
   deform(tank.g,tankSrcP,tankSrcN,tank.weights)
  }else if(mode==='student'){
   deform(stuShirt.g,stuSrcP,stuSrcN,stuShirt.weights)
   deform(stuTie.g,stuTieSrcP,stuTieSrcN,stuTie.weights)
  }
 }
}
