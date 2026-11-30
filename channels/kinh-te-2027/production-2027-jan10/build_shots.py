"""shotlist-v1.md → shots.js: mỗi câu 1 cảnh, mốc câu ước theo độ dài chữ trong khối giọng; kiểm tra không lặp hình; ghi clips.js. Chạy: python3 build_shots.py"""
import json, re, collections, os
tl = json.loads(open('timeline.js').read()[len('window.TL='):-1]); B = {b['id']: b for b in tl['blocks']}
L = json.load(open('voice/lines.json'))
def split(t):
    t = t.replace('U.S.', 'U§S§'); return [p.replace('U§S§', 'U.S.') for p in re.split(r'(?<=[.?!])\s+', t) if p.strip()]
I, A, R, T, G = 'COL.ink', 'COL.amber', 'COL.red', 'COL.teal', 'COL.grey'
def im(k, *lines, **o):
    ls = ','.join(f"[{l[0]},{json.dumps(l[1])},{l[2]},{l[3]}" + (f",{l[4]},{l[5]}" if len(l) > 4 else '') + ']' for l in lines)
    return f"sImage('{k}',[{ls}],{{dark:{o.get('dark', .45)},clip:true{(',src:'+json.dumps(o['src'])) if 'src' in o else ''}}})"
def ov(img_, **o): return f"sOverlay('{img_}',{{" + ','.join(f"{a}:{v if a in ('col','noteCol','size','noteAt') else json.dumps(v)}" for a, v in o.items()) + "})"
S = {
 'cold': [
  im('j01_calendar', (.15, 'One date, circled.', I, 900)),
  "sCountdown()",
  "sMap({k:'THE U.S.–CHINA TRADE TRUCE',sub:'scheduled to run out on January 10, 2027',box:[90,300,-5,65],grid:1000,pts:[[116.4,39.9,'CHINA',COL.red,.05,16],[282.9,38.9,'UNITED STATES',COL.blue,.15,16,-24]],arcs:[[[116.4,39.9],[282.9,38.9],.25]],src:'USTR; China Ministry of Finance via Reuters (Nov 2026).'})",
  im('j04_clock', (.1, 'Not with a bang.', I, 880), (.5, 'Just a deadline, quietly passing.', A, 970)), 'same',
  ov('j05_containers', k="IF NOBODY ACTS · CHINA'S PAUSED TARIFF", big='+24%', col=R, cap='could come back', src='China Ministry of Finance via Reuters (Nov 9, 2026).'),
  ov('j06_shipport', k='U.S. FEES ON CHINESE-BUILT SHIPS', big='COULD RETURN', col=A, size=130, src='USTR; Holland & Knight (Nov 2026).'),
  "sMontage(['j07a_rareore','j07b_soy'],['RARE EARTHS','SOYBEANS'],'RULES COULD SHIFT OVERNIGHT',SHOT2)",
  im('s07_press', (.12, 'Most people have never heard of it.', I, 900)),
  im('j09_livingroom', (.12, "But it's already in your house.", A, 900)),
  "sTitleJ()"],
 'p1': [
  "sChapter('j11_table','PART 1','HOW WE GOT HERE')",
  "sTimeline(0,0,false)",
  "sMap({k:'OCTOBER 30, 2025 · SUMMIT IN BUSAN, SOUTH KOREA',sub:'both sides agree to a truce',box:[115,140,28,42],grid:5,pts:[[129.08,35.18,'Busan',COL.teal,.05,16]],rings:[[129.08,35.18,COL.teal,0,200]],src:'White House fact sheet (Nov 1, 2025).'})",
  im('j14_crane', (.05, 'U.S.: some tariffs cut, higher ones on hold', I, 860, 120, 54), (.45, 'Fees on Chinese-built ships: paused for a year', A, 950, 120, 54), src='White House fact sheet (Nov 1, 2025).'),
  "sMontage(['j15a_board','j15b_motor','j15c_jet'],['PHONES','CARS','FIGHTER JETS'],'CHINA PAUSES NEW RARE-EARTH CONTROLS · RARE EARTHS ARE INSIDE…',SHOT3)",
  im('j16_harvest', (.1, 'And a promise to buy U.S. farm goods again.', I, 900, 120, 60)),
  "sTimeline(1,3,false)",
  "sCard('SEPTEMBER 23, 2026 · U.S. TREASURY SECRETARY SCOTT BESSENT','+2 MONTHS','the truce is extended',COL.amber)",
  "sTimeline(4,4,true)",
  "sMap({k:'NOVEMBER 19, 2026 · SHENZHEN, CHINA',sub:'the two leaders meet on the sidelines of APEC',box:[108,121,18,28],grid:2,pts:[[114.06,22.54,'Shenzhen',COL.amber,.05,16]],rings:[[114.06,22.54,COL.amber,0,200]],src:'China Briefing (Nov 2026).'})",
  im('j20_hourglass', (.12, "The deadline didn't move.", R, 900))],
 'p2': [
  "sChapter('j21_dam','PART 2','WHAT IS HANGING IN THE AIR')",
  "sPanel()", 'same',
  ov('j23_warehouse', k='U.S. SIDE · SECTION 301 EXCLUSIONS', big='178', col=A, cap='types of Chinese products excused from certain tariffs', src='USTR via KPMG (Nov 9, 2026).'),
  ov('d8_calendar', k='THAT RELIEF RUNS OUT', big='JAN 9', col=R, cap='one day before the deadline', src='Federal Register via GHY, KPMG (Nov 2026).'),
  ov('x2_cargo', k='ALSO ENDS JAN 9', big='SHIP-FEE PAUSE', col=A, size=120, cap='U.S. fees on Chinese-built ships could return', src='USTR; Holland & Knight, gCaptain (Nov 2026).'),
  im('j26_powder', (.12, 'The rare-earth deal: already strained.', I, 900)),
  ov('j27_mine', k='U.S. OFFICIALS, TO THE FINANCIAL TIMES', big='~2/3', col=A, cap="of China's rare-earth commitments met, they say", note='Beijing rejects that.', noteAt=.62, src='Financial Times via The Oregon Group (Sept 2026).'), 'same',
  im('j28_switches', (.1, 'Not one switch.', I, 880), (.5, 'A whole panel of them.', R, 970)), 'same'],
 'p3': [
  "sChapter('d7_port','PART 3','IT IS ALREADY IN YOUR HOUSE')",
  ov('j30_conveyor', k='U.S. IMPORTS OF CHINESE GOODS · JAN–SEP 2026', big='$215B', col=A, src='U.S. Census Bureau via FRED (IMPCH).'),
  im('j31_charger', (.12, 'The phone charger in your bag.', I, 900)),
  im('j32_tree', (.12, 'The toys under the tree.', I, 900)),
  "sMontage(['j33a_sofa','j33b_tools','x5_chip'],['FURNITURE','TOOLS','PARTS'],'IT IS IN…',SHOT3)",
  "sDeficit()", 'same',
  im('j36_register', (.12, 'If tariffs come back, someone pays.', I, 900)),
  im('j37_pricetag', (.12, 'Usually, on the price tag.', R, 900))],
 'p4a': [
  "sChapter('j38_farm','PART 4','THE OTHER SIDE OF THE OCEAN','A farm in Iowa')",
  "sSoy()", 'same',
  ov('j40_sacks', k='AFTER THE BEIJING SUMMIT, MAY 2026 · THE WHITE HOUSE SAID', big='$17B', col=A, cap='a year more in other U.S. farm goods', src='White House via Bloomberg, Fortune (May 17, 2026).'),
  ov('j41_silo', k='JAN–SEP 2026 · REUTERS COUNT', big='~$7B', col=R, cap='the lowest in years', src='Reuters (Nov 2, 2026).')],
 'p4b': [
  im('j42_factory', (.12, 'Chinese factories watch the same calendar.', I, 900, 120, 64)),
  im('j43_cnport', (.1, 'One of their biggest customers…', I, 860), (.45, '…could get more expensive overnight.', A, 950)),
  im('s15_scale', (.12, 'A trade war has no single loser.', I, 900)),
  im('j45_bridge', (.12, 'That may be why both sides keep extending the truce.', I, 900, 120, 56)),
  im('j46_sea', (.06, 'OUR VIEW', A, 800, 120, 34), (.12, 'Expect a lot of volatility', I, 900), (.4, 'between now and January.', I, 980))],
 'p5': [
  "sChapter('j47_fork','PART 5','THREE PATHS')", 'same',
  "sPaths(0)", 'same', 'same', 'same',
  "sPaths(1)",
  ov('j19_skyline', k='PATH 2 · LAPSE, THEN PATCH', big='SNAP BACK', col=A, size=140, cap="China's paused tariff and U.S. ship fees return for a while · markets wobble", note='~25% · CHANNEL ESTIMATE', noteAt=.62), 'same',
  im('j51_valve', (.05, 'PATH 3: ESCALATION', R, 800, 120, 40), (.2, 'New tariffs. New export controls.', I, 900, 120, 60), (.42, 'The rare-earth tap tightens.', I, 980, 120, 60), (.72, '~15% · CHANNEL ESTIMATE', R, 860, 1000, 44)), 'same', 'same',
  "sDeadlines()",
  "sCard('60 / 25 / 15 · CHANNEL ESTIMATES','NOT A PREDICTION. NOT FINANCIAL ADVICE.','',COL.ink)"],
 'p6': [
  "sChapter('x3_radar','PART 6','THREE SIGNALS TO WATCH','You don\\'t have to guess')", 'same',
  "sSignal1()", 'same',
  im('j57_papers', (.12, 'Watch the words first.', I, 880), (.45, 'Then the paperwork.', T, 970)),
  ov('j58_aisle', k='SIGNAL 2 · THE JANUARY 9 EXCLUSIONS', big='178', col=T, cap='renewed by Washington? A sign the truce is holding.', src='USTR via KPMG (Nov 2026).'), 'same',
  "sMontage(['j59a_drums','j59b_soyload'],['RARE EARTHS','SOYBEANS'],'SIGNAL 3 · THE SHIPMENTS',SHOT2)", 'same',
  im('j60_trucks', (.1, 'When the trucks keep moving,', I, 880), (.4, 'the truce usually holds.', T, 970))],
 'end': [
  "sRecapJ()", 'same',
  im('j62_pen', (.08, 'Hundreds of billions of dollars a year…', I, 880, 120, 60), (.45, '…waiting on a signature.', A, 970)),
  im('j63_cart', (.08, 'It will reach you', I, 880), (.35, 'in the price of something you buy.', R, 970)),
  "sEndJ()", 'same', 'same', 'same', 'same', 'same'],
}
shots, table, cur = [], [], None
for x in L:
    sid = x['id']; b = B[sid]; ss = split(x['text']); spec = S[sid]
    assert len(ss) == len(spec), (sid, len(ss), len(spec))
    w = [len(s) + 14 for s in ss]; tot = sum(w); acc = 0
    for i, (s, code) in enumerate(zip(ss, spec)):
        a = b['start'] + b['dur'] * acc / tot; acc += w[i]; e = b['start'] + b['dur'] * acc / tot
        if code == 'same': shots[-1]['e'] = e; table[-1][2] += ' / ' + s[:30]; continue
        shots.append({'a': round(a, 3), 'e': round(e, 3), 'code': code}); table.append([round(a, 1), code[:55], s[:45]])
