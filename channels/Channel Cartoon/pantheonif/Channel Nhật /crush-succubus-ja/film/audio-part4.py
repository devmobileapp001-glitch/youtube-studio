"""Generate Part 4 (07:00–09:30, exact 150.0s) audio: Edge TTS (VO, Bo, Cleo, Max),
3 traps + Room 404 silver pendant blast + torrential rainstorm escape + Max targeted,
timeline-part4.json & captions-part4.srt."""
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
setup_timing(SRC / 'dialogue-ja.json', 4)
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/crush-succubus-part4-audio')
OUT.mkdir(parents=True, exist_ok=True)

VOICE_MAP = {'vo': 'vo', 'bo': 'bo', 'cleo': 'cleo', 'max': 'max'}

BEATS = [
    ('b14_three_traps', 0.0, 60.0, 'outdoor', [(0.8, 'vo', 'その日の午後。君は澪の正体を見ても、心を奪われなかった。彼女にとって、そんな相手はめったにいない。次に狙われるのは君だ。'), (10.5, 'cleo', '蓮、奥に銀のチャーム落としちゃって。暗いから、一緒に来てくれない？'), (15.2, 'bo', 'ごめん！ 母さんが待ってるから、もう帰る！'), (21.5, 'cleo', '蓮、疲れてるね。授業のあと、そこの喫茶店に行かない？ 二人で、ゆっくり。'), (29.8, 'bo', '明日、歴史の試験なんだ。ごめん、またね！'), (46.5, 'bo', '颯太？ 大丈夫か？'), (51.5, 'cleo', '蓮って、誘いに乗ってくれないんだね。')]),
    ('b15_room404_escape', 60.0, 115.0, 'indoor', [(60.8, 'vo', '鍵がかかる。明かりが消える。澪はもう、人のふりをしない。'), (102.5, 'bo', '頼む……こっちにいないでくれ！')]),
    ('b16_max_targeted', 115.0, 150.0, 'outdoor', [(115.8, 'vo', 'その夜、君の命を救ったのは、祖母の銀のペンダントだった。澪はもう同じ手には引っかからない。'), (122.8, 'bo', '颯太、大丈夫か？ なんで四〇四号室に来いって送ったんだ？'), (126.8, 'max', '俺じゃない。スマホは昨日ずっとロッカーに入れてた。おい、何で震えてるんだ？')]),
]

TOTAL = 150.0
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


def sfx_ping(at: float, vol: float = 0.22) -> None:
    for off, f in [(0.0, 1320), (0.28, 1760)]:
        tt = np.arange(round(0.18 * RATE)) / RATE
        y = np.sin(2 * np.pi * f * tt) * np.exp(-16 * tt)
        put(mix_bus, at + off, y.astype(np.float32), vol, 0.1)


def sfx_door_slam(at: float, vol: float = 0.42) -> None:
    tt = np.arange(round(0.45 * RATE)) / RATE
    y = np.sin(2 * np.pi * (88 * np.exp(-6 * tt) + 34) * tt) * np.exp(-8 * tt)
    put(mix_bus, at, y.astype(np.float32), vol, 0.0)


def sfx_zap_boom(rng: np.random.Generator, at: float, vol: float = 0.46) -> None:
    span = 1.4
    tt = np.arange(round(span * RATE)) / RATE
    zap = np.sin(2 * np.pi * (1600 * np.exp(-6 * tt) + 220) * tt) * np.exp(-8 * tt)
    boom = np.sin(2 * np.pi * (92 * np.exp(-4 * tt) + 32) * tt) * np.exp(-3.6 * tt)
    raw = rng.normal(size=len(tt)) * np.exp(-10 * tt) * 0.45
    put(mix_bus, at, (0.65 * zap + 0.95 * boom + raw).astype(np.float32), vol, 0.0)


