"""Generate Part 5 (09:30–11:45, exact 135.0s) audio: Edge TTS (VO, Bo, Cleo, Max),
Rooftop Thunderstorm Climax + Crystal Shatter + Mirror Library Cliffhanger Ending,
timeline-part5.json & captions-part5.srt."""
from pathlib import Path
import json
import sys
import numpy as np
import soundfile as sf

CHANNEL_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(CHANNEL_ROOT / 'bo-cong-cu/am-thanh'))
from tts_edge import RATE, apply_ducking
from japanese_voice import speak_japanese, speaker_label, setup_timing  # noqa: E402
from ambience import add_groove_step, add_ambient_bed  # noqa: E402

SRC = Path(__file__).resolve().parent
setup_timing(SRC / 'dialogue-ja.json', 5)
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/crush-succubus-part5-audio')
OUT.mkdir(parents=True, exist_ok=True)

VOICE_MAP = {'vo': 'vo', 'bo': 'bo', 'cleo': 'cleo', 'max': 'max'}

BEATS = [
    ('b17_rooftop_climax', 0.0, 85.0, 'outdoor', [(0.8, 'vo', '逃げても颯太は助からない。親友を取り戻すために、君は嵐の中へ踏み込む。'), (12.5, 'cleo', 'そのペンダントはもう効かない。普通の人じゃ数日しか持たないけど、正体を知っても近づいてきた蓮なら別。君の生気がひとしずくあれば、もう飢えずに済む。'), (23.5, 'bo', '颯太を放せ。僕が代わりになる。'), (39.0, 'vo', '澪は手が届かないと思っている。銀は、近づかなくても投げられる。'), (68.5, 'max', '蓮、下がれ！ ここから出よう！')]),
    ('b18_mirror_ending', 85.0, 135.0, 'indoor', [(86.0, 'vo', '翌朝、嵐は去っていた。澪も、いなくなっていた。'), (91.5, 'bo', 'なあ……今日、澪を見た人いる？'), (95.0, 'max', '澪？ 誰、それ。'), (99.5, 'vo', 'ロッカーも出席簿も、スマホの写真も。大学から、澪がいた痕跡がすべて消えていた。覚えているのは、君だけ。'), (124.0, 'vo', '澪はまた君を見つけた。今度は、誰も彼女の存在を知らない。逃げる？ それとも残る？ コメントで教えて。')]),
]

TOTAL = 135.0
N = round(TOTAL * RATE)
mix_bus = np.zeros((N, 2), dtype=np.float32)
voice_bus = np.zeros((N, 2), dtype=np.float32)


def put(bus: np.ndarray, at: float, wave: np.ndarray, vol: float = 1.0, pan: float = 0.0) -> None:
    s = round(at * RATE)
    if s >= len(bus) or s + len(wave) <= 0:
        return
    a = max(0, -s)
    b = min(len(wave), len(bus) - s)
    if b <= a:
        return
    seg = wave[a:b] * vol
    l_gain = np.sqrt(0.5 * (1.0 - np.clip(pan, -1.0, 1.0)))
    r_gain = np.sqrt(0.5 * (1.0 + np.clip(pan, -1.0, 1.0)))
    bus[s + a: s + b, 0] += seg * l_gain
    bus[s + a: s + b, 1] += seg * r_gain


def sfx_rain_bed(rng: np.random.Generator, t0: float, t1: float, vol: float = 0.062) -> None:
    span = t1 - t0
    tt = np.arange(round(span * RATE)) / RATE
    fade = np.minimum(1.0, tt / 0.8) * np.minimum(1.0, (span - tt) / 1.5)
    for pan in (-0.45, 0.45):
        raw = rng.normal(size=len(tt))
        sm = np.convolve(raw, np.ones(12) / 12.0, mode='same')
        put(mix_bus, t0, (sm * fade).astype(np.float32), vol, pan)


