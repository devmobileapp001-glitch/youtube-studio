import json, subprocess, os, wave
L = json.load(open('vo-lines.json')); os.makedirs('film/assets/vo', exist_ok=True)
env = dict(os.environ, HYPERFRAMES_PYTHON='/Users/user/.venvs/kokoro/bin/python')
for x in L:
    out = f"film/assets/vo/{x['id']}.wav"
    if not os.path.exists(out):
        r = subprocess.run(['npx', '--yes', 'hyperframes@0.8.210', 'tts', x['text'], '-v', x['voice'], '-s', str(x['speed']), '-o', out], env=env, capture_output=True, text=True)
        if r.returncode: print('FAIL', x['id'], r.stderr[-300:], flush=True); continue
    w = wave.open(out); x['dur'] = round(w.getnframes() / w.getframerate(), 2)
    print(x['id'], x['dur'], flush=True)
json.dump(L, open('vo-lines.json', 'w'), indent=1, ensure_ascii=False)
print('TOTAL', round(sum(x.get('dur', 0) for x in L), 1))
