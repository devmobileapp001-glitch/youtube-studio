"""Video 'January 10, 2027': tạo 43 ảnh Codex (2 đợt song song) theo shotlist-v1.md, rồi gửi Muse làm 17 clip, tách khung 24 fps 1280x720."""
import subprocess, json, base64, time, os, urllib.request
P='/Users/user/youtube-studio/channels/kinh-te-2027/production-2027-jan10'
STYLE="Photorealistic cinematic documentary still, 16:9 landscape, dark moody grade, deep shadows with cold blue tones and a single warm amber light, film grain, shallow depth of field. No text, no logos, no flags, no insignia, no readable writing or numbers anywhere. No people."
IM=[
("j01_calendar","A paper wall calendar hanging in a dim room, one day square circled in red ink, all numbers blurred and unreadable, a warm desk lamp below."),
("j04_clock","An old round wall clock in an empty dark office, second hand moving, papers on a desk below, quiet."),
("j05_containers","Stacks of shipping containers at a port at night, one red warning light glowing on a gate, wet asphalt reflections, no markings."),
("j06_shipport","A giant container ship entering a harbor at dusk, two tugboats at its sides, container stacks plain and unmarked."),
("j07a_rareore","Samples of rare earth ore and oxide powders in several colors on a dark stone tray, laboratory light, macro."),
("j07b_soy","Close-up of dry yellow soybeans pouring from cupped hands back into a full sack, warm light, hands only no face."),
("j09_livingroom","An American living room in the evening, warm lamp, a TV, a game console and toys on a shelf, no logos, no people."),
("j11_table","A long empty negotiation table with two facing rows of chairs, glasses of water and closed folders, tall windows, no flags."),
("j14_crane","Ship-to-shore cranes lifting containers off a cargo ship at a busy port in daylight, clouds overhead, unmarked containers."),
("j15a_board","Close-up of an opened smartphone showing its circuit board and tiny components, macro, dark background."),
("j15b_motor","Cutaway of an electric car motor showing copper windings and magnets on a workshop bench, dramatic light."),
("j15c_jet","A generic fighter jet parked in a dark hangar, seen in silhouette with rim light, no insignia, no markings."),
("j16_harvest","A combine harvester working a golden soybean field at sunset, dust in the air, driver not visible."),
("j19_skyline","A distant night skyline of a large modern South China coastal city with glowing towers across a bay, no readable signs."),
("j20_hourglass","An hourglass on a wooden desk with sand running through, one warm lamp, dark room."),
("j21_dam","A large concrete dam holding back a reservoir, water spilling lightly over the top, overcast evening."),
("j23_warehouse","A tall warehouse with high racks of plain unlabeled cardboard boxes, long aisle, cold light."),
("j26_powder","Orange-red rare earth oxide powder falling from a metal scoop into a glass dish in a laboratory, backlit."),
("j27_mine","A terraced open-pit mine at dusk, layered rock walls, a parked excavator, no people."),
("j28_switches","An old industrial control panel with dozens of toggle switches and small indicator lamps, some blinking, dark room."),
("j30_conveyor","A distribution center conveyor belt carrying plain cardboard boxes, long perspective, motion."),
("j31_charger","Close-up of a phone charger and coiled cable inside an open canvas bag on a table, no logos."),
("j32_tree","Wrapped gift boxes and toys under a decorated Christmas tree with twinkling lights in a dark living room, no logos."),
("j33a_sofa","A new sofa in a quiet living room by a window at dusk, warm lamp light."),
("j33b_tools","An open metal toolbox with hand tools, wrenches and a cordless drill on a workbench, no brand names."),
("j36_register","A supermarket checkout counter at night with the cash drawer open, conveyor belt empty, display unreadable."),
("j37_pricetag","Close-up of a blank paper price tag hanging on a store shelf edge, products blurred behind, no numbers."),
("j38_farm","An Iowa farm at dawn: red barn, metal grain silos and flat fields to the horizon, mist low over the ground."),
("j40_sacks","Stacks of plain burlap sacks of grain in a farm storehouse, light beams through a doorway, no printing."),
("j41_silo","Inside a nearly empty grain silo, a small pile of grain on the floor, light streaming through gaps in the roof."),
("j42_factory","An electronics factory assembly line with robotic arms working, bright white light, no people, no logos."),
("j43_cnport","A large container terminal in East Asia at night, endless stacks of containers waiting under floodlights, generic, no text."),
("j45_bridge","A cable-stayed bridge disappearing into fog in both directions, seen from the middle of the deck, empty."),
("j46_sea","A rough sea under a heavy overcast sky, big waves breaking, spray, cold light."),
("j47_fork","A fork in a dirt road in a misty forest, three paths leading away into fog."),
("j51_valve","A large industrial valve wheel on steel pipes being turned tight, steam escaping, dark plant; hands not visible."),
("j57_papers","A stack of official documents on a desk with a rubber stamp and a fountain pen, text blurred and unreadable, lamp light."),
("j58_aisle","A warehouse aisle with a parked forklift and pallets of wrapped goods, quiet, cold light."),
("j59a_drums","Sealed plain steel drums stacked on a dockside next to a ship, evening light, no labels."),
("j59b_soyload","Soybeans pouring from a conveyor spout into the open hold of a bulk carrier ship, golden dust, port at sunset."),
("j60_trucks","A line of container trucks driving on a highway at dusk with headlights on, long exposure feel, no logos."),
("j62_pen","An uncapped fountain pen resting on a blank sheet of paper on a dark desk, single lamp."),
("j63_cart","An empty shopping cart rolling slowly down a quiet supermarket aisle at night, shelves blurred, no labels."),
]
CLIPS={'j01_calendar','j04_clock','j06_shipport','j14_crane','j16_harvest','j20_hourglass','j26_powder','j28_switches','j30_conveyor','j32_tree','j38_farm','j42_factory','j46_sea','j51_valve','j59b_soyload','j60_trucks','j63_cart'}
MO={k:"Continue from this image: slow cinematic camera move with natural motion in the scene." for k,_ in IM}
MO.update({'j01_calendar':"Continue from this image: very slow push-in toward the circled day, lamp light flickers slightly.",
'j04_clock':"Continue from this image: the second hand ticks around, slow push-in toward the clock face.",
'j06_shipport':"Continue from this image: the ship glides slowly into the harbor, tugboats pushing, water churning.",
'j14_crane':"Continue from this image: the crane lifts a container off the ship, clouds drift.",
'j16_harvest':"Continue from this image: the harvester moves through the field, dust drifting in the low sun.",
'j20_hourglass':"Continue from this image: sand keeps running through the hourglass, slow push-in.",
'j26_powder':"Continue from this image: the orange powder pours slowly into the dish, fine dust in the light.",
'j28_switches':"Continue from this image: indicator lamps blink on and off across the panel, slow lateral move.",
'j30_conveyor':"Continue from this image: boxes travel along the conveyor belt toward the camera.",
'j32_tree':"Continue from this image: the tree lights twinkle softly, very slow push-in.",
'j38_farm':"Continue from this image: mist drifts over the fields as the sun rises, slow aerial drift.",
'j42_factory':"Continue from this image: robotic arms move and assemble along the line, slow tracking shot.",
'j46_sea':"Continue from this image: large waves roll and break, spray flies, camera sways slightly.",
'j51_valve':"Continue from this image: the valve wheel turns tight and steam hisses out, slow push-in.",
'j59b_soyload':"Continue from this image: soybeans stream into the ship's hold, golden dust rising.",
'j60_trucks':"Continue from this image: the trucks drive past along the highway, headlights streaking.",
'j63_cart':"Continue from this image: the empty cart rolls slowly down the aisle away from the camera."})
os.chdir(P+'/images')
def gen(batch):
    procs=[subprocess.Popen(['codex','exec','--skip-git-repo-check','--sandbox','workspace-write','-C','.',f"Generate ONE image with your image generation tool, landscape 16:9, then save it in the current directory as {n}.png. {STYLE} {d}"],stdin=subprocess.DEVNULL,stdout=open(n+'.log','w'),stderr=subprocess.STDOUT) for n,d in batch if not os.path.exists(n+'.png')]
    for p in procs: p.wait()
