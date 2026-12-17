// Part 4 Director & Frame Renderer for "What If Your Crush Was a Succubus?" (07:00–09:30, exact 150.0s).
// Covers Beats 9, 10, 11 per dung-phim-pantheon Gatekeeper 6/6:
// - b14_three_traps (0–60s): Trap 1 Alley puddle bat-wing shadow -> Trap 2 Hallway coffee & cold glare -> Trap 3 Fake Max SMS & Room 404 purple lock!
// - b15_room404_escape (60–115s): Room 404 CLEO_SUCCUBUS_DARK pins Bo -> Silver Pendant BLAST knocks Cleo back! -> Bo bursts out -> Torrential Rainstorm Escape!
// - b16_max_targeted (115–150s): Morning Gate confronts Max -> Library Page 84 Blessed Silver insert -> After-school Cleo charms Max (EYE_HEART)!
import {
  W, H, perspective, layer, scenery, ease, cue, ramp, pulse, lerp, clamp,
  oval, rect, text, glow, shadow, polygon, drawHeart,
} from './world.mjs';
import { rooms, lightFor, buildSet, dynamicProps, drawScrollingRainStreet } from './sets.mjs';
import { actor, walk, continuousWalk, livingCrowd, turnDir, placeActor, propSmartphone, ARM } from './cast.mjs';
import { ell } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';

const timeline = await fetch('./timeline-part4.json').then(r => r.json());
export const TOTAL = timeline.total;
export const beats = timeline.beats;

const spec = (eye, at, lens) => ({ eye, at, lens });
const CAM_PRESETS = {
  wide:    spec([0, 1.34, .35], [0, 1.34, 5.20], .90),
  room404: spec([0, 1.38, .45], [0, 1.36, 5.40], .90),
};

const CLOSE_TARGETS = new Set(['cleo', 'bo', 'max']);
const cameraCache = new Map();

function getCamera(roomKey, view, focusActor = null) {
  if (CLOSE_TARGETS.has(view) && focusActor) {
    const fx = Math.round(focusActor.x * 10) / 10;
    const fy = focusActor.seat ? 1.24 : 1.44;
    const fz = Math.round((focusActor.z - 2.30) * 10) / 10;
    const k = `${roomKey}:${view}:${fx}:${fy}:${fz}`;
    if (!cameraCache.has(k)) {
      cameraCache.set(k, Object.assign(perspective(spec([fx, fy, fz], [fx, fy, focusActor.z], 1.42), W, H), { key: k }));
    }
    return cameraCache.get(k);
  }
  const k = `${roomKey}:${view}`;
  if (!cameraCache.has(k)) {
    const base = CAM_PRESETS[view] ?? CAM_PRESETS.wide;
    cameraCache.set(k, Object.assign(perspective(base, W, H), { key: k }));
  }
  return cameraCache.get(k);
}

export const cutList = [
  // b14_three_traps (0–60s): Trap 1 Classroom with classmates (cut back to wide at 14.6s right before Bo runs so camera never steps!) -> Trap 2 Hallway Cafe -> Trap 3 SMS -> Room 404 EMPTY -> Bo sits on bed -> Purple Portal -> Cleo steps out!
  [[0.0, 'classroomBack:wide'], [11.5, 'zf:classroomBack:bo'], [14.6, 'classroomBack:wide'], [18.5, 'hallway:wide'], [24.0, 'zf:hallway:cleo'], [29.0, 'hallway:wide'], [34.2, 'zf:hallway:cleo'], [38.0, 'bedroom:bo'], [45.0, 'hotelRoom404:room404'], [53.2, 'zf:hotelRoom404:cleo'], [56.8, 'hotelRoom404:room404']],
  // b15_room404_escape (60–115s): Bo heart-eyes on bed -> Cleo approaches & pins Bo on bed -> Silver Pendant BLAST knocks Cleo to floor -> Bo bursts out -> Continuous Non-Repeating Rainstorm Escape!
  [[0.0, 'hotelRoom404:room404'], [4.2, 'zf:hotelRoom404:bo'], [9.2, 'hotelRoom404:room404'], [15.0, 'zf:hotelRoom404:bo'], [17.4, 'hotelRoom404:room404'], [36.5, 'rainEscape:wide'], [43.5, 'zf:rainEscape:bo'], [48.5, 'rainEscape:wide']],
  // b16_max_targeted (115–150s): Morning Gate Bo & Max -> Library Page 84 insert -> After-school Cleo charms Max!
  [[0.0, 'schoolGate:wide'], [7.0, 'zf:schoolGate:bo'], [11.5, 'zf:schoolGate:max'], [16.5, 'library:wide'], [23.5, 'schoolGate:wide'], [29.0, 'zf:schoolGate:cleo']],
];

// Dynamic vector rainstorm + jagged lightning bolts (ZERO static images!)
function drawStormRainFX(c, t, intensity = 1.2, flash = 0) {
  c.save();
  c.strokeStyle = `rgba(186,214,255,${0.36 * intensity})`;
  c.lineWidth = 2.2;
  c.lineCap = 'round';
  const count = Math.round(125 * intensity);
  for (let i = 0; i < count; i++) {
    const rx = ((i * 197 + t * 620) % (W + 260)) - 130;
    const ry = ((i * 131 + t * 1750) % (H + 180)) - 90;
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 18, ry + 54); c.stroke();
  }
  if (flash > 0.02) {
    c.fillStyle = `rgba(235,245,255,${flash * 0.34})`;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = `rgba(255,255,255,${flash})`;
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(W * .66, 0); c.lineTo(W * .62, H * .18); c.lineTo(W * .68, H * .24); c.lineTo(W * .60, H * .48);
    c.stroke();
  }
  c.restore();
}

