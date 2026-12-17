const {chromium}=require('/Users/user/youtube-studio/ThreeJS/node_modules/playwright'),fs=require('fs')
const src=n=>'data:image/png;base64,'+fs.readFileSync(__dirname+'/'+n+'.png').toString('base64')
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({viewport:{width:1840,height:1060}})
await p.setContent(`<style>
body{margin:0;background:#f6f3ed;color:#172741;font-family:Helvetica Neue,Arial}aside{position:absolute;width:600px;height:100%;background:#192b47;color:white;overflow:hidden}
h1{margin:45px 50px 0;font-size:154px;line-height:1;font-weight:900;letter-spacing:-9px}i{color:#ff843c;font-style:normal}p,b{font-size:19px;font-weight:700;letter-spacing:3px;margin:55px 52px 0}aside img{width:696px;position:absolute;left:-48px;bottom:5px}
main{margin-left:600px;padding:0 48px}header,footer{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #c6c9c8;height:111px}b{margin:0}small{font-size:19px;letter-spacing:1px}section{display:flex;width:100%;justify-content:space-between}figure{margin:0;text-align:center;width:25%;position:relative}figure img{height:760px;position:relative;left:50%;transform:translateX(-50%)}figure:nth-child(3){transform:translateX(-32px)}figure:nth-child(2){transform:translateX(-23px)}figure:first-child{transform:translateX(-12px)}figure:last-child img{margin-left:-56px}figure:last-child:before{margin-left:-28px}figure:before{content:"";position:absolute;bottom:75px;background:#17274118;width:210px;height:27px;left:50%;transform:translateX(-50%);border-radius:50%}figcaption{font-size:18px;font-weight:600;letter-spacing:2px}footer{margin-top:40px;height:100px;border-top:2px solid #c6c9c8;border-bottom:none}span{display:inline-block;height:30px;width:48px}
</style><aside><p>PANTHEON<i>IF</i> &nbsp; / &nbsp; CAST &nbsp; 01</p><h1>Bo<i>.</i></h1><img src="${src('close')}"></aside><main><header><b>CHARACTER STUDY</b><small>CEL-SHADED 3D &nbsp; / &nbsp; V.02</small></header><section>${['front','side','rear','wave'].map((n,i)=>`<figure><img src="${src(n)}"><figcaption>${['FRONT','PROFILE','BACK ¾','WAVE'][i]}</figcaption></figure>`).join('')}</section><footer><div>${['172843','34578c','759ed0','302f40','ffdfc5','fa7427'].map(x=>'<span style="background:#'+x+'"></span>').join('')}</div><small>VARSITY &nbsp; / &nbsp; INDIGO + CLEMENTINE</small></footer></main>`)
await p.screenshot({path:__dirname+'/Bo-sheet.png'})
await p.setViewportSize({width:2040,height:838})
await p.setContent(`<style>body{margin:0;background:#faf5eb;color:#192b47;font-family:Helvetica Neue,Arial}header{background:#192b47;color:white;display:flex;justify-content:space-between;align-items:center;padding:0 46px;height:100px;font-size:30px;letter-spacing:3px}main{display:flex}figure{width:680px;margin:0;text-align:center}img{width:645px;margin-bottom:16px}figcaption{font-size:22px;font-weight:bold;letter-spacing:3px;color:#465276}b{color:#ffa05a}</style><header><strong>PANTHEON<b>IF</b> &nbsp; / &nbsp; BO</strong> FACE STUDY &nbsp; 02</header><main>${['portrait','turn','profile'].map((n,i)=>`<figure><img src="${src(n)}"><figcaption>${['FRONT','THREE-QUARTER','PROFILE'][i]}</figcaption></figure>`).join('')}</main>`)
await p.screenshot({path:__dirname+'/Bo-face.png'})
}finally{await browser.close()}
})()