gen(IM[:22]); print('batch1 done',flush=True); gen(IM[22:]); print('batch2 done',flush=True)
gen(IM)  # thử lại ảnh lỗi 1 lần
have=[n for n,_ in IM if os.path.exists(n+'.png')]; print('images',len(have),'missing',[n for n,_ in IM if n not in have],flush=True)
ok=[n for n in have if n in CLIPS]
vids=[];names=[]
for n in ok:
    subprocess.run(['sips','-s','format','jpeg','-Z','1600',n+'.png','--out',f'../clips/{n}_ref.jpg'],capture_output=True)
    vids.append({"title":"jan10 "+n,"prompts":[MO[n]+" Photorealistic cinematic documentary footage, dark moody grade, slow deliberate camera move, no text, no logos, no people."],"attachments":[{"mimeType":"image/jpeg","dataBase64":base64.b64encode(open(f'../clips/{n}_ref.jpg','rb').read()).decode()}]}); names.append(n)
r=urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8765/api/sequences',data=json.dumps({"videos":vids}).encode(),headers={'Content-Type':'application/json'}))
J=dict(zip(names,json.loads(r.read())['job_ids'])); json.dump(J,open('../clips/jobs.json','w')); print('muse',J,flush=True)
t0=time.time()
while time.time()-t0<5400:
    st={k:json.load(urllib.request.urlopen(f'http://127.0.0.1:8765/api/jobs/{v}')) for k,v in J.items()}
    if all(s['status'] in ('done','failed','error','cancelled') for s in st.values()): break
    time.sleep(30)
os.chdir(P)
for k,d in st.items():
    if d['status']!='done' or not d.get('videos'): print(k,'FAILED',d['status']); continue
    src=d['videos'][0]['path']; os.makedirs(f'clips/{k}',exist_ok=True); subprocess.run(['cp',src,f'clips/{k}.mp4'])
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-vf','fps=24,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720','-q:v','4',f'clips/{k}/f_%03d.jpg'])
    print(k,'frames',len(os.listdir(f'clips/{k}')),flush=True)
print('ALL DONE')
