"""Shot list v4 → shots.js: mỗi câu lời đọc 1 cảnh đúng nội dung (shotlist-v4.md), canh theo mốc câu
(ước lượng theo độ dài chữ trong từng khối giọng), kiểm tra không lặp clip. Chạy: python3 build_shots.py"""
import json, re, collections
tl = json.loads(open('timeline.js').read()[len('window.TL='):-1])
B = {b['id']: b for b in tl['blocks']}
L = json.load(open('voice/lines.json'))
def split(t):
    t = t.replace('U.S.', 'U§S§')
    return [p.replace('U§S§', 'U.S.') for p in re.split(r'(?<=[.?!])\s+', t) if p.strip()]

MAP_CARACAS = "sMap({k:'DOMINO 1 · JANUARY 3 · OPERATION ABSOLUTE RESOLVE',sub:'Caracas → a military base in New York State',box:[-90,-50,0,48],grid:10,pts:[[-66.9,10.5,'Caracas',COL.red,.05],[-74.1,41.5,'Military base, New York State',COL.amber,.45,12,22,30]],arcs:[[[-66.9,10.5],[-74.1,41.5],.35]],src:'CBS, ABC, CNN, CNBC (Jan 3–5, 2026).'})"
S = {
 'cold_open_30_s': [
  "sMap({k:'JANUARY 3 · BEFORE DAWN',box:[-90,-50,0,48],grid:10,pts:[[-66.9,10.5,'CARACAS',COL.red,.05]],rings:[[-66.9,10.5,COL.red,0,160]]})",
  "sOverlay('n2_tanker',{k:'WEEKS LATER · STRAIT OF HORMUZ',big:'CLOSED',col:COL.red,cap:'war, and oil surged'})",
  "sOverlay('d1_gold',{k:'JANUARY 2026',big:'GOLD: RECORD',col:COL.amber,size:130})",
  "sOverlay('n4_moon',{k:'ARTEMIS II · APRIL 2026',big:'FARTHEST EVER',col:COL.teal,size:130,cap:'humans, from Earth'})",
  "sOverlay('x5_chip',{k:'MEANWHILE',big:'AI',col:COL.blue,cap:'advancing at a pace hard to keep up with'})",
  "sImage('s06_dominoes',[[.12,'Not every event caused the next.',COL.ink,900]],{dark:.45,clip:true})",
  "sImage('s07_press',[[.12,'Together, they shaped the year.',COL.ink,900]],{dark:.45,clip:true})",
  "sDomTitle()"],
 'domino_1_january_3_caracas_40_s': [MAP_CARACAS, 'same',
  "sOverlay('n1_courtroom',{k:'JANUARY 5 · MANHATTAN FEDERAL COURT',big:'NOT GUILTY',col:COL.ink,size:140,cap:'pleas to federal charges, including narco-terrorism conspiracy',src:'CBS, ABC, CNN, CNBC (Jan 5, 2026).'})",
  "sOverlay('s12_gavel',{k:'IN COURT',big:'“KIDNAPPED”',col:COL.ink,size:130,cap:'what Maduro told the judge',src:'CBS, CNBC (Jan 5, 2026).'})",
  "sImage('s13_coast',[[.1,'For Venezuela,',COL.ink,880],[.4,'the end of an era.',COL.red,960]],{dark:.45,clip:true})",
  "sImage('x13_orbit',[[.1,'For the world, a signal:',COL.ink,880],[.4,'not a quiet year.',COL.red,960]],{dark:.45,clip:true})"],
 'domino_2_january_28_the_gold_record_35_s': [
  "sChapter('s15_scale','DOMINO 2 · JANUARY 28','THE GOLD RECORD')",
  "sOverlay('x7_vault',{k:'GOLD, RECORD CLOSE · JAN 28, 2026',big:'$5,589',col:COL.amber,cap:'per ounce',src:'Kitco (closing price).'})",
  "sImage('s17_coinsflow',[[.15,'Running to the oldest safe haven',COL.ink,900]],{dark:.4,clip:true})",
  "sImage('s18_goldcrack',[[.25,'…and how quickly it would crack.',COL.red,900]],{dark:.4,clip:true})"],
 'domino_3_february_28_iran_55_s': [
  "sChapter('s19_storm','DOMINO 3 · FEBRUARY 28','IRAN')",
  "sMap({k:'FEBRUARY 28 · U.S. AND ISRAELI STRIKES ACROSS IRAN',sub:'hundreds of air strikes',box:[44,64,18,38],grid:5,pts:[[51.4,35.7,'Tehran',COL.red,.05]],rings:[[51.4,35.7,COL.red,0,220]],src:'NPR (Feb 28, 2026).'})",
  "sCard('FEBRUARY 28, 2026','SUPREME LEADER ALI KHAMENEI KILLED','Sources: NPR; Wikipedia “2026 Iran war”',COL.ink)",
  "sMap({k:'IRAN CLOSES THE STRAIT OF HORMUZ',sub:'after attacks across the region',box:[44,64,18,38],grid:5,pts:[[51.4,35.7,'Tehran',COL.red,.05],[56.3,26.6,'Strait of Hormuz',COL.amber,.15,14]],rings:[[56.3,26.6,COL.amber,.5,200]],src:'NPR; U.S. EIA.'})",
  "sOverlay('s23_lng',{k:'BEFORE THE WAR, THROUGH ONE STRAIT',big:'~1 IN 4',col:COL.amber,cap:'barrels of the world’s seaborne oil · ~1 in 5 of its LNG',src:'U.S. EIA.'})",
  "sOverlay('x3_radar',{k:'APRIL 13',big:'BLOCKADE',col:COL.red,size:150,cap:'U.S. naval blockade of Iran’s ports',src:'U.S. CENTCOM (April 2026).'})",
  "sImage('s25_calendar',[[.15,'For most of the year.',COL.ink,900]],{dark:.4,clip:true})"],
 'domino_4_april_1_the_moon_40_s': [
  "sChapter('s26_stars','DOMINO 4 · APRIL 1','THE MOON')",
  "sOverlay('n3_rocket',{k:'APRIL 1 · ARTEMIS II',big:'4 ASTRONAUTS',col:COL.teal,size:130,cap:'three Americans and one Canadian',src:'NASA.'})",
  "sArtemis()",
  "sOverlay('s29_pacific',{k:'APRIL 10',big:'SPLASHDOWN',col:COL.teal,size:130,cap:'safely, in the Pacific',src:'NASA.'})",
  "sOverlay('s30_mooncity',{k:'FOR NINE DAYS',big:'LOOKING UP',col:COL.ink,size:130,cap:'instead of at oil prices'})"],
 'domino_5_april_30_oil_40_s': [
  "sChapter('s31_tankerred','DOMINO 5 · APRIL 7','OIL')",
  "sBrent()",
  "sImage('x4_refinery',[[.1,'Oil isn’t just fuel.',COL.ink,900]],{dark:.4,clip:true})",
  "sMontage(['x2_cargo','s34b_plastic','s34c_tractor','s2_market'],['SHIPPING','PLASTICS','FERTILIZER','THE STORE SHELF'],'OIL IS IN…',SHOT)",
  "sImage('s35_receipt',[[.12,'Prices everywhere follow.',COL.red,900]],{dark:.4,clip:true})"],
 'domino_6_may_a_new_fed_40_s': [
  "sChapter('s36_stage','DOMINO 6 · MAY','TWO VOICES')",
  "sOverlay('d3_bank',{k:'MAY 22 · FEDERAL RESERVE',big:'KEVIN WARSH',col:COL.ink,size:130,cap:'sworn in as chair, replacing Jerome Powell',src:'Federal Reserve Bank of Atlanta (May 22, 2026).'})",
  "sOverlay('s38_book',{k:'MAY 25 · POPE LEO XIV, FIRST ENCYCLICAL',big:'AI & WORKERS',col:COL.amber,size:130,cap:'a warning about AI’s risks for humanity',src:'PBS NewsHour / AP (May 2026).'})",
  "sImage('s39_cash',[[.1,'What money costs.',COL.ink,900]],{dark:.4,clip:true})",
  "sImage('x6_robot',[[.1,'What work is worth.',COL.amber,900]],{dark:.4,clip:true})"],
 'domino_7_june_12_the_first_trillionaire_': [
  "sChapter('d4_trading','DOMINO 7 · JUNE 12','THE FIRST TRILLIONAIRE')",
  "sOverlay('s42_rocket',{k:'SPACEX IPO · BIGGEST STOCK DEBUT EVER',big:'$75B',col:COL.amber,cap:'raised · ~$1.77 trillion valuation at the offering price',src:'Al Jazeera, Time/AP, CNBC (June 12–13, 2026).'})",
  "sCard('ELON MUSK, ESTIMATED FORTUNE','$1,000,000,000,000+','the world’s first trillionaire, at least on paper · estimates via Time/AP, Forbes',COL.amber)",
  "sImage('d6_datacenter',[[.15,'One bet above all: technology.',COL.ink,900]],{dark:.45,clip:true})"],
 'domino_8_june_24_venezuela_again_45_s': [
  "sChapter('n8_seismo','DOMINO 8 · JUNE 24','VENEZUELA, AGAIN')",
  "sMap({k:'TWO EARTHQUAKES · 39 SECONDS APART',sub:'Magnitude 7.2 near San Felipe, then 7.5 near Yumare',box:[-70,-66.5,9.6,11.4],grid:0.5,pts:[[-68.74,10.34,'M7.2 · San Felipe',COL.amber,.05,12,-24,34],[-68.69,10.62,'M7.5 · Yumare',COL.red,.2,14,24,34],[-66.9,10.5,'Caracas',COL.grey,.35,8,-20,28]],rings:[[-68.74,10.34,COL.amber,0,240],[-68.69,10.62,COL.red,.6,300]],src:'USGS via AP/PBS (June 2026).'})",
  "sOverlay('s47_candles',{k:'LAST OFFICIAL COUNT · AUGUST 24, 2026',big:'6,509',col:COL.red,cap:'people died · one of the deadliest disasters of the year',src:'Official figures via CP24, Al Jazeera (Aug 2026).'})",
  'same'],
 'domino_9_july_19_a_moment_of_joy_30_s': [
  "sChapter('n5_stadium','DOMINO 9 · JULY 19','A MOMENT OF JOY')",
  "sOverlay('s50_ball',{k:'WORLD CUP FINAL · AFTER EXTRA TIME',big:'SPAIN 1–0 ARGENTINA',size:110,col:COL.amber,cap:'hosted by the United States, Canada and Mexico',src:'FIFA (July 19, 2026).'})",
  "sImage('x11_fireworks',[[.12,'The biggest story on Earth: a game.',COL.ink,900]],{dark:.4,clip:true})"],
 'domino_10_august_the_mountain_gives_way_': [
  "sChapter('n6_glacier','DOMINO 10 · AUGUST','THE MOUNTAIN GIVES WAY')",
  "sMap({k:'LANGTANG LIRUNG · HIMALAYAS',sub:'Near Nepal’s border with Tibet, in China',box:[84.3,86.7,27.3,28.9],grid:0.5,pts:[[85.52,28.26,'Langtang Lirung',COL.teal,.05,14],[85.32,27.72,'Kathmandu',COL.grey,.25,8,22,28]],rings:[[85.52,28.26,COL.teal,0,200]],src:'Columbia Climate School (Nov 17, 2026).'})",
  "sOverlay('x9_village',{k:'DEATH TOLL STILL UNCERTAIN',big:'1,500+',col:COL.teal,cap:'reported dead · thousands still missing',src:'Columbia Climate School; reports vary.'})",
  "sOverlay('x10_icecrack',{k:'RESEARCHERS SAY',big:'WARMING',col:COL.teal,size:140,cap:'may have thinned the glacier and thawed the permafrost below',src:'Columbia Climate School.'})"],
 'domino_11_september_the_u_turn_50_s': [
  "sChapter('s56_pot','DOMINO 11 · SEPTEMBER','THE U-TURN')",
  "sCard('US CONSUMER PRICES, 12 MONTHS','+3.7%','September 2026 · BLS via FRED CPIAUCSL',COL.red)",
  "sFed()",
  "sOverlay('s59_coinsfall',{k:'GOLD, FROM ITS JANUARY RECORD',big:'−37%',col:COL.amber,cap:'as of Nov 20, 2026',src:'Kitco / Investing.com.'})",
  "sOverlay('d2_coin',{k:'BITCOIN, FROM ITS OCT 2025 PEAK',big:'−52%',cap:'as of Nov 21, 2026',src:'FRED CBBTCUSD (Coinbase).'})",
  "sOverlay('s61_redboard',{k:'US STOCKS, FROM THE OCTOBER HIGH',big:'−8%',cap:'as of Nov 19, 2026',src:'FRED SP500.'})",
  "sImage('s3_house',[[.12,'Pressing on your savings.',COL.ink,900]],{dark:.45,clip:true})"],
 'domino_12_november_3_the_vote_40_s': [
  "sChapter('n7_polling','DOMINO 12 · NOVEMBER 3','THE VOTE')", "sSeats()", 'same',
  "sImage('x12_dome',[[.1,'2027 begins with a different',COL.ink,880],[.35,'balance of power.',COL.blue,960]],{dark:.5,clip:true})"],
 'ending_the_next_domino_40_s': [
  "sRecap13(['s13_coast','n2_tanker','d1_gold','n4_moon','x4_refinery','d3_bank','s42_rocket','n8_seismo','n5_stadium','n6_glacier','d2_coin','n7_polling'])", 'same', 'same', 'same',
  "sImage('s67_domino',[[.05,'One year.',COL.ink,880],[.4,'The next domino is wobbling.',COL.red,960]],{dark:.4,clip:true})", 'same',
  "sCalendar()",
  "sImage('d7_port',[[.12,'Extend them, or not?',COL.ink,900]],{dark:.45,clip:true})",
  "sCard('OUR NEXT VIDEO','7 SIGNS 2027','the signs to watch',COL.red)",
  "sImage('s71_neural',[[.12,'How fast AI was advancing.',COL.blue,900]],{dark:.4,clip:true})",
  "sEnd()", 'same', 'same', 'same'],
}
shots = []; table = []
for x in L:
    sid = x['id']; b = B[sid]; ss = split(x['text']); spec = S[sid]
    assert len(ss) == len(spec), (sid, len(ss), len(spec))
    w = [len(s) + 14 for s in ss]; tot = sum(w); acc = 0
    for i, (s, code) in enumerate(zip(ss, spec)):
        a = b['start'] + b['dur'] * acc / tot; acc += w[i]; e = b['start'] + b['dur'] * acc / tot
        if code == 'same': shots[-1]['e'] = e; table[-1][2] += ' / ' + s[:40]; continue
        if 'SHOT' in code: code = code.replace('SHOT', str(round((e - a) / 4, 2)))
        shots.append({'a': round(a, 3), 'e': round(e, 3), 'code': code}); table.append([round(a, 1), code[:60], s[:50]])
# extend first/last and close gaps between blocks
shots[0]['a'] = 0
for i in range(len(shots) - 1): shots[i]['e'] = shots[i + 1]['a']
shots[-1]['e'] = tl['total']
open('shots.js', 'w').write('window.SHOTS=' + json.dumps(shots, ensure_ascii=False) + ';')
# uniqueness check (recap intentionally reuses)
use = collections.Counter()
for sh in shots:
    if sh['code'].startswith('sRecap13'): continue
    for k in re.findall(r"'((?:[dnsx]\d+|s\d+[a-z]?)_[a-z0-9]+)'", sh['code']): use[k] += 1
dup = {k: v for k, v in use.items() if v > 1}
print('shots', len(shots), 'unique visuals', len(use), 'DUPLICATES', dup)
for r in table: print(r)
