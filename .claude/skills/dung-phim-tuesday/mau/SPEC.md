<!-- ngày: 2026-10-30 | loại: spec dựng phim | nguồn: ../script.md v2, src/timing.json, phong-cach-dung-phim.md | tags: Tuesday Glitch, video 4, HyperFrames, shot list | tóm tắt: spec dựng 13 cảnh (7:12) cho "What If You Could See Which Friends Will Last 10 Years?" -->
# SPEC: What If You Could See Which Friends Will Last 10 Years? (7:12, 1920×1080, 30 fps)

## Must read before building a scene
1. `/Users/user/youtube-studio/channels/tuesday-glitch/phong-cach-dung-phim.md`: the channel's MANDATORY edit standard (≥4 depth layers, foreground in ≥70% of shots, nothing still > 0.5 s, camera always moving, shot 2.5–4 s, ≥3 shot sizes per scene, glitch beat = pause → push-in → slow-mo → hit). Section 7 is the pre-render checklist.
2. `/Users/user/youtube-studio/channels/tuesday-glitch/bible.md` (dark palette update at the bottom overrides the pastel world). NPCs are never purple; purple + yellow hoodie + yellow cup = TUE only. Glitch colours only `#00E5FF` + `#FF2E88`.
3. `../script.md`: the shot descriptions (*italics*) and lines.
4. `src/rig_lib.js` (TUE()/NPC rig API) and `src/build.py` (placeholders, NPC types). Reference scenes from the previous film: `/Users/user/youtube-studio/channels/tuesday-glitch/videos/what-if-sell-sleep/film/src/scenes/c0.html … c5.html` (same rig, same idioms), and its backgrounds `src/bg/*.svg` (already copied here: apt, city, hall, kit, laund, mall, office, porch, sky).
5. The `/hyperframes` skill contract (load it).

