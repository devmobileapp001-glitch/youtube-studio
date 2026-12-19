import {createActor} from '../magic-toon-v6/DriftPlus/actor.mjs'
// Coordinates in model units. X forward, Y up, Z to actor's right.
// Wrist targets relative to shoulder line: forward, height, lateral, grip, elbow flare, pronation, wrist flex.
const hands={
 rest:[.08,-.78,.35,.23], hip:[-.06,-.42,.34,.9], guard:[.42,.12,.32,1], lead:[.55,.105,.24,1],
 high:[.44,.31,.32,1], cover:[.286,.29,.519,1,.87], frame:[.48,.25,.26,.1], check:[.51,-.12,.21,.18],
 jab:[.807,.055,.16,1,.18,1.48], straight:[.805,-.07,.14,1,.23,1.48], low:[.75,-.27,.15,1,.19,1.35],
 hook:[.52,.01,.03,1,1.5,1.3], shovel:[.49,-.2,.04,1,1.1,.58], load:[.31,-.38,.38,1],
 upper:[.49,.32,.18,1,.1,-.2], parry:[.46,.04,-.11,.12,.25,.72], out:[.43,.13,.56,.1,.24,.1],
 palm:[.75,.02,.16,.04,.23,.22,1.05], push:[.69,-.12,.27,.05,.25,.12,1.22],
 wing:[.28,.04,.91,.05,.6], wide:[.01,.0,1.02,.07,.68], back:[-.31,-.69,.5,.22],
 arc:[.41,.49,.41,.1,.92], rise:[.19,.68,.672,.09,.76], roof:[.49,.46,.16,.96,1.4],
 down:[.37,-.66,.47,1,.6], sweep:[.58,-.46,.22,.06,.26,1.4], cross:[.39,-.2,-.2,.12,.5],
 gather:[.31,-.35,.1,.08], ball:[.49,.0,.08,.04,.8,1.52], scoop:[.48,-.44,.07,.03,.4,-1.42],
 fan:[.64,.19,.35,.03,.2,-1], spear:[.77,-.04,.13,.04,.12,1.54], knife:[.61,.08,.45,.03,.32,.12],
 pull:[.14,-.24,.33,1], grip:[.61,.03,.29,.85], sleeve:[.59,-.23,.32,.86], lift:[.58,.32,.38,.85],
 tan:[.54,-.08,.04,.04,.09,-1.48], bong:[.48,-.05,.09,.08,2.2,1.5], fook:[.52,-.11,.06,.13,.08,1.5,-.8],
 wu:[.32,-.04,.045,.04,.16,.05,.61], center:[.785,-.04,.026,1,.05,0], pak:[.48,-.03,-.1,.04,.21,.43,.75],
 lap:[.21,-.29,.14,.89], gan:[.53,-.55,.34,.03], salute:[.43,-.04,.08,.9], open:[.45,-.035,.08,.05,.36,.1,.8],
 wave:[.32,.52,.627,.04,.26], offer:[.61,-.23,.19,.02,.17,-1.4], point:[.69,.29,.37,.05,.28],
 belt:[.16,-.51,.29,.6], elbow:[.18,-.08,.09,.95,3], side:[.08,-.31,.87,.07], ready:[.27,-.52,.18,.98]
}
const neutral={l:'rest',r:'rest',x:0,y:1.12,z:0,turn:0,lean:.025,bank:0,look:0,nod:0,
 a:[.01,0,-.15,-.09,0],b:[-.01,0,.15,.09,0]}
