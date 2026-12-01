"""Rút khoảng lặng dài (>0.45 s → 0.35 s) + tăng tốc 1.2x cho giọng AI Studio (kiểu đọc bí ẩn rất chậm).
vo-en-ai-raw/*.wav (gốc) -> vo-en-ai/*.wav; cập nhật dur trong ../vo-lines-en-ai.json. Chạy trong film/."""
import json, os, subprocess, shutil
RAW, OUT, TEMPO = 'assets/vo-en-ai-raw', 'assets/vo-en-ai', 1.0
os.makedirs(RAW, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.wav') and not os.path.exists(f'{RAW}/{f}'): shutil.copy(f'{OUT}/{f}', f'{RAW}/{f}')
AF = ("silenceremove=start_periods=1:start_threshold=-50dB:stop_periods=-1:stop_duration=0.45:stop_threshold=-45dB:stop_silence=0.35,"
      f"areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse" + (f',atempo={TEMPO}' if TEMPO != 1.0 else ''))
L = json.load(open('../vo-lines-en-ai.json'))
for x in L:
    src = f"{RAW}/{x['id']}.wav"
    if not os.path.exists(src): print('MISSING', x['id']); continue
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', AF, '-ar', '24000', '-ac', '1', f"{OUT}/{x['id']}.wav"], check=True)
    x['dur'] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f"{OUT}/{x['id']}.wav"], capture_output=True, text=True).stdout), 2)
json.dump(L, open('../vo-lines-en-ai.json', 'w'), indent=1, ensure_ascii=False)
print('TOTAL', round(sum(x.get('dur', 0) for x in L), 1), 'HOOK', round(sum(x.get('dur', 0) for x in L if x['chap'] == 'hook'), 1))
