const id=options.id??0, K=id===0,N=id===1,A=id===2,O=id===3,F=N||A
const pick=(...v)=>v[id]
const skin=toon(...pick(['e8a377','ae6151','f7bd8b'],['ffe0c6','d79386','ffebd7'],['ac6145','67343b','cf815a'],['d19673','95564a','e6b489']))
const cloth=toon(...pick(['b1362c','601c2b','e35335'],['147c80','123e53','43b1a8'],['efb242','a64b26','ffdb75'],['43486b','29293f','727da0']))
const pants=toon(...pick(['373647','201e30','514b5c'],['22425a','18273b','356477'],['443442','251f2f','705058'],['706d86','423f5c','8f91ad']))
const boot=toon('3a2d35','1e192a','685044'),wrap=toon('f7e8c9','b0958b'),black=basic('241a26')
const gold=toon('e7a443','9b4d25','ffe9a0'),jade=toon('20bfab','106274','b1f3dc'),trim=toon('302b3c','141322','494052')
const mane=toon(...pick(['343044','181525','5e5364'],['1e3342','10162b','405a70'],['572b29','2c1923','874431'],['d0ced0','807990','fff4df']))
const streak=toon(...pick(['603d38','331e2c','aa6240'],['344d66','142034','6788a5'],['7e3728','441c24','ac5932'],['878398','514e67','cdc6ce']))
const lip=basic(pick('9e5449','b34f5b','763540','914a43')),blush=basic(pick('b16451','cb8071','703235','874639')),crease=basic(pick('683836','925251','4e2128','673739'))
skin.fragmentShader=skin.fragmentShader.replace('-.065-w,-.065+w','-.17-w,.09+w').replace('.86-w,.86+w','.815-w,.998+w')
