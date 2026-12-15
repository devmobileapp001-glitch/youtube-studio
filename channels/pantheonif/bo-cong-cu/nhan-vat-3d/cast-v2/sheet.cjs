const {chromium}=require('/Users/user/youtube-studio/ThreeJS/node_modules/playwright'),fs=require('fs'),root=__dirname+'/',src=n=>'data:image/'+(n.endsWith('svg')?'svg+xml':'png')+';base64,'+fs.readFileSync(n).toString('base64')
const base='/Users/user/youtube-studio/channels/',ifk=base+'If Kungfu/assets/reed-v16/',bo=base+'pantheonif/bo-cong-cu/nhan-vat-3d/bo-v2/'
const names=fs.readFileSync(root+'cast.txt','utf8').trim().split('\n').map(t=>t.split(' ')[0])
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage()
async function make(out,label,n,arr,w,h){
await p.setViewportSize({width:w*n,height:110+Math.ceil(arr.length/n)*(h+66)})
await p.setContent(`<style>body{margin:0;background:#f9f4ea;color:#192b47;font-family:Helvetica Neue,Arial}header{background:#192b47;color:white;display:flex;justify-content:space-between;align-items:center;padding:0 38px;height:96px;font-size:27px;letter-spacing:3px}main{display:grid;grid-template-columns:repeat(${n},1fr)}figure{margin:0;text-align:center}img{width:100%;height:${h}px;object-fit:contain}figcaption{font-size:22px;font-weight:bold;letter-spacing:2px;height:62px}b{color:#ffa05a}</style><header><strong>${label}</strong><b>CHARACTER STUDY</b></header><main>${arr.map(([l,f])=>`<figure><img src="${src(f)}"><figcaption>${l}</figcaption></figure>`).join('')}</main>`)
await p.screenshot({path:root+out+'.png'})
}
await make('Compare','IF KUNGFU &nbsp; / &nbsp; PANTHEONIF',4,[['IF KUNGFU · LINH',ifk+'Linh/front.svg'],['PANTHEONIF · CLEO',root+'Cleo/front.png'],['IF KUNGFU · REED',ifk+'Reed/front.svg'],['PANTHEONIF · BO',bo+'front.png']],450,720)
await make('Cast','PANTHEONIF &nbsp; / &nbsp; CAST 02',7,names.map(x=>[x,root+x+'/front.png']),330,495)
await make('Cleo-study','PANTHEONIF &nbsp; / &nbsp; CLEO',4,['front','side','rear','wave'].map((x,i)=>[['FRONT','PROFILE','BACK ¾','WAVE'][i],root+'Cleo/'+x+'.png']),420,630)
await make('Faces','PANTHEONIF &nbsp; / &nbsp; LEADS',4,[['Bo',bo+'close.png'],...names.slice(0,3).map(x=>[x,root+x+'/close.png'])],480,480)
}finally{await browser.close()}
})()
