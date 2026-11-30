from pathlib import Path
import re, shutil, subprocess

root = Path('/Users/user/youtube-studio/CR7MV_The_Seventh_King_HyperFrames')
index_path, story_path = root / 'index.html', root / 'STORYBOARD.md'
index, story = index_path.read_text(), (root / 'STORYBOARD.md').read_text()
plan = [
    (27,.3),(12,0),(12,3),(12,21),(12,25),(12,28),(12,31),(12,54),
    (14,44),(14,48),(14,54),(12,75),(12,78),(12,81),(14,64),(12,93),(14,72),
    (12,120),(12,129),(12,138),(12,142),(12,150),(26,3),(12,159),(12,171),(12,186),
    (12,213),(12,222),(12,228),(12,243),(16,85),
    (12,282),(12,290),(12,297),(12,304),(12,311),
    (12,336),(14,0),(14,12),(12,348),(14,22),(12,360),
    (18,0),(18,20),(18,36),(18,60),(1,12),(19,8)
]
assert len(plan) == 48
durations = {}
for clip, _ in plan:
    if clip not in durations:
        durations[clip] = float(subprocess.check_output([
            'ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',
            str(root / f'assets/clips/{clip:02}.mp4')], text=True).strip())

pat = re.compile(r'<video\b[^>]*>')
matches = list(pat.finditer(index))
parts, cursor, changed = [], 0, 0
for m in matches:
    tag = m.group()
    ident = re.search(r' id="(?:bg|video)-(\d+)"', tag)
    if ident:
        n = int(ident.group(1))
        if 1 <= n <= 48:
            clip, media_start = plan[n-1]
            length = float(re.search(r'data-duration="([^"]+)"', tag).group(1))
            if media_start + length > durations[clip] + .001:
                raise ValueError(f'source window out of bounds: shot {n}, clip {clip}')
            tag = re.sub(r'\bsrc="[^"]+"', f'src="assets/clips/{clip:02}.mp4"', tag, count=1)
            tag = re.sub(r'\bdata-playback-start="[^"]+"', f'data-playback-start="{media_start:.3f}"', tag, count=1)
            parts.extend([index[cursor:m.start()], tag])
            cursor, changed = m.end(), changed + 1
parts.append(index[cursor:])
assert changed == 96, f'Expected 96 paired tags, found {changed}'
new_index = ''.join(parts)
revision = """

## Revision 2 — chronological career cut (2026-11-07)

Reassigned the 48 picture beats to distinct source moments while preserving the music, lyric timing, shot durations, and transitions. Each foreground shot stays paired with its intentional blurred fill layer.

| Film time | Chapter | Source direction |
| --- | --- | --- |
| 00:00–00:22.6 | Childhood and Sporting | Madeira, early football, Sporting academy and first-team material |
| 00:22.6–00:51.9 | Manchester United, first spell | First United years through 2008 trophies, then the 2009 departure transition |
| 00:51.9–01:38.5 | Real Madrid and Portugal EURO 2016 | Madrid unveiling, goals and trophies; EURO 2016 appears before the 2018 Juventus move |
| 01:38.5–01:56.5 | Juventus | Signing, arrival and match footage from the 2018–2021 period |
| 01:56.5–02:20.8 | Manchester United return | 2021-era shirt, Old Trafford return and match footage |
| 02:20.8–02:32.4 | Al Nassr | Saudi-club match footage after the second United spell |
| 02:32.4–02:42.9 | Portugal / legacy close | Late-career Portugal image and the “Obrigado, 7” tribute |

The old sequence opened with modern Portugal footage, jumped back to early interviews, and reused source ranges. This pass makes the career progression legible and removes repeated source moments. It excludes the redundant Portugal montage and unrelated Rolex footage from the active cut. Portugal is shown as a parallel national-team career, with EURO 2016 kept inside the Real Madrid years.
"""
marker = '## Revision 2 — chronological career cut'
if marker in story:
    story = story[:story.index(marker)] + revision
else:
    story += revision
backup = Path('/private/tmp/cr7_chronological_backup')
backup.mkdir(exist_ok=True)
if not (backup / 'index.html.before').exists():
    shutil.copy2(index_path, backup / 'index.html.before')
if not (backup / 'STORYBOARD.md.before').exists():
    shutil.copy2(story_path, backup / 'STORYBOARD.md.before')
index_path.write_text(new_index)
story_path.write_text(story)
print(f'Updated {changed} synchronized video tags; validated 48 source windows.')
