import {moves,sample} from '../motion.mjs'
// X forward, Z toward the actor's right. Local ankle keys stay planted until
// unload. Horizontal travel during a launch is stored separately on hero.
const reactArms={
 lead:[.53,.10,.24,.98,.3,.04,0],guard:[.412,.13,.32,.98,.3,.1,0],
 shield:[.32,.28,.52,.99,.93,.19,0],open:[.51,.24,.34,.08,.46,0,.3],
 ribs:[.27,-.35,.135,.4,.43,.4,0],hold:[.32,-.24,-.09,.36,.48,.7,0],
 drop:[.04,-.74,.39,.21,.29,.1,0],loose:[.20,-.51,.56,.12,.44,.3,0],
 flare:[.21,.04,.96,.04,.86,.53,0],reach:[.73,.06,.36,.07,.31,.2,0],
 up:[.36,.48,.55,.15,.68,.17,0],chin:[.50,.02,.22,.61,.56,.3,0],
 brace:[.35,-.37,.59,.1,.61,.63,.05],land:[.48,.19,.71,.09,1.85,.43,0],
 rest:[.53,-.144,.57,.18,2.12,.18,.02],tuck:[.36,.11,.25,.76,.34,0,0]
}
const standR={x:0,y:1.026,z:0,lean:.095,bank:0,turn:-.24,nod:.115,face:0,roll:0,shut:0,twist:0,
 a:[.26,0,-.205,-.09,0],b:[-.255,0,.205,.39,0],l:'lead',r:'guard',curl:0}
const rep=o=>{const p={...standR,...o};for(const k of ['l','r'])if(typeof p[k]==='string')p[k]=reactArms[p[k]];return p}
const coverR={y:.917,lean:.255,nod:.203,l:'shield',r:'shield',turn:-.06}
const shock={lean:-.27,nod:-.43,turn:.09,x:-.09,shut:1,l:'open',r:'chin',curl:-.1}
const belly={y:.79,lean:.71,nod:.59,x:-.14,turn:.07,l:'ribs',r:'hold',shut:1,curl:.15}
const lowR={y:.86,lean:.39,nod:.29,l:'ribs',r:'guard',curl:.075}
const sideR=(s,hard=1)=>({y:.948,lean:.05,bank:s*.31*hard,z:s*.088,turn:-s*.39,face:-s*.85*hard,roll:s*.29,shut:1,nod:.014,l:s===1?'flare':'chin',r:s===1?'chin':'flare'})
const pullR={y:.967,lean:-.335,nod:-.106,x:-.2,turn:.21,l:'reach',r:'open'}
function reaction(id,group,name){
 const keys=[{t:0,p:rep({}),hold:0}],actions=[],events=[]
 let t=0,phase=0
 function beat(phrase,label,duration,pose,mode='ease',cue=''){
  const start=t
  if(phrase!==actions.at(-1)?.phrase)phase++
  if(cue)events.push({at:start,kind:cue})
  const prev=keys.at(-1).p
  const p=rep(pose)
  t+=duration
  keys.push({t,p,mode,hold:0})
  actions.push({n:actions.length+1,section:phase,phrase,name:label,start,peak:t,end:t,step:actions.at(-1)?.section!==phase,code:cue||id})
  return {start,end:t,prev}
 }
 const wind=()=>beat('Vào thế','Giữ khoảng cách',.285,{y:1.008,lean:.135,turn:-.31,nod:.142})
 const hit=(desc,d,p)=>beat('Trúng đòn',desc,d,p,'hit','impact')
 const recover=()=>{beat('Hồi thế','Kéo tay về thủ',.34,{y:.952,lean:.183,l:'guard',r:'guard',nod:.164});beat('Hồi thế','Ổn định nhịp thở',.43,{})}
 const finish=(extra={})=>({id,group,name,keys,actions,events,duration:t,leg:0,react:true,...extra})
 return {beat,wind,hit,recover,finish}
}
const brief=[
 ['Trúng đấm thẳng',shock,{lean:-.092,turn:.13,nod:-.12,x:-.12,l:'chin',r:'guard'}],
 ['Trúng móc từ trái',sideR(1),{...lowR,turn:-.52,bank:.17,face:-.49}],
 ['Trúng móc từ phải',sideR(-1),{...lowR,turn:.52,bank:-.17,face:.49,l:'guard',r:'ribs'}],
 ['Trúng đòn vào bụng',belly,{...belly,shut:.23,y:.71,lean:.81,nod:.77}],
 ['Trúng đòn bên sườn',{...belly,bank:-.42,turn:.41,lean:.37,roll:-.22,r:'guard'},{...lowR,bank:-.34,turn:.19}],
 ['Trúng móc lên',{...shock,lean:-.37,nod:-.74,y:1.06,r:'loose',l:'chin'},{...pullR,y:.898,nod:-.36,l:'loose'}],
 ['Đỡ đòn dội tay',{...coverR,lean:-.132,x:-.114,shut:.79},{...coverR,x:-.13,turn:.18}],
 ['Trúng liên hoàn',sideR(1,.76),{...coverR,turn:.22}]]
