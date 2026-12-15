import fs from 'node:fs'
import {cast,render,actions} from './rig.mjs'
const read=p=>fs.readFileSync(p,'utf8'),write=fs.writeFileSync
cast.splice(0,cast.length,...JSON.parse(read('cast.json')))
if(cast.length<14||new Set(cast.map(v=>v[0].toLowerCase())).size!==cast.length||cast.some(v=>!/^[A-Za-z][A-Za-z0-9_-]*$/.test(v[0])))throw Error('Check cast.json identifiers')
for(let [index,row] of cast.entries()){
 const dir=row[0],file=dir+'/design.json'
 fs.mkdirSync(dir,{recursive:true})
 write(file,JSON.stringify(row,null,2))
}
const template=read('viewer.template.html').replace('/*SOURCE*/',()=>read('rig.mjs').replace("import {extra,tones} from './ensemble.mjs'",()=>read('ensemble.mjs')).replaceAll('export ','')+'\ncast.splice(0,cast.length,...'+JSON.stringify(cast)+');')
for(let [index,[name]] of cast.entries()){
 const html=template.replace('CAST_COUNT',cast.length).replace('INITIAL',index).replace('Studio V16',name+' V16')
 new Function(html.split('<script>')[1].split('</script>')[0])
 write(name+'/rig.html',html)
 if(index===13)write('Studio.html',html)
 for(let [j,label] of 'front front-right right back-right back back-left left front-left'.split(' ').entries())write(name+'/'+label+'.svg',render({index,angle:j*45,mode:0}))
}
for(let [index,[name]] of cast.entries()){
 for(let [mode,pose] of ['idle','hip','walk','guard','flex','knee','grip'].entries()){
  let settings={index,mode,phase:[.05,.1,.15,.37,.18,.5,.25][mode],angle:mode===5?-38:-14}
  write(name+'/'+pose+'.svg',render(settings))
  if(mode===3)write(name+'/skeleton.svg',render({...settings,bones:true}))
 }
}

for(const [index,[name]] of cast.entries()){
 if(index<13)continue
 fs.mkdirSync(name+'/actions',{recursive:true})
 for(const [j,[slug,,angle,phase]] of actions.entries()){
  write(name+'/actions/'+slug+'.svg',render({index,angle,phase,mode:j+7}))
 }
}
