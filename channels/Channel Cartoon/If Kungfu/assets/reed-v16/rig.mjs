// 2026-12-13 | Reed V16 | If Kungfu | V13 full-body, JjM6StimdM4 | articulated SVG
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
// name, body width, height, hair, shade, glint, shirt, seam, pants, pants light, pants shadow, accent
export const cast=[
 ['Reed',1,1,'#ce3728','#6b1928','#ff9d44','#fff','#765','#293568','#696f9c','#191e3c','#b8957b'],
 ['Kai',1,1,'#2057aa','#18214a','#54c7fc','#2e4169','#16233f','#797283','#c2b5ae','#3b3648','#efdfc4'],
 ['Linh',.88,.99,'#302936','#141322','#887584','#13828b','#115563','#38323f','#716878','#1c1925','#75e2d4'],
 ['Shen',.98,.94,'#fff1d5','#c6ab90','#ffffff','#842637','#451629','#c09768','#ffe0a7','#684b3a','#f8c967'],
 ['Malik',1.12,1.02,'#372832','#1d1522','#875e58','#c78560','#663927','#d88223','#ffc65a','#84411c','#f9c156'],
 ['Mei',.89,.97,'#272132','#15101e','#705564','#bb2532','#6e1630','#393344','#777185','#201b2b','#ffc344'],
 ['Frost',.97,1.01,'#e1d6dd','#85778e','#fff4db','#41305e','#231b3d','#596687','#a6b4cf','#33334b','#c9c6dc'],
 ['Theo',.94,.99,'#5d3932','#2d1c28','#d08b60','#f1dfc1','#937865','#61603d','#a39d6a','#383321','#cfb581'],
 ['Iris',.88,.96,'#8e478d','#411b52','#e795df','#994995','#562762','#5f356f','#b979c4','#341943','#f4d7fc'],
 ['Rook',1.12,1.01,'#341922','#20101d','#8d1d2b','#292533','#141321','#9a2334','#e45b56','#4c1528','#a7a0a8'],
 ['Voss',1,1.02,'#332c3d','#171622','#928591','#34303f','#171420','#38323e','#7f7881','#1b1626','#e9b44a'],
 ['Ren',.94,.98,'#ef6727','#942627','#ffc066','#f49e2a','#974322','#744632','#b87d54','#422739','#342331'],
 ['Tala',.9,1,'#008d9d','#07394b','#63f0ed','#25293d','#12162d','#236a76','#61b0b0','#173044','#3fc2cc']
]

