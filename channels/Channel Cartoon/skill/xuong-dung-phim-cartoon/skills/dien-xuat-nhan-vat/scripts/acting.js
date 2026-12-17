// Independent facial controls. Keys are [frame,value], times are absolute.
function performanceKeys(a,frame){
 const out={}
 for(const [key,keys] of Object.entries(a.acting||{})){
  const limits={look:[-60,60],smile:[-1,2],blink:[0,1],grip:[0,1]}
  const range=limits[key]
  if(!range||!Array.isArray(keys)||!keys.length||keys.some(([i,x],n)=>!Number.isInteger(i)||i<0||!Number.isFinite(x)||x<range[0]||x>range[1]||n&&keys[n-1][0]>=i))throw Error('Invalid acting '+a.name+' '+key)
  const left=keys.filter(([i])=>i<=frame).at(-1)||keys[0],right=keys.find(([i])=>i>frame)||left
  let t=Math.max(0,(frame-left[0])/(right[0]-left[0]||1))
  out[key]=key==='smile'&&(right[1]===2||left[1]===2)?left[1]:left[1]+(right[1]-left[1])*t*t*(3-2*t)
 }
 return out
}