const box={l:'lead',r:'guard',turn:-.35,lean:.12,y:1.02,a:[.33,0,-.22,-.09,0],b:[-.32,0,.24,.6,0]}
const tk={...box,l:'guard',r:'lead',turn:-.55,lean:.04,y:1.04}
const horse={a:[0,0,-.55,-.32,0],b:[0,0,.55,.32,0],y:.88}
const bow={a:[.51,0,-.21,0,0],b:[-.44,0,.25,.6,0],x:.15,y:.955}
const ka={...bow,l:'lead',r:'hip',turn:-.29,lean:.045}
const ju={...box,l:'sleeve',r:'grip',lean:.16,turn:-.11}
const tai={l:'gather',r:'gather',a:[0,0,-.32,-.18,0],b:[0,0,.32,.18,0],y:1.01}
const wc={l:'tan',r:'wu',a:[0,0,-.24,.16,0],b:[0,0,.24,-.16,0],y:1.025,lean:0}
export const moves=[]
let group,B
function style(g,b){group=g;B=b}
// Style-specific wrist paths, in shoulder coordinates. Keep an open
// counter-arm in long stances and reserve the centerline for the strike.
const silkHands={
 gather:[.25,-.38,.4,.06,.55],spear:[.735,.14,.38,.04,.48,1.4],
 check:[.34,-.38,.52,.06,.48,.26,.71],
 ball:[.54,.13,.22,.04,1.04,1.48],scoop:[.49,-.34,.31,.04,.54,-1.32],
 fan:[.72,.27,.59,.05,.54,-1],gan:[.07,-.52,.68,.04,.44,1.25,.47],
 arc:[.18,.66,.69,.05,.62,.51],palm:[.865,.055,.32,.04,.34,.12,1.07],
 push:[.849,-.055,.42,.04,.4,.14,1.11],tan:[.56,.12,.43,.06,.53,-1.37],
 pak:[.63,.01,.18,.04,.63,.45,.86],frame:[.36,.18,.69,.04,.78,1.19],
 wing:[.23,.09,1.035,.05,.59],out:[.45,.32,.78,.04,.59],
 side:[-.23,.17,.93,.05,.89],sweep:[.59,-.585,.23,.06,.33,1.25]
}
const bridgeHands={
 tan:[.658,.015,.314,.04,.19,-1.48],wu:[.396,-.023,.286,.04,.29,.16,.71],
 bong:[.49,.085,.382,.09,2.63,1.52],fook:[.602,-.078,.206,.13,.27,1.48,-.74],
 center:[.876,-.021,.037,1,.1,0],pak:[.53,.025,-.052,.06,.41,.47,.82],
 lap:[-.07,-.28,.517,.91,.52],gan:[.49,-.53,.585,.03,.26,.58],
 cross:[.44,.13,-.064,.12,.62],spear:[.83,.097,.174,.03,.26,1.51],
 grip:[.67,.08,.388,.86,.33],pull:[.038,-.176,.442,.97,.38],
 hip:[.016,-.315,.363,1,.22],palm:[.854,.127,.254,.04,.38,.25,1.08],
 push:[.824,-.241,.359,.06,.3,.14,1.08],elbow:[.16,.051,.121,.94,2.95],
 sweep:[.74,-.42,.302,.04,.43,1.24]
}
const h=k=>typeof k==='string'?((B===tai?silkHands:B===wc?bridgeHands:null)?.[k]??hands[k]):k
function frame(o){
 const p={...neutral,...B,...o}
 for(const k of ['l','r']){let v=h(p[k]);if(!v)throw Error(p[k]);p[k]=Array.from({length:7},(_,i)=>v[i]??(i===4?.34:0))}
 return p
}
// Each beat carries its own duration in seconds. Missing fields revert to style stance.
function add(name,...beats){
 let t=0,keys=[{t,p:frame({})}]
 for(const [d,o] of beats)keys.push({t:t+=d,p:frame(o)})
 keys.push({t:t+=group==='Thái Cực Quyền'?1.22:group==='Sinh hoạt'?.63:.46,p:frame({})})
 moves.push({id:'DP'+String(moves.length+1).padStart(3,'0'),name,group,duration:t,keys})
}
style('Sinh hoạt',neutral)
add('Hít sâu, thả lỏng',[1.36,{l:'side',r:'side',lean:-.11,nod:.22}],[1.55,{y:1.04,nod:-.21}])
add('Cúi chào võ đường',[.38,{l:'belt',r:'belt'}],[.7,{lean:.65,nod:-.25,l:'belt',r:'belt'}],[.32,{lean:.65,nod:-.26,l:'belt',r:'belt'}])
add('Ôm quyền chào',[.4,{l:'open',r:'salute'}],[.45,{l:'open',r:'salute',lean:.28,nod:-.23}],[.4,{l:'open',r:'salute'}])
add('Vẫy tay',[.5,{r:'wave',look:-.26}],[.24,{r:'rise'}],[.25,{r:'wave'}],[.28,{r:'rise'}])
add('Mời tiến lên',[.38,{r:'gather',turn:-.31}],[.55,{r:'offer',turn:.24}],[.39,{r:'fan',turn:.3}])
add('Ngước nhìn rồi ngoái lại',[.66,{nod:.48}],[.65,{turn:.42,look:.99,nod:.16}],[.47,{turn:.52,look:1.2}])
add('Vươn vai',[.69,{l:'wide',r:'wide'}],[.76,{l:'rise',r:'rise',lean:-.12,nod:.32}],[.68,{l:'wing',r:'wing'}])
add('Nghiêng giãn sườn',[.5,{r:'rise',l:'belt'}],[.86,{r:'arc',l:'belt',bank:-.42,nod:.11}],[.5,{r:'rise',l:'belt'}])
add('Nhún gối ngồi xổm',[.85,{l:'push',r:'push',lean:.48,y:.58,x:-.23}],[.36,{l:'push',r:'push',lean:.45,y:.59,x:-.23}])
add('Khom nhặt đồ',[.81,{y:.71,lean:.86,r:'down',l:'back',nod:-.38}],[.26,{y:.69,lean:.85,r:'load',l:'back',nod:-.38}],[.68,{r:'scoop',nod:-.31}])
add('Giật mình lùi người',[.22,{l:'frame',r:'out',lean:-.28,y:1.01}],[.45,{...box,l:'out',r:'out',lean:-.13}])
// Keep the arm controls on the chest while the head turns independently.
const foldedArms={l:[.28,-.34,-.09,.29,.34,0,0],r:[.344,-.12,-.05,.25,.34,0,0],fold:1}
add('Khoanh tay suy nghĩ',[.93,{...foldedArms,nod:-.028}],[1.49,{...foldedArms,nod:-.163,look:.224,bank:-.034,turn:.078,z:.041}])
for(const key of moves.at(-1).keys)key.p.fold??=0
add('Chỉ hướng trên cao',[.33,{l:'check',look:.45}],[.49,{l:'point',turn:-.32,look:.52,nod:.38}],[.52,{l:'point',turn:-.32,look:.55,nod:.39}])
add('Phất tay ra hiệu dừng',[.34,{r:'out'}],[.29,{r:'palm',turn:.23}],[.57,{r:'palm',turn:.25}])
add('Bật nhảy tại chỗ',[.38,{y:.79,lean:.36,l:'back',r:'back'}],[.24,{y:1.14,l:'wing',r:'wing'}],[.5,{y:1.14,l:'arc',r:'arc',jump:.31}],[.14,{y:.91,l:'wing',r:'wing',lean:.14}],[.17,{y:.76,l:'check',r:'check',lean:.33}])
style('Tấn pháp',neutral)
for(const [n,p] of [
 ['Trung bình tấn',{...horse,l:'hip',r:'hip'}],['Cung tấn',{...ka}],['Hư bộ',{...box,x:-.24,y:.92,l:'knife',r:'check'}],
 ['Tấn chữ đinh',{...bow,l:'down',r:'hip',turn:-.47}],['Tấn rộng hạ thấp',{...horse,y:.67,l:'ready',r:'ready'}],
 ['Độc lập tấn',{z:-.14,b:[.29,.63,.2,.18,-.85],l:'wing',r:'fan'}],
 ['Tấn mèo',{a:[.38,.105,-.16,0,-.69],x:-.08,y:.97,r:'hip',l:'knife'}],
 ['Chùng gối quỳ thấp',{...bow,y:.59,x:.04,l:'check',r:'belt',b:[-.67,.12,.19,0,-.92]}],
 ['Mở tấn thủ',{...box}],['Đứng nghiêm thu chân',{a:[0,0,-.112,0,0],b:[0,0,.112,0,0],l:'rest',r:'rest',nod:.19,lean:0}],
 ['Tấn ngang dồn trọng tâm',{...horse,z:.39,y:.72,l:'wide',r:'check',bank:.19}],
 ['Tấn sẵn sàng',{...tai,l:'ready',r:'ready',nod:-.14}]
])add(n,[.3,{y:1.02,l:'belt',r:'belt'}],[.6,p],[.64,p])
style('Boxing',box)
const jab={l:'jab',turn:-.62,x:.08,lean:.15},cross={l:'guard',r:'straight',turn:.59,x:.12,lean:.19},
hook={l:'hook',turn:-.71,bank:.08,x:-.035},rh={l:'guard',r:'hook',turn:.67,bank:-.07},
duck={y:.78,lean:.31,l:'high',r:'high'},slip={bank:.29,turn:.23,z:.06,lean:.18,y:.96},
weave={...duck,bank:-.22,z:-.09},load={y:.91,r:'load',bank:.19,turn:-.41},
up={l:'guard',r:'upper',turn:.4,y:1.06,lean:.02}
add('Jab • thẳng tay trước',[.17,jab],[.14,{l:'guard'}])
add('Cross • thẳng tay sau',[.18,{turn:-.49,x:-.07}],[.21,cross])
add('Móc ngang tay trước',[.21,slip],[.24,hook])
add('Móc ngang tay sau',[.17,{...jab,l:'guard'}],[.23,rh])
add('Móc lên tay sau',[.28,load],[.23,up])
add('Móc lên tay trước',[.23,{bank:-.21,l:'load',y:.88,turn:.16}],[.24,{l:'upper',turn:-.53,y:1.06}])
add('Jab vào thân',[.19,{y:.9}],[.18,{...jab,l:'low',y:.91}])
add('Móc sườn chéo',[.26,weave],[.21,{r:'shovel',l:'high',turn:.59,y:.94}])
add('Che thái dương',[.18,{l:'cover',r:'cover',nod:-.16}],[.38,{l:'cover',r:'cover',bank:.19,y:.97}])
add('Lách đầu tránh đòn',[.21,slip],[.19,{...slip,bank:.21}])
add('Luồn chữ U',[.22,slip],[.22,duck],[.17,weave],[.21,{bank:-.21,z:-.08}])
add('Ngửa né rồi phản thẳng',[.28,{lean:-.2,x:-.17,l:'frame'}],[.27,cross])
add('Gạt tay phản jab',[.18,{r:'parry',turn:.12}],[.21,jab])
add('Jab kép',[.16,jab],[.16,{l:'lead'}],[.16,{...jab,x:.14}])
add('Một hai',[.16,jab],[.12,{}],[.18,cross])
add('Thẳng đôi nối móc ngang',[.17,jab],[.26,cross],[.15,{turn:.15}],[.19,hook])
add('Móc lên nối móc ngang',[.25,load],[.22,up],[.27,hook])
add('Lặn tránh rồi đánh sườn',[.21,slip],[.23,duck],[.21,weave],[.24,{...rh,r:'shovel',y:.9}])
add('Bước lướt jab',[.22,{a:[.55,0,-.21,0,0],y:.94,x:.12}],[.21,{...jab,a:[.55,0,-.21,0,0],b:[-.1,0,.24,.55,0],x:.29}],[.27,{b:[-.1,0,.24,.55,0],x:.15}])
style('Taekwondo',tk)
// Rear leg: lift, chamber, extend, re-chamber and recover. Support pivots before contact.
const one={x:.29,z:-.19,y:1.1,turn:.21,l:'guard',r:'out',a:[.33,0,-.22,-.32,0]},
ch={...one,b:[.605,.805,.16,0,-1.03]},
front={...one,b:[1.322,1.18,.09,0,-.49],lean:-.21,r:'back'},
round={...one,b:[1.301,1.4,-.08,-.58,-.59],a:[.33,0,-.22,-1.9,0],turn:1.04,bank:-.22,lean:-.29,l:'high',r:'side',plane:1.18},
side={...round,turn:1.39,bank:-.16,lean:-.48,b:[1.339,1.26,.17,-1.29,.04],r:'guard',l:'side',plane:1.48},
fold={...ch,b:[.49,.82,.58,-.65,-.78],turn:.74,plane:1.06,a:[.33,0,-.22,-1.32,0]},
axe={...front,b:[.91,1.87,.18,0,-.18],lean:-.35},
knee={...ch,b:[.52,.708,.1,.04,-1.23],lean:-.08,r:'check'}
function kick(n,p,c=ch){add(n,[.22,{...tk,y:.94,x:.13,z:-.09}],[.32,c],[.23,p],[.28,c],[.32,{...tk,y:.96,x:.11}])}
kick('Ap chagi • đá trước',front)
kick('Dollyeo chagi • đá vòng',round,fold)
kick('Yeop chagi • đạp ngang',side,fold)
kick('Mireo chagi • đạp đẩy',{...front,b:[1.315,.95,.21,0,.12],r:'push',l:'check',lean:-.34},{...ch,b:[.7,1,.18,0,.1]})
kick('Đá vòng thấp',{...round,b:[1.19,.53,.03,-.5,-.89],lean:-.12},fold)
kick('Đá tống cao',{...front,b:[1.076,1.69,.16,0,-.34],lean:-.37})
kick('Nhấc gối phòng thủ',knee,{...ch,b:[.38,.46,.26,0,-.62]})
add('Naeryeo chagi • bổ gót',[.43,ch],[.34,axe],[.26,{...front,b:[1.26,.73,.16,0,-.1]}],[.26,{...ch,b:[.61,.49,.18,0,-.53]}])
add('Đá lưỡi liềm vào trong',[.4,ch],[.26,{...front,b:[1.04,1.2,.71,0,-.36]}],[.23,axe],[.28,{...front,b:[1.11,1.12,-.43,0,-.25]}],[.34,ch])
add('Đá lưỡi liềm ra ngoài',[.45,ch],[.26,{...front,b:[1.17,1.26,-.36,0,-.1]}],[.24,axe],[.31,{...front,b:[.98,1.16,.76,0,-.25]}],[.33,fold])
add('Đá móc gót',[.49,fold],[.27,{...side,b:[1.2,1.46,-.29,-.91,0]}],[.21,{...side,b:[1.13,1.41,.54,-1.2,-.2]}],[.25,fold])
add('Đá vòng hai tầng',[.46,fold],[.22,{...round,b:[1.24,.71,.13,-.5,-.6]}],[.24,fold],[.22,round],[.31,fold])
add('Đá trước nối ngang',[.43,ch],[.21,front],[.31,fold],[.25,side],[.31,fold])
add('Nhử gối rồi bổ gót',[.42,knee],[.27,ch],[.36,axe],[.29,front],[.26,ch])
add('Chân trước đá chặn',[.33,{x:-.29,z:.19,a:[-.02,.65,-.21,0,-.84]}],[.22,{x:-.29,z:.19,a:[.72,.78,-.18,0,.08],lean:-.25,l:'back'}],[.27,{x:-.28,z:.18,a:[.02,.54,-.17,0,-.65]}])
style('Karate',ka)
const oi={...ka,l:'straight',turn:-.39},gyaku={r:'straight',l:'hip',turn:.46,x:.19},
gedan={l:'down',r:'hip',turn:-.51},age={l:'roof',r:'hip',turn:-.36},soto={l:'guard',turn:-.32},shuto={l:'knife',r:'tan',x:-.14,y:.94,turn:-.49}
for(const [n,start,end] of [
 ['Oi zuki • đấm thuận',{...tai,l:'hip',r:'hip'},oi],['Gyaku zuki • đấm nghịch',{l:'grip',turn:-.53},gyaku],
 ['Kizami zuki • đấm nhanh',{l:'guard'}, {...oi,l:'jab',lean:.24}],
 ['Gedan barai • gạt thấp',{l:'parry',r:'low'},gedan],['Age uke • đỡ trên',{l:'cross',r:'jab'},age],
 ['Soto uke • đỡ từ ngoài',{l:'out',r:'straight'},soto],['Uchi uke • đỡ từ trong',{l:'cross',r:'straight'},{l:'out',turn:-.49}],
 ['Shuto uke • đỡ cạnh tay',{l:'parry',r:'palm'},shuto],['Nukite • xuyên tay',{l:'check',r:'belt'},{...gyaku,r:'spear',l:'cross'}],
 ['Uraken • bật mu tay',{l:'parry',turn:.23},{l:'jab',turn:-.61,r:'hip'}],
 ['Empi • chỏ ngang',{l:'guard',r:'load'},{l:'pull',r:[.22,-.19,.12,.95,2.59],turn:.91}],
 ['Morote uke • đỡ hai tay',{l:'cross',r:'hip'},{l:'guard',r:'pak',turn:-.36}],
 ['Đấm đôi trên dưới',{l:'hip',r:'hip'},{l:'jab',r:'low',turn:0}],
 ['Chém cạnh tay xuống',{r:'arc',l:'check'},{r:'sweep',l:'hip',turn:.42}]
])add(n,[.36,start],[.21,end],[.28,end])
add('Kata • gạt thấp phản đấm',[.32,{l:'parry',r:'low'}],[.22,gedan],[.29,gyaku],[.38,gyaku])
add('Kata • đỡ cao nối chém',[.26,age],[.31,{...shuto,r:'arc'}],[.23,{r:'knife',l:'hip',turn:.53}])
add('Ba đấm trên trung bình tấn',[.44,{...horse,l:'hip',r:'hip',x:0}],[.23,{...horse,x:0,l:'jab'}],[.31,{...horse,...gyaku,x:0}],[.3,{...horse,x:0,l:'low'}])
style('Judo · tập đơn',ju)
const tug={l:'pull',r:'lift',x:-.14,turn:-.46},enter={a:[.46,0,-.08,.93,0],b:[.05,0,.19,.66,0],base:-1.09,x:.21,y:.87,turn:-1.13,look:-.78,l:'pull',r:'lift'},
pivot={...enter,a:[.44,0,.18,2.71,0],b:[.21,0,-.18,2.7,0],turn:-2.79,look:-2.63,base:-2.78},
 reap={x:.32,z:-.21,a:[.33,0,-.22,-.14,0],y:1.08,b:[.87,.42,.24,0,-.61],l:'pull',r:'lift'},
