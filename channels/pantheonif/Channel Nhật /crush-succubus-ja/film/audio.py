"""Generate 1-minute preview audio (Edge TTS VO + Bo, dark-allure underscore, school ambience,
custom SFX, timeline.json & synced captions.srt) for Crush Succubus (00:00–01:00)."""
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
setup_timing(SRC / 'dialogue-ja.json', 1)
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/crush-succubus-preview-audio')
OUT.mkdir(parents=True, exist_ok=True)

# 5 picture beats covering 00:00 -> 01:00 (60.0s exact)
BEATS = [
    ('b01_gate', 0.0, 12.0, 'outdoor', [('vo', 'もし、好きな子がサキュバスで、君だけがその魔力にかからなかったら？')]),
    ('b02_hallway', 12.0, 22.0, 'crowd', [('vo', '桜ヶ丘大学では、澪が門をくぐるだけで、キャンパス中の視線が彼女に集まる。')]),
    ('b03_court', 22.0, 34.0, 'outdoor', [('vo', 'あの子に微笑まれたら、もう目をつけられてる。二人きりで暗い部屋に入ったら、前と同じじゃいられない。')]),
    ('b04_cafeteria', 34.0, 46.0, 'crowd', [('vo', '男子も女子も、先生も清掃員さんも。澪が通ると、みんな我を忘れる。')]),
    ('b05_library', 46.0, 60.0, 'indoor', [('vo', '君以外はね。君はただ、第四章を読み終えたかった。'), ('bo', 'あ、えっと……ここ、使う？')]),
]

TOTAL = 60.0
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


def sfx_chime(at: float, vol: float = 0.08, pan: float = 0.0) -> None:
    """Ethereal alluring shimmer chime for Cleo's aura / heart eyes."""
    span = 1.15
    tt = np.arange(round(span * RATE)) / RATE
    env = np.minimum(1.0, tt / 0.03) * np.exp(-3.4 * tt)
    y = (0.45 * np.sin(2 * np.pi * 880.0 * tt)
         + 0.35 * np.sin(2 * np.pi * 1318.5 * tt)
         + 0.20 * np.sin(2 * np.pi * 1760.0 * tt)) * env
    put(mix_bus, at, y.astype(np.float32), vol, pan)


def sfx_bell(at: float, vol: float = 0.05) -> None:
    """Distant morning school bell."""
    span = 1.4
    tt = np.arange(round(span * RATE)) / RATE
    env = np.minimum(1.0, tt / 0.02) * np.exp(-2.8 * tt)
    mod = 0.5 + 0.5 * np.sin(2 * np.pi * 22.0 * tt)
    y = (np.sin(2 * np.pi * 1120.0 * tt) + 0.4 * np.sin(2 * np.pi * 2240.0 * tt)) * mod * env
    put(mix_bus, at, y.astype(np.float32), vol, -0.25)


def sfx_bonk(at: float, vol: float = 0.34) -> None:
    """Comic basketball BONK! + body thud."""
    # Hollow rubber basketball bonk
    span = 0.24
    tt = np.arange(round(span * RATE)) / RATE
    freq = 280.0 * np.exp(-8.0 * tt) + 95.0
    phase = 2 * np.pi * np.cumsum(freq) / RATE
    env = np.minimum(1.0, tt / 0.004) * np.exp(-16.0 * tt)
    bonk = (0.75 * np.sin(phase) + 0.25 * np.sin(phase * 2.1)) * env
    put(mix_bus, at, bonk.astype(np.float32), vol, 0.05)
    # Body thud 0.55s later
    tt2 = np.arange(round(0.28 * RATE)) / RATE
    thud = np.sin(2 * np.pi * (82.0 * np.exp(-6.0 * tt2) + 38.0) * tt2) * np.exp(-13.0 * tt2)
    put(mix_bus, at + 0.55, thud.astype(np.float32), vol * 0.85, -0.1)


def sfx_whoosh(rng: np.random.Generator, at: float, span: float = 0.32, vol: float = 0.14, pan: float = 0.0) -> None:
    tt = np.arange(round(span * RATE)) / RATE
    raw = rng.normal(size=len(tt))
    sm = np.convolve(raw, np.ones(28) / 28.0, mode='same')
    env = np.sin(np.pi * tt / span) ** 1.5
    put(mix_bus, at, (sm * env).astype(np.float32), vol, pan)


def sfx_clatter(rng: np.random.Generator, at: float, vol: float = 0.12, pan: float = 0.15) -> None:
    """Books or lunch tray dropping."""
    for i, dt in enumerate([0.0, 0.07, 0.16]):
        tt = np.arange(round(0.14 * RATE)) / RATE
        raw = rng.normal(size=len(tt))
        y = (0.5 * np.sin(2 * np.pi * (420 + i * 190) * tt) + 0.5 * raw) * np.exp(-26.0 * tt)
        put(mix_bus, at + dt, y.astype(np.float32), vol * (1.0 - i * 0.25), pan)


def sfx_chair_scrape(rng: np.random.Generator, at: float, vol: float = 0.11) -> None:
    tt = np.arange(round(0.45 * RATE)) / RATE
    y = (np.sin(2 * np.pi * (165.0 + 45.0 * tt) * tt) * 0.6
         + np.convolve(rng.normal(size=len(tt)), np.ones(40) / 40.0, mode='same') * 0.4)
    env = np.sin(np.pi * tt / 0.45) ** 1.2
    put(mix_bus, at, (y * env).astype(np.float32), vol, 0.25)


