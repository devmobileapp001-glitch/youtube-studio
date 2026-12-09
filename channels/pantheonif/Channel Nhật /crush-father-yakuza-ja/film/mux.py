"""Normalize the Japanese stereo dub and attach picture and chapter metadata."""

import json
from pathlib import Path
import re
import subprocess
import sys

HERE = Path(__file__).resolve().parent
LENGTH = json.loads((HERE / "film.json").read_text())["duration"]
TITLE = "好きな人の父親がヤクザだったら？"
CHAPTERS = [
    (0, "スクリーンの写真"),
    (25, "桜が丘駅・16時10分"),
    (72, "喫茶こもれび"),
    (122, "ゲームセンターとプリントシール"),
    (175, "川沿いの橋"),
    (228, "母の店「おかえり」"),
    (282, "料亭の個室"),
    (336, "俊が渡した報告書"),
    (395, "町内会館・20時59分"),
    (469, "雨が上がった店先"),
    (513, "一週間後"),
]

def ffmpeg(*args, **options):
    return subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostdin", *map(str, args)], check=True, **options
    )

def write_chapters(work):
    metadata = [";FFMETADATA1", f"title={TITLE}"]
    ends = [start for start, _ in CHAPTERS[1:]] + [LENGTH]
    for (start, name), end in zip(CHAPTERS, ends, strict=True):
        metadata.extend([
            "[CHAPTER]", "TIMEBASE=1/1000", f"START={start*1000}", f"END={end*1000}", f"title={name}",
        ])
    target = work / "chapters.ffmeta"
    target.write_text("\n".join(metadata) + "\n", encoding="utf-8")
    return target

def master_audio(mix, dest):
    chain = "loudnorm=I=-14:TP=-2.5:LRA=11"
    measurement = ffmpeg("-i", mix, "-af", f"{chain}:print_format=json", "-f", "null", "-",
                         capture_output=True, text=True)
    values = json.loads(re.findall(r"\{[^{}]+\}", measurement.stderr)[-1])
    fields = {
        "measured_I": "input_i", "measured_TP": "input_tp", "measured_LRA": "input_lra",
        "measured_thresh": "input_thresh", "offset": "target_offset",
    }
    chain += "".join(f":{key}={values[value]}" for key, value in fields.items())
    # Match the sustained voice/ambience mix to -14 LUFS and protect decoded AAC peaks.
    chain += ",volume=1.08dB,alimiter=limit=0.80:attack=5:release=45:level=false:latency=true"
    chain += f",afade=t=out:st={LENGTH-.28}:d=0.28,atrim=duration={LENGTH}"
    temporary = dest.with_name(dest.stem + ".partial.m4a")
    ffmpeg("-v", "warning", "-xerror", "-y", "-i", mix, "-af", chain,
           "-c:a", "aac", "-ar", "48000", "-b:a", "192k", temporary)
    temporary.replace(dest)

def master_video(work, audio, dest):
    ffmpeg("-v", "warning", "-xerror", "-y", "-f", "concat", "-safe", "0", "-i",
           work / "render/concat.txt", "-i", audio, "-f", "ffmetadata", "-i", write_chapters(work),
           "-map", "0:v:0", "-map", "1:a:0", "-map_metadata", "2", "-map_chapters", "2",
           "-metadata:s:a:0", "language=jpn", "-c", "copy", "-movflags", "+faststart", dest)

if __name__ == "__main__":
    work = Path(sys.argv[1]).resolve()
    audio = work / "ja-master.m4a"
    if not audio.is_file():
        master_audio(work / "mix.wav", audio)
    if "--audio-only" not in sys.argv:
        master_video(work, audio, work / "crush-father-yakuza-ja.mp4")
