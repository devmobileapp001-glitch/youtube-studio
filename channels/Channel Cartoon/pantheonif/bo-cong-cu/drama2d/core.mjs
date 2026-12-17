// drama2d/core.mjs — lõi phim: chọn shot, đặt máy, vẽ bối cảnh + diễn viên, HUD, phụ đề, kiểm va chạm.
// Phim chỉ cần cung cấp: shots (từ story), cameras, dialogue (dialogue-timed.json).
import { W, H, layer, perspective, glow, disk, label, panel, vignette, clamp, ease, noise, lerp, ramp } from './visual.mjs';
import { drawSet, drawPractical, setLight, BOUNDS, SETS, rain } from './sets.mjs';
import { drawActor, faceDirection, WALK_STRIDE, RUN_STRIDE } from './actors.mjs';
export { W, H };

const LEADS = new Set(['bo', 'cleo']);
function camDef(cameras, name) {
  const d = cameras[name];
  if (!d) throw new Error(`Unknown camera ${name}`);
  if (Array.isArray(d)) { const [h, y, dist, ty, lens, at, push] = d; return { h, y, dist, ty, lens, at, push }; }
  return d;
}
function targetFor(def, name, state) {
  const cast = state.cast;
  const at = def.at ?? name;
  if (Array.isArray(at)) return at;
  if (typeof at === 'string') {
    if (at.includes('+')) { const who = at.split('+').map(n => cast.find(a => a.name === n)).filter(Boolean); if (who.length) return [who.reduce((s, a) => s + a.x, 0) / who.length, who.reduce((s, a) => s + a.z, 0) / who.length]; }
    const one = cast.find(a => a.name === at); if (one) return [one.x, one.z];
  }
  const leads = cast.filter(a => LEADS.has(a.name));
  const list = leads.length ? leads : cast.filter(a => !a.name.startsWith('x'));
  if (!list.length) return [0, 6];
  return [list.reduce((s, a) => s + a.x, 0) / list.length, list.reduce((s, a) => s + a.z, 0) / list.length];
}
const MOVE_PRESETS = {
  dollyIn:    { ddist: -.70, dy: -.04 },
  dollyOut:   { ddist: .80,  dy: .06 },
  dramaticIn: { ddist: -1.05, dy: -.06, dlens: .08 },
  panL:       { dh: -.68, lookDx: -.22 },
  panR:       { dh: .68,  lookDx: .22 },
  orbitL:     { orbit: -.20 },
  orbitR:     { orbit: .20 },
  craneDown:  { dy: -.50, dty: -.08, ddist: -.25 },
  craneUp:    { dy: .52,  dty: .08,  ddist: .25 },
  track:      { track: 1, handheld: .35 },
  handheld:   { ddist: -.18, handheld: .65 },
  approach:   { ddist: -8.6, dy: -1.85, dty: -.75, orbit: .58 },
  static:     { static: true },
};

function resolveMove(def, cutIndex) {
  if (def.move === false || def.move === 'static') return null;
  if (typeof def.move === 'string') return MOVE_PRESETS[def.move] ?? null;
  if (def.move && typeof def.move === 'object') return def.move;
  // Default organic 3D camera life: close-ups/OTS get gentle push + subtle handheld; wides get subtle parallax pan/dolly
  if (def.rel || def.ots) return { ddist: -.20, orbit: (cutIndex % 2 ? .05 : -.05), handheld: .40 };
  const sign = cutIndex % 2 ? 1 : -1;
  return { dh: sign * .32, ddist: -.26, dy: -.03 };
}