backleg={...reap,lean:.56,b:[-.52,.55,.27,0,-1.05],r:'push',turn:.33}
add('Kumi kata • bắt tay áo và ve',[.36,{l:'offer',r:'frame'}],[.28,{l:'sleeve',r:'lift'}],[.31,{l:'lap',r:'grip'}])
add('Kuzushi • kéo chéo',[.38,{x:.1,l:'grip',r:'sleeve'}],[.42,tug])
add('Kuzushi • nâng hai tay',[.36,{y:.84,l:'sleeve',r:'sleeve'}],[.46,{l:'lift',r:'lift',lean:-.11,x:-.14}])
add('Hạ trọng tâm chống kéo',[.38,{x:.15,lean:.33}],[.57,{...horse,l:'grip',r:'grip',lean:-.13,y:.75}])
add('Vào đòn vai • Seoi nage',[.36,tug],[.42,enter],[.47,{...pivot,r:'elbow'}],[.35,{...pivot,r:'elbow',lean:.63,y:.81}],[.46,enter])
add('Vào đòn hông • O goshi',[.41,{...tug,r:'wide'}],[.49,{...enter,r:'back'}],[.51,{...pivot,r:'back',z:.13,y:.76}],[.41,{...pivot,r:'pull',lean:.56}],[.49,enter])
add('Tập gặt chân • O soto gari',[.45,reap],[.39,backleg],[.41,{...reap,b:[.33,.18,.27,0,-.41]}])
add('Quét ngang sát sàn • De ashi barai',[.4,{...reap,b:[.57,.16,.62,0,-.29]}],[.39,{...reap,b:[.74,.09,-.51,-.6,-.21],l:'lift',r:'pull',turn:.45}],[.4,reap])
add('Móc vòng trong • O uchi gari',[.47,reap],[.33,{...reap,b:[.81,.11,-.21,0,-.18]}],[.35,{...reap,b:[.52,.13,.59,0,-.27],lean:.32}])
add('Chặn cổ chân • Sasae',[.42,tug],[.43,{...reap,b:[.98,.19,.06,-.52,-.35],turn:-.61,x:.24,lean:-.18}])
add('Tập nâng đùi • Uchi mata',[.4,tug],[.43,enter],[.49,pivot],[.48,{...pivot,x:.43,z:.16,lean:.74,y:1.06,b:[1.09,.7,-.12,2.72,-.72]}],[.41,pivot],[.48,enter])
add('Bước ngang kéo tay áo',[.36,{a:[.2,0,-.64,0,0],z:-.21}],[.4,{...tug,a:[.2,0,-.64,0,0],b:[-.23,0,-.15,.46,0],z:-.41}],[.38,{a:[.2,0,-.64,0,0],z:-.21}])
style('Thái Cực Quyền',tai)
const float={l:'spear',r:'spear',y:1.085},sink={l:'check',r:'check',y:.89},ball={l:'scoop',r:'ball',turn:.41,z:.19},
part={...bow,l:'fan',r:[-.32,-.385,.796,.04,.54,1.21],turn:-.43},crane={l:'gan',r:'arc',x:-.16,turn:.24,a:[.27,0,-.21,0,0]},
brush={...bow,l:'gan',r:'palm',turn:.33},peng={...bow,l:[.64,.104,.511,.04,1.15,1.57],r:'check',turn:-.38},lu={...bow,x:-.19,l:[.61,.095,-.05,.04,.71,-.86],r:[.025,-.25,.82,.04,.59,-1.25],turn:.52},
ji={...bow,l:[.681,.068,.127,.04,1.29,-1.32],r:[.478,.045,.132,.04,.66,.3,.9],turn:-.19},an={...bow,l:'push',r:'push',turn:0},cloudL={l:[.482,.234,.713,.04,.67,1.37],r:'scoop',z:-.21,turn:-.57},cloudR={r:[.482,.234,.713,.04,.67,1.37],l:'scoop',z:.21,turn:.57}
function slow(n,...states){add(n,...states.map((p,i)=>[i?1.27:1.04,p]))}
slow('Khởi thế',float,sink)
slow('Ôm cầu xoay eo',ball,{l:'ball',r:'scoop',turn:-.42,z:-.2})
slow('Dã mã phân tông',ball,part)
slow('Bạch hạc lượng sí',ball,crane)
slow('Lâu tất ảo bộ',crane,brush)
slow('Vân thủ',cloudL,{l:'ball',r:'tan'},cloudR,{l:'scoop',r:'ball'},cloudL)
slow('Bằng • nâng đỡ',ball,peng)
slow('Lữ • vuốt kéo',peng,lu)
slow('Tễ • ép trước',lu,ji)
slow('Án • đẩy song chưởng',{...bow,x:-.15,l:'frame',r:'frame'},an)
slow('Lãm tước vĩ',peng,lu,ji,sink,an)
slow('Đơn tiên',cloudR,{...horse,l:[.58,.08,.85,.05,.46,.04,1.12],r:[-.29,.095,.993,.46,.64,0,-.83],turn:-.26,look:.63,z:-.16})
slow('Kim kê độc lập',sink,{z:-.29,y:1.1,b:[.24,.78,.22,0,-1.11],l:'gan',r:'arc'})
slow('Hạ thế • rắn trườn',{...horse,l:'wing',r:'out'},{...horse,y:.65,z:.38,bank:-.22,l:[-.14,.28,.934,.06,.54],r:[.421,-.422,.81,.06,.53,-.72],look:.72})
slow('Hải để châm',crane,{l:'side',r:'sweep',lean:.59,nod:-.36,y:.83})
slow('Phiến thông bối',{l:'tan',r:'check'},{...bow,r:[-.014,.723,.58,.06,.52],l:[.834,.14,.44,.05,.34,.15,1.05],turn:-.44})
slow('Thu thế',{l:'wing',r:'wing',y:1.07},sink,{l:'rest',r:'rest',y:1.09})
style('Vịnh Xuân Quyền',wc)
const punch={l:'center',r:'wu',turn:-.12},other={r:'center',l:'wu',turn:.12},bong={l:'bong',r:'wu',turn:.32},tan={l:'tan',r:'wu',turn:-.22},lap={l:'lap',r:'center',turn:.33}
for(const [n,p,q] of [
 ['Nhật tự xung quyền',{l:'wu',r:'hip'},punch],['Than thủ',{l:'lap'},tan],['Bàng thủ',tan,bong],['Phục thủ',tan,{l:'fook'}],
 ['Phách thủ',{l:'wu'},{l:'pak',turn:.25}],['Lạp thủ',{l:'grip'},{l:'lap',turn:.43}],
 ['Canh thủ',{l:'cross'},{l:'gan',r:'wu',turn:-.24}],['Hộ thủ',{l:'spear',r:'hip'},{l:'wu',r:'hip'}],
 ['Song chưởng',{l:'pull',r:'pull'},{l:'palm',r:'push'}],['Phách đả',{l:'fook'},{l:[.425,-.094,.198,.04,.72,.42,.84],r:'center',turn:.19}],
 ['Lạp đả',{l:'grip'},lap],['Than đả',{l:'wu',r:'pull'},{l:[.56,.124,.491,.04,.31,-1.4],r:'center',turn:.17}],
 ['Chỏ ngắn',{r:'pull'},{l:'wu',r:'elbow',turn:.56}],['Chưởng thấp',{l:'fook'},{l:'sweep',r:'wu',turn:-.28}]
])add(n,[.33,p],[.245,q],[.23,q])
add('Liên hoàn quyền',[.2,punch],[.22,other],[.22,punch],[.22,other],[.22,punch])
add('Khuyên thủ • xoay cổ tay',[.39,tan],[.32,{l:[.515,.162,.412,.08,.44,-.54,.78]}],[.31,{l:'fook'}],[.37,{l:'wu',r:'hip'}])
add('Chi sao • vòng lăn đơn',[.45,tan],[.38,bong],[.44,{l:'fook'}],[.38,tan])
add('Chuyển mã đấm thẳng',[.35,{...bong,z:.09}],[.28,{...punch,turn:-.44,z:-.08}],[.35,{r:'bong',l:'wu',turn:-.32}],[.27,{...other,turn:.44,z:.09}])
add('Đá thấp giữ trung tuyến',[.34,{z:.2,a:[.21,.48,-.19,0,-.61]}],[.22,{z:.21,a:[.89,.46,-.2,0,.06],r:'center',l:'wu',lean:-.09}],[.29,{z:.2,a:[.26,.41,-.21,0,-.54]}])
// Prepare independent tracks for the center of mass, rib cage and gaze.
// Offsets live on the authored beats so seeking and baking are deterministic.
const sat=x=>Math.max(0,Math.min(1,x)),cap=(x,m)=>m*Math.tanh(x/m)
function direct(m){
 const id=+m.id.slice(2),K=m.keys,origin=K[0].p
 const daily=id<=15,stance=id>15&&id<=27,boxing=id>=28&&id<=46,
 kick=id>=47&&id<=61,karate=id>=62&&id<=78,judo=id>=79&&id<=90,
 slow=id>=91&&id<=107,wing=id>=108
 const beatTimes=K.map(k=>k.t)
 let clock=0
 for(let i=0;i<K.length;i++){
  const key=K[i],p=key.p,q=K[Math.max(0,i-1)].p
  const home=!i||i===K.length-1
  const d=i?beatTimes[i]-beatTimes[i-1]:0
  const extension=Math.max(p.l[0],p.r[0]),reach=sat((extension-.46)/.34)
  const swing=(p.r[0]-p.l[0])-(origin.r[0]-origin.l[0])
  const foot=Math.max(p.a[1],p.b[1]),high=sat(foot/.88)
  const strikingLeg=p.b[1]>p.a[1]?1:-1
  const stretch=sat((Math.max(p.b[0],p.a[0])-.52)/.64)*high
  const down=sat((origin.y-p.y)/.28),turn=p.turn-(p.base||0)
  const lifted=(p.l[1]+p.r[1])*.5,load=origin.y-p.y
  const handChange=Math.max(...['l','r'].map(k=>Math.hypot(...p[k].slice(0,3).map((x,j)=>x-q[k][j]))))
  const legChange=Math.max(...['a','b'].map(k=>Math.hypot(...p[k].slice(0,3).map((x,j)=>x-q[k][j]))))
  const hit=!home && id!==36 && !(id===43&&i===3) && !(id===28&&i===2) && (
   (boxing && d<=.29 && (handChange>.17||Math.abs(p.turn-q.turn)>.28))||
   (karate && d<=.32 && handChange>.12)||
   (kick && d<=.31 && (foot>.4 && legChange>.32 && (stretch>.25||p.b[1]>1.1||id===61)))||
   (wing && d<=.29 && (handChange>.12||legChange>.34))||
   (judo && d<=.49 && (p.lean>.4||legChange>.75)))
  key.hit=hit
  // Keep fast recoil separate from the next attack. Allow time for changes of facing.
  const minD=Math.max(Math.abs(p.turn-q.turn)/5.5,handChange/4.45,legChange/5.4)
  const factor=id===57&&i===2?1.02:id===41&&i===3?.94:id===36?(i===1?1.28:1):id===56&&i===3?1.15:id===28&&i===2?1.18:id===43&&i===3?1.22:hit?(kick?.81:judo?.86:.79):home&&(boxing||wing||karate)?.68:
    slow?(i===1?1.08:.96):boxing||wing||karate?.9:kick?.91:1
  const hold=K[i-1]?.hit?(boxing||wing?.035:.054):0
  key.hold=hold
  if(i)clock+=Math.max(d*factor,minD,hit?.132:.102)+hold
  key.t=clock
  let nod=0,yaw=0,roll=0
  if(!home){
   if(daily){
    // Greeting, bow, wave, pick-up, recoil, jump and recovery.
    const adjustment=[
     [],[0,.04],[.035,.23],[.028,.12],[.028,-.067],[.07,.08],[-.035,0],
     [-.026,-.045],[.01,.07],[.04,.085],[.04,.25],[-.05,-.085],[.06,.09],
     [-.035,-.08],[.052,.04],[.01,.11]]
    const [lean,n]=adjustment[id]
    p.lean+=lean;nod=n
    if(id===2||id===3)nod*=sat(p.lean/.39)
    if(id===4||id===5||id===13||id===14){p.bank+=.06*Math.sign(swing||1);p.turn+=.09*swing;roll=-.04}
    if(id===10)nod*=sat(p.lean*2)
    if(id===15)nod=p.jump?-.15:p.y<.85?.135:-.076
    if(id===8)roll=.07
   }else if(stance){
    p.lean+=.028+.092*down-.062*high
    p.bank+=p.z*.12;nod=.044+.077*down-.045*high;yaw=.08*turn
   }else if(boxing){
    const low=Math.min(p.l[1],p.r[1])<-.19
    p.lean+=.055*reach+.025*Math.abs(turn)+.06*down
    p.bank+=.056*turn;p.z+=.027*turn
    p.x+=.035*reach
    nod=.05+.077*down+(low?.068:0)-.053*lifted
    if(id===39&&p.lean<0)nod=.13
    yaw=-.083*turn;roll=-.041*turn
   }else if(kick){
    // Counterbalance toward the supporting leg without turning the gaze away.
    p.lean-=.044*high+.054*stretch
    p.bank-=strikingLeg*.077*high
    p.x+=.024*stretch
    nod=.115*high-.097*stretch-.14*Math.max(0,foot-1.2)
    yaw=-.085*turn;roll=.055*strikingLeg*high
   }else if(karate){
    p.lean+=.095*reach+.038*down
    p.bank+=.054*turn;p.x+=.028*reach
    nod=.069+.072*reach-.14*lifted
    yaw=-.076*turn;roll=-.043*turn
   }else if(judo){
    p.lean+=.052*down+.032*reach
    p.bank+=.086*turn-.063*high
    nod=.085+.24*p.lean+.078*high-.17*lifted
    yaw=.115*turn;roll=.058*turn
   }else if(slow){
    p.lean+=.052*reach+.046*down-.035*high
    p.turn+=.12*swing;p.bank+=.095*p.z
    yaw=.33*turn-.13*swing
    nod=.04+.06*down-.22*lifted+.16*p.lean;roll=.052*turn
   }else{
    p.lean+=.024+.073*reach-.115*high
    p.turn+=.095*swing;p.bank+=.036*turn
    p.x+=.034*reach
    nod=.036+.053*reach-.165*lifted+.073*high
    yaw=-.032*turn;roll=-.046*turn
   }
  }
  p.pitch=cap(-p.nod+.31*p.lean+nod+(boxing?.093:wing?.045:0),1.15)
  p.gaze=p.look+(kick?.17:.25)*(p.turn-(p.base||0))+yaw
  p.roll=.44*p.bank+roll
  p.drive=hit?1:0
 }
 m.duration=clock
 m.flow=slow||daily||stance
}
moves.forEach(direct)
// Degrees: thigh elevation, thigh azimuth, femoral rotation, knee flexion,
// ankle extension from square, and supporting toe pivot.
const chamber=[19,8,8,119,36,24],folded=[18,8,54,111,49,78],
 frontHit=[17,0,3,13,59,30],roundHit=[22,-6,78,14,68,112],
 sideHit=[11,-1,76,13,4,133],highArc=[59,3,3,16,26,34],
 lowArc=[-10,2,8,24,50,30],lowFold=[-15,9,6,91,25,22]
