// ---------- 2026 scenes ----------
// schematic map: real lon/lat on a dark graticule (no coastlines drawn — honest schematic)
function sMap(o){return (p,s)=>{plate(); const [lo0,lo1,la0,la1]=o.box, x0=180,x1=1740,y0=960,y1=200;
 const px=lon=>x0+(x1-x0)*(lon-lo0)/(lo1-lo0), py=lat=>y0-(y0-y1)*(lat-la0)/(la1-la0);
 const g=o.grid||10; X.save(); X.strokeStyle='rgba(91,140,255,0.10)'; X.lineWidth=1;
 for(let lon=Math.ceil(lo0/g)*g;lon<=lo1;lon+=g){X.beginPath();X.moveTo(px(lon),y1);X.lineTo(px(lon),y0);X.stroke(); txt(Math.abs(lon)+'°'+(lon<0?'W':'E'),px(lon),y0+34,20,'rgba(138,148,166,.7)',{al:'center',w:500})}
 for(let lat=Math.ceil(la0/g)*g;lat<=la1;lat+=g){X.beginPath();X.moveTo(x0,py(lat));X.lineTo(x1,py(lat));X.stroke(); txt(Math.abs(lat)+'°'+(lat<0?'S':'N'),x0-14,py(lat)+7,20,'rgba(138,148,166,.7)',{al:'right',w:500})}
 X.restore(); kicker(o.k,140,140,o.kc||COL.red); if(o.sub) txt(o.sub,140,190,34,COL.grey,{w:500});
 (o.arcs||[]).forEach((a,i)=>{const q=eio(seg(p,a[2]??.25,(a[2]??.25)+.3)); if(q<=0) return; const A=[px(a[0][0]),py(a[0][1])], Bp=[px(a[1][0]),py(a[1][1])]; const mx=(A[0]+Bp[0])/2, my=Math.min(A[1],Bp[1])-140;
  X.save(); X.strokeStyle=COL.amber; X.lineWidth=4; X.shadowColor=COL.amber; X.shadowBlur=16; X.setLineDash([14,10]); X.beginPath(); for(let k=0;k<=40*q;k++){const u=k/40, xx=(1-u)*(1-u)*A[0]+2*(1-u)*u*mx+u*u*Bp[0], yy=(1-u)*(1-u)*A[1]+2*(1-u)*u*my+u*u*Bp[1]; k?X.lineTo(xx,yy):X.moveTo(xx,yy)} X.stroke(); X.restore()});
 (o.rings||[]).forEach(r=>{const tt=s-(r[3]||0); if(tt<0) return; for(let k=0;k<3;k++){const ph=((tt*0.8+k/3)%1); X.save(); X.globalAlpha=(1-ph)*.8; X.strokeStyle=r[2]||COL.red; X.lineWidth=4; X.beginPath(); X.arc(px(r[0]),py(r[1]),20+ph*(r[4]||220),0,7); X.stroke(); X.restore()}});
 (o.pts||[]).forEach((pt,i)=>{const a=seg(p,pt[4]??(.05+i*.1),(pt[4]??(.05+i*.1))+.12); if(a<=0) return; X.save(); X.globalAlpha=a; glowDot(px(pt[0]),py(pt[1]),pt[5]||12,pt[3]||COL.red,s); X.restore();
  txt(pt[2],px(pt[0])+(pt[6]??22),py(pt[1])-18,pt[7]||34,COL.ink,{w:800,a,al:(pt[6]??22)<0?'right':'left'})});
 (o.notes||[]).forEach(n=>{const a=seg(p,n[2],n[2]+.12); if(a>0) txt(n[0],n[3]??W/2,n[1],n[4]||44,n[5]||COL.ink,{al:n[6]||'center',w:800,a,glow:14})});
 txt('Schematic map · real coordinates',1740,1040,20,'rgba(200,206,216,.6)',{al:'right',w:500}); if(o.src) source(o.src)}}
function sBrent(){return (p,s)=>{plate(); kicker('BRENT CRUDE OIL, US DOLLARS PER BARREL',140,150,COL.amber); txt('Daily spot price, Nov 2025 – Nov 2026',140,205,36,COL.grey,{w:500});
 const D=DATA.brent; const r=lineChart(D,{x0:240,x1:1700,y0:900,y1:280,lo:50,hi:150,col:COL.amber,grid:[60,80,100,120,140],fmt:g=>'$'+g},seg(p,.05,.7),s);
 const ia=D.findIndex(d=>d[0]==='2026-02-27'||d[0]==='2026-03-02'); if(ia>0&&r.m>ia){X.save(); X.setLineDash([8,8]); X.strokeStyle='rgba(229,72,77,.7)'; X.lineWidth=2; X.beginPath(); X.moveTo(r.px(ia),280); X.lineTo(r.px(ia),900); X.stroke(); X.restore(); txt('Feb 28: war begins',r.px(ia)-12,330,28,COL.red,{al:'right',w:700})}
 const ip=D.findIndex(d=>d[0]===DATA.brentPk[0]); if(r.m>ip) txt('$'+DATA.brentPk[1].toFixed(2)+' · Apr 7',r.px(ip)+16,r.py(DATA.brentPk[1])-22,40,COL.ink,{w:800});
 if(p>.72){txt('HIGHEST SINCE 2008',W/2+160,1000,60,COL.red,{al:'center',w:900,a:seg(p,.72,.82),glow:30})}
 source('FRED DCOILBRENTEU (Europe Brent spot, daily closes; sampled every other day, peak and last value kept).')}}
