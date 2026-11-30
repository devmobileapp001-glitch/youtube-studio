"""Tạo 8 ảnh Codex (song song) rồi gửi Muse làm clip từ từng ảnh, chờ xong, tách khung 24 fps 1280x720."""
import subprocess, json, base64, time, os, urllib.request
P='/Users/user/youtube-studio/channels/kinh-te-2027/production-2026-nhin-lai-v2'
STYLE="Photorealistic cinematic documentary still, 16:9 landscape, dark moody grade, deep shadows with cold blue tones and a single warm amber light, film grain, shallow depth of field. No text, no logos, no flags, no insignia, no readable writing or numbers anywhere. No people."
IM=[("s06_dominoes","Black domino tiles standing apart from each other on a dark wooden table, scattered at different angles, one warm side light."),
("s07_press","A newspaper printing press running at speed in a dark print hall, paper rushing through rollers, no readable text."),
("s12_gavel","Close-up of a wooden judge's gavel resting on a bench under a single desk lamp."),
("s13_coast","Sunset over green mountains meeting a tropical sea, warm orange sky, generic coastline, no buildings or signs."),
("s15_scale","An antique brass balance scale weighing gold coins on a dark table, dramatic light."),
("s17_coinsflow","A stream of gold coins pouring into an open steel safe, slow motion feel, dark background."),
("s18_goldcrack","Extreme close-up of a cracked gold bar surface, a jagged crack running across it."),
("s19_storm","Storm clouds rolling over a dark sea at night with distant lightning flashes."),
("s23_lng","A liquefied natural gas carrier ship with large spherical tanks sailing on a calm sea at dusk, no markings."),
("s25_calendar","Pages of a paper wall calendar flipping in the wind in a dark room, numbers blurred and unreadable."),
("s26_stars","The Milky Way over a quiet desert at night, a few rocks in silhouette."),
("s29_pacific","A calm ocean at sunrise, gentle swells, golden light on the water, empty horizon."),
("s30_mooncity","A large full Moon rising above a city skyline at night, no readable signs."),
("s31_tankerred","An oil tanker silhouetted against a deep red sunset at sea, long shadow on the water."),
("s34b_plastic","Macro close-up of small white and clear plastic pellets piled together, soft studio light."),
("s34c_tractor","A tractor spreading fertilizer over a wide farm field at golden hour, dust in the light, driver not visible."),
("s35_receipt","A long supermarket receipt curling off a counter under dim light, printed text blurred and unreadable."),
("s36_stage","An empty dark stage with two microphones on stands, each lit by its own spotlight."),
("s38_book","An old open book with aged pages lit by candlelight on a wooden desk, text not readable."),
("s39_cash","Close-up of a fanned stack of generic paper banknotes with no readable denominations or text, dramatic light."),
("s42_rocket","A generic white rocket climbing through clouds trailing bright flame, no markings, seen from a distance."),
("s47_candles","Rows of small memorial candles burning in the dark, soft warm glow, respectful and quiet."),
("s50_ball","A football resting on the white line of a green pitch at night under stadium lights, close-up, no logos."),
("s56_pot","A pot of water boiling over on a gas stove in a dark kitchen, steam rising."),
("s59_coinsfall","Gold coins falling and scattering across a dark stone floor."),
("s61_redboard","A large electronic board of glowing red lights and falling lines in a dark hall, characters blurred and unreadable."),
("s67_domino","A single black domino tile standing on its edge, wobbling, about to fall, dark background, one light."),
("s71_neural","Abstract glowing network of light nodes and connections firing rapidly in darkness, like an artificial neural network.")]
CLIPS={'s07_press','s17_coinsflow','s19_storm','s25_calendar','s29_pacific','s42_rocket','s47_candles','s56_pot','s59_coinsfall','s61_redboard','s67_domino','s71_neural'}
MO={k:"Continue from this image: slow cinematic camera move with natural motion in the scene." for k,_ in IM}
MO.update({'s07_press':"Continue from this image: the press runs fast, paper rushing through the rollers, slow push-in.",'s17_coinsflow':"Continue from this image: gold coins keep pouring into the safe, slow motion.",
's19_storm':"Continue from this image: storm clouds roll over the sea, lightning flashes in the distance.",'s25_calendar':"Continue from this image: calendar pages flip rapidly one after another.",
's29_pacific':"Continue from this image: gentle swells roll, sunlight sparkles, slow aerial drift.",'s42_rocket':"Continue from this image: the rocket climbs higher through the clouds, flame trailing.",
's47_candles':"Continue from this image: candle flames flicker softly, slow lateral camera move.",'s56_pot':"Continue from this image: the water boils over and steam billows.",
's59_coinsfall':"Continue from this image: more gold coins fall and bounce, scattering across the floor, slow motion.",'s61_redboard':"Continue from this image: the red lines keep falling and flickering across the board.",
's67_domino':"Continue from this image: the domino wobbles back and forth on its edge.",'s71_neural':"Continue from this image: pulses of light race faster and faster through the network."})
os.chdir(P+'/images')
procs=[subprocess.Popen(['codex','exec','--skip-git-repo-check','--sandbox','workspace-write','-C','.',f"Generate ONE image with your image generation tool, landscape 16:9, then save it in the current directory as {n}.png. {STYLE} {d}"],stdin=subprocess.DEVNULL,stdout=open(n+'.log','w'),stderr=subprocess.STDOUT) for n,d in IM]
for p in procs: p.wait()
ok=[n for n,_ in IM if os.path.exists(n+'.png') and n in CLIPS]; print('images',[n for n,_ in IM if os.path.exists(n+'.png')],flush=True)
vids=[];names=[]
for n in ok:
    subprocess.run(['sips','-s','format','jpeg','-Z','1600',n+'.png','--out',f'../clips/{n}_ref.jpg'],capture_output=True)
    vids.append({"title":"2026 "+n,"prompts":[MO[n]+" Photorealistic cinematic documentary footage, dark moody grade, slow deliberate camera move, no text, no logos, no people."],"attachments":[{"mimeType":"image/jpeg","dataBase64":base64.b64encode(open(f'../clips/{n}_ref.jpg','rb').read()).decode()}]}); names.append(n)
r=urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8765/api/sequences',data=json.dumps({"videos":vids}).encode(),headers={'Content-Type':'application/json'}))
J=dict(zip(names,json.loads(r.read())['job_ids'])); json.dump(J,open('../clips/jobs3.json','w')); print('muse',J,flush=True)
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
