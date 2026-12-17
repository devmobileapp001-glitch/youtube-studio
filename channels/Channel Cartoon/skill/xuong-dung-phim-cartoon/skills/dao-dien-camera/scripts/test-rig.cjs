// Run from the skill tree. Exercises a fresh project without opening Chrome.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../../..'),old=process.cwd()
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'camera-test-'))
const out=path.join(temp,'film')
async function test(){
 const deps=require(path.join(root,'skills/dung-boi-canh-3d/assets/scene/deps.cjs'))
 process.env.SCENE_DEPS=path.dirname(path.dirname(deps.three))
 delete process.env.SHOT_SECONDS
 require('node:child_process').execFileSync(process.execPath,[path.join(root,'scripts/new.cjs'),out,'court'])
 process.chdir(out)
 const load=p=>require(path.join(out,p)),T=await deps.load('build/three.module.js')
 const tour=load('tour-plan.cjs'),plan=load('camera.cjs'),rig=load('camera-rig.cjs')
 const end=shots=>shots.at(-1).start+shots.at(-1).frames
 assert.equal(end(tour(load('shots.json'))),504)
 assert.equal(end(tour(load('camera-moves.json'))),684)
 const f=plan(load('film.json'))
 assert.equal(f.total,252)
 const s={...f.shots[0],path:[[-2,1,4],[0,1,4]],aimPath:[[-2,1,-3],[0,3,-6]],ease:'smooth',startAim:.25,endAim:.75,holdIn:6,holdOut:9,endRoll:5}
 delete s.target
 const sample=rig(T,s)
 assert.deepEqual(sample(0).eye,sample(6).eye)
 assert.deepEqual(sample(71).eye,sample(62).eye)
 assert.equal(sample(20).target.y,1)
 assert.equal(sample(34).target.y,2)
 assert.equal(sample(48).target.y,3)
 assert.equal(sample(71).roll,5*Math.PI/180)
 assert.throws(()=>rig(T,{...s,holdOut:65}),/holdIn/)
 assert.throws(()=>rig(T,{...s,target:[0,0,0]}),/choose/)
 const actor=new T.Vector3(1,0,0),points=new Map([['Yuna',actor]])
 const follow=rig(T,{...f.shots[1],track:'Yuna',path:[[0,1,4]]})
 assert.equal(follow(72,points).eye.x,1)
 actor.x=2
 assert.equal(follow(75,points).eye.x,2)
 assert.equal(follow(75,points).target.x,2.32)
 fs.writeFileSync('camera-space.json',JSON.stringify({boxes:[{id:'pillar',min:[-.1,0,3.9],max:[.1,2,4.1]}]}))
 const report=await load('camera-audit.cjs')('camera-moves.json')
 assert(report.shots[1].issues['clearance · pillar'].first>report.shots[1].from)
 assert(report.shots[1].issues['sightline · pillar'].count>0)
 console.log('PASS camera motion, timings, actor tracking, geometry and legacy tour')
}
test().finally(()=>{process.chdir(old);fs.rmSync(temp,{recursive:true,force:true})})
