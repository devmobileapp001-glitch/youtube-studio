// 2026-12-13 | If Kungfu | V13 | Study of lighting and proportions at JjM6StimdM4 00:39
import fs from 'node:fs'
const ink='#130e20'
const path=(d,f='none',w=0,c=ink)=>`<path d="${d}" fill="${f}" stroke-width="${w}" stroke="${c}"/>`
const L=(d,w,c)=>path(d,'none',w,c)
const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`
const defs=`<defs>
<filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4.1"/></filter>
<filter id="soft" x="-10%" width="120%"><feGaussianBlur stdDeviation=".45"/></filter>
<radialGradient id="h" cx=".28" cy=".27" r=".75"><stop stop-color="#e7d5d0"/><stop offset=".46" stop-color="#dacdce"/><stop offset=".87" stop-color="#c0becd"/><stop offset="1" stop-color="#bab8c8"/></radialGradient>
<linearGradient id="body"><stop stop-color="#c8bfce"/><stop offset=".24" stop-color="#e6d5d0"/><stop offset=".8" stop-color="#bcbacd"/><stop offset="1" stop-color="#9693af"/></linearGradient>
<linearGradient id="bottom" x2="0" y2="1"><stop stop-color="#352844" stop-opacity="0"/><stop offset="1" stop-color="#20172f" stop-opacity=".26"/></linearGradient>
<linearGradient id="g" x2=".1" y2="1"><stop stop-color="#131822"/><stop offset=".68" stop-color="#433932"/><stop offset="1" stop-color="#211a24"/></linearGradient>
<linearGradient id="red" x2=".83" y2=".39"><stop stop-color="#fe7642"/><stop offset=".5" stop-color="#cc3828"/><stop offset="1" stop-color="#942033"/></linearGradient>
<radialGradient id="v" r=".68"><stop offset=".35" stop-color="#0b0716" stop-opacity="0"/><stop offset="1" stop-color="#0b0716" stop-opacity=".58"/></radialGradient>
</defs>`
const bg='<g filter="url(#blur)">'+path('M-40 -40H850V500H-40Z','url(#g)')+
path('M-20 -10H530L472 395L240 422L258 213L111 156L146 375L31 380Z','#473f39')+
path('M-40 0H75L34 111L26 363L-50 383ZM66 5L52 87L192 68L233 90L250 189L207 148L240 378L200 381L190 310L145 302L130 161L81 130Z','#211d25')+
path('M14 64L44 -7H290L282 200L232 151L206 153L209 199L138 166L144 380L38 371L42 105Z','#66584e')+
L('M58 70L113 54L132 86L162 76L156 49L204 96M79 138L93 304M254 42L244 102M313 -5L303 163M436 53L471 5',11,'#2c2631')+
path('M489 281L519 -30L813 -24V163L649 188L581 220L516 218Z','#192533')+
path('M522 188L665 25L803 -15L638 181Z','#303c46')+
path('M497 219L820 159V386L464 401Z','#3b3431')+
Array.from({length:15},(_,j)=>L('M'+(506+21*j)+' '+(220-4*j)+'l12 167',2.5,'#181523')).join('')+
L('M-25 420L846 392M-20 449L820 423',21,'#2e2328')+
[[663,326,4],[554,267,3],[755,322,4],[271,288,3],[203,365,2],[536,122,3],[151,422,4]].map(([x,y,a])=>oval(x,y,a,a,'#a79069')).join('')+'</g>'+path('M0 0H800V450H0Z','url(#v)')
const body=path('M347 290Q360 318 348 324C331 333 305 332 283 351C263 383 272 426 268 465H298L315 390Q334 430 334 462H450Q447 418 462 375Q475 407 492 429L455 463H506Q532 451 527 432L512 385L504 363L487 339Q483 334 453 330Q424 325 419 315L416 292Z','url(#body)',6)+
path('M354 301L413 302L416 313Q386 318 356 311Z','#9993ae')+
path('M451 335L463 339L458 363L467 385L460 381Q445 416 447 460H429L434 398Z','#958fac')+
path('M300 442L313 392L309 375L297 423L288 449H299ZM516 442L508 397L513 397L525 435L507 455L481 454Z','#8d89a6')+
path('M273 411Q271 378 286 354Q299 341 316 338Q285 354 281 382ZM418 315Q432 331 464 334L454 337Q418 329 418 315Z','#ffa95c')+
L('M308 345Q304 353 315 390M461 358L466 381',4)+
L('M277 382Q281 354 306 344M354 303Q361 325 347 326M469 450L492 432',2.8,'#f2af69')+L('M334 340Q350 339 363 346M380 346Q392 339 416 341M367 372L368 406M320 386Q338 409 361 396M377 396Q404 410 429 386M276 401Q286 394 292 379M294 406Q296 424 291 440M411 416L428 421M410 427L427 432M336 419L342 416M486 368L499 382M489 413L498 424',1.9,'#87829b')+
path('M465 380Q484 379 504 364L515 385Q504 399 475 404Z','#565061',3.5)+L('M471 383Q491 381 504 369M478 399Q496 396 511 383',2.2,'#988c87')+L('M479 385L482 393M487 382L491 390M495 379L499 386',2.8,'#ada095')+path('M507 377L525 382L541 393L533 397L510 385Z','#241932',3)+oval(511,376,7,6,ink)+oval(511,376,4,3,'#936d56')+path('M265 389H532V465H265Z','url(#bottom)')
const orb='M377 117C430 116 476 157 477 210C479 264 435 306 382 306C328 308 286 265 286 213C286 161 328 119 377 117Z'
const face=path(orb,'url(#h)')+
path('M445 140C490 237 408 323 313 277C352 319 434 317 466 257Q494 196 445 140Z','#9a95b3')+
L('M299 254C269 181 325 121 379 121',2.8,'#f4ab65')+path(orb,'none',5.8)+
L('M313 179Q326 175 340 178M371 176Q387 171 404 173',5.8)+oval(328,207,8.7,11.7,ink)+oval(389,202.5,10.5,12.3,ink)+
L('M317 196L337 198M377 196L401 190',5)+path('M328 199L334 200Q334 207 328 199M387 196L395 194Q393 202 387 196','#ecdfdc')+L('M347 241Q361 252 376 239',4.8)
const curl=L('M379 118C378 85 359 78 348 92C336 109 352 116 363 106',10.5)+L('M379 118C378 85 359 78 348 92C336 109 352 116 363 106',5,'#22192d')
const hair=path('M290 185L272 164L282 165Q253 142 258 115Q271 127 303 119Q282 114 275 89Q304 102 335 88Q357 78 380 91Q370 76 354 69Q391 65 409 97Q435 86 450 103L435 105Q469 117 476 152L458 141L472 177Q443 143 415 141L423 153L379 135Q357 151 313 153L327 141Q302 155 290 185Z','url(#red)',5)+path('M284 160L306 132L289 141L321 120Q344 112 353 100L342 117L377 112L360 128Q396 120 414 130L407 120L448 136L444 124L461 146L456 141L466 166Q441 141 411 138L418 148L379 132L323 150L337 137Q309 143 290 179Z','#651932')+L('M266 126Q285 137 305 125M284 96Q305 110 333 94M361 73Q380 73 393 88',3.6,'#ff9e54')+L('M325 108Q349 95 369 102M392 101L407 116M365 118L348 129',2.2,'#891b29')
for(const [name,style] of [['study',curl+face],['reed',face+hair]]){
 let art='<g stroke-linecap="round" stroke-linejoin="round">'+body+style+'</g>'
 let svg=s=>'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 800 450"><metadata>2026-12-13 | If Kungfu V13 | JjM6StimdM4 00:39 | SVG study</metadata>'+defs+s+'</svg>'
 fs.writeFileSync(name+'.svg',svg(bg+'<g filter="url(#soft)">'+art+'</g>'))
 if(name==='reed')fs.writeFileSync('character.svg',svg(art).replace(path('M265 389H532V465H265Z','url(#bottom)'),'')) 
}
