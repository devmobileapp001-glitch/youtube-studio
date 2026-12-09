"""Assemble the five 1080p renders and their Japanese dub."""
from pathlib import Path
import json
import re
import subprocess
import sys

FILM = Path(__file__).resolve().parent
PROJECT = FILM.parent


def ffmpeg(*args, **options):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", *map(str, args)], check=True, **options)


def stamp(seconds):
    milliseconds = round(seconds * 1000)
    minutes, remainder = divmod(milliseconds, 60_000)
    hours, minutes = divmod(minutes, 60)
    seconds, milliseconds = divmod(remainder, 1000)
    return f"{hours:02}:{minutes:02}:{seconds:02},{milliseconds:03}"


def main(work):
    captions = []
    picture = []
    offset = 0
    for part in range(1, 6):
        video = work / f"video{part}"
        part_file = work / f"picture{part}.mp4"
        # Each legacy renderer uses a different MP4 time base. Normalize before joining.
        ffmpeg("-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", video / "concat.txt",
            "-map", "0:v:0", "-c:v", "copy", "-video_track_timescale", "30000", part_file)
        picture.append(part_file)
        tail = "" if part == 1 else f"-part{part}"
        data = json.loads((FILM / f"timeline{tail}.json").read_text())
        for beat in data["beats"]:
            for line in beat["lines"]:
                captions.append(
                    f"{len(captions) + 1}\n{stamp(offset + line['at'])} --> {stamp(offset + line['end'])}\n{line['text']}\n"
                )
        offset += data["total"]

    assert offset == 705 and len(captions) == 46 and all(segment.is_file() for segment in picture)
    picture_list = work / "picture.txt"
    picture_list.write_text("".join(f"file '{segment}'\n" for segment in picture))
    audio_list = work / "audio.txt"
    audio_list.write_text("".join(f"file '{work / f'kokoro{i}/audio-mix.wav'}'\n" for i in range(1, 6)))
    norm = "loudnorm=I=-14:TP=-2.5:LRA=11"
    measure = ffmpeg(
        "-f", "concat", "-safe", "0", "-i", audio_list, "-af", f"{norm}:print_format=json",
        "-f", "null", "-", capture_output=True, text=True,
    )
    values = json.loads(re.findall(r"\{[^{}]+\}", measure.stderr)[-1])
    mapped = {"I": "input_i", "TP": "input_tp", "LRA": "input_lra", "thresh": "input_thresh", "offset": "target_offset"}
    norm += "".join(f":{'measured_' if key != 'offset' else ''}{key}={values[field]}" for key, field in mapped.items())
    temp = work / "crush-succubus-ja.mp4"
    ffmpeg("-v", "warning", "-y", "-f", "concat", "-safe", "0", "-i", picture_list,
        "-f", "concat", "-safe", "0", "-i", audio_list, "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy", "-af", norm, "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-metadata:s:a:0", "language=jpn", "-metadata", "title=好きな子がサキュバスだったら？",
        "-movflags", "+faststart", temp)
    (PROJECT / "crush-succubus-ja.srt").write_text("\n".join(captions), encoding="utf-8")
    return temp


if __name__ == "__main__":
    print(main(Path(sys.argv[1]).resolve()))