def sfx_thunder(rng: np.random.Generator, at: float, vol: float = 0.46) -> None:
    span = 3.2
    tt = np.arange(round(span * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    crack = raw * np.exp(-22 * tt)
    rumble = np.convolve(raw, np.ones(180) / 180.0, mode='same') * np.minimum(1.0, tt / 0.08) * np.exp(-1.1 * tt)
    put(mix_bus, at, (0.48 * crack + 1.35 * rumble).astype(np.float32), vol, 0.0)


def sfx_crystal_shatter(rng: np.random.Generator, at: float, vol: float = 0.48) -> None:
    # CHOANG!! Shimmering crystalline explosion + deep power break boom
    span = 1.8
    tt = np.arange(round(span * RATE)) / RATE
    shimmer = np.zeros_like(tt)
    for f in (2100, 3150, 4280, 5600, 6900):
        shimmer += np.sin(2 * np.pi * f * tt + rng.uniform(0, 6.28)) * np.exp(-rng.uniform(4.5, 9.5) * tt)
    boom = np.sin(2 * np.pi * (96 * np.exp(-4 * tt) + 34) * tt) * np.exp(-3.2 * tt)
    put(mix_bus, at, (0.28 * shimmer + 0.95 * boom).astype(np.float32), vol, 0.0)


def sfx_chair_scrape(rng: np.random.Generator, at: float, vol: float = 0.18) -> None:
    tt = np.arange(round(0.45 * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    y = (0.5 * np.sin(2 * np.pi * 240 * tt) + 0.5 * raw) * np.sin(np.pi * tt / 0.45)
    put(mix_bus, at, y.astype(np.float32), vol, 0.15)


def sfx_final_thump(at: float, vol: float = 0.42) -> None:
    tt = np.arange(round(0.75 * RATE)) / RATE
    y = np.sin(2 * np.pi * (62 * np.exp(-4 * tt) + 30) * tt) * np.exp(-4.5 * tt)
    put(mix_bus, at, y.astype(np.float32), vol, 0.0)


def fmt_srt(sec: float) -> str:
    ms = round(max(0.0, sec + 570.0) * 1000)
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1_000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def main() -> None:
    rng = np.random.default_rng(202612035)
    timeline_beats = []
    speech_intervals: list[tuple[float, float]] = []
    srt_entries = []
    srt_idx = 1

    for bid, t0, t1, env, lines in BEATS:
        beat_lines = []
        cursor = t0 + 0.4
        for pref_t, by, text in lines:
            at = max(cursor, pref_t)
            wave = speak_japanese(by, text)
            dur = len(wave) / RATE
            end = min(t1 - 0.15, at + dur)
            put(voice_bus, at, wave, vol=1.0, pan=0.0)
            speech_intervals.append((at, end))
            beat_lines.append({'by': by, 'text': text, 'at': round(at, 3), 'end': round(end, 3)})
            label = speaker_label(by)
            srt_entries.append(f'{srt_idx}\n{fmt_srt(at)} --> {fmt_srt(end)}\n{label}{text}\n')
            srt_idx += 1
            cursor = end + 0.25
        timeline_beats.append({'id': bid, 'start': t0, 'end': t1, 'env': env, 'lines': beat_lines})

    for _, t0, t1, env, _ in BEATS:
        add_ambient_bed(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan), rng, t0, t1, kind=env, vol=0.016)

    chords = [
        [110.0, 164.8, 196.0, 261.6],
        [87.3,  130.8, 174.6, 220.0],
        [98.0,  146.8, 196.0, 246.9],
        [82.4,  123.5, 164.8, 207.7],
    ]
    t_cur = 0.0
    step_i = 0
    while t_cur < TOTAL - 1.5:
        chord = chords[(step_i // 4) % len(chords)]
        climax = t_cur < 62.0
        add_groove_step(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
                        rng, t_cur, step_i, chord, energy=1.22 if climax else 0.52, tick=climax)
        t_cur += 0.28 if climax else 0.46
        step_i += 1

    # Synced SFX
    sfx_rain_bed(rng, 0.0, 76.0, 0.064)
    sfx_thunder(rng, 8.5, 0.46)          # Rooftop lightning Cleo reveal
    sfx_thunder(rng, 45.5, 0.48)         # Lightning charges Bo's silver necklace!
    sfx_crystal_shatter(rng, 55.2, 0.50) # CHOANG!! Purple crystal shatters!
    sfx_chair_scrape(rng, 109.5, 0.20)   # Library opposite chair pulls out
    sfx_final_thump(122.8, 0.45)         # Final shadow heart-tail THUMP!

    mix_bus[:] *= 1.65
    apply_ducking(mix_bus, speech_intervals, floor_gain=0.62, attack=0.06, release=0.20)
    master = mix_bus + voice_bus
    peak = float(np.max(np.abs(master)))
    if peak > 0.89:
        master *= (0.89 / peak)

    sf.write(OUT / 'audio-mix.wav', master.astype(np.float32), RATE, subtype='PCM_16')
    (SRC / 'timeline-part5.json').write_text(
        json.dumps({'total': TOTAL, 'offset': 570.0, 'rate': RATE, 'beats': timeline_beats}, indent=2),
        encoding='utf-8',
    )
    (SRC / 'captions-part5.srt').write_text('\n'.join(srt_entries), encoding='utf-8')
    print(f'Part 5 Audio OK -> {OUT / "audio-mix.wav"} ({TOTAL:.1f}s, {len(srt_entries)} lines)')


if __name__ == '__main__':
    main()
