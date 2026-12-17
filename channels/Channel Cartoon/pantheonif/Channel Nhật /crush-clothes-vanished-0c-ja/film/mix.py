"""Build the 48 kHz stereo Pinecrest mix from captured dialogue and frame cues."""
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / 'bo-cong-cu' / 'am-thanh'))
from ambience import RATE, add_ambient_bed, add_groove_step

def apply_ducking(output, intervals, floor_gain=0.42, attack=0.06, release=0.18):
    n = len(output)
    env = np.ones(n, dtype=np.float32)
    atk_n, rel_n = max(1, round(attack * RATE)), max(1, round(release * RATE))
    for t0, t1 in intervals:
        s, e = max(0, round(t0 * RATE)), min(n, round(t1 * RATE))
        if e <= s: continue
        a0 = max(0, s - atk_n)
        if s > a0: env[a0:s] = np.minimum(env[a0:s], np.linspace(1.0, floor_gain, s - a0, dtype=np.float32))
        env[s:e] = np.minimum(env[s:e], floor_gain)
        r1 = min(n, e + rel_n)
        if r1 > e: env[e:r1] = np.minimum(env[e:r1], np.linspace(floor_gain, 1.0, r1 - e, dtype=np.float32))
    output *= env[:, None]

OUT = Path(sys.argv[1] if len(sys.argv)>1 else '/private/tmp/claude-501/s/432552015586/scratchpad/v3voice')
QA = Path(sys.argv[2]) if len(sys.argv)>2 else None
TOTAL = 718
rng = np.random.default_rng(45121)
dialogue = json.loads((HERE / 'dialogue-timed.json').read_text(encoding='utf-8'))
bed = np.zeros((TOTAL*RATE,2),np.float32)

def place(at, wave, gain=1., pan=0.):
    start=round(at*RATE)
    length=min(len(wave),len(bed)-start)
    if length <= 0: return
    signal=wave[:length]*gain
    bed[start:start+length,0] += signal*np.sqrt((1-pan)/2)
    bed[start:start+length,1] += signal*np.sqrt((1+pan)/2)

def smooth(x, taps):
    k = np.ones(taps, dtype=np.float32) / np.float32(taps)
    return np.convolve(np.convolve(x, k, mode='same'), k, mode='same').astype(np.float32)

def signal(kind,length=.3,force=1.):
    t=np.arange(round(length*RATE),dtype=np.float32)/np.float32(RATE)
    raw=rng.normal(size=len(t)).astype(np.float32)
    filtered=smooth(raw, 64)
    warm=smooth(raw, 260)
    if kind=='bong':
        tone=np.sin(2*np.pi*146.83*t)+.47*np.sin(2*np.pi*293.66*t)+.16*np.sin(2*np.pi*427*t)
        out=tone*np.exp(-3.6*t)
    elif kind=='ice':
        out=(filtered*.65+.38*np.sin(2*np.pi*(2120*t-735*t*t)))*np.exp(-7.2*t)
    elif kind=='poof':
        out=warm*1.6*np.sin(np.pi*t/length)**2 + .27*np.sin(2*np.pi*(250*t-88*t*t))*np.exp(-6*t)
    elif kind=='door':
        out=np.sin(2*np.pi*(88*t-22*t*t))*np.exp(-9*t)+.95*filtered*np.exp(-25*t)
    elif kind=='snow':
        out=smooth(raw, 96)*1.4*np.exp(-9*t)
    elif kind=='wood':
        out=(np.sin(2*np.pi*58*t)+.27*np.sin(2*np.pi*162*t)+.55*filtered)*np.exp(-8.5*t)
    elif kind=='fire':
        # Warm low-frequency fireplace rumble + gentle soft crackles (no harsh white-noise buzz)
        crackle = np.zeros_like(t)
        for _ in range(3):
            pos = int(rng.integers(int(0.1*RATE), max(int(0.1*RATE)+1, len(t)-int(0.1*RATE))))
            w = min(140, len(t) - pos)
            ct = np.arange(w, dtype=np.float32) / np.float32(RATE)
            crackle[pos:pos+w] += 0.18 * np.sin(2*np.pi*900*ct) * np.exp(-950*ct)
        out=(warm*1.8 + crackle)*(np.sin(np.pi*t/length)**2)
    elif kind=='clink':
        out=(np.sin(2*np.pi*735*t)+.27*np.sin(2*np.pi*1630*t))*np.exp(-19*t)
    else:
        out=smooth(raw, 110)*1.1*np.sin(np.pi*t/length)**2
    onset=np.minimum(1,t/.012)
    return (out*onset*force).astype(np.float32)

environments=[
    (0,28,'indoor',.015),(28,64,'crowd',.014),(64,100,'outdoor',.020),(100,122,'outdoor',.026),
    (122,153,'outdoor',.020),(153,228,'indoor',.015),(228,293,'indoor',.012),(293,363,'indoor',.013),
    (363,401,'indoor',.013),(401,445,'outdoor',.026),(445,483,'indoor',.014),(483,529,'indoor',.014),
    (529,561,'outdoor',.014),(561,569,'outdoor',.020),(569,637,'indoor',.015),(637,673,'crowd',.015),
    (673,718,'indoor',.015),
]
for a,b,kind,level in environments:
    for start in range(a,b,8):
        add_ambient_bed(place,rng,max(0,start-.22),min(b+.20,start+8.2),kind,level)

chords=[[98,146.8,196,233.1],[82.4,123.5,164.8,207.7],
        [87.3,130.8,174.6,220.0],[73.4,110.0,146.8,196.0]]
