// 2026-12-13 | Reed V15 | If Kungfu | V13 full-body, JjM6StimdM4 | articulated SVG
const {sin,cos,PI,hypot,abs,min,max,sqrt,atan2}=Math,T=PI*2,deg=PI/180
const plus=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,t)=>a.map(x=>x*t),sub=(a,b)=>plus(a,mul(b,-1)),mix=(a,b,t)=>plus(a,mul(sub(b,a),t)),unit=a=>mul(a,1/max(.00001,hypot(...a))),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],clamp=x=>min(1,max(0,x))
const R=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]
const n=x=>Math.round(x*10)/10,P=([x,y])=>n(x)+' '+n(y),ink='#171026',shade='#9691b0',light='#ffb76d',soft='#857f99',skin='url(#skin)',cloth='url(#cloth)'
const path=(d,f='none',w=0,c=ink)=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'"/>'
const stroke=(d,w,c=ink)=>path(d,'none',w,c),dot=([x,y],r,c,w=0)=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" fill="'+c+'" stroke="'+ink+'" stroke-width="'+w+'"/>'
const line=(a,b,w,c)=>stroke('M'+P(a)+'L'+P(b),w,c)
const group=(name,s,t='')=>'<g '+(name?'id="'+name+'" ':'')+(t?'transform="'+t+'"':'')+'>'+s+'</g>'
const poly=(a,c,w=0)=>path('M'+a.map(P).join('L')+'Z',c,w)
const defs=`<defs>
<radialGradient id="sphere" cx=".28" cy=".25" r=".8"><stop stop-color="#efdbd0"/><stop offset=".46" stop-color="#ddcfd0"/><stop offset=".813" stop-color="#bfbdcf"/><stop offset=".82" stop-color="#9d98b6"/><stop offset="1" stop-color="#8884a6"/></radialGradient>
<linearGradient id="skin" x2=".97" y2=".19"><stop stop-color="#ffe2bd"/><stop offset=".15" stop-color="#e8d7d1"/><stop offset=".65" stop-color="#ccc6d2"/><stop offset=".84" stop-color="#bcb8cc"/><stop offset=".85" stop-color="#9590ad"/><stop offset="1" stop-color="#817c9e"/></linearGradient>
<linearGradient id="cloth" x2="1" y2=".08"><stop stop-color="#696f9c"/><stop offset=".21" stop-color="#424e81"/><stop offset=".74" stop-color="#293568"/><stop offset=".75" stop-color="#212749"/><stop offset="1" stop-color="#191e3c"/></linearGradient>
<linearGradient id="flame" x2=".83" y2=".39"><stop stop-color="#fe7642"/><stop offset=".5" stop-color="#cc3828"/><stop offset="1" stop-color="#942033"/></linearGradient>
<radialGradient id="backdrop"><stop stop-color="#605769"/><stop offset="1" stop-color="#222234"/></radialGradient>
</defs>`
// Smooth contours through the left and right profiles of each projected muscle.
function curve(points){
 let str='M'+P(points[0])
 for(let i=0;i<points.length-1;i++){
  let a=points[max(i-1,0)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)]
  str+='C'+P(plus(b,mul(sub(c,a),.165)))+' '+P(sub(c,mul(sub(d,b),.165)))+' '+P(c)
 }
 return str
}
function tube(a,b,profile){
 const v=unit(sub(b,a)),d=[v[1],-v[0]],point=(t,r)=>plus(mix(a,b,t),mul(d,r))
 let pts=profile.map(([t,r])=>point(t,r)),opp=profile.map(([t,r,k])=>point(t,-(k||r))).reverse()
 const ra=profile[0][1],rb=profile.at(-1)[1]
 let edge=curve(pts)+'A'+rb+' '+rb+' 0 0 1 '+P(opp[0])+curve(opp).replace(/^M[^C]+/,'')+'A'+ra+' '+ra+' 0 0 1 '+P(pts[0])+'Z'
 if(hypot(...sub(a,b))<4)edge='M'+P(plus(a,[-ra,0]))+'a'+ra+' '+ra+' 0 1 0 '+(2*ra)+' 0a'+ra+' '+ra+' 0 1 0 '+(-2*ra)+' 0Z'
 return {edge,point,d}
}
function ik(root,goal,len1,len2,pole){
 const dir=unit(sub(goal,root)),D=min(len1+len2-.001,max(abs(len1-len2)+.1,hypot(...sub(goal,root))))
 const along=(D*D+len1*len1-len2*len2)/(2*D),h=sqrt(max(0,len1*len1-along*along))
 const bend=unit(cross(dir,cross(pole,dir)))
 return [root,plus(plus(root,mul(dir,along)),mul(bend,h)),plus(root,mul(dir,D))]
}
export const moves=['Đứng thả lỏng','Chống hông','Đi bộ','Thủ thế','Gồng cơ','Nâng gối','Nắm và xoè']
export function render({angle=0,pitch=0,phase=0,mode=1,bones=false,scene=false,grip=-1,look=0,flex=1,power=1}={}){
 const t=phase*T,walk=mode===2,guard=mode===3,lift=mode===5
 const a=angle*deg,p=pitch*deg
 let rise=walk?5+7*cos(2*t):guard?18+6*sin(t):lift?9*(1-cos(t)):2*sin(t)
 rise*=power
 const yaw=power*(walk?.16*sin(t):guard?-.32+.14*sin(t):.045*sin(t))
 const lean=power*(lift?-27*(1-cos(t)):walk?3*sin(t):0)
 const pos=(x,y,z,spin=yaw)=>plus([lean,y+rise,0],R([x,0,z],spin))
 function camera(v){
  const [x,y,z]=R(sub(v,[0,405,0]),a)
  return [x+300,y*cos(p)+z*sin(p)+415,z*cos(p)-y*sin(p)]
 }
 const project=v=>camera(v).slice(0,2),depth=v=>camera(v)[2]
 let rig='',layers=[],uid=0
 function bone(...vs){for(let j=1;j<vs.length;j++){let a=project(vs[j-1]),b=project(vs[j]);rig+=line(a,b,3,'#16f9d7')+dot(a,4,'#f6f465',1)+dot(b,4,'#f6f465',1)}}
 let add=(z,s)=>layers.push([z,s])
 const torsoTop=pos(0,323,0),pelvis=pos(0,468,0,0),headC=pos(0,197+power*2*sin(t),2),neck=pos(0,305,0)
 bone(pelvis,torsoTop,neck,headC)
 const C=cos(a+yaw),S=sin(a+yaw)
 const local=(x,y,z)=>project(pos(x,y,z))
 function surface(x,y,w=81,r=49,back=false){
  let z=(back?-1:1)*r*sqrt(max(0,1-(x/w)**2))
  return local(x,y,z)
 }
 // Draw only the visible half of each circular cross section.
 function band(center,dir,rad,length,color){
  let d=unit(dir),v=unit(cross(d,abs(d[0])<.88?[1,0,0]:[0,1,0])),u=cross(v,d)
  let alpha=atan2(depth(plus(center,u))-depth(center),depth(plus(center,v))-depth(center))
  let ring=(h,r)=>Array.from({length:17},(_,j)=>{let q=alpha+PI*(j/16-.5);return project(plus(plus(center,mul(d,h)),plus(mul(v,r*cos(q)),mul(u,r*sin(q)))))})
  let hi=ring(-length/2,rad),lo=ring(length/2,rad)
  return poly([...hi,...lo.reverse()],color,3)+stroke(curve(ring(-length*.21,rad)),1.8,'#9f8c80')+stroke(curve(ring(length*.28,rad)),1.8,'#9f8c80')+[4,7,10,13].map(k=>line(ring(-length*.18,rad)[k],ring(length*.14,rad)[k],2.1,'#c1b3ac')).join('')
 }
 function face(){
  const q=a+yaw+look*deg+power*.1*sin(t),center=project(headC),radius=95
  const v=(az,el,r=95)=>{const x=sin(az+q)*cos(el)*r,y=sin(el)*r,z=cos(az+q)*cos(el)*r;return [x,y*cos(p)+z*sin(p),z*cos(p)-y*sin(p)]}
  // V13 key silhouette, bent onto the sphere along the hairline.
  function hairShape(d,fill,w=0){
   return path(d.replace(/(-?[0-9.]+) (-?[0-9.]+)/g,(_,A,B)=>{
    let x=(+A-381)*1.018,y=(+B-212),side=sin(q),back=(1-cos(q))*.5
    let weight=clamp((y+112)/58),u=clamp(1-x*x/11500)
    let xx=x*(1-.06*abs(side))+(side*16*weight-12*side)*u
    let yy=y+(weight*(35*back-17*side*x/95)+4*back)+sin(p)*weight*38
    return n(xx)+' '+n(yy)
   }),fill,w)
  }
  let hair=hairShape('M290 185L272 164L282 165Q253 142 258 115Q271 127 303 119Q282 114 275 89Q304 102 335 88Q357 78 380 91Q370 76 354 69Q391 65 409 97Q435 86 450 103L435 105Q469 117 476 152L458 141L472 177Q443 143 415 141L423 153L379 135Q357 151 313 153L327 141Q302 155 290 185Z','url(#flame)',5)+hairShape('M284 160L306 132L289 141L321 120Q344 112 353 100L342 117L377 112L360 128Q396 120 414 130L407 120L448 136L444 124L461 146L456 141L466 166Q441 141 411 138L418 148L379 132L323 150L337 137Q309 143 290 179Z','#651932')+hairShape('M266 126Q285 137 305 125M284 96Q305 110 333 94M361 73Q380 73 393 88','none',3.6).replace(ink,'#ff9e54')+hairShape('M325 108Q349 95 369 102M392 101L407 116M365 118L348 129','none',2).replace(ink,'#891b29')
  if(backAmount()>.05)hair+='<g opacity="'+backAmount()+'">'+hairShape('M307 152Q319 174 335 181L332 167L361 181L358 169L390 178L384 165L419 175L410 160L445 174L455 152L422 141L383 130L346 143Z','#83172a',3.7)+'</g>'
  function backAmount(){return clamp((-cos(q)-.05)*2)}
  let features=''
  const blink=1-.92*power*max(0,1-abs(phase-.7)/.043)
  for(let k of [-1,1]){
   let az=k*.346,b=v(az,-.046),scale=clamp(b[2]/95)
   if(scale<=0)continue
   let at=(x,y)=>v(az+x,y)
   let E=stroke(curve([at(-.16,-.34),at(0,-.355),at(.16,-.342)]),5.8)
   E+=group('',dot([0,0],10.8,ink)+dot([3,-5],2,'#fff4e5'),'translate('+P(b)+') scale('+n(scale*.91)+' '+n(blink)+')')
   E+=stroke(curve([at(-.14,-.046-.11*blink+.022*k),at(.14,-.046-.11*blink-.022*k)]),4.8)
   features+='<g opacity="'+clamp(scale*8)+'">'+E+'</g>'
  }
  if(v(0,.33)[2]>0)features+='<g opacity="'+clamp(v(0,.33)[2]/28)+'">'+stroke(curve([v(-.16,.318),v(-.04,.367),v(.06,.36),v(.176,.294)]),4.6)+'</g>'
  let orb=dot([0,0],radius,'url(#sphere)',5.6)+stroke('M-84 35A91 91 0 0 1 -14 -90',2.7,light)
  return group('Head',orb+features+hair,'translate('+P(center)+')')
 }
 function trunk(){
  const back=C<0,fore=back?-1:1
  const widths=[[302,28,25],[311,49,32],[324,83,43],[341,90,50],[365,84,52],[388,75,47],[421,63,39],[451,59,36],[476,63,41]]
  let arc=k=>widths.map(([y,w,r])=>{let d=hypot(C*w,S*r),pt=local(0,y,0);return plus(pt,[k*d,0])})
  let shape=curve(arc(-1))+curve(arc(1).reverse()).replace('M','L')+'Z'
  let chest=path(shape,skin,5.3)
  const clipId='ribcage'
  let lines=''
  for(let k of [-1,1]){
   function sc(pts,w,c){let points=pts.map(([x,y])=>{let row=widths.reduce((a,b)=>abs(y-a[0])<abs(y-b[0])?a:b);return surface(x*k,y,row[1],row[2],back)})
    return stroke(curve(points),w,c)}
   const opacity=clamp(.94+.26*abs(C)-k*S*fore*1.38)
   let s=''
   if(!back){
    let lower=[[5,375],[15,384],[43,388],[62,379],[70,361]]
    const map=([x,y])=>surface(x*k,y,84,50)
    s+=path(curve(lower.map(map))+'L'+P(map([58,392]))+'Q'+P(map([32,406]))+' '+P(map([5,375]))+'Z','#a099b0')
    s+='<g opacity=".42">'+path(curve([[10,360],[19,343],[41,338],[57,340]].map(map))+'Q'+P(map([17,346]))+' '+P(map([10,360]))+'Z','#fff2dc')+'</g>'
    s+=sc(lower,2.2,'#776e87')+sc([[5,368],[6,349],[19,337],[44,332]],2,soft)
    s+=sc([[14,327],[32,322],[52,324]],2.2,soft)+sc([[58,394],[43,402],[39,412]],2,soft)
    for(let j=0;j<2;j++)s+=sc([[8,397+j*24],[24,399+j*24],[34,407+j*24]],1.7,'#978da0')
    s+=sc([[53,419],[48,433],[41,445]],1.9,soft)
   }else{
    s+=sc([[7,333],[38,352],[69,353]],2,soft)+sc([[69,366],[55,391],[31,404],[18,419]],2.2,soft)+sc([[43,438],[33,451]],2,soft)
   }
   lines+='<g opacity="'+opacity+'">'+s+'</g>'
  }
  if(abs(C)>.23)lines+=stroke(curve([surface(0,back?343:397,80,47,back),surface(0,422,63,39,back),surface(0,442,60,37,back)]),1.6,'#978da1')
  return '<defs><clipPath id="'+clipId+'">'+path(shape,'black')+'</clipPath></defs>'+chest+'<g clip-path="url(#ribcage)">'+lines+'</g>'
 }
 function hand(wrist,elbow,k,grip,upward){
  let d=unit(sub(wrist,elbow))
  d=unit(mix(d,[0,1,.12],.36*(upward?1-power:1)))
  if(mode===1&&k===1)d=unit(mix(d,R([-.49,.86,-.16],yaw),power))
  if(mode===6)d=unit(mix(d,R([k*.63,.72,.24],yaw),power))
  // Local thumb axis and direction of flexion. The hand grows from a fixed wrist.
  const side=unit(cross(d,[0,0,1])),across=unit(plus(mul(side,-k*.94),mul(unit(cross(side,d)),.34))),normal=mul(unit(cross(d,across)),-k)
  const W=(x,y,z=0)=>plus(wrist,plus(mul(d,y*1.18),plus(mul(across,x*1.26),mul(normal,z*1.12))))
  const pal=depth(W(0,0,1))-depth(wrist),id=k===1?'LeftHand':'RightHand'
  const fade=(v,s)=>v<=.005?'':v>=.995?s:'<g stroke-opacity="'+v.toFixed(3)+'" fill-opacity="'+v.toFixed(3)+'">'+s+'</g>' 
  const tip=project(W(0,29)),base=project(wrist)
  let ink1='',flesh='',detail='',wires='',digits=[]
  function segment(a,b,w){
   ink1+=line(project(a),project(b),w+5,ink)
   flesh+=line(project(a),project(b),w,'url(#'+id+'Tone)')
  }
  const loc=(a,b)=>project(W(a,b))
  const cre=(points,w=1.1,c='#8e7891')=>stroke(curve(points.map(pt=>loc(...pt))),w,c)
  const nail=(a,b,w,visible)=>{
    const v=sub(b,a),l=hypot(...v)
    if(l<1)return ''
    const pos=mix(a,b,.76)
    return fade(visible*clamp((l-1)/4),group('',path('M-2.9 -2.7Q0 -4.5 2.9 -2.7L3 1Q3 3.4 0 3.5Q-3 3.4 -3 1Z','#f5dcd1',.79,'#9c8091')+stroke('M-2 1.8Q0 2.9 2 1.8',1,'#fff5df'),'translate('+P(pos)+') rotate('+n(atan2(-v[0],v[1])/deg)+') scale('+(w/10).toFixed(2)+' '+(min(1,l/7)*w/10).toFixed(2)+')'))
  }
  segment(W(0,1.5),W(0,17),25.5)
  segment(W(-10.5,20),W(10.5,20),21.8)
  segment(W(-7,11),W(7,11),19)
  const axis=unit(sub(tip,base)),gx=base[0],gy=base[1]
  const grad='<defs><linearGradient id="'+id+'Tone" gradientUnits="userSpaceOnUse" x1="'+n(gx-19)+'" x2="'+n(gx+23)+'" y1="'+n(gy-8)+'" y2="'+n(gy+7)+'"><stop stop-color="#f4dac6"/><stop offset=".27" stop-color="#e4d5d1"/><stop offset=".78" stop-color="#c9c1d0"/><stop offset=".8" stop-color="#a9a1bb"/><stop offset="1" stop-color="#9390ab"/></linearGradient></defs>'
  detail+=fade(clamp(-pal*2),cre([[-9,7],[-10,14],[-14,22]],1.2)+cre([[-3,10],[-4,18],[-5,24]],.95)+cre([[3,11],[6,20],[6,25]],.95)+cre([[10,10],[14,16],[15,21]],1.15))
  detail+=fade(clamp(pal*2),cre([[-14,21],[-5,23],[4,22],[9,20]],1.3)+cre([[14,12],[6,13],[3,16],[2,20]],1.3)+cre([[-6,8],[0,12],[3,15]],1))
  detail+=cre([[-6,4],[0,5],[6,4]],.85,'#a38ca1')
  for(let i=0;i<4;i++){
   let x=[-15,-5,5,15][i],y=[25,29,31,28][i],b=W(x,y)
   let width=[8.8,9.65,10,9.5][i],pts=[b],marks='',shading=''
   segment(W(x*.62,16),b,11.3)
   let g=clamp(grip*(1+[.07,.04,0,-.03][i]))
   for(let j=0;j<3;j++){
    let angle=g*[1.39,2.82,3.94][j]
    let q=plus(b,mul(unit(plus(plus(mul(d,cos(angle)),mul(normal,sin(angle))),mul(across,x*.015*(1-g)))),[15.8,10.4,8.1][j]*[.79,.96,1,.93][i]))
    pts.push(q)
    const w=width*[1.05,1,.94][j]
    segment(b,q,w)
    let aa=project(b),bb=project(q),v=unit(sub(bb,aa)),r=[v[1],-v[0]]
    let visible=clamp(hypot(...sub(aa,bb))/6)
    if(r[0]<0)r=mul(r,-1)
    const offset=(a,b)=>plus(mix(aa,bb,a),mul(r,b))
    const crease=(t,wid,col)=>stroke(curve([offset(t,-wid),plus(offset(t,0),mul(v,1.05)),offset(t,wid)]),1,col)
    let show=j===0?1:clamp(1-max(0,g-.19)*3.6*clamp(-pal*2))
    shading+=fade(visible*.62*show,line(offset(.09,w*.33),offset(.92,w*.33),w*.23,'#988da8'))
    if(j===0)marks+=fade(visible,crease(.03,w*.27,'#8d778d')+line(offset(.18,-w*.3),offset(.57,-w*.3),1.4,'#f9e3cc'))
    else marks+=fade(visible*show,crease(.03,w*.28,'#806c85')+fade(clamp((hypot(...sub(aa,bb))-5)/4),crease(.24,w*.18,'#b29cab')))
    if(j===2)marks+=nail(aa,bb,w,show*clamp(-pal*cos(angle)*2))
    if(bones)wires+=line(aa,bb,1.3,'#29f9de')+dot(bb,1.4,'#ffc858')
    b=q
   }
   let projected=pts.map(project)
   const close=clamp(-pal*2)*clamp((g-.35)*2)
   marks+=fade(close,cre([[x-3,y-2],[x,y-3.9],[x+3,y-2]],1.5,'#f9e1d2')+cre([[x-4,y+1],[x-3,y+5],[x-2,y+6]],1.2,'#81768e'))
   let fold=clamp((g-.48)*3)*clamp(pal*2)
   let curlTip=curve(projected.slice(1))
   const curled=stroke(curlTip,width+2.4,'#69546e')+stroke(curlTip,width-.25,'#d4c6ce')+nail(projected[2],projected[3],width,1)
   digits.push([depth(pts[1]),group(id+['Little','Ring','Middle','Index'][i],shading+marks+fade(fold,curled))])
  }
  detail+=digits.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')
  let th=[W(10,9),W(19,13,4),W(24-7*grip,21,8+6*grip),W(28-26*grip,29,9+8*grip)]
  for(let j=1;j<4;j++)segment(th[j-1],th[j],12-j*.28)
  let ds=th.map(project),v=unit(sub(ds[3],ds[2])),perp=[-v[1],v[0]]
  const thumbFront=clamp(pal*3+.12)
  detail+=group(id+'Thumb',fade(thumbFront,stroke(curve(ds.slice(1)),14,ink)+stroke(curve(ds.slice(1)),11.5,'#dccdd0')+line(ds[1],mix(ds[1],ds[0],.62),11.5,'#dccdd0'))+fade(1-thumbFront,cre([[13,10],[16,13],[17,17]],1.2))+fade(clamp(1-(grip-.3)*4*clamp(-pal*2)),stroke(curve([plus(ds[2],mul(perp,-2.7)),plus(ds[2],v),plus(ds[2],mul(perp,2.7))]),1.2,'#8c778c'))+nail(ds[2],ds[3],10.7,clamp(-pal+grip*1.9)*clamp(1-(grip-.24)*4*clamp(-pal*2))))
  if(bones){bone(wrist,th[1],th[2],th[3]);bone(wrist,W(0,26));rig+=wires}
  return {out:ink1,fill:group(id,grad+flesh+detail)}

 }
 function arm(k){
  const raised=mode===4||guard||lift
  const root=pos(82*k,340,0)
  let goal=pos(k*115,529,14),pole=[k*.5,.2,-1]
  let c=.15+.08*sin(t+k),f=(sin(t)+1)/2
  if(mode===1&&k===1){goal=pos(74,456,37);pole=[1,1,-.23];c=.07}
  if(walk){goal=pos(k*107,512,24+k*92*cos(t));c=.29}
  if(guard||lift){
   goal=pos(k*(guard?84:110),370+k*17*sin(t),123+k*23*sin(t))
   pole=[k*.56,1,-.15];c=.91
  }
  if(mode===4){goal=pos(k*(163+12*sin(t)),241-9*cos(t),73);pole=[k,1,-.1];c=.94}
  if(mode===6){goal=pos(k*140,462,99);pole=[k*.4,1,-.7];c=f}
  goal=mix(pos(k*115,529,14),goal,power)
  pole=mix([k*.5,.2,-1],pole,power)
  c=.17+(c-.17)*power
  if(grip>=0)c=grip
  const [A,B,D]=ik(root,goal,100,96,pole)
  bone(torsoTop,A,B,D)
  let x=project(A),y=project(B),z=project(D)
  const m=flex*(raised?.85+.15*power:.85)
  const upper=tube(x,y,[[0,28],[.18,30],[.35,26],[.53,25+m*6,27+m*7],[.74,23+m*3,24+m*4],[1,18]])
  const lower=tube(y,z,[[0,18],[.22,22,23],[.42,21],[.79,15],[1,12.8]])
  const h=hand(D,B,k,c,raised)
  let base=path(upper.edge,skin,5.6)+path(lower.edge,skin,5.6)+h.out
  let paint=path(upper.edge,skin)+path(lower.edge,skin)
  const curveOn=(tube,pts,w,col)=>stroke(curve(pts.map(([u,r])=>tube.point(u,r))),w,col)
  let details=''
  const tone=(tube,arr,alpha)=>'<g opacity="'+alpha+'">'+poly(arr.map(([u,r])=>tube.point(u,r)),'#756e92')+'</g>'
  if(hypot(...sub(x,y))>52)details+=tone(upper,[[.22,17*k],[.44,21*k],[.65,18*k],[.84,10*k],[.88,18*k],[.6,26*k],[.39,23*k]],.5)
  if(hypot(...sub(y,z))>43)details+=tone(lower,[[.11,11*k],[.21,15*k],[.42,12*k],[.79,10*k],[.9,12*k],[.41,20*k],[.19,20*k]],.37)
  let sign=upper.d[0]>0?-1:1
  if(hypot(...sub(x,y))>40){
   details+=curveOn(upper,[[.22,-20*k],[.3,-10*k],[.36,4*k],[.32,16*k]],2.2,soft)
   details+=curveOn(upper,[[.42,-14*k],[.61,-20*k],[.76,-16*k],[.89,-6*k]],2.1,soft)
   details+=curveOn(upper,[[.44,21*k],[.59,23*k],[.72,19*k]],1.7,soft)
   details+=curveOn(upper,[[.02,sign*25],[.16,sign*27],[.29,sign*24]],2.7,light)
   if(k===1)details+=band(mix(A,B,.43),sub(B,A),31,18,'#574f65')
  }
  if(hypot(...sub(y,z))>30)details+=curveOn(lower,[[.13,-k*9],[.23,-k*13],[.56,-k*11]],1.9,soft)+curveOn(lower,[[.08,9*k],[.03,3*k],[.025,-6*k]],1.8,soft)
  let shape=base+paint+details+h.fill
  if(nearSide() && mode===1 && k===1 && C<0 && depth(D)<depth(pelvis)){
   const id='outsideHip'
   shape='<defs><clipPath id="'+id+'"><path d="M0 0H600V840H0Z M'+P(local(-58,451,0))+'L'+P(local(58,451,0))+'L'+P(local(63,519,0))+'L'+P(local(-63,519,0))+'Z" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#outsideHip)">'+shape+'</g>'
  }
  function nearSide(){return depth(A)-depth(torsoTop)+7>0}
  let near=depth(A)-depth(torsoTop)+7
  if(near<0&&depth(D)>depth(torsoTop)+24&&mode!==0){
   add(148,path(lower.edge,skin,5.4)+h.out+path(lower.edge,skin)+h.fill)
   shape=base+paint+details
  }
  add(near<=0?-140:depth(D)>depth(headC)+96?181:137,group(k>0?'LeftArm':'RightArm',shape))
 }
 function leg(k){
  let hip=pos(k*35,487,0,0),z=k*10,x=k*68,y=731
  if(walk){z=-k*82*cos(t);y-=max(0,k*sin(t))*52;x=51*k}
  if(guard){x=110*k;z=k*58}
  if(lift){x=56*k;if(k===1){z=62;y-=111*(.5-.5*cos(t))}}
  const [A,B,D]=ik(hip,mix([k*68,731,k*10],[x,y,z],power),126,125,[.17*k,.1,1])
  bone(pelvis,A,B,D)
  const aa=project(A),bb=project(B),cc=project(D)
  const thigh=tube(aa,bb,[[0,34],[.29,35],[.61,31],[.83,27],[1,26]])
  const calf=tube(bb,cc,[[0,26],[.27,28],[.56,26],[.84,24],[1,24]])
  const ankle=project(plus(D,[0,15,0])),toe=plus(D,[25*k,25,47]),heel=plus(D,[0,21,-7])
  const toe2=project(toe),heel2=project(heel)
  let outline='',fill='',nails=''
  const append=(a,b,r)=>{outline+=line(a,b,r+5,ink);fill+=line(a,b,r,'#c8c1d0')}
  append(cc,ankle,33);append(ankle,heel2,26);append(heel2,toe2,23)
  const axis=R([1,0,0],k*.31)
  const feet=[]
  for(let j=-2;j<=2;j++){
    let start=plus(toe,mul(axis,j*8.1)),end=plus(start,[k*3,1,12-j*k*1.6])
    let x=project(start),y=project(end)
    let w=9.6-j*k*.75
    append(project(mix(heel,start,.5)),x,w+3);append(x,y,w)
    feet.push([depth(end),line(x,y,w+1.9,'#50435c')+line(x,y,w,'#d8cfd2')+dot(y,2.4,'#f1dfd4')])
  }
  if(cos(a)>-.17)nails=feet.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')
  bone(D,toe)
  let foot=outline+fill+line(plus(heel2,[0,5]),plus(toe2,[0,6]),7,'#9f98b0')+nails
  const end=calf.point(.945,0),v=calf.d
  const hem=path('M'+P(calf.point(.86,24))+'Q'+P(calf.point(.94,0))+' '+P(calf.point(.86,-24))+'L'+P(calf.point(.984,-24))+'Q'+P(calf.point(1.056,0))+' '+P(calf.point(.984,24))+'Z','#2c345d',3.1)
  calf.edge=calf.edge.replace(/A24 24 0 0 1 /,'L')
  
  let art=foot+path(thigh.edge,cloth,5.7)+path(calf.edge,cloth,5.7)+path(thigh.edge,cloth)+path(calf.edge,cloth)
  if(lift&&k===1&&cos(a)>.3&&phase>.23&&phase<.77)art+=path(calf.edge,cloth,3)
  if(hypot(...sub(aa,bb))>72){
   art+=poly([thigh.point(.24,24*k),thigh.point(.54,20*k),thigh.point(.86,25*k),thigh.point(.42,31*k)],'#323c68')
   art+=stroke(curve([thigh.point(.29,29*k),thigh.point(.49,27*k),thigh.point(.78,23*k)]),1.7,'#6775a1')
  }
  if(hypot(...sub(aa,bb))>51)art+=stroke(curve([thigh.point(.21,-k*17),thigh.point(.43,-k*25),thigh.point(.84,-k*20)]),2,'#252443')+line(thigh.point(.85,-k*15),thigh.point(.93,k*10),2.6,'#191f41')
  art+=line(calf.point(.08,k*15),calf.point(.15,-k*8),2.4,'#20223e')+hem
  add(-80+48*clamp((depth(mix(A,B,.5))-depth(pelvis)+110)/220),group(k>0?'LeftLeg':'RightLeg',art))
 }
 leg(-1);leg(1)
 const aHip=project(pos(0,475,0,0))
 const w=hypot(cos(a)*68,sin(a)*43)
 let belt=path('M'+P(plus(aHip,[-w+6,-17]))+'q'+n(w)+' 11 '+n(2*w-12)+' 0l4 33q'+n(-w)+' 37 '+n(-2*w+4)+' 0Z',cloth,0)
 belt+=band(pos(0,467,0,0),[0,1,0],w-4,19,'#252848')
 if(cos(a)>.18){
  let f=x=>project(pos(x,478,42,0))
  const fly=project(pos(0,503,42,0))
  belt+=stroke(curve([f(-7),plus(fly,[-4,0]),plus(fly,[0,5])]),2,'#1a1d38')+line(f(3),fly,1.5,'#141b3d')
  for(let k of [-1,1])belt+=stroke(curve([f(k*38),project(pos(k*47,487,32,0)),project(pos(k*59,497,20,0))]),2.2,'#1a1e3b')
 }
 add(depth(torsoTop)+4,belt)
 add(depth(torsoTop)-1,line(project(headC),project(torsoTop),59,ink)+line(project(headC),project(torsoTop),49,shade))
 add(depth(torsoTop),group('Chest',trunk()))
 arm(-1);arm(1)
 add(174,face())
 const ordered=layers.sort((x,y)=>x[0]-y[0]).map(l=>l[1]).join('')
 let floorY=n(project([0,768,0])[1]);let background=scene?'<rect width="600" height="840" fill="url(#backdrop)"/><ellipse cx="300" cy="'+floorY+'" rx="169" ry="16" fill="#181523" opacity=".62"/>':''
 return '<svg width="600" height="840" viewBox="0 0 600 840" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round"><metadata>2026-12-13 | Reed V15 | If Kungfu</metadata>'+defs+background+ordered+(bones?rig:'')+'</svg>'
}
export function sequence(s){
 const index=Math.floor(s*7)%7,part=(s*7)%1
 const mode=[1,4,2,3,5,6,0][index]
 let e=clamp(min(part,1-part)/.22)
 return {mode,power:e*e*(3-2*e),phase:(part*(mode===2?3:mode===6?2:1))%1}
}