function setupCamera(def, name, anchor, liveScene, t, at, end, cutIndex) {
  const mv = resolveMove(def, cutIndex);
  const u = mv ? ease(clamp((t - at) / Math.max(.4, end - at))) : 0;
  const src = (mv?.track && liveScene) ? liveScene : anchor;
  const find = n => src.cast.find(a => a.name === n);
  let eye, target, lens = def.lens ?? 1.05;

  if (def.ots) { // over-the-shoulder: behind A's shoulder looking at B's face
    const A = find(def.ots[0]), B = find(def.ots[1]);
    if (A && B) {
      const dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz) || 1, fx = dx / L, fz = dz / L, side = def.side ?? 1;
      const back = Math.max(.55, (def.back ?? 1.0) + (mv?.ddist ?? 0) * u * .55);
      const hOff = (def.h ?? .5) + (mv?.dh ?? 0) * u * .45;
      eye = [A.x - fx * back + fz * side * hOff, (def.y ?? 1.55) + (A.floor ?? 0) + (mv?.dy ?? 0) * u, A.z - fz * back - fx * side * hOff];
      const ty = (def.ty ?? 1.3) - (B.seat !== undefined ? .32 : 0) + (B.floor ?? 0) + (mv?.dty ?? 0) * u;
      target = [B.x + (mv?.lookDx ?? 0) * u, ty, B.z + (mv?.lookDz ?? 0) * u];
      lens = (def.lens ?? 1.05) + (mv?.dlens ?? 0) * u;
    }
  }
  if (!eye && def.rel) { // camera placed in front of the actor's face direction (works whatever way they face)
    const A = find(typeof def.at === 'string' ? def.at : name) ?? src.cast[0];
    let [fx, fz] = A.seat !== undefined && A.seatDir ? A.seatDir : A.dir ?? [0, -1];
    const L = Math.hypot(fx, fz) || 1; fx /= L; fz /= L;
    const rx = -fz, rz = fx;
    const dist = Math.max(1.25, def.dist + (mv?.ddist ?? 0) * u);
    const side = (def.h ?? .45) + (mv?.dh ?? 0) * u;
    const ty = (def.ty ?? 1.35) - (A.seat !== undefined ? .32 : 0) + (A.floor ?? 0) + (mv?.dty ?? 0) * u;
    eye = [A.x + fx * dist + rx * side, (def.y ?? 1.45) - (A.seat !== undefined ? .25 : 0) + (A.floor ?? 0) + (mv?.dy ?? 0) * u, A.z + fz * dist + rz * side];
    target = [A.x + (def.lookX ?? 0) + (mv?.lookDx ?? 0) * u, ty, A.z + (mv?.lookDz ?? 0) * u];
    lens = (def.lens ?? 1.05) + (mv?.dlens ?? 0) * u;
  }
  if (!eye) {
    const [x, z] = targetFor(def, name, src);
    const focus = src.cast.find(a => a.name === (typeof def.at === 'string' ? def.at : name));
    const seated = focus?.seat !== undefined;
    const ty = def.ty - (seated && def.face !== false && def.ty > .9 ? .32 : 0) + (focus?.floor ?? 0) + (mv?.dty ?? 0) * u;
    const dist = Math.abs(def.dist) < .1 ? def.dist : (def.dist > 0 ? Math.max(1.2, def.dist + (mv?.ddist ?? 0) * u) : Math.min(-1.2, def.dist - (mv?.ddist ?? 0) * u));
    const hOff = def.h + (mv?.dh ?? 0) * u;
    eye = [x + hOff, def.y + (focus?.floor ?? 0) * (def.ride ?? 0) + (mv?.dy ?? 0) * u, z - dist];
    target = [x + (mv?.lookDx ?? 0) * u, ty, z + (mv?.lookDz ?? 0) * u];
    lens = def.lens + (mv?.dlens ?? 0) * u;
  }
  // True 3D orbit around target
  if (mv?.orbit) {
    const ang = mv.orbit * (u - .5);
    const ox = eye[0] - target[0], oz = eye[2] - target[2];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    eye[0] = target[0] + ox * ca - oz * sa;
    eye[2] = target[2] + ox * sa + oz * ca;
  }
  // Subtle organic handheld breathing
  if (mv?.handheld) {
    const amp = .028 * mv.handheld;
    eye[0] += Math.sin(t * 1.15 + cutIndex) * amp;
    eye[1] += Math.cos(t * 1.55 + cutIndex * 1.7) * amp * .75;
  }
  // Keep hallway cameras inside the corridor so they never clip behind the side walls/lockers
  if (anchor.set === 'hallway' || anchor.set === 'homeHallway') {
    const lim = anchor.set === 'homeHallway' ? 1.4 : 1.55;
    eye[0] = Math.max(-lim, Math.min(lim, eye[0]));
  }
  return { cam: perspective({ eye, at: target, lens }, W, H), live3d: !!mv };
}

