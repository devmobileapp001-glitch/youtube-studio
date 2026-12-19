import * as T from 'three'
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js'
import {OrbitControls} from './vendor/controls/OrbitControls.js'
// Composite the animated silhouette once, so overlapping meshes share an edge.
function inkPass(r){
 const buffer=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1)})
 const uniforms={
  colorMap:{value:buffer.texture},depthMap:{value:buffer.depthTexture},
  stepUV:{value:new T.Vector2()},planes:{value:new T.Vector2()},height:{value:1}
 }
 const mat=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,blending:T.NoBlending,
  vertexShader:`varying vec2 vUv;
   void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 vUv;
   uniform sampler2D colorMap,depthMap;
   uniform vec2 stepUV,planes;
   uniform float height;
   float zAt(vec2 p){
    float d=texture2D(depthMap,p).r;
    return planes.x*planes.y/(planes.y-d*(planes.y-planes.x));
   }
   void main(){
    vec4 c=texture2D(colorMap,vUv);
    float coverage=c.a, seam=0.;
    float z=zAt(vUv);
    for(int i=0;i<12;i++){
     float a=float(i)*0.523598776;
     vec2 offset=stepUV*vec2(cos(a),sin(a));
     coverage=max(coverage,texture2D(colorMap,vUv+offset).a);
     // Only mark the farther surface at a depth discontinuity.
     if(c.a>0.99 && z<planes.y*.99){
      float gap=(z-zAt(vUv+offset*(.62/1.2)))/height;
      seam=max(seam,smoothstep(.045,.085,gap));
     }
    }
    vec3 ink=vec3(.0024,.0018,.0048);
    vec3 rgb=mix(c.rgb,ink*c.a,seam*.86)+ink*(coverage-c.a);
    gl_FragColor=vec4(rgb/max(.0001,coverage),coverage);
    #include <colorspace_fragment>
    gl_FragColor.rgb*=coverage;
   }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat)
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const size=new T.Vector2()
 return {
  draw(scene,cam,height,distance){
   r.getDrawingBufferSize(size)
   buffer.setSize(size.x,size.y)
   const px=r.getPixelRatio()
   const projected=height*size.y*cam.projectionMatrix.elements[5]/(2*distance)
   const width=1.2*T.MathUtils.clamp(projected*.0054,1.35*px,4.4*px)
   uniforms.stepUV.value.set(width/size.x,width/size.y)
   uniforms.planes.value.set(cam.near,cam.far)
   uniforms.height.value=height
   r.setRenderTarget(buffer)
   r.render(scene,cam)
   r.setRenderTarget(null)
   r.render(quad,camera)
  },
  dispose(){buffer.dispose();quad.geometry.dispose();mat.dispose()}
 }
}
export function viewer(canvas){
 let ink,actorHeight=0,wireframe=false
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.01,1000)
 const controls=new OrbitControls(cam,canvas)
 const hemi=new T.HemisphereLight(0xfffaff,0xe1deeb,1.75)
 const light=new T.DirectionalLight(0xfff2e5,2.1),rim=new T.DirectionalLight(0xfff8e1,1.1)
 light.position.set(4,6,5);rim.position.set(-3,4,-3);scene.add(hemi,light,rim)
 let chain,step,elapsed=0
 let motion,extra=[],custom,closeUp=false
 let animations=[],model,dist,center,disposed=false,mixer,helper,action,frame,last,duration=0,root,origin
 const follow=new T.Vector3()
 const clock={speed:1,playing:false,progress:()=>{}}
 function position(){
  if(root&&origin){
   model.position.x=origin.x-root.position.x
   model.position.y=origin.y-root.position.y
   model.position.z=origin.z-root.position.z
  }
  if(motion)motion.frame(custom||action.getClip(),action.time,step)
  model.updateMatrixWorld(true)
  if(!closeUp&&motion){
   const next=custom?motion.travel().clone():new T.Vector3()
   next.y=0
   next.multiplyScalar(Math.max(0,1-actorHeight*.2/Math.max(.001,next.length())))
   cam.position.sub(follow).add(next);controls.target.sub(follow).add(next)
   follow.copy(next)
  }
  if(closeUp){
   const target=motion.head().getWorldPosition(new T.Vector3())
   cam.position.add(target.clone().sub(controls.target));controls.target.copy(target);controls.update()
  }
 }
 function stop(){clock.playing=false;cancelAnimationFrame(frame)}
 function play(on=true){
  stop()
  if(!on||!action||disposed)return
  clock.playing=true
  last=performance.now()
  function tick(now){
   if(!clock.playing||disposed)return
   const dt=Math.min(.1,(now-last)/1000)*clock.speed;last=now
   if(chain){
    const next=elapsed+dt
    seek(chain.repeat?next%duration:next)
    if(!chain.repeat&&next>=duration){stop();clock.ended?.();return}
    frame=requestAnimationFrame(tick)
    return
   }
   if(custom)action.time=(action.time+dt)%duration
   else mixer.update(dt)
   position();draw();clock.progress(action.time,duration)
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 function activate(i){
  mixer.stopAllAction()
  const next=extra[i-animations.length]
  if(!next||!custom)motion?.reset()
  custom=next
  action=custom?{time:0}:mixer.clipAction(animations[i]).reset().play()
 }
 function seek(t){
  if(!action)return
  t=Math.max(0,Math.min(t,duration-.0001))
  if(chain){
   elapsed=t
   const part=chain.steps.find(s=>t<s.end)||chain.steps.at(-1)
   if(step!==part){step=part;activate(part.index);clock.step?.(part.number)}
   t-=part.start
  }
  if(custom)action.time=t
  else mixer.setTime(t)
  position();draw();clock.progress(chain?elapsed:action.time,duration)
 }
 function draw(){
  if(disposed||!model)return
  if(ink&&!wireframe&&!helper?.visible&&actorHeight)ink.draw(scene,cam,actorHeight,controls.getDistance()||1)
  else r.render(scene,cam)
 }
 function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  cam.aspect=w/h;cam.updateProjectionMatrix()
  r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(w,h,false)
  draw()
 }
 const observer=new ResizeObserver(size);observer.observe(canvas)
 controls.addEventListener('change',draw)
 function reset(angle=.17){
  if(!model)return
  closeUp=false;follow.set(0,0,0)
  controls.target.copy(center)
  cam.position.copy(center).add(new T.Vector3(Math.sin(angle)*dist,.03*dist,Math.cos(angle)*dist))
  controls.minDistance=dist*.08;controls.maxDistance=dist*4
  cam.near=dist*.001;cam.far=dist*10
  controls.update();size()
 }
 function clear(m){
  if(!m)return
  stop();mixer?.stopAllAction();mixer?.uncacheRoot(m);action=null
  if(helper){scene.remove(helper);helper.geometry.dispose();helper.material.dispose();helper=null}
  scene.remove(m);m.traverse(o=>{o.geometry?.dispose();o.skeleton?.dispose();if(o.material)for(const a of [o.material].flat()){a.map?.dispose();a.dispose()}})
 }
 return {
  async load(src,angle,outlined=false,toonKey){
   motion=custom=null;extra=[];closeUp=false
   if(outlined)ink??=inkPass(r)
   else if(ink){ink.dispose();ink=null}
   actorHeight=0;wireframe=false
   clear(model);model=null
   const gltf=await new GLTFLoader().loadAsync(src)
   if(disposed)return clear(gltf.scene)
   model=gltf.scene;scene.add(model)
   model.updateMatrixWorld(true)
   model.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false})
   animations=gltf.animations;const clip=animations[0]
   if(clip){
    duration=clip.duration;mixer=new T.AnimationMixer(model)
    action=mixer.clipAction(clip);action.play();mixer.update(0)
    root=model.children.find(o=>o.isBone)
    origin=root?.position.clone()
    helper=new T.SkeletonHelper(model);helper.visible=false
    helper.material.depthTest=false;helper.material.depthWrite=false;helper.renderOrder=999
    scene.add(helper);position()
   }
   if(toonKey){
    const {bindMotion,library}=await import('./kungfu.js')
    if(disposed)return
    motion=bindMotion(T,model,toonKey);extra=library;position()
   }
   const box=new T.Box3().setFromObject(model,true),bounds=box.getSize(new T.Vector3())
   actorHeight=bounds.y
   center=box.getCenter(new T.Vector3())
   size()
   dist=Math.max(bounds.y,bounds.x/cam.aspect,bounds.z)*2.08
   dist*=1.12
   reset(angle)
   return duration
  },
  clips:()=>[...animations,...extra],
  expressions:()=>motion?.expressions,
  setExpression(id){motion?.setExpression(id);position();draw()},
  training:()=>motion?.training?on=>{motion.training(on);position();draw()}:null,
  focus(angle){
   if(!closeUp&&motion){
   const next=custom?motion.travel().clone():new T.Vector3()
   next.y=0
   next.multiplyScalar(Math.max(0,1-actorHeight*.2/Math.max(.001,next.length())))
   cam.position.sub(follow).add(next);controls.target.sub(follow).add(next)
   follow.copy(next)
  }
  if(closeUp){reset(angle);position();draw();return false}
   closeUp=true
   const target=motion.head().getWorldPosition(new T.Vector3())
   controls.target.copy(target)
   cam.position.set(Math.sin(angle),0,Math.cos(angle)).multiplyScalar(dist*.32).add(target)
   controls.update();draw();return true
  },
  choose(i){
   const clip=animations[i]||extra[i-animations.length];if(!clip)return duration
   stop();chain=step=null;activate(i)
   duration=clip.duration
   seek(0);return duration
  },
  sequence(indices,repeat=false){
   const all=[...animations,...extra]
   if(!indices.length||indices.some(i=>!all[i]))throw Error('Chuỗi động tác không hợp lệ')
   stop();step=null
   const steps=[]
   duration=0
   for(const index of indices){
    const clip=all[index],last=steps.at(-1),previous=all[last?.index]
    const overlap=previous?.id?.startsWith('DP')&&clip.id?.startsWith('DP')
     ? Math.min(.18,previous.duration*.2,clip.duration*.2):0
    const start=duration-overlap
    if(last)last.end=start
    duration=start+clip.duration
    steps.push({index,start,end:duration,number:steps.length,previous,overlap})
   }
   chain={steps,repeat}
   seek(0)
   return {duration,starts:steps.map(s=>s.start)}
  },
  repeat(on){if(chain)chain.repeat=on},
  play,seek,clock,bones(on){if(helper)helper.visible=on;draw()},
  reset,wire(on){wireframe=on;model?.traverse(o=>{if(o.material)for(let m of [o.material].flat())m.wireframe=on});draw()},
  dispose(){disposed=true;observer.disconnect();controls.dispose();clear(model);ink?.dispose();r.dispose();r.forceContextLoss()}
 }
}
