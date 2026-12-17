// Cloudcourt • If Kungfu • 2026-12-14. World units in metres.
function court(t=0,pan=0,actors=true,zoom=0){
 const {sin,cos,PI,abs}=Math,T=PI*2,u=T*t
 let seed=72,r=()=>((seed=seed*16807%2147483647)/2147483647),n=x=>+x.toFixed(2)
 const d=7.6-zoom,f=1510,eye=2.35,h=350-47*zoom,ca=cos(pan),sa=sin(pan)
 const project=([x,y,z])=>{let k=f/(d+ca*z+sa*x);return [960+k*(ca*x-sa*z),h+k*(eye-y),k]}
 const ink='#30223b',gold='#ffc471',tile='#29435a',cream='#ffedba'
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" stroke-linecap="round" stroke-linejoin="round"><defs>'
 function grad(id,colors,rad=false){
  let tag=rad?'radialGradient':'linearGradient'
  s+='<'+tag+' id="'+id+'" '+(rad?'':'x2="0" y2="1"')+'>'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c.slice(0,6)+'" stop-opacity="'+(c.length>6?0:1)+'"/>').join('')+'</'+tag+'>'
 }
 grad('sky','65acbf f2cfaf ffb488 fce6c4');grad('glow','fffeca ffc370 ffc37000',true)
 grad('stone','ffdfad c5978a 756787 414465');grad('lamp','fff4a1 ff9337 eb3934 9d1742',true)
 grad('haze','ffdeb400 ffe1be');grad('roof','548088 21364c');grad('tree','397474 202c48')
 s+='</defs>'
 let path=(a,c,b='none',w=2,o=1)=>s+='<path d="'+a+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+n(w)+'" opacity="'+n(o)+'"/>'
 const pt=p=>p.slice(0,2).map(n).join(' '),line=(a,b,w=2,o=1)=>path('M'+a.map(pt).join('L'),'none',b,w,o),poly=(a,c,b,w,o)=>path('M'+a.map(pt).join('L')+'Z',c,b,w,o)
 const ell=(x,y,a,b,c,o=1)=>s+='<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(a)+'" ry="'+n(b)+'" fill="'+c+'" opacity="'+n(o)+'"/>'
 const group=(x,y,k=1,ky=k)=>s+='<g transform="translate('+n(x)+' '+n(y)+') scale('+n(k)+' '+n(ky)+')">',end=()=>s+='</g>'
 const P=(a,...style)=>poly(a.map(project),...style),L=(a,...style)=>line(a.map(project),...style)
 const rect=(x,y,w,h,c,o)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,undefined,0,o)
 rect(0,0,1920,720,'url(#sky)')
 let skyX=-1450*pan
 group(skyX,h-350)
 ell(850,225,425,380,'url(#glow)',.65);ell(850,225,82,82,'#fffbd4')
 for(let i=0;i<31;i++){
  let x=r()*2450-240+25*sin(u),y=60+r()*284,b=35+r()*207
  ell(x,y,b,1+r()*4,cream,.68);ell(x+b*.32,y+9,b*.52,2,cream,.74)
 }
 end()
 function eaves(x,y,w,H,c,trim,edge){
  group(x,y,w/100,H/50)
  path('M-105 -14 Q-96 0 -27 -36 L0 -50 L27 -36 Q96 0 105 -14 Q86 9 0 7 Q-86 9 -105 -14Z',c,edge,1.4)
  path('M-105 -14 Q-70 6 0 1 Q70 6 105 -14 Q86 9 0 7 Q-86 9 -105 -14',trim)
  end()
 }
 for(let j=0;j<4;j++){
  let col=['#c1999e','#9d8295','#6a6985','#355773'][j]
  group(-pan*(1420-j*140),h-350)
  for(let i=0;i<14;i++){
   let x=-300+i*188+r()*75,y=155+64*j+r()*132-90*abs(sin(x*.004)),w=65+r()*120
   y+=132*Math.exp(-(((x-855)/240)**2))+j*13
   if(j===2&&i===8){x=1245;y=294}
   y=Math.min(y,525)
   let left=[],right=[]
   for(let l=0;l<15;l++){
    let a=l/14,v=y+(670-y)*a
    left.push([x-w*(a*1.65+.05+r()*.26)+a*42,v]);right.push([x+w*(a*1.38+.04+r()*.25)+a*42,v])
   }
   poly([...left,...right.reverse()],col)
   poly([...left,[x-14,y+113],[x-5,y+123],[x,y]],'#ffd5ab',undefined,0,.24)
   for(let k=0;k<12;k++){
    let xx=x+(r()-.5)*w*.46,yy=y+r()*27,sz=r()*23
    line([[xx,yy+19],[xx-3,yy-sz*.4],[xx+3,yy-sz]],col,2)
    ell(xx+4,yy-sz,sz*.64,sz*.23,col);ell(xx-6,yy-sz*.55,sz*.8,sz*.2,col)
   }
  }
  if(j===2){
   group(1240,300)
   for(let l=0;l<5;l++){
    let y=-l*33,w=65-l*7
    rect(-w*.55,y-28,w*1.1,32,'#664562')
    for(let i=-2;i<=2;i++)rect(i*w*.19-2,y-18,4,12,'#ffbf78')
    eaves(0,y-27,w,l===4?34:21,'#424364','#ba7060','#514058')
   }
   line([[0,-190],[0,-222]],'#46425a',3);ell(0,-202,4,6,'#63445d');end()
  }
  rect(-450,205+j*68,2820,420-j*68,'url(#haze)',j===3?.93:.99)
  end()
 }
 for(let i=0;i<7;i++){
  group(918+i*26+skyX+50*sin(u),141+35*sin(i*.8)+8*cos(u),.38+.46*r())
  path('M-18 -6Q-5 -6 0 0Q7 -10 19 -9Q8 -6 1 5Z','#604653');end()
 }
 // Paving, cast roof shadows and brass inlay
 rect(0,h+233,1920,1080,'url(#stone)')
 const slab=(x,z,w,b,c,o=1)=>P([[x,0,z],[x+w,0,z],[x+w,0,z+b],[x,0,z+b]],c,undefined,0,o)
 for(let j=-3;j<7;j++)for(let i=-6;i<6;i++){
  let x=(i+(j%2)*.5)*1.45,z=j*.94
  slab(x,z,1.45,.94,r()<.5?cream:ink,.02+r()*.09)
  L([[x,0,z+.94],[x,0,z],[x+1.45,0,z]],ink,1.8,.57)
  L([[x+.013,0,z+.915],[x+.013,0,z+.02],[x+1.45,0,z+.02]],cream,1.4,.46)
 }
 for(let k of [-1,1])P([[k*12,0,6],[k*3.6,0,6],[k*3.6,0,2],[k*1.2,0,-4],[k*12,0,-4]],'#332b53',undefined,0,.34)
 const polar=(a,b)=>[sin(a)*b,0,cos(a)*b+.35]
 const ring=(radius,w,c,o=1)=>L(Array.from({length:145},(_,i)=>polar(i*T/144,radius)),c,w,o)
 ring(2.99,21,'#513550',.84);ring(3.05,3,gold);ring(2.93,3,gold);ring(2.83,2,cream)
 for(let i=0;i<32;i++){
  let a=i*T/32
  P([[a,2.9],[a+.026,3],[a,3.11],[a-.026,3]].map(v=>polar(...v)),gold)
 }
 for(let i=0;i<12;i++){
  let a=i*T/12
  P([[0,.46],[-.21,1.13],[-.14,1.59],[0,2.19],[.14,1.59],[.21,1.13]].map(([q,b])=>polar(q+a,b)),cream,'#ffecb7',2,.39)
  L([polar(a,1),polar(a,1.94)],'#855765',3,.52)
 }
 ring(.68,7,'#915366');ring(.59,3,cream)
 function panel(x,z,w,y,H,c,b,sw=2){
  P([[x,y,z],[x+w,y,z],[x+w,y+H,z],[x,y+H,z]],c,b,sw)
 }
 function pillar(x,z,w,y,H,c,b=ink){
  panel(x-w/2,z,w,y,H,c,b);panel(x-w*.37,z,w*.14,y+.01,H-.02,'#ffbf7a')
  panel(x+w*.18,z,w*.25,y+.01,H-.02,'#382038')
 }
 // Distant balustrade
 for(let y of [.14,.57])panel(-10,5.7,20,y,.086,'#a5574c',ink)
 for(let i=-11;i<=11;i++){
  let x=i*.92
  pillar(x,5.68,.119,0,.77,'#aa4040')
  panel(x-.1,5.67,.2,.07+ .64,.08,gold,ink)
  let [X,Y,k]=project([x,.84,5.65]);ell(X,Y,k*.067,k*.09,'#ffc870')
 }
 function lamp(X,Y,Z,size){
  let [x,y,k]=project([X,Y,Z])
  group(x,y,k*size/100);s+='<g transform="rotate('+n(4*sin(u+X))+')">'
  line([[0,0],[0,189]],ink,4)
  path('M-23 36C-65 49 -62 128 -24 141H24C62 128 65 49 23 36Z','url(#lamp)',ink,4)
  for(let i=-2;i<=2;i++)path('M'+i*10+' 36q'+i*18+' 53 0 105','none','#942340',1.6,.64)
  for(let y of [30,140]){rect(-25,y,50,11,ink);rect(-21,y+3,42,4,gold)}
  ell(0,161,7,8,gold);poly([[0,165],[-7,204],[8,204]],'#d0243b',ink,2)
  end();end()
 }
 for(let sign of [-1,1]){
  let X=sign*6.8,Z=4.63
  let wall=(a,y,w,H,c,b)=>panel(X+a,Z,w,y,H,c,b)
  wall(-3.25,.37,6.5,3.72,'#ffdfa2',ink)
  for(let j=-2;j<=2;j++){
   let x=j*1.32
   wall(x-.61,.31,1.22,2.98,'#55243b',ink)
   wall(x-.51,1.09,1.02,1.91,'#e98954',ink)
   wall(x-.45,.46,.90,.48,'#a14339',ink)
   for(let i=-2;i<=2;i++)wall(x+i*.2-.017,1.09,.034,1.91,'#55243b')
   for(let i=0;i<=6;i++)wall(x-.51,1.1+i*.3,1.02,.035,'#55243b')
  }
  for(let i=0;i<3;i++){
   let z=3.1+i*.29
   panel(X-3.94,z,7.88,.13*i,.13,'#6e5362',ink)
   P([[X-3.94,.13*i+.13,z],[X+3.94,.13*i+.13,z],[X+3.94,.13*i+.13,z+.32],[X-3.94,.13*i+.13,z+.32]],'#dfaa83',ink)
  }
  for(let j=-2;j<=2;j++){
   let x=X+j*1.54,z=3.87
   pillar(x,z,.26,.39,3.21,'#b73835')
   for(let y of [.43,.62,3.08,3.24])panel(x-.16,z,.32,y,.078,gold,ink)
   for(let i=0;i<3;i++)panel(x-.22-i*.115,z,.44+i*.23,3.31+i*.11,.115,i===1?tile:'#bf4a38',ink)
  }
  for(let i=0;i<4;i++)panel(X-3.59,3.61,7.18,3.59+i*.127,.135,[gold,ink,'#bd3d32',gold][i],ink)
  // Curved tile courses and ridge
  function roof(a,v){return [X+a*(3.34+v*1.36),4.83-1.68*v+.64*v*v+abs(a)**7*(.25+.37*v),5.23-2.48*v]}
  const run=v=>Array.from({length:65},(_,i)=>roof(i/32-1,v))
  P([...run(0),...run(1).reverse()],'url(#roof)',ink,4)
  for(let i=0;i<7;i++)L(run(i/7),ink,2,.6)
  for(let i=-26;i<=26;i++){
   let a=i/26,b=Array.from({length:10},(_,j)=>roof(a,j/9))
   L(b,ink,7);L(b,'#649099',3)
  }
  L(run(0),ink,14);L(run(0),gold,6);L(run(1),ink,21);L(run(1),'#487185',11)
  for(let i=-26;i<=26;i++){
   let [x,y,k]=project(roof(i/26,1));ell(x,y,k*.056,k*.056,ink);ell(x,y,k*.027,k*.027,gold)
  }
  for(let j of [-1,1]){
   let [x,y,k]=project(roof(j,1));group(x,y,k/100*j,k/100)
   path('M-48 11 Q-4 -9 4 -40 Q12 -20 8 -15 L21 -25 Q16 8 -32 18Z',gold,ink,3);end()
  }
  for(let j of [-2,-1,0,1,2])lamp(X+1.43*j,3.93,2.96,.67)
 }
 for(let i=0;i<77;i++){
  let x=r()*9-4.5,z=r()*7-2.8
  if(abs(x)<2.85&&r()<.85)continue
  P([[x,0,z],[x+.053,0,z+.084],[x+.101,0,z+.063],[x+.065,0,z]],r()<.5?'#e06138':'#ffbc51',ink,.7)
 }
 if(actors)for(let [index,x,z,angle,mode] of [[32,1.32,.59,-57,0],[13,-1.25,-.15,52,3]]){
  let [X,Y,k]=project([x,0,z]),scale=k*.00314

  for(let j=0;j<2;j++)ell(X,Y-2,k*(j?.32:.51),k*(j?.049:.086),ink,j?.48:.2)
  let svg=render({index,mode,angle:angle-pan*57,phase:t*3%1}).replaceAll('id="','id="a'+index).replaceAll('url(#','url(#a'+index)
  const shadow=svg.slice(svg.indexOf('>')+1,-6).replaceAll('id="','id="s').replaceAll('url(#','url(#s').replace(/(stroke|fill)="(?!none)[^"]*"/g,'$1="#39233d"')
  group(X,Y);s+='<g opacity=".21" transform="matrix('+[scale,0,-x*scale*.24,-scale*.44,0,0].join(' ')+') translate(-300 -778)">'+shadow+'</g>';end()
  group(X,Y);s+='<g transform="scale('+scale+') translate(-300 -778)">'+svg.slice(svg.indexOf('>')+1,-6);end();end()
 }
 // Close branches, individual leaves
 for(let sign of [-1,1]){
  let [x,y,k]=project([sign*3.25,3.65,-2.9])
  group(x,y,k/310*-sign,k/310)
  path('M-600 -176L75 -16L267 17L465 -9L245 45L120 21L0 88L-640 227Z','#3e203a',ink,4)
  for(let i=0;i<24;i++){
   let X=r()*635-130,Y=r()*153-79-X*.08
   line([[X*.61,0],[X,Y+16]],'#462136',6)
   for(let j=0;j<17;j++){
    let a=X+137*r()-66,b=Y+r()*110-43
    group(a,b,.59+r()*.89)
    s+='<g transform="rotate('+n(r()*150-75+6*sin(u+a))+')">'
    path('M0 0L-22 3L-14 13L-26 18L-7 20L0 38L7 18L24 13L12 7L19 -6Z',['#76203c','#b02b39','#db3831','#f7672c','#ffad3e'][Math.floor(r()*5)],'#76203c',1.1)
    end();end()
   }
  }
  end()
 }
 for(let i=0;i<23;i++){
  let z=r()*8-3.4,q=(t+r())%1,x=r()*11-5.5+sin(u+i)*.42
  let [X,Y,k]=project([x,4.3*(1-q),z])
  group(X,Y,k*.00044);s+='<g transform="rotate('+n(720*q+i*93)+')">'
  path('M-58 0Q0 -48 59 0Q-9 43 -58 0',i%2?gold:'#e64a2e','#983440',3)
  end();end()
 }
 return s+'</svg>'
}
