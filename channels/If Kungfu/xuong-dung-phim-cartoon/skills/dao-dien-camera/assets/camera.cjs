// Shot timings use integer frames. Transitions consume the head of the incoming shot.
function plan(f){
 const vec=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)
 function check(ok,msg){if(!ok)throw Error(msg)}
 check([f.width,f.height].every(n=>Number.isInteger(n)&&n>0&&n%2===0)&&Number.isInteger(f.fps)&&f.fps>0,'Invalid dimensions or fps')
 const cast=new Map(f.actors.map(a=>[a.name,a]))
 check(cast.size===f.actors.length&&f.shots.length>0,'Empty timeline or duplicate actor')
 for(const a of f.actors)check(vec(a.at)&&(!a.to||vec(a.to))&&Number.isFinite(a.yaw)&&a.height>0&&a.cycle>0&&Number.isInteger(a.mode)&&a.mode>=0&&a.mode<=16,'Actor '+a.name)
 if(f.axis)check(f.axis.length===2&&f.axis.every(id=>cast.has(id))&&f.axis[0]!==f.axis[1],'Invalid axis')
 let total=0,ids=new Set()
 for(const [i,s] of f.shots.entries()){
  const n=Math.round(s.seconds*f.fps)
  check(/^[a-z0-9_-]+$/i.test(s.id)&&!ids.has(s.id)&&s.intent&&Number.isSafeInteger(n)&&n>1,'Shot '+i);ids.add(s.id)
  check(s.path?.length&&s.path.every(vec)&&(s.focus?cast.has(s.focus):vec(s.target))&&(!s.offset||vec(s.offset)),s.id+' camera')
  check([s.fov,s.endFov??s.fov].every(v=>Number.isFinite(v)&&v>=8&&v<=115),s.id+' lens')
  check(['smooth','linear','in','out'].includes(s.ease??'smooth'),s.id+' easing')
  s.transition??='cut';s.blend??=0
  check(['cut','dissolve','dip'].includes(s.transition)&&Number.isInteger(s.blend)&&(s.transition==='cut'?s.blend===0:i>0&&s.blend>=2&&s.blend<n&&s.blend<f.shots[i-1].frames),s.id+' transition')
  s.start=total;s.frames=n;total+=n
 }
 f.total=total
 for(const v of [f.fadeIn??0,f.fadeOut??0])check(Number.isInteger(v)&&v>=0&&v<total,'Fade duration')
 return f
}
module.exports=plan
