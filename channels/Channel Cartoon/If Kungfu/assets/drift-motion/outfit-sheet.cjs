const {chromium}=require('../../.toon-tools/node_modules/playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
;(async()=>{
 const browser=await chromium.launch({
  executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',
  args:['--enable-unsafe-swiftshader']
 })
 try{
  const p=await browser.newPage({viewport:{width:1200,height:860}})
  const errors=[]
  p.on('pageerror',e=>{console.error('PAGEERROR:',e.message);errors.push(e.message)})
  await p.goto(pathToFileURL(resolve('Studio.html')).href+'?qa#DP001')
  await p.waitForFunction(()=>window.shot&&window.setOutfit)

  const shots=await p.evaluate(()=>{
   const out=[]
   const rows=[
    ['tanktop','Áo Tanktop · Thể thao'],
    ['student','Áo Học sinh · Sơ mi & Cà vạt'],
    ['athletic','Cởi trần · Tập luyện'],
    ['original','Áo Gió Bụi · Nguyên bản']
   ]
   const views=[
    ['Chính diện',1,0,0],
    ['Góc ¾',1,0,.78],
    ['Sau lưng',1,0,3.14],
    ['Đấm thẳng (DP029)',29,2,.68],
    ['Đá vòng (DP048)',48,3,.72]
   ]
   for(const [id,title] of rows){
    window.setOutfit(id)
    const cols=views.map(([label,moveIdx,keyIdx,ang])=>({
     label,
     url:window.shot(moveIdx,keyIdx,ang,420,460)
    }))
    out.push({id,title,cols})
   }
   return out
  })

  if(errors.length)throw Error('Page errors: '+errors.join('; '))

  // Render full wardrobe overview sheet
  const sheet=await browser.newPage({viewport:{width:1460,height:1320},deviceScaleFactor:1.25})
  await sheet.setContent(`<meta charset="utf-8"><style>
   *{box-sizing:border-box}
   body{margin:0;background:#f6f1e8;font:500 14px -apple-system,Arial;color:#2b2034;padding:24px 32px}
   header{display:flex;align-items:baseline;justify-content:space-between;padding-bottom:16px;border-bottom:2px solid #30213b;margin-bottom:18px}
   h1{margin:0;font-size:30px;letter-spacing:-.8px}
   h1 span{color:#a44530}
   b{color:#a44530;font-size:12px;letter-spacing:2px}
   section{margin-bottom:18px}
   h2{margin:0 0 8px;font-size:16px;display:flex;align-items:center;gap:10px}
   h2 span{color:#a44530;font:700 11px monospace;letter-spacing:1px}
   .grid{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}
   figure{margin:0;background:#ece4d9;border-radius:12px;overflow:hidden;border:1px solid #d9cec0}
   img{display:block;width:100%;height:auto}
   figcaption{padding:6px 10px;font-size:12px;font-weight:600;color:#4a3c54;text-align:center;background:#efe9df}
  </style>
  <header><h1><span>Son</span> V6 · Tủ đồ trang phục</h1><b>IF KUNGFU / 160 ĐỘNG TÁC · 24 BIỂU CẢM</b></header>
  ${shots.map((r,idx)=>`<section><h2><span>0${idx+1}</span>${r.title}</h2><div class="grid">${r.cols.map(c=>`<figure><img src="${c.url}"><figcaption>${c.label}</figcaption></figure>`).join('')}</div></section>`).join('')}`)
  await sheet.locator('body').screenshot({path:'son-outfits.jpg',quality:92})

  // Render zoomed close-ups of Tanktop & Student (front, 3/4, back, arms raised/folded)
  const zoomShots=await p.evaluate(()=>{
   const list=[]
   const cases=[
    ['tanktop','Tanktop · Chính diện',1,0,0],
    ['tanktop','Tanktop · Góc ¾',1,0,.78],
    ['tanktop','Tanktop · Sau lưng',1,0,3.14],
    ['tanktop','Tanktop · Khoanh tay (DP012)',12,2,.55],
    ['student','Học sinh · Chính diện',1,0,0],
    ['student','Học sinh · Góc ¾',1,0,.78],
    ['student','Học sinh · Sau lưng',1,0,3.14],
    ['student','Học sinh · Khoanh tay (DP012)',12,2,.55]
   ]
   for(const [id,label,moveIdx,keyIdx,ang] of cases){
    window.setOutfit(id)
    list.push({label,url:window.shot(moveIdx,keyIdx,ang,520,560)})
   }
   return list
  })
  const closePage=await browser.newPage({viewport:{width:1360,height:820},deviceScaleFactor:1.2})
  await closePage.setContent(`<meta charset="utf-8"><style>
   *{box-sizing:border-box}body{margin:0;background:#f6f1e8;font:600 13px -apple-system,Arial;color:#2b2034;padding:18px}
   main{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
   figure{margin:0;background:#ece4d9;border-radius:10px;overflow:hidden}
   img{display:block;width:100%;clip-path:inset(10% 8% 12% 8%);transform:scale(1.22);transform-origin:50% 44%}
   figcaption{padding:7px;text-align:center;background:#efe9df;position:relative;z-index:2}
  </style><main>${zoomShots.map(z=>`<figure><img src="${z.url}"><figcaption>${z.label}</figcaption></figure>`).join('')}</main>`)
  await closePage.locator('body').screenshot({path:'/tmp/son-outfits-closeup.jpg',quality:92})
  console.log('Rendered son-outfits.jpg & /tmp/son-outfits-closeup.jpg OK')

  // Verify forms/Studio.html switches all 4 outfits cleanly without errors
  const fp=await browser.newPage({viewport:{width:1200,height:860}})
  const fErrors=[]
  fp.on('pageerror',e=>{console.error('FORMS PAGEERROR:',e.message);fErrors.push(e.message)})
  await fp.goto(pathToFileURL(resolve('forms/Studio.html')).href+'#TK01')
  await fp.waitForFunction(()=>window.setOutfit)
  for(const id of ['original','athletic','tanktop','student','original']){
   await fp.evaluate(o=>window.setOutfit(o),id)
  }
  if(fErrors.length)throw Error('Forms errors: '+fErrors.join('; '))
  console.log('forms/Studio.html outfit switching OK')
 }finally{
  await browser.close()
 }
})().catch(e=>{console.error(e);process.exit(1)})
