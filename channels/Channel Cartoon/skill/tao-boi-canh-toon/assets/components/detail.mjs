// Local-space bind pose. A shared skeleton bends both wood and foliage.
// Blending between adjacent branches keeps the crown continuous at sector boundaries.
export function grow(k,root,opts,skip=[]) {
 const {T}=k, name=root.name, palm=name==='PalmTree', pine=name==='PineTree', willow=name==='WillowTree'
 const short=['GrassPatch','Bush','FlowerBed'].includes(name)
 const rnd=k.rng(opts.seed??341), tau=Math.PI*2, clamp=x=>Math.min(1,Math.max(0,x))
 const bones=[], joint=(parent,id,x,y,z)=>{
  const b=new T.Bone(); b.name=name+'_'+id; parent.add(b); b.position.set(x,y,z); bones.push(b); return b
 }
 const base=joint(root,'Root',0,0,0), trunk=joint(base,'Stem',0,short?.04:.6,0)
 const h=palm?5.2:short?.12:pine?1:willow?2.75:2.28
 const n=palm?12:10, bx=palm?.78:0
 for(let i=0;i<n;i++){
  const a=i*tau/n
  const arm=joint(trunk,'Branch_'+i,bx,h-trunk.position.y,0)
  const r=short?.24:palm?1.32:1
  joint(arm,'Tip_'+i,r*Math.cos(a),short?.25:palm?.34:pine?.05:.88,r*Math.sin(a))
 }
 root.updateMatrixWorld(true)
 const rig=new T.Skeleton(bones), parts=[]
 root.traverse(m=>{if(m.isMesh&&!m.userData.edge&&!skip.some(s=>s.m===m))parts.push(m)})
 const pos=[],norm=[],idx=[],col=[],ids=[],weights=[]
 const p=new T.Vector3(),v=new T.Vector3(), light=new T.Vector3(.42,.74,.52).normalize()
 for(const m of parts){
  const g=m.geometry.clone().applyMatrix4(m.matrixWorld), u=m.material.uniforms
  const start=pos.length/3, b=u?.base.value||m.material.color
  const wood=b.r>b.g && b.g<.23
  for(let i=0;i<g.attributes.position.count;i++){
   p.fromBufferAttribute(g.attributes.position,i);v.fromBufferAttribute(g.attributes.normal,i)
   const {x,y,z}=p, r=Math.hypot(x-bx,z), a=(Math.atan2(z,x-bx)/tau+1)*n
   const s=Math.floor(a), f=a-s, i1=2+2*(s%n),i2=2+2*((s+1)%n)
   const pendant=willow&&m.userData.curtain
   const bend=clamp((y-(short?.02:.35))/(short?.42:1.7))
   const mix=clamp((r-(short?.03:.16))/(short?.38:.84))*clamp((y-h+.35)*2)
   const tip=pendant?clamp((3.5-y)/1.7):clamp((r-(short?.18:.83))/(short?.45:1.05))
   if(short&&y<.125){ids.push(0,1,0,0);weights.push(1-y*y,y*y,0,0)}
   else if(pendant){ids.push(i1,i1+1,i2,i2+1);weights.push((1-f)*(1-tip),(1-f)*tip,f*(1-tip),f*tip)}
   else if(bend<1&&mix===0){ids.push(0,1,0,0);weights.push(1-bend,bend,0,0)}
   else if(mix<1){ids.push(1,i1,i2,0);weights.push(1-mix,mix*(1-f),mix*f,0)}
   else {ids.push(i1,i1+1,i2,i2+1);weights.push((1-f)*(1-tip),(1-f)*tip,f*(1-tip),f*tip)}
   pos.push(x,y,z);norm.push(v.x,v.y,v.z)
   const noise=k.noise3(x*4,y*5,z*4)
   const d=v.dot(light), lum=wood ? .54+.26*Math.sin(26*Math.atan2(z,x)+2*k.fbm3(5*x,y*2,z*5))+.35*noise :
    .45+.38*noise+.33*clamp(short?y:(y-2.8)*.68)+.19*clamp(r-1)
   const c=b.clone().lerp(u.shade.value,clamp(.46-d)*.74).lerp(u.hi.value,clamp(d-.58)*.73).multiplyScalar(lum)
   col.push(c.r,c.g,c.b)
  }
  for(let j=0;j<(g.index?.count??g.attributes.position.count);j++)idx.push(start+(g.index?g.index.getX(j):j))
  m.removeFromParent()
 }
 const geo=new T.BufferGeometry()
 for(const [key,data] of Object.entries({position:pos,normal:norm,color:col,skinWeight:weights}))
  geo.setAttribute(key,new T.Float32BufferAttribute(data,key==='skinWeight'?4:3))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));geo.setIndex(idx)
 const mesh=new T.SkinnedMesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name=name+'_Skin';root.add(mesh);mesh.bind(rig);mesh.frustumCulled=false
 const phase=rnd()*tau
 return t=>{
  const q=t*tau/8, w=opts.wind??1, gust=w*(.72*Math.sin(2*q+phase)+.28*Math.sin(5*q+phase))
  trunk.rotation.z=-gust*(short?.088:.018)
  trunk.rotation.x=.006*w*Math.cos(q*3+phase)
  for(let i=0;i<n;i++){
   const a=i*tau/n, arm=bones[2+i*2], tip=bones[3+i*2]
   arm.rotation.z=-(gust*.6+w*.4*Math.sin(3*q-a+phase))*(short?.076:.035)
   arm.rotation.x=.021*w*Math.cos(4*q+a)
   tip.rotation.z=-(willow?.083:.043)*w*(Math.sin(2*q+phase-.62)+.36*Math.sin(7*q-a))
   tip.rotation.x=.035*w*Math.sin(5*q+a-.8)
  }
 }
}