// Overlay 1: Puddle bat-wing reflection under Cleo's feet in Trap 1 (Alley)
function drawPuddleWingReflection(l, x, z, t) {
  l.drawAt([x, .03, z - .32], p => {
    const c = l.context, s = p.ppm * .55;
    const twitch = Math.sin(t * 5.2) * .12 * s;
    c.save();
    oval(c, p.x, p.y, s * 2.1, s * .42, 'rgba(30,22,48,0.68)');
    c.strokeStyle = 'rgba(192,132,252,0.55)';
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(p.x, p.y, s * 2.1, s * .42, 0, 0, Math.PI * 2); c.stroke();
    // Dark twitching bat wings reflected inside the rain puddle!
    c.fillStyle = 'rgba(8,3,18,0.88)';
    for (const sd of [-1, 1]) {
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.quadraticCurveTo(p.x + sd * s * 1.1, p.y - s * .28 + twitch, p.x + sd * s * 1.85, p.y - s * .08 + twitch);
      c.quadraticCurveTo(p.x + sd * s * 1.35, p.y + s * .25, p.x + sd * s * .85, p.y + s * .22);
      c.quadraticCurveTo(p.x + sd * s * .42, p.y + s * .10, p.x, p.y + s * .14);
      c.closePath(); c.fill();
    }
    c.restore();
  });
}

// Overlay 2: Fake Emergency SMS from "MAX" (Room 404 Grand View Hotel!)
function drawFakeSMSOverlay(c, lt) {
  const alpha = pulse(lt, 38.0, 38.6, 44.3, 44.9);
  if (alpha <= 0.02) return;
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = 'rgba(6,8,16,0.55)';
  c.fillRect(0, 0, W, H);
  const pw = 520, ph = 780, px = W * .5 - pw * .5, py = H * .5 - ph * .5 - 10;
  rect(c, px - 12, py - 12, pw + 24, ph + 24, 42, '#0f172a');
  rect(c, px, py, pw, ph, 32, '#1e293b');
  rect(c, px, py, pw, 94, 0, '#0f172a');
  text(c, '颯太（親友）', px + pw * .5, py + 58, 26, '#f8fafc', 'center', 800);
  // Incoming urgent message bubble
  rect(c, px + 34, py + 150, pw - 90, 290, 22, '#334155');
  const lines = [
    '蓮！ 大変だ！',
    'スマホ、あと２％！',
    "ホテル月見から出られない。",
    '404号室。今すぐ来て！',
    "おばさんには内緒で！",
  ];
  lines.forEach((ln, i) => text(c, ln, px + 58, py + 206 + i * 44, 24, '#f8fafc', 'left', 700));
  rect(c, px + 34, py + 470, pw - 68, 56, 14, '#dc2626');
  text(c, '緊急・23:42・残量2％', px + pw * .5, py + 506, 20, '#ffffff', 'center', 900);
  c.restore();
}

// Overlay 3: Room 404 Purple Magic Portal Emergence, Lock Slam & Silver Pendant Energy Blast!
function drawRoom404Portal(l, cx, cz, t, prog) {
  const p = clamp(prog);
  if (p <= 0.01) return;
  l.drawAt([cx, 1.15, cz + .04], pt => {
    const c = l.context, k = pt.ppm;
    c.save();
    const fade = Math.sin(clamp(p) * Math.PI);
    c.globalAlpha = clamp(fade * 1.25);
    // Vertical glowing violet portal pillar + swirling arcane ring!
    glow(c, pt.x, pt.y, k * 2.2, 'rgba(192,38,211,0.58)');
    const pw = k * .95 * fade, ph = k * 3.2;
    const pg = c.createLinearGradient(pt.x - pw, pt.y, pt.x + pw, pt.y);
    pg.addColorStop(0, 'transparent');
    pg.addColorStop(.35, 'rgba(168,85,247,0.38)');
    pg.addColorStop(.5, 'rgba(250,232,255,0.75)');
    pg.addColorStop(.65, 'rgba(168,85,247,0.38)');
    pg.addColorStop(1, 'transparent');
    c.fillStyle = pg;
    c.fillRect(pt.x - pw, pt.y - ph * .55, pw * 2, ph);
    // Rotating magic ring on floor under portal
    c.strokeStyle = '#f0abfc'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(pt.x, pt.y + k * 1.12, k * 1.15 * fade, k * .26 * fade, 0, 0, Math.PI * 2); c.stroke();
    // Rising purple-white magic particles
    for (let i = 0; i < 14; i++) {
      const sp = ((t * .9 + i * .17) % 1);
      const sx = pt.x + Math.sin(t * 3 + i * 2.1) * k * .85;
      const sy = pt.y + k * 1.1 - sp * k * 2.6;
      oval(c, sx, sy, 5, 5, i % 2 ? '#fae8ff' : '#e879f9');
    }
    c.restore();
  });
}

