"""Generate the Japanese dub with Kokoro ONNX and Misaki's Japanese front end."""
from functools import lru_cache
from pathlib import Path
import json
import os
import subprocess

import numpy as np
from scipy.signal import resample_poly

RATE = 48_000
VOICES = {
    "vo": ("jf_alpha", 1.03, ""),
    "bo": ("jm_kumo", 1.06, "蓮"),
    "cleo": ("jf_gongitsune", 1.02, "澪"),
    "max": ("jm_kumo", 1.15, "颯太"),
    "dylan": ("jm_kumo", 1.23, "大輝"),
    "boy2": ("jm_kumo", 1.18, "学生"),
    "mom": ("jf_tebukuro", 1.04, "母"),
    "okafor": ("jm_kumo", 0.95, "先生"),
}
windows = {}


def setup_timing(path, part):
    beats = json.loads(path.read_text(encoding="utf-8"))[part - 1]["beats"]
    for beat in beats:
        for line in beat["lines"]:
            windows[line["by"], line["text"]] = max(0.2, line["end"] - line["at"])


@lru_cache
def engine():
    from kokoro_onnx import Kokoro
    from misaki.ja import JAG2P
    import onnxruntime as ort

    folder = Path(os.environ.get("KOKORO_JA_MODEL_DIR", Path.home() / "lemo-opuscar/core/tts"))
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(folder / "kokoro-v1.0.onnx"), sess_options=options, providers=["CPUExecutionProvider"])
    return Kokoro.from_session(session, str(folder / "voices-v1.0.bin")), JAG2P()


def speaker_label(role):
    name = VOICES[role][2]
    return f"{name}： " if name else ""


def speak_japanese(role, text):
    model, phonemize = engine()
    preset, speed, _ = VOICES[role]
    reading = text.replace("澪", "みお").replace("颯太", "そうた").replace("蓮", "れん")
    reading = reading.replace("桜ヶ丘大学", "さくらがおか大学").replace("四〇四号室", "よんまるよんごうしつ")
    phonemes, _ = phonemize(reading)
    voice, sr = model.create(phonemes, voice=preset, speed=speed, is_phonemes=True)
    if sr != 24_000:
        raise ValueError(f"Expected Kokoro at 24 kHz, got {sr}")
    wave = resample_poly(voice, RATE, sr).astype(np.float32)
    active = np.flatnonzero(np.abs(wave) > 0.006)
    if not len(active):
        raise ValueError(f"Silent Japanese line for {role}: {text}")
    wave = wave[max(0, active[0] - 700):active[-1] + 2200]
    target = round(windows[role, text] * RATE)
    tempo = len(wave) / target
    if tempo < 0.80 or tempo > 1.20:
        print(f"Cue fit {role}: natural={len(wave)/RATE:.2f}s, target={target/RATE:.2f}s", flush=True)
    if abs(tempo - 1) > 0.025:
        pcm = subprocess.check_output([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE),
            "-ac", "1", "-i", "pipe:0", "-af", f"atempo={tempo:.6f}", "-f", "f32le", "pipe:1",
        ], input=wave.tobytes())
        wave = np.frombuffer(pcm, dtype=np.float32)
    wave = np.pad(wave[:target], (0, max(0, target - len(wave))))
    rms = float(np.sqrt(np.mean(wave * wave)))
    return wave * min(3.0, 0.115 / rms)