const strikes={
 47:[null,chamber,frontHit,chamber,null],
 48:[null,folded,roundHit,folded,null],
 49:[null,[13,4,66,122,14,103],sideHit,[13,4,66,122,14,103],null],
 50:[null,[24,6,4,102,5,25],[6,1,2,15,3,32],chamber,null],
 51:[null,folded,[-16,-3,65,16,61,95],folded,null],
 52:[null,chamber,[42,4,5,14,57,36],chamber,null],
 53:[null,lowFold,[31,10,9,128,38,19],lowFold,null],
 54:[chamber,highArc,lowArc,lowFold],
 55:[chamber,[20,40,17,28,40,29],highArc,[13,-24,0,22,37,30],chamber],
 56:[chamber,[20,-20,4,25,43,25],highArc,[15,44,17,25,31,30],folded],
 57:[folded,[21,-22,65,16,6,119],[22,8,70,68,12,118],folded],
 58:[folded,[-11,0,66,16,61,104],folded,roundHit,folded],
 59:[chamber,frontHit,folded,sideHit,folded],
 60:[[29,9,6,120,37,23],chamber,highArc,[10,4,3,21,44,29],chamber],
 61:[lowFold,[-9,3,6,16,8,31],lowFold],
 126:[lowFold,[-17,4,6,15,9,28],lowFold]
}
function mechanics(m){
 const id=+m.id.slice(2),K=m.keys,plan=strikes[id]
 m.leg=plan?(id===61||id===126?-1:1):0
 const boxer=id>=28&&id<=46,karate=id>=62&&id<=78,wing=id>=108
 let end=0,prev=0
 K.forEach((key,i)=>{
  const p=key.p,mark=plan?.[i-1],last=plan?.[i-2],old=key.t
  const active=mark&&last,hit=active?(mark[3]<36&&mark[0]<52||id===57&&i===3):!plan&&key.hit
  let d=old-prev-key.hold;prev=old
  if(i){
   const before=K[i-1]
   if(plan){
    if(active){
     const angle=Math.abs(mark[3]-last[3])
     d=hit?Math.max(.135,angle/765):Math.max(.177,angle/565)
     if([54,55,56,57,60].includes(id))d+=.046
    }else d=mark?.31:last?.29:Math.min(.24,d)
    if(id===61&&i===2)d=.15
    if(id===59&&i===3)d=.239
   }else if(hit&&(boxer||karate||wing))d=Math.max(.115,(wing?.79:.87)*d)
   else if(before.hit&&(boxer||karate||wing))d=Math.max(.132,.79*d)
   else if(boxer||karate||wing)d*=.93
   if(id===66&&i===2)d+=.022
   if(id===28&&i===2)d+=.026
   if(id===77&&i===2)d+=.02
   key.hold=before.hit?(plan?.066:boxer||wing?.046:.064):0
   key.t=end+=key.hold+d
  }
  key.hit=!!hit
  p.drive=hit?1:0
  p.flight=mark?1:0
  if(mark){
   if(id===61)p.l=frame({l:hit?'check':'guard'}).l
   if(id===59&&i===3)p.l=frame({l:'check'}).l
   p.angles=mark.map(n=>n*Math.PI/180)
   p.y=hit?1.104:1.05
   // The hips open toward the target. The torso counters over the planted foot.
   p.lean=hit?Math.max(-.41,p.lean*.76):p.lean*.67
   p.bank=hit?-.105*m.leg:-.052*m.leg
   p.pitch=hit?.04-.16*mark[0]/50:.105
   p.turn=m.leg*(.12+.87*mark[2]/78)
   p.gaze=.035*m.leg
  }
  const rear=boxer||karate?sat((p.turn+.20)/.78):0
  p.rear=rear
  if(boxer||karate||wing){
   p.y-=.023*rear+.019*p.drive
   p.lean+=.033*p.drive
   p.z-=.064*rear
  }
 })
 m.duration=end
}
moves.forEach(mechanics)
for(const m of moves.slice(90,126)){
 const tai=m.flow
 for(const [i,key] of m.keys.entries()){
  const p=key.p
  p.arc=tai?1:.36
  if(tai&&i===m.keys.length-2&&[93,95,99,100,102,104,106].includes(+m.id.slice(2))){
   key.hit=false;p.drive=.26
  }
 }
}