export const moves=['Đứng thả lỏng','Chống hông','Đi bộ','Thủ thế','Gồng cơ','Nâng gối','Nắm và xoè']
export function render({index=0,angle=0,pitch=0,phase=0,mode=1,bones=false,scene=false,grip=-1,look=0,flex=1,power=1}={}){
 const i=index,[name,sx,sy,H,HD,HL,shirt,seam,pants,pantLight,pantDark,accent]=cast[i]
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
  if(i){
   const cap=(d,w=4.7)=>hairShape(d,H,w),stripe=(d,f)=>hairShape(d,f),curl=(d,w=3,col=HD)=>hairShape(d,'none',w).replace(ink,col)
   const buns=(x,y,r)=>dot([x,y],r,H,4.7)+path('M'+P([x-r*.92,y])+'q'+P([r,r*.6])+' '+P([r*1.8,-r*.12])+'q'+P([-r*.77,r*1.89])+' '+P([-r*1.8,r*.12]),HD)+stroke(curve([[x-r*.71,y-r*.32],[x-r*.44,y-r*.66],[x,y-r*.8]]),3,HL)
   const fx=(u,h)=>v(u,h)
   const pin=(z,s)=>'<g opacity="'+clamp(z*4).toFixed(3)+'">'+s+'</g>'
   const front=cos(q),dir=sin(q)
   let behind='',top='',facial=''
   const longHair=(x,y,sgn)=>group('',path('M-21 8C-16 -49 49 -70 82 -14C126 55 97 165 39 195Q68 140 52 103L40 130C54 53 23 8 -21 8Z',H,5)+path('M28 -11Q104 16 58 166Q78 108 50 80L44 102Q44 24 9 12Z',HD)+stroke('M-10 -11Q20 -53 64 -23',4,HL)+path('M-14 -5Q9 -14 28 0L21 13Q-1 1 -20 9Z',accent,3),'translate('+P([x,y])+') scale('+sgn+' 1) rotate('+n(3*sin(t)*power)+')')
   if(i===1||i===6||i===7){
    hair=cap('M291 198L294 165L255 188L278 150L250 147Q294 131 305 107L278 98Q333 103 356 88L326 68Q381 64 414 99L416 61Q435 75 435 105Q461 99 475 116L452 117Q487 133 497 170L472 159L480 206L452 174L440 196L410 135L359 166L371 142L315 173L330 150Z')+
    stripe('M263 178L321 121L306 144L379 109L351 137L413 116L457 157L431 146L410 130L368 155L380 135L321 166L338 143Z',HD)+curl('M286 115L323 112M345 77Q384 88 400 103M279 146L319 126',3.2,HL)
    if(i===6){
     hair=cap('M283 191L250 182Q290 175 311 136Q276 148 259 119Q312 130 341 88L317 60Q360 81 391 82Q407 56 447 69L424 82Q481 78 498 118L466 111Q499 137 489 181L465 168L472 215L443 169L409 134Q360 154 327 200L338 155Z')+stripe('M282 177L370 105L338 149Q391 92 449 133L415 130L330 191L344 151Z',HD)+curl('M285 132Q335 128 364 98M368 134Q402 91 454 111M410 90L426 78',4,HL)
     let m=clamp(front*3+.4)
     facial+=pin(m,path('M'+P(fx(-1.25,.18))+'Q'+P(fx(-.41,.27))+' '+P(fx(0,.12))+'Q'+P(fx(.53,.23))+' '+P(fx(1.25,.17))+'Q'+P([0,158])+' '+P(fx(-1.25,.18)),'#353042',3))
     behind+=path('M56 42Q141 7 168 46L98 50L151 96Q134 99 67 66Z',shirt,4)
    }
    if(i===7){
     let glass=''
     for(let side of [-1,1]){
      let c=fx(side*.346,-.05)
      if(c[2]>0)glass+=group('',dot([0,0],25,'none',4.6)+stroke('M-16 -10L-12 -15',2.5,'#fffcf5'),'translate('+P(c)+') scale('+max(.12,c[2]/95)+' 1)')
     }
     if(front>.1)glass+=line(fx(-.103,-.05),fx(.103,-.05),4.8)
     facial+=glass
    }
   }
   if(i===2||i===5||i===8||i===12){
    if(i===2){
     const anchor=v(2.56,-.88,104)
     behind+=longHair(anchor[0],anchor[1],1)
    }
    if(i===5){
     for(let k of [-1,1]){
      let a=v(k*1.77,-.66,125)
      let bun=group('',path('M0 2Q32 43 45 118L24 107L9 47L14 137L-6 124Q7 60 -11 14Z',shirt,4),'translate('+P(a)+') scale('+k+' 1)')+buns(a[0],a[1],39)
      behind+=bun;top+=pin(a[2]/95,bun)
     }
    }
    if(i===8)behind+=path('M-88 -38Q-145 83 -46 84L44 89Q132 73 95 -38Z',HD,5)
    hair=cap('M294 264Q263 249 277 179L253 195Q278 121 333 106Q403 78 437 112Q506 139 460 252L452 213L439 224Q453 161 417 136L369 174L377 145Q304 172 294 264Z')+stripe('M276 192Q301 149 349 145L317 164Q298 191 290 238L288 194L264 201ZM427 122Q475 128 465 210Q457 151 427 122Z',HD)+curl('M281 165Q314 114 368 112L335 130M340 132L359 126',4,HL)
    if(i===5)hair=cap('M293 244Q265 153 316 123Q385 71 446 131Q493 161 462 245L441 166L425 163L415 132L408 168L351 170L355 144L342 169L315 166Z')+curl('M309 141Q334 114 362 113M420 120L440 139',3,HL)
    if(i===8)hair=cap('M318 283Q264 258 276 204L248 222Q264 137 332 112Q376 90 395 110Q472 83 490 177L497 225L483 208Q491 271 428 282L444 260L423 267Q473 179 410 137L376 176L381 148L336 177L347 145Q295 184 318 283Z')+stripe('M277 197L301 167L285 210L305 184L309 265L285 235ZM466 156Q497 248 436 269Q479 214 466 156Z',HD)+curl('M271 181L310 137L297 161L337 122M409 116L430 118',4,HL)
    if(i===12)hair=cap('M308 282Q267 243 283 187L253 226Q266 129 349 104Q405 83 426 112Q489 109 478 207L462 232Q475 178 413 139L374 149Q313 204 330 271L310 239Z')+stripe('M368 144Q440 113 468 177L469 195Q419 154 355 175Z','#ffbf28')+stripe('M359 156Q310 171 299 253L292 182L328 135Z',HD)+curl('M269 194Q305 124 380 112L341 139M309 181L331 155',4,HL)
   }
   if(i===3||i===9){
    hair=''
    if(i===3){
     for(let k of [-1,1]){
      let c=fx(k*.42,-.32)
      if(c[2]>0)facial+=group('',path('M-19 9Q-20 -22 13 -15Q44 -10 62 12Q21 -5 -19 9Z',H,3)+path('M-12 1L19 -8L42 2Z',HD),'translate('+P(c)+') scale('+(k*min(1,c[2]/65))+' 1)')
     }
     let b=fx(0,.34)
     facial+=pin(front,group('',path('M0 3Q-35 0 -31 47L-18 35L-21 66L-13 60L1 137L17 56L23 66L20 35L31 48Q35 -1 0 3Z',H,3.5)+path('M-23 26L-11 17L0 111L8 36L19 25L11 63L1 119Z',HD)+stroke('M-28 24Q-6 17 0 7Q7 16 28 23',2.5),'translate('+P(b)+') scale('+(1-.24*abs(dir))+' 1)'))
    }else{
     let cc=fx(.52,0)
     facial+=pin(cc[2]/95,poly([[.61,-1.04],[.4,-.48],[.54,-.32],[.42,-.15],[.6,.12],[.37,.44],[.45,.65],[.44,.45],[.74,.1],[.54,-.16],[.66,-.33],[.51,-.5]].map(([x,y])=>fx(x,y)),'#a2353c'))
    }
   }
   if(i===4){
    hair=''
    for(let j=0;j<15;j++){
     let x=-90+j*13,y=-sqrt(max(0,94**2-x*x))*.86-(j%3)*4
     hair+=dot([x,y],17+(j%4),H,3.2)+stroke(curve([[x-11,y],[x-8,y-8],[x-3,y-10]]),2.3,HL)
    }
   }
   if(i===10){
    hair=cap('M290 209Q259 182 280 149L260 143Q319 62 398 103Q476 83 493 151L475 145L502 171L476 181L465 216Q445 123 391 143Q323 118 290 209Z')+curl('M307 121Q325 108 349 124M353 106Q369 109 381 130M396 126Q425 94 461 121M422 136L470 157',5,HL)
    let b=fx(0,.24)
    facial+=pin(front,group('',path('M0 0C17 -15 23 11 46 -1Q39 23 1 10Q-35 24 -46 -2Q-28 12 -15 0Q-7 -7 0 0Z',H,2.7),'translate('+P(b)+') scale('+max(.08,front)+' 1)'))
   }
   if(i===11){
    behind+=group('',path('M-5 7Q-25 -77 32 -64L19 -51Q73 -80 91 -36L64 -41Q101 -15 76 15Q53 -14 20 2Z',H,5)+stroke('M19 -24Q41 -52 69 -45',5,HL),'translate('+P(v(2.18,-1.06,105))+')')
    hair=cap('M289 204Q281 120 353 106Q464 78 477 195L429 139L389 136L347 166L351 140Q305 150 289 204Z')+curl('M308 149L343 119L340 128L378 112',4,HL)
    for(let k of [-1,1])for(let [x,y] of [[.48,.16],[.56,.12],[.64,.19],[.5,.25]]){let b=fx(k*x,y);if(b[2]>0)facial+=dot(b,2.15,'#d66536')}
   }
   if(i!==3&&i!==9&&i!==4)top+=pin(-front-.07,path('M-94 -14Q-88 -89 0 -94Q92 -82 94 -8Q91 59 21 92L1 81L-12 95Q-78 74 -94 -14Z',H,3.2)+path('M-83 1Q-25 74 73 33Q38 85 0 78L-14 88Q-67 58 -83 1Z',HD))
   return group('Head',behind+orb+features+hair+facial+top,'translate('+P(center)+')')
  }
  return group('Head',orb+features+hair,'translate('+P(center)+')')
 }
 function trunk(){
  const back=C<0,fore=back?-1:1
  const widths=[[302,28,25],[311,49,32],[324,83,43],[341,90,50],[365,84,52],[388,75,47],[421,63,39],[451,59,36],[476,63,41]]
  let arc=k=>widths.map(([y,w,r])=>{let d=hypot(C*w,S*r),pt=local(0,y,0);return plus(pt,[k*d,0])})
  let shape=curve(arc(-1))+curve(arc(1).reverse()).replace('M','L')+'Z'
  let chest=path(shape,skin,5.3)
  if(i&&i!==4){
   const wrap=[1,11].includes(i),mandarin=[3,5].includes(i)
   let deco=path('M-100 320Q-51 400 -80 460L-22 451L-64 470H-110Z M95 327Q56 408 18 431L62 420L1 456L72 445L110 356Z',seam)
   deco+=stroke('M-62 394Q-37 409 -13 406M-56 415L-26 422M28 448L66 436',3,seam)
   let front=''
   if(wrap||i===10){
    front+=path('M-42 296L0 389L44 296Z',i===10?'#fff5df':skin,4)
    if(wrap)front+=stroke('M-39 300L-1 385M41 302L-34 469',15,accent)+stroke('M49 304L-25 469',2,seam)
    else front+=path('M-16 313H16L5 332L11 367L0 387L-10 367L-5 332Z','#761b36',2)+stroke('M-62 410Q-37 469 -2 414',3,accent)
   }else if(mandarin){
    front+=stroke('M-30 309Q0 330 30 309M0 319V467',4,accent)
    for(let y=341;y<447;y+=26)front+=line([-14,y],[14,y],4,accent)+dot([-15,y],4,accent,1)+dot([15,y],4,accent,1)
   }else{
    let neck=i===7?'M-32 301Q0 358 32 301':'M-49 301Q0 408 49 301'
    front+=path(neck,skin,6,accent)
    if([2,8,12].includes(i))front+=stroke('M-71 333Q-70 383 -44 427M71 333Q70 383 44 427M-60 453Q0 468 60 453',6,accent)
   }
   let o=local(0,387,0)
   deco+='<g opacity="'+clamp(C*5)+'" transform="translate('+n(S*41)+' 0) scale('+max(.01,C)+' 1)">'+front+'</g>'
   return '<defs><clipPath id="ribcage">'+path(shape,'black')+'</clipPath></defs>'+path(shape,'url(#jersey)',5.3)+'<g clip-path="url(#ribcage)">'+group('',deco,'translate('+P(o)+') scale(1 '+cos(p)+') translate(0 -387)')+'</g>'
  }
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
  let fore=skin
  if([3,7,10].includes(i)){
   let sleeve=i===10?'#fff5df':shirt
   if(i===3)fore=shirt
   paint=path(upper.edge,sleeve)+path(lower.edge,fore)
   details=band(mix(A,B,.79),sub(B,A),25,12,i===3?seam:sleeve)
  }
  const cuff=i?band(mix(B,D,.82),sub(D,B),17,19,accent):''
  details+=cuff
  let shape=base+paint+details+h.fill
  if(nearSide() && mode===1 && k===1 && C<0 && depth(D)<depth(pelvis)){
   const id='outsideHip'
   shape='<defs><clipPath id="'+id+'"><path d="M0 0H600V840H0Z M'+P(local(-58,451,0))+'L'+P(local(58,451,0))+'L'+P(local(63,519,0))+'L'+P(local(-63,519,0))+'Z" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#outsideHip)">'+shape+'</g>'
  }
  function nearSide(){return depth(A)-depth(torsoTop)+7>0}
  let near=depth(A)-depth(torsoTop)+7
  if(near<0&&depth(D)>depth(torsoTop)+24&&mode!==0){
   add(148,path(lower.edge,fore,5.4)+h.out+path(lower.edge,fore)+cuff+h.fill)
   shape=base+paint+details
  }
  add(near<=0?-140:depth(D)>depth(headC)+96?181:137,group(k>0?'LeftArm':'RightArm',shape))
 }
 // Local coordinates: u increases toward little toe, v down, z forward.
 function footSVG(k,D,B){
  const key=k===1?'LeftFoot':'RightFoot',turn=k*(walk?.13:guard?.43:.34)
  const swing=walk?max(0,k*sin(t)):0
  const roll=power*(swing*(.18+.4*k*cos(t))+(lift&&k===1?.22*(1-cos(t)):0))
  const toeBend=power*swing*max(0,k*cos(t))*.42
  function F(u,y,z){
   if(z>43){
    const a=z-43,b=y-30
    z=43+a*cos(toeBend)+b*sin(toeBend);y=30+b*cos(toeBend)-a*sin(toeBend)
   }
   return plus(D,R([u*k,y*cos(roll)+z*sin(roll),z*cos(roll)-y*sin(roll)],turn))
  }
  const point=(...q)=>project(F(...q)),depthAt=(...q)=>depth(F(...q))-depth(D)
  const toward=depthAt(0,0,1),lateral=depthAt(1,0,0),up=depthAt(0,-1,0)
  function hull(points){
   const cross2=(x,y,z)=>(y[0]-x[0])*(z[1]-x[1])-(z[0]-x[0])*(y[1]-x[1])
   const half=ps=>{let out=[];for(let v of ps){while(out.length>1&&cross2(out.at(-2),out.at(-1),v)<=.0001)out.pop();out.push(v)}return out.slice(0,-1)}
   let ps=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
   let h=half(ps).concat(half(ps.reverse()))
   let d='M'+P(mix(h.at(-1),h[0],.5))
   h.forEach((v,i)=>d+='Q'+P(v)+' '+P(mix(v,h[(i+1)%h.length],.5)))
   return d+'Z'
  }
  function slice(z,u,top,bottom,r){
   return Array.from({length:16},(_,j)=>{let q=T*j/16
    return point(u+r*cos(q),(top+bottom)/2+(bottom-top)*sin(q)/2,z)})
  }
  const arch=3.3-1.9*lateral
  const rings=[[-19,0,20,30,8],[-15,0,10,36,13],[-6,0,-3,37,16],[6,0,-5,36,15],[17,0,7,36-arch,15],[27,0,12,36-arch,18],[38,-1,17,37,23],[45,-2,20,37,23],[51,-4,24,36,18]].map(r=>slice(...r))
  const heel=hull(rings.slice(0,5).flat()),middle=hull(rings.slice(4,6).flat()),ball=hull(rings.slice(5).flat())
  const neckHull=hull([...rings[2],...rings[3],...Array.from({length:18},(_,j)=>plus(project(mix(D,B,.108)),[16*cos(T*j/18),12*sin(T*j/18)]))])
  const footArt=[heel,middle,ball,neckHull]
  const anatomy=footArt.map(d=>path(d,'black')).join('')
  let toeOut='',toes=[]
  for(let i=0;i<5;i++){
   let u=[-18,-6.2,4,13,20.4][i],w=[6.9,5.32,4.76,4.17,3.5][i],len=[69,67.4,64,59.7,54.8][i],z0=41-i*.65
   const top=36-1.92*w
   function ts(f,fac){
    return slice(z0+f*(len-z0),u*(.93+f*.07),36-1.9*w*fac,36.9-(1-fac)*w,w*fac)
   }
   let contour=hull([...ts(0,.96),...ts(.5,1),...ts(.87,.93),...ts(1,.53)])
   toeOut+=path(contour,ink,4.7)
   const a1=point(u,top+1,len-7),b1=point(u,top+3.1,len-1)
   const upVis=clamp((toward*.82+up)*2.4)
   const nailPt=(x,y)=>point(u+x*w,top+1.5+y*3.4,len-w*1.26+y*w)
   let nail='M'+P(nailPt(-.57,.88))+'Q'+P(nailPt(-.7,-.23))+' '+P(nailPt(0,-.18))+'Q'+P(nailPt(.7,-.23))+' '+P(nailPt(.57,.88))+'Q'+P(nailPt(0,1.17))+' '+P(nailPt(-.57,.88))+'Z'
   let a=point(u-w*.58,top+.6,len-w*1.67),b=point(u+w*.58,top+.6,len-w*1.67)
   let art=path(contour,'#d4cad0',1.5,'#564861')+stroke(curve([point(u-w*.64,35,len-4),point(u,35.6,len-1.4),point(u+w*.6,35,len-4)]),1.55,'#ab98b0')
   if(upVis>.08)art+='<g stroke-opacity="'+n(upVis)+'" fill-opacity="'+n(upVis)+'">'+path(nail,'#ffe3d2',.76,'#9f8291')+line(a,b,.85,'#ab929d')+'</g>'
   toes.push([depthAt(u,31,len-4),group(key+'Toe'+(i+1),art)])
   if(bones)bone(F(u,28,z0),F(u,30,len-8),F(u,31,len))
  }
  const grad='<defs><linearGradient id="'+key+'G" gradientUnits="userSpaceOnUse" x1="'+n(project(D)[0]-10)+'" y1="'+n(project(D)[1]-6)+'" x2="'+n(project(D)[0]+4)+'" y2="'+n(project(D)[1]+38)+'"><stop stop-color="#968eac"/><stop offset=".34" stop-color="#c2bacc"/><stop offset=".8" stop-color="#e6d7d1"/><stop offset="1" stop-color="#a9a1ba"/></linearGradient><clipPath id="'+key+'Clip">'+anatomy+'</clipPath></defs>'
  let contour=footArt.map(d=>path(d,ink,5)).join('')
  let fill='<g clip-path="url(#'+key+'Clip)"><rect x="'+n(project(D)[0]-110)+'" y="'+n(project(D)[1]-90)+'" width="220" height="190" fill="url(#'+key+'G)"/>'
  const side=lateral>0?1:-1
  const guide=(pts,w,c)=>stroke(curve(pts.map(v=>point(...v))),w,c)
  const topLine=(u,z)=>point(u,14+z*.19,z)
  if(abs(lateral)>.55)fill+=guide([[side*12,33,-13],[side*14,34,1],[side*14,32-arch,19],[side*16,32-arch,27],[side*21,34,41]],1.25,'#a499af')
  fill+=guide([[side*14,10,-6],[side*16,15,-4],[side*14,18,1],[side*13,16,4]],1.55,'#877b94')
  if(toward>-.4)fill+=guide([[-8,6,11],[-7,12,19],[-13,18,37]],1.25,'#a599ac')+guide([[4,11,17],[7,15,26],[12,20,38]],1.15,'#aea0ae')
  else fill+=guide([[-9,15,-15],[0,20,-17],[10,16,-15]],1.35,'#9387a2')
  fill+='</g>'
  let digits=toes.sort((a,b)=>a[0]-b[0]).map(s=>s[1]).join('')
  bone(D,F(0,25,-10),F(0,28,41))
  return group(key,grad+toeOut+contour+(toward<-.05?digits+fill:fill+digits))
 }
 function leg(k){
  let hip=pos(k*35,487,0,0),z=k*10,x=k*68,y=731
  if(walk){z=-k*82*cos(t);y-=max(0,k*sin(t))*52;x=51*k}
  if(guard){x=110*k;z=k*58}
  if(lift){x=56*k;if(k===1){z=62;y-=111*(.5-.5*cos(t))}}
  const [A,B,D]=ik(hip,mix([k*68,731,k*10],[x,y,z],power),127,126,[.17*k,.1,1])
  bone(pelvis,A,B,D)
  const aa=project(A),bb=project(B),cc=project(D)
  const thigh=tube(aa,bb,[[0,34],[.29,35],[.61,31],[.83,27],[1,26]])
  const calf=tube(bb,cc,[[0,26],[.27,28],[.56,26],[.84,24],[1,24]])
  const foot=footSVG(k,D,B)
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
 let jersey='<defs><linearGradient id="jersey"><stop stop-color="'+seam+'"/><stop offset=".24" stop-color="'+shirt+'"/><stop offset=".7" stop-color="'+shirt+'"/><stop offset=".95" stop-color="'+seam+'"/></linearGradient></defs>'
 let output='<svg width="600" height="840" viewBox="0 0 600 840" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round"><metadata>2026-12-13 | '+name+' V16 | If Kungfu</metadata>'+defs+jersey+background+group(name,ordered+(bones?rig:''),'translate(300 778) scale('+sx+' '+sy+') translate(-300 -778)')+'</svg>'
 if(!i)return output
 const palette={'#696f9c':pantLight,'#6775a1':pantLight,'#293568':pants,'#424e81':pants,'#323c68':pants,'#252848':seam}
 for(const c of '212749 191e3c 2c345d 252443 1a1d38 141b3d 1a1e3b 191f41 20223e'.split(' '))palette['#'+c]=pantDark
 if(i===4){
  for(const [colors,tint] of [['ffe2bd f9e3cc ffe3d2 f4dac6 f5dcd1 f9e1d2 fff2dc fff4e5 fff5df','#efb280'],['efdbd0 e8d7d1 e4d5d1 e6d7d1 dccdd0 ddcfd0 d4c6ce d4cad0','#bf7855'],['bfbdcf ccc6d2 bcb8cc c2bacc c9c1d0','#965238'],['9590ad 9d98b6 968eac 9691b0 9390ab 9c8091 9f8291 9c8091 9387a2 978da0 978da1 988da8 a099b0 a38ca1 a499af a599ac a9a1ba a9a1bb ab929d ab98b0 aea0ae b29cab','#713a31'],['8884a6 817c9e 857f99 877b94 8c778c 8d778d 8e7891 81768e 806c85 776e87 756e92','#502630']])for(const c of colors.split(' '))palette['#'+c]=tint
 }
 return output.replace(/#[0-9a-f]{6}/gi,c=>palette[c]||c)
}
export function sequence(s){
 const index=Math.floor(s*7)%7,part=(s*7)%1
 const mode=[1,4,2,3,5,6,0][index]
 let e=clamp(min(part,1-part)/.22)
 return {mode,power:e*e*(3-2*e),phase:(part*(mode===2?3:mode===6?2:1))%1}
}
