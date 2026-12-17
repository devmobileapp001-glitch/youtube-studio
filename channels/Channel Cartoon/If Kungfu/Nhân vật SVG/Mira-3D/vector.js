// Trace visible boundaries of the projected mesh using the depth and cel-lighting buffers.
function toSVG(pic,showBones=false){
 const {pixels,W,H,bones}=pic,L=W*H
 let edges=colors.map(()=>new Map)
 function edge(i,a,b){let m=edges[i];m.set(m.has(a)?a+L:a,b)}
 for(let j=W;j<L-W;j++){
  let c=pixels[j];if(!c)continue
  if(c!==pixels[j-W])edge(c,j,j+1)
  if(c!==pixels[j+1])edge(c,j+1,j+W+1)
  if(c!==pixels[j+W])edge(c,j+W+1,j+W)
  if(c!==pixels[j-1])edge(c,j+W,j)
  if(!pixels[j-W])edge(0,j,j+1)
  if(!pixels[j+1])edge(0,j+1,j+W+1)
  if(!pixels[j+W])edge(0,j+1+W,j+W)
  if(!pixels[j-1])edge(0,j+W,j)
 }
 function smooth(pts){
  let n=pts.length
  const list=pts.map(([x,y],j)=>{
   let p=pts[(j+n-1)%n],q=pts[(j+1)%n]
   return [(p[0]+2*x+q[0])*.25,(p[1]+2*y+q[1])*.25]
  })
  list.push(list[0])
  let path=[list[0]]
  function simplify(a,b){
   const [x,y]=list[a],u=list[b][0]-x,v=list[b][1]-y,len=u*u+v*v||1
   let best=n>64?1.18:.53,index=-1
   for(let j=a+1;j<b;j++){
    const dx=list[j][0]-x,dy=list[j][1]-y,t=max(0,min(1,(dx*u+dy*v)/len)),dist=(dx-u*t)**2+(dy-v*t)**2
    if(dist>best)best=dist,index=j
   }
   if(index<0)path.push(list[b]);else {simplify(a,index);simplify(index,b)}
  }
  simplify(0,n);path.pop()
  if(path.length<3)return ''
  const midpoint=(p,q)=>Math.round((p[0]+q[0])/2)+' '+Math.round((p[1]+q[1])/2)
  let d='M'+midpoint(path.at(-1),path[0])+'Q'
  for(let j=0;j<path.length;j++){
   let p=path[j],prev=path[(j+path.length-1)%path.length],q=path[(j+1)%path.length]
   const pt=Math.round(p[0])+' '+Math.round(p[1])
   if((p[0]-prev[0])*(q[0]-p[0])+(p[1]-prev[1])*(q[1]-p[1])<2)d+=pt+' '+pt+' '
   d+=pt+' '+midpoint(p,q)+' '
  }
  return d.trim()+'Z'
 }
 let out='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" fill-rule="evenodd" stroke-linejoin="round"><title>Mira • 3D projection</title>'
 let group=''
 for(let i of [...edges.keys()].sort((a,b)=>a===1?1:b===1?-1:a-b)){
  let m=edges[i],d=''
  for(let start of m.keys()){
   let j=start%L,pts=[],area=0
   do{
    let key=m.has(j)?j:j+L,k=m.get(key);if(k===undefined)throw Error('contour')
    m.delete(key)
    let x=j%W,y=Math.floor(j/W)
    pts.push([x,y]);area+=x*Math.floor(k/W)-y*(k%W);j=k
   }while(j!==start%L)
   if(abs(area)>9)d+=smooth(pts)
  }
  if(d){
   let c='#'+(i?colors[i]:colors[1]),name=i?Object.keys(mats).find(t=>mats[t]===material[i]):'silhouette'
   if(name!==group){out+=(group?'</g>':'')+'<g id="'+name+'">';group=name}
   out+='<path fill="'+c+'" stroke="'+c+'" stroke-width="'+(i===0?1.9:i===1?.55:1.28)+'" d="'+d+'"/>'
  }
 }
 return out+'</g>'+(showBones?skeleton(pic):'')+'</svg>'
}
function skeleton({bones,W,H}){
 let html='<g id="skeleton" stroke="#32f3ed" stroke-width="'+(W/270)+'">'
 for(let [parent,x,y] of bones){
  if(parent<0)continue
  let [,a,b]=bones[parent]
  html+='<path d="M'+a+' '+b+'L'+x+' '+y+'"/><circle cx="'+x+'" cy="'+y+'" r="'+W/175+'" fill="#ffb034" stroke="#142532" stroke-width="1"/>'
 }
 return html+'</g>'
}
function snapshot(s,W,H){let pic=render(s,W,H);outlines(pic);return toSVG(pic)}
