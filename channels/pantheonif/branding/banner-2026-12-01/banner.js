// Banner kênh PantheonIF 2560×1440 (01/12/2026). Vùng an toàn mọi thiết bị: 1546×423 giữa khung (x 507–2053, y 508–932).
import * as C from './lib/kit2d/char2d.js';
const cv = document.querySelector('#film'), c = cv.getContext('2d'), W = 2560, H = 1440, SAFE = { x: 507, y: 508, w: 1546, h: 423 };
const BO = C.BO, CLEO = C.CLEO;
function actor(spec, x, y, h, f, P) {
  const L = document.createElement('canvas'); L.width = Math.ceil(h * 4.4); L.height = Math.ceil(h * 4.8); const k = L.getContext('2d'); C.setCanvas(L.width, L.height);
  const sx = L.width / 2, sy = L.height - h * .45;
  C.person(k, { ...spec, H: h }, { x: sx, y: sy, f, look: .6, down: 0, legPose: C.breathe(0), armNear: [.03, -1.56], armFar: [.03, -1.56], ...P });
  c.save(); c.translate(x - sx, y - sy); C.crispRim(c, L, { ox: -6, oy: -3, col: '#ffe3c4', backCol: 'rgba(120,170,255,.45)', backOx: 5, backOy: 2 }); c.drawImage(L, 0, 0); c.restore();
}
function draw() {
  // nền: tâm cam ấm → viền navy, vệt sáng chéo, lấp lánh, dấu "?" mờ
  let g = c.createRadialGradient(1280, 720, 80, 1280, 720, 1500); g.addColorStop(0, '#f39a4a'); g.addColorStop(.35, '#b5466a'); g.addColorStop(.7, '#2f2a5a'); g.addColorStop(1, '#141530');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .08; c.fillStyle = '#fff'; for (let i = -3; i < 8; i++) { c.beginPath(); c.moveTo(i * 420, 0); c.lineTo(i * 420 + 160, 0); c.lineTo(i * 420 - 340, H); c.lineTo(i * 420 - 500, H); c.fill(); } c.restore();
  c.save(); c.font = '900 520px Georgia'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.07)'; c.fillText('?', 560, 980); c.fillText('?', 2050, 900); c.restore();
  const star = (x, y, r, a) => { c.save(); c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4, rr = i % 2 ? r * .25 : r; c.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); } c.fill(); c.restore(); };
  [[640, 560, 22, .9], [880, 470, 14, .7], [1700, 520, 18, .8], [1960, 610, 26, .9], [1180, 450, 12, .6], [1420, 980, 16, .7], [760, 900, 12, .6], [1840, 940, 14, .7]].forEach(s => star(...s));
  // sàn sáng mờ
  g = c.createRadialGradient(1280, 1180, 50, 1280, 1180, 1100); g.addColorStop(0, 'rgba(255,220,180,.35)'); g.addColorStop(1, 'rgba(255,220,180,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(1280, 1180, 1100, 200, 0, 0, 7); c.fill();
  // Bo (trái) chỉ vào người xem · Cleo (phải) cười tinh nghịch, tay chống hông
  actor(BO, 640, 1230, 165, 1, { expr: 'smirk', look: .2, armNear: [1.05, .15], nearMode: 'point', armFar: [.05, -1.5] });
  actor(CLEO, 1935, 1230, 165, -1, { expr: 'smile', look: .2, armNear: [.45, -.6], armFar: [.4, -.6] });
  // chữ trong vùng an toàn
  const T = (s, x, y, size, fill, stroke, sw, font = 'Georgia') => { c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.lineJoin = 'round';
    c.strokeStyle = stroke; c.lineWidth = sw; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); };
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 10; T('PantheonIF', 1290, 720, 150, '#ffffff', '#1d1a28', 22); c.restore();
  T('WHAT IF IT HAPPENED TO YOU?', 1290, 810, 56, '#ffd84a', '#1d1a28', 14, 'system-ui');
  c.font = '700 36px system-ui'; c.fillStyle = 'rgba(255,255,255,.92)'; c.textAlign = 'center'; c.fillText('Animated what-if stories starring Bo & Cleo', 1290, 880);
  if (new URLSearchParams(location.search).get('guide')) { c.strokeStyle = '#00ff88'; c.lineWidth = 4; c.strokeRect(SAFE.x, SAFE.y, SAFE.w, SAFE.h); }
}
window.DUR = 1; window.render = () => draw(); draw(); window.READY = true;
