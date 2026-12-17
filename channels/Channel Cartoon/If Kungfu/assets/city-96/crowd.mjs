export const roles=['Cảnh sát','Dạo phố','Văn phòng','Y tế','Công trường','Thể thao','Cao niên','Học sinh']
export const builds=['Gầy','Mảnh','Cân đối','Vai rộng','Đậm','Tròn']
const colors='387874 b85239 354966 d79743 705579 477098 718052 a14655 846049 42615d 985a45 68728e'.split(' ')
const pick=(a,i)=>a[i%a.length]
export function profile(id){
 const r=(id-1)%8,i=Math.floor((id-1)/8),b=(i+2*r)%6,k=r===7
 const cm=(k?105:r===6?143:147)+((i*17+r*13+4)%12)*4+(id*7%3)
 return {id,code:'C'+String(id).padStart(3,'0'),r,i,b,role:roles[r],build:builds[b],cm}
}
// Daylight palette. Values in sRGB, converted to linear vertex colors for GLB and Three.js.
const citySwatches={
 '17273e':'484e68','243955':'63718b','344e70':'788ca4','84aacc':'bbcbd5','101927':'343446','111d30':'343247','314766':'647188',
 'd1da43':'d9ce87','e57428':'d8986b','218989':'85b2af','5580bb':'a4bacd','525fa8':'979cbd',
 '126f99':'749cb9','c7383b':'bc7873','193552':'657593','167874':'82a9a1','72459a':'a38db8','32446e':'7886a2',
 'f6f5ee':'fffaf6','231c29':'302337','202131':'373345','fff6dd':'fff6e8','fffdfa':'fff9ef','783b36':'804747'
}
function daylight(T,c,skin,hair){
 const color=new T.Color()
 if(citySwatches[c])return color.set('#'+citySwatches[c])
 color.set('#'+c).convertLinearToSRGB()
 const y=color.r*.27+color.g*.57+color.b*.16
 const natural=c===skin||c===hair
 const sat=natural?.84:.64, veil=natural?.085:.195
 color.setRGB(...color.toArray().map((v,j)=>
  (y+(v-y)*sat)*(1-veil)+veil*[.98,.933,.92][j]))
 return color.convertSRGBToLinear()
}
// A two-tone ramp with cool violet shadow, independent of exposure in the gallery.
function inkPaint(T){
 const paint=new T.MeshToonMaterial({vertexColors:true})
 paint.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 keyDir = normalize(mat3(viewMatrix) * vec3(-.56,.73,.62));
   float nd = dot(normal,keyDir);
   float blend = smoothstep(.035,.055,nd);
   vec3 base = diffuseColor.rgb;
   vec3 shade = base * vec3(.30,.315,.525) + vec3(.011,.008,.024);
   outgoingLight = mix(shade,base,blend);
   #include <opaque_fragment>
 `)
 }
 return paint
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

export const cycles={idle:{hz:.32,stride:0,stance:.62},walk:{hz:.95,stride:.99,stance:.61},run:{hz:1.49,stride:1.79,stance:.35}}
export function createActor(T,id=1,ink=true){
 const {r,i,b,cm,code}=profile(id),kid=r===7,old=r===6,f=(i+r+Math.floor(i/3))%2===0
 const root=new T.Group(),body=new T.Group(),head=new T.Group()
 root.name=code;body.name='Body';head.name='Head';root.add(body);body.add(head)
 const skin=pick(['edb682','d39772','f6ceb3','95593e','f8c2a2','e6a06e','734433','f5bfa1','f2bf9c'],i*5+r*2+2)
 const hair=old?pick(['e9dfce','aba7a1','696370'],i):pick(['39242a','e4b767','a44829','663a28','31232a','c68446','735139'],i+3*r)
 const main=pick(colors,i*5+r*3),trim=pick(['f4dfac','efb356','b0dad2','f6e8d6'],id+r),dark=pick(['263449','49313b','303c3b','463649','373142'],i+r),line='231c29',gold='e6aa4e'
 const H=cm/100,S=kid?.83:1,hh=(kid?.134:.145)+(b===5?.009:0),hw=hh*(.75+.03*b),neck=H-2*hh-.044*S
 const hip=H*((kid?.422:.47)+((id*5%7)-3)*.009),sh=neck-.057*S,L=sh-hip
 const w=[.145,.161,.18,.218,.217,.211][b]*S,bel=[.108,.125,.15,.158,.201,.24][b]*S,depth=bel*.79
 const pos=[],norm=[],col=[],index=[]
 function add(g,c,x,y,z,rx=0,ry=0,rz=0){
 g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
 let a=g.attributes,off=pos.length/3,v=daylight(T,c,skin,hair)
 pos.push(...a.position.array);norm.push(...a.normal.array)
 for(let j=0;j<a.position.count;j++)col.push(v.r,v.g,v.b)
 for(let j of g.index.array)index.push(off+j)
 g.dispose()
 }
 function ball(c,x,y,z,a,d,e,rot=0){add(new T.SphereGeometry(1,a===.017*S?6:12,a===.017*S?4:8).scale(a,d,e),c,x,y,z,0,0,rot)}
 function cone(c,x,y,z,a,d,h,ratio=.8,rot=0){add(new T.CylinderGeometry(a,d,h,16).scale(1,1,ratio),c,x,y,z,0,0,rot)}
 function box(c,x,y,z,a,d,e,rot=0){add(new T.BoxGeometry(a,d,e),c,x,y,z,0,0,rot)}
 function finish(parent){
 const g=new T.BufferGeometry()
 for(let [key,arr] of [['position',pos],['normal',norm],['color',col]]){g.setAttribute(key,new T.Float32BufferAttribute(arr,3));arr.length=0}
 g.setIndex(index);index.length=0
 const mesh=new T.Mesh(g,ink?inkPaint(T):new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
 parent.add(mesh)
 if(ink){let mat=new T.MeshBasicMaterial({color:0x302438,side:T.BackSide});mat.onBeforeCompile=s=>s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * 0.0041;');parent.add(new T.Mesh(g,mat))}
 }
 const cop=r===0,suit=r===2,med=r===3,work=r===4,sport=r===5,hood=(kid||r===1||sport)&&i%3===0
 const white='f6f5ee',navy='17273e',black='202131',silver='ccd7dd'
 const jacket=cop?pick(['243955','344e70','84aacc'],i):suit?pick(['34415a','4d3e4b','ad8060','28313e'],i):med?pick(['218989','5580bb','525fa8'],i):work?(i%2?'e57428':'d1da43'):sport?pick(['126f99','c7383b','193552','167874','72459a','32446e'],i):main
 const jeans=cop?navy:suit?jacket:med?jacket:work?'465164':sport?dark:pick(['43618a','394864','8ba8bc','443c42','b58d68'],i+r)
 const short=med||(!hood&&(r===1||sport||kid)&&i%3===1)||cop&&i%3===2
 const shorts=(sport||kid)&&i%2
 const foot=cop||suit?black:white
 const waist=hip+L*.15,wide=Math.max(.137*S,bel*1.03),bottom=hip+.017*S,span=sh-bottom
 const city=true,cuff=0,tint=c=>daylight(T,c,skin,hair)
 const edge=suit?white:cop?navy:work?silver:short?jacket:dark,boot=work?'744537':cop||suit?black:dark
  // Round profiles follow the deltoid, biceps, knee and calf instead of straight cylinders.
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 const sideParts=[],torso=new T.Group()
 torso.name='Torso';root.add(torso);torso.add(body);body.position.y=-hip
 const part=(name,parent=root)=>{const o=new T.Group();o.name=name;parent.add(o);return o}
 function profileMesh(rows,color,ratio=1){
  const g=new T.BufferGeometry(),v=[],ix=[],n=20
  for(const [j,[t,a,z=0]] of rows.entries())for(let k=0;k<n;k++){
   const u=k*2*Math.PI/n
   v.push(a*Math.cos(u),-t,z+a*ratio*Math.sin(u))
   if(j){const x=(j-1)*n+k,y=(j-1)*n+(k+1)%n;ix.push(x,y,x+n,y,y+n,x+n)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals()
  add(g,color,0,0,0)
 }
 const reach=hip-.056*S,armLen=Math.min(H*.342,Math.max(H*.292,L*1.10))
 const strideScale=reach/.76,leg=Math.max(.053*S,Math.min(.091*S,bel*.425))
 const space=Math.max(leg*1.07,.062*S),shoulder=w+.011*S
 const radius=S*(.055+.003*b),cuffR=city?.047*S:cuff*.85*S
 for(const s of [-1,1]){
  const tag=s===1?'Right_':'Left_'
  const thigh=part(tag+'thigh'),shin=part(tag+'shin'),shoe=part(tag+'shoe')
  const upper=part(tag+'upper'),lower=part(tag+'lower'),hand=part(tag+'hand')
  profileMesh([[-.16,.001],[-.10,leg*.8],[0,leg],[.17,leg*1.075],[.37,leg*1.045],[.63,leg*.948],[.83,leg*.84,.004],[.95,leg*.816,.006],[1,leg*.79,.006],[1.09,leg*.58],[1.15,.001]],jeans,1.095)
  if(shorts)profileMesh([[.78,leg*.91],[.84,leg*.95],[.97,leg*.96],[.995,leg*.955],[1,leg*.8]],jeans,1.13)
  finish(thigh)
  profileMesh([[-.14,.001],[-.09,leg*.56],[0,leg*.784,.006],[.105,leg*.80],[.26,leg*.86,-.008],[.39,leg*.848,-.011],[.60,leg*.73,-.009],[.83,leg*.59,-.003],[.96,leg*.57],[1.045,leg*.53],[1.07,.001]],shorts?skin:jeans,1.085)
  if(!city||shorts||work)profileMesh([[.48,leg*.84,-.01],[.505,leg*.86,-.01],[.53,leg*.85,-.01],[.84,leg*.67],[.985,leg*.65]],city?work?'724834':white:r===1?trim:line,1.14)
  finish(shin)
  const sw=Math.min(.062*S,space*.94)
  ball(boot,0,.002*S,.024*S,sw,.054*S,.112*S)
  ball(boot,0,-.01*S,.087*S,sw*.976,.039*S,.077*S)
  ball(foot,0,-.037*S,.039*S,sw*1.04,.019*S,.129*S)
  if(city&&!(cop||suit||work))for(let j=0;j<3;j++)box(white,0,(.054-j*.005)*S,(.05+.018*j)*S,.059*S,.007*S,.006*S)
  finish(shoe)
  const r0=radius
  profileMesh([[-.235,.001],[-.195,r0*.61],[-.115,r0*.97],[.02,r0*1.11],[.18,r0*1.07],[.34,r0*.99],[.55,r0*.962],[.71,r0*.89],[.93,r0*.795],[1.02,r0*.78],[1.13,r0*.52],[1.18,.001]],short?skin:jacket,1.06)
  if(short){
   profileMesh([[-.246,.001],[-.201,r0*.68],[-.11,r0*1.025],[.03,r0*1.17],[.26,r0*1.12],[.56,r0*1.045],[.68,r0*1.065],[.70,r0*.88]],jacket,1.07)
   profileMesh([[.595,r0*1.062],[.655,r0*1.086],[.683,r0*1.078]],edge,1.08)
  }
  finish(upper)
  const wr=short?.032*S:cuffR
  profileMesh([[-.175,.001],[-.112,r0*.508],[0,r0*.775],[.16,r0*.839],[.31,r0*.86],[.62,r0*.63+wr*.27],[.845,wr*1.036],[.98,wr],[1.03,wr*.88],[1.06,.001]],short?skin:jacket,1.065)
  if(!short)profileMesh([[.806,wr*1.115],[.84,wr*1.156],[.975,wr*1.12],[1,wr*1.07],[1.01,wr*.7]],edge,1.085)
  finish(lower)
  ball(skin,0,-.038*S,.004*S,.032*S,.062*S,.045*S)
  for(let j=0;j<4;j++){
   const l=[.032,.039,.041,.036][j]*S
   ball(skin,-s*.005*S,-.065*S-l*.45,(j-1.5)*.0185*S,.018*S,l,.012*S,-s*.18)
  }
  ball(skin,-s*.023*S,-.044*S,.036*S,.017*S,.036*S,.019*S,-s*.29)
  if(city&&suit&&!f&&s===1){
   box('70412c',.014,-.247,.014,.094,.211,.33)
   box('51322a',.014,-.124,.014,.029,.08,.105)
  }
  finish(hand)
  sideParts.push({s,thigh,shin,shoe,upper,lower,hand})
 }
 const pelvis=part('Pelvis')
 ball(jeans,0,-.012*S,0,space+leg*.94,.098*S,leg*1.21)
 finish(pelvis)
 if(cop)for(const s of [-1,1]){box(navy,s*shoulder,sh+.025,0,.093,.018,.074);ball(gold,s*shoulder,sh+.035,0,.012,.006,.012)}
 cone(skin,0,neck,0,.064*S,.072*S,.16*S,1)
 const waistY=waist
 function chest(y){
  const q=Math.max(0,Math.min(1,(sh-y)/(sh-waistY)))
  return w+(bel-w)*smooth(q)+S*(.007*Math.sin(Math.PI*q*2)-.003*Math.sin(Math.PI*q))
 }
 const torsoRows=[[-sh-.054*S,.066*S],[-sh-.043*S,w*.60],[-sh-.022*S,w*.855],[-sh-.008*S,w*.958]]
 for(let j=0;j<=20;j++){
  const y=sh-(sh-waistY)*j/20
  torsoRows.push([-y,chest(y)])
 }
 profileMesh(torsoRows,jacket,.81)
 cone(jacket,0,sh+.053*S,0,.067*S,.069*S,.003*S,.81)
 function band(c,y,h){let rad=y<waist?bel:chest(y);cone(c,0,y,0,rad+.005,rad+.006,h,.827)}
 // Curved panels on the front of clothing. Widths expressed in fractions of chest radius.
 function panel(c,t,u,x1,x2,x3=x1,x4=x2,lift=.004){
 const geo=new T.PlaneGeometry(1,1,10,10),v=geo.attributes.position
 for(let j=0;j<v.count;j++){
 const m=.5-v.getY(j),n=.5+v.getX(j),y=sh-(t+(u-t)*m)*span
 const rad=y>=waist?chest(y):bel+(wide-bel)*(waist-y)/(waist-bottom)
 const x=(x1*(1-m)+x3*m)*(1-n)+(x2*(1-m)+x4*m)*n
 v.setXYZ(j,rad*x,y,.81*rad*Math.sqrt(1-x*x)+lift)
 }
 geo.computeVertexNormals();add(geo,c,0,0,0)
 }
 if(cop){
 band(black,waist,.057);box(silver,0,waist,depth+.014,.056,.038,.014)
 for(let s of [-1,1])box(black,s*bel*.79,waist,.53*bel,.067,.088,.044)
 panel(navy,.086,.675,-.79,.79)
 panel('101927',.24,.406,-.68,.68,-.68,.68,.01)
 const letters=['75744','75557','44447','72227','74447','74747']
 const px=w*.046
 letters.forEach((letter,j)=>[...letter].forEach((row,k)=>{for(let h=0;h<3;h++)if(Number(row)&(4>>h)){
 let x=(4*j+h-11)*px,y=sh-span*.322+(2-k)*px
 let rad=chest(y)
 box(white,x,y,.81*Math.sqrt(rad*rad-x*x)+.014,px*1.015,px*1.015,.003)
 }}))
 for(let s of [-1,1]){panel('314766',.44,.62,s*.37-.24,s*.37+.24,s*.37-.24,s*.37+.24,.009)}
 ball(gold,w*.385,sh-span*.155,w*.76+.009,.026,.033,.009)
 }else if(suit||old){
 panel(white,0,old?.89:.61,-.48,.48,old?-.37:0,old?.37:.001)
 if(suit){panel(f?'c3884b':'ac3846',0,.465,-.07,.07,-.132,.132,.009);panel('212c43',.016,.56,.47,.72,.01,.072,.011);panel('212c43',.016,.56,-.72,-.47,-.072,-.01,.011)}

 }else if(work){
 for(let x of [-.51,.51])panel(silver,0,.92,x-.117,x+.117)
 band(silver,waist+.09,.047);band(silver,waist+.016,.04);panel(dark,0,.98,-.035,.035,-.035,.035,.015)
 }else if(med){
 panel(skin,0,.186,-.32,.32,0,.001)
 panel('205467',.245,.48,-.74,-.181);panel(white,.232,.385,-.673,-.209,-.673,-.209,.009)
 panel('37a4ae',.263,.302,-.61,-.293,-.61,-.293,.011)
 for(let s of [-1,1])panel(black,0,.314,s*.38-.03,s*.38+.03,s*.219-.03,s*.219+.03,.014)
 ball(silver,w*.216,sh-.313*span,w*.78+.02,.024,.024,.012)
 }else if(hood){
 ball(jacket,0,sh+.019*S,-.067,.172*S,.104*S,.126*S)
 for(let x of [-.19,.19])panel(white,0,.292,x-.024,x+.024)
 panel(dark,.582,.897,-.39,.39,-.71,.71)
 band(dark,bottom+.019,.039)
 }else{
 band(dark,sh+.008,.023)
 if(i%3===1){band(white,sh-.279*span,.061*S);band(trim,sh-.279*span-.049*S,.023*S)}
 else {panel(white,0,1,-.022,.022);panel(dark,.199,.393,.247,.697)}
 }
 if(sport){
 for(let s of [-1,1])for(let j=0;j<2;j++){
 const x=s*(.69+.105*j)
 panel(white,.031,.965,x-.029,x+.029,x-.029,x+.029,.013)
 }
 }
 finish(body)
 head.position.y=H-hh
 head.scale.set(hw,hh,hh*.91)
 ball(skin,0,0,0,1,1,.97)
 ball(skin,0,-.32,.145,.864,.671,.823)
 for(const s of [-1,1]){
 ball(skin,s*.958,-.145,0,.175,.245,.143)
 ball('b6664d',s*.988,-.147,.098,.098,.13,.061)
 ball('fff6dd',s*.36,-.115,.874,.201,.092,.055,s*(i%3-1)*.12)
 ball(line,s*.347,-.116,.923,.084,.091,.036)
 ball('fffdfa',s*.347-.022,-.085,.956,.025,.024,.012)
 ball(old?hair:line,s*.366,.055,.906,.239,old?.058:.036,.045,s*((i%5)-2)*.097)
 if(f)ball(gold,s*.979,-.38,.074,.051,.078,.05)
 if(old)ball('ad694e',s*.59,-.268,.745,.094,.014,.028,s*-.28)
 }
 ball(skin,0,-.295,.969,.093,.108,.108)
 ball('783b36',0,-.549,.914,.165,.023,.024)
 const cap=cop||work||((kid||sport||r===1)&&i%4===0)
 const style=(i+3*r)%6
 if(!old||i%4!==0){
 ball(hair,0,.31,-.115,1.043,.75,1.051)
 ball(hair,0,.051,-.394,1.017,.921,.733)
 for(let s of [-1,1])ball(hair,s*.845,.081,.377,.163,.448,.235,s*.17)
 if(f&&style!==1){
 ball(hair,0,-.48,-.721,1.032,style===2?.885:1.32,.62)
 for(let s of [-1,1])ball(hair,s*.899,-.434,-.071,.203,style===2?.665:1.132,.468,s*.082)
 }
 if(!cap){
 if(style===1||style===4)for(let j=0;j<9;j++)ball(hair,.233*(j-4),.871-.031*(j-4)**2,.291,.359,.393,.513)
 else if(style!==3){ball(hair,-.209,.637,.646,.837,.369,.436,.295);ball(hair,.689,.494,.566,.359,.261,.32,-.51)}
 }
 }
 if(!f&&!kid&&(old||i%3===0)){
 ball(hair,0,-.745,.48,.675,.336,.346)
 for(let s of [-1,1])ball(hair,s*.153,-.449,.931,.196,.056,.065,-s*.192)
 }
 if(old||suit&&i%2||r===1&&i===2){
 for(let s of [-1,1])add(new T.TorusGeometry(.264,.027,6,20),line,s*.368,-.11,.998)
 box(line,0,-.092,1.004,.234,.047,.046)
 for(let s of [-1,1])box(line,s*.648,-.087,.486,.048,.051,1.047,s*.03)
 }
 if(cap){
 const c=cop?navy:work?(i%2?'ffba24':white):dark
 ball(c,0,.577,-.023,1.132,.698,1.224)
 ball(c,0,.341,.885,1.036,.085,.878)
 if(work){cone(c,0,.358,0,1.243,1.26,.115,1.12);ball(c,0,.793,0,.173,.543,1.152)}
 if(cop){cone('111d30',0,.662,0,1.203,1.093,.53,1.088);ball(gold,0,.712,1.251,.198,.217,.053)}
 }
 finish(head)
 const rows=city?12:18,cols=city?36:52,geo=new T.BufferGeometry(),ix=[],colorsCloth=[]
 const pts=new T.BufferAttribute(new Float32Array((rows+1)*cols*3),3)
 for(let j=0;j<=rows;j++)for(let k=0;k<cols;k++){
  const a=j*cols+k,b=j*cols+(k+1)%cols
  if(j)ix.push(a-cols,b-cols,a,b-cols,b,a)
  const c=j>=rows-1&&!city?trim:j===rows&&hood?dark:jacket
  colorsCloth.push(...tint(c).toArray())
 }
 geo.setIndex(ix);geo.setAttribute('position',pts);geo.setAttribute('color',new T.Float32BufferAttribute(colorsCloth,3))
 const cloth=new T.Mesh(geo,ink?new T.MeshToonMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}))
 cloth.name='Hem';cloth.frustumCulled=false;body.add(cloth)
 const start=city?waist:sash,stop=city?hip-(suit?.114:.071)*S:hem
 const obstacles=[pelvis.children[0],...sideParts.flatMap(o=>[o.thigh.children[0],o.shin.children[0]])]
 function drape(h,knees,phi,step){
  const endRadius=Math.max(wide,space+leg+.011*S)
  const level=new T.Quaternion(),neutral=new T.Quaternion(),undo=torso.quaternion.clone().invert()
  const v=V()
  for(let j=0;j<=rows;j++)for(let k=0;k<cols;k++){
   const a=2*Math.PI*k/cols,x=Math.cos(a),z=Math.sin(a),q=j/rows
   const trail=q*q*step,fold=(.0036*Math.cos(9*a+.3*step*Math.sin(phi))+.0018*Math.cos(6*a))*q
   const knee=knees[0].z*(1-x)*.5+knees[1].z*(1+x)*.5
   const rad=bel+(endRadius-bel)*q+fold
   // Lift short shirts at the leading thigh, leaving long coats free to swing.
   const shortHem=1-smooth((hip-stop-.105*S)/(.16*S))
   const ease=shortHem*smooth((knee/reach-.13)/.30)*smooth((z+.26)/.98)
   const y=start+(stop-start)*q+1.12*(hip-stop)*ease*q*q+trail*S*(.008*Math.sin(2*phi-.82)+.006*Math.sin(3*a-phi)+.029*Math.abs(knee))
   // The waist follows the spine, the hanging hem settles under gravity.
   if(!k)level.slerpQuaternions(neutral,undo,smooth(q)*.97)
   v.set(x*rad+.011*trail*Math.sin(phi-1.8),y-hip,z*rad*.81+trail*(knee*(city?.06:.16)-.009*Math.sin(2*phi-.65))).applyQuaternion(level)
   pts.setXYZ(j*cols+k,v.x,v.y+hip,v.z)
  }
  fitFabric(T,cloth,root,obstacles,h,.023*S,0)
 }
 const spanPart=(o,a,b)=>{
  const d=b.clone().sub(a)
  o.position.copy(a);o.scale.y=d.length()
  o.quaternion.setFromUnitVectors(V(0,-1,0),d.normalize())
 }
 function pose(t,gait='idle',{travel=false}={}){
  const run=gait==='run',idle=gait==='idle',{hz,stride,stance}=cycles[gait]
  const phase=(t*hz)%1,phi=2*Math.PI*phase,step=idle?0:run?1:.63
  const sweep=stride*strideScale,turn=step*.129*Math.cos(phi+.12)
  const h=V((idle?.006:.03*strideScale)*Math.sin(phi-.34),hip-(idle?.007:run?.056:.04)*reach+(idle?.003:-.023*reach)*Math.cos(2*phi-.6),0)
  const feet=sideParts.map(({s})=>{
   const u=(phase+(s<0?.5:0))%1,q=Math.max(0,(u-stance)/(1-stance))
   const toe=run?.91:.56,heel=run?.075:.20
   const roll=idle?0:q>0?-toe+(toe+heel)*smooth((q-.13)/.81)-.13*Math.sin(q*Math.PI):heel*(1-smooth(u/.105))-toe*smooth((u-stance*.58)/(stance*.42))
   const z=idle?.016*s:sweep*(stance*.5-u+smooth(q))
   const lift=idle?0:(run?.37:.108)*reach*Math.sin(Math.PI*q)**1.6*(1+.36*Math.cos(Math.PI*q))
   const a=Math.sin(roll),c=Math.cos(roll)
   const ground=Math.max(.037*c-.039*a+Math.hypot(.019*c,.129*a),-.002*c-.024*a+Math.hypot(.054*c,.112*a),.01*c-.087*a+Math.hypot(.039*c,.077*a))
   const foot=V(s*space*1.08,ground*S+lift,z),joint=V(s*space,0,s*space*Math.sin(turn))
   const maxY=foot.y+Math.sqrt(Math.max(0,(reach*.998)**2-(foot.x-joint.x-h.x)**2-(z-joint.z)**2))
   const d=h.y-maxY;h.y-=(d+Math.hypot(d,.004))*.5
   return {foot,joint,roll}
  })
  root.position.z=travel?t*hz*sweep:0
  pelvis.position.copy(h);pelvis.rotation.y=-turn
  torso.position.copy(h);torso.rotation.set((old?.094:.014)+(run?.157:idle?0:.039)+.007*Math.cos(2*phi),turn,-.019*Math.sin(phi-.55),'YXZ')
  head.rotation.set(-torso.rotation.x*.72+.014*Math.sin(2*phi),-turn*.67+(idle?.106:.022)*Math.sin(phi),.013*Math.sin(phi-.46))
  const knees=[]
  sideParts.forEach(({s,thigh,shin,shoe,upper,lower,hand},i)=>{
   const {foot,joint,roll}=feet[i],a=joint.add(h),d=foot.clone().sub(a)
   const bend=Math.sqrt(Math.max(0,reach**2-d.lengthSq()))*.5
   const knee=a.clone().lerp(foot,.5).addScaledVector(V(0,d.z,-d.y).normalize(),bend)
   knees.push(knee)
   spanPart(thigh,a,knee);spanPart(shin,knee,foot)
   shoe.position.copy(foot);shoe.rotation.set(-roll,s*.062,0,'YXZ')
   const shoulderPt=V(s*shoulder,L-.045*S,0).applyQuaternion(torso.quaternion).add(h)
   const swing=-s*Math.cos(phi-.13),alpha=(run?-.56:-.135)+step*.676*swing+.015*Math.sin(phi+.3)
   const beta=alpha+(run?1.33:.299)+step*.154*swing+.031*Math.sin(phi-.65)
   const spread=Math.max(.036*S,Math.max(bel,wide)-shoulder+.047*S)
   const elbow=shoulderPt.clone().add(V(s*spread,-armLen*.49*Math.cos(alpha),armLen*.49*Math.sin(alpha)))
   const wrist=elbow.clone().add(V(s*(run?-.013:.02)*S,-armLen*.49*Math.cos(beta),armLen*.49*Math.sin(beta)))
   spanPart(upper,shoulderPt,elbow);spanPart(lower,elbow,wrist)
   hand.position.copy(wrist);hand.rotation.set(-beta*.75+.054*Math.cos(phi-.67),s*.22,-s*.115)
  })
  drape(h,knees,phi,step)
  return {hip:h,knees,feet,phase,distance:sweep*t*hz}
 }
 pose(0)
 return {root,body,head,pose,cloth,sideParts,pelvis}
}