// Gorgeous 3D-projected Silver Pendant Sacred Sunburst Beam shooting EXACTLY from Bo's chest pendant into Cleo's chest!
function drawRoom404PendantBlast3D(l, boPos, cleoPos, t, blastProg) {
  const p = clamp(blastProg);
  if (p <= 0.01 || p >= 0.99) return;
  const p0 = l.camera.point(boPos);
  const p1 = l.camera.point(cleoPos);
  if (!p0 || !p1) return;
  l.drawAt([cleoPos[0], 1.15, Math.min(boPos[2], cleoPos[2]) - .25], () => {
    const c = l.context;
    const fade = Math.sin(p * Math.PI);
    const reach = ease(clamp(p * 2.4));
    const tx = lerp(p0.x, p1.x, reach);
    const ty = lerp(p0.y, p1.y, reach);
    c.save();
    c.globalCompositeOperation = 'lighter';

    // 1. Sacred rotating 8-point starburst crest erupting directly on Bo's silver necklace!
    glow(c, p0.x, p0.y, 260 * fade, 'rgba(254,240,138,0.95)');
    glow(c, p0.x, p0.y, 130 * fade, 'rgba(255,255,255,0.98)');
    c.strokeStyle = `rgba(253,224,71,${0.95 * fade})`;
    c.lineWidth = 6 * fade;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * 3.5;
      const len = (i % 2 === 0 ? 135 : 85) * fade;
      c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p0.x + Math.cos(a) * len, p0.y + Math.sin(a) * len); c.stroke();
    }
    c.strokeStyle = `rgba(255,251,210,${0.88 * fade})`;
    c.lineWidth = 8 * fade;
    c.beginPath(); c.arc(p0.x, p0.y, 30 + p * 220, 0, Math.PI * 2); c.stroke();

    // 2. Multi-layered blinding gold-white energy beam + helical light ribbons + crackling arcs straight into Cleo!
    const bg = c.createLinearGradient(p0.x, p0.y, tx, ty);
    bg.addColorStop(0, `rgba(255,255,255,${0.95 * fade})`);
    bg.addColorStop(.5, `rgba(253,224,71,${0.90 * fade})`);
    bg.addColorStop(1, `rgba(254,249,195,${0.95 * fade})`);
    c.strokeStyle = bg;
    c.lineWidth = 54 * fade;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(tx, ty); c.stroke();

    c.strokeStyle = `rgba(255,255,255,${0.98 * fade})`;
    c.lineWidth = 18 * fade;
    c.stroke();

    // Helical golden ribbons spiraling around the beam!
    const dx = tx - p0.x, dy = ty - p0.y, dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist, ny = dx / dist;
    for (let r = 0; r < 2; r++) {
      c.strokeStyle = r === 0 ? `rgba(255,255,255,${0.92 * fade})` : `rgba(250,204,21,${0.85 * fade})`;
      c.lineWidth = 4.5 * fade;
      c.beginPath();
      for (let s = 0; s <= 28; s++) {
        const u = s / 28;
        const amp = Math.sin(u * Math.PI) * 34 * fade;
        const wave = Math.sin(u * Math.PI * 5 + t * 18 + r * Math.PI) * amp;
        const rx = lerp(p0.x, tx, u) + nx * wave;
        const ry = lerp(p0.y, ty, u) + ny * wave;
        s === 0 ? c.moveTo(rx, ry) : c.lineTo(rx, ry);
      }
      c.stroke();
    }

    // 3. Impact shockwave ring + 24 golden-white star sparks exploding on Cleo's chest!
    if (reach > 0.82) {
      glow(c, tx, ty, 240 * fade, 'rgba(254,240,138,0.92)');
      c.strokeStyle = `rgba(255,255,255,${0.92 * fade})`;
      c.lineWidth = 8 * fade;
      c.beginPath(); c.arc(tx, ty, 24 + p * 185, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + t * 4.2;
        const sd = (0.35 + (i % 4) * 0.25) * p * 280;
        const sx = tx + Math.cos(a) * sd, sy = ty + Math.sin(a) * sd;
        oval(c, sx, sy, 9 * fade, 9 * fade, i % 2 ? '#ffffff' : '#fde047');
      }
    }
    c.restore();
  });
}

function drawRoom404FX(c, t, lt, { purpleLock = 0, lightning = 0 }) {
  c.save();
  if (lightning > 0.02) {
    c.fillStyle = `rgba(240,248,255,${lightning * 0.35})`;
    c.fillRect(0, 0, W, H);
  }
  if (purpleLock > 0.02) {
    // Glowing purple magic chains/seal slamming over Room 404 door on right!
    glow(c, 1535, 420, 260 * purpleLock, 'rgba(192,38,211,0.58)');
    c.strokeStyle = `rgba(232,121,249,${0.92 * purpleLock})`;
    c.lineWidth = 8;
    c.beginPath(); c.moveTo(1410, 200); c.lineTo(1660, 640); c.moveTo(1660, 200); c.lineTo(1410, 640); c.stroke();
    c.beginPath(); c.arc(1535, 420, 75 * purpleLock, 0, Math.PI * 2); c.stroke();
    text(c, '開かない！', 1535, 165, 34, '#f0abfc', 'center', 900);
  }
  c.restore();
}

