// ---------- January 10, 2027 scenes ----------
const J10=Date.UTC(2027,0,10);
function daysLeft(){return Math.round((J10-Date.parse(DATA.asOf+'T00:00:00Z'))/864e5)}
function sCountdown(){return (p,s)=>{plate(); const days=daysLeft(); const a=seg(p,0,.15);
 txt('JANUARY 2027',W/2,170,44,COL.red,{al:'center',w:800,ls:12,a}); const ox=W/2-700, oy=230, cw=140, ch=110; const first=5;
 ['SUN','MON','TUE','WED','THU','FRI','SAT'].forEach((d,i)=>txt(d,ox+i*cw+cw/2,oy+30,24,COL.grey,{al:'center',w:700,a}));
 for(let d=1;d<=31;d++){const idx=first+d-1, r=Math.floor(idx/7), c=idx%7, x=ox+c*cw, y=oy+50+r*ch; const k=seg(p,.03+d*.006,.08+d*.006); if(k<=0) continue;
  X.save(); X.globalAlpha=k; X.strokeStyle='rgba(255,255,255,0.1)'; X.strokeRect(x+4,y+4,cw-8,ch-8); X.restore(); txt(String(d),x+cw/2,y+70,44,d===10?COL.ink:'rgba(242,244,247,0.55)',{al:'center',w:d===10?900:500,a:k});
  if(d===10&&p>.3){const q=eo(seg(p,.3,.5)); X.save(); X.strokeStyle=COL.red; X.lineWidth=7; X.shadowColor=COL.red; X.shadowBlur=30; X.beginPath(); X.ellipse(x+cw/2,y+56,64,50,-.1,0,Math.PI*2*q); X.stroke(); X.restore()}}
 const q=seg(p,.45,.65); card(1320,330,440,330,q,'rgba(229,72,77,0.6)'); txt(String(Math.round(days*eo(q))),1540,540,160,COL.red,{al:'center',w:900,a:q,glow:30}); txt('DAYS AWAY',1540,600,34,COL.ink,{al:'center',w:800,ls:4,a:q}); txt('(as of '+DATA.asOfLabel+')',1540,636,24,COL.grey,{al:'center',w:500,a:q});
 source('USTR / Federal Register; China Ministry of Finance via Reuters (Nov 2026).')}}
function sTitleJ(){return (p,s)=>{plate(); const a=seg(p,.03,.2);
 txt('A COUNTDOWN',W/2,330,34,COL.red,{al:'center',w:800,ls:14,a});
 const b=seg(p,.12,.35); X.save(); X.translate(W/2,520); const sc=lerp(1.2,1,back(b,1.1)); X.scale(sc,sc); txt('JANUARY 10, 2027',0,0,150,COL.ink,{al:'center',w:900,a:b,glow:40,glowCol:'rgba(229,72,77,.6)'}); X.restore();
 txt("THE DEADLINE MOST PEOPLE AREN'T WATCHING",W/2,620,50,COL.ink,{al:'center',w:700,a:seg(p,.3,.5),ls:2});
 const n=Math.max(0,daysLeft()-Math.floor(seg(p,.5,1)*3)); txt(String(n).padStart(2,'0')+' DAYS',W/2,800,90,COL.red,{al:'center',w:900,a:seg(p,.5,.6),glow:30})}}
