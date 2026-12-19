// Frame Studio • offline 3D stage
const stage3D=(()=>{
__ENGINE__
const cast=['Kian','Nari','Amara','Orin'],sets=['Vân Đài','Đình Hải Vân']
const actions=['Đứng chờ','Quan sát','Ngạc nhiên','Tập trung','Siết tay','Bước tới','Lùi chân','Lên thế thủ','Đứng tấn','Ngắm mục tiêu','Lấy hơi','Giữ thế','Xuất quyền','Thu tay','Thả lỏng','Hạ tay','Đi bộ','Chạy']
const shots=__SHOTS__.map(s=>({...s,start:0,frames:Math.round(24*s.seconds)}))
shots.push({id:'follow',move:'Bám ngang',path:[[1.65,1.25,4],[.9,1.4,3.8]],target:[.24,1.18,0],fov:40,start:0,frames:60})
const cameras=shots.map((s,i)=>i===9?'Tay lên mắt':s.move)
const soloBeats=[[0,2.5],[2.5,4.5],[4.5,6.5],[6.5,8.5],[8.5,11],[11,13],[13,15],[15,17.5],[17.5,20],[20,22],[22,24],[24.5,26],[26,28.5],[28.5,30.5],[30.5,33],[33.5,35.92]]
const duoCameras=['Vòng cung đôi','Qua vai đối thủ','Bám đòn','Cao nhìn xuống','Cận người chính']
const reactions=['','Giữ thế','Cúi né','Đỡ đòn','Trúng đòn']
const configs=__CONFIGS__
function field(label,key,choices,r){
 return '<label>'+label+'<select data-field="'+key+'">'+autoOptions(choices.map((x,i)=>[i,x]),r[key])+'</select></label>'
}
function row(r,i){
 const options=[['0','Một người'],...cast.map((x,i)=>[i+1,x]).filter(([v])=>v!==r.actor+1)]
 const duo='<div class="fields directorFields"><label>Bạn diễn<select data-field="other">'+autoOptions(options,r.other)+'</select></label>'+(r.other?'<label>Phản ứng<select data-field="reaction">'+autoOptions(reactions.map((x,i)=>[i,x]).slice(1),r.reaction)+'</select></label>'+field('Vai chính ở','right',['Trái','Phải'],r):'')+'</div>'
 return '<div class="fields directorFields">'+field('Nhân vật','actor',cast,r)+field('Bối cảnh','place',sets,r)+field('Diễn xuất','motion',actions,r)+'</div>'+duo+'<div class="fields">'+field('Máy quay','angle',r.other?[...cameras,...duoCameras]:cameras,r)
}
function create(T,width,height){
 const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 R.setSize(width,height,false)
 const cam=new T.PerspectiveCamera(45,width/height,.018,205)
 const curves=shots.map(s=>cameraRig(T,s)),stages=new Map(),actors=new Map()
 function location(config){
  const scene=new T.Scene(),world=build(T,config)
  __LIGHT__
  return scene
 }
 function performer(id,motion){
  const actor=createActor(T,{id,name:cast[id]}),fg=new T.Group()
  fg.add(actor.root)
  __SHADOW__
  __ACT__
  return {fg,act,actor}
 }
 function draw(r,u){
  if(!stages.has(r.place))stages.set(r.place,location(configs[r.place]))
  const scene=stages.get(r.place),visible=[]
  const walking=r.motion>=16
  function add(id,x,dir,walk=false){
   const key=id+(walk?4:0)
   if(!actors.has(key))actors.set(key,performer(id))
   const a=actors.get(key)
   a.fg.position.x=x;a.fg.rotation.y=dir===1?0:Math.PI
   scene.add(a.fg);visible.push(a)
   return a
  }
  let x=0,sign=1
  if(r.other){
   const ptr=engine.block_frame(r.motion,r.reaction,r.angle,r.right,u,r.d,cam.aspect)
   const [lead,other,dir,hit,duck,block,recoil,guard,step,ex,ey,ez,tx,ty,tz,fov,clock,ease,grip,wind]=new Float32Array(engine.memory.buffer,ptr,20)
   x=lead;sign=dir
   const a=add(r.actor,x,dir,walking),b=add(r.other-1,other,-dir)
   const t=u*r.d,m=r.motion
   function pose(p,g,params){
    p.actor.pose(t,'idle',{travel:false,grip:g,act:{
     step:1,back:1,guard:1,strike:0,blink:0,turn:0,nod:0,tension:.7,gaze:0,surprise:0,...params
    }})
   }
   if(walking)a.actor.pose(clock,m===16?'walk':'run',{travel:false})
   else pose(a,.1+.86*grip,{step,back:step,guard,strike:hit,wind,
    turn:m===1?-.5*(1-ease):-.065*hit,nod:m===2?.18-.26*ease:m===10?.16*Math.sin(Math.PI*u):.03,
    tension:m===3?ease:guard,surprise:m===2?ease:0,blink:m===10?Math.sin(Math.PI*u)**2:0})
   pose(b,.95,{duck,block,recoil,nod:.18*duck-.21*recoil,turn:-.24*recoil,blink:recoil,surprise:recoil})
   if(r.angle>=17){
    cam.position.set(ex,ey,ez);cam.lookAt(tx,ty,tz);cam.fov=fov
   }
  }else{
   const {fg,act,actor}=add(r.actor,0,1,walking)
   if(walking){
    const gait=r.motion===16?'walk':'run',speed=cycles[gait].stride*cycles[gait].hz
    const duration=Math.min(r.d,8/speed)
    actor.pose(u*duration,gait,{travel:false})
    fg.position.x=x=(u-.5)*duration*speed
   }else{
    const [a,b]=soloBeats[r.motion]
    act(a+u*(b-a))
   }
  }
  for(const p of visible)shadowFeet(p.actor,p.fg)
  if(!r.other||r.angle<17){
   const s=shots[r.angle]||shots[0],curve=curves[r.angle]||curves[0]
   const {eye,target,fov,roll}=curve(s.start+u*(s.frames-1))
   for(const v of [eye,target]){v.x=x+sign*v.x;if(r.angle===4||r.angle===5||r.angle===6)v.z*=sign}
   cam.position.copy(eye);cam.lookAt(target);cam.rotateZ(roll)
   cam.fov=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,1.14/cam.aspect))*180/Math.PI
  }
  cam.updateProjectionMatrix()
  if(!Number.isFinite(cam.fov+cam.position.x)||R.getContext().isContextLost())throw Error('Không thể quay khung hình 3D.')
  R.render(scene,cam)
  for(const p of visible)scene.remove(p.fg)
  return R.domElement
 }
 function close(){
  for(const root of [...stages.values(),...[...actors.values()].map(a=>a.fg)])root.traverse(o=>{
   o.geometry?.dispose();o.shadow?.dispose()
   for(const m of [o.material].flat())if(m){m.map?.dispose();m.dispose()}
  })
  R.dispose();R.forceContextLoss()
 }
 return {draw,close}
}
function shadowFeet(actor,fg){
 const shadows=fg.children.slice(1)
 __FEET__
}
let stopped=false
async function render(rows,ratio){
 stopped=false
 if(!window.VideoEncoder)throw Error('Cần Chrome có WebCodecs để quay 3D.')
 const [width,height]=ratio==='9:16'?[720,1280]:ratio==='1:1'?[960,960]:[1280,720]
 const fps=24,config={codec:'avc1.42001f',width,height,bitrate:5500000,framerate:fps,avc:{format:'avc'}}
 if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('Trình duyệt chưa hỗ trợ mã hóa H.264.')
 const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width,height},fastStart:'in-memory'})
 let failure,n=0
 const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>failure=e})
 const stage=create(await import('three'),width,height)
 const list=[]
 try{
  enc.configure(config)
  for(const [i,r] of rows.entries()){
   const frames=Math.round(r.d*fps),a=n/fps
   for(let j=0;j<frames;j++,n++){
    if(stopped)throw Error('Đã dừng quay. Bản dựng cũ vẫn được giữ.')
    if(failure)throw failure
    const canvas=stage.draw(r,j/(frames-1))
    const frame=new VideoFrame(canvas,{timestamp:Math.round(n*1e6/fps),duration:Math.round((n+1)*1e6/fps)-Math.round(n*1e6/fps)})
    try{enc.encode(frame,{keyFrame:j%48===0})}finally{frame.close()}
    if(j%4===0||enc.encodeQueueSize>6){
     noteAuto('Đang quay '+(i+1)+' / '+rows.length+' · '+cast[r.actor]+' · '+Math.round(100*(j+1)/frames)+'%')
     const preview=$('live3D')
     preview.width=320;preview.height=320*height/width;preview.getContext('2d').drawImage(canvas,0,0,preview.width,preview.height)
     do{await new Promise(resolve=>setTimeout(resolve,5))}while(enc.encodeQueueSize>6&&!failure&&!stopped)
    }
   }
   r.d=frames/fps
   list.push({a,b:n/fps,title:cast[r.actor]+(r.other?' × '+cast[r.other-1]+' ('+reactions[r.reaction]+')':'')+' · '+sets[r.place]+' · '+actions[r.motion]+' · '+([...cameras,...duoCameras][r.angle])})
  }
  await enc.flush();if(failure)throw failure
  if(stopped)throw Error('Đã dừng quay.')
  mux.finalize()
  $('stop3D').disabled=true;noteAuto('Đang lưu phim vào thư viện…')
  const file=new File([mux.target.buffer],'Take-'+uid()+'.mp4',{type:'video/mp4'})
  const media=await api('upload?name='+encodeURIComponent(file.name),file)
  lib.items.unshift(media)
  return list.map(m=>({...m,src:media.src}))
 }finally{if(enc.state!=='closed')enc.close();stage.close()}
}
return {render,row,stop:()=>stopped=true}
})()