// Overlay 4: Library Page 84 Blessed Silver Lore Insert!
function drawPage84Insert(c, lt) {
  const alpha = pulse(lt, 16.5, 17.1, 22.8, 23.4);
  if (alpha <= 0.02) return;
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = 'rgba(12,8,18,0.68)';
  c.fillRect(0, 0, W, H);
  // Open antique leather tome
  const bw = 960, bh = 620, bx = W * .5 - bw * .5, by = H * .5 - bh * .5 - 15;
  rect(c, bx - 18, by - 14, bw + 36, bh + 28, 18, '#451a03');
  rect(c, bx, by, bw * .49, bh, 8, '#fef3c7');
  rect(c, bx + bw * .51, by, bw * .49, bh, 8, '#fef3c7');
  // Left page: glowing silver sunburst talisman diagram
  const lx = bx + bw * .245, ly = by + bh * .44;
  glow(c, lx, ly, 165, 'rgba(253,224,71,0.52)');
  oval(c, lx, ly, 96, 96, '#e2e8f0');
  c.strokeStyle = '#78350f'; c.lineWidth = 5;
  c.beginPath(); c.arc(lx, ly, 96, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 4;
    c.beginPath(); c.moveTo(lx - Math.cos(a) * 78, ly - Math.sin(a) * 78); c.lineTo(lx + Math.cos(a) * 78, ly + Math.sin(a) * 78); c.stroke();
  }
  text(c, '84ページ・清めた銀', lx, by + bh - 64, 24, '#78350f', 'center', 900);
  // Right page: ancient lore rule
  const rx = bx + bw * .755;
  text(c, '呪いを解くには', rx, by + 115, 28, '#991b1b', 'center', 900);
  const lore = [
    '「清めた銀は',
    "悪魔の手をはね返す。",
    '澄んだ光を宿したとき、',
    'その銀は',
    '魔力を打ち砕く。」',
  ];
  lore.forEach((ln, i) => text(c, ln, rx, by + 210 + i * 58, 28, '#29150b', 'center', 700));
  c.restore();
}

