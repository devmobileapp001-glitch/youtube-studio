# generate each line with Kokoro (am_fenrir) and place it at its fixed start time; picture timing is locked (630 f = 21 s)
import json, os, subprocess, sys
import numpy as np, soundfile as sf
os.environ["HYPERFRAMES_PYTHON"] = "/Users/user/.venvs/kokoro/bin/python"
L = json.load(open("lines.json")); SR = 24000; TOTAL = float(sys.argv[1]) if len(sys.argv) > 1 else 21.0  # usage: python3 tts.py <film seconds>
track = np.zeros(int(TOTAL * SR), dtype="float32"); out = []
for l in L:
    speed = 1.1
    for attempt in range(4):
        p = f"vo/{l['id']}_{speed:.2f}.wav"
        if not os.path.exists(p):
            r = subprocess.run(["npx", "--yes", "hyperframes@0.8.210", "tts", l["text"], "-v", "am_fenrir", "-s", str(speed), "-o", p], capture_output=True, text=True)
            if r.returncode: print(l["id"], "FAIL", r.stderr[-300:]); sys.exit(1)
        d, sr = sf.read(p); d = d if d.ndim == 1 else d[:, 0]
        a = np.abs(d); idx = np.where(a > 0.01)[0]; d = d[idx[0]:idx[-1] + 1]
        dur = len(d) / SR
        if l["at"] + dur <= l["end"] or attempt == 3: break
        speed = round(speed * (dur / (l["end"] - l["at"])) * 1.03, 2)
    i = int(l["at"] * SR); track[i:i + len(d)] += d[: len(track) - i].astype("float32")
    out.append({"id": l["id"], "start": l["at"], "dur": round(dur, 3), "speed": speed, "fits": l["at"] + dur <= l["end"] + 0.01, "text": l["text"]})
sf.write("voice.wav", track, SR); json.dump({"total": TOTAL, "lines": out}, open("timeline.json", "w"), indent=1)
for o in out: print(o["id"], o["start"], o["dur"], o["speed"], "OK" if o["fits"] else "TOO LONG")
