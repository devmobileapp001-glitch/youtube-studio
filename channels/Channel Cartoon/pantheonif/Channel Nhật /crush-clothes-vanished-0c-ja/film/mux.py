"""Build the Japanese MP4, captions and chapter track at the approved 1.25× pace."""
import json
from pathlib import Path
import re
import subprocess
import sys

HERE = Path(__file__).resolve().parent
SPEED = 1.25
LENGTH = 718 / SPEED
CHAPTERS = [
    (0, "好きな子と氷点下寸前で服が消えたら？"),
    (28, "３時間前・雪見岳の登山口"),
    (64, "北尾根を登る二人"),
    (100, "通行止めの道に吹雪"),
    (122, "無人の山小屋"),
    (174, "服が消える"),
    (200, "幕でしのぐ作戦"),
    (228, "屋根裏の古い日誌"),
    (293, "真夜中のスープ"),
    (363, "マイナス２度、薪小屋へ"),
    (428, "吹雪に浮かぶ明かり"),
    (483, "一枚の毛布"),
    (529, "夜明けと救助の明かり"),
    (583, "大輝が扉を蹴るまであと１０分"),
    (633, "氷の時計を溶かす"),
    (673, "山岳救助隊で大輝の番"),
]


def ffmpeg(*args, **options):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", *map(str, args)], check=True, **options)


def milliseconds(seconds):
    return round(seconds * 1000 / SPEED)


def stamp(seconds):
    count = milliseconds(seconds)
    minutes, count = divmod(count, 60_000)
    hours, minutes = divmod(minutes, 60)
    seconds, count = divmod(count, 1000)
    return f"{hours:02}:{minutes:02}:{seconds:02},{count:03}"


def captions(dest):
    raw = json.loads((HERE / "dialogue-timed.json").read_text(encoding="utf-8"))
    groups = []
    for cue in raw:
        if groups and cue["at"] == groups[-1]["at"] and cue["text"] == groups[-1]["text"]:
            groups[-1]["end"] = max(groups[-1]["end"], cue["end"])
        else:
            groups.append(cue.copy())
    assert all(a["end"] <= b["at"] for a, b in zip(groups, groups[1:]))
    with dest.open("w", encoding="utf-8") as f:
        for index, cue in enumerate(groups, 1):
            f.write(f"{index}\n{stamp(cue['at'])} --> {stamp(cue['end'])}\n{cue['text']}\n\n")


def write_chapters(work):
    title = "気温０度、好きな子と山小屋で服が消えたら？"
    metadata = [";FFMETADATA1", f"title={title}"]
    ends = [t for t, _ in CHAPTERS[1:]] + [718]
    for (start, name), end in zip(CHAPTERS, ends, strict=True):
        metadata.extend(["[CHAPTER]", "TIMEBASE=1/1000", f"START={milliseconds(start)}", f"END={milliseconds(end)}", f"title={name}"])
    chapters = work / "chapters.ffmeta"
    chapters.write_text("\n".join(metadata) + "\n", encoding="utf-8")

    return chapters


def master_audio(audio, output):
    chain = "atempo=1.25,loudnorm=I=-14:TP=-2.5:LRA=11"
    measured = ffmpeg("-i", audio, "-af", f"{chain}:print_format=json", "-f", "null", "-", capture_output=True, text=True)
    values = json.loads(re.findall(r"\{[^{}]+\}", measured.stderr)[-1])
    keys = {"measured_I": "input_i", "measured_TP": "input_tp", "measured_LRA": "input_lra", "measured_thresh": "input_thresh", "offset": "target_offset"}
    chain += "".join(f":{key}={values[field]}" for key, field in keys.items())
    chain += f",apad=whole_dur={LENGTH},atrim=duration={LENGTH}"
    ffmpeg("-v", "warning", "-xerror", "-n", "-i", audio, "-af", chain,
        "-c:a", "aac", "-ar", "48000", "-b:a", "192k", output)


def master(picture, audio, work, output):
    chapters = write_chapters(work)
    ffmpeg("-v", "warning", "-xerror", "-n", "-f", "concat", "-safe", "0", "-i", picture,
        "-i", audio, "-f", "ffmetadata", "-i", chapters, "-map", "0:v:0", "-map", "1:a:0",
        "-map_metadata", "2", "-map_chapters", "2", "-c", "copy",
        "-metadata:s:a:0", "language=jpn", "-movflags", "+faststart", output)
    captions(output.with_suffix(".srt"))


if __name__ == "__main__":
    work = Path(sys.argv[1]).resolve()
    audio = work / "ja-master.m4a"
    if not audio.exists():
        master_audio(work / "audio/pinecrest-mix.wav", audio)
    if "--audio-only" not in sys.argv:
        master(work / "render/concat.txt", audio, work, work / "crush-clothes-vanished-0c-ja.mp4")
