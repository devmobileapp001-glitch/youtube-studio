"""Render Kokoro Japanese dialogue and export the frame-aligned cue sheet."""
import json
import os
import re
from pathlib import Path
import sys

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro
from misaki.ja import JAG2P
from scipy.io.wavfile import write
from scipy.signal import resample_poly

HERE = Path(__file__).resolve().parent
RATE = 48000
ROLES = {
    "語り": ("vo", "jf_alpha", 1.06, 0),
    "蓮": ("ren", "jm_kumo", 1.09, 1),
    "澪": ("mio", "jf_gongitsune", 1.03, 0),
    "誠司": ("seiji", "jm_kumo", .92, -3),
    "俊": ("shun", "jm_kumo", 1.01, -1),
    "黒田": ("kuroda", "jm_kumo", 1.08, -2),
    "店主": ("owner", "jf_tebukuro", 1.02, 0),
    "颯太": ("sota", "jm_kumo", 1.13, 2),
}
OFFSETS = (
    (2, 5, 8, 11, 14),
    (4, 7, 10, 13, 25, 31, 36),
    (6, 10, 24, 28, 32, 37, 43),
    (5, 9, 21, 25, 39, 45),
    (9, 12, 16, 20, 24, 35, 38, 45, 49),
    (6, 10, 19, 23, 28, 34, 43),
    (9, 15, 21, 25, 28, 32, 35, 39, 48),
    (8, 13, 17, 22, 27, 33, 38, 48, 52),
    (5, 10, 14, 19, 27, 34, 45, 51, 55, 61, 65, 68, 72),
    (8, 13, 17, 24, 28, 34, 39),
    (14, 18, 23, 36),
)

def seconds(clock):
    minute, second = map(int, clock.split(":"))
    return minute * 60 + second

def render(target):
    target.mkdir(parents=True, exist_ok=True)
    script = (HERE.parent / "script-ja.md").read_text()
    scenes = re.split(r"^## \d+ · (\d\d:\d\d)–(\d\d:\d\d) · .*?$", script, flags=re.M)
    model_dir = Path(os.environ.get("KOKORO_JA_MODEL_DIR", Path.home() / "lemo-opuscar/core/tts"))
    config = ort.SessionOptions()
    config.intra_op_num_threads = 2
    config.inter_op_num_threads = 1
    session = ort.InferenceSession(str(model_dir / "kokoro-v1.0.onnx"), sess_options=config,
                                   providers=["CPUExecutionProvider"])
    model = Kokoro.from_session(session, str(model_dir / "voices-v1.0.bin"))
    phonemize = JAG2P()
    cues = []
    for scene_index, (start, stop, block) in enumerate(zip(scenes[1::3], scenes[2::3], scenes[3::3])):
        lines = re.findall(r"^\*\*([^*]+):\*\* (.+?)\s*$", block, flags=re.M)
        lines = [(speaker, speech) for speaker, speech in lines if speaker in ROLES]
        offsets = OFFSETS[scene_index]
        if len(lines) != len(offsets):
            raise ValueError((scene_index, lines, offsets))
        end_scene = seconds(stop)
        previous_end = seconds(start)
        for offset, (speaker, speech) in zip(offsets, lines):
            role, voice, speed, shift = ROLES[speaker]
            reading = speech.translate(str.maketrans({"澪":"みお","蓮":"れん","俊":"しゅん","誠":"せい","司":"じ"}))
            reading = reading.replace("秋山", "あきやま").replace("親父さん", "おやじさん")
            phonemes, _ = phonemize(reading)
            wave, sr = model.create(phonemes, voice=voice, speed=speed, is_phonemes=True)
            pitch_rate = round(sr * 2 ** (shift / 12))
            wave = resample_poly(wave, RATE, pitch_rate).astype(np.float32)
            active = np.flatnonzero(np.abs(wave) > .006)
            if not active.size:
                raise ValueError(speech)
            wave = wave[max(0, active[0] - 2900):active[-1] + 4800]
            at = round(max(seconds(start) + offset, previous_end + .30) * 30) / 30
            end = at + len(wave) / RATE
            if end > end_scene:
                room = end_scene - at - .16
                if room < .64 * (end - at):
                    raise ValueError((speaker, speech, at, end))
                import subprocess
                pcm = subprocess.check_output([
                    "ffmpeg","-v","error","-f","f32le","-ar",str(RATE),"-ac","1","-i","pipe:0",
                    "-af",f"atempo={(end-at)/room:.6f}","-f","f32le","pipe:1",
                ], input=wave.tobytes())
                wave = np.frombuffer(pcm, dtype=np.float32)
                end = at + len(wave) / RATE
            rms = float(np.sqrt(np.mean(wave * wave)))
            wave = wave * min(3, .115 / rms)
            index = len(cues)
            write(target / f"line-{index:02d}.wav", RATE,
                  (np.clip(wave, -1, 1) * 32767).astype(np.int16))
            cues.append({"index":index,"at":round(at,6),"end":round(end,6),"by":role,"text":speech})
            previous_end = end
        print(f"Scene {scene_index + 1}: {len(lines)} cues, last ends {previous_end:.2f}", flush=True)
    (HERE / "dialogue-timed.json").write_text(json.dumps(cues, ensure_ascii=False, indent=2) + "\n")
    def srt(t):
        t = round(t * 1000)
        return f"{t//3600000:02d}:{t//60000%60:02d}:{t//1000%60:02d},{t%1000:03d}"
    (HERE.parent / "crush-father-yakuza-ja.srt").write_text("\n\n".join(
        f"{c['index']+1}\n{srt(c['at'])} --> {srt(c['end'])}\n{c['text']}" for c in cues
    ) + "\n")

if __name__ == "__main__":
    render(Path(sys.argv[1]))
