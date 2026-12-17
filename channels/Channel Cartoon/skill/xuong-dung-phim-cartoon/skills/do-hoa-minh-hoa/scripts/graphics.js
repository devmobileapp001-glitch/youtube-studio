function graphics(ctx,f,frame){
 ctx.save()
 ctx.globalAlpha=1;ctx.filter='none'
 ctx.scale(f.width/1920,f.width/1920)
 const H=1920*f.height/f.width,clamp=x=>Math.max(0,Math.min(1,x))
 for(const g of f.graphics||[]){
  if(frame<g.start||frame>=g.end)continue
  let t=clamp((frame-g.start)/Math.max(1,g.end-g.start-1)),q=1-(1-clamp(t*1.4))**3
  const v=Math.round((g.from??0)+((g.to??0)-(g.from??0))*q)
  const msg=(g.text||'').replace('{n}',v.toLocaleString('en-US'))
  ctx.save()
  ctx.globalAlpha=clamp(Math.min(frame-g.start+1,g.end-frame)/6)
  ctx.translate(1920*(g.x??.062),H*(g.y??.12)+12*(1-q))
  ctx.font='bold '+(g.size||46)+'px Arial';ctx.textBaseline='middle'
  const width=Math.min(1540,ctx.measureText(msg).width+74)
  ctx.fillStyle='#1d192ee8';ctx.beginPath();ctx.roundRect(0,-45,width,90,14);ctx.fill()
  ctx.fillStyle=g.color||'#ffca79';ctx.fillRect(0,-32,6,64);ctx.fillText(msg,31,0,width-48)
  if(g.bar!=null)ctx.fillRect(12,39,(width-24)*q*clamp(g.bar),6)
  ctx.restore()
 }
 for(const c of f.cues||[]){
  if(!f.burnCaptions||frame<c.start||frame>=c.end)continue
  ctx.font='bold 49px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=8
  ctx.strokeStyle='#161427';ctx.fillStyle='white'
  let lines=c.text.split('\n')
  lines.forEach((l,i)=>{let y=H*.91-57*(lines.length-1-i);ctx.strokeText(l,960,y,1620);ctx.fillText(l,960,y,1620)})
 }
 ctx.restore()
}