shots[0]['a'] = 0
for i in range(len(shots) - 1): shots[i]['e'] = shots[i + 1]['a']
shots[-1]['e'] = tl['total']
for sh in shots:  # montage: chia đều thời lượng cảnh cho số hình
    for n in (2, 3): sh['code'] = sh['code'].replace(f'SHOT{n}', str(round((sh['e'] - sh['a']) / n, 2)))
open('shots.js', 'w').write('window.SHOTS=' + json.dumps(shots, ensure_ascii=False) + ';')
use = collections.Counter(k for sh in shots for k in re.findall(r"'([a-z]\d+[a-z]?_[a-z0-9]+)'", sh['code']))
print('shots', len(shots), 'unique visuals', len(use), 'DUPLICATES', {k: v for k, v in use.items() if v > 1})
gr = sum(sh['e'] - sh['a'] for sh in shots if not re.search(r"'[a-z]\d+[a-z]?_", sh['code']) and not sh['code'].startswith('sEndJ'))
print(f'graphics share {gr/tl["total"]:.0%} of {tl["total"]:.0f}s')
cn = {d: len(os.listdir('clips/' + d)) for d in sorted(os.listdir('clips')) if os.path.isdir('clips/' + d)}
open('clips.js', 'w').write('window.CLIPN=' + json.dumps(cn) + ';'); print('clips', len(cn))
for r in table: print(r)
