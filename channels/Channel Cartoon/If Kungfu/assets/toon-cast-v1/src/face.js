head.scale.setScalar(pick(.311,.306,.319,.324))
const face=group(head),hair=group(head),eyes=[],brows=[],locks=[]
const neck=limb(hero,F?.063:.079,F?.051:.062,skin,.005)
const gauss=(u,v)=>Math.exp(-u*u-v*v)
const jaw=pick(1,.84,.92,1.036),wide=pick(1,.966,1.027,.99)
const contour=[[-.485,.005,.229,.224],[-.474,.079,.289,.141],[-.444,.136*jaw,.334,.018],[-.397,.207*jaw,.338,-.094],[-.324,.27*jaw,.339,-.216],[-.24,.298*jaw,.351,-.337],[-.142,.32,.347,-.408],[-.068,.338,.351,-.438],[.04,.33,.345,-.461],[.145,.337,.368,-.468],[.25,.329,.34,-.427],[.337,.305,.291,-.36],[.422,.251,.218,-.274],[.479,.17,.131,-.188],[.511,.078,.042,-.105],[.52,.001,-.03,-.031]]
function section(y){
 let i=1;while(i<contour.length-1&&contour[i][0]<y)i++
 const b=contour[i-1],c=contour[i],a=contour[Math.max(0,i-2)],d=contour[Math.min(contour.length-1,i+1)]
 const delta=c[0]-b[0],u=Math.min(1,Math.max(0,(y-b[0])/delta))
 const interp=j=>b[j]+(c[j]-b[j])*u*u*(3-2*u)+delta*u*(1-u)*((1-u)*(c[j]-a[j])/(c[0]-a[0])-u*(d[j]-b[j])/(d[0]-b[0]))
 return [interp(1)*wide,interp(2),interp(3)]
}
function front(x,y){
 const [r,f,b]=section(y),u=Math.min(1,Math.abs(x/r)),q=Math.abs(x)
 let z=(f+b)*.5+(f-b)*.5*Math.pow(1-u*u,.375)
 const w=pick(.048,.04,.057,.049),nose=pick(.108,.085,.098,.121)
 z+=.014*gauss((q-.18)/.131,(y+.104)/.107)-.009*gauss((q-.14)/.112,(y+.002)/.062)
 z+=.018*gauss((q-.126)/.125,(y-.071)/.069)
 z+=nose*(.71*gauss(x/(w*1.09),(y+.065)/.131)+.57*gauss(x/(w*1.12),(y+.14)/.045))
 z+=.046*gauss((q-w*1.04)/.032,(y+.166)/.03)
 z+=.022*gauss(x/.125,(y+.272)/.064)+.015*gauss(x/.094,(y+.406)/.046)
 return z
}
grid(head,144,124,skin,.009)((a,v)=>{
 let y=-.4849+v*1.0048,[r,f,b]=section(y),x=r*Math.cos(a)
 return V(x,y,Math.sin(a)>=0?front(x,y):(f+b)/2+(f-b)*.5*Math.sin(a))
})
// Curved decals follow the local sculpt, including the far cheek in profile.
function patch(parent,n,m,fn,mat){
 const p=[],idx=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  p.push(...fn(i/n,j/m));if(i*j){let k=j*(n+1)+i;idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
 }
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 mat.side=T.DoubleSide;return mesh(parent,g,mat,0)
}
function paint(x,y,h=.003){return [x,y,front(x,y)+h]}
function stripe(p,x1,x2,fn,w,m,z=.004){patch(p,36,3,(u,v)=>{let x=x1+(x2-x1)*u;return paint(x,fn(u)+(v-.5)*w*Math.pow(Math.sin(pi*u),.42),z)},m)}
const iris=basic(pick('a25823','237679','b07432','627785')),gloss=basic('fff8eb'),lash=basic('251824')
for(const s of [-1,1]){
 let ear=group(head,s*.329*wide,-.096,.004);ear.rotation.y=s*.54
 ball(ear,0,0,0,.061,.104,.032,skin,.006)
 ball(ear,s*.006,.007,.026,.036,.067,.008,blush,0)
 line(ear,[[s*.004,.048,.035],[s*.02,.023,.035],[-s*.002,-.006,.036],[s*.01,-.028,.032]],.008,skin)
 if(A||N||K&&s===-1){
  ball(ear,0,-.084,.027,.017,.017,.016,gold,.002)
  if(A){let hoop=mesh(ear,new T.TorusGeometry(.064,.009,10,48),gold,.002);hoop.position.set(0,-.15,.018);hoop.rotation.y=-s*.31}
  if(N){line(ear,[[0,-.094,.02],[0,-.17,.02]],.004,gold);ball(ear,0,-.184,.02,.016,.042,.016,jade,.002)}
 }
 let eye=group(face,0,-.014,0);eyes.push(eye)
 const center=pick(.143,.14,.149,.141),half=pick(.091,.094,.096,.084),height=pick(.042,.052,.055,.035),slant=pick(.019,.031,.019,.009)
 const mid=u=>-.014+slant*(u-.5),top=u=>mid(u)+height*Math.sin(pi*u)**.82,bot=u=>mid(u)-.68*height*Math.sin(pi*u)**.86
 function ep(u,y,z){let x=s*(center+half*(u*2-1));return [x,y+.014,front(x,y)+.004+.012*Math.sin(pi*u)+z]}
 patch(eye,48,8,(u,v)=>ep(u,bot(u)+(top(u)-bot(u))*v,0),basic('fff6eb'))
 let R=height*.974
 for(const [r,mat,z] of [[1,lash,.001],[.87,iris,.002],[.51,black,.003]]){
  patch(eye,42,5,(t,v)=>{
   let h=(2*t-1)*R*r,u=.482+h/(2*half),dy=Math.sqrt(Math.max(0,(r*R)**2-h*h))
   let y=-.006,a=Math.max(y-dy,bot(u)),b=Math.min(y+dy,top(u))
   return ep(u,a+(b-a)*v,z)
  },mat)
 }
 for(let [x,y,size] of [[-.012,.017,.008],[.014,-.01,.0038]]){
  const X=s*(center-.003)+x,Y=y-.014
  ball(eye,X,y,front(X,Y)+.021,size,size,.0025,gloss,0)
 }
 patch(eye,54,2,(u,v)=>ep(u,top(u)-.004+v*(.003+.011*Math.sin(pi*u*.78)),.005),lash)
 patch(eye,40,1,(u,v)=>ep(u,bot(u)+v*.005*Math.sin(pi*u),.005),crease)
 if(F)patch(eye,18,2,(u,v)=>{let x=s*(center+half*(.59+u*.72)),y=top(.79)+.009*u-.017*(1-u)*v;return [x,y+.014,front(x,y)+.013]},lash)
 stripe(face,s*(center-half*.75),s*(center+half*1.08),u=>.017+.033*Math.sin(pi*u*.94)+slant*(u-.56),.004,blush)
 let brow=group(face);brows.push(brow)
 patch(brow,36,3,(u,v)=>{
 const x=s*(.052+.215*u),y=pick(.054,.082,.081,.052)+pick(.047,.028,.029,.055)*Math.sin(u*2.56)-.025*u**6
 return paint(x,y+(.5-v)*(F?.026:.046)*(1-.76*u**3)*Math.min(1,.5+u*8),.006)
 },basic(pick('38232a','3c2b35','351d25','655461')))
 const nx=pick(.045,.037,.055,.044)
 stripe(face,s*(nx-.022),s*(nx+.02),u=>-.181+.008*Math.sin(pi*u),.009,crease,.005)
 stripe(face,s*.06,s*.082,u=>-.186+u*.032,.003,blush)
 if(O){
  for(let j=0;j<2;j++)stripe(face,s*.105,s*.251,u=>-.077-.021*j-.011*Math.sin(pi*u)+.025*u,.004,blush)
  stripe(face,s*.08,s*.162,u=>-.185-.122*u,.004,blush)
 }
 if(A||N&&s===1)for(let j=0;j<(A?12:1);j++){
 let x=s*(.14+.113*((j*7)%13)/13),y=-.10-.042*Math.sin(2.7*j)**2
 ball(face,x,y,front(x,y)+.003,.004+.002*(j%2),.004,.002,crease,0)
 }
}
const mw=pick(.114,.108,.132,.119)
const seamY=x=>-.28+.0015*Math.cos(x*6)+pick(.003,.021,.027,-.005)*x*x
for(const d of [-1,1])patch(face,56,7,(u,v)=>{
 let x=2*u-1,y=seamY(x)+d*v*(1-x*x)*(d===1?(F?.028:.02)*(1-.22*Math.cos(x*8)):(F?.038:.026))
 return paint(x*mw,y,.004+(1-x*x)*(.007+.011*Math.sin(pi*v)))
},d===1?lip:basic(pick('ce7662','e88480','bf6260','b87769')))
stripe(face,-mw,mw,u=>seamY(u*2-1),.007,crease,.017)
stripe(face,-.044,.046,u=>-.301-.004*Math.sin(pi*u),.004,basic(pick('ecab86','ffc0a4','e39074','d49178')),.024)
stripe(face,-.056,.056,u=>-.338-.005*Math.sin(pi*u),.005,blush,.003)
if(K)stripe(face,.174,.23,u=>.141-.082*u,.01,basic('f7c6a5'),.01)
