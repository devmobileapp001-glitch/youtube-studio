// Absolute film time, no accumulated displacement or branch drift while scrubbing.
function atmosphere(scene,f){
 const w=f.wind
 if(!w)return ()=>{}
 const strength=w.strength??.045,rate=w.rate??1.7
 if(!Number.isFinite(strength)||strength<0||strength>.35||!Number.isFinite(rate))throw Error('Invalid wind')
 const beds=[]
 scene.traverse(m=>{
  if(!m.isMesh||!['Japanese maple leaves','Meadow and wildflowers'].includes(m.name))return
  const p=m.geometry.attributes.position,grass=m.name.startsWith('Meadow')
  const base=p.array.slice(),phase=new Float32Array(p.count),amp=new Float32Array(p.count)
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j),y=p.getY(j)
   phase[j]=x*.86+z*.57
   amp[j]=strength*(grass?Math.min(1,Math.max(0,y-.13)*3):.68)
  }
  beds.push({p,base,phase,amp})
 })
 let last=-1
 return frame=>{
  if(last===frame)return
  last=frame
  const t=rate*frame/f.fps
  for(const {p,base,phase,amp} of beds){
   for(let i=0;i<p.count;i++){
    const d=amp[i]*(Math.sin(t+phase[i])+.29*Math.sin(t*2.71+phase[i]*1.8))
    p.array[3*i]=base[3*i]+d;p.array[3*i+2]=base[3*i+2]+.31*d
   }
   p.needsUpdate=true
  }
 }
}
