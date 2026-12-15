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
import {extra,tones} from './ensemble.mjs'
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
 ['Tala',.9,1,'#008d9d','#07394b','#63f0ed','#25293d','#12162d','#236a76','#61b0b0','#173044','#3fc2cc'],
 ...extra
]

export const moves=['Đứng thả lỏng','Chống hông','Đi bộ','Thủ thế','Gồng cơ','Nâng gối','Nắm và xoè','Chạy','Bật nhảy','Bay','Đấm','Đá cao','Hít đất','Squat','Bật dang tay chân','Vươn vai','Vẫy tay']
export const actions=[
 ['run',.78,65,.05],['jump',1.45,33,.5],['fly',2.6,75,.2],
 ['punch',1.12,72,.4],['kick',1.55,63,.48],['pushup',1.85,84,.38],
 ['squat',2.1,55,.5],['jack',1.25,0,.5],['stretch',3.4,-15,.5],['wave',2.2,-18,.4]
]
export function render({index=0,angle=0,pitch=0,phase=0,mode=1,bones=false,scene=false,grip=-1,look=0,flex=1,power=1,blinkKey,smileKey,jaw=0,props={}}={}){
 const i=index,[name,sx,sy,H,HD,HL,shirt,seam,pants,pantLight,pantDark,accent,spec]=cast[i]
 const body=spec?.body
 // Keep anatomy in world space so the projected bones follow the clothes.
 const stretch=body?body.spine/147:1
 const skull=body?704/(196*body.heads):1
 const headY=body?64+97*skull:197
 const shoulderY=body?236:340
 const legSpan=body?731-shoulderY-body.spine+5:253
 const t=phase*T,walk=mode===2,guard=mode===3,lift=mode===5
 const active=mode>=7,run=mode===7,jump=mode===8,fly=mode===9,punch=mode===10,kick=mode===11,push=mode===12,squat=mode===13,jack=mode===14,stretchUp=mode===15,wave=mode===16
 const ease=x=>.5-.5*cos(PI*clamp(x))
 const pulse=(a,b,c,d)=>ease((phase-a)/(b-a))*(1-ease((phase-c)/(d-c)))
 const beat=.5-.5*cos(t),reachHit=pulse(.24,.39,.43,.7),shift=pulse(.015,.30,.69,.975)
 const chamber=pulse(.14,.386,.61,.88),extend=pulse(.352,.493,.493,.666)
 const back=kick?.13*chamber+.19*extend:0
 const air=jump?max(0,1-((phase-.5)/.29)**2):0
 const crouch=pulse(.005,.13,.13,.21)+pulse(.79,.87,.87,.999)
 const L=731-shoulderY
 // Rotate the 3D camera into the torso frame and retain the screen roll.
 const tilt=push?Math.acos((body?139-107*beat:103-70*beat)/L):fly?(1.36+.055*sin(t)):0
 const azimuth=angle*deg,elevation=pitch*deg
 const a=tilt?atan2(sin(azimuth)*cos(elevation),cos(azimuth)*cos(elevation)*cos(tilt)-sin(elevation)*sin(tilt)):azimuth
 const p=tilt?Math.asin(max(-1,min(1,sin(elevation)*cos(tilt)+cos(azimuth)*cos(elevation)*sin(tilt)))):elevation
 const bank=tilt?atan2(sin(azimuth)*sin(tilt),cos(elevation)*cos(tilt)-cos(azimuth)*sin(elevation)*sin(tilt)):0
 // Keep both soles planted. Shift the pelvis over the supporting leg.
 const rest=body&&!walk&&!guard&&!lift&&!active
 const stance=body?.stance??68
 const weight=rest?power*(mode===1?-.26:mode===0?.12+.025*sin(t):.04):0
 const baseAngle=body?(body.slimHands?.115:.185):.34
 let rise=walk?5+7*cos(2*t):guard?18+6*sin(t):lift?9*(1-cos(t)):2*sin(t)
 if(run)rise=11+14*cos(2*t)
 if(jump)rise=64*crouch-147*air
 if(fly||push)rise=0
 if(punch)rise=28+12*reachHit
 if(kick)rise=9+12*pulse(.01,.14,.14,.32)+8*pulse(.74,.86,.86,.99)-7*shift
 if(squat)rise=12+beat*(body?132:102)
 if(jack)rise=34*beat-36*sin(t)**2
 rise*=power
 const yaw=push||fly?0:run?.28*cos(t):punch?-.21+.53*reachHit:kick?.11*chamber+.13*extend:power*(walk?.16*sin(t):guard?-.32+.14*sin(t):.045*sin(t))
 const lean=kick?stance*shift:punch?20*reachHit:run?-11*sin(t):stance*weight+power*(lift?-27*(1-cos(t)):walk?(body?-9:3)*sin(t):0)
 const pos=(x,y,z,spin=yaw)=>{
  const v=plus([lean,shoulderY+(y-340)*stretch+rise,0],R([x,0,z],spin))
  if(!back)return v
  const dy=(y-487)*stretch
  return [v[0],v[1]+dy*(cos(back)-1)-v[2]*sin(back),dy*sin(back)+v[2]*cos(back)]
 }
 function camera(v){
  const [x,y,z]=R(sub(v,[0,405,0]),a)
  return [x+300,y*cos(p)+z*sin(p)+415,z*cos(p)-y*sin(p)]
 }
 const project=v=>camera(v).slice(0,2),depth=v=>camera(v)[2]
 let rig='',layers=[],uid=0
 function bone(...vs){for(let j=1;j<vs.length;j++){let a=project(vs[j-1]),b=project(vs[j]);rig+=line(a,b,3,'#16f9d7')+dot(a,4,'#f6f465',1)+dot(b,4,'#f6f465',1)}}
 let add=(z,s)=>layers.push([z,s])
 const torsoTop=pos(0,323,0),pelvis=pos(0,468,0,0),headC=pos(0,340+(headY-shoulderY+power*2*sin(t))/stretch,2),neck=pos(0,body?318:305,0)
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
  const q=kick?a+look*deg-.05*chamber:a+yaw+look*deg+power*.1*sin(t),center=project(headC),radius=95
  const v=(az,el,r=95)=>{const x=sin(az+q)*cos(el)*r,y=sin(el)*r,z=cos(az+q)*cos(el)*r;return [x,y*cos(p)+z*sin(p),z*cos(p)-y*sin(p)]}
  const blink=1-.92*(blinkKey??(power*max(0,1-abs(phase-.7)/.043)))
  if(spec){
   const smile=smileKey??spec.smile,{style,iris,tone,lashes,eye}=spec,[gleam,base,mid,shadow,dark]=tones[tone]
   const is=(...list)=>list.includes(style),old=is('sage','knot','bald'),brow=is('crest','tails','sage','knot')?HD:H
   const at=(x,y,s=1,h=s,r=0)=>'translate('+n(x)+' '+n(y)+') rotate('+n(r)+') scale('+s+' '+h+')'
   const fade=(s,f)=>'<g opacity="'+clamp(f)+'">'+s+'</g>'
   // Cranial width is independent of the body build. Blend the jaw into
   // the mandibular angle and chin in profile as the head turns.
   const side=abs(sin(q)),dir=sin(q)<0?-1:1,back=clamp(-cos(q))
   const [breadth,jawWidth,chin]=[
    [.71,66,20],[.80,81,39],[.75,69,23],[.77,72,30],[.69,61,19],
    [.74,70,29],[.72,67,21],[.72,69,24],[.72,69,25],[.79,78,34],
    [.74,71,23],[.74,75,30],[.70,63,19],[.76,73,26],[.72,65,22],
    [.77,76,34],[.69,63,18],[.75,72,27],[.71,67,21],[.74,74,31]
   ][i-13]
   const headWidth=(breadth+(.93-breadth)*side**2)*sy/sx
   const turn=side**1.65,tip=sin(p)*42*(1-back)
   const outline=[
    [0,-97], [57,-80],[86,-49],[94,-12],[93,16],[88,37],
    [jawWidth,66],[chin+17,87],[chin,96],[0,99],[-chin,96],[-chin-17,87],
    [-jawWidth,66],[-88,37],[-93,16],[-94,-12],[-86,-49],[-57,-80]
   ]
   const profile=[[0,-97],[53,-82],[81,-51],[87,-14],[84,3],[86,29],
    [85,43],[83,56],[79,66],[78,81],[65,91],[35,85],
    [-11,64],[-58,53],[-88,26],[-95,-12],[-85,-49],[-55,-81]]
   const contour=outline.map(([x,y],j)=>{
    const [u,h]=profile[j],lower=clamp((y-15)/75)
    let X=x+(u-x)*turn,Y=y+(h-y)*turn
    X+=side*(1-turn)*lower*28
    Y-=back*lower*20
    Y+=tip*clamp((Y+30)/90)*(1-.45*abs(X)/96)*(tip>0?.28:.86)
    return [dir*X,Y]
   })
   const skinShape=curve([...contour.slice(1),contour[0],contour[1]])+'Z'
   const v=(az,el,r=95)=>{
    const A=q+az,x=sin(A)*cos(el)*r,y=sin(el)*r,z=cos(A)*cos(el)*r
    return [x,y*cos(.66*p)+z*sin(.66*p),z*cos(p)-y*sin(p)]
   }
   let rear='',front='',details='',locks='',extras=''
   const ball=(az,el,r,size,item)=>{
    let [x,y,z]=v(az,el,r)
    let layer=group('',item,at(x,y,size))
    if(z>52)extras+=layer
    else rear+=layer
   }
   const bun=dot([0,0],31,H,4)+path('M-29 3Q-10 23 26 -12Q27 18 9 27Q-20 36 -29 3',HD)+stroke('M-23 -10Q-13 -27 8 -23M-12 -13L-2 -18',3,HL)
   const puff=Array.from({length:9},(_,j)=>dot([22*sin(j*T/9),22*cos(j*T/9)],15,H,3)).join('')+dot([0,0],29,H)+stroke('M-27 -9Q-25 -19 -14 -15Q-11 -29 2 -22M8 -15Q19 -22 23 -9',4,HL)
   if(is('crane','sage','knot','ronin'))ball(PI,is('knot')?-.57:-1.29,114,is('sage')?.81:1.05,bun+stroke('M-23 19Q0 14 25 18',7,accent))
   if(is('mane','veil','braid','bob','tails','ronin'))rear+=group('',path('M-99 -3Q-102 -102 0 -101Q106 -98 98 0L108 91Q67 116 0 101Q-56 114 -106 89Z',HD,5)+stroke('M-89 18L-94 83M87 30L94 87',4,H),at(-sin(q)*31,0,1,is('bob')?.76:1))
   for(let k of [-1,1]){
    if(is('puffs','twins','tails'))ball(k*1.92,is('twins')?-.23:is('tails')?-.18:-.87,113,1,is('puffs')?puff:bun)
    if(is('twins','braid','tails')){
     if(k===1&&is('braid'))continue
     for(let j=5;j>=0;j--)ball(k*(1.95+.09*sin(j)),.08+j*.19,112+j*9,.68-j*.05,j===5?dot([0,0],24,accent,4):bun)
    }
    let [x,y,z]=v(k*1.62,.126,92)
    const ear=group('',dot([0,0],16,base,3)+stroke('M-9 -3Q0 -17 9 -5L1 4',3,dark),at(x,y,.83,1.39))
    if(z>12)front+=ear;else rear+=ear
    if(z>-14&&(lashes||is('wave','crest','turban')))front+=group('',dot([0,0],6,accent,2)+(is('veil','crane','braid')?path('M0 4L6 18L0 25L-6 18Z',accent,2):''),at(x,y+21))
   }
   let orb='<defs><radialGradient id="cheek" cx="46%" cy="38%" r="64%"><stop stop-color="'+gleam+'"/><stop offset=".29" stop-color="'+base+'"/><stop offset=".79" stop-color="'+mid+'"/><stop offset=".8" stop-color="'+shadow+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient></defs>'+path(skinShape,'url(#cheek)',4.6)
   // Tangent frame for each feature. Compress the far eye at the silhouette.
   function place(az,el,s,w=1,h=1,rot=0){
    let [x,y,z]=v(az,el),c=cos(az+q)
    if(az!==0)x-=sin(q)*(8+side*7)
    if(az===0&&el<.25)x-=sin(q)*10
    if(az===0&&el>.25){
     const profile=clamp((.63-c)*2.25)
     if(c<-.16)return ''
     const beard=el===.64
     x-=sin(q)*(beard?profile*16+9:4+profile*2)
     return fade(group('',s,at(x,y,w*max(beard?.43:.41,c)*(beard?1-.2*side:1),h,-sin(q)*sin(p)*30+(beard?sin(q)*12:0))), (c+.16)*6)
    }
    if(z<0||c<0)return ''
    return fade(group('',s,at(x,y,w*max(.13,c),h,-sin(az+q)*sin(p)*33+rot)),min(c,z/95)*7)
   }
   for(let k of [-1,1]){
    let az=k*(.416+.008*(i%4)),tall=[.74,1,1.12][eye]
    let eyePath='M-20 1Q-6 -19 18 -7Q21 3 14 10Q-3 17 -20 1Z'
    let lid='M-20 1Q-6 -19 18 -7'
    let e=path(eyePath,'#fff9ed',2.4)+dot([0,0],10.6,iris,1.8)+path('M-9 -3Q0 -10 9 -3Q4 -13 -6 -8Z',HD)+dot([0,0],6.2,ink)+dot([-4*k,-4],3.4,'white')+dot([4*k,4],1.6,'white')+stroke(lid,3.9)
    if(lashes)e+=path('M4 -11Q17 -10 25 -16L19 -6L24 -7L18 0Z',ink)
    let eyes=group('',e,at(0,0,1,tall*blink))
    eyes+=stroke('M-13 -14Q2 -23 14 -16',1.7,dark)
    if(old)eyes+=stroke('M-10 14Q5 22 17 11M19 4L25 7M18 7L22 12',1.9,dark)
    if(is('twins','wave','bowl','coils'))for(let [x,y] of [[3,21],[11,17],[17,23],[-3,17]])eyes+=dot([x,y],1.6,dark)
    if(lashes)eyes+=fade(group('',dot([0,0],14,'#f45964'),at(10,19,1,.39)),.24)
    if(is('knot','bowl'))eyes+=dot([0,1],25,'none',3.4)+stroke('M-16 -12L-11 -17M25 -3L41 -8',3,is('knot')?accent:ink)
    details+=place(az,.012,eyes,k,.73,k*(eye===0?-7:eye===2?5:0))
    details+=place(az,-.202,path('M-21 4Q-19 -3 -13 -3Q9 -11 23 -1Q10 -4 -16 6Z',brow,1.4),k,lashes?.83:1.36,k*(guard?-17:smile<0?-13:smile===2?7:-3))
   }
   if(is('knot','bowl'))details+=place(0,.012,stroke('M-16 0Q0 -6 16 0',3))
   if(old)details+=place(0,-.395,stroke('M-21 -6Q0 -10 21 -6M-15 1Q0 -2 14 1',1.6,shadow))
   if(is('braid','turban'))details+=place(0,-.4,dot([0,0],5,accent,1.5))
   if(is('ronin','fade'))details+=place(-.66,.14,stroke('M-6 -8L6 17M0 -9L8 8',2.3,dark))
   if(is('bob','veil'))details+=place(.42,.21,dot([0,0],2.3,ink))
   const d=sin(q),nose=5+tone*.8+(i%3)
   if(cos(q)>-.14){
    const [x,y]=v(0,.332)
    details+=fade(group('',path('M-4 -23Q-3 -5 '+n(d*nose)+' 0Q8 9 -5 6L-9 2Z',shadow)+stroke('M-9 3Q-7 1 -4 5M3 5Q6 2 9 3',1.9,dark)+stroke('M-3 -2L0 -3',2.7,gleam),at(x-6*d,y,1.58*max(.1,cos(q)),1.12)),cos(q)*6)
    details+=fade(group('',path('M-4 -26Q2 -9 11 0Q12 5 -4 8',base,2.5)+stroke('M-6 6L-2 5',2,dark),at(x-6*d,y,d*(nose+5)/10,1,-sin(q)*sin(p)*34)),(abs(d)-.65)*4)
   }
   if(is('sage','turban','bald','mane','ronin','sweep')){
    let long=is('sage')?40:is('sweep')?-22:is('ronin')?-12:4
    details+=place(0,.64,path('M-65 -30Q-56 6 -32 11L-26 -13Q0 -20 26 -13L32 11Q56 6 65 -30Q63 30 0 '+(58+long)+'Q-63 30 -67 -30Z M-25 -8Q-34 20 0 20Q34 20 25 -8Z',H,2.6)+stroke('M-15 24L-9 '+(30+long/3)+'M4 24L2 '+(34+long/3),3,HL))
   }
   let mouth=smile===2?path('M-21 -5Q0 0 21 -6Q16 14 0 14Q-16 14 -21 -5Z','#692638',2.6)+path('M-18 -3Q0 2 18 -4L14 2Q0 6 -14 2Z','white')+path('M-9 10Q0 5 9 10Q0 15 -9 10','#ff8891'):path('M-17 '+(-smile*4)+'Q0 -3 17 '+(-smile*5)+'Q0 12 -17 '+(-smile*4),lashes?'#b84055':shadow)+stroke('M-17 '+(-smile*4)+'Q0 '+(smile*6)+' 17 '+(-smile*5),2.7)
   if(jaw>.045)mouth=path('M-16 -3Q0 -7 16 -3Q14 '+(jaw*28)+' 0 '+(jaw*19)+'Q-14 '+(jaw*28)+' -16 -3Z','#662238',2.3)+stroke('M-10 -2Q0 0 10 -2',2.5,'#fff4df')
   details+=place(0,.598,mouth+stroke('M-5 9Q0 11 5 9',1.8,gleam),1.34+(i%4)*.05,.86)
   if(is('sage','turban','bald'))details+=place(0,.467,path('M0 -3Q-13 -8 -35 12Q-18 17 0 6Q16 16 35 12Q15 -8 0 -3Z',H,2))
   // Visible hairline sampled in camera longitude, with a circular outer silhouette.
   if(!is('bald')){
    const edge=[],trim=[]
    for(let j=0;j<=56;j++){
     let u=PI*(j/56-.5),b=u-q,c=cos(b),f=clamp((c-.05)*2.2)
     let fringe=is('bob','bowl','tails')?-.52:is('fade','crest','veil','turban')?-.92:-.74
     if(is('crane','sweep','wave','punk','ronin'))fringe+=.21*sin(4*b+1)+.05*cos(9*b)
     if(is('coils','mane','puffs'))fringe+=.095*cos(16*b)
     if(is('braid','twins','knot'))fringe+=.13*cos(5*b)
     let lat=(1-f)*(.12-.49*min(0,c))+f*fringe+sin(.66*p)*cos(u)*.84
     for(let [r,pts] of [[0,edge],[-.14,trim]])pts.push([96*cos(lat+r)*sin(u),96*sin(lat+r)])
    }
    let close=(pts,r)=>{
     const x=r+2-turn*6, right=x-6*dir*turn,left=x+6*dir*turn
     return 'M'+pts.map(P).join('L')+'Q'+(right+2)+' 5 '+right+' -17C'+(right-3)+' -133 '+(-left+3)+' -133 '+(-left)+' -17Q'+(-left-2)+' 5 '+P(pts[0])+'Z'
    }
    locks+=path(close(edge,100),H,4)+path(close(trim,98),H)
    locks+=stroke('M-80 -46Q-52 -88 -12 -89M4 -89L18 -87',4,HL)
    if(is('veil','turban'))locks+=path('M-99 9Q-115 -92 -13 -107Q104 -125 101 11Q74 -47 0 -63Q-75 -48 -99 9Z',is('veil')?shirt:H,4)+stroke('M-91 -21Q-33 -76 64 -81M-59 -80L14 -56L74 -29',5,is('veil')?accent:HL)+dot([0,-64],10,accent,3)
    if(is('crest','punk','sweep','wave','ronin','crane')){
     const spikes=is('crest','punk')
     locks+=group('',path(spikes?'M-44 -79L-64 -117L-27 -101L-18 -137L7 -109L49 -126L39 -98L77 -102L49 -71L12 -52L15 -71L-31 -52Z':'M-77 -48Q-106 -111 -26 -105L-46 -119Q20 -129 53 -98L87 -100Q80 -67 30 -60L41 -77Q16 -47 -45 -38L-26 -64Q-58 -42 -77 -15Z',H,4)+stroke(spikes?'M-19 -113L-9 -85L22 -102M-37 -85L-33 -79':'M-64 -77Q-36 -104 10 -95M-19 -76L6 -85',4,HL)+path('M-14 -66L32 -82L9 -66L37 -69L4 -56Z',HD),at(sin(q)*54,-5,max(.46,abs(cos(q))),1))
    }
    if(is('coils','mane','puffs','bowl','fade')){
     for(let j=0;j<15;j++){
      let u=j*.218-1.53; if(abs(u)>1.02&&u*sin(q)>.52)continue;let r=is('fade')?9:is('coils','mane')?21:13
      locks+=dot([94*sin(u),-94*cos(u)],r+j%3,H,3)
     }
     locks+=path('M-94 -3A94 94 0 0 1 94 -3L72 -42Q0 -99 -72 -42Z',H)+stroke('M-72 -69Q-59 -85 -46 -82M-38 -90Q-29 -98 -17 -95',4,HL)
    }
    if(is('crane','tails','bob','twins','braid','veil','knot')){
     for(let k of [-1,1]){
      let [x,y,z]=v(k*1.03,-.48,98)
      if(z>0)locks+=fade(group('',path('M-11 -6Q-8 10 15 54L25 80Q34 23 14 -14',H,3)+stroke('M7 1L20 36',3,HL),at(x,y,k*clamp(z/40),1)),z/20)
     }
    }
    if(is('crane','bob','twins','tails','knot')){
     let [x,y,z]=v(-.88,-.63,103)
     if(z>0)locks+=fade(group('',Array.from({length:5},(_,j)=>dot([10*sin(j*T/5),10*cos(j*T/5)],7,accent,1.6)).join('')+dot([0,0],6,'#fff4bf',2),at(x,y)),z/25)
    }
   }
   return group('Head',group('',rear+orb+details+locks+front+extras,'scale('+(headWidth*skull)+' '+skull+')'),'translate('+P(center)+')')
  }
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
  for(let k of [-1,1]){
   let az=k*.346,b=v(az,-.046),scale=clamp(b[2]/95)
   if(scale<=0)continue
   let at=(x,y)=>v(az+x,y)
   let E=stroke(curve([at(-.16,-.34),at(0,-.355),at(.16,-.342)]),5.8)
   E+=group('',dot([0,0],10.8,ink)+dot([3,-5],2,'#fff4e5'),'translate('+P(b)+') scale('+n(scale*.91)+' '+n(blink)+')')
   E+=stroke(curve([at(-.14,-.046-.11*blink+.022*k),at(.14,-.046-.11*blink-.022*k)]),4.8)
   features+='<g opacity="'+clamp(scale*8)+'">'+E+'</g>'
  }
  if(jaw>.045&&v(0,.33)[2]>0)features+=group("",dot([0,0],10,"#532338",2),"translate("+P(v(0,.33))+") scale("+max(.2,cos(q))+" "+jaw+")")
  else if(v(0,.33)[2]>0)features+='<g opacity="'+clamp(v(0,.33)[2]/28)+'">'+stroke(curve([v(-.16,.318),v(-.04,.367),v(.06,.36),v(.176,.294)]),4.6)+'</g>'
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
 // Fit a continuous garment to projected body sections. The outer
 // contour rotates with the skeleton, including the waist and side seam.
 function dressed(){
  const {shoulder,chest,waist,hip,arm,skirt}=body
  const belly=['Bao','Jun','Koa','Greta'].includes(name)
  const neck=spec.lashes?20:arm*.72+4
  const rows=[[316,neck+1,22],[322,shoulder*.66,33],[336,shoulder+3,chest*.49],[350,chest,chest*.59],[368,chest*.99,chest*(spec.lashes?.70:.59)],[390,(chest+waist)*.49,waist*(belly?.81:.73)],[420,waist,waist*(belly?.85:.68)],[440,waist*.94+hip*.06,waist*.72],[466,hip*.94,hip*.62],[489,hip,hip*.62],[506,hip*.93,hip*.56]]
  const edge=k=>rows.map(([y,w,r])=>plus(local(0,y,0),[k*hypot(w*C,r*S),0]))
  const shorts=['Atlas','Nia'].includes(name)
  const trouser=shorts?shirt:pants
  const left=edge(-1),right=edge(1)
  if(!skirt){
   for(const side of [left,right]){
    const k=side===left?-1:1
    side.splice(-2,2,plus(local(0,482,0),[k*hypot(hip*C,hip*.61*S),0]),plus(local(0,494,0),[k*hip*.55*abs(C),0]))
   }
  }
  const outline=curve(left)+(skirt?'':'Q'+P(local(0,511,0))+' '+P(right.at(-1)))+curve(right.reverse()).replace('M','L')+'Z'
  const fabric='url(#jersey)',ivory='#fff2d9'
  const shape=(d,col,w=0)=>path(d,col,w),trim=(d,w=5,col=accent)=>stroke(d,w,col)
  const jewel=(x,y,r=7,c=accent)=>dot([x,y],r,c,2)
  const repeat=(num,fn)=>Array.from({length:num},(_,j)=>fn(j)).join('')
  const halves=fn=>[-1,1].map(fn).join('')
  const neckV=shape('M-37 297L0 354L37 297Z',skin,3)
  const round=shape('M-39 296Q0 383 39 296Z',skin,3)
  const cross=neckV+trim('M-36 300L0 354M40 298L-43 427',14)+trim('M48 301L-34 427',3,seam)
  const buttons=(y,num,gap)=>repeat(num,j=>jewel(0,y+j*gap,4))
  const zip=trim('M0 306V445',6,seam)+trim('M0 310V441',2,accent)
  const panel=shape('M-110 388L0 428L110 388V462H-110Z',seam)
  let art=''
  switch(name){
   case 'Yuna': art=cross+trim('M-73 347Q-55 379 -54 411',3)+repeat(5,j=>jewel(38+9*sin(j*T/5),361+9*cos(j*T/5),5,ivory))+jewel(38,361,4);break
   case 'Atlas':art=shape('M-49 296Q0 427 49 296Z',skin,4)+trim('M-72 308Q-83 377 -51 383M72 308Q83 377 51 383',9)+panel+trim('M-74 377L0 404L74 377',8)+trim('M-66 361L0 386L66 361',4,ivory);break
   case 'Suri':art=round+trim('M-60 318Q0 404 60 318M-66 324Q0 426 66 324',5)+repeat(7,j=>jewel((j-3)*15,380-(j-3)**2*2.6,6))+shape('M-17 380L0 400L17 380L0 363Z',accent,2);break
   case 'Bao':art=trim('M-38 310Q0 337 38 310M0 323V455',4)+repeat(4,j=>line([-21,343+25*j],[21,343+25*j],4,accent)+jewel(-18,343+25*j,4)+jewel(18,343+25*j,4));break
   case 'Nova':art=shape('M-60 302L0 367L60 302Z',seam)+trim('M-68 318L0 384L68 318M-78 370L-42 394V439M78 370L42 394V439',6)+shape('M0 332L14 351L0 370L-14 351Z',accent,2)+zip;break
   case 'Diego':art=neckV+trim('M-38 300L0 349L38 300M0 352V448',6,ivory)+buttons(366,4,18)+shape('M18 350H59L55 377L38 387L21 377Z',seam,2)+trim('M23 357H54',4,ivory);break
   case 'Asha':art=round+shape('M-88 312L-54 297Q-10 358 82 396L61 433Q-48 386 -88 312Z',pants,3)+trim('M-73 307Q-24 373 73 411M-84 312Q-35 386 61 427',4)+jewel(-42,346,14)+jewel(-42,346,7,shirt);break
   case 'Jett':art=shape('M-85 320L-27 300L0 339L28 300L85 320V354H-85Z',ivory)+zip+trim('M-61 388L-19 417M61 388L19 417',8,seam)+trim('M-70 357H70',6)+jewel(0,347,6);break
   case 'Greta':art=round+shape('M-57 309Q-32 293 0 342Q32 293 57 309Q47 367 0 345Q-47 367 -57 309Z',ivory,3)+trim('M0 344V445',8,seam)+buttons(349,4,24)+trim('M-64 395H-31M31 395H64',6);break
   case 'Koa':art=shape('M-93 306H58L-91 401Z',skin,3)+trim('M-99 419L76 311',20,seam)+repeat(7,j=>jewel(-70+21*j,401-13*j,7))+trim('M-65 440L83 347',4);break
   case 'Nia':art=round+trim('M-58 302Q0 408 58 302M-78 349L-45 420M78 349L45 420',8,ivory)+shape('M-20 363H20V396L0 407L-20 396Z',seam,2)+trim('M-10 373H9L-4 396',6,ivory);break
   case 'Leon':art=shape('M-50 298L0 398L50 298Z',ivory,3)+shape('M-14 317H14L6 334L13 371L0 397L-13 371L-6 334Z',pants,2)+trim('M-49 320L-56 346L0 401L56 346L49 320',5,seam)+buttons(405,2,20)+trim('M26 358H57',4);break
   case 'Zara':art=trim('M-34 307Q0 324 34 307M0 315Q15 343 61 348L53 424',4)+repeat(4,j=>jewel(13+j*13,329+6*j,4))+trim('M-53 417Q-48 388 -13 372',3)+repeat(5,j=>jewel(-40+j*5,405-j*7,5));break
   case 'Jun':art=shape('M-66 301Q0 370 66 301L48 299H-48Z',seam,3)+trim('M-22 323L-16 365M22 323L16 358',4,ivory)+shape('M-35 379H35L61 416L55 435H-55L-61 416Z',seam,3)+trim('M-38 384L-56 409M38 384L56 409',4,accent);break
   case 'Faye':art=shape('M-42 303V349Q0 358 42 349V303Z',skin,3)+shape('M-51 361Q0 376 51 361L39 443H-39Z',seam,3)+repeat(3,j=>trim('M-23 '+(372+18*j)+'l46 18m0 -18l-46 18',3))+trim('M-42 311V350Q0 363 42 350V311',5);break
   case 'Idris':art=trim('M-33 307L40 356V451M-71 322L-43 327M71 322L43 327',8,seam)+halves(k=>repeat(4,j=>jewel(k*31,346+22*j,5)))+trim('M-52 306Q0 329 52 306',4);break
   case 'Lyra':art=shape('M-74 316Q-21 305 0 357Q21 305 74 316Q49 369 0 360Q-49 369 -74 316Z',ivory,3)+shape('M0 337L14 358L0 387L-14 358Z',accent,3)+trim('M-65 373Q0 428 65 373M-55 399L0 432L55 399',4);break
   case 'Ravi':art=trim('M-33 305Q0 338 33 305M-12 323V391H12V323',4)+buttons(339,3,18)+shape('M22 301L59 310L48 451H13Z',pants,2)+trim('M31 312L22 447M49 312L39 447',4);break
   case 'Ember':art=shape('M-58 302L22 381L47 313Z',pants,2)+trim('M-51 303L32 392V447',6)+shape('M-59 318L-29 369L-14 350L-31 312Z',seam,2)+trim('M-53 386L-18 400M47 351L33 370',5,ivory)+jewel(-36,337,5);break
   case 'Kenzo':art=cross+trim('M-63 312L-18 369M58 318L-13 426',8,seam)+jewel(44,358,12,ivory)+jewel(44,358,6,seam);break
  }
  const center=local(0,402,0)
  const tr='translate('+P(center)+') scale(1 '+(cos(p)*stretch)+') translate(0 -402)'
  const back=trim('M-40 304Q0 338 40 304',5,seam)+trim('M0 334V422',2,seam)
  const panelArt=group('',group('',C>0?art:back,'translate(0 439) scale(1 .88) translate(0 -439)'),'translate('+n(S*(C>0?1:-1)*chest*.52)+' 0) scale('+max(.001,abs(C)*chest/82)+' 1)')
  const folds=trim('M-97 330Q-60 409 -90 450M92 350Q58 400 76 430',7,seam)
  const trouserSeam=skirt?'':group('',trim('M0 450V485M-60 452Q-55 469 -79 474M60 452Q55 469 79 474',3,shorts?seam:pantDark),'translate('+n(S*hip*.49)+' 0) scale('+max(.01,C*hip/83)+' 1)')
  const deco=shape('M-140 437H140V540H-140Z',skirt?shirt:trouser)+folds+panelArt+trouserSeam
  const base='<defs><clipPath id="ribcage">'+path(outline,'black')+'</clipPath></defs>'+path(outline,fabric,skirt?5:0)+(skirt?'':stroke(curve(left.slice(0,-1)),5)+stroke(curve(right.slice(1)),5))+'<g clip-path="url(#ribcage)">'+group('',deco,tr)+'</g>'
  return base
 }
 const drape=[]
 function lowerGarment(){
  const {waist,hip,skirt}=body
  const angle=a+yaw*.6,cs=cos(angle),sn=sin(angle)
  const beltWidth=hypot(cs*waist,sn*waist*.71)+4
  const flare={Faye:49,Lyra:43,Yuna:35,Zara:10,Greta:29,Asha:21,Kenzo:19}[name]??12
  const bottom=hypot(cs*(hip+flare),sn*(hip*.62+flare*.65))
  const o=local(0,433,0)
  const silk=['Suri','Greta','Asha','Kenzo'].includes(name)?pants:shirt
  let out=''
  if(skirt){
   // Work in the belt's coordinates. The upper envelope follows the hips,
   // the lower sweep follows both thigh axes, even in a raised side kick.
   const vertical=max(.05,cos(p)*stretch)
   const toBelt=([x,y])=>[x-o[0],(y-o[1])/vertical]
   const pleat=['Faye','Yuna','Lyra','Kenzo'].includes(name)
   const hipRadius=hypot(C*hip,S*hip*.62)
   const full=64+skirt-(squat?beat*max(0,skirt-78)*.52:0),span=legSpan*.511
   const raised=max(...drape.map(({A,B})=>clamp(1-(B[1]-A[1])/span)))
   const clothLen=min(.99,(skirt+9)*stretch/span)
   const ends=drape.map(({A,B,aa,bb})=>{
    const fraction=clothLen
    const at=toBelt(mix(aa,bb,fraction))
    const dx=bb[0]-aa[0]
    const bend=clamp(1-(B[1]-A[1])/span)
    
    const rad=body.thigh*(1-fraction)+body.knee*fraction+9
    return {at,dx,bend,rad}
   })
   const corners=[-1,1].map(k=>{
    let x=bottom*(1-.2*raised),y=full*(1-.175*raised)
    for(const e of ends){
     const away=clamp(k*e.dx/span)
     const r=e.rad+flare*.38
     const extent=k*e.at[0]+r*(1-.54*away)+7
     const liftAmount=clamp(e.bend*away*1.65)
     x=max(x,extent)
     y=min(y,max(15,full*(1-liftAmount)+liftAmount*(e.at[1]-r*away/vertical)))
    }
    return [k*x,y]
   })
   const [leftEnd,rightEnd]=corners
   const split=clamp(abs(rightEnd[1]-leftEnd[1])/full)
   const hemCenter=full+9-min(skirt*.27,skirt*raised*.28)
   const boundary=k=>{
    const tip=corners[k<0?0:1]
    const anchor=[k*beltWidth,0]
    const pts=[anchor]
    // Retain enough room at the side seam for the full width of the thigh.
    for(const v of [.25,.49,.72,.88]){
     const m=mix(anchor,tip,v)
     const room=hipRadius+4+clamp((skirt-30)/64)*3
     m[0]=k*max(k*m[0],beltWidth+(room-beltWidth)*sin(min(1,m[1]/49)*PI/2))
     pts.push(m)
    }
    return pts
   }
   const hem=u=>{
    const sign=u<0?-1:1,v=abs(u),tip=sign<0?leftEnd:rightEnd
    const curl=v+split*.5*v*(1-v)
    const y=hemCenter+(tip[1]-hemCenter)*v**(2+.8*split)
    const x=tip[0]*curl+(leftEnd[0]+rightEnd[0])*.12*(1-curl)
    return [x,y]
   }
   const edge=Array.from({length:17},(_,j)=>{
    const u=j/8-1,b=hem(u)
    const inner=unit(sub([u*beltWidth,0],b))
    let fold=pleat&&j%2?(name==='Lyra'?12:4):0
    if(name==='Asha')fold+=min(46,skirt*.4)*clamp(u*cs)*(1-raised*.9)
    if(name==='Zara'&&cs>0)fold+=max(0,1-abs(u-.5*cs)*11)*40*(1-raised)
    return plus(b,mul(inner,fold))
   })
   const outline=[...boundary(-1),...edge,...boundary(1).reverse()]
   const shape='M'+outline.map(P).join('L')+'Z'
   const dark=silk===pants?pantDark:seam
   let folds=''
   for(let j=1;j<16;j+=2){
    const u=j/8-1
    const source=[u*beltWidth*.91,5]
    if(pleat)folds+=poly([source,edge[j-1],edge[j]],dark)
    else if(j%4===1)folds+=line(mix(source,edge[j],.11),mix(source,edge[j],.91),3,silk===pants?pantLight:seam)
   }
   const trim=edge.map((b,j)=>plus(b,mul(unit(sub([(j/8-1)*beltWidth,0],b)),6)))
   folds+=stroke('M'+trim.map(P).join('L'),4,accent)
   if(['Bao','Idris','Asha','Ravi'].includes(name)&&cs>.05)folds+=line([.3*sn*beltWidth,0],mix([.3*sn*beltWidth,0],hem(.3*sn),.94),5,accent)
   out+=group('Skirt','<defs><clipPath id="hemClip">'+path(shape,'black')+'</clipPath></defs>'+path(shape,silk,5)+'<g clip-path="url(#hemClip)">'+folds+'</g>')
  }
  const w=beltWidth,b=['Yuna','Kenzo','Suri','Asha','Ravi','Lyra'].includes(name)
  const color=b?accent:['Leon','Idris','Ember'].includes(name)?pantDark:seam
  out+=path('M'+(-w)+' -9Q0 2 '+w+' -9L'+(w+3)+' 13Q0 27 '+(-w-3)+' 13Z',color,3)
  if(cs>.02){
   let fastener=b?path('M-6 0L-35 -13L-26 14L-5 9L-18 61L0 53L5 11L24 46L32 36L12 4L33 -7L28 -15Z',color,3)+dot([0,3],9,accent,2):path('M-13 -4H13V13H-13Z',accent,2)+line([-5,5],[6,5],4,seam)
   if(name==='Asha')fastener=dot([0,3],13,accent,3)+dot([0,3],7,pants,2)+line([0,16],[0,64],4,accent)+dot([0,66],7,accent,2)
   if(name==='Suri')fastener=repeatCoins()
   function repeatCoins(){return Array.from({length:7},(_,j)=>dot([(j-1)*13,16+6*sin(j*.54)],6,accent,2)).join('')}
   if(['Jun','Jett','Diego','Nia','Atlas','Greta'].includes(name))fastener=stroke('M-25 6H25',4,accent)
   out+=group('',fastener,'translate('+n(w*(sn*.68+(b?-.48:0)*cs))+' 1) scale('+cs+' 1)')
  }
  return group('Waist',out,'translate('+P(o)+') scale(1 '+(skirt?max(.05,cos(p)*stretch):cos(p)*stretch)+')')
 }
 function trunk(){
  if(body)return dressed()
  const back=C<0,fore=back?-1:1
  const widths=[[302,28,25],[311,49,32],[324,83,43],[341,90,50],[365,84,52],[388,75,47],[421,63,39],[451,59,36],[476,63,41]]
  let arc=k=>widths.map(([y,w,r])=>{let d=hypot(C*w,S*r),pt=local(0,y,0);return plus(pt,[k*d,0])})
  let shape=curve(arc(-1))+curve(arc(1).reverse()).replace('M','L')+'Z'
  let chest=path(shape,skin,5.3)
  if(i&&i!==4){
   const wrap=[1,11].includes(i)||spec?.cut===0,mandarin=[3,5].includes(i)||spec?.cut===3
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
    if([2,8,12].includes(i)||spec?.cut===2)front+=stroke('M-71 333Q-70 383 -44 427M71 333Q70 383 44 427M-60 453Q0 468 60 453',6,accent)
   }
   if(spec?.cut===4)front=path('M-45 301L0 353L45 301L31 301L0 330L-31 301Z',accent,3)+stroke('M0 353V465M-70 356L-35 392L-35 455M70 356L35 392L35 455',5,seam)+dot([0,362],11,accent,3)
   if(spec?.cut===1)front+=stroke('M-64 388Q0 442 64 388M-58 407Q0 458 58 407',6,accent)
   if(spec?.cut===2)front+=path('M0 361L23 401L0 432L-23 401Z',accent,3)+dot([0,400],9,shirt,2)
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
  const fine=body?.slimHands
  let d=unit(sub(wrist,elbow))
  d=unit(mix(d,[0,1,.12],.36*(upward?1-power:1)))
  if(mode===1&&k===1)d=unit(mix(d,R([-.49,.86,-.16],yaw),power))
  if(mode===6)d=unit(mix(d,R([k*.63,.72,.24],yaw),power))
  if(active)d=unit(sub(wrist,elbow))
  if(push)d=[0,-sin(tilt),cos(tilt)]
  // Local thumb axis and direction of flexion. The hand grows from a fixed wrist.
  const side=unit(cross(d,[0,0,1])),across=unit(plus(mul(side,-k*.94),mul(unit(cross(side,d)),.34))),normal=mul(unit(cross(d,across)),-k)
  const W=(x,y,z=0)=>plus(wrist,plus(mul(d,y*(fine?1.2:1.18)),plus(mul(across,x*(fine?1.055:1.26)),mul(normal,z*(fine?.97:1.12)))))
  const pal=depth(W(0,0,1))-depth(wrist),id=k===1?'LeftHand':'RightHand'
  const fade=(v,s)=>v<=.005?'':v>=.995?s:'<g stroke-opacity="'+v.toFixed(3)+'" fill-opacity="'+v.toFixed(3)+'">'+s+'</g>' 
  const tip=project(W(0,29)),base=project(wrist)
  let ink1='',flesh='',detail='',wires='',digits=[]
  function segment(a,b,w){
   ink1+=line(project(a),project(b),w+(fine?3.2:5),ink)
   flesh+=line(project(a),project(b),w,fine&&w<11?tones[spec.tone][1]:'url(#'+id+'Tone)')
  }
  const loc=(a,b)=>project(W(a,b))
  const cre=(points,w=1.1,c='#8e7891')=>stroke(curve(points.map(pt=>loc(...pt))),w,c)
  const nail=(a,b,w,visible)=>{
    const v=sub(b,a),l=hypot(...v)
    if(l<1)return ''
    const pos=mix(a,b,fine?.64:.76)
    return fade(visible*clamp((l-1)/4),group('',path('M-2.9 -2.7Q0 -4.5 2.9 -2.7L3 1Q3 3.4 0 3.5Q-3 3.4 -3 1Z',fine?'#f3c1b2':'#f5dcd1',fine?.55:.79,'#9c8091')+stroke('M-2 1.8Q0 2.9 2 1.8',1,'#fff5df'),'translate('+P(pos)+') rotate('+n(atan2(-v[0],v[1])/deg)+') scale('+(w/10).toFixed(2)+' '+(min(1,l/7)*w/(fine?8:10)).toFixed(2)+')'))
  }
  segment(W(0,fine?4:1.5),W(0,17),fine?20.7:25.5)
  segment(W(-10.5,20),W(10.5,20),fine?19.4:21.8)
  segment(W(-7,11),W(7,11),fine?16:19)
  const axis=unit(sub(tip,base)),gx=body?tip[0]:base[0],gy=body?tip[1]:base[1]
  const grad='<defs><linearGradient id="'+id+'Tone" gradientUnits="userSpaceOnUse" x1="'+n(gx-(fine?34:19))+'" x2="'+n(gx+(fine?39:23))+'" y1="'+n(gy-8)+'" y2="'+n(gy+7)+'"><stop stop-color="#f4dac6"/><stop offset=".27" stop-color="#e4d5d1"/><stop offset=".78" stop-color="#c9c1d0"/><stop offset=".8" stop-color="#a9a1bb"/><stop offset="1" stop-color="#9390ab"/></linearGradient></defs>'
  detail+=fade((fine?.24:1)*clamp(-pal*2),cre([[-9,7],[-10,14],[-14,22]],1.2)+cre([[-3,10],[-4,18],[-5,24]],.95)+cre([[3,11],[6,20],[6,25]],.95)+cre([[10,10],[14,16],[15,21]],1.15))
  detail+=fade((fine?.42:1)*clamp(pal*2),cre([[-14,21],[-5,23],[4,22],[9,20]],1.3)+cre([[14,12],[6,13],[3,16],[2,20]],1.3)+cre([[-6,8],[0,12],[3,15]],1))
  detail+=cre([[-6,4],[0,5],[6,4]],fine?.55:.85,'#a38ca1')
  for(let i=0;i<4;i++){
   let x=[-15,-5,5,15][i],y=[25,29,31,28][i],b=W(x,y)
   let width=(fine?[7.7,8.35,8.9,8.55]:[8.8,9.65,10,9.5])[i],pts=[b],marks='',shading=''
   segment(W(x*.62,16),b,fine?10.2:11.3)
   let g=clamp(grip*(1+[.07,.04,0,-.03][i])+(fine&&mode!==6?[.045,.022,0,-.012][i]*(1-grip):0))
   for(let j=0;j<3;j++){
    let angle=g*[1.39,2.82,3.94][j]+(fine&&j===2?.28*sin(PI*g):0)
    let q=plus(b,mul(unit(plus(plus(mul(d,cos(angle)),mul(normal,sin(angle))),mul(across,x*(fine?.011:.015)*(1-g)))),(fine?[16.1,10.9,8.7]:[15.8,10.4,8.1])[j]*[.79,.96,1,.93][i]))
    pts.push(q)
    const w=width*(fine?[1.06,.94,.81]:[1.05,1,.94])[j]
    segment(b,q,w)
    let aa=project(b),bb=project(q),v=unit(sub(bb,aa)),r=[v[1],-v[0]]
    let visible=clamp(hypot(...sub(aa,bb))/6)
    if(r[0]<0)r=mul(r,-1)
    const offset=(a,b)=>plus(mix(aa,bb,a),mul(r,b))
    const crease=(t,wid,col)=>stroke(curve([offset(t,-wid),plus(offset(t,0),mul(v,1.05)),offset(t,wid)]),1,col)
    let show=j===0?1:clamp(1-max(0,g-.19)*3.6*clamp(-pal*2))
    shading+=fade(visible*(fine?.34:.62)*show,line(offset(.09,w*.33),offset(.92,w*.33),w*.23,'#988da8'))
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
   digits.push([depth(pts[1]),group(id+['Little','Ring','Middle','Index'][i],shading+fade(fine?.68:1,marks)+fade(fold,curled))])
  }
  detail+=digits.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')
  let th=[W(10,9),W(19,13,4),W(24-7*grip,21,8+6*grip),W(28-26*grip,29,9+8*grip)]
  for(let j=1;j<4;j++)segment(th[j-1],th[j],fine?11-j*.63:12-j*.28)
  let ds=th.map(project),v=unit(sub(ds[3],ds[2])),perp=[-v[1],v[0]]
  const thumbFront=clamp(pal*3+.12)
  detail+=group(id+'Thumb',fade(thumbFront,stroke(curve(ds.slice(1)),fine?12:14,ink)+stroke(curve(ds.slice(1)),fine?9.5:11.5,'#dccdd0')+line(ds[1],mix(ds[1],ds[0],.62),fine?9.5:11.5,'#dccdd0'))+fade(1-thumbFront,cre([[13,10],[16,13],[17,17]],1.2))+fade(clamp(1-(grip-.3)*4*clamp(-pal*2)),stroke(curve([plus(ds[2],mul(perp,-2.7)),plus(ds[2],v),plus(ds[2],mul(perp,2.7))]),1.2,'#8c778c'))+nail(ds[2],ds[3],fine?9.2:10.7,clamp(-pal+grip*1.9)*clamp(1-(grip-.24)*4*clamp(-pal*2))))
  if(bones){bone(wrist,th[1],th[2],th[3]);bone(wrist,W(0,26));rig+=wires}
  const prop=props[id]?group('',props[id],'translate('+P(project(W(0,23)))+')'):''
  return {out:ink1,fill:group(id,grad+prop+flesh+detail)}

 }
 function arm(k){
  const raised=mode===4||guard||lift||active
  const root=pos((body?.shoulder??82)*k,340,0)
  const reach=body?max(body.hip+body.arm+8,body.shoulder+body.arm+5,body.skirt?body.hip+min(57,body.skirt*.58):0):115
  let goal=pos(k*reach,body?340+226/stretch:529,14),pole=[k*.5,.2,-1]
  let c=.15+.08*sin(t+k),f=(sin(t)+1)/2
  if(mode===1&&k===1){goal=pos(body?body.hip+5:74,456,37);pole=[1,1,-.23];c=.07}
  if(walk){goal=pos(k*(body?reach-4:107),body?340+(224-22*cos(t)**2)/stretch:512,24+k*92*cos(t));c=.29}
  if(guard||lift){
   goal=pos(k*(guard?84:110),(body?349:370)+k*17*sin(t),(body?149:123)+k*23*sin(t))
   pole=[k*.56,1,-.15];c=.91
  }
  if(mode===4){goal=pos(k*((body?190:163)+12*sin(t)),(body?272:241)-9*cos(t),73);pole=[k,1,-.1];c=.94}
  if(mode===6){goal=pos(k*140,462,99);pole=[k*.4,1,-.7];c=f}
  if(active){
   const length=body?231:196,side=(body?.shoulder??82)
   const aim=(x,y,z)=>plus(root,[x-k*side,y,z])
   if(run){
    const swing=k*cos(t)
    goal=aim(k*(side+28),87-85*swing,65+110*swing)
    pole=[k*.3,.65,-1];c=.57
   }
   if(jump){
    const reachUp=pulse(.12,.36,.58,.89)
    goal=aim(k*(side+34+144*sin(PI*reachUp)),length*(.81-1.71*reachUp),-85*crouch+50)
    pole=[k,1,-.4];c=.1
   }
   if(fly){
    goal=aim(k*(side+22),k>0?-length+7:length*.77, k>0?42:105+18*cos(t))
    pole=[k,.4,-1];c=k>0?.94:.25
   }
   if(kick){
    const balance=chamber*.64+extend*.36
    goal=aim(k*(54+29*balance),-19+(k<0?56:8)*balance+6*sin(t),104+k*(23+47*balance))
    pole=[k*.4,1,-.31];c=.98
   }
   if(punch){
    const hit=punch&&k<0?reachHit:0
    goal=aim(k*(55+hit*12),-14-32*hit+10*sin(t),98+hit*(length-98))
    pole=[k*.48,1,-.24];c=.98
   }
   if(push){
    // Both palms stay fixed relative to the toes throughout the cycle.
    const along=L*sin(tilt)-L*.98,down=L*cos(tilt)+75*sin(tilt)+37*cos(tilt)-13
    goal=aim(k*(side+20),down*cos(tilt)-along*sin(tilt),down*sin(tilt)+along*cos(tilt))
    pole=[k*.52,1,-.16];c=0
   }
   if(squat){goal=aim(k*(side+10),length*.92*cos(beat*1.69),length*.96*sin(beat*1.69)+14);pole=[k*.3,.6,-1];c=.15}
   if(jack||stretchUp){
    const u=beat*(jack?2.83:3.02)+.09
    goal=aim(k*(side+(length-4)*sin(u)) ,(length-4)*cos(u),24);pole=[k*.5,.35,-1];c=0
   }
   if(wave&&k>0){
    const u=pulse(0,.2,.81,1)
    goal=aim(side+38+u*(75+48*sin(t*3))+90*sin(PI*u),length*(.94-1.52*u),45)
    pole=[1,1,-.2];c=.08
   }
  }
  goal=mix(pos(k*reach,body?340+226/stretch:529,14),goal,power)
  pole=mix([k*.5,.2,-1],pole,power)
  c=.17+(c-.17)*power
  if(grip>=0)c=grip
  const [A,B,D]=ik(root,goal,body?122:100,body?109:96,pole)
  bone(torsoTop,A,B,D)
  let x=project(A),y=project(B),z=project(D)
  const m=flex*(raised?.85+.15*power:.85)
  const ub=body?.arm,sl=body?.sleeve
  const loose=['wide','robe','bell'].includes(sl)
  const elbow=body?loose?ub+3:ub*.66:18
  const wrist=body?sl==='bell'?34:sl==='wide'?36:sl==='robe'?26:sl==='jacket'?17:max(10,ub*.45):12.8
  const upper=body?tube(x,y,[[0,ub*.93],[.21,ub*(sl==='puff'?1.54:1.02)],[.48,ub*(sl==='puff'?1.38:ub>26?1.09:1)],[.77,loose?ub+2:ub*.78],[1,elbow]]):tube(x,y,[[0,28],[.18,30],[.35,26],[.53,25+m*6,27+m*7],[.74,23+m*3,24+m*4],[1,18]])
  const lower=body?tube(y,z,[[0,elbow],[.28,elbow*1.13],[.58,(elbow+wrist)*.54],[.86,wrist],[1,loose?14:min(wrist,14)]]):tube(y,z,[[0,18],[.22,22,23],[.42,21],[.79,15],[1,12.8]])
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
  if([3,7,10].includes(i)||[1,3,4].includes(spec?.cut)){
   let sleeve=i===10?'#fff5df':shirt
   if(i===3||spec?.cut===3)fore=shirt
   paint=path(upper.edge,sleeve)+path(lower.edge,fore)
   details=band(mix(A,B,.79),sub(B,A),25,12,i===3?seam:sleeve)
  }
  let cuff=i?band(mix(B,D,.82),sub(D,B),17,19,accent):''
  if(body){
   const {sleeve}=body
   const bare=sleeve==='bare'||(sleeve==='one'&&k<0)||(sleeve==='asym'&&k>0)
   const full=!bare&&!['tee','puff'].includes(sleeve)
   const col=sleeve==='shirt'||sleeve==='tee'?'#fff2d9':sleeve==='one'?pants:shirt
   fore=full?col:skin
   paint=path(upper.edge,bare?skin:col)+path(lower.edge,fore)
   details=''
   if(hypot(...sub(x,y))>42){
    details+=curveOn(upper,[[.1,ub*.64*k],[.34,ub*.8*k],[.73,ub*.49*k]],3,bare?soft:seam)
    if(bare&&ub>=27)details+=curveOn(upper,[[.3,-ub*.65*k],[.42,0],[.3,ub*.6*k]],2,soft)+curveOn(upper,[[.46,-ub*.77*k],[.63,-ub*.75*k],[.79,-ub*.4*k]],2.4,soft)
    if(!full&&!bare)details+=band(mix(A,B,.84),sub(B,A),elbow+3,12,accent)
    if(['Idris','Jett','Atlas','Nia','Kenzo'].includes(name))details+=band(mix(A,B,.29),sub(B,A),ub+1,12,accent)
   }
   cuff=band(mix(B,D,.83),sub(D,B),wrist+2,['Atlas','Nia','Nova','Ember'].includes(name)?30:14,accent)
   if(['Nova','Atlas','Nia'].includes(name))cuff+=band(mix(B,D,.6),sub(D,B),wrist+5,8,seam)
   if(full&&hypot(...sub(y,z))>37)details+=curveOn(lower,[[.17,-elbow*.65*k],[.41,-elbow*.54*k],[.73,-wrist*.6*k]],3,seam)
  }

  details+=cuff
  let shape=base+paint+details+h.fill
  if(nearSide() && mode===1 && k===1 && C<0 && depth(D)<depth(pelvis)){
   const id='outsideHip'
   shape='<defs><clipPath id="'+id+'"><path d="M0 0H600V840H0Z M'+P(local(-58,451,0))+'L'+P(local(58,451,0))+'L'+P(local(63,519,0))+'L'+P(local(-63,519,0))+'Z" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#outsideHip)">'+shape+'</g>'
  }
  function nearSide(){return depth(A)-depth(torsoTop)+7>0}
  let near=depth(A)-depth(torsoTop)+7
  if(!fly&&near<0&&depth(D)>depth(torsoTop)+24&&mode!==0){
   add(148,path(lower.edge,fore,5.4)+h.out+path(lower.edge,fore)+cuff+h.fill)
   shape=base+paint+details
  }
  add(near<=0?-140:depth(D)>depth(headC)+96?181:137,group(k>0?'LeftArm':'RightArm',shape))
 }
 // Local coordinates: u increases toward little toe, v down, z forward.
 function footSVG(k,D,B){
  const key=k===1?'LeftFoot':'RightFoot',turn=k*(body?baseAngle+power*((walk?(body.slimHands?.065:.105):guard?.43:lift?.34:baseAngle)-baseAngle)+weight*k*.13:walk?.13:guard?.43:.34)
  const swing=walk?max(0,k*sin(t)):0
  const roll=fly?1.13:run?max(0,k*sin(t))*.92:jump?.7*air:kick&&k<0?.42*chamber-1.58*extend:power*(swing*(.18+.4*k*cos(t))+(lift&&k===1?.22*(1-cos(t)):0))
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
  if(spec?.shoe){
   const {style,upper,panel,sole}=spec.shoe
   const sport=style==='trainer'||style==='runner',boot=style==='boot'
   const lace=sport||boot||style==='oxford',strap=style==='strap'
   const breadth=body.slimHands?23:26,thickness=boot?10:sport?8:6
   const floor=37,edge=floor-thickness,high=boot?-22:sport?-8:-4
   const sections=[[-23,9,high+12],[-18,18,high+2],[-8,20,high],[6,20,high],[15,19,high+4],[32,breadth-2,10],[49,breadth,14],[62,breadth-1,15],[71,breadth*.72,17],[75,8,21]]
   const cap=hull(sections.flatMap(([z,w,y])=>[...slice(z,0,y,edge+4,w),point(-w,edge+2,z),point(w,edge+2,z)]))
   const perimeter=sections.map(([z,w])=>[z,w]).concat(sections.map(([z,w])=>[z,-w]).reverse())
   const ring=y=>perimeter.map(([z,w])=>point(w,y,z))
   const rubber=hull([...ring(edge),...ring(floor),...[-22,-18,66,72].flatMap(z=>[point(0,edge,z),point(0,floor,z)])])
   const pad=hull(ring(floor))
   const id=key+'Shoe'
   const defs='<defs><linearGradient id="'+id+'Light" x2=".25" y2="1"><stop stop-color="'+panel+'"/><stop offset=".44" stop-color="'+upper+'"/><stop offset="1" stop-color="'+upper+'"/></linearGradient><clipPath id="'+id+'Clip">'+path(cap,'black')+'</clipPath></defs>'
   const draw=(pts,w,c)=>stroke(curve(pts.map(v=>point(...v))),w,c)
   const side=lateral>0?1:-1
   let overlay=''
   if(abs(lateral)>.13){
    const flank=(arr,w,c)=>draw(arr.map(([u,y,z])=>[u*side,y,z]),w,c)
    overlay+=flank([[17,high+3,-16],[20,12,-6],[20,edge,0]],4,panel)
    if(sport)overlay+=flank([[19,11,3],[21,20,22],[breadth,13,46]],6,panel)+flank([[19,18,3],[22,25,22],[breadth,19,46]],2,'#fff8e2')
    if(boot)overlay+=flank([[20,high+4,-12],[20,2,3],[21,edge,15]],6,panel)
   }
   if(toward>-.25||up>.27){
    const bridge=(z,y,w,col)=>draw([[-18,y+10,z],[-11,y+2,z+2],[0,y,z+3],[11,y+2,z+2],[18,y+10,z]],w,col)
    if(lace){
     overlay+=draw([[0,high,12],[0,5,24],[0,11,40]],22,panel)
     for(let j=0;j<3;j++){
      const y=1+5*j,z=19+j*8
      overlay+=draw([[-10,y+2,z],[0,y,z+3],[10,y+2,z]],2.6,style==='oxford'||name==='Diego'?ink:'#fff3dc')
     }
    }else if(strap||style==='loafer'){
     overlay+=bridge(28,8,9,panel)+dot(point(0,9,32),4.8,accent,1.5)
    }else overlay+=bridge(19,3,4,accent)
    overlay+=bridge(56,15,2.4,panel)+draw([[-12,19,66],[-6,17,69],[2,17,70]],1.9,'#ffffff88')
   }else overlay+=draw([[-16,9,-19],[0,8,-23],[16,9,-19]],5,panel)
   let leather=path(cap,'url(#'+id+'Light)',3.6)+'<g clip-path="url(#'+id+'Clip)">'+overlay+'</g>'
   let base=path(rubber,sole,3.4)
   if(up<-.05){
    base+=path(pad,sole,2)
    for(const z of [-9,0,33,44,55,63])base+=draw([[-14,37,z],[0,37,z+3],[14,37,z]],2,upper)
   }
   if(bones)for(let j=0;j<5;j++){
    const u=[-18,-6.2,4,13,20.4][j],len=[69,67.4,64,59.7,54.8][j]
    bone(F(u,28,41-j*.65),F(u,30,len-8),F(u,31,len))
   }
   bone(D,F(0,25,-10),F(0,28,41))
   return group(key,defs+group(id,up>.15?base+leather:leather+base))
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
  let hip=pos(k*(body?body.hip*.49:35),487,0,0),z=k*(rest?10+power*(mode===1?13:4):10),x=k*stance,y=731
  if(walk){
   const swing=max(0,k*sin(t))
   z=-k*82*cos(t)
   y-=swing*(body?43:52)
   x=k*(body?body.strideWidth+2*swing*swing:51)
  }
  if(guard){x=110*k;z=k*58}
  if(lift){x=56*k;if(k===1){z=62;y-=111*(.5-.5*cos(t))}}
  if(run){
   const pass=k*sin(t),stride=-k*cos(t)
   z=143*stride
   x=k*(body?.strideWidth??42)
   y-=max(0,pass)*(111-46*stride)+40*max(0,1-abs(pass)*3.1)
  }
  if(jump){x=k*(stance+air*30);z=air*k*59;y-=air*(186+23*k)}
  if(fly){x=k*41;y-=k<0?7:75+23*sin(t);z=k<0?8:66}
  if(push){x=k*36;z=0;y=731+(body?4.95:8.9)}
  if(punch){x=k*85;z=-k*97}
  if(kick){z=-k*10;if(k<0)y-=32*chamber}
  if(squat){x=k*91;z=0}
  if(jack){x=k*(stance+125*beat);y-=49*sin(t)**2}
  let [A,B,D]=ik(hip,mix([k*stance,731,k*10],[x,y,z],power),body?legSpan*.511:127,body?legSpan*.489:126,[body&&walk?.035*k:rest?(body.slimHands?-.045:.075)*k:.17*k,.1,1])
  // Blend from planted IK to joint directions so the knee cannot flip
  // as the ankle passes through the forward axis. Preserve bone lengths.
  if(kick&&k<0&&chamber>0){
   const swing=(v,angle,side)=>unit(mix(unit(v),unit([side,cos(angle),sin(angle)]),chamber))
   const thigh=swing(sub(B,A),(92+20*extend)*deg,-.08)
   const shin=swing(sub(D,B),(-29+132*extend)*deg,-.055)
   B=plus(A,mul(thigh,body?legSpan*.511:127))
   D=plus(B,mul(shin,body?legSpan*.489:126))
  }
  bone(pelvis,A,B,D)
  const aa=project(A),bb=project(B),cc=project(D)
  if(body?.skirt)drape.push({A,B,aa,bb})
  const {thigh:th,knee:kn,ankle:an}=body||{}
  const bag=['Jun','Ravi','Jett','Suri','Kenzo'].includes(name)
  const thigh=body?tube(aa,bb,[[0,th],[.29,th*(bag?1.12:1)],[.65,bag?th:(th+kn)/2],[1,kn]]):tube(aa,bb,[[0,34],[.29,35],[.61,31],[.83,27],[1,26]])
  const calf=body?tube(bb,cc,[[0,kn],[.27,kn*(bag?1.18:1.07)],[.6,bag?kn*1.1:(kn+an)*.5],[.89,an],[1,an]]):tube(bb,cc,[[0,26],[.27,28],[.56,26],[.84,24],[1,24]])
  let foot=footSVG(k,D,B)
  // The sole can face the camera in a frontal kick. Keep the thigh behind
  // the cloth, and lift only the shoe when the ankle passes the knee.
  if(body?.skirt&&kick&&k<0&&depth(D)>depth(B)+58&&extend>.16){
   const front=clamp((depth(D)-depth(B)-120)/20)
   const shin=tube(mix(bb,cc,.23),cc,[[0,kn*.9],[.3,kn*.94],[.88,an],[1,an]])
   const fabric=['Suri','Greta','Asha','Kenzo'].includes(name)?pants:shirt
   const lip=curve([plus(bb,[-kn*1.3,-kn*.42]),plus(bb,[0,kn*.33]),plus(bb,[kn*1.3,-kn*.42])])
   const visible=stroke(lip,10,fabric)+stroke(lip,3,accent)+path(shin.edge,cloth,4)+line(shin.point(.1,kn*.6),shin.point(.83,an*.65),3,pantLight)
   // Near head-on, retain the foreshortened shin between cuff and knee.
   add(depth(torsoTop)+9,'<g opacity="'+front+'">'+visible+'</g>'+foot)
   foot=''
  }
  if(kick&&k<0&&!body?.skirt&&depth(D)>depth(B)+45){
   add(150,foot)
   foot=''
  }
  const end=calf.point(.945,0),v=calf.d
  const hem=path('M'+P(calf.point(.86,24))+'Q'+P(calf.point(.94,0))+' '+P(calf.point(.86,-24))+'L'+P(calf.point(.984,-24))+'Q'+P(calf.point(1.056,0))+' '+P(calf.point(.984,24))+'Z','#2c345d',3.1)
  calf.edge=calf.edge.replace(body?'A'+an+' '+an+' 0 0 1 ':/A24 24 0 0 1 /,'L')
  
  let art=foot+path(thigh.edge,cloth,5.7)+path(calf.edge,cloth,5.7)+path(thigh.edge,cloth)+path(calf.edge,cloth)
  if(lift&&k===1&&cos(a)>.3&&phase>.23&&phase<.77)art+=path(calf.edge,cloth,3)
  if(body){
   if(['Nia','Atlas'].includes(name)){
    art+=poly([thigh.point(0,-th),thigh.point(0,th),thigh.point(.69,th+1),thigh.point(.69,-th-1)],shirt,4)+line(thigh.point(.66,-th),thigh.point(.66,th),7,accent)
   }
   const stripes=['Diego','Nova','Nia','Atlas','Ember','Jun'].includes(name)
   art+=stroke(curve([thigh.point(.11,k*th*.75),thigh.point(.5,k*th*.79),thigh.point(.97,k*kn*.74)]),stripes?6:3,stripes?accent:pantLight)
   art+=stroke(curve([calf.point(.04,k*kn*.74),calf.point(.4,k*kn*.82),calf.point(.86,k*an*.72)]),stripes?5:3,stripes?accent:pantLight)
   if(name==='Jett'||name==='Ember')art+=poly([[.27,-.49],[.29,.63],[.67,.51],[.65,-.39]].map(([u,r])=>thigh.point(u,r*th*k)),pantDark,3)+line(thigh.point(.36,-.4*th*k),thigh.point(.38,.52*th*k),5,accent)
   if(name==='Kenzo')for(let r of [-.5,.15])art+=line(thigh.point(.21,r*th),calf.point(.1,r*kn),4,pantDark)+line(calf.point(.1,r*kn),calf.point(.94,r*an),4,pantDark)
   art+=poly([[.84,-1],[.84,1],[.98,1],[.98,-1]].map(([u,r])=>calf.point(u,r*an)),bag?seam:pantDark,3)+line(calf.point(.87,-an),calf.point(.87,an),3,accent)
  }else{
  if(hypot(...sub(aa,bb))>72){
   art+=poly([thigh.point(.24,24*k),thigh.point(.54,20*k),thigh.point(.86,25*k),thigh.point(.42,31*k)],'#323c68')
   art+=stroke(curve([thigh.point(.29,29*k),thigh.point(.49,27*k),thigh.point(.78,23*k)]),1.7,'#6775a1')
  }
  if(hypot(...sub(aa,bb))>51)art+=stroke(curve([thigh.point(.21,-k*17),thigh.point(.43,-k*25),thigh.point(.84,-k*20)]),2,'#252443')+line(thigh.point(.85,-k*15),thigh.point(.93,k*10),2.6,'#191f41')
  art+=line(calf.point(.08,k*15),calf.point(.15,-k*8),2.4,'#20223e')+hem
  }
  const limbZ=-80+48*clamp((depth(mix(A,B,.5))-depth(pelvis)+110)/220)
  add(body?.skirt?min(limbZ,depth(torsoTop)-4):kick&&k<0&&extend>.1&&cos(a)>.04?110:limbZ,group(k>0?'LeftLeg':'RightLeg',art))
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
 add(depth(torsoTop)+4,body?lowerGarment():belt)
 add(depth(torsoTop)-1,line(project(headC),project(torsoTop),body?(spec.lashes?39:body.arm*.53+33):59,ink)+line(project(headC),project(torsoTop),body?(spec.lashes?32:body.arm*.53+26):49,shade))
 add(depth(torsoTop),group('Chest',trunk()))
 arm(-1);arm(1)
 const headPos=project(headC)
 const tiltHead=fly?-65*sin(a):push?-9*sin(a):run?9*sin(a):kick?back*29*sin(a):0
 add(174,tiltHead?group('',face(),'rotate('+tiltHead+' '+P(headPos)+')'):face())
 const ordered=layers.sort((x,y)=>x[0]-y[0]).map(l=>l[1]).join('')
 let floorY=n(project([0,768,0])[1]);let background=scene?'<rect width="600" height="840" fill="url(#backdrop)"/><ellipse cx="300" cy="'+floorY+'" rx="169" ry="16" fill="#181523" opacity=".62"/>':''
 let jersey='<defs><linearGradient id="jersey"><stop stop-color="'+seam+'"/><stop offset=".24" stop-color="'+shirt+'"/><stop offset=".7" stop-color="'+shirt+'"/><stop offset=".95" stop-color="'+seam+'"/></linearGradient></defs>'
 let content=group(name,ordered+(bones?rig:''),'translate(300 778) scale('+sx+' '+sy+') translate(-300 -778)')
 if(active){
  const zoom=[.89,.72,.53,.82,.68,.585,.81,.70,.70,.86][mode-7]/max(1,sy,sx*.96)
  const anchor=push?project([0,768,75]):[300,415]
  const baseX=push?300-zoom*sy*(L*.5+72)*sin(azimuth):300
  const baseY=push?515+zoom*sy*(L*.5+72)*cos(azimuth)*sin(elevation):fly?420+23*sin(t):jump?481:jack||stretchUp?459:420
  const final=(u,v)=>[baseX+zoom*sy*(cos(bank)*(u-anchor[0])-sin(bank)*(v-anchor[1])),baseY+zoom*sy*(sin(bank)*(u-anchor[0])+cos(bank)*(v-anchor[1]))]
  const center=final(...headPos)
  content='<g data-head="'+P(center)+'" data-zoom="'+zoom+'" transform="translate('+baseX+' '+baseY+') scale('+zoom*sy+') rotate('+bank/deg+') translate('+(-anchor[0])+' '+(-anchor[1])+')">'+group(name,ordered+(bones?rig:''))+'</g>'
 }
 let output='<svg width="600" height="840" viewBox="0 0 600 840" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round"><metadata>'+(spec?'2026-12-14':'2026-12-13')+' | '+name+' V16 | If Kungfu</metadata>'+defs+jersey+background+content+'</svg>'
 if(!i)return output
 const palette={'#696f9c':pantLight,'#6775a1':pantLight,'#293568':pants,'#424e81':pants,'#323c68':pants,'#252848':seam}
 for(const c of '212749 191e3c 2c345d 252443 1a1d38 141b3d 1a1e3b 191f41 20223e'.split(' '))palette['#'+c]=pantDark
 if(i===4||spec){
  let swatch=0
  for(const [colors,tint] of [['ffe2bd f9e3cc ffe3d2 f4dac6 f5dcd1 f9e1d2 fff2dc fff4e5 fff5df','#efb280'],['efdbd0 e8d7d1 e4d5d1 e6d7d1 dccdd0 ddcfd0 d4c6ce d4cad0','#bf7855'],['bfbdcf ccc6d2 bcb8cc c2bacc c9c1d0','#965238'],['9590ad 9d98b6 968eac 9691b0 9390ab 9c8091 9f8291 9c8091 9387a2 978da0 978da1 988da8 a099b0 a38ca1 a499af a599ac a9a1ba a9a1bb ab929d ab98b0 aea0ae b29cab','#713a31'],['8884a6 817c9e 857f99 877b94 8c778c 8d778d 8e7891 81768e 806c85 776e87 756e92','#502630']]){for(const c of colors.split(' '))palette['#'+c]=spec?tones[spec.tone][swatch]:tint;swatch++}
 }
 return output.replace(/#[0-9a-f]{6}/gi,c=>palette[c]||c)
}
export function sequence(s){
 const index=Math.floor(s*7)%7,part=(s*7)%1
 const mode=[1,4,2,3,5,6,0][index]
 let e=clamp(min(part,1-part)/.22)
 return {mode,power:e*e*(3-2*e),phase:(part*(mode===2?3:mode===6?2:1))%1}
}