function shortReaction(pair,i){
 const [name,first,second]=pair,r=reaction('RX0'+(i+1),'Trúng đòn',name)
 r.wind()
 if(i===6)r.beat('Vào thế','Khép hai cẳng tay',.16,coverR)
 r.hit('Phản ứng đầu tiên',i===3?.158:.113,first)
 r.beat('Trúng đòn','Thân theo quán tính',.176,second)
 if(i===7){
  r.hit('Đảo hướng',.129,sideR(-1))
  r.beat('Trúng đòn','Thu vai',.17,lowR)
  r.hit('Gập người',.145,belly)
  r.beat('Mất trụ','Co tay giữ bụng',.38,{...belly,y:.68,shut:.24})
 }
 if(i===3||i===4)r.beat('Mất trụ','Hạ trọng tâm',.34,{...lowR,y:.713,lean:.52,l:'hold',r:'ribs'})
 r.recover()
 return r.finish()
}
function stagger(id,title,path,impact){
 const r=reaction(id,'Mất trụ',title)
 r.wind();r.hit('Bị đẩy lệch trục',.126,impact)
 let a=standR.a,b=standR.b
 for(const [i,[s,x,z]] of path.entries()){
  const next=[x,0,z,s<0?-.12:.29,0]
  if(s<0)a=next;else b=next
  r.beat('Loạng choạng','Bước bù '+(s<0?'chân trái':'chân phải'),.24+i*.03,
   {x:(a[0]+b[0])*.5,z:(a[2]+b[2])*.5,a,b,y:.856+.065*(i%2),
    lean:i===0?-.21:.19,bank:-s*.19,turn:s*.37,nod:.18,roll:-s*.15,
    l:s<0?'flare':'open',r:s<0?'open':'flare'},'step')
 }
 const x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5
 r.beat('Hồi thế','Hãm bước',.28,{...lowR,x,z,a,b,l:'brace',r:'guard'})
 r.beat('Hồi thế','Đứng vững',.54,{x,z,a,b})
 return r.finish({travelEnd:[x,z]})
}
const seatedR={y:.237,lean:-.29,nod:.29,curl:.135,turn:0,l:'brace',r:'brace',
 a:[.714,0,-.24,-.17,.46],b:[.57,0,.256,.12,.29]}
const backR={y:.275,lean:-1.527,nod:-1.19,curl:.028,turn:0,l:'rest',r:'rest',shut:1,
 a:[.995,0,-.235,-.06,1.12],b:[.946,0,.209,.11,1.02]}