// Use a short striking phase, brake near contact, then hold the exact contact pose.
function raw(move,time){
 const K=move.keys,t=Math.min(move.duration,Math.max(0,time))
 let i=1;while(i<K.length-1&&K[i].t<t)i++
 const A=K[i-1],D=K[i],dt=D.t-A.t-D.hold,u=sat((t-A.t-D.hold)/dt)
 let f=u*u*(3-2*u)
 if(D.hit)f=u*u*(1.65+u*(.7-1.35*u))
 const p={},mix=(a=0,b=0)=>a+(b-a)*f
 for(const k of new Set([...Object.keys(A.p),...Object.keys(D.p)])){
  if(k==='angles')continue
  const a=A.p[k],b=D.p[k]
  p[k]=Array.isArray(a)?a.map((v,j)=>mix(v,b[j])):mix(a,b)
 }
 // Ease around a curved path, then brake more sharply on contact.
 if(p.arc){
  const arc=Math.sin(Math.PI*u)**2*p.arc
  for(const k of ['l','r']){
   const a=A.p[k],b=D.p[k],d=p[k]
   const distance=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
   const bow=arc*Math.min(.178,distance*.29)*(D.hit?.25:1)
   d[2]+=bow
   d[1]+=bow*(a[0]-b[0])*.86
   d[0]+=bow*(b[1]-a[1])*.61
  }
 }
 for(const k of ['a','b']){
  const a=A.p[k],b=D.p[k]
  if(!a[1]&&!b[1]){
   const dist=Math.hypot(a[0]-b[0],a[2]-b[2])
   let step=u
   if(dist>.015 && ['a','b'].every(j=>!A.p[j][1]&&!D.p[j][1]&&Math.hypot(A.p[j][0]-D.p[j][0],A.p[j][2]-D.p[j][2])>.015)){
    step=Math.max(0,Math.min(1,2*u-(k==='a'?0:1)))
    p[k]=a.map((v,j)=>v+(b[j]-v)*step*step*(3-2*step))
   }
   p[k][1]+=Math.min(.109,.38*dist)*Math.sin(Math.PI*step)**2
  }
 }
 // A swing limb is interpolated in joint space. Lead the lower leg with the knee.
 if(move.leg||move.sequence){
  const a=A.p.angles,b=D.p.angles
  if(a||b){
   const ext=D.hit?sat((u-.10)/.90):u
   const snap=ext*ext*(3-2*ext)
   p.angles=(a||b).map((v,j)=>a&&b?v+(b[j]-v)*(j===3||j===4?snap:j===5?u*(2-u):f):v)
   p.flight=a&&b?1:b?f:1-f
   p.pivot=p.flight*p.angles[5]
  }else p.pivot=0
 }
 // Transfer weight to the planted foot before the free foot is at its apex.
 p.transfer=0
 if(!move.leg && !A.p.a[1] && !A.p.b[1] && !D.p.a[1] && !D.p.b[1]){
  const length=k=>Math.hypot(A.p[k][0]-D.p[k][0],A.p[k][2]-D.p[k][2])
  const both=length('a')>.015&&length('b')>.015
  const gait=both?Math.sin(2*Math.PI*u):Math.sign(length('a')-length('b'))*Math.sin(Math.PI*u)
  p.transfer=gait*Math.sin(Math.PI*u)**.55*sat(Math.max(length('a'),length('b'))/.34)
 }
 p.air=D.p.jump?4*u*(1-u)*D.p.jump:0
 p.beat=Math.sin(Math.PI*u*2)*Math.min(1,.29/dt)
 return p
}
// Drive the pelvis, waist and rib cage in sequence. Preserve the authored
// stance at both ends of each loop and leave the supporting shoe in place.
function torsoMotion(move,p,earlier,later,ease,wind){
 const id=Number(move.id.slice(2)),home=move.keys[0].p,base=p.base||0
 const daily=id<=15,stance=id<=27&&!daily,boxer=id>=28&&id<=46,
 karate=id>=62&&id<=78,judo=id>=79&&id<=90,slow=id>=91&&id<=107
 const yaw=p.turn-base-home.turn
 const reach=(q)=>Math.max(q.l[0],q.r[0])
 const push=reach(p)-reach(home),spread=p.r[0]-p.l[0]-home.r[0]+home.l[0]
 const lift=(p.r[1]+p.l[1]-home.r[1]-home.l[1])*.5
 const sink=home.y-p.y,weight=p.z-home.z
 const raise=cap(p.lean-home.lean,.32),sway=cap(p.bank-home.bank,.31)
 const drive=p.drive,air=p.flight
 let bend=0,bank=0,twist=0,drop=0,shift=0
 if(move.leg){
  // Coil over the supporting thigh, then open the chest opposite the shin.
  const fold=air*(1-drive)
  bend=.105*fold-.174*drive*air+.14*raise
  bank=-move.leg*(.064*fold+.125*drive*air)
  twist=.145*cap(yaw,.93)
  drop=.062*fold
 }else if(daily){
  bend=.49*raise+.115*push-.09*lift
  bank=.48*sway+.105*spread
  twist=.38*cap(yaw,.65)+.14*spread
  drop=.056*sat(sink*6)
  if(id===2||id===10||id===9)bend=.31*raise
  if(id===8)bank=.39*sway
  if(id===15){bend=.42*raise;drop=0}
 }else if(stance){
  bend=.41*raise+.25*sink+.063*push
  bank=.5*sway+.18*weight+.04*spread
  twist=.24*yaw+.09*spread
  drop=.08*sat(sink*5)
 }else if(boxer){
  bend=.54*raise+.33*push+.058*drive-.083*wind
  bank=.51*sway+.093*cap(spread,.54)-.058*p.turnSpeed
  twist=.255*cap(yaw,.85)+.09*spread
  drop=.043*drive+.061*sat(sink*7)
  shift=.047*drive
 }else if(karate){
  bend=.55*raise+.146*drive+.19*push-.095*wind
  bank=.48*sway+.08*spread
  twist=.25*cap(yaw,.88)+.075*spread
  drop=.052*drive;shift=.026*drive
 }else if(judo){
  bend=.46*raise+.18*sink+.18*push
  bank=.58*sway+.16*weight+.105*spread
  twist=.24*cap(yaw,.7)+.086*spread
  drop=.074*sat(sink*5)
 }else if(slow){
  bend=.54*raise+.16*push-.085*lift
  bank=.62*sway+.27*weight+.06*spread
  twist=.33*cap(yaw,.73)+.12*spread
  drop=.058*sat(Math.abs(yaw)*2+Math.abs(weight))
 }else{
  bend=.54*raise+.19*push+.058*drive-.069*wind
  bank=.55*sway+.089*spread
  twist=.34*cap(yaw,.57)+.12*spread
  drop=.035*drive;shift=.035*drive
 }
 const load=(later.turn-earlier.turn)*ease
 const lateral=(later.z-earlier.z)*ease
 const twistGain=cap(twist,.295),tiltGain=cap(bank,.205),leanGain=cap(bend,.26)
 p.x+=shift+.035*cap(spread,.65)-.034*wind
 p.y-=drop
 p.z+=.05*cap(weight,.32)+.024*cap(spread,.76)+.09*lateral
 p.hips+=.61*twistGain+.043*load
 p.turn+=twistGain
 p.lean+=leanGain;p.bank+=tiltGain
 p.pitch+=.27*leanGain-.032*wind
 p.roll+=.31*tiltGain-.03*load
 p.gaze+=.18*twistGain
 // Upper spine rotates farther than the waist, with a slight lag on reversals.
 p.ribBend=cap(.31*raise+.63*leanGain-.051*wind,.21)
 p.ribBank=cap(.28*sway+.62*tiltGain-.10*lateral,.17)
 p.ribTurn=cap(.29*(p.turn-p.hips)+.25*twistGain-.055*load,.19)
}

