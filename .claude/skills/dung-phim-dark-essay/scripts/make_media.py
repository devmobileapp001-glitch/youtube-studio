"""Từ src/beats.py: viết assets/media-map.json, ../vo-lines-en-ai.json, prompt clip (assets/muse-jobs.json) và ảnh (assets/muse-img-jobs.json),
rồi GỬI tất cả lên Muse (http://127.0.0.1:8765). Chạy trong film/.
Dùng: python3 <SK>/make_media.py [--no-submit] [--look "<câu mô tả ánh sáng/màu>"]
Mỗi beat: ("M", mô tả clip, "") hoặc ("G", mô tả ảnh tĩnh, ""). Mô tả có "no people" → ép không người; còn lại → người ẩn danh, không lộ mặt."""
import json, sys, urllib.request, argparse
sys.path.insert(0, 'src'); from beats import BEATS
ap = argparse.ArgumentParser(); ap.add_argument('--no-submit', action='store_true')
ap.add_argument('--look', default='low-key lighting, warm amber light against deep shadows, muted earthy colors')
o = ap.parse_args()
M, G = {}, {}
for c, t, v, s in BEATS:
    D = M if v[0] == 'M' else G
    if v[1] not in D: D[v[1]] = len(D) + 1
json.dump({"M": M, "G": G}, open('assets/media-map.json', 'w'), indent=1)
json.dump([{'id': f'vo{i:02d}', 'chap': c, 'text': t, 'voice': 'AI Studio Neno'} for i, (c, t, v, s) in enumerate(BEATS)], open('../vo-lines-en-ai.json', 'w'), indent=1, ensure_ascii=False)
VS = ("Photorealistic live-action footage, indistinguishable from a real film shot on an ARRI Alexa with a 35mm anamorphic lens. Real-world physics and natural motion, "
      "real materials, natural light falloff, subtle handheld micro-shake or a slow dolly, real film grain, slight motion blur, shallow depth of field, "
      f"{o.look}, color graded like a prestige documentary. Absolutely no CGI look, no cartoon, no 3D render, no glossy AI sheen, no warped hands or faces, "
      "no morphing objects, no text, no letters, no logos, no subtitles, no watermark.")
IS = (f"Cinematic 35mm film still like a frame from a prestige documentary, {o.look}, film grain, shallow depth of field. "
      "No text, no letters, no logos, no watermark.")
def who(d): return " ABSOLUTELY NO PEOPLE anywhere in the frame." if 'no people' in d else " Every person is anonymous: seen from behind, far away, in shadow or motion-blurred; no clear faces."
clips = [{"clip": n, "prompt": f"Video clip, 8 seconds, 16:9 landscape, no dialogue, no music. Shot: {d}. {VS}{who(d)}", "job": None, "chain_from": None} for d, n in M.items()]
imgs = [{"img": n, "prompt": f"Generate ONE still IMAGE only (no video): photorealistic 16:9 photo of {d}. {IS}{who(d)}", "job": None} for d, n in G.items()]
def post(p): return json.load(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8765/api/jobs', data=json.dumps({"prompts": [p]}).encode(), headers={'Content-Type': 'application/json'})))['ids'][0]
if not o.no_submit:
    for x in imgs + clips: x['job'] = post(x['prompt'])
json.dump(clips, open('assets/muse-jobs.json', 'w'), indent=1); json.dump(imgs, open('assets/muse-img-jobs.json', 'w'), indent=1)
w = sum(len(t.split()) for c, t, v, s in BEATS)
print(f"{len(BEATS)} câu, {w} từ (~{w/2.6/60:.1f} phút nhịp nhanh) | {len(clips)} clip, {len(imgs)} ảnh | {'đã gửi Muse' if not o.no_submit else 'chưa gửi'}")