function riseR(r){
 r.beat('Đứng dậy','Co gối, nâng vai',.45,{...seatedR,lean:-.72,nod:-.1,l:'land',r:'land',a:[.81,0,-.22,0,.82]})
 r.beat('Đứng dậy','Dồn lực về trước',.38,{...seatedR,lean:.13,nod:.34,l:'reach',r:'open'})
 r.beat('Đứng dậy','Thu gót dưới thân',.39,{y:.52,lean:.33,nod:.53,curl:.11,l:'reach',r:'brace',a:[.337,0,-.342,-.29,0],b:[.115,0,.37,.29,0]},'step')
 r.beat('Đứng dậy','Đẩy người lên',.41,{...lowR,x:.068,l:'brace',b:standR.b},'step')
 r.recover()
}
function lowFall(id,title,type){
 const r=reaction(id,'Mất trụ',title)
 r.wind()
 if(type===0){
  r.hit('Chân trước bật lên',.156,{...sideR(-1),a:[.122,.32,-.295,0,-.73],y:.934,x:-.129})
  r.beat('Mất trụ','Co gối, nghiêng vai',.23,{...lowR,x:-.21,bank:.276,a:[.15,.48,-.24,0,-.67],l:'flare'})
  r.beat('Mất trụ','Đặt chân đón lực',.215,{...coverR,y:.715})
  r.recover()
 }else if(type===1){
  r.hit('Gập người',.161,belly)
  const kneel={...lowR,y:.552,x:.056,a:[.48,0,-.2,-.05,0],b:[-.777,0,.209,.12,-1.3],l:'brace',r:'hold',nod:.63}
  r.beat('Mất trụ','Hạ một gối',.358,kneel)
  r.beat('Mất trụ','Chống đùi lấy sức',.5,{...kneel,lean:.53,nod:.73},"ease","ground")
  r.beat('Đứng dậy','Dựng thân',.37,{...kneel,lean:.126,nod:.12})
  r.beat('Đứng dậy','Bước lên',.47,lowR,'step')
  r.recover()
 }else{
  r.hit('Bị quét chân',.137,{...pullR,a:[.4,.17,-.16,0,.23],b:[-.17,0,.205,.24,0],shut:.85})
  r.beat('Mất trụ','Tay mở đón lực',.182,{...seatedR,lean:-.55,y:.63,nod:-.24,l:'up',r:'flare',a:[.678,.28,-.2,0,.45],b:[.45,.06,.29,0,.27]})
  r.beat('Tiếp đất','Ngã ngồi',.238,seatedR,'fall')
  r.beat('Tiếp đất','Ngả ra sau',.195,{...backR,lean:-1.14,nod:-.63,l:'land',r:'land'},'ease','ground')
  r.beat('Tiếp đất','Nằm ngửa',.36,backR)
  riseR(r)
 }
 return r.finish()
}
const stumbles=[
 stagger('RX09','Lảo đảo lùi',[ [1,-.74,.24],[-1,-.375,-.21],[1,-1.03,.25] ],shock),
 stagger('RX10','Chao sang trái',[[-1,.18,-.68],[1,-.31,-.276],[-1,.096,-1]],sideR(-1)),
 stagger('RX11','Chao sang phải',[[1,-.17,.71],[-1,.23,.325],[1,-.23,.94]],sideR(1)),
 lowFall('RX12','Trúng đá thấp',0),lowFall('RX13','Khuỵu gối',1),lowFall('RX14','Bị quét ngã',2)]
