import fs from 'node:fs'
import {forms} from './sequence.mjs'
const csv=['form,style,section,phrase,step,source,action,start_s,peak_s,end_s,footwork']
for(const form of forms){
 console.log(form.name,form.duration.toFixed(2),form.actions.length)
 for(const a of form.actions){
  const path=form.travel?.[a.section-1],step=a.stepPath
  const foot=step?.side<0?'a':'b'
  const arc=step?.side?[foot==='a'?'L':'R',...step.to[foot].slice(0,3),'arc',...step.arc].join(' '):''
  csv.push([form.id,form.group,a.section,a.phrase,a.n,a.code,a.name,...[a.start,a.peak,a.end].map(t=>t.toFixed(3)),step?arc:path&&a.step?'('+path.dx+' / '+path.dz+')':''].map(v=>JSON.stringify(v)).join(','))
 }
}
fs.writeFileSync('actions.csv','\ufeff'+csv.join('\n'))
