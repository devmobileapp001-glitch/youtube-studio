const style='cast'
grid(hair,80,36,mane,.006)((a,v)=>{
 const f=Math.sin(a),c=Math.cos(a)
 let edge=.295*Math.max(f,0)**.53-.232*Math.max(0,-f)**.84-.029+.04*Math.sin(3*a+.3)
 let y=edge+(.5199-edge)*v,[r,h,b]=section(y)
 return V(c*r*1.096,y+.045*v,(h+b)*.5+f*(h-b)*.56)
})
function strand(name,pts,w,d,m=mane,lag=.1){
 const vecs=pts.map(a=>V(...a)),origin=vecs[0].clone(),p=group(hair,...pts[0]);p.name=name
 const cr=new T.CubicBezierCurve3(...vecs.map(v=>v.sub(origin)))
 const ref=Math.abs(cr.getTangent(.5).z)>.83?V(0,1,0):V(0,0,1)
 grid(p,14,24,m,.004)((a,t)=>{
  let tangent=cr.getTangent(t),h=tangent.clone().cross(ref).normalize(),b=h.clone().cross(tangent)
  let r=.003+(.65+2.2*t)*(1-t)**1.12
  return cr.getPoint(t).addScaledVector(h,Math.cos(a)*r*w).addScaledVector(b,Math.sin(a)*r*d)
 })
 locks.push({pivot:p,delay:lag})
}
if(K){
 for(let i=0;i<9;i++){
 let x=(i-4)*.071,a=1-(x/.35)**2
 strand('Crest'+i,[[x,.205,.24*a],[x-.088,.52*a+.11,.304*a],[x-.14,.61*a+.07,-.036],[x-.128,.51*a+.139,-.23-(i%3)*.093]],.105,.101,i===3||i===7?streak:mane,.24)
 }
 strand('Fringe',[[.11,.416,.221],[-.033,.574,.451],[-.288,.385,.327],[-.249,.065,.31]],.089,.075,mane,.43)
 strand('Split',[[-.1,.421,.263],[-.24,.426,.302],[-.336,.277,.21],[-.315,.149,.151]],.048,.061,streak,.44)
 strand('Cowlick',[[.072,.369,.231],[.229,.443,.249],[.29,.298,.227],[.332,.223,.201]],.06,.076,mane,.36)
}
if(N){
 ball(hair,0,.418,-.343,.219,.205,.193,mane,.009)
 for(let i=-3;i<=3;i++)ball(hair,.048*i,.435-.005*i*i,-.339,.069,.209-.006*i*i,.197-.004*i*i,i===-2||i===2?streak:mane,.002).rotation.z=-.17*i
 line(hair,[[-.275,.397,-.244],[.02,.454,-.226],[.32,.54,-.223]],.012,gold,.002)
 ball(hair,.32,.54,-.223,.036,.036,.036,jade,.003)
 for(let s of [-1,1]){
 strand('Drape'+s,[[s*.016,.372,.22],[s*.19,.344,.394],[s*.352,.362,.23],[s*.351,.032,.114]],.089,.079,mane,.16)
 strand('Frame'+s,[[s*.204,.276,.176],[s*.381,.217,.204],[s*.258,-.138,.284],[s*.303,-.336,.209]],.045,.04,mane,.64)
 strand('Silk'+s,[[s*.223,.231,.152],[s*.355,.138,.196],[s*.294,-.02,.275],[s*.259,-.124,.268]],.018,.023,streak,.73)
 }
 for(let j=0;j<3;j++)strand('Ribbon'+j,[[.03,.327,-.39],[.146*j,.12,-.565],[.142,-.122,-.574],[.08*j,-.47-j*.082,-.65]],.044,.036,j===1?gold:jade,.9)
}
if(A){
 let seed=31;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let j=0;j<55;j++){
 let a=j*2.39996,r=Math.sqrt((j+.5)/55),x=.465*r*Math.cos(a),y=.4+.332*r*Math.sin(a),z=-.23+.295*Math.sqrt(1-r*r)
 let d=.084+rand()*.069
 ball(hair,x,y,z,d,d*1.09,d,rand()>.7?streak:mane,.004)
 if(j%2===0)ball(hair,x*.97,y+.018,z+d*.65,d*.72,d*.72,d*.67,mane,.003)
 }
 for(let s of [-1,1])for(let j=0;j<4;j++)ball(hair,s*(.257+j*.026),.276-j*.065,.17-.05*j,.077,.092,.085,j===1?streak:mane,.003)
 for(let j=0;j<3;j++)strand('Spiral'+j,[[.067*j-.214,.36,.192],[.067*j-.344,.192,.379],[.067*j-.036,.231,.331],[.067*j-.182,.127,.34]],.038,.044,j===1?streak:mane,.62)
 line(hair,[[-.323,.146,.149],[-.21,.275,.299],[0,.333,.332],[.21,.275,.299],[.323,.146,.149]],.035,gold,.004)
}
if(O){
 for(let s of [-1,1])strand('Chin'+s,[[s*.245,-.17,.171],[s*.225,-.284,.284],[s*.183,-.394,.295],[s*.139,-.467,.302]],.057,.05,streak)

 ball(hair,0,.306,-.453,.174,.172,.16,streak,.008)
 for(let j=-2;j<=2;j++)strand('Pony'+j,[[j*.037,.26,-.45],[j*.1,.07,-.68],[j*.092,-.306,-.436],[j*.071,-.624+.043*j,-.642]],.089,.093,j%2===0?mane:streak,.64)
 for(let s of [-1,1]){
 for(let j=0;j<4;j++)strand('Silver'+s+'_'+j,[[s*(.044+j*.05),.322-j*.02,.241],[s*(.085+j*.065),.537-j*.06,.29],[s*(.25+j*.037),.501-j*.04,-.195],[s*.14,.347,-.427]],.094,.085,j===2?streak:mane)
 strand('Temple'+s,[[s*.251,.21,.119],[s*.36,.136,.154],[s*.325,-.032,.161],[s*.30,-.14,.15]],.042,.054)
 strand('Mustache'+s,[[s*.005,-.218,.38],[s*.056,-.218,.394],[s*.122,-.245,.334],[s*.172,-.33,.319]],.036,.032)
 }
 for(let j=-4;j<=4;j++){let x=.058*j
 strand('Beard'+j,[[x,-.342+.008*j*j,front(x,-.342+.008*j*j)-.061],[x*1.06,-.422,.382-.007*j*j],[x*.77,-.534,.32],[x*.36,-.68+.012*j*j,.27]],.072,.078,j%3===0?streak:mane,.14)}
}
