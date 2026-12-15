// Art follows the projected palm. Draw the stem behind fingers, anchored at 0,0.
function propArt(a,frame){
 const result={}
 for(const p of a.props||[]){
  if(frame<(p.start??0)||frame>=(p.end??Infinity))continue
  const key=p.hand
  if(!['LeftHand','RightHand'].includes(key)||result[key])throw Error('Invalid or occupied hand '+key)
  const color=p.color||'#ffb842'
  if(!/^#[0-9a-f]{6}$/i.test(color))throw Error('Invalid prop color')
  let shape
  if(p.kind==='flower'){
   shape='<path d="M2 22 Q-8 -28 4 -65" stroke="#23402f" fill="none" stroke-width="5"/><path d="M0 -24Q12 -48 26 -39Q19 -21 0 -24" fill="#6e9a40"/>'
   for(let j=0;j<6;j++)shape+='<ellipse cx="4" cy="-80" rx="9" ry="14" transform="rotate('+j*60+' 4 -64)" fill="'+color+'"/>'
   shape+='<circle cx="4" cy="-64" r="9" fill="#ffdf67"/>'
  }else if(p.kind==='scroll')shape='<rect x="-13" y="-57" width="26" height="98" rx="6" fill="'+color+'"/><path d="M-13 -45H13 M-13 29H13" stroke="#733545" stroke-width="7"/>'
  else throw Error('Unknown prop '+p.kind)
  const scale=p.scale??1,angle=p.angle??0
  if(!Number.isFinite(angle)||!Number.isFinite(scale)||scale<=0)throw Error('Invalid prop transform')
  result[key]='<g transform="rotate('+angle+') scale('+scale+')" stroke="#3a2030" stroke-width="2.2">'+shape+'</g>'
 }
 return result
}
