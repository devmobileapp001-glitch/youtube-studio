import {moves,rig,sample} from '../motion.mjs'
import {exercises,groundApply} from './ground.mjs'
import {reactions,reactionApply} from './reactions.mjs'
// Six phrases per form. The two numbers after each phrase are the next
// stance center on the XZ plane. Negative IDs mirror the hand technique.
const scores=[
 ['Boxing','Ép góc và phản đòn',28,.39,[
  ['Thăm dò',.31,0,28,28,29,37,30,29],
  ['Cắt góc trái',.48,-.3,34,29,38,35,30,36],
  ['Luồn và đánh sườn',.17,-.39,37,32,30,29,35,33],
  ['Lùi né',-.19,-.18,39,28,40,29,38,31],
  ['Áp sát',-.28,.2,34,32,30,35,33,29],
  ['Dứt điểm',0,0,36,28,29,30,32,31]]],
 ['Taekwondo','Liên hoàn cước',47,.48,[
  ['Thăm dò tầm chân',.28,0,53,47,61,50,51,48],
  ['Đổi tầng',.44,-.29,61,51,48,53,52,49],
  ['Mở hông',.08,-.42,50,49,57,61,55,56],
  ['Đánh chặn',-.25,-.24,53,61,47,54,51,50],
  ['Đổi quỹ đạo',-.32,.12,56,55,49,57,48,52],
  ['Thu và bật',0,0,61,47,48,51,49,54]]],
 ['Karate','Đỡ, phản công và chuyển tấn',62,.48,[
  ['Mở đường',.34,0,65,62,67,63,66,64],
  ['Đổi tay',.45,.32,68,71,69,70,73,63],
  ['Cận chiến',.07,.41,67,72,75,65,74,64],
  ['Chặn và xuyên',-.28,.17,66,63,68,72,69,70],
  ['Phản công',-.36,-.2,73,71,65,62,67,75],
  ['Khóa thế',0,0,69,70,66,64,72,63]]],
 ['Judo','Phá thăng bằng và vào đòn',79,.61,[
  ['Giành tay áo',.19,-.17,79,80,81,86,82,85],
  ['Kéo và xoay vai',.31,.12,79,90,80,83,81,88],
  ['Đổi điểm tựa',.09,.35,82,79,80,87,81,84],
  ['Quét ngang',-.21,.21,90,86,79,88,80,85],
  ['Vào hông',-.27,-.12,79,81,84,82,80,89],
  ['Nối đòn chân',0,0,90,87,86,81,83,89]]],
 ['Thái Cực Quyền','Nhu hóa · Vân thủ và chuyển tấn',91,1.14,[
  ['Khởi thế',.12,-.24,91,92,93,94,95,96],
  ['Bằng, lữ, tễ, án',.35,-.11,97,98,99,100,102,94],
  ['Tỏa sang phải',.34,.21,-92,-93,-94,-95,-96,-102],
  ['Hạ thế',.04,.35,104,103,105,106,97,98],
  ['Chuyển trọng tâm',-.22,.15,-99,-100,-104,-103,-105,-106],
  ['Thu thế',0,0,96,97,98,99,100,107]]],
 ['Vịnh Xuân Quyền','Giữ trung tuyến',108,.32,[
  ['Lập cầu',.19,0,109,115,111,112,108,-108],
  ['Chuyển thủ',.34,-.14,110,109,117,113,118,120],
  ['Áp sát',.4,.08,114,119,126,108,-108,116],
  ['Đổi bên',.19,.21,-110,-109,-111,-112,-117,-120],
  ['Kéo và đánh',-.04,.17,123,113,118,121,116,126],
  ['Liên hoàn',0,0,124,119,108,-108,108,116]]]
]
const copyPose=p=>({...p,a:[...p.a],b:[...p.b],l:[...p.l],r:[...p.r]})
function flip(p){
 ;[p.l,p.r]=[p.r,p.l]
 ;[p.a,p.b]=[p.b,p.a]
 for(const foot of [p.a,p.b]){foot[2]*=-1;foot[3]*=-1}
 for(const k of ['roll','bank','gaze','turn','look','z'])p[k]*=-1
}
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
const handDistance=(a,b)=>Math.max(...['l','r'].map(k=>Math.hypot(...a[k].slice(0,3).map((v,j)=>v-b[k][j]))))
const footDistance=(a,b)=>Math.max(...['a','b'].map(k=>Math.hypot(...a[k].slice(0,3).map((v,j)=>v-b[k][j]))))
// Right-leg jumping reverse hook. The heel travels across the line of
// attack before knee flexion accelerates it back toward the hamstring.
function reverseHook(){
 const origin=moves[46].keys[0].p,keys=[{t:0,p:copyPose(origin),hold:0}],actions=[]
 const start=.602,duration=.856,end=start+duration,peak=start+.656*duration
 const name='Bay xoay móc sau 360°'
 function pose(t,phrase,label,param,angles){
  const prev=actions.at(-1),step=phrase!==prev?.phrase
  const section=(prev?.section||0)+(step?1:0)
  const p=Object.assign(copyPose(origin),param)
  const hit=t===peak
  if(angles){
   p.angles=angles.map(a=>a*Math.PI/180)
   p.drive=hit?1:0;p.flight=1
  }
  actions.push({n:actions.length+1,section,phrase,start:keys.at(-1).t,peak:t,end:t,code:'TK01',name:label,step})
  keys.push({t,p,hold:0,leg:angles?1:0,hit})
 }
 const air=f=>start+duration*f
 pose(.17,'Lấy đà','Vào thế thủ',{turn:-.35,y:1.01})
 pose(.437,'Lấy đà','Chùng gối, vặn vai',{turn:.21,y:.753,lean:.31,pitch:.12,gaze:-.46,
  l:[.13,-.22,.57,.89,.5,0,0],r:[.37,-.18,.62,.94,.38,0,0]})
 const spring={turn:-.56,y:1.091,lean:.034,pitch:.045,gaze:-1.02}
 pose(start,'Lấy đà','Bật khỏi sàn',spring)
 const fold={turn:-.59,y:1.072,lean:-.145,bank:-.09,gaze:-1.49,pitch:.05,
  l:[.45,.076,.364,.94,.49,.14,0],r:[.39,.02,.343,.94,.51,.12,0]}
 pose(air(.285),'Xoay trên không','Co chân, quay lưng',fold,[0,11,25,113,41,0])
 pose(air(.445),'Xoay trên không','Nhìn qua vai, mở hông',{...fold,r:[.079,-.111,.612,.85,.59,.07,0],turn:.12,lean:-.33,bank:-.173,gaze:-1.21},[19,22,53,93,27,0])
 const sweep={...fold,lean:-.52,bank:-.224,turn:.58,gaze:-.58,pitch:.08,
  l:[.25,.023,.65,.84,.6,.33,0],r:[-.311,-.235,.732,.77,.85,.1,0]}
 pose(air(.562),'Quét gót','Duỗi chân sang bên',sweep,[26,33,75,32,5,0])
 pose(peak,'Quét gót','Gót chân quét qua mục tiêu',{...sweep,turn:.69,lean:-.566,gaze:-.316},[29,68,83,12,1,0])
 pose(air(.754),'Quét gót','Gập gối móc về',{...sweep,turn:.51,gaze:-.09,lean:-.406},[21,78,79,77,12,0])
 pose(air(.836),'Tiếp đất','Thu chân về hông',{...fold,turn:.036,gaze:0,r:[.026,-.275,.62,.81,.61,.07,0]},[1,43,54,112,28,0])
 pose(end,'Tiếp đất','Hạ hai chân',{...spring,turn:-.35,gaze:.045})
 pose(end+.178,'Tiếp đất','Chùng gối hãm lực',{y:.735,lean:.304,bank:-.07,turn:-.54,pitch:.13,
  l:[.386,-.072,.608,.8,.58,.1,0],r:[.31,-.16,.65,.89,.74,.1,0]})
 pose(end+.51,'Hồi thế','Trở về thế thủ',{})
 pose(end+.78,'Hồi thế','Giữ thăng bằng',{})
 return {id:'TK01',solo:true,group:'Cước xoay',name,style:47,leg:1,sequence:true,duration:keys.at(-1).t,
  actions,keys,travel:[],leaps:[{start,end,peak,spin:-1,reverse:true,title:name}]}
}
const signature=reverseHook()
// Alternating empty steps. Coordinates are ankle landing points, followed
// by the outward bow of the path and optional knee lift.
function silkSteps(actions,origin){
 const plan=[
  [-1,.04,-.51,.12,-.07],[1,-.16,.136,.14,-.066],[-1,.398,-.375,.06,-.15],
  [1,.07,.213,.05,.13],[-1,.54,-.282,.096,-.076],[1,.13,.421,.168,.032],
  [-1,.56,-.172,.11,-.106],null,null,null,[1,.286,.61,.19,.037],[-1,.314,-.173,.03,-.14],
  [1,.43,.535,.12,.12],[-1,-.044,-.14,.042,-.185],[1,.228,.422,.069,.14],
  [1,.524,.457,.045,.167],[-1,-.08,-.005,.149,-.046],[1,.085,.783,.155,.07],
  [-1,-.041,-.248,.15,-.04],[1,.35,.09,.105,.02,.69],[1,.188,.398,.122,.051],
  [-1,.411,-.171,.058,-.158],[1,-.12,.403,.14,.064],null,
  [-1,-.37,-.201,.079,-.161],[1,.148,.39,.055,.119],[-1,-.286,-.572,.158,-.015],
  [-1,.452,.025,.076,-.025,.69],[-1,-.212,-.217,.14,-.017],[1,.206,.328,.096,.051],
  [-1,-.191,-.39,.11,-.069],[-1,.36,-.247,.053,-.172],[1,-.334,.319,.05,.133],
  null,null,[-1,0,-.32,.043,-.121]
 ]
 let from={a:origin.a.slice(),b:origin.b.slice()}
 for(const [i,a] of actions.entries()){
  const [side,x,z,bx=0,bz=0,lift=.097]=plan[i]||[0]
  const to={...from}
  if(side)to[side<0?'a':'b']=[x,0,z,side*.18,0]
  if(i===34)to.b=origin.b.slice()
  const moving=i===34?1:side
  a.stepPath={from,to,side:moving,arc:i===34?[.022,.139]:[bx,bz],lift:moving?lift:0}
  if(lift>.5)to[side<0?'a':'b']=[x,lift,z,0,-.94]
  if(a.code==='DP096')a.peak=(a.start+a.end)/2
  from=to
 }
}
function compile([group,name,style,step,phrases],index){
 const origin=moves[style-1].keys[0].p
 const keys=[{t:0,p:copyPose(origin),hold:0,hit:false}],actions=[],travel=[]
 const tai=style===91,tkd=style===47,judo=style===79,box=style===28,wing=style===108
 let x=0,z=0,t=0
 function place(p,seconds,hit=false,leg=0,rest=0){
  const a=keys.at(-1),q=a.p
  const hold=rest+(a.hit?(tkd?.057:tai?0:judo?.043:.036):0)
  const span=Math.max(seconds,handDistance(p,q)/(tai?(hit?2.94:1.77):wing?(hit?6.65:4.64):box?4.9:4.35),Math.abs((p.base||0)-(q.base||0))/4.3,Math.abs(p.turn-q.turn)/6.15)
  const dt=leg||a.leg?span:Math.max(span,footDistance(p,q)/(tai?1.2:2.16))
  t+=dt+hold
  keys.push({p,t,hold,hit,leg})
 }
 function guard(k,strength){
  const p=copyPose(origin),last=keys.at(-1).p
  const mix=(v,w)=>v+(w-v)*strength
  for(const key of ['l','r'])p[key]=p[key].map((v,j)=>mix(v,last[key][j]))
  for(const key of ['bank','turn','pitch','lean','roll','gaze'])p[key]=mix(p[key],last[key])
  p.y-=.035;p.turn+=.046*Math.sin(k*2.34)
  return p
 }
 // Start from two planted feet. Tuck the non-striking leg in flight,
 // extend at the target, fold back and absorb the landing with both knees.
 const leaps=[]
 function aerial(id,title,spin,duration){
  const path=moves[id-1].keys.filter(k=>k.p.angles)
  const load=copyPose(origin)
  Object.assign(load,{y:.76,lean:.31,turn:spin>0?-.82:spin<0?.24:-.38,pitch:.16})
  load.l=[.24,-.27,.67,.88,.52,.12,0];load.r=[.08,-.32,.54,.86,.42,0,0]
  place(load,.29)
  const launch=copyPose(origin)
  Object.assign(launch,{y:1.07,lean:.04,turn:-.17})
  place(launch,.163)
  const start=t
  function mark(p,f,hit=false){
   t=start+duration*f
   keys.push({p,t,hold:0,hit,leg:1})
  }
  const fold=copyPose(path[0].p),strike=copyPose(path[1].p)
  fold.l=[.439,.095,.329,.97,.35,.06,0];fold.r=[.385,.025,.318,.97,.38,.04,0]
  strike.l=[.403,.092,.47,.92,.56,.12,0]
  strike.r=[-.34,-.18,.75,.77,.71,.09,0]
  strike.lean=id===52?-.23:-.39
  fold.turn*=.63
  mark(fold,.34)
  mark(strike,spin?.604:.505,true)
  const peak=t
  if(id===57)mark(copyPose(path[2].p),.72)
  mark(copyPose(path.at(-1).p),id===57?.805:.768)
  mark(copyPose(launch),1)
  leaps.push({start,peak,end:t,spin,title})
  const land=copyPose(origin)
  Object.assign(land,{y:.762,lean:.284,bank:-.086,turn:-.26})
  land.l=[.34,-.13,.714,.72,.62,0,0];land.r=[.35,-.16,.635,.81,.56,0,0]
  place(land,.174)
  place(copyPose(origin),.254)
  return peak
 }
 for(const [section,[phrase,dx,dz,...ids]] of phrases.entries()){
  for(const [j,num] of ids.entries()){
   const id=Math.abs(num),src=moves[id-1],entry=t
   const tempo=[1,.93,.99,.88,1.05,.94][(section+j)%6]
   if(j===0){
    // Lead foot sets the new line, trailing foot gathers. Both anchors
    // remain fixed from the end of the step until the next traveling beat.
    if(section>0)place(guard(section,.33),tai?.75:judo?.45:tkd?.26:.21)
    const start=t
    const g=guard(section,.25)
    g.z+=Math.sign(dz-z)*.041;g.y-=.029;g.lean+=.043
    if(tai||wing){g.l[0]+=.06;g.r[1]+=.068}
    place(g,step)
    travel.push({start,end:t,x,z,dx,dz,lead:Math.abs(dx-x)>Math.abs(dz-z)?(dx>x?-1:1):(dz>z?1:-1)})
    x=dx;z=dz
   }
   const n=actions.length+1
   const trick=tkd&&({
    12:[52,'Bật nhảy đá tống cao',0,.66],
    18:[48,'Tornado • bay xoay 360° đá vòng',1,.81],
    30:[49,'Bay xoay 360° đạp ngang',-1,.77],
    24:[57,'Bay xoay 360° móc gót',-1,.845]
   })[n]
   if(tkd&&n===36){
    place(copyPose(origin),.305)
    const offset=t,l=signature.leaps[0]
    for(const k of signature.keys.slice(1))keys.push({...k,t:offset+k.t})
    const leap={...l,start:offset+l.start,peak:offset+l.peak,end:offset+l.end}
    leaps.push(leap)
    t=keys.at(-1).t
    actions.push({n,section:section+1,phrase,start:entry,peak:leap.peak,end:t,code:signature.id,name:signature.name,step:false,airborne:true})
    continue
   }
   if(trick){
    if(keys.at(-1).leg)place(guard(j,.32),.295)
    const peak=aerial(...trick)
    actions.push({n,section:section+1,phrase,start:entry,peak,end:t,code:'DP0'+trick[0],name:trick[1],step:false,airborne:true})
    continue
   }
   const K=src.keys
   let core=K.slice(1,-1)
   // Drop static holds, retaining the snap and the real chamber. Avoid
   // returning to the idle pose between consecutive techniques.
   if(style===62||wing&&id<=121)core=core.slice(0,2)
   if(tai&&[98,99].includes(id)&&handDistance(keys.at(-1).p,core[0].p)<.09)core=core.slice(1)
   if(id===28)core=core.slice(0,1)
   if(id===36||id===37)core=core.slice(0,1)
   if(tkd){
    core=core.filter(k=>k.p.angles)
    const last=keys.at(-1)
    const chain=last.leg===src.leg && src.leg===1 && j%3===1 && id!==53
    if(last.leg&&!chain)place(guard(j,.38),.282)
    if(chain&&last.p.angles&&core.length>=3&&Math.abs(last.p.angles[2]-core[0].p.angles[2])<.25)core=core.slice(1)
   }
   if(judo&&(keys.at(-1).p.base||keys.at(-1).p.b[1]>.15))place(guard(j,.45),.405)
   if(wing&&keys.at(-1).leg)place(guard(j,.48),.27)
   if(box&&id===28&&keys.at(-1).p.l[0]>.73)place(guard(j,.12),.127)
   const variation=wing&&({
    4:['Phục thủ • ép cầu thấp',[.551,-.238,.418,.13,.39,1.47,-.63],[.362,.115,.46,.04,.48,.21,.65]],
    8:['Than thủ • mở cầu chéo',[.663,.157,.652,.04,.28,-1.45,0],[.17,-.251,.442,.28,.41,.22,0]],
    11:['Lạp đả • kéo về hông',[-.112,-.305,.535,.96,.56,.2,0],[.867,.043,.124,1,.13,0,0]],
    13:['Canh thủ • gạt chéo thấp',[.41,-.541,.726,.06,.39,.41,0],[.522,.131,.317,.05,.44,.28,.74]],
    18:['Song chưởng • trên dưới',[.745,.295,.46,.05,.26,.17,1.09],[.732,-.394,.363,.05,.31,.06,.96]],
    21:['Phục thủ • tách cầu',[.533,-.197,.54,.05,.32,.49,.54],[.522,.116,.642,.14,.6,1.37,-.63]],
    23:['Phách đả • đánh sườn',[.842,-.18,.145,1,.18,.05,0],[.396,.129,.577,.05,.45,.46,.68]],
    28:['Chưởng thấp • mở tay sau',[.723,-.393,.392,.06,.27,.77,.87],[.123,.085,.695,.05,.54,.61,.81]],
    32:['Than đả • chặn ngoài',[.511,.135,.714,.05,.43,-1.43,0],[.875,-.013,.093,1,.14,0,0]]
   })[n]
   let peak=t,max=-1
   for(const [i,key] of core.entries()){
    const p=copyPose(key.p),k=K.indexOf(key)
    if(num<0)flip(p)
    let seconds=(key.t-K[k-1].t-key.hold)*tempo
    const prev=keys.at(-1)
    if(tai)seconds*=.95
    if(judo)seconds*=.92
    if(style===62&&i===0)seconds*=.78
    if(wing&&i===0&&id<=121)seconds*=.72
    if(tai||wing){
     // Vary the return line and the height of repeated techniques.
     const upper=(section+j)%3,side=num<0?'r':'l',other=side==='l'?'r':'l'
     const lead=p.l[0]>p.r[0]?'l':'r'
     if(tai){
      p[side][2]+=[.015,.092,.046][upper]
      p[other][1]+=[-.068,.055,.012][upper]
      p.turn+=.078*Math.sin(n*.87)
      p.y-=.042*(section===3?1:0)
     }else{
      if(key.hit&&p[lead][0]>.72)p[lead][1]+=[.074,-.154,.01][upper]
      if(!key.hit||id===108){
       p[other][2]+=[.062,.137,.032][upper]
       p[other][1]+=[-.093,.038,.107][upper]
      }
      p.turn+=.089*Math.sin(n*1.34)
      p.z+=.056*Math.sin(n*.92)
     }
    }
    if(variation&&i===core.length-1){
     p.l=variation[1];p.r=variation[2]
    }
    if(box&&i===0&&prev.hit)seconds=Math.max(seconds,.157)
    if(tkd&&!prev.leg)seconds=Math.max(.285,seconds)
    if(tkd&&prev.leg&&i===0&&!key.hit)seconds=Math.max(.22,seconds)
    // Vary stance depth and side pressure with the phrase, conserving stance anchors.
    p.y-=.016*Math.sin((j+1)*.92+section)
    p.bank+=.022*Math.sin(section*1.7+j)
    if(box||wing||style===62)p.x+=.024*Math.sin(j*1.25+section)
    const score=(key.hit?10:0)+(p.snap||0)+(p.angles?1:0)+Math.abs(p.turn)+Math.abs(p.lean)+p.l[0]+p.r[0]
    place(p,seconds,key.hit,src.leg)
    if(score>max||((variation||tai&&id!==96)&&i===core.length-1)){peak=t;max=score}
   }
   actions.push({n:actions.length+1,section:section+1,phrase,start:entry,peak,end:t,code:src.id,name:variation?variation[0]:src.name+(num<0?' · đổi bên':''),step:j===0})
  }
 }
 place(copyPose(origin),tai?1.06:judo?.6:tkd?.34:.35)
 actions.at(-1).end=t
 if(tai){silkSteps(actions,origin);travel.length=0}
 if(actions.length!==36||x||z)throw Error(group)
 return {id:'KF0'+(index+1),name,group,duration:t,keys,actions,travel,leaps,style,sequence:true,flow:tai,leg:tkd?1:0}
}
export const forms=[...scores.map(compile),...exercises,...reactions,signature]
// A single pose solver runs from first to last frame. World-space footsteps
// are offset after the torso pass so travel does not add a false body lean.
export function performer(T,fast=false,sharpEyes=true){
 const actor=rig(T,fast,sharpEyes)
 function apply(form,t,transition){
  t=Math.max(0,Math.min(form.duration,t))
  actor.parts.hero.rotation.y=0
  actor.parts.hero.position.set(0,0,0)
  if(form.id.startsWith("DP")){
   if(!transition||t>=transition.overlap)return actor.apply(form,t)
   // Blend wrist/foot targets before IK, keeping each fighter's limb lengths.
   const {previous,overlap}=transition
   const a=sample(previous,previous.duration-overlap+t),b=sample(form,t)
   const u=t/overlap,w=u*u*(3-2*u)
   const mix=(x,y)=>x+(y-x)*w
   for(const k of Object.keys(b)){
    if(Number.isFinite(a[k])&&Number.isFinite(b[k]))b[k]=mix(a[k],b[k])
    if(['a','b','l','r'].includes(k))b[k]=b[k].map((v,i)=>mix(a[k][i]??v,v))
   }
   return actor.apply(form,t,b)
  }
  if(form.react)return reactionApply(T,actor,form,t)
  if(form.ground)return groundApply(T,actor,form,t,fast)
  const filter={...form,id:'DP'+form.style}
  const p=sample(filter,t)
  p.airTurn=form.style===47
  let k=1
  while(k<form.keys.length-1&&form.keys[k].t<t)k++
  const leg=form.keys[k].leg||form.keys[k-1].leg||0
  let x=0,z=0
  for(const part of form.travel){
   if(t<part.start)break
   const f=(t-part.start)/(part.end-part.start)
   if(f>=1){x=part.dx;z=part.dz;continue}
   const dx=part.dx-part.x,dz=part.dz-part.z
   const u=smooth(2*f),v=smooth(2*f-1),w=smooth(f)
   x=part.x+w*dx;z=part.z+w*dz
   for(const s of [-1,1]){
    const foot=s===-1?p.a:p.b
    const q=s===part.lead?u:v
    foot[0]+=(q-w)*dx;foot[2]+=(q-w)*dz
    foot[1]+=(form.flow?.062:.084)*Math.sin(Math.PI*q)**2
   }
   const sway=Math.sin(2*Math.PI*f)*Math.sin(Math.PI*f)
   p.z-=part.lead*.09*sway;p.bank-=part.lead*.054*sway;p.y-=.034*Math.sin(Math.PI*f)**2
   break
  }
  const leap=form.leaps.find(l=>l.start<=t&&t<=l.end)
  if(leap){
   const dt=leap.end-leap.start,u=(t-leap.start)/dt
   const tuck=smooth(u/.31)*smooth((1-u)/.265)
   const phase=Math.min(1,u/(leap.reverse?.96:.745))
   const yaw=leap.spin*Math.PI*2*smooth(phase)
   actor.parts.hero.rotation.y=yaw
   p.air=4.905*dt*dt*u*(1-u)
   p.tuck=tuck
   if(leap.reverse)p.b[1]+=.14*tuck
   p.a[1]+=.268*tuck
   p.a[0]-=.586*tuck
   p.a[4]-=.74*tuck
   if(!leap.reverse)p.gaze+=leap.spin*.73*Math.sin(phase*Math.PI*2)
   p.bank-=.068*tuck
  }
  const result=actor.apply({...filter,leg},t,p)
  actor.parts.hero.position.x=x;actor.parts.hero.position.z=z
  return {...result,x,z,leg,elevation:p.air}
 }
 return {...actor,apply}
}
