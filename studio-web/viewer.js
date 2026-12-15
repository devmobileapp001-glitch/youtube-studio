import * as T from 'three'
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js'
import {OrbitControls} from './vendor/controls/OrbitControls.js'
export function viewer(canvas){
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.01,1000)
 const controls=new OrbitControls(cam,canvas)
 const hemi=new T.HemisphereLight(0xfffaff,0xe1deeb,1.75)
 const light=new T.DirectionalLight(0xfff2e5,2.1),rim=new T.DirectionalLight(0xfff8e1,1.1)
 light.position.set(4,6,5);rim.position.set(-3,4,-3);scene.add(hemi,light,rim)
 let model,dist,center,disposed=false,mixer,helper,action,frame,last,duration=0,root,origin
 const clock={speed:1,playing:false,progress:()=>{}}
 function position(){
  if(root&&origin){
   model.position.x=origin.x-root.position.x
   model.position.y=origin.y-root.position.y
   model.position.z=origin.z-root.position.z
  }
  model.updateMatrixWorld(true)
 }
 function stop(){clock.playing=false;cancelAnimationFrame(frame)}
 function play(on=true){
  stop()
  if(!on||!action||disposed)return
  clock.playing=true
  last=performance.now()
  function tick(now){
   if(!clock.playing||disposed)return
   mixer.update(Math.min(.1,(now-last)/1000)*clock.speed);last=now
   position();draw();clock.progress(action.time,duration)
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 function seek(t){
  if(!action)return
  mixer.setTime(Math.max(0,Math.min(t,duration-.0001)))
  position();draw();clock.progress(action.time,duration)
 }
 function draw(){
  if(disposed||!model)return
  r.render(scene,cam)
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
  async load(src,angle){
   clear(model);model=null
   const gltf=await new GLTFLoader().loadAsync(src)
   if(disposed)return clear(gltf.scene)
   model=gltf.scene;scene.add(model)
   model.updateMatrixWorld(true)
   model.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false})
   const clip=gltf.animations[0]
   if(clip){
    duration=clip.duration;mixer=new T.AnimationMixer(model)
    action=mixer.clipAction(clip);action.play();mixer.update(0)
    root=model.children.find(o=>o.isBone)
    origin=root?.position.clone()
    helper=new T.SkeletonHelper(model);helper.visible=false
    helper.material.depthTest=false;helper.material.depthWrite=false;helper.renderOrder=999
    scene.add(helper);position()
   }
   const box=new T.Box3().setFromObject(model,true),bounds=box.getSize(new T.Vector3())
   center=box.getCenter(new T.Vector3())
   size()
   dist=Math.max(bounds.y,bounds.x/cam.aspect,bounds.z)*2.08
   dist*=1.12
   reset(angle)
   return duration
  },
  play,seek,clock,bones(on){if(helper)helper.visible=on;draw()},
  reset,wire(on){model?.traverse(o=>{if(o.material)for(let m of [o.material].flat())m.wireframe=on});draw()},
  dispose(){disposed=true;observer.disconnect();controls.dispose();clear(model);r.dispose();r.forceContextLoss()}
 }
}