export function makeFilm({ shots, cameras, dialogue = [], extraOverlay, extraFx, duration, showSubtitles = true }) {
  function select(t) {
    const sequence = shots.find(({ from, to }) => t >= from && t < to) ?? shots.at(-1);
    let cut = sequence.cuts.findLast(([at]) => t >= at) ?? sequence.cuts[0];
    return { sequence, cut, scene: sequence.scene(t) };
  }
  function cutInfo(t) {
    const { sequence, cut, scene } = select(t);
    const [at, name, extra = {}] = cut;
    const index = sequence.cuts.indexOf(cut);
    const end = sequence.cuts[index + 1]?.[0] ?? sequence.to;
    const anchor = sequence.scene(Math.min(end - .001, at + Math.min(.6, (end - at) * .4)));
    const def = { ...camDef(cameras, name), ...extra };
    const { cam, live3d } = setupCamera(def, name, anchor, scene, t, at, end, index);
    return { sequence, cut, scene, at, end, name, def, cam, live3d };
  }

  function drawView(c, cam, sc, t, cacheKey, dof, talking, viewName) {
    drawSet(c, cam, cacheKey, sc.set, sc, dof);
    const l = layer(c, cam);
    drawPractical(l, sc.set, sc, t);
    const light = setLight(sc.set, sc);
    for (const a of sc.cast) drawActor(l, a, t, light, talking.includes(a.name) && !a.silent);
    l.flush();
    extraFx?.(c, cam, sc, t, viewName);
    if (sc.rain) rain(c, t, sc.rain === true ? 1 : sc.rain);
    if (sc.night) { c.fillStyle = 'rgba(10,18,48,.28)'; c.fillRect(0, 0, W, H); }
    if (sc.sky === 'sunset') { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,150,80,.35)'; c.fillRect(0, 0, W, H); c.restore(); }
    if (sc.lightning > 0.05) {
      // Tia sét vector rẽ nhánh + lóe sáng bầu trời đêm
      c.save();
      c.globalAlpha = clamp(sc.lightning);
      c.fillStyle = `rgba(210,232,255,${0.32 * sc.lightning})`;
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#ffffff'; c.shadowColor = '#a8d4ff'; c.shadowBlur = 22;
      c.lineWidth = 5; c.lineCap = 'round';
      const bx = W * (0.22 + 0.56 * ((Math.floor(t * 2) * 37 % 10) / 10));
      c.beginPath(); c.moveTo(bx, 0);
      c.lineTo(bx - 36, 130); c.lineTo(bx + 24, 240); c.lineTo(bx - 48, 380); c.lineTo(bx + 12, 510);
      c.stroke();
      c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(bx + 24, 240); c.lineTo(bx + 92, 340); c.stroke();
      c.restore();
    }
  }

  function draw(canvas, t) {
    const { scene, at, end, name, def, cam, live3d } = cutInfo(t);
    const c = canvas.getContext('2d');
    const q = canvas.width / W;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.scale(q, q);
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    if (scene.blank) { overlay(c, t, scene); c.restore(); return; }
    const talking = dialogue.filter(line => line.at <= t && line.end >= t).map(line => line.by);
    if (scene.split) {
      // Split-screen chia đôi màn hình dạng ĐƯỜNG CHÉO điện ảnh (diagonal cut + viền sáng phát quang + trượt mở mượt)
      const { left, right } = scene.split;
      const openU = ease(clamp((t - at) / 0.45));
      const slant = 135 * openU; // độ nghiêng đường chéo (top = W/2 + slant, bottom = W/2 - slant)
      const topX = W / 2 + slant, botX = W / 2 - slant;
      const drawHalf = (side, isLeft, shiftX) => {
        const sDef = camDef(cameras, side.cam);
        const { cam: sCam } = setupCamera(sDef, side.cam, side.scene, side.scene, t, at, end, 0);
        c.save();
        c.beginPath();
        if (isLeft) {
          c.moveTo(0, 0); c.lineTo(topX, 0); c.lineTo(botX, H); c.lineTo(0, H);
        } else {
          c.moveTo(topX, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(botX, H);
        }
        c.closePath();
        c.clip();
        c.translate(shiftX, 0);
        drawView(c, sCam, side.scene, t, null, side.dof ?? 2.2, talking, side.cam);
        c.restore();
      };
      drawHalf(left, true, -W * 0.24);
      drawHalf(right, false, W * 0.24);
      // Đường chéo phân cách điện ảnh: viền tối dày + lõi vàng-trắng phát sáng nhẹ
      c.save();
      c.strokeStyle = '#0c0f18'; c.lineWidth = 14;
      c.beginPath(); c.moveTo(topX, -10); c.lineTo(botX, H + 10); c.stroke();
      const lg = c.createLinearGradient(topX, 0, botX, H);
      lg.addColorStop(0, '#ffd4e2'); lg.addColorStop(0.5, '#fff6d6'); lg.addColorStop(1, '#ffe08a');
      c.strokeStyle = lg; c.lineWidth = 4; c.shadowColor = 'rgba(255,232,168,.85)'; c.shadowBlur = 16;
      c.beginPath(); c.moveTo(topX, -10); c.lineTo(botX, H + 10); c.stroke();
      c.restore();
      vignette(c, W, H, .26);
      if (scene.fade) { c.fillStyle = `rgba(0,0,0,${scene.fade})`; c.fillRect(0, 0, W, H); }
      overlay(c, t, scene);
      extraOverlay?.(c, t, scene);
      c.restore();
      return;
    }
    // subtle 2D push-in only when camera is static; live 3D moves handle real parallax
    const u = clamp((t - at) / Math.max(.5, end - at));
    const push = live3d ? 0 : (def.push ?? .035), k = 1 + push * ease(u);
    const dx = (def.drift ?? 0) * W * (ease(u) - .5);
    const shake = scene.shake ? scene.shake * Math.sin(t * 61) * 9 : 0;
    c.save();
    c.translate(W / 2 + dx + shake, H / 2 + shake * .6); c.scale(k, k); c.translate(-W / 2, -H / 2);
    const dof = def.dof ?? ((def.rel || def.ots) && (def.dist ?? def.back ?? 3) < 3.2 ? 3.5 : 0);
    drawView(c, cam, scene, t, live3d ? null : `${at}:${name}`, dof, talking, name);
    c.restore();
    if (scene.flash) { c.fillStyle = `rgba(255,255,255,${scene.flash})`; c.fillRect(0, 0, W, H); }
    vignette(c, W, H, .26);
    if (scene.fade) { c.fillStyle = `rgba(0,0,0,${scene.fade})`; c.fillRect(0, 0, W, H); }
    overlay(c, t, scene);
    extraOverlay?.(c, t, scene);
    c.restore();
  }

  function overlay(c, t, s) {
    if (s.ego !== undefined) egoMeter(c, s.ego, s.egoPulse ?? 0);
    if (s.title) titleCard(c, s.title);
    if (s.caption) { c.save(); c.globalAlpha = s.captionAlpha ?? 1; panel(c, W / 2 - 300, 110, 600, 86, 18, 'rgba(12,14,24,.82)'); label(c, s.caption, W / 2, 153, 50, { color: '#f4e2b0' }); c.restore(); }
    if (s.card) contractCard(c, s.card);
    if (s.phone) phoneText(c, s.phone);
    if (s.end) endCard(c, s.end);
    if (showSubtitles) subtitles(c, t, dialogue);
  }
  function egoMeter(c, v, pulse) {
    const w = 430, h = 78, x = W - 32 - w, y = 26;
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18;
    const bg = c.createLinearGradient(x, y, x + w, y + h); bg.addColorStop(0, 'rgba(36,14,20,.94)'); bg.addColorStop(1, 'rgba(60,22,30,.92)');
    panel(c, x, y, w, h, 18, bg); c.shadowColor = 'transparent';
    c.strokeStyle = `rgba(255,${120 + 80 * pulse | 0},120,.75)`; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x, y, w, h, 18); c.stroke();
    label(c, "TANNER'S EGO", x + 22, y + 22, 17, { align: 'left', color: '#ffb3b3', weight: 800 });
    const pct = Math.round(v);
    label(c, `${pct}%`, x + w - 22, y + 24, 30, { align: 'right', color: pct > 60 ? '#ffd166' : pct > 25 ? '#ff9f5a' : '#ff5a6a', weight: 900 });
    panel(c, x + 22, y + 46, w - 44, 16, 8, 'rgba(255,255,255,.12)');
    const fill = c.createLinearGradient(x + 22, 0, x + w - 22, 0); fill.addColorStop(0, '#ff5a6a'); fill.addColorStop(1, '#ffd166');
    panel(c, x + 22, y + 46, Math.max(8, (w - 44) * v / 100), 16, 8, fill);
    if (pulse > 0) glow(c, x + 22 + (w - 44) * v / 100, y + 54, 60 * pulse, `rgba(255,90,106,${.6 * pulse})`);
    c.restore();
  }
  function titleCard(c, { text, alpha = 1, sub }) {
    c.save(); c.globalAlpha = alpha;
    const g = c.createLinearGradient(0, H * .3, 0, H * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(8,8,16,.72)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, H * .3, W, H * .4);
    c.lineWidth = 12; c.strokeStyle = '#141018'; c.font = '900 78px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.strokeText(text, W / 2, H / 2); label(c, text, W / 2, H / 2, 78, { color: '#ffe8a8', weight: 900 });
    if (sub) label(c, sub, W / 2, H / 2 + 74, 32, { color: '#f4f1ea', weight: 700 });
    c.restore();
  }
  function contractCard(c, { u = 1, title, lines = [], fine, highlight = 0 }) {
    const k = ease(clamp(u)), y = lerp(H + 380, H / 2, k);
    c.save(); c.translate(W / 2, y); c.rotate(-.02 * (1 - k));
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 10;
    const g = c.createLinearGradient(-470, -300, 470, 300); g.addColorStop(0, '#f6e8c6'); g.addColorStop(1, '#e4cf9f');
    panel(c, -470, -300, 940, 600, 22, g); c.shadowColor = 'transparent';
    c.strokeStyle = '#9a7a46'; c.lineWidth = 4; c.beginPath(); c.roundRect(-440, -272, 880, 544, 14); c.stroke();
    label(c, title, 0, -205, 50, { color: '#4a3420', weight: 900 });
    lines.forEach((ln, i) => label(c, ln, 0, -110 + i * 58, 34, { color: i % 2 ? '#7a1d24' : '#3a2a1c', weight: 800 }));
    if (fine) { const hl = clamp(highlight);
      if (hl > 0) { c.fillStyle = `rgba(255,214,90,${.55 * hl})`; c.fillRect(-420, 186, 840, 44); }
      label(c, fine, 0, 208, 24 + 6 * hl, { color: hl > 0 ? '#5a2a10' : '#7a6448', weight: 700 }); }
    c.restore();
  }
  function phoneText(c, { u = 1, to, text }) {
    const k = ease(clamp(u)), x = W - 120 - 420, y = lerp(H + 50, 170, k);
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30;
    panel(c, x, y, 420, 760, 46, '#111319'); panel(c, x + 18, y + 24, 384, 712, 32, '#f1f3f7'); c.shadowColor = 'transparent';
    panel(c, x + 18, y + 24, 384, 88, 32, '#e3e7ee'); label(c, to, x + 210, y + 70, 28, { color: '#1c1f29', weight: 800 });
    const words = text.split(' '); const lines = []; let cur = '';
    c.font = '600 28px system-ui'; for (const w of words) { const n = cur ? cur + ' ' + w : w; if (c.measureText(n).width > 300) { lines.push(cur); cur = w; } else cur = n; } lines.push(cur);
    const bh = lines.length * 38 + 26; panel(c, x + 60, y + 500 - bh, 320, bh, 22, '#2f80ed');
    lines.forEach((ln, i) => label(c, ln, x + 76, y + 500 - bh + 30 + i * 38, 28, { align: 'left', color: '#fff', weight: 600 }));
    label(c, k > .95 ? 'Delivered' : '', x + 370, y + 520, 18, { align: 'right', color: '#7a8190', weight: 600 });
    c.restore();
  }
  function endCard(c, { alpha = 1 }) {
    c.save(); c.globalAlpha = alpha;
    panel(c, 0, 0, W, H, 0, '#120d1a'); glow(c, W / 2, H / 2, 560, 'rgba(255,140,170,.25)');
    label(c, 'SIGN', W * .36, H * .44, 120, { color: '#7dffb0', weight: 900 });
    label(c, 'or', W * .5, H * .445, 52, { color: '#f2f5ed' });
    label(c, 'NOPE?', W * .655, H * .44, 120, { color: '#ff6b81', weight: 900 });
    label(c, 'COMMENT BELOW', W * .5, H * .6, 34, { color: '#f3f5ee', weight: 700 });
    c.restore();
  }
  function subtitles(c, t, text) {
    const active = text.filter(line => line.at <= t && line.end >= t);
    if (!active.length) return;
    const phrase = [...new Set(active.map(line => line.text))].join('  ').replace(/\s+/g, ' ').trim();
    const maxBoxW = 1480, padX = 44, maxTextW = maxBoxW - padX * 2;
    const measure = (str, sz) => { c.font = `700 ${sz}px system-ui`; return c.measureText(str).width; };
    const wrapLines = (str, sz, limit) => {
      const words = str.split(' ');
      const out = [];
      let cur = '';
      for (const w of words) {
        const next = cur ? cur + ' ' + w : w;
        if (cur && measure(next, sz) > limit) { out.push(cur); cur = w; }
        else cur = next;
      }
      if (cur) out.push(cur);
      return out;
    };
    let fontSize = 32;
    let lines = wrapLines(phrase, fontSize, 1260);
    if (lines.length === 2) {
      // Balance 2-line split visually
      const words = phrase.split(' ');
      let best = 1, bestDiff = Infinity;
      for (let i = 1; i < words.length; i++) {
        const l1 = words.slice(0, i).join(' '), l2 = words.slice(i).join(' ');
        if (measure(l1, fontSize) <= maxTextW && measure(l2, fontSize) <= maxTextW) {
          const d = Math.abs(l1.length - l2.length);
          if (d < bestDiff) { bestDiff = d; best = i; }
        }
      }
      if (bestDiff < Infinity) lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
    }
    if (lines.length === 3) { fontSize = 28; lines = wrapLines(phrase, fontSize, maxTextW); }
    if (lines.length >= 4) { fontSize = 24; lines = wrapLines(phrase, fontSize, maxTextW); }
    let widest = Math.max(...lines.map(l => measure(l, fontSize)));
    while (widest > maxTextW && fontSize > 18) {
      fontSize -= 2;
      lines = wrapLines(phrase, fontSize, maxTextW);
      widest = Math.max(...lines.map(l => measure(l, fontSize)));
    }
    const lineH = Math.round(fontSize * 1.34);
    const boxW = Math.min(maxBoxW, Math.max(420, Math.ceil(widest + padX * 2)));
    const boxH = lines.length * lineH + 28;
    const boxX = (W - boxW) / 2, boxY = H - 30 - boxH;
    panel(c, boxX, boxY, boxW, boxH, 16, 'rgba(9,15,23,.86)');
    lines.forEach((ln, i) => label(c, ln, W / 2, boxY + 14 + lineH * (i + .5), fontSize, { weight: 700 }));
  }

  // ── Kiểm tra tự động: va chạm đồ vật, khoảng cách người-người, đi lùi ──
  function audit(from, to) {
    const errors = [], directions = {};
    const dist = (x, z, [l0, n, r, f]) => Math.hypot(x - Math.max(l0, Math.min(x, r)), z - Math.max(n, Math.min(z, f)));
    const first = Math.round(from * 30), last = Math.round(to * 30);
    for (let f = first; f < last; f += 3) {
      const t = f / 30;
      const { scene, cam } = cutInfo(t);
      if (scene.blank) continue;
      for (const a of scene.cast) {
        const d8 = faceDirection(cam, a); directions[d8] = (directions[d8] ?? 0) + 1;
        if (a.route) { const par = (a.dir[0] * a.velocity[0] + a.dir[1] * a.velocity[1]) / Math.hypot(...a.velocity); if (par <= 0) errors.push({ t, actor: a.name, object: 'backwards gait' }); }
        if (a.seat !== undefined || a.ghost) continue;
        for (const ob of BOUNDS[scene.set] ?? []) { if (a.contact === ob.id) continue; if (dist(a.x, a.z, ob.rect) < .2) errors.push({ t, actor: a.name, object: ob.id }); }
      }
      for (let i = 0; i < scene.cast.length; i++) for (let j = i + 1; j < scene.cast.length; j++) {
        const a = scene.cast[i], b = scene.cast[j];
        if (a.seat !== undefined && b.seat !== undefined) continue;
        if (Math.abs((a.floor ?? 0) - (b.floor ?? 0)) > .7) continue;
        if (a.touch === b.name || b.touch === a.name) continue;
        const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < .46) errors.push({ t, actor: a.name, object: 'person:' + b.name, d: +d.toFixed(2) });
      }
    }
    return { frames: last - first, errors: errors.slice(0, 400), count: errors.length, directions };
  }
  return { draw, audit, select, cutInfo };
}
