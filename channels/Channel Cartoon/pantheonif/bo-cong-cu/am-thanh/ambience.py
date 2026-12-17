"""Richer multi-layer underscore and ambient soundscape generators."""
import numpy as np

RATE = 48_000


def _soft_env(span: float, attack: float = 0.015, decay: float = 4.5) -> tuple[np.ndarray, np.ndarray]:
    tt = np.arange(round(span * RATE)) / RATE
    e = np.minimum(1.0, tt / max(0.002, attack)) * np.exp(-decay * tt / max(0.05, span))
    return tt, e.astype(np.float32)


def add_pluck(put_fn, at: float, freq: float, span: float, vol: float, pan: float = 0.0) -> None:
    tt, e = _soft_env(span, attack=0.008, decay=4.2)
    y = (0.72 * np.sin(2 * np.pi * freq * tt)
         + 0.22 * np.sin(2 * np.pi * freq * 2.0 * tt)
         + 0.06 * np.sin(2 * np.pi * freq * 3.0 * tt))
    put_fn(at, (y * e).astype(np.float32), vol, pan)


def add_bass(put_fn, at: float, freq: float, span: float, vol: float) -> None:
    tt, e = _soft_env(span, attack=0.015, decay=3.2)
    y = 0.80 * np.sin(2 * np.pi * freq * tt) + 0.20 * np.sin(2 * np.pi * freq * 2.0 * tt)
    put_fn(at, (y * e).astype(np.float32), vol, 0.0)


def add_pad_chord(put_fn, at: float, freqs: list[float], span: float, vol: float) -> None:
    tt = np.arange(round(span * RATE)) / RATE
    fade = np.minimum(1.0, tt / 0.25) * np.minimum(1.0, (span - tt) / 0.35)
    y = np.zeros(len(tt), dtype=np.float32)
    for f in freqs:
        y += np.sin(2 * np.pi * f * 2.0 * tt).astype(np.float32)
    put_fn(at, (y / max(1, len(freqs)) * fade).astype(np.float32), vol, 0.0)


def add_shaker(put_fn, rng: np.random.Generator, at: float, vol: float = 0.007, pan: float = 0.15) -> None:
    span = 0.055
    tt = np.arange(round(span * RATE)) / RATE
    raw = rng.normal(size=len(tt)).astype(np.float32)
    # High-pass feel via first-order difference
    hp = np.diff(raw, prepend=raw[0])
    e = np.minimum(1.0, tt / 0.004) * np.exp(-8.0 * tt / span)
    put_fn(at, (hp * e).astype(np.float32), vol, pan)


def add_tick(put_fn, at: float, high: bool = True, vol: float = 0.014, pan: float = 0.2) -> None:
    span = 0.028
    tt, e = _soft_env(span, attack=0.002, decay=7.0)
    f = 2350.0 if high else 1750.0
    y = np.sin(2 * np.pi * f * tt) * e
    put_fn(at, y.astype(np.float32), vol, pan)


def add_groove_step(put_fn, rng: np.random.Generator, at: float, step_idx: int,
                    notes: list[float], energy: float = 1.0, tick: bool = False) -> None:
    """One beat (~0.39s or 0.78s) of lively multi-layer underscore."""
    m = step_idx % 4
    f = notes[m]
    if m == 0:
        add_bass(put_fn, at, notes[0], 0.72, 0.030 * energy)
        add_pad_chord(put_fn, at, notes[1:4], 1.50, 0.011 * energy)
    elif m == 2:
        add_bass(put_fn, at, notes[1], 0.65, 0.022 * energy)
    add_pluck(put_fn, at, f * 2.0, 0.45, (0.018 if m % 2 == 0 else 0.012) * energy,
              pan=(-0.18 if m % 2 else 0.18))
    if m == 2:
        add_pluck(put_fn, at + 0.19, notes[-1] * 2.0, 0.38, 0.010 * energy, pan=-0.12)
    if energy >= 0.8:
        add_shaker(put_fn, rng, at + 0.39, vol=0.006 * energy, pan=(0.22 if m % 2 else -0.22))
    if tick:
        add_tick(put_fn, at, high=(m % 2 == 0), vol=0.013, pan=0.18)


def add_ambient_bed(put_fn, rng: np.random.Generator, t0: float, t1: float,
                    kind: str = 'indoor', vol: float = 0.016) -> None:
    """Continuous stereo room/environment ambience bed over [t0, t1]."""
    span = t1 - t0
    if span <= 0.2:
        return
    tt = np.arange(round(span * RATE)) / RATE
    fade = np.minimum(1.0, tt / 0.35) * np.minimum(1.0, (span - tt) / 0.35)

    if kind == 'bus':
        # Warm low engine rumble + subtle cabin rattle
        rumble = (0.55 * np.sin(2 * np.pi * 54.0 * tt)
                  + 0.30 * np.sin(2 * np.pi * 81.0 * tt)
                  + 0.15 * np.sin(2 * np.pi * 108.0 * tt))
        road = np.convolve(rng.normal(size=len(tt)), np.ones(180) / 180.0, mode='same')
        y = (0.35 * rumble + 0.65 * road) * fade
        put_fn(t0, y.astype(np.float32), vol, 0.0)
        return

    k = {'bath': 160, 'indoor': 220, 'crowd': 75, 'outdoor': 140}.get(kind, 180)
    for pan, seed_shift in ((-0.35, 0), (0.35, 1)):
        raw = rng.normal(size=len(tt))
        bed = np.convolve(raw, np.ones(k) / float(k), mode='same')
        if kind == 'crowd':
            mod = 1.0 + 0.45 * np.sin(2 * np.pi * (1.7 + 0.4 * seed_shift) * tt)
            bed = bed * mod
        elif kind == 'outdoor':
            mod = 1.0 + 0.35 * np.sin(2 * np.pi * 0.45 * tt + seed_shift)
            bed = bed * mod
        put_fn(t0, (bed * fade).astype(np.float32), vol * 0.75, pan)
