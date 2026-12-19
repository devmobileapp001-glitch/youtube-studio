const {chromium}=require('../../.toon-tools/node_modules/playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1200,height:860}})
 p.on('pageerror',e=>console.error(e))
 await p.goto(pathToFileURL(resolve('Studio.html')).href+'?qa#DP001-face')
 await p.waitForFunction(()=>window.shot)
 const faces=await p.evaluate(()=>{
  const pick=document.querySelector('#facePreset')
  const list=[]
  for(const o of [...pick.options].slice(1)){
   pick.value=o.value;pick.dispatchEvent(new Event('change'))
   list.push([o.text,shot(1,-.76,.09,400,400)])
  }
  return list
 })
 const sheet=await browser.newPage({viewport:{width:1200,height:1000},deviceScaleFactor:1.5})
 await sheet.setContent(`<meta charset="utf-8"><style>
 *{box-sizing:border-box}body{margin:0;background:#f6f1e8;font:500 15px -apple-system,Arial;color:#2b2034;padding:28px 36px}
 header{display:flex;align-items:center;justify-content:space-between;padding-bottom:21px;border-bottom:2px solid #30213b;margin-bottom:17px}
 h1{margin:0;font-size:31px;letter-spacing:-1px}b{color:#a44530;font-size:13px;letter-spacing:2px}
 main{display:grid;grid-template-columns:repeat(6,1fr);gap:22px 14px}img{display:block;width:100%;border-radius:16px;background:#e6ded4}
 div{font-size:14px;font-weight:600;margin-top:9px;white-space:nowrap}span{color:#a44530;font:600 12px monospace;margin-right:8px}
 </style><header><h1>Gió Bụi <span>V6</span> · Biểu cảm khuôn mặt</h1><b>IF KUNGFU　/　DRIFTPLUS</b></header><main>${faces.map(([name,url],i)=>`<section><img src="${url}"><div><span>${String(i+1).padStart(2,'0')}</span>${name}</div></section>`).join('')}</main>`)
 if(process.argv.includes('--eyes')){
  await sheet.addStyleTag({content:"img{clip-path:inset(32% 0 40%);margin:-49px 0 -65px}main{gap:12px}"})
  await sheet.screenshot({path:'/tmp/ifk-eyes-only.jpg',scale:'css',clip:{x:0,y:0,width:1200,height:620}})
  return
 }
 await sheet.locator('body').screenshot({path:'expressions.jpg',quality:95})
 await sheet.locator('body').screenshot({path:'/tmp/ifkfaces.jpg',scale:'css',quality:85})
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