// truce timeline; nodes appear from 'from' to 'to'; strike=true crosses out the old deadline
const TLN=[['2025','TARIFFS UP,','THEN UP AGAIN',COL.red],['OCT 30, 2025','BUSAN SUMMIT:','A TRUCE',COL.teal],['SEPT 23, 2026','U.S. TREASURY:','+2 MONTHS',COL.amber],['NOV 10, 2026','ORIGINAL','DEADLINE',COL.grey],['JAN 10, 2027','NEW','DEADLINE',COL.red]];
function sTimeline(from,to,strike){return (p,s)=>{plate(); kicker('THE U.S.–CHINA TRADE TRUCE',140,150); txt('How we got here',140,205,36,COL.grey,{w:500});
 const x0=220,x1=1700,y=560, xs=TLN.map((_,i)=>lerp(x0,x1,i/(TLN.length-1)));
 const reach=to>from?lerp(xs[from],xs[to],eio(seg(p,.05,.6))):xs[to];
 X.fillStyle=COL.dim; X.fillRect(x0,y-2,x1-x0,4); X.save(); X.fillStyle=COL.ink; X.shadowColor=COL.ink; X.shadowBlur=12; X.fillRect(x0,y-2,reach-x0,4); X.restore();
 TLN.forEach((n,i)=>{ if(i>to) return; const vis=i<from?1:seg(p,.05+(to>from?(i-from)/(to-from+.001)*.5:0),.15+(to>from?(i-from)/(to-from+.001)*.5:0)); if(vis<=0) return;
  const up=i%2===0, ty=up?y-90:y+120; glowDot(xs[i],y,13,n[3],s); txt(n[0],xs[i],ty-(up?60:0),30,n[3],{al:'center',w:800,a:vis,ls:2}); txt(n[1],xs[i],ty+(up?-10:50),34,COL.ink,{al:'center',w:700,a:vis}); txt(n[2],xs[i],ty+(up?32:92),34,COL.ink,{al:'center',w:700,a:vis});
  if(strike&&i===3){const q=eo(seg(p,.55,.7)); if(q>0){X.save(); X.strokeStyle=COL.red; X.lineWidth=6; X.beginPath(); X.moveTo(xs[i]-120,y-140); X.lineTo(xs[i]-120+240*q,y-60); X.stroke(); X.restore()}}});
 if(strike) arrowNote(xs[3],y+250,xs[4]-20,y+250,'',seg(p,.65,.8),COL.red);
 source('White House fact sheet (Nov 1, 2025); NBC News (Sept 23, 2026); Reuters (Nov 9, 2026).')}}
function sCardImg(img,k,big,sub,col){return (p,s)=>{bgMulti(img,p,s,{dark:.72,clip:true}); const a=seg(p,0,.15); txt(k,W/2,420,30,COL.red,{al:'center',w:800,ls:8,a});
 const q=back(seg(p,.08,.3),1.1); X.save(); X.translate(W/2,580); X.scale(lerp(.92,1,q),lerp(.92,1,q)); txt(big,0,0,150,col||COL.ink,{al:'center',w:900,glow:30}); X.restore();
 if(sub){X.save(); X.globalAlpha=seg(p,.3,.45); txt(sub,W/2,690,38,COL.ink,{al:'center',w:500}); X.restore()}}}
function sPanel(){return (p,s)=>{plate(); kicker("CHINA'S SIDE · TARIFFS ON U.S. GOODS",140,150); txt('as of '+DATA.asOfLabel,140,205,36,COL.grey,{w:500});
 const it=[['+10%','EXTRA TARIFF','IN FORCE',COL.amber,true],['+24%','TARIFF','SUSPENDED UNTIL JAN 10',COL.red,false]];
 it.forEach((c,i)=>{const a=seg(p,.05+i*.4,.2+i*.4); if(a<=0) return; const x=180+i*820, y=300+(1-eo(a))*40; card(x,y,740,560,a,c[3]);
  // switch
  const sx=x+80, sy=y+90; X.save(); X.globalAlpha=a; X.fillStyle='#0b0f16'; X.beginPath(); X.roundRect(sx,sy,120,260,60); X.fill(); X.strokeStyle='rgba(255,255,255,.25)'; X.lineWidth=2; X.stroke();
  const on=c[4], blink=on?1:(.5+.5*Math.sin(s*5)); X.fillStyle=on?c[3]:'#3a4150'; X.shadowColor=c[3]; X.shadowBlur=on?40:20*blink; X.beginPath(); X.arc(sx+60,on?sy+65:sy+195,48,0,7); X.fill(); X.restore();
  txt(c[0],x+260,y+230,170,c[3],{w:900,a,glow:30}); txt(c[1],x+268,y+300,40,COL.ink,{w:700,a}); txt(c[2],x+80,y+460,44,on?c[3]:COL.ink,{w:900,a:a*(on?1:blink),ls:2})});
 source('China Ministry of Finance via Reuters (Nov 9, 2026).')}}
function sDeficit(){return (p,s)=>{plate(); kicker('U.S. GOODS TRADE DEFICIT WITH CHINA',140,150); txt('Imports minus exports, billions of U.S. dollars, by year',140,205,36,COL.grey,{w:500});
 const D=DATA.trade, base=880, sc=520/420, bw=130, gap=50, x0=W/2-(D.length*(bw+gap)-gap)/2;
 D.forEach((d,i)=>{const q=back(seg(p,.05+i*.05,.25+i*.05),1.15); const h=d[1]*sc*q, x=x0+i*(bw+gap); const hl=d[0]===2022||d[0]===2025;
  X.save(); if(hl){X.shadowColor=d[0]===2025?COL.amber:COL.red; X.shadowBlur=30} X.fillStyle=hl?(d[0]===2025?COL.amber:COL.red):'#3a4458'; X.beginPath(); X.roundRect(x,base-h,bw,h,[10,10,0,0]); X.fill(); X.restore();
  if(q>.5&&(hl||p>.5)) txt('$'+Math.round(d[1])+'B',x+bw/2,base-h-24,hl?44:28,hl?COL.ink:COL.grey,{al:'center',w:hl?900:600}); txt(String(d[0]),x+bw/2,base+44,30,COL.grey,{al:'center',w:600})});
 X.fillStyle=COL.dim; X.fillRect(x0-30,base,D.length*(bw+gap)+10,3);
 if(p>.68) txt('SMALLER. NOT GONE.',W/2,1000,62,COL.amber,{al:'center',w:900,a:seg(p,.68,.78),glow:28});
 source('U.S. Census Bureau via FRED (IMPCH, EXPCH): sums of monthly data, not seasonally adjusted.')}}