// Continuous hand circles and weight transfers for DP091–107 and KF05.
function silkMotion(m,t,p){
 const ease=x=>{x=sat(x);return x*x*(3-2*x)}
 const K=m.keys
 let i=1
 while(i<K.length-1&&K[i].t<t)i++
 const A=K[i-1],B=K[i],u=sat((t-A.t)/(B.t-A.t))
 const a=m.actions?.find(a=>t<=a.end+1e-7)
 const id=Number((a?.code||m.id).slice(2)),dir=a?.name.includes('đổi bên')?-1:1
 const v=a?sat((t-a.start)/(a.end-a.start)):t/m.duration
 const bell=Math.sin(Math.PI*v)**2
 const wave=Math.sin(Math.PI*u)**2
 const mix=(x,y,w)=>x+(y-x)*w
 // Cardinal tangents carry the wrists through adjacent poses. Roll
 // under the incoming force, then open up and out on the return arc.
 for(const [k,s] of [['l',-1],['r',1]]){
  const l=A.p[k],r=B.p[k],d=p[k]
  for(let j=0;j<7;j++){
   const before=K[Math.max(0,i-2)].p[k][j],after=K[Math.min(K.length-1,i+1)].p[k][j]
   const inT=i===1?0:.4*(r[j]-before),outT=i===K.length-1?0:.4*(after-l[j])
   d[j]=mix(l[j],r[j],ease(u))+u*(1-u)*((1-u)*inT-u*outT)
  }
  const dx=r[0]-l[0],dy=r[1]-l[1],dz=r[2]-l[2]
  const bow=.39*wave/(1+Math.hypot(dx,dy,dz))
  d[0]+=bow*(dy-.42*dz)
  d[1]-=bow*(dx+.35*dz)
  d[2]+=bow*(.62*dx-.5*dy)
  if(id===96||id===92){
   const cloud=id===96
   const theta=2*Math.PI*(v*(cloud?1.32:.87)-.13)
   const q=s*dir,up=q*Math.sin(theta),across=q*Math.cos(theta)
   const w=ease(v/.205)*ease((1-v)/.215)
   const goal=[.524+.106*across+.055*up,-.107+(cloud?.355:.298)*up,
    (cloud?.312:.24)+(cloud?.389:.28)*across,.065,.61+.24*up,1.26*up,.34+.19*up]
   for(let j=0;j<7;j++)d[j]=mix(d[j],goal[j],w)
  }
  d[2]+=.108*ease((d[1]-.39)/.29)
  d[0]+=.078*ease((d[1]+.12)/.22)*ease((.36-d[2])/.2);d[3]=sat(d[3])
 }
 const roll=dir*Math.sin(2*Math.PI*v)*bell
 p.hips+=.217*roll;p.turn+=.166*roll;p.gaze+=.123*roll
 p.y-=.048*bell;p.x-=.092*roll;p.bank+=.032*roll
 p.lean-=.054*roll;p.pitch-=.023*roll
 p.transfer=0
 if(a){
  // Foot anchors are in world space. Move just the unloaded foot, along
  // a crescent, then pour the weight onto the new support.
  const {from,to,side,arc,lift}=a.stepPath
  const swing=side<0?'a':'b',support=side<0?'b':'a'
  const rise=lift>.5,land=from[swing][1]>.5
  const q=rise?ease((v-.37)/.63):land?ease(v/.64):ease((v-.22)/.56),bow=Math.sin(Math.PI*q)
  p[support]=from[support].slice()
  p[swing]=from[swing].map((n,j)=>mix(n,to[swing][j],q))
  p[swing][0]+=arc[0]*bow
  p[swing][2]+=arc[1]*bow
  p[swing][1]+=(rise||land?0:lift)*bow*bow
  if(side)p[swing][4]-=.23*bow
  const balance=rise?ease(v/.64):land?ease((1-v)/.62):side?ease(v/.33)*ease((1-v)/.33):0
  const center=(j,delta)=>mix((p.a[j]+p.b[j])*.5+delta,p[support][j],balance*.83)
  p.x=center(0,p.x*.47);p.z=center(2,p.z*.46)
  p.bank-=side*.054*balance
 }else{
  // In single clips stagger the two foot changes, even if the authored
  // stance changes both ankle targets together.
  const moving=['a','b'].filter(k=>A.p[k].some((x,j)=>Math.abs(x-B.p[k][j])>.001))
  for(const [j,k] of moving.entries()){
   const start=A.p[k],end=B.p[k],s=k==='a'?-1:1
   const f=moving.length===2?sat(2*u-j):u
   const q=ease((f-.145)/.71),wave=Math.sin(Math.PI*q)
   const dist=Math.hypot(start[0]-end[0],start[2]-end[2])
   const radius=Math.min(.145,.42*dist)
   const foot=p[k]=start.map((n,j)=>mix(n,end[j],q))
   foot[0]+=radius*.65*wave;foot[2]+=s*radius*wave
   foot[1]+=.085*wave*wave;foot[4]-=.14*wave
   const w=.64*ease(f/.36)*ease((1-f)/.36)
   const support=j===0?A.p[k==='a'?'b':'a']:B.p[k==='a'?'b':'a']
   p.x=mix(p.x,support[0],w);p.z=mix(p.z,support[2],w)
  }
 }
}
export function sample(move,time){
 const t=Math.max(0,Math.min(move.duration,time)),p=raw(move,t)
 // The eyes seek the next mark first. The pelvis leads, then the shoulders,
 // then the head settles. Filter only the axial chain, never a planted foot.
 const win=move.flow?.118:.043
 const earlier=raw(move,t-win),later=raw(move,t+win)
 const ease=sat(t/(win*1.65))*sat((move.duration-t)/(win*1.65))
 const follow=(k,a,b)=>p[k]+ease*(a*(earlier[k]-p[k])+b*(later[k]-p[k]))
 const base=p.base||0
 p.hips=base+(move.leg?.79:.64)*(follow('turn',.04,.73)-base)
 const breath=Math.sin(Math.PI*t/move.duration)**2
 const rhythm=2*Math.PI*(Math.max(1,Math.round(move.duration/3.45))*t/move.duration)
 p.x=follow('x',.1,.48);p.z=follow('z',.08,.49)
 p.y=follow('y',.16,.38)+.006*breath*Math.sin(rhythm)
 p.turn=follow('turn',.10,.29)
 p.lean=follow('lean',.23,.32)+.012*breath*Math.sin(rhythm-.48)
 // Wind the ribs over the pelvis on entry. Brake as the hip catches up.
 const wind=(later.drive-earlier.drive)*ease
 p.lean-=.062*wind
 
 p.y-=.033*Math.max(0,wind)
 p.bank-=.034*wind*(p.turn-base)
 p.bank=follow('bank',.24,.28)
 p.pitch=follow('pitch',.55,.12)+.021*breath*Math.sin(rhythm-.91)
 p.roll=follow('roll',.59,.1)
 p.gaze=follow('gaze',.06,.58)
 p.inertia=ease*((later.lean-earlier.lean)*.25+(later.y-earlier.y)*.27)
 p.turnSpeed=ease*(later.turn-earlier.turn)
 p.pitch+=.042*wind-p.inertia
 p.roll-=.066*p.turnSpeed
 torsoMotion(move,p,earlier,later,ease,wind)
 if(/^DP(0?9[1-9]|10[0-7])$/.test(move.id))silkMotion(move,t,p)
 p.beat=.24*p.beat+1.36*p.inertia
 return p
}
export function rig(T,fast=false,sharpEyes=true){
 const actor=createActor(T,{name:'DriftPlus',sharpEyes}),{parts,sides}=actor,{body,head,neck,shirt,pelvis,hair}=parts
 const V=(...x)=>new T.Vector3(...x),Y=V(0,1,0),offset=body.position.clone(),clamp=(v,m,M)=>Math.min(M,Math.max(m,v))
 const spin=(v,a)=>v.applyAxisAngle(Y,a)
 const span=(obj,a,b)=>{const d=b.clone().sub(a);obj.position.copy(a);obj.scale.y=d.length();if(obj===neck){obj.quaternion.setFromUnitVectors(Y,d.normalize());return}obj.quaternion.setFromUnitVectors(V(0,-1,0),d.normalize()).multiply(new T.Quaternion(1,0,0,0))}
 function hinge(a,b,len,pole){
  const d=b.clone().sub(a),L=d.length();d.normalize()
  pole.addScaledVector(d,-pole.dot(d)).normalize()
  return a.clone().lerp(b,.5).addScaledVector(pole,Math.sqrt(Math.max(.00001,len*len-L*L*.25)))
 }
 for(const side of sides)side.hand.scale.multiplyScalar(1.08)
 const locks=hair.children.filter(o=>o.isGroup)
 // Split the torso at a local waist pivot. Nine linear basis shapes encode
 // the exact weighted rotation in the GLB and in the custom toon shader mesh.
 const waist=.265
 const geo=shirt.geometry,source=geo.attributes.position.array.slice(),normal=geo.attributes.normal.array.slice()
 const blend=new Float32Array(source.length/3)
 for(let i=0;i<blend.length;i++){
  const u=sat((source[3*i+1]-offset.y-.045)/.505)
  blend[i]=u*u*(3-2*u)
 }
 function torsoBasis(column,row){
  const pos=new Float32Array(source.length),norm=new Float32Array(source.length)
  for(let i=0;i<blend.length;i++){
   const k=i*3+column
   pos[i*3+row]=blend[i]*(source[k]-(column===1?offset.y+waist:0))
   norm[i*3+row]=blend[i]*normal[k]
  }
  return {pos,norm}
 }
 function curveShirt(lower,upper){
  const turn=lower.clone().invert().multiply(upper)
  const e=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(turn)).elements
  e[0]--;e[4]--;e[8]--
  if(!fast){
   const output=geo.attributes.position.array,norms=geo.attributes.normal.array
   for(let i=0,j=0;i<blend.length;i++,j+=3){
    const w=blend[i],x=source[j],y=source[j+1]-offset.y-waist,z=source[j+2]
    for(let r=0;r<3;r++){
     output[j+r]=source[j+r]+w*(e[r]*x+e[r+3]*y+e[r+6]*z)
     norms[j+r]=normal[j+r]+w*(e[r]*normal[j]+e[r+3]*normal[j+1]+e[r+6]*normal[j+2])
    }
   }
   geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true
  }
  return e
 }
 // The 64-column shirt shares its seam. Two adjacent columns interpolate
 // between each pair of controls. Gather fabric toward the waist as it rises.
 const sectors=32,hemCount=sectors*2
 const rays=Array.from({length:sectors},(_,n)=>{
  const i=n*6,x=source[i],y=source[i+1]-offset.y,z=source[i+2]
  const d=-.095/Math.hypot(x,z)
  return {x,y,z,dx:x*d,dz:z*d}
 })
 const gather=source.map((v,k)=>{
  const i=Math.floor(k/3),j=i*3,r=rays[Math.floor(i%65/2)%sectors]
  const falloff=sat((.555+offset.y-source[j+1])/(.555-r.y))
  return falloff*(k%3===1?1:k%3===0?r.dx:r.dz)
 })
 const widen=source.map((v,k)=>{
  const i=Math.floor(k/3),j=i*3
  const w=sat((.158+offset.y-source[j+1])/.29)
  return k%3===1?0:w*v/Math.hypot(source[j],source[j+2])
 })
 function hemBasis(n){
  const pos=(n<sectors?gather:widen).map((x,k)=>{
   const d=Math.abs(Math.floor(k/3)%65-2*(n%sectors))
   return x*Math.max(0,1-Math.min(d,64-d)/2)
  })
  return {pos,norm:new Float32Array(pos.length)}
 }
 function fitHem({p,joints,hip}){
  const inv=shirt.quaternion.clone().invert()
  const local=v=>v.clone().sub(hip).applyQuaternion(inv)
  const lift=new Float32Array(sectors),flare=new Float32Array(sectors)
  // Sweep tapered capsules along both thighs and shins. Solve for the
  // upper exit of each hem ray, with a soft shoulder near tangency.
  function sweep(a,b,r0,r1){
   for(let j=0;j<=14;j++){
    const f=j/14,x=a.x+f*(b.x-a.x),y=a.y+f*(b.y-a.y),z=a.z+f*(b.z-a.z)
    const radius=r0+(r1-r0)*f
    if(y+radius<-.17||x*x+z*z>.46**2)continue
    for(let n=0;n<sectors;n++){
     const r=rays[n],X=x-r.x,Y=y-r.y,Z=z-r.z
     const dot=(x*r.x+z*r.z)/Math.hypot(r.x,r.z)
     const side=x*x+z*z-dot*dot
     if(side<radius*radius && y<.15){
      for(let h=0;h<=6;h++){
       const j=n*6+195*h,dy=y-source[j+1]+offset.y
       const space=radius*radius-side-dy*dy
       if(space<=0)continue
       const need=dot+Math.sqrt(space)-Math.hypot(source[j],source[j+2])
       const w=sat((.158+offset.y-source[j+1])/.29)
       flare[n]=Math.max(flare[n],need/Math.max(.26,w))
      }
     }
     const t=(X*r.dx+Y+Z*r.dz)/(1+.095**2)
     const d2=X*X+Y*Y+Z*Z-t*t*(1+.095**2)
     if(d2>=(radius+.018)**2)continue
     const u=sat((radius+.018-Math.sqrt(Math.max(0,d2)))/.018)
     const h=t+Math.sqrt(Math.max(0,radius*radius-d2)/1.009)+.015
     const load=sat((b.y-a.y+.47)/.19)
     lift[n]=Math.max(lift[n],h*u*u*(3-2*u)*load)
    }
   }
  }
  for(const j of joints){
   const k=local(j.k)
   sweep(local(j.a),k,.13,.116)
   sweep(k,local(j.b),.112,.09)
  }
  // Spread tension into neighboring panels without moving the collar.
  const heights=lift.map((h,i)=>{
   for(let d=-6;d<=6;d++)h=Math.max(h,lift[(i+d+sectors)%sectors]-.023*Math.abs(d)**1.54)
   return Math.min(.59,h)
  })
  p.fabric=curveShirt(shirt.quaternion,body.quaternion)
  const widths=flare.map((v,i)=>{
   for(let d=-3;d<=3;d++)v=Math.max(v,flare[(i+d+sectors)%sectors]-.016*Math.abs(d)**1.5)
   return Math.min(.134,v)*sat((.27-heights[i])/.17)
  })
  p.fabric.push(...heights,...widths)
  if(!fast){
   const out=geo.attributes.position.array
   for(let i=0;i<blend.length;i++){
    const col=i%65,n=(col>>1)%sectors
    const w=col%2?(heights[n]+heights[(n+1)%sectors])*.5:heights[n]
    const f=col%2?(widths[n]+widths[(n+1)%sectors])*.5:widths[n]
    for(let k=i*3;k<i*3+3;k++)out[k]+=w*gather[k]+f*widen[k]
   }
  }
 }
 function pose(move,t,prepared){
  const p=prepared??sample(move,t),base=p.base||0,hip=V(p.x,p.y,p.z)
  const tilt=move.leg*.104*p.flight+.031*p.transfer
  if(p.transfer){
   const stride=move.keys[0].p.a[0]-move.keys[0].p.b[0]
   hip.z+=.131*p.transfer
   hip.x-=.096*p.transfer*stride
   hip.y-=.035*p.transfer*p.transfer
   p.bank+=.063*p.transfer
  }
  const pelvicQ=new T.Quaternion().setFromEuler(new T.Euler(-tilt,p.hips,-p.lean*.19,'YXZ'))
  const feet=sides.map(({s,shoe})=>{
   let [x,h,z,yaw,roll]=s<0?p.a:p.b
   const pivotLeg=move.leg===-s
   const rear=s===1?p.rear:0
   const pivot=pivotLeg?(p.pivot||0)*move.leg:.76*rear
   // Lock the ball of the shoe while the heel turns. Preserve the horizontal
   // projection of the same contact patch even when the foot is pitched.
   const orig=move.keys[0].p[s<0?'a':'b'][3]
   const bearing=pivotLeg?-orig+pivot:-yaw+pivot
   const toe=.117
   if(pivotLeg||rear){
    const angle=pivotLeg?-orig:-yaw
    const ref=spin(V(toe,0,0),angle)
    roll-=.31*rear+(pivotLeg?.15*Math.sin(Math.min(Math.PI,Math.abs(pivot)*1.35)):0)
    const shift=ref.sub(spin(V(toe*Math.cos(roll)+.085*Math.sin(roll),0,0),bearing))
    x+=shift.x;z+=shift.z
   }
   const c=Math.cos(roll),sn=Math.sin(roll)
   const floor=Math.max(.043*c-.057*sn+Math.hypot(.167*sn,.042*c),.019*c-.067*sn+Math.hypot(.156*sn,.059*c),-.021*c+.012*sn+Math.hypot(.094*sn,.087*c))
   shoe.position.set(x,h+floor,z);shoe.rotation.set(0,bearing,roll,'YXZ')
   const joint=V(0,0,s*.109).applyQuaternion(pelvicQ)
   return {joint,h,yaw:-bearing,floor,x,z}
  })
  if(move.leg){
   const support=feet[move.leg===1?0:1],weight=p.flight*(1-(p.tuck||0))
   // Counter the torso and the mass of the extended leg on opposite sides of the foot.
   hip.x+=(support.x-.28*p.lean-.078-.064*p.drive-hip.x)*weight
   hip.z+=(support.z-.33*p.bank-.05*move.leg-hip.z)*weight
  }
  for(let i=0;i<2;i++){
   const {joint,h,x,z,floor}=feet[i]
   const free=sides[i].s===move.leg?sat(p.flight*4):0
   const dx=x-hip.x-joint.x,dz=z-hip.z-joint.z
   const reach=h+floor-joint.y+Math.sqrt(Math.max(0,1.061**2-dx*dx-dz*dz))
   const diff=hip.y-reach
   hip.y-=.5*(diff+Math.hypot(diff,.018))*(1-free)
  }
  hip.y=p.floorY??Math.max(.51,hip.y)
  parts.hero.position.y=p.air
  const lower=new T.Quaternion().setFromEuler(new T.Euler(p.bank-.58*p.ribBank,base,-p.lean+.58*p.ribBend,'YZX'))
  lower.multiply(new T.Quaternion().setFromAxisAngle(Y,p.turn-base-p.ribTurn))
  body.rotation.set(p.bank+p.ribBank,base,-p.lean-p.ribBend,'YZX');body.rotateY(p.turn-base+.56*p.ribTurn)
  const waistPivot=V(0,waist,0).applyQuaternion(lower).add(hip)
  body.position.copy(waistPivot).sub(V(0,waist,0).applyQuaternion(body.quaternion))
  const at=(x,y,z)=>V(x,y,z).applyQuaternion(body.quaternion).add(body.position)
  shirt.quaternion.copy(lower);shirt.position.copy(hip).sub(offset.clone().applyQuaternion(lower))
  pelvis.position.copy(hip);pelvis.position.y-=.014;pelvis.quaternion.copy(pelvicQ)
  const chest=at(0,.663,0)
  const neckRoot=at(0,.774,0)
  const lookDelta=cap(p.gaze-p.turn,1.47)
  const gaze=p.turn+lookDelta
  const pitch=p.floorPitch??clamp(p.pitch,-.54,1.04)
  const neckTilt=p.floorNeck??(.46*p.lean+.32*pitch+.055)
  const cervical=spin(V(Math.sin(neckTilt),Math.cos(neckTilt),.48*p.bank),base).setLength(.428)
  head.position.copy(neckRoot).add(cervical)
  head.rotation.set(pitch,Math.PI/2+gaze,p.roll,'YXZ')
  span(neck,at(0,.68,0),head.position.clone().addScaledVector(cervical,-.68))
  hair.rotation.x=-.055*p.beat;hair.rotation.z=-.089*p.turnSpeed+.016*Math.sin(t*5)*Math.sin(Math.PI*t/move.duration)
  locks.forEach((o,i)=>{o.rotation.x=.042*p.beat*Math.sin(i*.8);o.rotation.z=.034*p.beat*Math.cos(i)})
  const joints=[]
  sides.forEach(({s,thigh,shin,shoe,upper,lower,hand,flex},i)=>{
   const {joint,h,yaw}=feet[i],a=joint.add(hip),b=shoe.position
   const line=b.clone().sub(a)
   if(line.length()>1.066)b.copy(a).add(line.setLength(1.066))
   const toeAngle=Math.atan2(Math.sin(-yaw-base),Math.cos(-yaw-base))
   const width=spin(b.clone().sub(hip),-base).z*s
   // Positive rotation about Y points the forward axis toward negative Z.
   // Fan both knees outward in a wide stance, and track the pivoting foot.
   const turnOut=sat((width-.18)/.38)
   const ang=base+.78*toeAngle+.11*(p.hips-base)-s*(.045+.56*turnOut)
   const legAxis=V(0,-1,0)
   const pole=spin(V(1,0,0),ang).applyQuaternion(new T.Quaternion().setFromUnitVectors(legAxis,b.clone().sub(a).normalize()))
   let k=hinge(a,b,.535,pole)
   if(s===move.leg&&p.flight>0){
    const [lift,az,twist,flex,point]=p.angles
    const cs=Math.cos(lift),sn=Math.sin(lift)
    const femur=spin(V(cs,sn,0),-s*az)
    const down=spin(V(sn,-cs,0),-s*az).multiplyScalar(Math.cos(twist)).addScaledVector(spin(V(0,0,s),-s*az),Math.sin(twist))
    const calf=femur.clone().multiplyScalar(Math.cos(flex)).addScaledVector(down,Math.sin(flex))
    const blend=p.flight
    const dir=femur.clone().add(calf).normalize()
    const bent=femur.clone().sub(calf).normalize()
    const target=a.clone().addScaledVector(femur,.535).addScaledVector(calf,.535)
    if(blend>=.999999){
     k=a.clone().addScaledVector(femur,.535);b.copy(target)
    }else{
     const start=move.keys[0].p[s===1?'b':'a']
     const floor=V(start[0],.085,start[2])
     b.copy(floor).lerp(target,blend)
     b.y+=.07*Math.sin(blend*Math.PI)
     const ray=b.clone().sub(a)
     if(ray.length()>1.064)b.copy(a).add(ray.setLength(1.064))
     ray.normalize()
     const initial=spin(V(1,0,0),ang).applyQuaternion(new T.Quaternion().setFromUnitVectors(legAxis,ray))
     const end=bent.applyQuaternion(new T.Quaternion().setFromUnitVectors(dir,ray))
     k=hinge(a,b,.535,initial.lerp(end,blend))
    }
    // Foot orientation follows the shin and the flexion plane, not the world.
    const forward=femur.clone().multiplyScalar(Math.sin(flex)).addScaledVector(down,-Math.cos(flex))
    const up=calf.clone().negate()
    const basis=new T.Matrix4().makeBasis(forward,up,forward.clone().cross(up))
    const footQ=new T.Quaternion().setFromRotationMatrix(basis).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),-point))
    shoe.quaternion.setFromAxisAngle(Y,-move.keys[0].p[s===1?'b':'a'][3]).slerp(footQ,blend)
   }
   span(thigh,a,k);span(shin,k,b)
   const [x,y,z,g,flare,twist,bend]=s<0?p.l:p.r
   const reach=sat((x-.49)/.30)
   const shoulder=at(.036*reach,.663+.026*reach+.059*Math.max(0,y),.224*s)
   let target=spin(V(x+.19*s*Math.sin(p.turn-base)+.036*reach,y,z*s),base).add(chest)
   const sep=target.clone().sub(head.position)
   if(sep.length()<.54)target.copy(head.position).add(sep.setLength(.54))
   let d=target.sub(shoulder),L=Math.max(.27,d.length()),requested=L
   // Ease into extension without locking the elbow at the IK boundary.
   if(L>.756)L=.756+.054*Math.tanh((L-.756)/.054)
   if(p.drive>0&&x>.72&&g>.85)L+=sat((x-.72)/.061)*p.drive*(.806-L)
   if(p.arc&&p.arc<1){
    const reach=sat((requested-.73)/.08)
    L+=reach*(.812-L)
   }
   d.normalize();const w=shoulder.clone().addScaledVector(d,L)
   let elbowPole=spin(V(-Math.cos(flare*.72),0,s*Math.sin(flare*.72)),base+.24*(p.turn-base))
   elbowPole.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,-1,0),d))
   const e=hinge(shoulder,w,.4065,elbowPole)
   // Lead with the lower forearm. Lift the other wrist clear, then
   // close it over the first. Local directions preserve both segment lengths.
   let fold=0
   if(p.fold){
    const ease=x=>{const u=sat(x);return u*u*(3-2*u)}
    const high=s===1
    const lift=ease(p.fold/.55)
    fold=ease((p.fold-(high?.35:.135))/(high?.65:.69))
    const arm=high?V(.303,-.225,.129):V(.236,-.322,-.082)
    const fore=high?V(-.002,.091,-.396):V(-.006,-.022,.4)
    const open=high?V(.31,.206,.082):V(.38,-.19,-.079)
    const lead=high?V(.196,-.295,.208):V(.165,-.346,-.13)
    const local=(v)=>v.applyQuaternion(body.quaternion).setLength(.4065)
    const first=e.clone().sub(shoulder).lerp(local(lead.lerp(arm,fold)),lift).setLength(.4065)
    const second=w.clone().sub(e).lerp(local(open.lerp(fore,fold)),lift).setLength(.4065)
    e.copy(shoulder).add(first)
    w.copy(e).add(second)
   }
   span(upper,shoulder,e);span(lower,e,w)
   hand.position.copy(w)
   const axis=w.clone().sub(e).normalize()
   // Keep palm in the forearm plane, then rotate it for the requested grip.
   const restAxis=V(0,-1,0)
   let orient=new T.Quaternion().setFromUnitVectors(restAxis,axis)
   if(p.arc||p.airTurn){
    // Route through a forward axis to avoid the 180-degree flip when
    // the forearm points vertically up during a guard change.
    const bridge=V(.95,-.312,s*.08).normalize()
    orient.setFromUnitVectors(bridge,axis).multiply(new T.Quaternion().setFromUnitVectors(restAxis,bridge))
    lower.quaternion.copy(orient).multiply(new T.Quaternion(1,0,0,0))
   }
   const right=V(1,0,0).applyAxisAngle(Y,base).applyQuaternion(orient)
   const down=axis.negate(),out=right.clone().cross(down)
   hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,down,out))
   hand.rotateY(s*twist);hand.rotateZ(cap(bend,1.17))
   if(fold){
    const thumb=V(0,1,0).applyQuaternion(body.quaternion)
    const back=thumb.clone().cross(down).normalize()
    thumb.crossVectors(down,back)
    const palm=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(thumb,down,back))
    palm.multiply(new T.Quaternion().setFromAxisAngle(Y,s*(s===1?.06:.08)))
    palm.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),s===1?.105:-.1))
    hand.quaternion.slerp(palm,fold)
   }
   if(!fast&&hand.userData.g!==g){flex(g,.1*(1-g));hand.userData.g=g}
   joints.push({a,k,b,shoulder,e,w,h,plant:feet[i]})
  })
  const id=Number(move.id.slice(2)),calm=id>=91&&id<=107
  const focus=id>=28&&!calm?.37+.52*p.drive+.31*p.flight:0
  const thought=id===12?sat(p.fold):0
  actor.express(t,{length:move.duration,focus,soft:calm?.41:thought*.86,
   yaw:1.42*(p.gaze-p.turn)+p.turnSpeed*.9+.38*thought,
   vertical:-1.76*p.pitch+.29*p.flight-.3*thought,
   surprise:id===11?sat((1.11-p.y)*7):0})
  fitHem({hip,joints,p})
  return {hip,joints,p}
 }
 return {...actor,apply:pose,torsoBasis,hemCount,hemBasis,fitHem}
}
