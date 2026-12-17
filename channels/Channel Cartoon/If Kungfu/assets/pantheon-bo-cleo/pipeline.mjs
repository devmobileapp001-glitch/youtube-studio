import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const dir=path.dirname(fileURLToPath(import.meta.url))
const env={...process.env,THREE_DIR:process.env.THREE_DIR||'/Users/user/youtube-studio/ThreeJS/node_modules/three'}
const run=(script,args=[])=>execFileSync(process.execPath,[path.join(dir,script),...args],{env,encoding:'utf8'})

for(const who of ['Bo','Cleo']){
 const out=run('skill/scripts/check.mjs',[path.join(dir,who)])
 fs.writeFileSync(path.join(dir,who,'check.jsonl'),out)
 process.stdout.write(who+' check:\n'+out)
}
process.stdout.write(run('build-viewers.mjs'))
for(const who of ['Bo','Cleo']){
 process.stdout.write(run('skill/scripts/export.mjs',[path.join(dir,who)]))
}