function sSoy(){return (p,s)=>{plate(); kicker("CHINA'S SOYBEAN PLEDGE",140,150,COL.amber); txt('At least 25 million tons of U.S. soybeans a year, through 2028',140,205,36,COL.grey,{w:500});
 const x=180, y=430, w=1560, h=170, q=eo(seg(p,.1,.5)), fill=w*21/25*q;
 X.fillStyle=COL.dim; X.beginPath(); X.roundRect(x,y,w,h,20); X.fill(); X.save(); X.shadowColor=COL.amber; X.shadowBlur=30; X.fillStyle=COL.amber; X.beginPath(); X.roundRect(x,y,Math.max(fill,2),h,20); X.fill(); X.restore();
 txt('~21M tons bought',x+30,y+108,54,'#1a1200',{w:900,a:seg(p,.35,.5)}); txt('25M',x+w,y-30,48,COL.ink,{al:'right',w:900,a:seg(p,.05,.15)});
 if(p>.5){const a=seg(p,.5,.65); X.save(); X.globalAlpha=a; X.setLineDash([12,8]); X.strokeStyle=COL.red; X.lineWidth=4; X.strokeRect(x+w*21/25,y,w*4/25,h); X.restore(); txt('~4M to go',x+w*23/25,y+h+80,56,COL.red,{al:'center',w:900,a,glow:20})}
 txt('ESTIMATE · AgResource',x,y+h+170,30,COL.grey,{w:700,ls:3,a:seg(p,.6,.7)});
 source('White House fact sheet (Nov 1, 2025); AgResource estimate via Brownfield Ag News (Nov 2026). Rounded.')}}
const PATHS=[['PATH 1','EXTEND','~60%',COL.teal],['PATH 2','LAPSE, THEN PATCH','~25%',COL.amber],['PATH 3','ESCALATION','~15%',COL.red]];
function sPaths(hi){return (p,s)=>{plate(); const a=seg(p,0,.12); card(W/2-240,150,480,110,a,'rgba(229,72,77,.7)'); txt('JAN 10, 2027',W/2,222,52,COL.ink,{al:'center',w:900,a});
 const q=eo(seg(p,.08,.3)); const xs=[380,960,1540]; X.save(); X.strokeStyle='rgba(242,244,247,.5)'; X.lineWidth=4; xs.forEach(x=>{X.beginPath(); X.moveTo(W/2,260); X.bezierCurveTo(W/2,360,x,340,lerp(W/2,x,1),260+200*q); X.stroke()}); X.restore();
 PATHS.forEach((pt,i)=>{const b=seg(p,.2+i*.06,.32+i*.06); if(b<=0) return; const on=i===hi, x=xs[i]-260, y=480; card(x,y,520,400,b*(on?1:.55),on?pt[3]:'rgba(255,255,255,.1)');
  X.save(); X.globalAlpha=on?1:.45; txt(pt[0],xs[i],y+70,30,pt[3],{al:'center',w:800,ls:6,a:b}); wrap(pt[1],xs[i],y+150,460,54,COL.ink,900,1.1,'center');
  if(on||hi>i) txt(pt[2],xs[i],y+320,120,pt[3],{al:'center',w:900,a:on?seg(p,.6,.72):b,glow:on?30:0}); X.restore()});
 txt('CHANNEL ESTIMATE · NOT A PREDICTION',W/2,1000,32,COL.grey,{al:'center',w:800,ls:4,a:seg(p,.6,.72)}); source('This channel\'s rough estimates, not forecasts.')}}
