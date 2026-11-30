"""Tạo 8 ảnh Codex (song song) rồi gửi Muse làm clip từ từng ảnh, chờ xong, tách khung 24 fps 1280x720."""
import subprocess, json, base64, time, os, urllib.request
P='/Users/user/youtube-studio/channels/kinh-te-2027/production-2026-nhin-lai-v2'
STYLE="Photorealistic cinematic documentary still, 16:9 landscape, dark moody grade, deep shadows with cold blue tones and a single warm amber light, film grain, shallow depth of field. No text, no logos, no flags, no insignia, no readable writing or numbers anywhere. No people."
IM=[("n1_courtroom","An empty wood-paneled courtroom at night, rows of empty benches, one desk lamp glowing on the judge's bench."),
("n2_tanker","A large oil tanker ship sailing slowly on a calm dark sea at night, distant deck lights, haze on the horizon, peaceful, no damage."),
("n3_rocket","A tall generic white rocket on a launch pad at dawn, steam and vapor around its base, floodlights, no markings at all."),
("n4_moon","Earth rising over the gray cratered surface of the Moon, deep black space, soft blue glow of Earth."),
("n5_stadium","A huge empty football stadium at night with all floodlights on, golden confetti scattered on the green grass, no people, no advertising."),
("n6_glacier","A massive Himalayan glacier and icy peak at dusk, cold mist in the valley, cracks visible in the ice, vast and silent."),
("n7_polling","An empty polling station at night with rows of voting booths with curtains, a single ballot box on a table, warm lamp light."),
("n8_seismo","Close-up of a seismograph needle drawing large jagged spikes on a paper drum in a dark room, one lamp, dramatic shadows.")]
MO={"n1_courtroom":"Continue from this image: very slow push-in down the aisle of the empty courtroom toward the lit bench, dust in the lamp light.",
"n2_tanker":"Continue from this image: slow aerial drift alongside the tanker as it moves across the dark calm sea, gentle waves.",
"n3_rocket":"Continue from this image: slow push-in toward the rocket on the pad as vapor billows around its base and floodlights flicker.",
"n4_moon":"Continue from this image: very slow drift over the lunar surface as the Earth rises a little higher above the horizon.",
"n5_stadium":"Continue from this image: slow sweeping camera move across the empty lit stadium, confetti drifting down onto the grass.",
"n6_glacier":"Continue from this image: slow aerial push toward the glacier face, mist rolling through the valley below.",
"n7_polling":"Continue from this image: slow lateral dolly past the row of empty voting booths, curtains moving slightly.",
"n8_seismo":"Continue from this image: the needle swings hard and draws bigger spikes, the paper drum turning, slow push-in."}
os.chdir(P+'/images')
procs=[subprocess.Popen(['codex','exec','--skip-git-repo-check','--sandbox','workspace-write','-C','.',f"Generate ONE image with your image generation tool, landscape 16:9, then save it in the current directory as {n}.png. {STYLE} {d}"],stdin=subprocess.DEVNULL,stdout=open(n+'.log','w'),stderr=subprocess.STDOUT) for n,d in IM]
for p in procs: p.wait()
ok=[n for n,_ in IM if os.path.exists(n+'.png')]; print('images',ok,flush=True)
vids=[];names=[]
for n in ok:
    subprocess.run(['sips','-s','format','jpeg','-Z','1600',n+'.png','--out',f'../clips/{n}_ref.jpg'],capture_output=True)
    vids.append({"title":"2026 "+n,"prompts":[MO[n]+" Photorealistic cinematic documentary footage, dark moody grade, slow deliberate camera move, no text, no logos, no people."],"attachments":[{"mimeType":"image/jpeg","dataBase64":base64.b64encode(open(f'../clips/{n}_ref.jpg','rb').read()).decode()}]}); names.append(n)
r=urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8765/api/sequences',data=json.dumps({"videos":vids}).encode(),headers={'Content-Type':'application/json'}))
J=dict(zip(names,json.loads(r.read())['job_ids'])); json.dump(J,open('../clips/jobs.json','w')); print('muse',J,flush=True)
t0=time.time()
while time.time()-t0<3600:
    st={k:json.load(urllib.request.urlopen(f'http://127.0.0.1:8765/api/jobs/{v}')) for k,v in J.items()}
    if all(s['status'] in ('done','failed','error','cancelled') for s in st.values()): break
    time.sleep(20)
os.chdir(P)
for k,d in st.items():
    if d['status']!='done' or not d.get('videos'): print(k,'FAILED',d['status']); continue
    src=d['videos'][0]['path']; os.makedirs(f'clips/{k}',exist_ok=True); subprocess.run(['cp',src,f'clips/{k}.mp4'])
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-vf','fps=24,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720','-q:v','4',f'clips/{k}/f_%03d.jpg'])
    print(k,'frames',len(os.listdir(f'clips/{k}')),flush=True)
print('ALL DONE')