export function stageFor(bi, lt, dur, t, activeRoom = null) {
  const actors = [];
  const extras = [];
  const fx = [];

  if (bi === 0) {
    // b14_three_traps (0–60s): Trap 1 Alley -> Trap 2 Hallway Cafe -> Trap 3 SMS & Room 404!
    if (lt < 18.5) {
      // Trap 1: Bright Daytime Classroom full of classmates — Cleo walks in approaching Bo while VO narrates -> Bo steps back warily -> Bo bolts out!
      if (lt < 5.2) {
        actors.push(continuousWalk(
          actor('cleo', 3.15, 3.88, [-1, 0], { expr: 'smile', purpleGlint: 0.15 }),
          lt, [3.15, 3.88], [0.90, 3.88], 0.0, 5.2
        ));
      } else {
        actors.push(actor('cleo', 0.90, 3.88, [-0.95, -0.30], {
          expr: 'smile',
          purpleGlint: lt >= 10.5 ? 0.55 : 0.15,
          arm: lt >= 10.0 && lt < 15.0 ? ARM.point : (lt >= 7.5 ? ARM.explain : ARM.idle),
          farArm: ARM.relaxedFar,
        }));
      }

      if (lt < 4.6) {
        actors.push(actor('bo', -0.55, 3.88, [0.92, -0.35], {
          expr: 'worried',
          arm: ARM.chest,
          farArm: ARM.relaxedFar,
        }));
      } else if (lt < 7.2) {
        actors.push(continuousWalk(
          actor('bo', -0.55, 3.88, [-1, 0], { expr: 'worried' }),
          lt, [-0.55, 3.88], [-0.95, 3.88], 4.6, 7.2
        ));
      } else if (lt < 14.8) {
        actors.push(actor('bo', -0.95, 3.88, [0.95, -0.30], {
          expr: lt >= 11.5 ? 'shock' : 'worried',
          down: lt >= 11.5 && lt < 14.0 ? 0.16 : 0.04,
          arm: lt >= 11.5 ? ARM.chest : ARM.hold,
          farArm: ARM.relaxedFar,
        }));
      } else {
        actors.push(continuousWalk(
          actor('bo', -0.95, 3.88, [-1, 0], { expr: 'worried' }),
          lt, [-0.95, 3.88], [-4.8, 3.88], 14.8, 18.5, { run: true }
        ));
      }

      // 6 seated classmates at the classroom desks + 2 standing classmates chatting in the side aisles
      const classSeats = [
        ['stu1', -2.55, 5.15, 'chat'],
        ['stu5',  0.00, 5.15, 'wait'],
        ['stu2',  2.55, 5.15, 'phone'],
        ['stu3', -2.55, 6.50, 'wait'],
        ['stu4',  0.00, 6.50, 'chat'],
        ['stu6',  2.55, 6.50, 'chat'],
      ];
      for (const [idx, [nm, cx, cz, role]] of classSeats.entries()) {
        actors.push(livingCrowd(nm, cx, cz, [idx % 2 ? -0.18 : 0.18, -0.98], lt, 210 + idx, {
          role, seat: .45, cleoPos: null, getsHearts: false,
        }));
      }
      actors.push(livingCrowd('stu7', -3.85, 5.55, [0.85, -0.52], lt, 220, { role: 'chat', cleoPos: null, getsHearts: false }));
      actors.push(livingCrowd('stu8',  3.85, 5.55, [-0.85, -0.52], lt, 221, { role: 'phone', cleoPos: null, getsHearts: false }));
    } else if (lt < 38.0) {
      // Trap 2: Quiet Hallway — Cleo walks in inviting Bo to cafe -> Bo grabs Max & leaves -> Cleo's smile dies with cold purple glare!
      const hlt = lt - 18.5;
      const coldGlare = hlt >= 14.5;
      if (hlt < 3.0) {
        actors.push(continuousWalk(
          actor('cleo', -2.45, 4.55, [1, 0], { expr: 'smile', purpleGlint: 0.15 }),
          hlt, [-2.45, 4.55], [-0.75, 4.55], 0.0, 3.0
        ));
      } else {
        actors.push(actor('cleo', -0.75, 4.55, [0.92, -0.38], {
          expr: coldGlare ? 'angry' : 'smile',
          purpleGlint: coldGlare ? 1.0 : 0.15,
          arm: coldGlare ? ARM.idle : ARM.cup,
          farArm: ARM.relaxedFar,
        }));
      }
      if (hlt < 2.6) {
        actors.push(continuousWalk(actor('bo', 1.85, 4.55, [-1, 0], { expr: 'worried' }), hlt, [1.85, 4.55], [0.95, 4.55], 0.0, 2.6));
        actors.push(continuousWalk(actor('max', 2.75, 4.65, [-1, 0], { expr: 'happy' }), hlt, [2.75, 4.65], [1.85, 4.65], 0.0, 2.6));
      } else if (hlt < 12.2) {
        actors.push(actor('bo', 0.95, 4.55, [-0.92, -0.38], {
          expr: 'worried',
          arm: hlt >= 10.5 ? ARM.reach : ARM.chest,
          farArm: ARM.relaxedFar,
        }));
        actors.push(actor('max', 1.85, 4.65, [-0.92, -0.38], {
          expr: 'happy',
          arm: ARM.explain,
          farArm: ARM.relaxedFar,
        }));
      } else {
        actors.push(continuousWalk(actor('bo', 0.95, 4.55, [1, 0], { expr: 'worried' }), hlt, [0.95, 4.55], [5.2, 4.55], 12.2, 16.5));
        actors.push(continuousWalk(actor('max', 1.85, 4.65, [1, 0], { expr: 'gasp' }), hlt, [1.85, 4.65], [6.0, 4.65], 12.4, 16.8));
      }
    } else if (lt < 45.0) {
      // Trap 3a: Bo in bedroom receives fake emergency SMS from Max!
      actors.push(actor('bo', -1.2, 4.85, [0.2, -0.98], {
        expr: 'shock',
        arm: ARM.phone,
        farArm: ARM.relaxedFar,
        prop: propSmartphone,
      }));
      fx.push(c => drawFakeSMSOverlay(c, lt));
    } else {
      // Trap 3b: Room 404 — EMPTY room! Bo enters calling "Max?", walks over & SITS ON THE BED ->
      // Suddenly a Purple Magic Energy Circle erupts & CLEO steps out of the violet light -> Door SLAMS locked!
      const rlt = lt - 45.0; // 0..15.0s
      if (rlt < 3.4) {
        // Bo walks in from right door calling Max (room is completely EMPTY!)
        actors.push(continuousWalk(
          actor('bo', 2.85, 4.75, [-1, 0], { expr: 'worried' }),
          rlt, [2.85, 4.75], [-1.15, 4.85], 0.0, 3.4
        ));
      } else {
        // Bo sits down on the edge of the hotel bed looking around -> shocked when purple portal appears!
        actors.push(actor('bo', -1.15, 5.05, [0.95, -0.25], {
          seat: .68,
          bedSit: true,
          expr: rlt >= 5.2 ? 'shock' : 'worried',
          arm: rlt >= 5.2 ? ARM.chest : ARM.seated,
          farArm: ARM.seatedFar,
        }));
      }
      // Purple magic portal erupts at rlt = 5.0..10.5s -> Cleo steps out of the glowing violet light!
      if (rlt >= 5.0 && rlt <= 10.6) {
        extras.push(l => drawRoom404Portal(l, 1.55, 5.15, t, ramp(rlt, 5.0, 10.6)));
      }
      if (rlt >= 6.4) {
        const emergeU = ramp(rlt, 6.4, 8.2);
        const stepX = lerp(1.65, 1.15, ease(ramp(rlt, 7.6, 10.2)));
        actors.push(actor('cleo', stepX, 5.15, [-0.95, -0.25], {
          opacity: emergeU,
          expr: 'smirk',
          purpleGlint: 0.95,
          arm: ARM.idle,
          farArm: ARM.relaxedFar,
        }));
      }
      const lockAlpha = ramp(rlt, 12.2, 13.8);
      const flash = pulse(rlt, 5.2, 5.4, 5.7, 6.0);
      if (lockAlpha > 0.01 || flash > 0.01) {
        fx.push(c => drawRoom404FX(c, t, lt, { purpleLock: lockAlpha, lightning: flash }));
      }
    }
  } else if (bi === 1) {
    // b15_room404_escape (60–115s, lt=0..55s):
    // 0..17.5s: Bo on bed falls into HEART EYES trance -> Cleo transforms & walks over to bed -> pushes Bo lying flat on bed to drain life force!
    // 17.5..26.5s: Bo's Silver Pendant BLASTS Cleo far away unconscious on the floor -> Bo's heart eyes shatter!
    // 26.5..36.5s: Bo jumps off bed & bursts out Room 404 door!
    // 36.5..55.0s: Continuous NON-REPEATING scrolling rainy night city escape!
    if (lt < 36.5) {
      const transProg = ramp(lt, 1.8, 5.6);
      const onBedFlat = lt >= 11.2 && lt < 23.5;
      const blasted = lt >= 17.6;
      const blastProg = ramp(lt, 17.2, 22.0);
      const boEscapes = lt >= 25.5;

      // Bo sits on bed in HEART EYES trance (0..11.2s) -> pushed lying on bed (11.2..23.5s) -> pendant breaks trance & blasts Cleo -> runs out door!
      if (!boEscapes) {
        if (onBedFlat) {
          actors.push(actor('bo', -1.38, 5.55, [0, -1], {
            elev: .28,
            lyingOnBed: true,
            expr: blasted ? 'shock' : 'happy',
            heartEyes: !blasted,
            heartAge: lt,
            pendantGlow: pulse(lt, 14.2, 16.8, 20.5, 22.5) * 1.5,
            arm: ARM.chest,
            farArm: ARM.chest,
          }));
        } else if (lt < 11.2) {
          actors.push(actor('bo', -1.15, 5.05, [0.95, -0.25], {
            seat: .68,
            bedSit: true,
            expr: 'happy',
            heartEyes: true,
            heartAge: lt,
            arm: ARM.seated,
            farArm: ARM.seatedFar,
          }));
        } else {
          // Bo gets up off bed ready to bolt
          actors.push(actor('bo', -0.95, 4.85, [1, 0], {
            expr: 'shock',
            arm: ARM.chest,
            farArm: ARM.relaxedFar,
          }));
        }
      } else {
        actors.push(continuousWalk(
          actor('bo', -0.95, 4.85, [1, 0], { expr: 'shock' }),
          lt, [-0.95, 4.85], [4.6, 4.85], 25.5, 33.0, { run: true }
        ));
      }

      // Cleo transforms into CLEO_SUCCUBUS_DARK -> walks smoothly toward Bo on the bed (5.5..11.5s) -> leans in -> BLASTED FAR AWAY unconscious on floor!
      if (lt < 5.5) {
        actors.push(actor('cleo', 1.15, 5.15, [-0.95, -0.25], {
          expr: 'smirk',
          succubusForm: transProg,
          wingFlap: lt * 3.8,
          purpleGlint: 1.0,
          arm: ARM.idle,
          farArm: ARM.relaxedFar,
        }));
      } else if (lt < 11.5) {
        actors.push(continuousWalk(
          actor('cleo', 1.15, 5.15, [-1, 0], {
            expr: 'smirk',
            succubusForm: 1.0,
            wingFlap: lt * 4.2,
            purpleGlint: 1.0,
          }),
          lt, [1.15, 5.15], [-0.15, 5.15], 5.5, 11.5
        ));
      } else {
        const cleoX = !blasted ? -0.15 : lerp(-0.15, 2.75, ease(ramp(lt, 17.6, 20.0)));
        const isUnconscious = lt >= 19.4;
        actors.push(actor('cleo', cleoX, 5.15, [-0.95, -0.25], {
          expr: isUnconscious ? 'worried' : (blasted ? 'shock' : 'smirk'),
          blink: isUnconscious ? 1 : undefined,
          purpleGlint: isUnconscious ? 0 : 1.0,
          succubusForm: blasted ? lerp(1.0, 0.45, ramp(lt, 18.0, 23.0)) : 1.0,
          wingFlap: blasted ? 0 : (lt * 4.5),
          knockedOut: isUnconscious,
          arm: blasted ? ARM.think : ARM.reach,
          farArm: ARM.relaxedFar,
        }));
        if (blastProg > 0.01 && blastProg < 0.99) {
          // Exact 3D coordinates: from Bo's silver necklace on chest ([-1.68, 0.96, 5.52]) straight into Cleo's chest ([cleoX, 1.18, 5.15])!
          extras.push(l => drawRoom404PendantBlast3D(l, [-1.68, 0.96, 5.52], [cleoX, 1.18, 5.15], t, blastProg));
        }
      }

      const flash = pulse(lt, 2.8, 3.0, 3.3, 3.6);
      fx.push(c => drawRoom404FX(c, t, lt, { purpleLock: lt < 27.5 ? 0.75 : 0, lightning: flash }));
    } else {
      // Continuous NON-REPEATING Rainstorm Escape (36.5..55.0s, ZERO crowd!)
      // Camera stays locked smoothly on Bo at steady x=-0.35 while Hotel -> 24H Mart -> Bus Stop -> Subway -> Stormy Bridge glide past!
      const rlt = lt - 36.5;
      const lookBack = Math.sin(rlt * 2.0) > 0.35;
      const lookUp = Math.sin(rlt * 1.4) > 0.50;
      actors.push(actor('bo', -0.35, 4.35, [1, 0], {
        walking: true,
        running: true,
        phase: rlt * 10.6,
        swing: 1.25,
        expr: 'shock',
        forceYaw: lookBack ? -0.78 : 0.86,
        down: lookUp ? -0.30 : 0.04,
      }));
      const flash1 = pulse(rlt, 2.2, 2.4, 2.7, 3.1);
      const flash2 = pulse(rlt, 11.2, 11.4, 11.7, 12.1);
      fx.push(c => drawStormRainFX(c, t, 1.45, Math.max(flash1, flash2)));
    }
  } else if (bi === 2) {
    // b16_max_targeted (115–150s, lt=0..35s):
    // 0..16.5s: Morning school gate — Bo confronts Max (8 background students with props!)
    // 16.5..23.5s: Library Page 84 Blessed Silver lore insert
    // 23.5..35.0s: After-school stormy sky — Cleo places hand on Max's shoulder -> Max gets EYE_HEART -> Cleo smiles menacingly at Bo!
    if (lt < 16.5) {
      if (lt < 3.0) {
        actors.push(continuousWalk(actor('bo', -2.35, 4.75, [1, 0], { expr: 'worried' }), lt, [-2.35, 4.75], [-0.75, 4.75], 0.0, 3.0));
      } else {
        actors.push(actor('bo', -0.75, 4.75, [0.92, -0.35], {
          expr: 'worried',
          arm: lt >= 6.5 && lt < 11.5 ? ARM.reach : (lt >= 11.5 ? ARM.explain : ARM.chest),
          farArm: ARM.relaxedFar,
        }));
      }
      actors.push(actor('max', 0.85, 4.75, [-0.92, -0.35], {
        expr: lt >= 11.0 ? 'gasp' : 'calm',
        arm: lt >= 11.0 ? ARM.explain : ARM.idle,
        farArm: ARM.relaxedFar,
      }));
      // 8 organic-depth morning students heading into Oakridge High!
      const morningCrowd = [
        ['stu1', -3.6, 5.85, [0.7, -0.6], 'chat'],
        ['stu2', -2.4, 6.45, [-0.6, -0.7],'phone'],
        ['stu3', -1.2, 7.15, [0.4, -0.8], 'wait'],
        ['stu4',  1.9, 6.10, [-0.5, -0.8],'chat'],
        ['stu5',  3.1, 6.65, [-0.7, -0.6],'phone'],
        ['stu6',  0.2, 6.95, [0.2, -0.9], 'wait'],
        ['stu7', -3.1, 7.35, [0.6, -0.7], 'chat'],
        ['stu8',  2.5, 7.42, [-0.6, -0.7],'wait'],
      ];
      for (const [idx, [nm, x, z, dir, role]] of morningCrowd.entries()) {
        actors.push(livingCrowd(nm, x, z, dir, lt, 210 + idx, {
          role, cleoPos: null, getsHearts: false,
        }));
      }
    } else if (lt < 23.5) {
      actors.push(actor('bo', -1.24, 4.75, [1, .08], { seat: .46, expr: 'shock', arm: ARM.readBook, farArm: ARM.seatedFar }));
      fx.push(c => drawPage84Insert(c, lt));
    } else {
      // Stormy after-school gate: Bo freezes far left; Cleo charms Max (EYE_HEART!) & turns to smile coldly at Bo!
      const alt = lt - 23.5;
      actors.push(actor('bo', -3.15, 4.65, [0.95, -0.25], {
        expr: 'shock',
        arm: ARM.chest,
        farArm: ARM.relaxedFar,
      }));
      const charmed = alt >= 2.2;
      if (alt < 2.2) {
        actors.push(continuousWalk(
          actor('cleo', 2.85, 5.55, [-1, 0], { expr: 'smile', purpleGlint: 0.35 }),
          alt, [2.85, 5.55], [1.25, 5.55], 0.0, 2.2
        ));
      } else {
        actors.push(actor('cleo', 1.25, 5.55, alt >= 4.5 ? [-0.92, -0.35] : [0.85, -0.45], {
          expr: 'smile',
          purpleGlint: alt >= 4.5 ? 1.0 : 0.35,
          arm: alt < 4.5 ? ARM.reach : ARM.idle,
          farArm: ARM.relaxedFar,
        }));
      }
      actors.push(actor('max', 2.05, 5.55, [-0.88, -0.42], {
        expr: charmed ? 'happy' : 'calm',
        heartEyes: charmed,
        heartAge: Math.max(0, alt - 2.2),
        arm: ARM.idle,
        farArm: ARM.relaxedFar,
      }));
      // Dark storm cloud tint closing over school gate
      fx.push(c => {
        c.save();
        c.fillStyle = 'rgba(18,14,34,0.34)';
        c.fillRect(0, 0, W, H);
        c.restore();
      });
    }
  }

  return { actors, extras, fx };
}