## Project mechanics
- Edit **only** `src/scenes/<your chapters>.html` and new background files you create in `src/bg/` (name them as assigned). Do NOT edit `build.py`, `rig_lib.js`, `index.html`, `timing.py`, other agents' scenes. Need a helper? Define it inside your scene's script.
- Build: `python3 src/build.py` (rebuilds every compositions/*.html from src/scenes; safe to run any time). Check: `npx hyperframes check`. Look: `npx hyperframes snapshot --composition <cid> --frames 12 -o <your scratch dir>` and `--at` for exact moments (root-timeline seconds = chapter start + local time).
- Placeholders: `{{TUE:p}}`, `{{NPC:p:type}}`, `{{BG:name:id}}`, `{{RIGLIB}}`. Number tag: `{{NPC:p:dez#0.2|0.1|?}}` (values split by `|`), then `X.numShow(t)`, `X.numSet(i, n, t)` (switches value with RGB jitter), `X.numLive(i, a, b, seed)` (keeps it glitching). Tags render in JetBrains Mono: put `<div style="position:absolute;opacity:0;font-family:'JetBrains Mono'">0.2 YRS LEFT ∞</div>` inside your #root so the font loads.
- NPC types available: `dez`, `marnie`, `gus`, `kyle`, `date`, `waiter` (new), plus `boss`, `crush` (use for the 5B neighbor woman), `friend`, `coworker`, `neighbor`, `mom` (old). Strangers/passers-by: `friend`, `coworker`, `neighbor` WITHOUT a tag.
- TUE never lip-syncs (narrator is second person "you"). NPCs who speak get mouth beats on their lines (see old c4.html).
- Chapter duration is FIXED (from `src/timing.json`); your scene's root timeline must fill exactly that length. Voice is in index.html; your local times below are when each line starts inside your chapter.
- SFX: add `<audio id="<cid>-sfxNN" class="clip" src="assets/sfx/<name>.mp3" data-start="<local s>" data-duration="<≤2>" data-track-index="10" data-volume="0.3–0.6">` inside your scene root for visible actions. Available: click-soft, glitch-1, ping, pop, whoosh-short.
- On-screen text: US English, correct spelling, ≥ 28 px. Phone/screens show real readable content.
- Number tags: values in years, one decimal ("0.2", "47.0", "63.0", "0.01", "∞", "?"). Strangers: NO tag. Tags glitch alive (numLive) while visible.
- When done: write `notes/<cid>.md` (what each shot is, checklist section 7 results, known compromises).

## Chapters (local seconds; line text abbreviated)

### c0 Cold open · DINER · 18.95 s · lines vo00@0.5 vo01@5.25 vo02@12.46 · new bg `diner.svg`
Tuesday morning diner: booth, window to street (morning light), counter, pie case, coffee pot, napkin dispenser, menus, neon "OPEN" sign. 0–0.5: big motion immediately (camera slide past foreground ketchup bottle). Dez mid-laugh waving a fork. At ~5.6 ("And above his head, a number") Dez's tag pops in with glitch: pause 0.4 s → push-in 10% → slow-mo → glitch-1 hit. Tue's coffee cup freezes halfway (extreme close-up on cup + Tue's eyes). ~12.5 ECU tag "0.2". Title card at ~15.9–18.9: "WHAT IF YOU COULD SEE WHICH FRIENDS WILL LAST 10 YEARS?" (League Gothic, glitch split) over blurred diner.

### c1 The rule · STREET · 27.89 s · vo03@0.8 vo04@7.93 vo05@12.07 vo06@18.43 vo07@23.9 · bg `city`
Rush hour street. Strangers walk past (rig gait, no tags). Then barista in a café doorway (tag 1.5), mail carrier (0.4), landlord (3.0). Tags count down visibly (last digit ticking). vo06 "two weeks. Two Tuesdays": calendar/two Tuesday glitch graphic. vo07: Tue in shop-window reflection, nothing above his head, small shrug.

### c2 Phone + spreadsheet · TUE'S APT night · 50.94 s · vo08@0.8 vo09@7.89 vo10@11.81 vo11@20.94 vo12@23.8 vo13@41.02 · bg `apt`
Phone contacts with tiny tags scrolling; counter "312 CONTACTS". Giant glowing spreadsheet floats in the room; column header "10+ YEARS?" glows; very short column. Rows fly: "Kyle (gym) 0.01" (Kyle's photo; joke: resets each gym visit, show tag snapping back 0.01). Group chat "Boys Trip 2019", 8 faces all < 1.0, Tue presses "Leave group", confetti of tiny numbers. Tue as "CEO of friendship" (tie appears? small gag, low angle).

### c3 Marnie · OFFICE day · 22.84 s · vo14@1.0 (MARNIE speaks) vo15@4.29 vo16@11.78 vo17@15.56 · bg `office`
Marnie leans over cubicle wall with a phone photo of her cat in a tiny sweater (cat photo drawn). Timer gag "09:00 MIN/DAY". Tag 47.0 reveal ~11.8 → slow zoom on Tue's frozen face, coffee cup trembles. vo17: imagined flash-forward vignette (old Marnie + cat + kittens), glitch frame.

### c4 First date · CAFE evening · 22.28 s · vo18@0.8 vo19@5.99 vo20@14.99 · new bg `cafe.svg`
Nervous `date` guy with menu, tag 63.0. "two soups" menu gag (menu shows SOUP A / SOUP B). Tue hides behind menu. Waiter (`waiter`, NO tag) deadpan.

### c5 The numbers move · phone montage + OFFICE + walk home · 38.1 s · vo21@0.8 vo22@9.27 vo23@14.77 vo24@18.03 (MARNIE) vo25@21.01 vo26@26.19 vo27@34.3 · bgs `apt`, `office`, `city`
Tue declines Dez's calls; thumbs-up/"haha" replies on phone UI; Dez's photo tag 0.2 → 0.1 at ~14.8 (hit). OFFICE: Tue hiding from phone, Marnie's cat story, he asks a follow-up; 47.0 → 49.5. Walk home under streetlights, tags on people ticking up and down. vo26 "keeping score… watching you": tags subtly turn toward camera (eerie beat).

### c6 Experiments · GYM, OFFICE MEETING, HALLWAY · 64.69 s · vo28@0.8 vo29@4.93 vo30@16.75 vo31@26.92 vo32@40.51 vo33@44.13 vo34@51.61 vo35@55.6 vo36@61.13 · new bg `gym.svg`; `office`, `hall`
"EXPERIMENTS" clipboard title card (glitching). Exp 1 GYM: Tue gives Kyle a protein bar, "thanks, bro", tag stays 0.01 (it shakes, refuses to move). Exp 2 meeting: boss starts a joke, Tue laughs too early, boss 2.0 → 1.8. Exp 3 HALLWAY + elevator: woman from 5B (`crush` type) carrying a lamp, a plant and a second plant; Tue holds the elevator without looking; her faint tag 0.5 → 4.0. vo33 rule: graphic of a tag with an eye closed / "NOT LOOKING" idea. vo35–36: Dez's tag 0.1 on Tue's phone, slow push to Tue's face; end on silence beat.

### c7 Why Dez · DEZ'S APARTMENT (boxes) · 17.81 s · vo37@1.2 (DEZ) vo38@3.33 vo39@8.13 (DEZ) vo40@14.8 · new bg `dezapt.svg`
Tue knocks; Dez opens holding packing tape; boxes behind, one labeled "SEATTLE — KITCHEN". Dez tag 0.1. Dez's lines with mouth beats. vo40 "You were doing math": hold on Tue.

### c8 Flashback · HIGHWAY night (college years) · 42.51 s · vo41@1.5 vo42@12.58 vo43@20.08 vo44@33.24 (DEZ) vo45@36.1 · new bg `highway.svg`
Warm desaturated flashback grade (draw it warmer/softer, film-grain-like jitter of outlines), "8 YEARS AGO" caption. Broken-down car on shoulder, hazard lights blinking, 2 AM. Phone: calls to 4 people; Gus's call shows "missed: wedding in Ohio" then "11 missed calls from Gus" later. Headlights approach: young Dez in a terrible minivan, pajama pants, gas-station donut bag. "You okay? Cool. Want a donut?" Back to present at end (match cut on headlights → lamp).

### c9 Seattle is far + Gus ∞ · DEZ'S APARTMENT → TUE'S APT night · 22.85 s · vo46@0.8 vo47@10.66 vo48@12.97 vo49@18.86 · bgs `dezapt`, `apt`
Tue and Dez sit on boxes; Dez tag 0.1 flickering; map line to Seattle getting long. A hundred tiny "we should catch up" message bubbles pile up. Tue scrolls contacts at night: GUS photo (bad mustache), tag "∞" reveal at ~18.9 (pause → push-in → slow-mo → hit).

### c10 The call · TUE'S APT / GUS'S KITCHEN split screen · 34.08 s · vo50@1.4 (GUS) vo51@3.49 vo52@10.24 (GUS) vo53@18.4 vo54@25.74 · bgs `apt`, `kit`
1 AM, call rings once. Split screen: Tue on couch / Gus in kitchen holding a sleeping baby on his shoulder. Time-lapse: clock 1:00 → 3:00 while they talk. Gus tag stays ∞. vo54 lands on Tue's realization (warm light grows).

### c11 Friendsgiving · DEZ'S APARTMENT party · 39.19 s · vo55@1.5 vo56@8.9 vo57@22.56 (DEZ) vo58@24.15 vo59@28.64 vo60@33.54 · bg `dezapt` (same place as c7, now with paper plates, lopsided turkey, string lights, 6 friends on boxes)
Thursday. Tue stands, clinks plastic cup; on-screen text bubble (TUE never speaks): "I've been weird. I'm sorry." Phone shows flight confirmation "SEA · MAR 14 · NONREFUNDABLE". "You hate flying." Twist beat ~25.7–28.6: silence, Dez's tag 0.1 → 2.4 → 9.8 → shatters in cyan/pink → re-forms as "?" (biggest glitch moment of the film: pause → dolly zoom → slow-mo → hit). vo60 hold on both faces.

### c12 Ending · TUE'S APT 11:59 PM → phone → camera · 29.97 s · vo61@1.5 vo62@12.11 vo63@17.57 vo64@22.61 · bg `apt`
Clock 11:59 → 12:00; tags on phone photos fade one by one; spreadsheet folds up and vanishes. Quick cutaways: Marnie still talking cat; Kyle still Kyle. Phone buzz: "Dez: day 3. this city is just rain." + gray-sky photo. Tue looks into camera; a tiny glitching "?" appears near the viewer side. End card ~26–29.97: "New glitch every Tuesday. Subscribe." (match previous films' end card style).
