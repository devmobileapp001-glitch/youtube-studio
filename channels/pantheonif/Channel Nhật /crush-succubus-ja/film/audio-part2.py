"""Generate Part 2 (01:00–04:00, exact 180.0s) audio: Edge TTS (VO, Bo, Dylan, Boy 2),
chase/nightmare/rainstorm music & ambience, custom SFX, timeline-part2.json & captions-part2.srt."""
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
setup_timing(SRC / 'dialogue-ja.json', 2)
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/crush-succubus-part2-audio')
OUT.mkdir(parents=True, exist_ok=True)

# 5 picture beats covering 01:00 -> 04:00 (180.0s exact, relative t=0..180s)
# Map speaker aliases: dylan -> tanner voice, boy2 -> max voice
VOICE_MAP = {'vo': 'vo', 'bo': 'bo', 'dylan': 'tanner', 'boy2': 'max'}

BEATS = [
    ('b06_lib_leave', 0.0, 20.0, 'indoor', [(3.2, 'vo', '澪に微笑まれたら、宝くじに当たった気分だ。周りのみんなも同じくじを買ってたと気づくまでは。')]),
    ('b07_mob_chase', 20.0, 55.0, 'crowd', [(21.0, 'dylan', 'おい！ 澪に何て言われた？'), (24.2, 'boy2', 'あいつが相席？ 何したんだよ！'), (27.5, 'bo', '待って、知らないって！ 座って笑っただけだよ。僕、何もしてない！')]),
    ('b08_bedroom', 55.0, 90.0, 'indoor', [(58.0, 'vo', '息を切らして家に帰り、鍵をかける。怖いはずなのに、頭から離れないのはあの笑顔だった。')]),
    ('b09_nightmare', 90.0, 135.0, 'indoor', [(101.0, 'bo', '澪……？ 待って……。'), (122.5, 'bo', '今の、何だよ……。落ち着け。夢だ。ただの悪い夢だ。')]),
    ('b10_hotel_rain', 135.0, 180.0, 'outdoor', [(136.8, 'vo', '二日後の夜、気分を変えようと駅前を歩いた。よりによって、あの道を。')]),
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


def sfx_chair_crash(rng: np.random.Generator, at: float, vol: float = 0.24) -> None:
    tt = np.arange(round(0.35 * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    y = (0.55 * np.sin(2 * np.pi * (120 * np.exp(-5 * tt) + 55) * tt) + 0.45 * raw) * np.exp(-12 * tt)
    put(mix_bus, at, y.astype(np.float32), vol, -0.15)


def sfx_footsteps(rng: np.random.Generator, t0: float, t1: float, step_dt: float = 0.22, vol: float = 0.10) -> None:
    t = t0
    i = 0
    while t < t1:
        tt = np.arange(round(0.08 * RATE)) / RATE
        raw = rng.normal(size=len(tt))
        y = (0.4 * np.sin(2 * np.pi * (95 + (i % 2) * 18) * tt) + 0.6 * raw) * np.exp(-38 * tt)
        put(mix_bus, t, y.astype(np.float32), vol, -0.18 if i % 2 else 0.18)
        t += step_dt
        i += 1


def sfx_door_lock(at: float, vol: float = 0.22) -> None:
    # Door slam + deadbolt click
    tt = np.arange(round(0.22 * RATE)) / RATE
    slam = np.sin(2 * np.pi * (75 * np.exp(-8 * tt) + 38) * tt) * np.exp(-16 * tt)
    put(mix_bus, at, slam.astype(np.float32), vol, -0.25)
    tt2 = np.arange(round(0.06 * RATE)) / RATE
    click = np.sin(2 * np.pi * 1650 * tt2) * np.exp(-55 * tt2)
    put(mix_bus, at + 0.35, click.astype(np.float32), vol * 0.7, -0.25)


def sfx_dream_drone(t0: float, t1: float, vol: float = 0.085) -> None:
    span = t1 - t0
    tt = np.arange(round(span * RATE)) / RATE
    fade = np.minimum(1.0, tt / 1.2) * np.minimum(1.0, (span - tt) / 0.4)
    # Eerie low minor fifth drone + rising tension
    rise = 1.0 + 0.55 * (tt / span)
    y = (0.55 * np.sin(2 * np.pi * 55.0 * tt)
         + 0.30 * np.sin(2 * np.pi * 82.4 * tt)
         + 0.15 * np.sin(2 * np.pi * 116.5 * tt)) * fade * rise
    put(mix_bus, t0, y.astype(np.float32), vol, 0.0)


def sfx_heartbeat(at: float, vol: float = 0.24) -> None:
    for dt, amp in [(0.0, 1.0), (0.22, 0.65)]:
        tt = np.arange(round(0.20 * RATE)) / RATE
        y = np.sin(2 * np.pi * (58 * np.exp(-4 * tt) + 34) * tt) * np.exp(-15 * tt)
        put(mix_bus, at + dt, y.astype(np.float32), vol * amp, 0.0)


def sfx_boom(at: float, vol: float = 0.38) -> None:
    tt = np.arange(round(0.75 * RATE)) / RATE
    y = np.sin(2 * np.pi * (95 * np.exp(-4.5 * tt) + 32) * tt) * np.exp(-5.5 * tt)
    put(mix_bus, at, y.astype(np.float32), vol, 0.0)


def sfx_rain_bed(rng: np.random.Generator, t0: float, t1: float, vol: float = 0.048) -> None:
    span = t1 - t0
    tt = np.arange(round(span * RATE)) / RATE
    fade = np.minimum(1.0, tt / 1.0) * np.minimum(1.0, (span - tt) / 0.8)
    for pan in (-0.42, 0.42):
        raw = rng.normal(size=len(tt))
        # Rain hiss + patter
        sm = np.convolve(raw, np.ones(14) / 14.0, mode='same')
        mod = 0.85 + 0.25 * np.sin(2 * np.pi * 0.35 * tt + pan)
        put(mix_bus, t0, (sm * mod * fade).astype(np.float32), vol, pan)


def sfx_thunder(rng: np.random.Generator, at: float, vol: float = 0.42) -> None:
    span = 3.2
    tt = np.arange(round(span * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    # Sharp lightning crack + deep rolling rumble
    crack = raw * np.exp(-24.0 * tt)
    rumble = np.convolve(raw, np.ones(180) / 180.0, mode='same') * np.minimum(1.0, tt / 0.08) * np.exp(-1.15 * tt)
    y = 0.45 * crack + 1.35 * rumble
    put(mix_bus, at, y.astype(np.float32), vol, 0.0)


def sfx_car_door(at: float, vol: float = 0.20) -> None:
    tt = np.arange(round(0.18 * RATE)) / RATE
    y = np.sin(2 * np.pi * (110 * np.exp(-9 * tt) + 42) * tt) * np.exp(-18 * tt)
    put(mix_bus, at, y.astype(np.float32), vol, 0.22)


def fmt_srt(sec: float) -> str:
    # Offset by +60.0s so SRT matches full-film timestamps (01:00–04:00)
    ms = round(max(0.0, sec + 60.0) * 1000)
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1_000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def main() -> None:
    rng = np.random.default_rng(20261203)

    timeline_beats = []
    speech_intervals: list[tuple[float, float]] = []
    srt_entries = []
    srt_idx = 1

    for bid, t0, t1, env, lines in BEATS:
        beat_lines = []
        cursor = t0 + 0.5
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
            cursor = end + 0.35

        timeline_beats.append({
            'id': bid,
            'start': t0,
            'end': t1,
            'env': env,
            'lines': beat_lines,
        })

    # Dynamic underscore per mood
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
        if 20.0 <= t_cur < 55.0:
            # Fast tense chase groove!
            add_groove_step(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
                            rng, t_cur, step_i, chord, energy=1.18, tick=True)
            t_cur += 0.30
        elif 90.0 <= t_cur < 121.0:
            # Pause groove during eerie nightmare drone
            t_cur += 0.50
        else:
            energy = 0.55 if (55.0 <= t_cur < 90.0) else 0.78
            add_groove_step(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
                            rng, t_cur, step_i, chord, energy=energy, tick=(t_cur >= 145.0))
            t_cur += 0.44
        step_i += 1

    # Continuous ambient beds
    for _, t0, t1, env, _ in BEATS:
        add_ambient_bed(lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
                        rng, t0, t1, kind=env, vol=0.016)

    # Action-synced SFX
    sfx_chair_crash(rng, 32.8, vol=0.28)          # Bo knocks chair & bolts!
    sfx_footsteps(rng, 33.2, 54.5, step_dt=0.20, vol=0.11)  # High-speed mob chase footsteps
    sfx_door_lock(57.2, vol=0.24)                 # Bo slams & locks bedroom door
    sfx_dream_drone(90.0, 121.5, vol=0.09)        # Surreal nightmare corridor drone
    for hb in [109.0, 111.2, 113.2, 115.0, 116.6, 118.0, 119.2, 120.2]:
        sfx_heartbeat(hb, vol=0.22 + (hb - 109.0) * 0.015)
    sfx_boom(121.4, vol=0.40)                     # Hard cut wake-up BOOM!
    sfx_rain_bed(rng, 135.0, 180.0, vol=0.052)    # Continuous downtown rainstorm
    sfx_car_door(147.8, vol=0.22)                 # Luxury black sedan door closes
    sfx_thunder(rng, 161.2, vol=0.44)             # MASSIVE THUNDERBOLT on hotel window Succubus flash!

    mix_bus[:] *= 1.65
    apply_ducking(mix_bus, speech_intervals, floor_gain=0.62, attack=0.06, release=0.20)
    master = mix_bus + voice_bus
    peak = float(np.max(np.abs(master)))
    if peak > 0.89:
        master *= (0.89 / peak)

    wav_path = OUT / 'audio-mix.wav'
    sf.write(wav_path, master, RATE, subtype='PCM_16')

    timeline = {'total': TOTAL, 'offset': 60.0, 'rate': RATE, 'beats': timeline_beats}
    (SRC / 'timeline-part2.json').write_text(json.dumps(timeline, indent=2), encoding='utf-8')
    (SRC / 'captions-part2.srt').write_text('\n'.join(srt_entries), encoding='utf-8')
    print(f'Part 2 Audio built: {wav_path} ({TOTAL:.1f}s), {len(srt_entries)} subtitle entries.')


if __name__ == '__main__':
    main()