// Multi-layer crisscrossing real leaf sprays (ZERO blobby sphere cores! Wide lush 3-tone layers: deep shaded interior -> mid tangle -> sunlit outer tips!)
export function sprays(k, parent, lobes, opts) {
 const rand = k.rng((opts.seed ?? 21) + lobes[0][7]), small = parent.name === 'Bush', scale = small ? .76 : 1.18
 const bark = k.toon('674534', '392a29', 'a7724a')
 for (const [x, y, z, rx, ry, rz, m] of lobes) {
  const baseC = m.uniforms?.base?.value || k.C('6ca86c')
  const deepHex = baseC.clone().multiplyScalar(0.58).getHexString()
  const deepShade = baseC.clone().multiplyScalar(0.36).getHexString()
  const sunHex = baseC.clone().lerp(k.C('f8f6b4'), 0.28).getHexString()
  const sunShade = baseC.clone().lerp(k.C('9ab46a'), 0.22).multiplyScalar(0.72).getHexString()
  const mDeep = k.toon(deepHex, deepShade, baseC.getHexString(), { side: k.T.DoubleSide, raw: true })
  const mSun = k.toon(sunHex, sunShade, 'ffffff', { side: k.T.DoubleSide, raw: true })

  const leavesDeep = [], leavesMid = [], leavesSun = []
  if (!small) k.branch(parent, [[0, -.52, 0], [x * .50, y * .62 - .16, z * .56], [x, y, z]], .095, .035, bark, 0, 7, 6)
  const nodes = small ? 42 : 64
  for (let j = 0; j < nodes; j++) {
   const a = j * 2.39996, dy = 1 - (j + .5) / (nodes * 0.5), r = Math.sqrt(Math.max(0.01, 1 - dy * dy))
   const dx = r * Math.cos(a), dz = r * Math.sin(a)
   const band = j % 3 // 0: deep interior core, 1: dense mid canopy, 2: sunlit outer tips
   const d = band === 0 ? (.26 + rand() * .34) : band === 1 ? (.60 + rand() * .34) : (.88 + rand() * .36)
   const X = x + rx * dx * d, Y = y + ry * dy * d, Z = z + rz * dz * d
   if (!small && j < 28) k.branch(parent, [[x, y, z], [x + dx * rx * .48, y + dy * ry * .35 - .08, z + dz * rz * .44], [X, Y, Z]], .042, .010, bark, 0, 4, 4)
   const perNode = band === 0 ? 6 : 7
   for (let l = 0; l < perNode; l++) {
    const len = (band === 0 ? .38 + rand() * .24 : .28 + rand() * .22) * scale
    const g = k.leafBladeGeo(len, len * (.54 + rand() * .34), .36, .028 * scale, 3, .72)
    g.rotateX(.52 + rand() * 1.65)
    g.rotateY(Math.PI / 2 - a + (l - 3) * .88 + (rand() - .5) * .5)
    g.rotateZ((rand() - .5) * 1.1)
    g.translate(X + (rand() - .5) * .22 * scale, Y + (rand() - .5) * .18 * scale, Z + (rand() - .5) * .22 * scale)
    if (band === 0 || (dy < -0.35 && rand() < 0.65)) leavesDeep.push(g)
    else if (band === 2 && (dy > -0.1 || rand() < 0.55)) leavesSun.push(g)
    else leavesMid.push(g)
   }
  }
  if (leavesDeep.length) k.mesh(parent, k.mergeGeos(leavesDeep), mDeep, 0)
  if (leavesMid.length) k.mesh(parent, k.mergeGeos(leavesMid), m, 0)
  if (leavesSun.length) k.mesh(parent, k.mergeGeos(leavesSun), mSun, 0)
 }
}

// Store terrain bands in vertex colors so the snow line and mineral seams survive GLB export.
export function geology(k,root){
 const {T}=k, alpine=root.name.startsWith('Mountain')
 root.traverse(o=>{
  if(!o.isMesh||o.userData.edge)return
  const g=o.geometry
  if(!g.userData.stone&&!g.userData.peak)return
  const {position:p,normal:n}=g.attributes, colors=[]
  g.computeBoundingBox()
  const H=g.boundingBox.max.y, light=new T.Vector3(.63,.68,.36).normalize(), N=new T.Vector3()
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=y/H
   N.fromBufferAttribute(n,i)
   const noise=k.fbm3(x*3,y*2,z*3), grain=k.noise3(x*19,y*24,z*19)
   const band=Math.sin(31*h+x*5+noise*3), slope=Math.max(0,N.y)
   const c=k.C('626982').lerp(k.C('afa89e'),.42+.27*band+noise*.37)
   if(alpine){
    c.lerp(k.C('356658').lerp(k.C('94b969'),slope*.83+noise*.3),T.MathUtils.smoothstep(.24-h+.19*slope+.15*noise,0,.18))
    c.lerp(k.C('ecf6ff'),T.MathUtils.smoothstep(h+.26*slope+.12*noise,.71,.78))
   }else{
    c.lerp(k.C('d7c8af'),T.MathUtils.smoothstep(band,.87,1)*.45)
    if(root.name!=='RockSmall')c.lerp(k.C('7eaa46'),T.MathUtils.smoothstep(h*.45+slope*.51+noise*.43,.56,.76))
   }
   const sun=N.dot(light)
   c.multiplyScalar((.5+.25*grain+.49*Math.max(0,sun))*(.75+.25*T.MathUtils.smoothstep(h,-.3,.38)))
   if(sun<0)c.lerp(k.C('454d70'),.15)
   colors.push(c.r,c.g,c.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 })
}
