"""Generate Part 3 (04:00–07:00, exact 180.0s) audio: Edge TTS (VO, Bo, Mom, Mr. Okafor),
morning kitchen / classroom folklore / dark alley transformation music & SFX,
timeline-part3.json & captions-part3.srt."""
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
setup_timing(SRC / 'dialogue-ja.json', 3)
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/crush-succubus-part3-audio')
OUT.mkdir(parents=True, exist_ok=True)

# Voice mapping (US English Microsoft Edge Neural voices)
VOICE_MAP = {
    'vo': 'vo',
    'bo': 'bo',
    'mom': 'mom',
    'okafor': 'tanner',
}

# 3 dramatic beats covering 04:00 -> 07:00 (180.0s exact, relative t=0..180s)
BEATS = [
    ('b11_breakfast_news', 0.0, 55.0, 'indoor', [(1.2, 'vo', '翌朝。昨夜のことなんか忘れたふりで朝ご飯を食べていた。そのとき、スマホが震えた。'), (11.5, 'mom', '蓮、おばあちゃんのペンダント、服の中に入れておきなさい。大学でなくさないでよ。'), (24.5, 'vo', '凶器も指紋もない。防犯カメラには何も映っていなかった。フロントの証言では、男性は一人で来たという。'), (44.5, 'mom', '蓮、どうしたの？ 大丈夫って顔じゃないよ。'), (48.6, 'bo', 'じゅ、授業に遅れる！ 行ってきます！')]),
    ('b12_hall_folklore', 55.0, 115.0, 'indoor', [(56.2, 'vo', '偶然だと自分に言い聞かせながら大学に着く。そこで澪に出くわす。'), (74.8, 'okafor', '八十四ページを開いて。サキュバスとは、人を惑わす姿で現れる悪魔です。'), (85.2, 'vo', '中世ヨーロッパの伝承では、サキュバスは夢の中に現れ、人の生気を吸い取るとされていた。'), (96.0, 'okafor', 'この物語では、誰もその顔を思い出せません。鏡にもカメラにも姿は映らない。正体を見抜けるのは、魔力に抗える者だけです。')]),
    ('b13_alley_feed', 115.0, 180.0, 'outdoor', [(116.4, 'vo', 'ただの昔話だと思いたかった。授業が終わって十分後、その怪物が人の生気を奪うのを見た。')]),
]

TOTAL = 180.0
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


def sfx_phone_buzz(at: float, vol: float = 0.16) -> None:
    for off in (0.0, 0.34):
        tt = np.arange(round(0.22 * RATE)) / RATE
        y = np.sin(2 * np.pi * 165 * tt) * (0.65 + 0.35 * np.sin(2 * np.pi * 24 * tt))
        env = np.minimum(1.0, tt / 0.02) * np.minimum(1.0, (0.22 - tt) / 0.03)
        put(mix_bus, at + off, (y * env).astype(np.float32), vol, 0.15)


def sfx_spoon_clink(at: float, vol: float = 0.24) -> None:
    tt = np.arange(round(0.42 * RATE)) / RATE
    y = (0.55 * np.sin(2 * np.pi * 2450 * tt) * np.exp(-14 * tt)
         + 0.35 * np.sin(2 * np.pi * 3880 * tt) * np.exp(-22 * tt)
         + 0.20 * np.sin(2 * np.pi * 1120 * tt) * np.exp(-18 * tt))
    put(mix_bus, at, y.astype(np.float32), vol, -0.10)


