const sky=document.createElement('canvas');sky.width=1920;sky.height=1080
const g=sky.getContext('2d'),grad=g.createLinearGradient(0,0,0,1080)
grad.addColorStop(0,'#9fbabd');grad.addColorStop(.58,'#fdf1d7');grad.addColorStop(1,'#afc8bf');g.fillStyle=grad;g.fillRect(0,0,1920,1080)
g.fillStyle='#ffe6af';g.beginPath();g.arc(1448,306,185,0,Math.PI*2);g.fill()
for(let i=0;i<5;i++){
 const j=g.createLinearGradient(0,260+i*124,0,692+i*113)
 j.addColorStop(0,['#91a8ae','#6f9397','#50797f','#355f68','#254b54'][i]);j.addColorStop(1,'#e3e9d9')
 g.fillStyle=j;g.beginPath();g.moveTo(0,1080)
 for(let x=0;x<=1920;x+=2){
 let y=355+i*136+142*Math.sin(.0047*x+3*i-2)+90*Math.sin(x*.011+i*3.2)+24*Math.cos(.034*x+2*i)+9*Math.sin(.091*x)+3*Math.sin(1.29*x)
 g.lineTo(x,y)}
 g.lineTo(1920,1080);g.fill()
}
g.strokeStyle='#385356';g.lineWidth=3
for(let i=0;i<5;i++){let x=1140+i*81,y=260-56*Math.sin(i*.8)
 g.beginPath();g.moveTo(x-17,y-8);g.quadraticCurveTo(x-8,y-11,x,y);g.quadraticCurveTo(x+4,y-10,x+18,y-11);g.stroke()}
const painting=new T.CanvasTexture(sky);painting.colorSpace=T.SRGBColorSpace;scene.background=painting