export function auditSpacing() {
  const issues = [];
  for (let bi = 0; bi < beats.length; bi++) {
    const dur = beats[bi].end - beats[bi].start;
    for (const frac of [.15, .5, .85]) {
      const lt = dur * frac;
      const { actors } = stageFor(bi, lt, dur, beats[bi].start + lt);
      for (let i = 0; i < actors.length; i++) {
        for (let j = i + 1; j < actors.length; j++) {
          const a = actors[i], b = actors[j];
          const d = Math.hypot(a.x - b.x, a.z - b.z);
          if (d < .62) {
            issues.push(`${beats[bi].id}@${lt.toFixed(1)}s: ${a.name} & ${b.name} dist=${d.toFixed(2)}m`);
          }
        }
      }
    }
  }
  return issues;
}

function drawHUD(c, t) {
  let pct = 85, extraLabel = '';
  if (t >= 60.0 && t < 78.0) pct = Math.round(lerp(85, 52, ease(ramp(t, 64.0, 76.5))));
  else if (t >= 78.0 && t < 138.0) pct = 72;
  else if (t >= 138.0) { pct = 60; extraLabel = '  |  標的：颯太'; }

  const bw = extraLabel ? 560 : 392;
  const bx = W - bw - 40, by = 40, bh = 56;
  rect(c, bx, by, bw, bh, 14, 'rgba(42,10,18,0.90)');
  c.save();
  c.strokeStyle = '#ef4444';
  c.lineWidth = 3.5;
  c.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
  c.restore();
  drawHeart(c, bx + 32, by + 28, 12, '#ef4444', 'rgba(244,63,94,0.6)');
  text(c, `魅了耐性：${pct}%${extraLabel}`, bx + 58, by + 36, 22, '#fecaca', 'left', 800);
}

