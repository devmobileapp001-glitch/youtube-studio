"""Tạo 8 ảnh Codex (song song) rồi gửi Muse làm clip từ từng ảnh, chờ xong, tách khung 24 fps 1280x720."""
import subprocess, json, base64, time, os, urllib.request
P='/Users/user/youtube-studio/channels/kinh-te-2027/production-2026-nhin-lai-v2'
STYLE="Photorealistic cinematic documentary still, 16:9 landscape, dark moody grade, deep shadows with cold blue tones and a single warm amber light, film grain, shallow depth of field. No text, no logos, no flags, no insignia, no readable writing or numbers anywhere. No people."
IM=[("x1_gaspump","A gas station pump at night under harsh canopy lights, the price display glowing but blurred and unreadable, wet asphalt."),
("x2_cargo","A huge container ship on the open sea at dusk, seen from above, long wake behind it, containers without any text."),
("x3_radar","The bridge of a ship at night, glowing green radar and navigation screens, dark sea through the windows, no readable text."),
("x4_refinery","An oil refinery at night with gas flares burning, steam and pipes lit by sodium lights."),
("x5_chip","Extreme macro of a computer chip on a circuit board glowing with blue and amber light trails, no markings."),
("x6_robot","An industrial robot arm moving in a dark factory, sparks and a single warm work light."),
("x7_vault","A heavy round bank vault door slowly closing in a dark vault corridor, cold light."),
("x8_rainstreet","A city street at night in the rain, reflections of traffic lights on wet asphalt, no signs readable."),
("x9_village","A remote stone mountain village in the Himalayas at dusk below snowy peaks, prayer-flag-free, quiet, no people."),
("x10_icecrack","Close-up of a glacier surface with a deep crack and meltwater running into it, blue ice."),
("x11_fireworks","Fireworks bursting over a dark city skyline at night, reflections on a river, celebratory."),
("x12_dome","A generic neoclassical domed government building at dusk with lit columns, no flags, no signs."),
("x13_orbit","The Earth seen from orbit at night, city lights glowing across continents, thin blue atmosphere line."),
("x14_newsroom","An empty newsroom at night filled with many glowing screens showing blurred unreadable charts and maps.")]
MO={k:"Continue from this image: slow cinematic camera move, subtle natural motion in the scene." for k,_ in IM}
MO.update({"x1_gaspump":"Continue from this image: slow push-in on the gas pump, rain falling through the light.","x2_cargo":"Continue from this image: slow aerial tracking shot above the container ship moving across the sea.",
"x3_radar":"Continue from this image: the radar sweep rotates on the screens, slow push-in.","x4_refinery":"Continue from this image: flares flicker and steam drifts, slow lateral camera move.",
"x5_chip":"Continue from this image: light pulses race across the circuit traces, slow macro push-in.","x6_robot":"Continue from this image: the robot arm swings and welds, sparks fly, slow push-in.",
"x7_vault":"Continue from this image: the vault door swings slowly shut with a heavy motion.","x8_rainstreet":"Continue from this image: rain falls, traffic light reflections ripple, slow push forward.",
"x9_village":"Continue from this image: slow aerial drift over the village toward the snowy peaks, mist moving.","x10_icecrack":"Continue from this image: meltwater flows faster into the crack, small ice pieces fall, slow push-in.",
"x11_fireworks":"Continue from this image: more fireworks burst and fall slowly over the skyline, reflections shimmer.","x12_dome":"Continue from this image: slow push-in toward the domed building as clouds move fast overhead.",
"x13_orbit":"Continue from this image: slow orbital drift over the night side of the Earth, city lights passing below.","x14_newsroom":"Continue from this image: slow dolly through the empty newsroom, screens flickering."})
os.chdir(P+'/images')
procs=[subprocess.Popen(['codex','exec','--skip-git-repo-check','--sandbox','workspace-write','-C','.',f"Generate ONE image with your image generation tool, landscape 16:9, then save it in the current directory as {n}.png. {STYLE} {d}"],stdin=subprocess.DEVNULL,stdout=open(n+'.log','w'),stderr=subprocess.STDOUT) for n,d in IM]
for p in procs: p.wait()
ok=[n for n,_ in IM if os.path.exists(n+'.png')]; print('images',ok,flush=True)
vids=[];names=[]
for n in ok:
    subprocess.run(['sips','-s','format','jpeg','-Z','1600',n+'.png','--out',f'../clips/{n}_ref.jpg'],capture_output=True)
    vids.append({"title":"2026 "+n,"prompts":[MO[n]+" Photorealistic cinematic documentary footage, dark moody grade, slow deliberate camera move, no text, no logos, no people."],"attachments":[{"mimeType":"image/jpeg","dataBase64":base64.b64encode(open(f'../clips/{n}_ref.jpg','rb').read()).decode()}]}); names.append(n)
r=urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8765/api/sequences',data=json.dumps({"videos":vids}).encode(),headers={'Content-Type':'application/json'}))
J=dict(zip(names,json.loads(r.read())['job_ids'])); json.dump(J,open('../clips/jobs2.json','w')); print('muse',J,flush=True)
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