function sArtemis(){return (p,s)=>{plate(); kicker('FARTHEST HUMANS HAVE EVER TRAVELED FROM EARTH',140,150,COL.teal);
 const rows=[['Apollo 13 · 1970',248655,COL.grey],['Artemis II · April 6, 2026',252756,COL.teal]];
 rows.forEach((r,i)=>{const q=eo(seg(p,.08+i*.25,.4+i*.25)); const y=380+i*230, w=(r[1]-230000)/(26000)*1150*q; txt(r[0],140,y-24,40,COL.ink,{w:800,a:seg(p,.08+i*.25,.15+i*.25)});
  X.save(); X.shadowColor=r[2]; X.shadowBlur=30; X.fillStyle=r[2]; X.beginPath(); X.roundRect(140,y,Math.max(w,2),110,16); X.fill(); X.restore(); if(q>.5) txt(fmt(Math.round(r[1]*q))+' mi',140+w+26,y+76,56,COL.ink,{w:900})});
 txt('Bars start at 230,000 miles to show the difference',140,880,26,COL.grey,{w:500,a:seg(p,.5,.6)});
 if(p>.7) txt('A NEW RECORD',W/2+200,960,70,COL.teal,{al:'center',w:900,a:seg(p,.7,.8),glow:30}); source('NASA (Artemis II mission recap, April 2026).')}}
function sSeats(){return (p,s)=>{plate(); kicker('THE 2027 CONGRESS · BY THE LATEST COUNTS',140,150,COL.blue);
 const rows=[['HOUSE',258,435,218,'at least 258 of 435 seats'],['SENATE',56,100,51,'56 of 100 seats']];
 rows.forEach((r,i)=>{const y=330+i*300, w0=1500, q=eo(seg(p,.08+i*.25,.45+i*.25)); txt(r[0],140,y-30,44,COL.ink,{w:900,a:seg(p,.08+i*.25,.15+i*.25)});
  X.fillStyle=DIM; X.beginPath(); X.roundRect(140,y,w0,120,16); X.fill(); X.save(); X.shadowColor=COL.blue; X.shadowBlur=26; X.fillStyle=COL.blue; X.beginPath(); X.roundRect(140,y,w0*r[1]/r[2]*q,120,16); X.fill(); X.restore();
  const mx=140+w0*r[3]/r[2]; X.strokeStyle=COL.ink; X.lineWidth=3; X.setLineDash([8,6]); X.beginPath(); X.moveTo(mx,y-14); X.lineTo(mx,y+134); X.stroke(); X.setLineDash([]); txt('majority: '+r[3],mx,y+168,26,COL.grey,{al:'center',w:600});
  if(q>.6) txt(r[4],160,y+80,44,COL.ink,{w:800})});
 txt('Democrats · House total ties 1992, the most since then',W/2,990,34,COL.ink,{al:'center',w:600,a:seg(p,.75,.85)}); source('AP (Nov 22, 2026). A few House races were still uncalled; check AP on the publishing date.')}}
function sDomTitle(){return (p,s)=>{bgImage('d9_dawn',p,{dark:.72,clip:true}); const n=13, x0=260, gap=110;
 for(let i=0;i<n;i++){const fall=eio(seg(p,.25+i*.035,.33+i*.035)); const x=x0+i*gap, y=620; X.save(); X.translate(x+20,y+90); X.rotate(fall*1.2); X.fillStyle=i===0?COL.red:'#1a2030'; X.strokeStyle='rgba(255,255,255,.35)'; X.lineWidth=2; X.beginPath(); X.roundRect(-20,-90,40,90,6); X.fill(); X.stroke();
  X.fillStyle='rgba(255,255,255,.85)'; X.beginPath(); X.arc(0,-62,5,0,7); X.arc(0,-28,5,0,7); X.fill(); X.restore()}
 txt('2026',W/2,330,170,COL.ink,{al:'center',w:900,a:seg(p,.02,.15),glow:40,glowCol:'rgba(229,72,77,.6)'}); txt('ONE DOMINO AT A TIME',W/2,430,64,COL.ink,{al:'center',w:800,a:seg(p,.1,.25)});
 txt('Not every domino pushed the next. Together, they shaped the year.',W/2,880,34,COL.grey,{al:'center',w:500,a:seg(p,.6,.75)})}}
function sRecap13(){return (p,s)=>{bgImage('d9_dawn',p,{dark:.66,clip:true}); const L=['A raid in Caracas','A war in the Gulf','A record in the vault','A record in space','Oil: highest since 2008','A new Fed','The first trillionaire (on paper)','Earthquakes in Venezuela','A World Cup final','A glacier gives way','A rate hike','A vote'];
 L.forEach((l,i)=>{const a=seg(p,.02+i*.06,.07+i*.06); if(a<=0) return; const c=i<6?0:1, r=i%6; txt(String(i+1).padStart(2,'0'),220+c*820,260+r*100,40,COL.red,{w:900,a}); txt(l,300+c*820,260+r*100,46,COL.ink,{w:700,a})})}}