const SPEAKER_COLS = { vo: '#fff6e8', bo: '#ffe29e', cleo: '#f5d0fe', max: '#bbf7d0' };
const SPEAKER_LABELS = { bo: 'BO', cleo: 'CLEO', max: 'MAX' };

function drawSubtitle(c, beat, t) {
  const line = beat.lines.find(l => t >= l.at && t <= l.end + .18);
  if (!line) return;
  const speakers = { bo: '蓮', cleo: '澪', max: '颯太', dylan: '大輝', boy2: '学生', mom: '母', okafor: '先生' };
  const prefix = speakers[line.by] ? `${speakers[line.by]}：` : '';
  const chars = Array.from(prefix + line.text);
  const lines = [];
  while (chars.length) {
    let length = 32;
    if (/[、。？！…」]/u.test(chars[length] ?? '')) length++;
    lines.push(chars.splice(0, length).join(''));
  }
  const lh = 40, padY = 16;
  const bh = lines.length * lh + padY * 2;
  const by = H - bh - 38;
  rect(c, W / 2 - 640, by, 1280, bh, 16, 'rgba(14,11,24,0.88)');
  const col = SPEAKER_COLS[line.by] ?? '#fff6e8';
  lines.forEach((ln, i) => text(c, ln, W / 2, by + padY + 28 + i * lh, 30, col, 'center', 700));
}