def sfx_whoosh(rng: np.random.Generator, at: float, span: float = 0.55, vol: float = 0.22, pan: float = 0.0) -> None:
    tt = np.arange(round(span * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    sm = np.convolve(raw, np.ones(18) / 18.0, mode='same')
    env = np.sin(np.pi * tt / span) ** 1.6
    put(mix_bus, at, (sm * env).astype(np.float32), vol, pan)


def sfx_school_bell(at: float, vol: float = 0.14) -> None:
    span = 1.45
    tt = np.arange(round(span * RATE)) / RATE
    ring = (np.sin(2 * np.pi * 1180 * tt) + 0.55 * np.sin(2 * np.pi * 1760 * tt)) * (0.55 + 0.45 * np.sin(2 * np.pi * 22 * tt))
    env = np.minimum(1.0, tt / 0.04) * np.exp(-1.3 * tt)
    put(mix_bus, at, (ring * env).astype(np.float32), vol, 0.0)


def sfx_pencil_snap(rng: np.random.Generator, at: float, vol: float = 0.26) -> None:
    tt = np.arange(round(0.10 * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    y = (0.65 * raw + 0.35 * np.sin(2 * np.pi * 1850 * tt)) * np.exp(-55 * tt)
    put(mix_bus, at, y.astype(np.float32), vol, -0.12)


def sfx_heartbeat(at: float, vol: float = 0.24) -> None:
    for dt, amp in [(0.0, 1.0), (0.22, 0.65)]:
        tt = np.arange(round(0.20 * RATE)) / RATE
        y = np.sin(2 * np.pi * (58 * np.exp(-4 * tt) + 34) * tt) * np.exp(-15 * tt)
        put(mix_bus, at + dt, y.astype(np.float32), vol * amp, 0.0)


def sfx_transform_burst(rng: np.random.Generator, at: float, vol: float = 0.32) -> None:
    # Rising dark arcane swirl -> crackling detonation -> deep bass wing unfold!
    span = 3.4
    tt = np.arange(round(span * RATE)) / RATE
    freq = 65 + 160 * (tt / span) ** 1.8
    swirl = 0.45 * np.sin(2 * np.pi * freq * tt) * np.sin(np.pi * tt / span)
    raw = rng.normal(size=len(tt))
    crackle = np.convolve(raw, np.ones(12) / 12.0, mode='same') * np.exp(-2.8 * np.abs(tt - 1.8))
    boom = 0.90 * np.sin(2 * np.pi * 46 * np.maximum(0.0, tt - 1.65)) * np.exp(-2.6 * np.maximum(0.0, tt - 1.65)) * (tt >= 1.65)
    put(mix_bus, at, (swirl + 0.55 * crackle + boom).astype(np.float32), vol, 0.0)


def sfx_energy_drain(rng: np.random.Generator, t0: float, t1: float, vol: float = 0.14) -> None:
    span = t1 - t0
    tt = np.arange(round(span * RATE)) / RATE
    fade = np.minimum(1.0, tt / 0.8) * np.minimum(1.0, (span - tt) / 0.6)
    hum = (0.50 * np.sin(2 * np.pi * (92 + 12 * np.sin(2 * np.pi * 1.6 * tt)) * tt)
           + 0.30 * np.sin(2 * np.pi * 184 * tt)
           + 0.20 * np.sin(2 * np.pi * 276 * tt)) * fade
    raw = rng.normal(size=len(tt))
    shimmer = np.convolve(raw, np.ones(22) / 22.0, mode='same') * fade * 0.28
    put(mix_bus, t0, (hum + shimmer).astype(np.float32), vol, 0.0)


def sfx_wing_flap(rng: np.random.Generator, at: float, vol: float = 0.38) -> None:
    span = 0.85
    tt = np.arange(round(span * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    wind = np.convolve(raw, np.ones(35) / 35.0, mode='same')
    thump = np.sin(2 * np.pi * (72 * np.exp(-3.5 * tt) + 28) * tt) * np.exp(-4.2 * tt)
    env = np.sin(np.pi * tt / span) ** 1.3
    put(mix_bus, at, (0.75 * thump + 0.85 * wind * env).astype(np.float32), vol, 0.0)


def sfx_thunder_distant(rng: np.random.Generator, at: float, vol: float = 0.28) -> None:
    span = 2.6
    tt = np.arange(round(span * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    rumble = np.convolve(raw, np.ones(200) / 200.0, mode='same') * np.minimum(1.0, tt / 0.12) * np.exp(-1.3 * tt)
    put(mix_bus, at, rumble.astype(np.float32), vol, 0.0)


def fmt_srt(sec: float) -> str:
    # Offset by +240.0s so SRT matches full-film timestamps (04:00–07:00)
    ms = round(max(0.0, sec + 240.0) * 1000)
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1_000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def main() -> None:
    rng = np.random.default_rng(202612033)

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
            beat_lines.append({
                'by': by,
                'text': text,
                'at': round(at, 3),
                'end': round(end, 3),
            })
            label = speaker_label(by)
            srt_entries.append(f'{srt_idx}\n{fmt_srt(at)} --> {fmt_srt(end)}\n{label}{text}\n')
            srt_idx += 1
            cursor = end + 0.30
        timeline_beats.append({
            'id': bid,
            'start': t0,
            'end': t1,
            'env': env,
            'lines': beat_lines,
        })

    # Continuous ambient room beds
    for _, t0, t1, env, _ in BEATS:
        add_ambient_bed(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
                        rng, t0, t1, kind=env, vol=0.016)

    # Dynamic emotional underscore chords
    chords_dark = [
        [110.0, 164.8, 196.0, 261.6],  # Am7
        [87.3,  130.8, 174.6, 220.0],  # Fmaj7
        [98.0,  146.8, 196.0, 246.9],  # G
        [82.4,  123.5, 164.8, 207.7],  # E7
    ]
    t_cur = 0.0
    step_i = 0
    while t_cur < TOTAL - 0.5:
        chord = chords_dark[(step_i // 4) % len(chords_dark)]
        if t_cur < 20.0:
            # Warm morning breakfast pulse
            add_groove_step(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
                            rng, t_cur, step_i, chord, energy=0.45, tick=False)
            t_cur += 0.48
        elif t_cur < 115.0:
            # Breaking news shock -> hallway chill -> folklore classroom mystery
            add_groove_step(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
                            rng, t_cur, step_i, chord, energy=0.72, tick=(t_cur >= 20.0 and t_cur < 55.0))
            t_cur += 0.42
        else:
            # Dark alley Succubus transformation & life-force drain climax!
            add_groove_step(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
                            rng, t_cur, step_i, chord, energy=1.08 if t_cur >= 133.0 else 0.80, tick=(t_cur >= 133.0))
            t_cur += 0.34 if t_cur >= 133.0 else 0.42
        step_i += 1

    # Key SFX locked to visual beats
    # Beat 11 (Breakfast & Breaking News)
    sfx_phone_buzz(18.5, 0.18)
    sfx_spoon_clink(34.8, 0.26)
    sfx_whoosh(rng, 35.8, 0.50, 0.24)
    sfx_heartbeat(41.0, 0.22)
    sfx_heartbeat(42.4, 0.24)
    sfx_whoosh(rng, 50.5, 0.35, 0.18)

    # Beat 12 (Hallway Smile & Folklore Classroom)
    sfx_heartbeat(63.2, 0.24)
    sfx_school_bell(71.2, 0.16)
    sfx_whoosh(rng, 75.2, 0.25, 0.10)
    sfx_pencil_snap(rng, 106.5, 0.28)
    sfx_whoosh(rng, 107.2, 0.45, 0.24)
    sfx_thunder_distant(rng, 109.8, 0.30)

    # Beat 13 (Dark Alley Succubus Transform & Feed)
    sfx_transform_burst(rng, 133.2, 0.36)
    sfx_energy_drain(rng, 141.5, 155.5, 0.15)
    sfx_whoosh(rng, 154.8, 0.40, 0.22)   # Dylan drops to knees
    for hb in (156.5, 158.0, 159.4, 160.8, 162.1, 163.4):
        sfx_heartbeat(hb, 0.26)
    sfx_wing_flap(rng, 167.2, 0.40)
    sfx_wing_flap(rng, 169.4, 0.42)
    sfx_whoosh(rng, 171.2, 0.90, 0.32)   # Cleo shoots into the dusk sky!
    sfx_heartbeat(176.2, 0.28)

    # Boost BGM & SFX (+4.3 dB) + smooth ducking under voices + peak normalization
    mix_bus[:] *= 1.65
    apply_ducking(mix_bus, speech_intervals, floor_gain=0.62, attack=0.06, release=0.20)
    master = mix_bus + voice_bus
    peak = float(np.max(np.abs(master)))
    if peak > 0.89:
        master *= (0.89 / peak)

    sf.write(OUT / 'audio-mix.wav', master.astype(np.float32), RATE, subtype='PCM_16')
    (SRC / 'timeline-part3.json').write_text(
        json.dumps({'total': TOTAL, 'offset': 240.0, 'rate': RATE, 'beats': timeline_beats}, indent=2),
        encoding='utf-8',
    )
    (SRC / 'captions-part3.srt').write_text('\n'.join(srt_entries), encoding='utf-8')
    print(f'Part 3 Audio OK -> {OUT / "audio-mix.wav"} ({TOTAL:.1f}s, {len(srt_entries)} lines)')


if __name__ == '__main__':
    main()
