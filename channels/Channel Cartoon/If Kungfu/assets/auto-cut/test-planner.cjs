const assert=require('node:assert/strict')
const engine=new WebAssembly.Instance(new WebAssembly.Module(require('fs').readFileSync(__dirname+'/core.wasm'))).exports
function plan(script){
 const data=Buffer.from(script+'\0'),p=engine.reserve(data.length)
 new Uint8Array(engine.memory.buffer,p,data.length).set(data)
 const offset=engine.plan(0,0)
 return Buffer.from(engine.memory.buffer,offset,engine.size()).toString().trim().split('\n').slice(1).map(x=>x.split('\t').slice(5,10))
}
assert.deepEqual(plan('Nari siết nắm đấm ở Hải Vân. Chạy. Orin tung cú đấm ở sân võ. Amara walks. Kian vẽ tranh.'),[
 ['1','1','4','4','true'],['1','1','17','16','true'],['3','0','12','12','true'],['2','0','16','16','true'],['0','0','0','0','false']])
console.log('OK')
function cast(script){
 const data=Buffer.from(script+'\0'),p=engine.reserve(data.length)
 new Uint8Array(engine.memory.buffer,p,data.length).set(data)
 const offset=engine.plan(0,0)
 return Buffer.from(engine.memory.buffer,offset,engine.size()).toString().trim().split('\n').slice(1).map(x=>x.split('\t').map(Number))
}
const rows=cast('Nari đối mặt Kian. Kian đấm thẳng, Nari né. Nari phản đòn, Kian đỡ. Nari một mình. Amara chạy ở Hải Vân.')
assert.deepEqual(rows.map(r=>[r[5],r[10],r[11],r[12]]),[[1,1,1,0],[0,2,2,1],[1,1,3,0],[1,0,1,0],[2,0,1,0]])
for(const aspect of [16/9,1,9/16])for(let angle=17;angle<=21;angle++)for(let side=0;side<=1;side++){
 for(let i=0;i<=96;i++){
  const u=i/96,ptr=engine.block_frame(12,2,angle,side,u,2,aspect)
  const v=new Float32Array(engine.memory.buffer,ptr,20)
  assert(v.every(Number.isFinite)&&v[11]>0&&v[15]>0&&v[15]<100)
  assert((side?v[0]>v[1]:v[1]>v[0]))
  if(i===48)assert(v[3]===1&&v[4]===1)
  if(i===96)assert(v[3]===0&&v[4]===0)
 }
}
console.log('Duo OK')