function launchR(id,name,dx,dz,duration,kind){
 const r=reaction(id,'Văng xa',name),high=kind===1,flat=kind===2,twist=kind===3
 const sign=dz<0?-1:1
 r.wind()
 r.hit('Bật khỏi thế thủ',.108,{...shock,lean:flat?-.346:-.214,turn:sign*.19,bank:sign*.129,l:'chin',r:'open'})
 const takeoff=r.beat('Văng đi','Rời mặt đất',.091,{y:1.04,lean:-.376,nod:-.366,l:'open',r:'flare',turn:.123*sign,
  a:[.35,.028,-.202,0,-.035],b:[-.13,.014,.21,.19,-.068]})
 const fly={y:1,lean:high?-.558:-.89,nod:high?-.61:-.396,curl:.052,l:twist?'up':'flare',r:'open',turn:sign*(twist?.86:.21),
  face:sign*(twist?.79:.12),roll:sign*.129,bank:sign*(twist?.322:.097),shut:.68,
  a:[.57,.75,-.201,-.135,.16],b:[.35,.25,.295,.178,-.53]}
 const fall={...backR,lean:-1.187,nod:-.773,y:.59,l:'land',r:'open',turn:sign*(twist?-.355:.116),
  a:[.868,.445,-.22,-.16,.67],b:[.72,.214,.26,.225,.63]}
 const start=takeoff.end
 r.beat('Văng đi','Bật người theo quán tính',duration*.41,fly)
 r.beat('Văng đi','Co chân trước khi rơi',duration*.38,fall)
 const end=r.beat('Tiếp đất','Chạm sàn',duration*.21,{...backR,lean:-1.28,nod:-.79,l:'land',r:'land',a:[.901,.15,-.235,0,.93]},'fall').end
 const bounce=flat?.14:.215
 r.beat('Tiếp đất','Nảy nhẹ',bounce*.46,{...backR,lean:-1.194,nod:-.77,y:.342,l:'land',a:[.858,.199,-.203,0,.81]},'ease','ground')
 r.beat('Tiếp đất','Trượt và dừng',bounce*.54+.183,backR)
 r.beat('Tiếp đất','Nằm lại sau va chạm',.34,{...backR,shut:.45,nod:-.954})
 riseR(r)
 return r.finish({travelEnd:[dx,dz],flight:{start,end,dx,dz,bounce}})
}
export const reactions=[...brief.map(shortReaction),...stumbles,
 launchR('RX15','Bật lùi ngắn',-1.22,0,.524,0),
 launchR('RX16','Văng xa',-2.85,0,.83,0),
 launchR('RX17','Hất lên cao',-1.72,0,1.021,1),
 launchR('RX18','Bật ngang thấp',-2.34,.19,.437,2),
 launchR('RX19','Văng chéo trái',-1.87,-1.31,.713,3),
 launchR('RX20','Văng chéo phải',-1.87,1.31,.713,3)]
export function reactionApply(T,actor,m,t){
 let i=1
 while(i<m.keys.length-1&&t>m.keys[i].t)i++
 const A=m.keys[i-1],B=m.keys[i],u=(t-A.t)/(B.t-A.t)
 const f=B.mode==='hit'?1-(1-u)**2.55:B.mode==='fall'?u*u*(1.65-.65*u):u*u*(3-2*u)
 const lerp=(a,b)=>a+f*(b-a),p=sample(moves[27],0)
 for(const k of Object.keys(A.p)){
  const v=A.p[k],w=B.p[k]
  p[k]=Array.isArray(v)?v.map((n,j)=>lerp(n,w[j])):lerp(v,w)
 }
 if(B.mode==='step')for(const k of ['a','b']){
  const a=A.p[k],b=B.p[k]
  p[k][1]+=Math.min(.169,Math.hypot(a[0]-b[0],a[2]-b[2])*.29)*Math.sin(Math.PI*u)**2
 }
 const kick=B.mode==='hit'?Math.sin(Math.PI*u):0
 Object.assign(p,{hips:.49*p.turn,ribBend:p.curl,ribTurn:.153*p.turn,ribBank:.24*p.bank,
  pitch:p.nod,floorPitch:p.nod,gaze:p.face+.23*p.turn,beat:kick+.38*Math.sin(2*Math.PI*u)})
 p.floorNeck=.44*p.lean+.44*p.nod+.039
 if(p.y<.51||m.flight&&t<=m.flight.end)p.floorY=p.y
 let x=0,z=0
 if(m.flight){
  const {start,end,dx,dz,bounce}=m.flight,dt=end-start,slide=bounce+.183
  const q=Math.max(0,Math.min(1,(t-start)/dt)),g=Math.max(0,Math.min(1,(t-end)/slide))
  const tail=Math.min(.21,slide*.32/dt)
  const drift=(1-tail)*q+tail*(1-(1-g)**3)
  x=dx*drift;z=dz*drift
  if(t>=start&&t<=end){
   const height=1.04*(1-q)+.275*q+4.905*dt*dt*q*(1-q)
   p.air=height-p.y;p.floorY=p.y
   // An ankle is free to rise along with the hips. Prevent an early floor crossing.
   for(const k of ['a','b'])p[k][1]=Math.max(p[k][1],-p.air)
  }
 }
 const result=actor.apply(moves[27],t,p)
 actor.parts.hero.position.set(x,p.air,z)
 actor.express(t,{length:m.duration,closed:p.shut,pain:p.shut,vertical:-p.nod,focus:.46,still:true})
 return {...result,x,z,leg:0,elevation:p.air}
}