export function draw(canvas, t) {
  const c = canvas.getContext('2d');
  const q = canvas.width / W;
  c.save();
  c.scale(q, q);

  const bi = Math.max(0, Math.min(beats.length - 1, beats.findIndex(b => t < b.end)));
  const beat = beats[bi === -1 ? beats.length - 1 : bi];
  const lt = Math.max(0, t - beat.start);
  const dur = beat.end - beat.start;
  const cuts = cutList[bi];
  let ci = 0;
  for (let i = 0; i < cuts.length; i++) if (lt >= cuts[i][0]) ci = i;
  const [cutStart, shotId] = cuts[ci];
  const cutEnd = cuts[ci + 1]?.[0] ?? dur;
  const cutU = ramp(lt, cutStart, cutEnd);

  const rawParts = shotId.split(':');
  const isFastZoom = rawParts[0] === 'zf';
  const isZoom = rawParts[0] === 'z' || isFastZoom;
  const kind = isZoom ? rawParts[1] : rawParts[0];
  const target = isZoom ? rawParts[2] : rawParts[1];

  const { actors, extras, fx } = stageFor(bi, lt, dur, t, kind);
  let focusActor = null;
  if (CLOSE_TARGETS.has(target)) {
    const live = actors.find(a => a.name === target);
    if (live && live.running) {
      focusActor = live;
    } else {
      const midLt = Math.min(dur - .05, (cutStart + cutEnd) * .5);
      const midActors = stageFor(bi, midLt, dur, beat.start + midLt, kind).actors;
      focusActor = midActors.find(a => a.name === target) ?? live ?? null;
    }
  }
  const cam = getCamera(kind, target, focusActor);
  const zScale = isFastZoom ? (1 + .13 * cue(lt - cutStart, 0, .45) + .05 * ease(cutU)) : (isZoom ? (1 + .11 * ease(cutU)) : 1);

  c.save();
  if (zScale > 1.0001) {
    c.translate(W * .5, H * .48);
    c.scale(zScale, zScale);
    c.translate(-W * .5, -H * .48);
  }
  if (kind === 'rainEscape') {
    drawScrollingRainStreet(c, t, Math.max(0, lt - 36.5));
  } else {
    scenery(c, kind, cam, (k, cm) => buildSet(k, cm, kind));
  }
  const l = layer(c, cam);
  dynamicProps(l, kind, {});
  for (const ex of extras) ex(l);
  const light = lightFor(kind);
  const activeLine = beat.lines.find(ln => t >= ln.at && t <= ln.end);
  for (const a of actors) {
    const isSpeaker = Boolean(activeLine && activeLine.by === a.name);
    placeActor(l, { ...a, talking: isSpeaker }, t, light, q);
  }
  l.flush();
  for (const f of fx) f(c);
  c.restore();

  rect(c, 0, 0, W, 24, 0, '#0e0b16');
  rect(c, 0, H - 24, W, 24, 0, '#0e0b16');

  drawHUD(c, t);
  drawSubtitle(c, beat, t);

  const prevShot = ci > 0 ? cuts[ci - 1][1] : (bi > 0 ? cutList[bi - 1][cutList[bi - 1].length - 1][1] : shotId);
  const nextShot = ci + 1 < cuts.length ? cuts[ci + 1][1] : (bi + 1 < cutList.length ? cutList[bi + 1][0][1] : shotId);
  const roomOf = s => { const p = s.split(':'); return (p[0] === 'z' || p[0] === 'zf') ? p[1] : p[0]; };
  let dip = 0;
  if (roomOf(prevShot) !== kind && (lt - cutStart) < .16) dip = Math.max(dip, 1 - (lt - cutStart) / .16);
  if (roomOf(nextShot) !== kind && (cutEnd - lt) < .16)   dip = Math.max(dip, 1 - (cutEnd - lt) / .16);
  if (dip > 0.01) rect(c, 0, 0, W, H, 0, `rgba(14,11,22,${dip * .55})`);

  if (t < .35) rect(c, 0, 0, W, H, 0, `rgba(12,10,20,${1 - t / .35})`);
  else if (t > TOTAL - .65) rect(c, 0, 0, W, H, 0, `rgba(12,10,20,${Math.min(1, (t - (TOTAL - .65)) / .65)})`);

  c.restore();
}
