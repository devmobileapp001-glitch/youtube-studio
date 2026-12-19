import {moves,sample} from '../motion.mjs'
// Foot targets [x, lateral distance, toe heading, toe pitch, lift]. Wrist
// coordinates are world space except for the palm-to-knee contact constraint.
const upright={x:0,y:1.102,lean:.036,pitch:.04,neck:.06,feet:[0,.193,.13,0,0],
 hands:[.093,1.005,.342],palm:0,seat:0,spread:.19,closed:0,line:0,grip:.18}
const bendPose={...upright,x:-.16,y:.82,lean:.48,pitch:.23,neck:.35,hands:[.72,1.09,.32],palm:.57,spread:.44}
const deep={...bendPose,x:-.265,y:.55,lean:.66,pitch:.38,neck:.52,hands:[.68,.81,.345],spread:.63}
const seated={...upright,x:-.31,y:.18,lean:.18,pitch:.31,neck:.23,hands:[.29,.53,.44],spread:.78,palm:.7,
 feet:[.019,.255,.1,0,0]}
const crossA={...seated,lean:.069,pitch:.32,spread:1.14,left:[.166,-.034,-1.47,0,0],hands:[.24,.55,.49]}
const crossed={...crossA,right:[.36,-.018,-1.39,0,0],spread:1.16,lean:.052,neck:.104,hands:[.21,.51,.46],palm:1,grip:.055}
const calm={...crossed,seat:1,lean:.012,pitch:.118,neck:.095,closed:1,grip:.09}
const inhale={...calm,lean:-.023,pitch:.068,neck:.055}
const exhale={...calm,lean:.036,pitch:.153,neck:.11}
const settle={...deep,x:-.23,y:.57,lean:1.09,pitch:.84,neck:.96,hands:[.59,.43,.33],palm:.94,grip:0}
const plant={...settle,x:-.237,y:.574,lean:1.41,pitch:1.175,neck:1.29,hands:[.54,.051,.342],palm:1,spread:.75}
const toe=[-1.075,.144,.025,-1.34,0]
const half={...plant,x:-.137,y:.616,left:toe,lean:1.363,neck:1.35,pitch:1.32,spread:.93}
const top={...half,right:toe,line:.362,lean:1.201,pitch:1.26,neck:1.25}
const low={...top,line:.137,lean:1.433,pitch:1.41,neck:1.429}
const reset={...top,line:.35,pitch:1.31}
function exercise(id,group,name){
 const keys=[{t:0,p:upright,hold:0}],actions=[]
 let clock=0,section=0
 const segment=(phrase,label,...points)=>{
  if(actions.at(-1)?.phrase!==phrase)section++
  const start=clock
  for(const [seconds,p] of points)keys.push({t:clock+=seconds,p,hold:0})
  actions.push({n:actions.length+1,section,phrase,name:label,start,peak:keys[keys.length-points.length].t,end:clock,step:actions.at(-1)?.section!==section,code:id})
 }
 return {add:segment,finish:()=>({id,group,name,keys,actions,duration:clock,ground:true,style:1,leg:0})}
}
function meditation(){
 const e=exercise('EX01','Ngồi thiền','Khoanh chân và thả lỏng')
 e.add('Hạ người','Chùng gối và giữ thăng bằng',[.8,bendPose],[.74,deep])
 e.add('Hạ người','Ngồi xuống sàn',[.87,seated])
 e.add('Khoanh chân','Thu chân trái vào trong',[.86,crossA])
 e.add('Khoanh chân','Gác chân phải phía trước',[.83,crossed])
 e.add('Khoanh chân','Đặt tay lên gối, khép mắt',[.95,calm])
 for(let i=1;i<=3;i++){
  e.add('Giữ tư thế','Hít vào · nhịp '+i,[2.45,inhale])
  e.add('Giữ tư thế','Thở ra · nhịp '+i,[3.05,exhale])
 }
 e.add('Mở chân','Mở mắt và nhấc hai tay',[.95,crossed])
 e.add('Mở chân','Mở chân phải',[.75,crossA])
 e.add('Mở chân','Mở chân trái',[.74,seated])
 e.add('Đứng dậy','Nghiêng người và đưa lực về chân',[.58,{...seated,lean:.68,neck:.55,pitch:.41,hands:[.66,.59,.38]}],[.61,deep])
 e.add('Đứng dậy','Đứng thẳng và thả lỏng',[.58,bendPose],[.76,upright])
 return e.finish()
}
function strength(plank){
 const e=exercise(plank?'EX03':'EX02',plank?'Plank':'Hít đất',plank?'Giữ thân thẳng trên hai tay':'Hít đất · 5 lần')
 e.add('Xuống sàn','Chùng gối và gập hông',[.62,bendPose],[.52,settle])
 e.add('Xuống sàn','Chống hai bàn tay',[.45,plant])
 e.add('Vào thế','Bước chân trái ra sau',[.47,half])
 e.add('Vào thế','Duỗi chân phải và siết thân',[.53,top])
 if(plank)for(let i=1;i<=3;i++)e.add('Giữ thăng bằng','Giữ thân · nhịp '+i,[1.85,reset],[1.85,top])
 else for(let i=1;i<=5;i++){
  e.add('Hít đất','Hạ ngực · lần '+i,[.71+.028*i,low],[.084,low])
  e.add('Hít đất','Đẩy lên · lần '+i,[.45+.018*i,top],[.168,top])
 }
 e.add('Thu chân','Thu chân phải',[.48,half])
 e.add('Thu chân','Thu chân trái',[.46,plant])
 e.add('Đứng dậy','Nhấc tay và nâng thân',[.45,settle],[.53,bendPose])
 e.add('Đứng dậy','Trở về tư thế đứng',[.59,upright])
 return e.finish()
}
function squats(){
 const e=exercise('EX04','Squat','Ngồi xổm · 5 lần')
 for(let i=1;i<=5;i++){
  e.add('Lần '+i,'Đẩy hông ra sau',[.48,bendPose])
  e.add('Lần '+i,'Hạ trọng tâm',[.51,{...deep,y:.655,lean:.53,pitch:.15}])
  e.add('Lần '+i,'Duỗi gối, đứng thẳng',[.65,upright],[.13,upright])
 }
 return e.finish()
}
export const exercises=[meditation(),strength(false),strength(true),squats()]
function groundApply(T,actor,form,t,fast){
 let i=1
 while(i<form.keys.length-1&&t>form.keys[i].t)i++
 const A=form.keys[i-1],B=form.keys[i],u=(t-A.t)/(B.t-A.t),f=u*u*(3-2*u)
 const mix=(x,y)=>x+(y-x)*f,arr=(a,b)=>a.map((v,j)=>mix(v,b[j]))
 const q=Object.fromEntries(Object.keys(upright).map(k=>[k,Array.isArray(A.p[k])?arr(A.p[k],B.p[k]):mix(A.p[k],B.p[k])]))
 // Use a straight ankle–hip–shoulder line between the two planted positions.
 const V=(...v)=>new T.Vector3(...v),Y=V(0,1,0),down=V(0,-1,0),actorHome=moves[0]
 const sole=r=>{const c=Math.cos(r),s=Math.sin(r);return Math.max(.043*c-.057*s+Math.hypot(.167*s,.042*c),.019*c-.067*s+Math.hypot(.156*s,.059*c),-.021*c+.012*s+Math.hypot(.094*s,.087*c))}
 const line=y=>[-1.075+1.063*Math.sqrt(1-y*y),sole(toe[3])+1.063*y,Math.acos(y)]
 if(A.p.line&&B.p.line)[q.x,q.y,q.lean]=line(q.line)
 else if(A.p.line||B.p.line){
  const track=r=>r.line?line(r.line):[r.x,r.y,r.lean]
  ;[q.x,q.y,q.lean]=arr(track(A.p),track(B.p))
 }
 const pose=sample(actorHome,0)
 Object.assign(pose,{x:q.x,y:q.y,lean:q.lean,floorY:q.y,floorPitch:q.pitch,floorNeck:q.neck,pitch:q.pitch,beat:.23*Math.sin(u*2*Math.PI)})
 pose.l[3]=pose.r[3]=q.grip
 const result=actor.apply(actorHome,t,pose)
 const {hero,body,face,pelvis}=actor.parts
 hero.position.set(0,0,0)
 pelvis.rotation.z=-q.lean*.7
 actor.express(t,{length:form.duration,closed:q.closed||0,soft:.65,vertical:-.56,still:true})
 function span(o,a,b){
  const d=b.clone().sub(a)
  o.position.copy(a);o.scale.y=d.length()
  o.quaternion.setFromUnitVectors(down,d.normalize()).multiply(new T.Quaternion(1,0,0,0))
 }
 function joint(a,b,L,pole){
  const d=b.clone().sub(a),len=Math.min(2*L-.001,d.length())
  b.copy(a).addScaledVector(d.normalize(),len)
  pole.addScaledVector(d,-d.dot(pole)).normalize()
  return a.clone().lerp(b,.5).addScaledVector(pole,Math.sqrt(L*L-len*len/4))
 }
 for(const [j,side] of actor.sides.entries()){
  const {s,shoe,thigh,shin,hand,upper,lower}=side,foot=s===1?'right':'left'
  const prev=A.p[foot]||A.p.feet,next=B.p[foot]||B.p.feet
  const [x,z,yaw,r]=arr(prev,next)
  const travel=Math.hypot(prev[0]-next[0],prev[1]-next[1])
  const lift=Math.min(.164,travel*.48)*Math.sin(Math.PI*u)**2
  const a=V(q.x,q.y,.109*s),b=V(x,sole(r)+lift,z*s)
  const reachBack=Math.max(0,Math.min(1,-(x+.08)/.9))
  const spread=(1-reachBack)*q.spread+reachBack*.055
  const pole=V(Math.cos(spread),0,s*Math.sin(spread)).applyQuaternion(new T.Quaternion().setFromUnitVectors(down,b.clone().sub(a).normalize()))
  const k=joint(a,b,.535,pole)
  shoe.position.copy(b);shoe.rotation.set(0,-yaw*s,r,'YXZ')
  span(thigh,a,k);span(shin,k,b)
  const shoulder=V(0,.663,s*.224).applyQuaternion(body.quaternion).add(body.position)
  const wrist=V(q.hands[0],q.hands[1],s*q.hands[2]).lerp(k.clone().add(V(-.097,.133,0)),q.seat)
  const e=joint(shoulder,wrist,.4065,V(-1,-.15,s*.63))
  span(upper,shoulder,e);span(lower,e,wrist)
  const palm=new T.Quaternion().setFromAxisAngle(V(0,0,1),Math.PI/2).multiply(new T.Quaternion().setFromAxisAngle(Y,s*Math.PI/2))
  hand.position.copy(wrist)
  hand.quaternion.setFromUnitVectors(down,wrist.clone().sub(e).normalize()).slerp(palm,q.palm)
  if(!fast)side.flex(q.grip,.19)
  result.joints[j]={a,k,b,shoulder,e,w:wrist,h:lift}
 }
 actor.fitHem(result)
 return {...result,x:0,z:0,leg:0,q}
}
export {groundApply}