def sfx_heartbeat(at: float, vol: float = 0.20) -> None:
    for dt, amp in [(0.0, 1.0), (0.24, 0.68)]:
        tt = np.arange(round(0.22 * RATE)) / RATE
        y = np.sin(2 * np.pi * (58.0 * np.exp(-4.0 * tt) + 34.0) * tt) * np.exp(-15.0 * tt)
        put(mix_bus, at + dt, y.astype(np.float32), vol * amp, 0.0)


def fmt_srt(sec: float) -> str:
    ms = round(max(0.0, sec) * 1000)
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1_000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def main() -> None:
    rng = np.random.default_rng(20261202)

    # 1. Synthesize Edge TTS lines & build timeline
    timeline_beats = []
    speech_intervals: list[tuple[float, float]] = []
    srt_entries = []
    srt_idx = 1

    for bid, t0, t1, env, lines in BEATS:
        cursor = t0 + 0.55
        beat_lines = []
        for idx, (by, text) in enumerate(lines):
            # In library beat, place Bo's shy stammer right after Cleo sits & smiles (~56.4s)
            if bid == 'b05_library' and by == 'bo':
                cursor = max(cursor, 56.2)
            wave = speak_japanese(by, text)
            dur = len(wave) / RATE
            end = min(t1 - 0.15, cursor + dur)
            put(voice_bus, cursor, wave, vol=1.0, pan=0.0)
            speech_intervals.append((cursor, end))
            beat_lines.append({
                'by': by,
                'text': text,
                'at': round(cursor, 3),
                'end': round(end, 3),
            })
            label = speaker_label(by)
            srt_entries.append(f'{srt_idx}\n{fmt_srt(cursor)} --> {fmt_srt(end)}\n{label}{text}\n')
            srt_idx += 1
            cursor = end + 0.45

        timeline_beats.append({
            'id': bid,
            'start': t0,
            'end': t1,
            'env': env,
            'lines': beat_lines,
        })

    # 2. Multi-layer dark-allure underscore (A minor / F minor moody school mystery groove)
    # Notes in Hz: A2, C3, E3, G3, F2, G2, B2
    chords = [
        [110.0, 164.8, 196.0, 261.6],  # Am7
        [87.3,  130.8, 174.6, 220.0],  # Fmaj7
        [98.0,  146.8, 196.0, 246.9],  # G
        [82.4,  123.5, 164.8, 207.7],  # E7 (dark alluring tension!)
    ]
    step_dur = 0.42
    t_cur = 0.0
    step_i = 0
    while t_cur < TOTAL - 0.5:
        chord = chords[(step_i // 4) % len(chords)]
        # Drop groove energy slightly in the quiet library for tension
        energy = 0.58 if t_cur >= 46.0 else 0.92
        add_groove_step(
            lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
            rng, t_cur, step_i, chord, energy=energy, tick=(t_cur >= 48.0),
        )
        t_cur += step_dur
        step_i += 1

    # 3. Continuous ambient beds per location (0s dead silence)
    for _, t0, t1, env, _ in BEATS:
        add_ambient_bed(
            lambda at, y, vol, pan: put(mix_bus, at, y, vol, pan),
            rng, t0, t1, kind=env, vol=0.018,
        )

    # 4. Action-synced SFX matching exact visual cues
    sfx_bell(0.3, vol=0.045)
    sfx_chime(2.2, vol=0.075, pan=0.0)       # Cleo enters gate + aura shimmer
    sfx_chime(14.5, vol=0.065, pan=0.1)      # Hallway heart eyes pop
    sfx_clatter(rng, 17.2, vol=0.12, pan=-0.25)  # Girl drops notebooks in hallway
    sfx_whoosh(rng, 25.2, span=0.35, vol=0.18, pan=0.3)  # Basketball flies across court
    sfx_bonk(26.1, vol=0.36)                 # Hero boy dives & takes basketball BONK! + thud
    sfx_chime(27.8, vol=0.065, pan=0.0)      # Knocked-out heart eyes sparkle
    sfx_clatter(rng, 36.6, vol=0.13, pan=-0.2)   # Cafeteria tray slides off
    sfx_chime(39.4, vol=0.065, pan=0.2)      # Teacher glasses slip + heart eyes
    sfx_chime(43.2, vol=0.065, pan=-0.2)     # Janitor heart eyes
    sfx_chair_scrape(rng, 51.2, vol=0.12)    # Cleo pulls out library chair
    sfx_chime(54.2, vol=0.08, pan=0.0)       # Cleo library smile focus
    sfx_heartbeat(56.6, vol=0.22)            # Bo blushing heartbeat
    sfx_heartbeat(57.8, vol=0.20)
    sfx_chime(58.4, vol=0.09, pan=0.0)       # Bo's silver heirloom pendant subtle glint!

    # 5. Boost BGM & SFX presence (+4.3 dB) + smooth ducking under voice + clean headroom
    mix_bus[:] *= 1.65
    apply_ducking(mix_bus, speech_intervals, floor_gain=0.62, attack=0.06, release=0.20)
    master = mix_bus + voice_bus
    peak = float(np.max(np.abs(master)))
    if peak > 0.89:
        master *= (0.89 / peak)

    wav_path = OUT / 'audio-mix.wav'
    sf.write(wav_path, master, RATE, subtype='PCM_16')

    timeline = {'total': TOTAL, 'rate': RATE, 'beats': timeline_beats}
    (SRC / 'timeline.json').write_text(json.dumps(timeline, indent=2), encoding='utf-8')
    (SRC / 'captions.srt').write_text('\n'.join(srt_entries), encoding='utf-8')
    print(f'Audio built: {wav_path} ({TOTAL:.1f}s), {len(srt_entries)} subtitle entries.')


if __name__ == '__main__':
    main()
