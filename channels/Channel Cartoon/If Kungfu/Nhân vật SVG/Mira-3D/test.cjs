const fs=require('fs'),vm=require('vm')
vm.runInNewContext(fs.readFileSync('model.js','utf8')+`
let [angle,mode,close,phase]=process.argv.slice(2).map(Number)
let W=close?680:640,H=close?620:1030
console.time('render')
let pic=render({angle,pitch:0,mode,close,phase:phase||0},W,H);outlines(pic)
console.timeEnd('render')
let a=Buffer.alloc(W*H*3)
pic.pixels.forEach((c,i)=>a.writeUIntBE(c?rgb[c]:0xf8ead7,i*3,3))
require('child_process').execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-i','-','/tmp/mira3.png'],{input:a})
`,{console,require,process,Buffer})
