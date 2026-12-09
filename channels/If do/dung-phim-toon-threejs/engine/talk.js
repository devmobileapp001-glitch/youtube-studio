// engine/talk.js — lời thoại dùng chung: đặt câu lên timeline, phụ đề, mấp máy môi theo độ to thật của file giọng.
// LINES: module audio/lines.js của phim ({ id: { who, text, dur, env[30 fps] } }) — tạo bằng tools/lines-env.py
// cues(LINES, [['L01', 0.4], ['L02', 2.2], ...]) → [{ id, t0, t1, who, text, env }]
export function cues(LINES, list) {
  return list.map(([id, t0]) => { const L = LINES[id]; if (!L) throw new Error('thiếu câu ' + id); return { id, t0, t1: t0 + L.dur, who: L.who, text: L.text, env: L.env }; });
}
// phụ đề kiểu subsFrom: [[t0, dur, text]]
export const subsOfCues = cs => cs.map(c => [c.t0, c.t1 - c.t0, c.text]);
// độ mở miệng 0–1 của nhân vật `who` tại t (0 nếu không nói). Thêm rung nhẹ để miệng không cứng.
export function mouth(cs, who, t) {
  for (const c of cs) if (c.who === who && t >= c.t0 && t < c.t1) {
    const i = (t - c.t0) * 30, a = c.env[Math.floor(i)] ?? 0, b = c.env[Math.floor(i) + 1] ?? a, v = a + (b - a) * (i % 1);
    return Math.min(1, v * 0.85 + 0.08 * Math.sin(t * 31) * (v > 0.1));
  }
  return 0;
}
export const speaking = (cs, who, t, pad = 0.15) => cs.some(c => c.who === who && t >= c.t0 - pad && t < c.t1 + pad);
// gắn môi tự động: bọc p.setFace để mọi lệnh setFace của phim được cộng mouthOpen khi nhân vật đang nói
export function autoLip(p, cs, who, getT) {
  const orig = p.setFace.bind(p);
  p.setFace = (f = {}) => { const m = mouth(cs, who, getT()); return orig(m > 0 ? { ...f, mouthOpen: Math.max(f.mouthOpen || 0, 0.15 + m * 0.75), mouthO: (f.mouthO || 0) * 0.3 } : f); };
  return p;
}
