"""Microsoft Edge TTS (free neural voices) helper with disk cache and smooth ducking."""
from pathlib import Path
import asyncio
import hashlib
import subprocess
import edge_tts
import numpy as np

RATE = 48_000

EDGE_VOICES = {
    'vo':     ('en-US-AndrewNeural',      '+10%', '+0Hz'),
    'bo':     ('en-US-BrianNeural',       '+8%',  '+2Hz'),
    'cleo':   ('en-US-EmmaNeural',        '+8%',  '+2Hz'),
    'max':    ('en-US-RogerNeural',       '+6%',  '-2Hz'),
    'june':   ('en-US-AnaNeural',         '+6%',  '+0Hz'),
    'mom':    ('en-US-JennyNeural',       '+2%',  '-2Hz'),
    'tanner': ('en-US-ChristopherNeural', '+4%',  '+0Hz'),
}

DEFAULT_CACHE = Path('/tmp/edge-tts-cache-pantheonif')


async def _synth_mp3(text: str, voice: str, rate: str, pitch: str) -> bytes:
    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    buf = bytearray()
    async for chunk in comm.stream():
        if chunk['type'] == 'audio':
            buf.extend(chunk['data'])
    return bytes(buf)


def _decode_mp3(mp3_bytes: bytes) -> np.ndarray:
    proc = subprocess.run(
        ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-f', 'mp3', '-i', 'pipe:0',
         '-f', 'f32le', '-ac', '1', '-ar', str(RATE), 'pipe:1'],
        input=mp3_bytes,
        capture_output=True,
        check=True,
    )
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def speak_edge(by: str, text: str, speed_mult: float = 1.0, cache_dir: Path = DEFAULT_CACHE) -> np.ndarray:
    """Synthesize speech using Microsoft Edge TTS, cached locally as MP3."""
    voice, base_rate, pitch = EDGE_VOICES[by]
    if speed_mult != 1.0:
        base_pct = int(base_rate.replace('%', '').replace('+', ''))
        pct = round((1 + base_pct / 100.0) * speed_mult * 100 - 100)
        rate_str = f'{pct:+d}%'
    else:
        rate_str = base_rate

    cache_dir.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha1(f'{voice}|{rate_str}|{pitch}|{text}'.encode('utf-8')).hexdigest()
    mp3_path = cache_dir / f'{key}.mp3'

    if mp3_path.exists() and mp3_path.stat().st_size > 100:
        mp3_bytes = mp3_path.read_bytes()
    else:
        last_err = None
        mp3_bytes = b''
        for _ in range(3):
            try:
                mp3_bytes = asyncio.run(_synth_mp3(text, voice, rate_str, pitch))
                if len(mp3_bytes) > 100:
                    mp3_path.write_bytes(mp3_bytes)
                    break
            except Exception as exc:
                last_err = exc
        if len(mp3_bytes) <= 100:
            raise RuntimeError(f'Edge TTS failed for {by}: {text!r}') from last_err

    wave = _decode_mp3(mp3_bytes)
    idx = np.where(np.abs(wave) > 0.008)[0]
    if len(idx):
        wave = wave[max(0, idx[0] - 500): min(len(wave), idx[-1] + 1800)]
    rms = float(np.sqrt(np.mean(wave * wave))) if len(wave) else 0.05
    gain = min(2.4, 0.105 / max(0.01, rms)) * (1.06 if by == 'cleo' else 1.0)
    return (wave * gain).astype(np.float32)


def apply_ducking(output: np.ndarray, intervals: list[tuple[float, float]],
                  floor_gain: float = 0.48, attack: float = 0.06, release: float = 0.18) -> None:
    """Smoothly duck background audio during dialogue intervals (in-place)."""
    n = len(output)
    env = np.ones(n, dtype=np.float32)
    atk_n = max(1, round(attack * RATE))
    rel_n = max(1, round(release * RATE))

    for t0, t1 in intervals:
        s = max(0, round(t0 * RATE))
        e = min(n, round(t1 * RATE))
        if e <= s:
            continue
        a0 = max(0, s - atk_n)
        if s > a0:
            ramp_down = np.linspace(1.0, floor_gain, s - a0, dtype=np.float32)
            env[a0:s] = np.minimum(env[a0:s], ramp_down)
        env[s:e] = np.minimum(env[s:e], floor_gain)
        r1 = min(n, e + rel_n)
        if r1 > e:
            ramp_up = np.linspace(floor_gain, 1.0, r1 - e, dtype=np.float32)
            env[e:r1] = np.minimum(env[e:r1], ramp_up)

    output *= env[:, None]