function sDeadlines(){return (p,s)=>{plate(); kicker('EVERY DEADLINE SO FAR WAS PUSHED BACK BEFORE IT HIT',140,150,COL.teal);
 const D=[['AUG 12, 2025','Geneva truce'],['NOV 10, 2025','extended'],['NOV 10, 2026','Busan deal'],['JAN 10, 2027','extended'],['?','next']];
 D.forEach((d,i)=>{const a=seg(p,.05+i*.13,.15+i*.13); if(a<=0) return; const x=130+i*340, y=420; card(x,y,310,230,a,i===4?'rgba(229,72,77,.7)':'rgba(255,255,255,.12)');
  txt(d[0],x+155,y+110,i===4?110:42,i===4?COL.red:COL.ink,{al:'center',w:900,a}); txt(d[1],x+155,y+180,30,COL.grey,{al:'center',w:600,a});
  if(i<3){const k=eo(seg(p,.15+i*.13+.06,.22+i*.13+.06)); if(k>0){X.save(); X.strokeStyle=COL.red; X.lineWidth=5; X.beginPath(); X.moveTo(x+30,y+90); X.lineTo(x+30+250*k,y+125); X.stroke(); X.restore()}}
  if(i<4) arrowNote(x+312,y+115,x+338,y+115,'',seg(p,.12+i*.13,.17+i*.13),COL.grey)});
 source('NPR (Aug 12, 2025); White House (Nov 1, 2025); Korea Times (Sept 24, 2026); Reuters (Nov 9, 2026).')}}
function sSignal1(){return (p,s)=>{plate(); kicker('SIGNAL 1 · THE ANNOUNCEMENT, THEN THE PAPERWORK',140,150,COL.teal); txt('What happened last time',140,205,36,COL.grey,{w:500});
 const x0=260,x1=1660,y=560, pts=[[0,'SEPT 23','extension announced',COL.teal],[.96,'NOV 9','the paperwork',COL.amber],[1,'NOV 10','the deadline',COL.red]];
 const q=eio(seg(p,.05,.5)); X.fillStyle=COL.dim; X.fillRect(x0,y-2,x1-x0,4); X.fillStyle=COL.ink; X.fillRect(x0,y-2,(x1-x0)*q,4);
 pts.forEach((pt,i)=>{const x=lerp(x0,x1,pt[0]); const a=seg(p,.05+i*.22,.15+i*.22); if(a<=0) return; glowDot(x,y,13,pt[3],s); const up=i!==1; txt(pt[1],x+(i===2?40:i===1?-40:0),up?y-110:y+90,48,pt[3],{al:i===0?'center':i===1?'right':'left',w:900,a}); txt(pt[2],x+(i===2?40:i===1?-40:0),up?y-60:y+140,32,COL.ink,{al:i===0?'center':i===1?'right':'left',w:600,a})});
 if(p>.6) txt('~7 WEEKS EARLY → 1 DAY BEFORE',W/2,900,56,COL.amber,{al:'center',w:900,a:seg(p,.6,.72),glow:20});
 source('Korea Times (Sept 24, 2026); KPMG, gCaptain (Nov 9, 2026).')}}
function sRecapJ(){return (p,s)=>{plate(); const a=seg(p,0,.2); txt('ONE DATE.',W/2,360,120,COL.ink,{al:'center',w:900,a,glow:30}); txt('JAN 10, 2027',W/2,440,40,COL.red,{al:'center',w:800,ls:8,a});
 txt('THREE PATHS.',W/2,640,120,COL.ink,{al:'center',w:900,a:seg(p,.45,.6),glow:30}); PATHS.forEach((pt,i)=>txt(pt[1],W/2+(i-1)*520,740,36,pt[3],{al:'center',w:800,a:seg(p,.55+i*.08,.65+i*.08)}))}}
function sEndJ(){return (p,s)=>{bgImage('d9_dawn',p,{dark:.66,clip:true}); const a=seg(p,0,.15);
 txt("We'll be watching the countdown.",W/2,300,52,COL.ink,{al:'center',w:600,a}); txt('WHICH PATH ARE WE ON?',W/2,440,110,COL.amber,{al:'center',w:900,a:seg(p,.1,.25),glow:40});
 txt('Tell us in the comments.',W/2,530,44,COL.ink,{al:'center',w:600,a:seg(p,.2,.35)});
 card(420,640,1080,190,seg(p,.4,.55)); txt('General information, not financial or political advice.',W/2,720,40,COL.ink,{al:'center',w:700,a:seg(p,.4,.55)}); txt('Sources are in the description.',W/2,780,32,COL.grey,{al:'center',w:500,a:seg(p,.4,.55)});
 txt('Some visuals are AI-generated illustrations, not footage of the events.',W/2,1030,24,COL.grey,{al:'center',w:500,a:seg(p,.5,.65)})}}
