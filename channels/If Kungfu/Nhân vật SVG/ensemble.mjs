// 2026-12-14 | If Kungfu | SVG cast extension | portraits, costumes and skin
// Hair base, shade, sheen / jacket, shadow / pants, highlight, shadow / trim / iris
const entries=[
'Yuna .94 1 241d39 100e23 61548e a62249 581737 272139 554664 151126 ffc15b 2a9186 1 crane 1 0 1 1',
'Atlas 1.17 1.02 302034 171022 725063 1c5967 0e2a41 323444 56576a 171929 ed9853 ac6730 5 fade 0 1 0 -1',
'Suri .93 .96 562432 2a1228 ab5051 e68023 9d362c 372849 775376 1a1530 82e0d3 998133 3 puffs 1 2 2 2',
'Bao 1.12 .95 d9d6cb 82788c fff6df 465977 212e51 54455c 978296 30263f c1ecec 54677b 2 sage 0 3 1 1',
'Nova .9 1 0b6475 123148 4dd8c6 302552 1d1835 233e54 52798b 132039 70f5ed 5b9cc9 0 bob 1 4 0 -1',
'Diego 1.04 1.01 582c2a 301623 b25d39 b53d29 672336 364454 6b7889 1b2339 f8ce81 668935 3 wave 0 0 2 2',
'Asha .96 1.01 21192a 120e22 61465c 326554 163237 673149 9d5368 361a36 ffd278 b5792f 4 braid 1 3 1 0',
'Jett 1 .99 edebf6 8588ac fffafe 26498b 18254b 22253e 565e86 101328 ff7453 299eae 1 crest 0 4 0 1',
'Greta .99 .95 a3a1b1 605769 fff3dd 674376 362543 33374b 676886 191e38 ffbb91 638997 0 knot 1 1 1 1',
'Koa 1.14 1.02 342131 180f20 824538 217b84 114158 492e39 906056 241927 ffd57c 875022 4 mane 0 2 0 2',
'Nia .97 .98 472039 240f29 a94460 db416b 92214b 2c2540 6b5875 181328 ffe2ba 9d5625 5 coils 1 4 2 2',
'Leon 1.05 1.01 c68535 74372a ffe799 334565 17213e 503a45 8e6a69 281b30 ecc785 386e90 0 sweep 0 1 1 0',
'Zara .92 1.02 341d4c 1a112f 8f5fb1 007572 06424e 282846 545b80 171732 f8a863 569e8f 3 veil 1 2 0 -1',
'Jun .94 .92 252434 121225 565675 ecb143 a24f27 245061 569392 122739 fff0bd 785131 2 bowl 0 3 2 2',
'Faye .93 .98 bd4726 742335 ff9958 315a42 183534 38354b 736780 1c162c ffe494 4a8b52 0 twins 1 0 1 1',
'Idris 1.12 1.02 51404b 261926 bbb0ac 792e37 401a30 343343 767182 1a172a e8c693 946839 5 bald 0 3 0 0',
'Lyra .94 1.01 c9c6f6 756caa fffaff 576abe 332559 29214a 65568e 191335 f3dca5 7950b8 2 tails 1 1 1 0',
'Ravi 1.03 .99 281835 170e21 614366 9a4432 592034 47344e 765474 231733 ffcd69 87572c 4 turban 0 0 1 1',
'Ember .95 .97 8a193d 481439 ff6671 3c3447 221a35 7c253a b75256 41162f ff9347 d38921 1 punk 1 4 0 1',
'Kenzo 1.07 1.02 292736 131322 63647b 52657a 28334b 242437 4d536e 111328 e9e0c2 524042 2 ronin 0 0 0 -1'
]
export const tones=[
'fff1da ffddc6 f5bea6 d48b80 9c5357','fff0ce ffd5ad eca989 c77b71 914550',
'ffe4bd f5c494 dc9874 ad6357 79394a','ffd7ad eba876 c87a54 9e5043 6d3037',
'f4ba8c cc805a a65c40 793c34 502236','e29a71 af6349 81412f 5f2c30 3c1b2a'
].map(s=>s.split(' ').map(x=>'#'+x))
export const extra=entries.map(s=>{
 const [name,x,y,...a]=s.split(' '),[tone,style,lashes,cut,eye,smile]=a.slice(10)
 return [name,+x,+y,...a.slice(0,9).map(c=>'#'+c),{iris:'#'+a[9],tone:+tone,style,lashes:+lashes,cut:+cut,eye:+eye,smile:+smile}]
})

