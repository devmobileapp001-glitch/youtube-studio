const fs=require('fs'), {Resvg}=require('@resvg/resvg-js')
const {spawn}=require('child_process')
const colors={outline:'190f28',skin:'dfd3d5',shade:'9d98b7',light:'fae9da',contour:'b0a0b8',jade:'0e6e70',deep:'083142',aqua:'329c93',indigo:'212a44',gloss:'455272',night:'110820',mint:'29b8af',spark:'a4ffe1',amber:'e99b40',gold:'ffcf70',iris:'281731',white:'fff6e3',blue:'59617d',crease:'c7b6cd'}
const names=Object.keys(colors),palette=Object.values(colors).map(s=>[0,2,4].map(j=>parseInt(s.slice(j,j+2),16)))
const cache=new Uint8Array(1<<24)
function nearest(r,g,b){
 const key=(r<<16)+(g<<8)+b
 if(cache[key])return cache[key]
 let best=1e7,n=0
 for(let j=0;j<palette.length;j++){
 let c=palette[j],d=(r-c[0])**2+(g-c[1])**2+(b-c[2])**2
 if(d<best){best=d;n=j+1}
 }
 return cache[key]=n
}
const N=1024,L=N*N
function fit(p,tol){
 let out=[p[0]]
 function cut(a,b){
  let [x,y]=p[a],vx=p[b][0]-x,vy=p[b][1]-y,den=vx*vx+vy*vy||1
  let score=tol*tol,k=-1
  for(let j=a+1;j<b;j++){
   let dx=p[j][0]-x,dy=p[j][1]-y,t=Math.max(0,Math.min(1,(vx*dx+vy*dy)/den)),v=(dx-vx*t)**2+(dy-vy*t)**2
   if(v>score)score=v,k=j
  }
  if(k>0){cut(a,k);cut(k,b)}else out.push(p[b])
 }
 cut(0,p.length-1);out.pop()
 if(out.length<3)return ''
 const a=out.at(-1),b=out[0],mid=(a,b)=>Math.round((a[0]+b[0])*.5)+' '+Math.round((a[1]+b[1])*.5)
 let d='M'+mid(a,b)+'Q'
 for(let i=0;i<out.length;i++){
  let v=out[i],prev=out[(i+out.length-1)%out.length],next=out[(i+1)%out.length]
  if((prev[0]-v[0])*(next[0]-v[0])+(prev[1]-v[1])*(next[1]-v[1])>2)d+=v.join(' ')+' '+v.join(' ')+' '
  d+=v.join(' ')+' '+mid(v,next)+' '
 }
 return d.trim()+'Z'
}
function vector(raw){
 let pixels=new Uint8Array(L),edges=Array.from({length:palette.length+1},()=>new Map)
 for(let j=0;j<L;j++)if(raw[j*4+3]>126)pixels[j]=nearest(raw[j*4],raw[j*4+1],raw[j*4+2])
 const edge=(col,u,v)=>{
  let m=edges[col];if(m.has(u))m.set(u+L,v);else m.set(u,v)
 }
 for(let j=N;j<L-N;j++){
  let c=pixels[j];if(!c)continue
  const side=(other,u,v)=>{if(c!==other)edge(c,u,v);if(!other)edge(0,u,v)}
  side(pixels[j-N],j,j+1);side(pixels[j+1],j+1,j+N+1);side(pixels[j+N],j+N+1,j+N);side(pixels[j-1],j+N,j)
 }
 // A continuous dark underlayer keeps seams closed between hair and clothing tones.
 const dark=[false,...Object.values(colors).map(c=>parseInt(c.slice(0,2),16)<87&&parseInt(c.slice(2,4),16)<125)]
 edges.push(new Map)
 const under=edges.length-1
 for(let j=N;j<L-N;j++)if(dark[pixels[j]]){
 if(!dark[pixels[j-N]])edge(under,j,j+1)
 if(!dark[pixels[j+1]])edge(under,j+1,j+N+1)
 if(!dark[pixels[j+N]])edge(under,j+N+1,j+N)
 if(!dark[pixels[j-1]])edge(under,j+N,j)
 }
 let shapes=[]
 for(let [i,m] of edges.entries()){
  let d=''
  for(let start of m.keys()){
   let j=start%L,p=[],area=0
   do{
    let id=m.has(j)?j:j+L,k=m.get(id);m.delete(id)
    if(k===undefined)throw Error('open')
    let x=j%N,y=j>>10;area+=x*(k>>10)-y*(k%N);p.push([x,y]);j=k
   }while(j!==start%L)
   if(Math.abs(area)<(i===19?7:i===5?6:i?13:5))continue
   p.push(p[0]);d+=fit(p,Math.abs(area)>300?1.22:.84)
  }
  if(d){
   let key=i===under?'ink-base':names[Math.max(0,i-1)],color=i===under?'#190f28':i?'#'+colors[key]:'#b2a6b9'
   shapes.push([i===under?.5:i===19?101:i===5?100:i===1?99:i===11?98:i,'<path id="'+(i?key:'silhouette')+'" fill="'+color+'" stroke="'+(i?color:"#190f28")+'" stroke-width="'+(i===under?0:i===0?1.6:i===19?.55:i===5?.4:i===1?.52:1.34)+'" d="'+d+'"/>'])
  }
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024" stroke-linejoin="round" fill-rule="evenodd">'+shapes.sort((a,b)=>a[0]-b[0]).map(s=>s[1]).join('')+'</svg>'
}
const input=process.argv[2],limit=+(process.argv[3]||198)
const proc=spawn('ffmpeg',['-loglevel','error','-i',input+'/%04d.png','-frames:v',String(limit),'-pix_fmt','rgba','-f','rawvideo','-'],{stdio:['ignore','pipe','inherit']})
let raw=Buffer.alloc(L*4),offset=0,frames=[]
proc.stdout.on('data',buf=>{
 while(buf.length){
 let n=buf.copy(raw,offset);offset+=n;buf=buf.subarray(n)
 if(offset===raw.length){
 const svg=vector(raw);frames.push(svg);offset=0
 let name=({1:'front',7:'angle',13:'side',25:'back',60:'wave',80:'guard',102:'balance'})[frames.length]
 if(name){
  let png=new Resvg(svg).render().asPng();fs.writeFileSync(name+'.svg',svg);fs.writeFileSync(name+'.png',png);console.log(name,svg.length,png.length)
 }
 }
 }
})
proc.on('close',code=>{if(code||frames.length!==limit)throw Error('frames');if(limit===198)fs.writeFileSync('frames.json',JSON.stringify(frames))})
