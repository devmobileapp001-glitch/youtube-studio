import {createStudio} from 'engine/studio.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
export const places={
 'lop-hoc':['Lớp học Westbrook','lopHoc',[3.8,2.4,4],[0,1,-1.6]],
 'phong-ngu':['Phòng ngủ','phongNgu',[2.2,1.8,2.2],[0,1,-1]],
 'bep-nha':['Bếp nhà Kai','bepNha',[-3.1,2.2,3.5],[0,.95,-.65]],
 'nha-an':['Nhà ăn trường học','nhaAn',[-1,2.2,6],[0,1,-1]],
 'sieu-thi':['Siêu thị','sieuThi',[1,2,6],[0,1,-2]],
 'pho-nha':['Khu phố nhà Kai','phoNha',[6,3,12],[0,1.6,0]],
 'bai-phe-lieu':['Bãi phế liệu','baiPheLieu',[-5,4,10],[2,1,-2]],
 'san-van-dong':['Sân vận động','sanVanDong',[15,7,20],[0,3,-7]],
 'thien-van':['Đài thiên văn','thienVan',[9,6,17],[0,3,0]],
 'thap-truyen-hinh':['Tháp truyền hình','thapTruyenHinh',[10,6,16],[0,4,0]],
 'ham-ga':['Ga tàu điện ngầm','hamGa',[-2.2,1.9,5],[0,1.4,-4]],
 'cung-dien-boss':['Cung điện Vexar','buildBossPalace',[1,3.3,11],[0,3,-7],0x25153c],
 'thanh-pho-dem':['Thành phố về đêm','buildNightBlackoutCity',[6,10,19],[0,6,-7],0x14182e],
 'chien-truong-v6':['Quảng trường đổ nát','buildCollapsibleRuins',[15,9,26],[0,5,-12]],
 'thien-nhien':['Hẻm núi sa mạc','buildDesertMountainRange',[5,10,18],[0,7,-4]],
 'dai-duong':['Đại dương','buildDynamicOcean',[4,4,9],[0,0,-10],0x90c6ea,'thien-nhien']
}
export async function build(key){
 const [name,fn,eye,center,color,module]=places[key]
 const S=createStudio({W:640,H:360,ss:1,fov:55,fog:null})
 const {scene,renderer,camera,THREE}=S
 renderer.setPixelRatio(1);renderer.setSize(960,540);renderer.shadowMap.enabled=false
 scene.background=new THREE.Color(color??0xb4daf4)
 const mod=await import('engine/sets/'+(module||key)+'.js')
 const a=await mod[fn](S)
 if(['chien-truong-v6','thien-nhien','thap-truyen-hinh'].includes(key)){
  const desert=key==='thien-nhien'
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(460,460),new THREE.MeshBasicMaterial({color:desert?0xe2a663:0x424960}))
  floor.rotation.x=-Math.PI/2;floor.position.y=desert?-1:-.3;scene.add(floor)
 }
 if(key==='ham-ga'||key==='cung-dien-boss')scene.add(new THREE.AmbientLight(0xffedff,.58))
 camera.far=360;camera.position.set(...eye);camera.lookAt(...center);camera.updateProjectionMatrix()
 const draw=()=>renderer.render(scene,camera)
 const clean=()=>{scene.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of [o.material].flat()){m.map?.dispose();m.dispose()}});renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}
 return {S,draw,clean,center,eye}
}
export async function snapshot(key){
 const {S,draw,clean}=await build(key)
 draw()
 const pic=S.renderer.domElement.toDataURL('image/jpeg',.92)
 clean();return pic
}
if(document.getElementById('reset')){
 const {S,draw,clean,center,eye}=await build(location.hash.slice(1))
 const controls=new OrbitControls(S.camera,S.renderer.domElement)
 controls.enableDamping=false;controls.target.set(...center);controls.update();controls.saveState()
 controls.addEventListener('change',draw);draw()
 document.getElementById('reset').onclick=()=>{controls.reset();draw()}
 window.addEventListener('pagehide',()=>{controls.dispose();clean()},{once:true})
}