for i,at in enumerate(np.arange(0,TOTAL,.42)):
    tense=100<=at<122 or 401<=at<450 or 583<=at<637
    sweet=at>=673 or 334<=at<363 or 483<=at<561 or 83<=at<90
    lead=chords[(i//16+(1 if tense else 0))%len(chords)]
    if sweet: lead=[n*2**(2/12) for n in lead]
    if 628.1<at<633.3: continue
    add_groove_step(place,rng,float(at),i,lead,energy=.62 if sweet else (.92 if tense else .74),tick=tense)

def remap(old):
    # v2 timeline -> v3 timeline (porch +17, act2 +13, act3/4 +58)
    if 105<=old<136: return old+17
    if 215<=old<470: return old+13
    if old>=470: return old+58
    return None
old_bursts={
 'bong':[1.10,157.74,572.0,575.03,637.67],
 'poof':[2.20,158.80,234.60,242.00,575.25,639.04],
 'ice':[2.02,3.08,157.9,159.55,161.1,233.94,241.78,355.7,562.8,565.1,568.7,572.8,573.8,574.8,632.9,637.45,638.26,639.65],
 'door':[122.5,128.45,131.34,145.31,386.8,415.04,432.29,535.6,536.3,537.1,571.35,579.09],
 'wood':[117.5,143.8,149.8,223.5,231.0,304.9,401.7,403.85,436.7,438.13,546.5],
 'clink':[289.1,292.7,299.4,317.5,324.53,509.6,615.5,625.45,635.4],
 'cloth':[6.04,7.20,164.05,165.42,175.56,304.80,309.1,363.15,400.2,403.3,423.4,425.9,478.2,487.3,641.63,642.03],
}
hook={'bong':[5.3],'ice':[5.6,6.4,7.1],'poof':[7.7,22.3],'cloth':[13.4,14.2],'clink':[20.4,21.0,21.6]}
bursts={k:[t for t in (remap(x) for x in v) if t is not None] for k,v in old_bursts.items()}
for k,v in hook.items():
    bursts[k]+=v+[x+174 for x in v]
bursts['cloth']+=[33.0,36.2,40.0,44.5,73.0,74.0,83.4,84.2,212.3,212.8,213.3,217.6,219.4,223.0,493.5,500.5,501.2,506.0]
bursts['clink']+=[38.2,41.5]
bursts['door']+=[151.4,627.92,629.17]
bursts['wood']+=[154.8,157.5,158.3,159.1,243.4,243.9,627.92,629.17]
bursts['ice']+=[223.0,223.4]
bursts['cloth']+=[244.2,244.8,245.4,246.0,249.0,249.6,250.2,250.8,256.6,257.3,258.0]
for kind,stamps in bursts.items():
    length={'bong':1.18,'poof':.65,'ice':.42,'door':.59,'wood':.46,'clink':.36,'cloth':.73}[kind]
    gain={'bong':.21,'poof':.21,'ice':.16,'door':.20,'wood':.17,'clink':.09,'cloth':.12}[kind]
    for i,at in enumerate(stamps):
        place(at,signal(kind,length),gain,(-1 if i%2 else 1)*.15)

if QA:
    steps=json.loads(QA.read_text(encoding='utf-8'))['footfalls']
    for i,step in enumerate(steps):
        if step['actor'].startswith('guest'): continue
        snowy=step['set'] in {'trail','station','porch','woods','frontyard','basecamp','slope'}
        pan={'bo':-.11,'cleo':.11,'tanner':.09,'max':-.09}.get(step['actor'],0)
        volume=(.075 if snowy else .038)*(.95+.15*(i%2)+.22*step['run'])
        samples=signal('snow' if snowy else 'wood',.24 if snowy else .16)
        place(step['at'],samples,volume,pan)
else:
    for a,b,step,amount in [(76.3,91.5,.69,.20),(114,119,.58,.14),(390,399,.49,.22),
                             (399,403.3,.61,.18),(415.9,423,.53,.20),(426.6,432,.47,.24),
                             (503,510,.62,.12),(581,588,.71,.13)]:
        for i,at in enumerate(np.arange(a,b,step)):
            place(float(at),signal('snow',.32),amount,(-1 if i%2 else 1)*.14)
for a,b,amount in [(0,28,.038),(158,228,.036),(174,200,.038),(301,362,.020),(363,386,.024),
                    (428,441,.028),(451,483,.036),(483,529,.028),(569,637,.028)]:
    for at in np.arange(a,b,1.55):
        place(float(at),signal('fire',1.73),amount,.19)

apply_ducking(bed,[(item['at'],item['end']) for item in dialogue],floor_gain=.42)
voice_pan={'vo':0,'bo':-.07,'cleo':.07,'max':-.09,'tanner':.11}
for item in dialogue:
    index=item['index']
    path=OUT/f'line-{index:02d}.wav'
    if item.get('file'): path=HERE/item['file']
    audio,rate=sf.read(path,dtype='float32')
    if rate!=RATE: raise ValueError(f'Sample rate mismatch: {path}')
    place(item['at'],audio,.74 if item['by']=='vo' else .82,voice_pan[item['by']])

peak=float(abs(bed).max())
if peak>.91: bed*=.91/peak
sf.write(OUT/'pinecrest-mix.wav',bed,RATE,subtype='PCM_24')
print(f'{TOTAL} seconds, {RATE} Hz stereo, {len(dialogue)} dialogue stems',flush=True)