def sfx_rain_bed(rng: np.random.Generator, t0: float, t1: float, vol: float = 0.062) -> None:
    span = t1 - t0
    tt = np.arange(round(span * RATE)) / RATE
    fade = np.minimum(1.0, tt / 0.8) * np.minimum(1.0, (span - tt) / 0.8)
    for pan in (-0.45, 0.45):
        raw = rng.normal(size=len(tt))
        sm = np.convolve(raw, np.ones(12) / 12.0, mode='same')
        put(mix_bus, t0, (sm * fade).astype(np.float32), vol, pan)


def sfx_thunder(rng: np.random.Generator, at: float, vol: float = 0.44) -> None:
    span = 3.0
    tt = np.arange(round(span * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    crack = raw * np.exp(-22 * tt)
    rumble = np.convolve(raw, np.ones(180) / 180.0, mode='same') * np.minimum(1.0, tt / 0.08) * np.exp(-1.1 * tt)
    put(mix_bus, at, (0.45 * crack + 1.30 * rumble).astype(np.float32), vol, 0.0)


def sfx_heartbeat(at: float, vol: float = 0.26) -> None:
    for dt, amp in [(0.0, 1.0), (0.22, 0.65)]:
        tt = np.arange(round(0.20 * RATE)) / RATE
        y = np.sin(2 * np.pi * (58 * np.exp(-4 * tt) + 34) * tt) * np.exp(-15 * tt)
        put(mix_bus, at + dt, y.astype(np.float32), vol * amp, 0.0)


def fmt_srt(sec: float) -> str:
    ms = round(max(0.0, sec + 420.0) * 1000)
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1_000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def main() -> None:
    rng = np.random.default_rng(202612034)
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
    while t_cur < TOTAL - 0.4:
        chord = chords[(step_i // 4) % len(chords)]
        in_action = 60.0 <= t_cur < 115.0
        add_groove_step(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
                        rng, t_cur, step_i, chord, energy=1.18 if in_action else 0.76, tick=(t_cur >= 38.0))
        t_cur += 0.30 if in_action else 0.42
        step_i += 1

    # Synced SFX
    sfx_ping(38.6, 0.24)               # Fake Max text message ping-ping!
    sfx_door_slam(57.2, 0.44)          # Room 404 slams locked by purple magic!
    sfx_thunder(rng, 63.0, 0.42)       # Lightning inside Room 404
    sfx_zap_boom(rng, 77.5, 0.48)      # SILVER PENDANT BLASTS CLEO BACK INTO WALL!
    sfx_door_slam(88.5, 0.38)          # Bo bursts open Room 404 door!
    sfx_rain_bed(rng, 96.5, 115.0, 0.068)
    sfx_thunder(rng, 99.0, 0.45)
    sfx_thunder(rng, 108.0, 0.42)
    for hb in (98.0, 100.5, 106.0, 141.0, 144.0, 147.0):
        sfx_heartbeat(hb, 0.26)
    sfx_thunder(rng, 139.0, 0.32)

    mix_bus[:] *= 1.65
    apply_ducking(mix_bus, speech_intervals, floor_gain=0.62, attack=0.06, release=0.20)
    master = mix_bus + voice_bus
    peak = float(np.max(np.abs(master)))
    if peak > 0.89:
        master *= (0.89 / peak)

    sf.write(OUT / 'audio-mix.wav', master.astype(np.float32), RATE, subtype='PCM_16')
    (SRC / 'timeline-part4.json').write_text(
        json.dumps({'total': TOTAL, 'offset': 420.0, 'rate': RATE, 'beats': timeline_beats}, indent=2),
        encoding='utf-8',
    )
    (SRC / 'captions-part4.srt').write_text('\n'.join(srt_entries), encoding='utf-8')
    print(f'Part 4 Audio OK -> {OUT / "audio-mix.wav"} ({TOTAL:.1f}s, {len(srt_entries)} lines)')


if __name__ == '__main__':
    main()