// Shoulder socket, upper chest, waist, hip, upper arm, thigh, knee, ankle,
// sleeve, overskirt length, silhouette, costume. All lengths in rig units.
const tailoring={
 Yuna: [65,73,47,76,18,34,20,14,'bell',79,'Thanh mảnh','Áo giao lĩnh, đai obi và tà xếp nếp'],
 Atlas:[102,112,73,76,39,41,29,19,'bare',0,'Vai rộng, cơ bắp','Áo tập đô vật, quần viền đôi và băng cổ tay'],
 Suri: [69,81,61,86,22,42,27,15,'puff',30,'Nhỏ người, hông rộng','Áo tay phồng, quần harem và đai đồng xu'],
 Bao:  [86,100,108,99,32,47,34,27,'robe',102,'Thấp, bụng tròn','Trường sam lam, khuy tết và quần rộng'],
 Nova: [64,70,48,72,18,33,19,14,'fit',0,'Mảnh, chân thon','Bộ liền thân cổ đứng và nẹp phát sáng'],
 Diego:[84,88,64,69,27,34,24,20,'tee',0,'Thể thao cân đối','Áo bóng chày tay lỡ và quần chạy sọc bên'],
 Asha: [72,86,57,87,23,40,23,16,'one',114,'Cao, đẫy đà','Áo choàng chéo viền vàng, tà lệch và quần ôm'],
 Jett: [69,72,54,62,19,38,31,18,'jacket',0,'Gầy, vai nhỏ','Áo khoác kéo khóa, quần túi hộp bo gấu'],
 Greta:[72,89,83,96,24,42,28,20,'knit',126,'Thấp, đầy đặn','Áo len cài nút, cổ ren và váy chữ A'],
 Koa:  [99,116,112,104,40,51,37,27,'bare',46,'To khỏe, thân dày','Áo choàng một vai và đai họa tiết hình học'],
 Nia:  [80,91,62,84,28,41,24,16,'bare',0,'Vận động viên cơ bắp','Áo thi đấu, quần đùi ngoài quần bó và băng tay'],
 Leon: [81,86,60,68,23,32,22,17,'shirt',0,'Cao, gọn','Sơ mi sáng, gile may đo và cà vạt'],
 Zara: [66,74,53,77,19,37,23,19,'fit',138,'Dáng dài, vai xuôi','Áo dài cổ cao, vạt xẻ và quần suông'],
 Jun:  [70,81,81,80,24,39,30,20,'jacket',0,'Nhỏ, tròn người','Hoodie túi trước và quần thể thao bo gấu'],
 Faye: [62,69,46,73,17,32,19,14,'puff',91,'Nhỏ nhắn','Áo cổ vuông, dây đan trước và váy xòe'],
 Idris:[94,107,93,88,32,44,30,23,'coat',64,'Vai ngang, đậm người','Áo khoác hai hàng nút, cầu vai và thắt lưng'],
 Lyra: [63,71,45,74,17,34,21,15,'bell',102,'Thanh thoát','Áo tay chuông, cổ cánh sen và váy cánh hoa'],
 Ravi: [78,83,71,75,23,45,33,16,'robe',86,'Tầm trung, chắc người','Áo kurta thêu, khăn vắt vai và quần phồng'],
 Ember:[71,76,53,75,22,36,21,15,'asym',0,'Săn chắc, gọn','Áo khoác lệch khóa, đai chéo và quần phối mảng'],
 Kenzo:[90,97,65,74,29,45,38,39,'wide',49,'Lưng rộng, eo gọn','Võ phục tay rộng, đai vải và quần hakama']
}
for(const row of extra){
 const [shoulder,chest,waist,hip,arm,thigh,knee,ankle,sleeve,skirt,build,outfit]=tailoring[row[0]]
 row[12].body={shoulder,chest,waist,hip,arm,thigh,knee,ankle,sleeve,skirt,build,outfit}
}

// Fictional standing heights in cm, head units, shoulder-to-hip length,
// transverse build and hand style. A shared floor keeps cast heights comparable.
const stature={
 Yuna:[168,5.55,183,.94,1,29,25],Atlas:[195,5.64,191,.98,0,45,36],
 Suri:[155,5.31,189,.98,1,30,25],Bao:[163,5.28,197,.99,0,44,35],
 Nova:[178,5.71,178,.94,1,29,25],Diego:[181,5.58,187,.91,0,39,31],
 Asha:[174,5.62,183,.94,1,29,25],Jett:[176,5.63,182,.91,0,35,28],
 Greta:[153,5.28,194,.99,1,33,26],Koa:[191,5.49,197,1.02,0,47,38],
 Nia:[171,5.49,187,.95,1,34,27],Leon:[188,5.73,180,.91,0,37,30],
 Zara:[182,5.72,177,.95,1,30,25],Jun:[158,5.32,189,.98,0,36,29],
 Faye:[159,5.38,182,.94,1,28,25],Idris:[186,5.51,192,.96,0,42,34],
 Lyra:[175,5.69,176,.93,1,29,25],Ravi:[172,5.41,191,.95,0,38,30],
 Ember:[164,5.45,184,.96,1,29,25],Kenzo:[184,5.62,186,.93,0,44,42]
}
for(const row of extra){
 const [heightCm,heads,spine,width,slimHands,stance,strideWidth]=stature[row[0]]
 row[2]=heightCm/195
 row[1]=row[2]*width
 Object.assign(row[12].body,{heightCm,heads:heads/1.07,spine,stance,strideWidth,slimHands:!!slimHands})
}

// Upper, overlay and outsole are independent of the garment palette.
const footwear={
 Yuna:'strap 611936 bf3054 f6ce84',Atlas:'trainer 183646 e17e35 f2e8d4',
 Suri:'slip 963929 e9932c 49263b',Bao:'slip 25263b 516c92 e5dbbf',
 Nova:'runner 191933 25dbc9 c7faf6',Diego:'trainer a83427 fff3db f9e6c5',
 Asha:'strap 57223a e2aa51 321727',Jett:'runner 273776 ff6748 f8f5e9',
 Greta:'loafer 46253b a45478 261728',Koa:'boot 613727 c88646 261928',
 Nia:'trainer a51d50 ff6690 fff2df',Leon:'oxford 502d28 965942 211927',
 Zara:'slip 093c43 17a18f 192034',Jun:'runner 246478 f7b542 fff3d9',
 Faye:'strap 543427 aa7544 302337',Idris:'boot 2a2230 95443c 171420',
 Lyra:'strap 4a4287 9683d7 f3dcb3',Ravi:'loafer 742e25 c76b31 382032',
 Ember:'boot 292237 a82b48 15121f',Kenzo:'slip 242637 5d7185 ece1c9'
}
for(const row of extra){
 const [style,...colors]=footwear[row[0]].split(' ')
 const [upper,panel,sole]=colors.map(c=>'#'+c)
 row[12].shoe={style,upper,panel,sole}
}
