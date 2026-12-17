"""Generate the Japanese Kokoro stems at the authored shot times."""
import json
from pathlib import Path
import sys

import soundfile as sf
from japanese_voice import RATE, setup_timing, speak_japanese, windows

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cues = json.loads(Path(__file__).with_name("dialogue-timed.json").read_text())
setup_timing(cues)
for cue in cues:
    index, role, text = cue["index"], cue["by"], cue["text"]
    target = cue["end"] - cue["at"]
    windows[role, text] = target
    path = out / f"line-{index:02d}.wav"
    if not path.exists():
        wave = speak_japanese(role, text)
        assert len(wave) == round(target * RATE)
        sf.write(path, wave, RATE, subtype="PCM_16")
    print(f"{index:02d}/70 · {role}", flush=True)
