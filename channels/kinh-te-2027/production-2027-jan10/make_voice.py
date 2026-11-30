"""Ghép các khối giọng voice/<id>.wav theo timeline.js thành out_voice.wav (48 kHz mono)."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
SR=48000; tl=json.loads(open('timeline.js').read()[len('window.TL='):-1]); out=np.zeros(int(tl['total']*SR))
for b in tl['blocks']:
    v,sr=sf.read(f"voice/{b['id']}.wav"); v=v.mean(1) if v.ndim>1 else v
    if sr!=SR: v=resample_poly(v,SR,sr)
    i=int(b['start']*SR); out[i:i+len(v)]+=v[:len(out)-i]
sf.write('out_voice.wav',out.astype(np.float32),SR); print('voice',round(len(out)/SR,1),'s')
