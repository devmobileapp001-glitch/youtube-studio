from pathlib import Path
import html, re, shutil, subprocess, runpy

project = Path('/Users/user/youtube-studio/CR7MV_The_Seventh_King_HyperFrames')
source_dir = Path('/Users/user/Downloads/X-Videos/CR7')
track = Path('/Users/user/Downloads/03_Am-thanh/Nhac-le/The_Seventh_King.mp3')
backup = Path('/private/tmp/cr7_chronological_backup')
assets = project / 'assets'
clips = assets / 'clips'
comps = project / 'compositions'
clips.mkdir(parents=True, exist_ok=True)
comps.mkdir(parents=True, exist_ok=True)

# The original asset numbers match the alphabetical source order; the source
# durations confirm the 01–27 mapping preserved in the former project.
sources = sorted(source_dir.glob('*.mp4'))
assert len(sources) == 27, f'Expected 27 source clips, found {len(sources)}'
for number, src in enumerate(sources, 1):
    shutil.copy2(src, clips / f'{number:02}.mp4')
shutil.copy2(track, assets / 'The_Seventh_King.mp3')
shutil.copy2(Path('/Users/user/.npm/_npx/30acb1c3e824064a/node_modules/hyperframes/dist/vendor/npm/gsap@3.15.0/dist/gsap.min.js'), assets / 'gsap.min.js')
shutil.copy2(backup / 'index.html.before', project / 'index.html')
shutil.copy2(backup / 'STORYBOARD.md.before', project / 'STORYBOARD.md')

# Rebuild the lyric layer from the preserved storyboard cues.
story = (project / 'STORYBOARD.md').read_text()
cue_re = re.compile(r'^- \*\*([0-9.]+)–([0-9.]+)s\*\* · clip \d+ from [^·]+ · (.+)$', re.M)
cues = []
for start, end, line in cue_re.findall(story):
    if line != 'instrumental movement':
        cues.append((float(start), float(end), line))
assert len(cues) == 40, f'Expected 40 lyric cues, found {len(cues)}'
lyric_nodes = []
lyric_js = []
for i, (start, end, line) in enumerate(cues, 1):
    lyric_nodes.append(
        f'<div id="lyric-{i:02}" class="clip lyric" data-start="{start:.3f}" data-duration="{end-start:.3f}">'
        f'<span class="line">{html.escape(line)}</span></div>'
    )
    lyric_js.append(
        f'tl.fromTo("#lyric-{i:02} .line", {{opacity:0,y:14,filter:"blur(5px)"}}, '
        f'{{opacity:1,y:0,filter:"blur(0px)",duration:0.32,ease:"power3.out"}}, {start:.3f});\n'
        f'tl.to("#lyric-{i:02} .line", {{opacity:0,y:-8,filter:"blur(3px)",duration:0.22,ease:"power2.in"}}, {max(start,end-0.24):.3f});'
    )
lyrics_html = '''<template>
<style>
#root{position:absolute;inset:0;pointer-events:none;font-family:"Outfit",sans-serif}
.lyric{position:absolute;left:0;right:0;bottom:74px;text-align:center;pointer-events:none}
.line{display:inline-block;max-width:1040px;padding:10px 30px;color:#f5f2eb;font-size:38px;line-height:1.2;font-weight:600;letter-spacing:.01em;text-shadow:0 3px 12px #000,0 0 20px rgba(0,0,0,.6)}
</style>
<div id="root" data-composition-id="lyrics" data-width="1920" data-height="1080">
''' + '\n'.join(lyric_nodes) + '''
</div>
<script>
const tl=gsap.timeline({paused:true});
''' + '\n'.join(lyric_js) + '''
window.__timelines["lyrics"]=tl;
</script>
</template>
'''
(comps / 'lyrics.html').write_text(lyrics_html)

titles_html = '''<template>
<style>
#root{position:absolute;inset:0;pointer-events:none;font-family:"Oswald",sans-serif;color:#f5f2eb}
.title{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0;background:linear-gradient(180deg,rgba(9,9,12,.30),rgba(9,9,12,.04) 52%,rgba(9,9,12,.45))}
.title h1{margin:0;color:#e0bf73;font-size:72px;line-height:1;letter-spacing:.08em;text-shadow:0 4px 22px #000}
.title p{margin:18px 0 0;font-family:"Outfit",sans-serif;font-size:24px;letter-spacing:.24em;text-transform:uppercase;text-shadow:0 3px 14px #000}
</style>
<div id="root" data-composition-id="titles" data-width="1920" data-height="1080">
  <div id="title-open" class="clip title" data-start="0" data-duration="4.5"><h1>FROM MADEIRA</h1><p>THE SEVENTH KING</p></div>
  <div id="title-close" class="clip title" data-start="154.5" data-duration="8.373"><h1>THE SEVENTH KING</h1><p>CRISTIANO RONALDO · 7</p></div>
</div>
<script>
const tl=gsap.timeline({paused:true});
for(const id of ["title-open","title-close"]){tl.fromTo("#"+id,{opacity:0},{opacity:1,duration:.45,ease:"power2.out"},document.getElementById(id).dataset.start*1);tl.to("#"+id,{opacity:0,duration:.45,ease:"power2.in"},document.getElementById(id).dataset.start*1+document.getElementById(id).dataset.duration*1-.45)}
window.__timelines["titles"]=tl;
</script>
</template>
'''
(comps / 'titles.html').write_text(titles_html)
print(f'Restored project assets: {len(sources)} originals, audio, GSAP, {len(cues)} lyric cues, title cards.')
runpy.run_path('/Users/user/youtube-studio/_tmp_reorder_cr7.py', run_name='__main__')
