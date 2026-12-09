// Part 3 Director & Frame Renderer for "What If Your Crush Was a Succubus?" (04:00–07:00, exact 180.0s).
// Covers Beats 6, 7, 8:
// - b11_breakfast_news (0–55s): Family Breakfast -> Breaking News Phone Insert -> Spoon Drop & Flashback -> Bo bolts!
// - b12_hall_folklore (55–115s): Hallway Cleo Smile Chill -> Folklore Classroom (Mr. Okafor, Chalkboard & Woodcut Slide) -> Pencil Snap & 2-Beat Flashback!
// - b13_alley_feed (115–180s): Back Alley at Dusk -> 5-Phase FX_SUCCUBUS_TRANSFORM into CLEO_SUCCUBUS_DARK -> Energy Drain on Dylan -> Bo Covers Mouth -> Cleo Shoots into Sky!
import {
  W, H, perspective, layer, scenery, ease, cue, ramp, pulse, lerp, clamp,
  oval, rect, text, glow, shadow, polygon, drawHeart,
} from './world.mjs';
import { rooms, lightFor, buildSet, dynamicProps } from './sets.mjs';
import { actor, walk, continuousWalk, livingCrowd, turnDir, placeActor, propSmartphone, ARM } from './cast.mjs';
import { ell } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';

const timeline = await fetch('./timeline-part3.json').then(r => r.json());
export const TOTAL = timeline.total;
export const beats = timeline.beats;

const spec = (eye, at, lens) => ({ eye, at, lens });
const CAM_PRESETS = {
  wide:      spec([0,    1.34, .35],  [0,   1.34, 5.20], .90),
  alleyWide: spec([0,    1.42, .45],  [0,   1.36, 6.80], .88),
  alleySky:  spec([0,    1.15, 1.45], [0.4, 3.65, 7.60], .84),
};

const CLOSE_TARGETS = new Set(['cleo', 'bo', 'mom', 'okafor', 'dylan']);
const cameraCache = new Map();

function getCamera(roomKey, view, focusActor = null) {
  if (CLOSE_TARGETS.has(view) && focusActor) {
    const fx = Math.round(focusActor.x * 10) / 10;
    const fy = focusActor.seat ? 1.24 : 1.44;
    const fz = Math.round((focusActor.z - 2.35) * 10) / 10;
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

// Cinematic shot list across the 3 beats (180.0s total)
export const cutList = [
  // b11_breakfast_news (0–55s): Wide kitchen -> Bo necklace CU -> Phone news insert -> Flashback hotel -> Bo panic & bolts!
  [[0.0, 'kitchen:wide'], [10.5, 'zf:kitchen:bo'], [18.5, 'kitchen:bo'], [35.5, 'hotelStreet:wide'], [40.2, 'zf:kitchen:bo'], [48.5, 'kitchen:wide']],
  // b12_hall_folklore (55–115s): Hallway wide -> Cleo eerie smile CU -> Bo chill CU -> Classroom wide (facing board!) -> Mr. Okafor CU -> Classroom wide -> REVERSE ANGLE Bo face & pencil snap!
  [[0.0, 'hallway:wide'], [7.8, 'zf:hallway:cleo'], [11.6, 'zf:hallway:bo'], [16.5, 'classroom:wide'], [24.5, 'z:classroom:okafor'], [34.5, 'classroom:wide'], [46.5, 'zf:classroomBack:bo']],
  // b13_alley_feed (115–180s): Alley wide -> Bo hiding CU -> Cleo 5-phase transform CU -> Alley wide energy drain -> Bo cover mouth CU -> Cleo flies into dusk sky!
  [[0.0, 'alley:alleyWide'], [11.5, 'zf:alley:bo'], [17.8, 'z:alley:cleo'], [26.8, 'alley:alleyWide'], [38.5, 'zf:alley:bo'], [45.0, 'z:alley:cleo'], [53.2, 'z:alley:alleySky']],
];

// Overlay 1: Crisp Smartphone Breaking News Insert (ホテル月見 MYSTERIOUS DEATH + Victim Portrait!)
function drawPhoneNewsOverlay(c, lt) {
  const alpha = pulse(lt, 18.5, 19.3, 34.4, 35.3);
  if (alpha <= 0.02) return;
  const scrollU = ease(ramp(lt, 27.5, 33.2));
  c.save();
  c.globalAlpha = alpha;
  // Dim background slightly for readability
  c.fillStyle = 'rgba(8,10,18,0.52)';
  c.fillRect(0, 0, W, H);

  // Sleek giant smartphone frame on right-center
  const pw = 540, ph = 840, px = W * .5 - pw * .5, py = H * .5 - ph * .5 - 12;
  rect(c, px - 14, py - 14, pw + 28, ph + 28, 44, '#0f172a');
  c.strokeStyle = '#94a3b8';
  c.lineWidth = 4;
  c.strokeRect(px - 10, py - 10, pw + 20, ph + 20);
  rect(c, px, py, pw, ph, 34, '#f8fafc');

  // Clip scrollable phone screen
  c.save();
  c.beginPath(); c.rect(px + 6, py + 6, pw - 12, ph - 12); c.clip();
  const sy = py - scrollU * 230;

  // Red BREAKING NEWS header bar
  rect(c, px, sy, pw, 92, 0, '#dc2626');
  text(c, '速報・現場から', px + pw * .5, sy + 56, 30, '#ffffff', 'center', 900);

  // Main headline
  text(c, '宿泊客が謎の死', px + pw * .5, sy + 148, 28, '#0f172a', 'center', 900);
  text(c, 'ホテル月見', px + pw * .5, sy + 188, 32, '#b91c1c', 'center', 900);
  text(c, '手がかり見つからず', px + pw * .5, sy + 228, 24, '#334155', 'center', 800);

  // Bullet facts box
  rect(c, px + 28, sy + 258, pw - 56, 200, 14, '#e2e8f0');
  const bullets = [
    '・外傷や凶器は見つからず。',
    '・男性は衰弱した状態で発見。',
    '・防犯カメラに侵入者の姿なし。',
    '・フロント「一人で来られた」。',
  ];
  bullets.forEach((b, i) => text(c, b, px + 46, sy + 300 + i * 42, 20, '#1e293b', 'left', 700));

  // Victim photo card revealed as Bo scrolls down!
  const cardY = sy + 492;
  rect(c, px + 42, cardY, pw - 84, 340, 16, '#1e293b');
  text(c, '身元判明（38歳）', px + pw * .5, cardY + 38, 19, '#fca5a5', 'center', 800);
  // Portrait of the wealthy businessman from last night!
  const vcx = px + pw * .5, vcy = cardY + 178;
  oval(c, vcx, vcy, 96, 96, '#334155');
  // Suit shoulders + collar + head matching businessman preset
  c.fillStyle = '#1f232e';
  c.beginPath(); c.arc(vcx, vcy + 84, 72, Math.PI, Math.PI * 2); c.fill();
  c.fillStyle = '#f4f1ec';
  c.beginPath(); c.moveTo(vcx - 22, vcy + 28); c.lineTo(vcx + 22, vcy + 28); c.lineTo(vcx, vcy + 62); c.closePath(); c.fill();
  oval(c, vcx, vcy - 12, 46, 48, '#262b38');
  oval(c, vcx - 14, vcy - 14, 7, 9, '#f8fafc');
  oval(c, vcx + 14, vcy - 14, 7, 9, '#f8fafc');
  text(c, '最後の確認 23:15・404号室', px + pw * .5, cardY + 312, 18, '#fde68a', 'center', 700);
  c.restore();

  // Falling silver spoon + CLINK flash right at lt = 34.5..35.3s!
  if (lt >= 34.0) {
    const spU = ease(ramp(lt, 34.0, 34.9));
    c.save();
    c.translate(px - 110, lerp(H * .38, H * .72, spU));
    c.rotate(lerp(-0.2, 0.75, spU));
    c.fillStyle = '#e2e8f0';
    c.fillRect(-6, -65, 12, 110);
    oval(c, 0, -76, 20, 28, '#f8fafc');
    c.restore();
    if (lt >= 34.7) {
      text(c, 'カチッ！', px - 110, H * .66, 38, '#fef08a', 'center', 900);
    }
  }
  c.restore();
}

// Overlay 2: Pencil Snap + Quick 2-Beat Nightmare & Hotel Flashback in Folklore Classroom!
function drawClassroomFlashbackFX(c, lt) {
  // Pencil snap shocklines at lt = 51.2..52.4s (global t = 106.2..107.4s)
  if (lt >= 51.0 && lt < 52.8) {
    const u = ramp(lt, 51.0, 52.4);
    c.save();
    c.translate(W * .5, H * .74);
    c.fillStyle = '#f59e0b';
    // Two snapped pencil halves flying apart
    c.save(); c.translate(-u * 55, u * 18); c.rotate(-0.35 - u * 0.4); c.fillRect(-110, -10, 110, 20); c.restore();
    c.save(); c.translate( u * 55, u * 18); c.rotate( 0.35 + u * 0.4); c.fillRect(0, -10, 110, 20); c.restore();
    text(c, 'パキッ！', 0, -45 - u * 25, 44, '#fef08a', 'center', 900);
    c.restore();
  }
  // Quick 2-beat memory flash (52.8..56.0s -> Demon shadow; 56.0..59.2s -> Lightning hotel window)
  if (lt >= 52.8 && lt < 59.4) {
    const isSecond = lt >= 56.0;
    const localU = isSecond ? pulse(lt, 56.0, 56.3, 58.9, 59.3) : pulse(lt, 52.8, 53.1, 55.6, 56.0);
    c.save();
    c.globalAlpha = localU * 0.92;
    c.fillStyle = isSecond ? '#0b1020' : '#130722';
    c.fillRect(0, 0, W, H);
    glow(c, W * .5, H * .46, 460, isSecond ? 'rgba(254,249,195,0.45)' : 'rgba(217,70,239,0.38)');
    // Iconic horned, winged, heart-tailed Cleo Succubus memory flash silhouette
    const cx = W * .5, cy = H * .48, k = 220;
    c.fillStyle = '#070210';
    c.strokeStyle = isSecond ? '#fef08a' : '#e879f9';
    c.lineWidth = 4;
    for (const sd of [-1, 1]) {
      c.beginPath();
      c.moveTo(cx + sd * 20, cy - 10);
      c.quadraticCurveTo(cx + sd * 220, cy - 190, cx + sd * 340, cy - 85);
      c.quadraticCurveTo(cx + sd * 270, cy + 90, cx + sd * 180, cy + 125);
      c.quadraticCurveTo(cx + sd * 95, cy + 60, cx + sd * 20, cy + 75);
      c.closePath(); c.fill(); c.stroke();
      // Horns
      c.beginPath();
      c.moveTo(cx + sd * 30, cy - 135);
      c.quadraticCurveTo(cx + sd * 115, cy - 230, cx + sd * 60, cy - 275);
      c.quadraticCurveTo(cx + sd * 62, cy - 190, cx + sd * 10, cy - 140);
      c.closePath(); c.fill(); c.stroke();
    }
    oval(c, cx, cy - 105, 52, 54, '#070210');
    c.beginPath(); c.moveTo(cx - 42, cy - 50); c.lineTo(cx + 42, cy - 50); c.lineTo(cx + 85, cy + 195); c.lineTo(cx - 85, cy + 195); c.closePath(); c.fill(); c.stroke();
    text(c, isSecond ? 'ホテル月見・昨夜' : '悪夢は現実だった…', W * .5, H * .82, 30, '#fde68a', 'center', 900);
    c.restore();
  }
}

// Overlay 3: 5-Phase FX_SUCCUBUS_TRANSFORM Smoke Spiral & Violet Ash Detonation around Cleo!
function drawTransformVortexFX(l, cx, cz, t, prog) {
  const p = clamp(prog);
  if (p <= 0.01 || p >= 0.99) return;
  l.drawAt([cx, 1.05, cz - .08], pt => {
    const c = l.context, k = pt.ppm;
    c.save();
    const fade = Math.sin(p * Math.PI);
    c.globalAlpha = clamp(fade * 1.15);
    // Dark-violet vortex glow
    glow(c, pt.x, pt.y, k * 2.2 * (0.6 + p * 0.6), 'rgba(192,38,211,0.52)');
    // Rising translucent smooth black-purple smoke ribbons wrapping Cleo from feet to head
    for (let r = 0; r < 3; r++) {
      c.strokeStyle = r === 0 ? 'rgba(14,5,26,0.72)' : (r === 1 ? 'rgba(217,70,239,0.78)' : 'rgba(168,85,247,0.65)');
      c.lineWidth = Math.max(3, k * (r === 0 ? .060 : .034));
      c.lineCap = 'round';
      c.beginPath();
      for (let s = 0; s <= 48; s++) {
        const u = s / 48;
        const ang = u * Math.PI * 3.6 + t * 7.2 + r * 2.1;
        const rad = k * (.62 + .28 * Math.sin(p * Math.PI)) * (1 - u * .20);
        const rx = pt.x + Math.cos(ang) * rad;
        const ry = pt.y + k * .95 - u * k * 2.35 * Math.min(1, p * 1.4);
        s === 0 ? c.moveTo(rx, ry) : c.lineTo(rx, ry);
      }
      c.stroke();
    }
    // Ash & violet spark detonation burst at p > 0.55!
    if (p > 0.52) {
      const bu = (p - 0.52) / 0.48;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + t * 2.0;
        const dist = bu * k * 2.1;
        const sx = pt.x + Math.cos(a) * dist;
        const sy = pt.y + Math.sin(a) * dist * .75;
        c.fillStyle = i % 2 ? '#f0abfc' : '#2e1042';
        ell(c, sx, sy, k * .06 * (1 - bu * .5), k * .06 * (1 - bu * .5));
        c.fill();
      }
    }
    c.restore();
  });
}

// Overlay 4: Supernatural Cyan-Violet Life-Force Drain Stream from Dylan's chest into Cleo's crystal!
function drawEnergyDrainStream(l, fromPos, toPos, t, power) {
  const p = clamp(power);
  if (p <= 0.02) return;
  const p0 = l.camera.point(fromPos);
  const p1 = l.camera.point(toPos);
  if (!p0 || !p1) return;
  l.drawAt([(fromPos[0] + toPos[0]) * .5, 1.15, Math.min(fromPos[2], toPos[2]) - .12], () => {
    const c = l.context;
    c.save();
    c.globalAlpha = p;
    // Outer violet-cyan glowing energy ribbon
    const g = c.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
    g.addColorStop(0, '#38bdf8');
    g.addColorStop(.5, '#c084fc');
    g.addColorStop(1, '#f0abfc');
    c.strokeStyle = g;
    c.lineWidth = 22 * p;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(p0.x, p0.y);
    const mx = (p0.x + p1.x) * .5, my = (p0.y + p1.y) * .5 - 32 + Math.sin(t * 8.5) * 18;
    c.quadraticCurveTo(mx, my, p1.x, p1.y);
    c.stroke();

    // Bright white-cyan inner core stream
    c.strokeStyle = '#e0f2fe';
    c.lineWidth = 7 * p;
    c.stroke();

    // Flowing life-force orbs rushing along the Bezier curve from Dylan -> Cleo!
    for (let i = 0; i < 10; i++) {
      const u = ((t * 1.45 + i * .10) % 1);
      const bx = (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * mx + u * u * p1.x;
      const by = (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * my + u * u * p1.y;
      glow(c, bx, by, 26, i % 2 ? 'rgba(56,189,248,0.85)' : 'rgba(232,121,249,0.85)');
      oval(c, bx, by, 8, 8, '#ffffff');
    }
    glow(c, p0.x, p0.y, 75 * p, 'rgba(56,189,248,0.45)');
    glow(c, p1.x, p1.y, 95 * p, 'rgba(232,121,249,0.58)');
    c.restore();
  });
}

// Overlay 5: Dramatic Sky Vanish Effect when Cleo shoots up into the twilight sky & dissolves into violet smoke/ash burst!
function drawSkyVanishFX(l, cx, cy, cz, t, prog) {
  const p = clamp(prog);
  if (p <= 0.01) return;
  l.drawAt([cx, cy, cz], pt => {
    const c = l.context, k = pt.ppm;
    c.save();
    // 1. Expanding violet-magenta flash burst right as Cleo vanishes (p = 0.0 -> 0.55)
    const burst = Math.sin(clamp(p * 1.8) * Math.PI);
    if (burst > 0.01) {
      glow(c, pt.x, pt.y, k * (2.6 + p * 2.2), `rgba(217,70,239,${0.65 * burst})`);
      glow(c, pt.x, pt.y, k * (1.3 + p * 1.0), `rgba(250,232,255,${0.80 * burst})`);
      // Expanding arcane shockwave ring
      c.strokeStyle = `rgba(240,171,252,${0.85 * (1 - p)})`;
      c.lineWidth = Math.max(2.5, k * .08 * (1 - p));
      c.beginPath();
      c.ellipse(pt.x, pt.y, k * (.4 + p * 2.8), k * (.24 + p * 1.4), 0, 0, Math.PI * 2);
      c.stroke();
    }
    // 2. Swirling dark-violet smoke wisps + 26 sparkling ash embers drifting away across the dusk sky!
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + i * .37;
      const spd = 0.65 + (i % 4) * 0.45;
      const dist = p * k * 3.4 * spd;
      const ex = pt.x + Math.cos(a) * dist;
      const ey = pt.y + Math.sin(a) * dist * .68 - p * k * 1.1;
      const fade = Math.max(0, 1 - p * 1.05);
      const rad = Math.max(2.5, k * (.06 + (i % 3) * .035) * fade);
      c.globalAlpha = fade * .92;
      c.fillStyle = i % 3 === 0 ? '#fae8ff' : (i % 2 === 0 ? '#e879f9' : '#3b0764');
      ell(c, ex, ey, rad, rad * (i % 4 === 0 ? 1.8 : 1.0));
      c.fill();
    }
    c.restore();
  });
}

export function stageFor(bi, lt, dur, t, activeRoom = null) {
  const actors = [];
  const extras = [];
  const fx = [];

  if (bi === 0) {
    // b11_breakfast_news (0–55s, 04:00–04:55): Family Breakfast -> Phone Breaking News -> Flashback Hotel -> Bo bolts!
    if (lt >= 35.5 && lt < 40.2) {
      // 4.7s Flashback to last night: Businessman & Cleo walking into ホテル月見 together!
      const flt = lt - 35.5;
      actors.push(continuousWalk(
        actor('cleo', 3.05, 6.55, [0.15, 0.98], { expr: 'smirk', back: true }),
        flt, [3.05, 6.55], [3.35, 8.20], 0.0, 4.7
      ));
      actors.push(continuousWalk(
        actor('businessman', 3.88, 6.55, [-0.10, 0.99], { expr: 'smile', back: true }),
        flt, [3.88, 6.55], [3.80, 8.20], 0.0, 4.7
      ));
      // Soft violet-vignette flashback border
      fx.push(c => {
        c.save();
        c.strokeStyle = 'rgba(217,70,239,0.45)';
        c.lineWidth = 28;
        c.strokeRect(14, 14, W - 28, H - 28);
        text(c, '昨夜・ホテル月見', W * .5, 88, 24, '#f5d0fe', 'center', 800);
        c.restore();
      });
      return { actors, extras, fx };
    }

    // Main Kitchen Breakfast scene: Bo naturally holds his smartphone while eating breakfast!
    const boBolts = lt >= 49.0;
    const pendantPulse = pulse(lt, 11.2, 12.6, 15.8, 17.5);
    const holdingPhone = lt < 41.0;
    if (!boBolts) {
      actors.push(actor('bo', -1.35, 5.15, [1, .08], {
        seat: .46,
        expr: lt >= 40.0 ? 'shock' : (lt >= 22.0 ? 'worried' : 'calm'),
        arm: holdingPhone ? ARM.phone : ARM.chest,
        farArm: ARM.seatedFar,
        prop: holdingPhone ? propSmartphone : undefined,
        down: holdingPhone && lt >= 14.0 ? 0.16 : 0.04,
        pendantGlow: pendantPulse * 0.85,
      }));
    } else if (lt < 50.2) {
      actors.push(continuousWalk(
        actor('bo', -1.35, 4.45, [-.8, -.6], { expr: 'shock' }),
        lt, [-1.35, 4.45], [-2.15, 3.85], 49.0, 50.2, { run: true }
      ));
    } else {
      actors.push(continuousWalk(
        actor('bo', -2.15, 3.85, [-1, 0], { expr: 'shock' }),
        lt, [-2.15, 3.85], [-6.2, 3.85], 50.2, 54.5, { run: true }
      ));
    }

    // Mom standing warm beside table (adjusting Bo's collar around lt=11..15s, then worried as Bo runs!)
    actors.push(actor('mom', -0.45, 6.18, [-0.55, -0.82], {
      expr: lt >= 43.0 ? 'worried' : 'smile',
      arm: lt >= 11.0 && lt < 15.5 ? ARM.reach : (lt >= 44.0 ? ARM.explain : ARM.idle),
      farArm: ARM.relaxedFar,
    }));
    // Little sister June eating pancakes happily on right chair
    actors.push(actor('june', 1.35, 5.15, [-1, .08], {
      seat: .46,
      expr: lt >= 49.0 ? 'gasp' : 'happy',
      arm: ARM.seated,
      farArm: ARM.seatedFar,
    }));

    // Smartphone Breaking News Overlay (lt = 18.5..35.3s)
    if (lt >= 18.4 && lt <= 35.4) {
      fx.push(c => drawPhoneNewsOverlay(c, lt));
    }
  } else if (bi === 1) {
    // b12_hall_folklore (55–115s, 04:55–05:55): Hallway Cleo Smile Chill (0–16.5s) -> Folklore Classroom (16.5–60.0s)!
    if (lt < 16.5) {
      // Phase A: Hallway encounter — Cleo glides left-to-right with 8 heart-eyed followers; Bo freezes in cold dread!
      const cleoX = lt < 7.6 ? lerp(-4.2, 0.25, clamp(lt / 7.6)) : (lt < 12.0 ? 0.25 : lerp(0.25, 4.8, clamp((lt - 12.0) / 4.5)));
      if (lt < 7.6) {
        actors.push(continuousWalk(
          actor('cleo', -4.2, 4.35, [1, 0], { expr: 'smirk' }),
          lt, [-4.2, 4.35], [0.25, 4.35], 0.0, 7.6
        ));
      } else if (lt < 12.0) {
        // FOCUS CLOSE-UP CLEO: stops, turns to Bo & smiles slowly with eerie cold purple eye glint!
        actors.push(actor('cleo', 0.25, 4.35, [0.82, -0.56], {
          expr: 'smile',
          purpleGlint: pulse(lt, 8.2, 9.0, 11.2, 11.9),
          arm: ARM.idle,
          farArm: ARM.relaxedFar,
        }));
      } else {
        actors.push(continuousWalk(
          actor('cleo', 0.25, 4.35, [1, 0], { expr: 'smirk' }),
          lt, [0.25, 4.35], [4.8, 4.35], 12.0, 16.5
        ));
      }

      // Bo on right side: NO blush anymore — cold terror shiver & ducks away into classroom!
      if (lt < 13.5) {
        actors.push(actor('bo', 2.45, 4.42, [-0.95, -0.32], {
          expr: lt >= 7.8 ? 'shock' : 'worried',
          arm: lt >= 7.8 ? ARM.chest : ARM.idle,
          farArm: ARM.relaxedFar,
          down: lt >= 11.6 ? 0.22 : 0.04,
        }));
      } else {
        actors.push(continuousWalk(
          actor('bo', 2.45, 4.42, [1, 0], { expr: 'worried', down: 0.20 }),
          lt, [2.45, 4.42], [5.4, 4.42], 13.5, 16.5, { run: true }
        ));
      }

      // 8 organic-depth hallway heart-eyed followers trailing Cleo (cleanly separated Z-lanes -> ZERO collisions!)
      const crowd = [
        ['stu1', -3.8, 5.42, [1, -.2], 'chat'],
        ['stu2', -2.6, 5.95, [1, -.2], 'phone'],
        ['stu3', -1.5, 6.48, [1, -.3], 'wait'],
        ['stu4', -0.4, 5.20, [1, -.3], 'chat'],
        ['stu5',  1.4, 7.05, [-.5, -.8],'phone'],
        ['stu6',  2.7, 7.35, [-.6, -.7],'wait'],
        ['stu7', -3.1, 7.18, [1, -.2], 'chat'],
        ['stu8',  0.2, 7.48, [-.3, -.9],'wait'],
      ];
      for (const [idx, [nm, x, z, dir, role]] of crowd.entries()) {
        actors.push(livingCrowd(nm, x, z, dir, lt, 160 + idx, {
          role, cleoPos: [cleoX, 4.35], cleoSpeed: 1.4, reactDist: 3.8, getsHearts: true, followCleo: idx < 4,
        }));
      }
    } else if (activeRoom === 'classroomBack') {
      // Phase B2 (Reverse Shot from Teacher's Podium looking back at Bo's face & seated classmates!)
      actors.push(actor('bo', 0.0, 5.15, [0, -1], {
        seat: .45,
        expr: 'shock',
        arm: ARM.chest,
        farArm: ARM.seatedFar,
      }));
      const classBackSeats = [
        ['stu1', -2.55, 5.15, 'wait'],
        ['stu2',  2.55, 5.15, 'chat'],
        ['stu3', -2.55, 6.50, 'wait'],
        ['stu4',  0.0,  6.50, 'chat'],
        ['stu6',  2.55, 6.50, 'wait'],
      ];
      for (const [idx, [nm, x, z, role]] of classBackSeats.entries()) {
        actors.push(livingCrowd(nm, x, z, [0.05 * (idx % 2 ? 1 : -1), -1], lt, 180 + idx, {
          role, seat: .45, cleoPos: null, getsHearts: false,
        }));
      }
      if (lt >= 51.0) {
        fx.push(c => drawClassroomFlashbackFX(c, lt));
      }
    } else {
      // Phase B1 (Front View looking from back of class toward chalkboard & Mr. Okafor):
      // Mr. Okafor faces the class (-z); ALL students & Bo sit facing FORWARD toward the chalkboard (back: true)!
      actors.push(actor('okafor', -0.45, 7.38, [0.15, -0.98], {
        expr: 'calm',
        arm: lt >= 24.0 && lt < 42.0 ? ARM.point : ARM.explain,
        farArm: ARM.idle,
      }));
      actors.push(actor('bo', 0.0, 4.78, [0, 1], {
        seat: .45,
        back: true,
        expr: 'worried',
        arm: ARM.seated,
        farArm: ARM.seatedFar,
      }));
      const classFrontSeats = [
        ['stu1', -2.55, 4.78],
        ['stu2',  2.55, 4.78],
        ['stu3', -2.55, 5.98],
        ['stu4',  0.0,  5.98],
        ['stu6',  2.55, 5.98],
      ];
      for (const [nm, x, z] of classFrontSeats) {
        actors.push(actor(nm, x, z, [0, 1], {
          seat: .45,
          back: true,
          arm: ARM.seated,
          farArm: ARM.seatedFar,
        }));
      }
    }
  } else if (bi === 2) {
    // b13_alley_feed (115–180s, 05:55–07:00): Dark Alley at Dusk -> 5-Phase Transform -> Energy Drain -> Bo Covers Mouth -> Cleo Flies Into Sky!
    // 1. Bo walks stealthily into alley then stands upright (NO unnatural body tilt!) hidden BEHIND the foreground-left brick wall,
    // peeking half his head & right shoulder past the brick edge (x=-2.14, z=4.92)!
    if (lt < 5.0) {
      actors.push(continuousWalk(
        actor('bo', -3.45, 4.92, [1, 0], { expr: 'calm' }),
        lt, [-3.45, 4.92], [-2.14, 4.92], 0.0, 5.0
      ));
    } else {
      const coverMouth = lt >= 36.0;
      actors.push(actor('bo', -2.14, 4.92, [0.80, 0.58], {
        expr: 'shock',
        arm: coverMouth ? [.54, 1.15, .04, .04] : ARM.hold,
        farArm: coverMouth ? ARM.chest : ARM.relaxedFar,
        blush: 0,
      }));
    }

    // 2. Cleo leads heart-eyed Dylan deep into secluded alley (0..17.5s) -> 5-Phase FX_SUCCUBUS_TRANSFORM (18.0..23.0s) ->
    //    Energy Drain (26.5..41.0s) -> notices Bo (46.0..51.5s) -> Flaps massive bat wings, shoots up into dusk sky & VANISHES in violet ash burst!
    const transProg = ramp(lt, 18.2, 22.8);
    const flyU = ease(ramp(lt, 52.5, 60.8));
    const cleoElev = flyU * 5.2;
    const vanishFade = 1 - ramp(lt, 58.6, 61.0);
    const flapSpeed = lt >= 51.0 ? (lt - 51.0) * 11.5 : (lt >= 22.0 ? (lt - 22.0) * 2.4 : 0);

    if (lt < 11.5) {
      actors.push(continuousWalk(
        actor('cleo', -0.4, 5.8, [0.25, 0.96], { expr: 'smirk' }),
        lt, [-0.4, 5.8], [0.55, 7.65], 0.0, 11.5
      ));
      actors.push(continuousWalk(
        actor('dylan', 0.45, 5.5, [0.20, 0.98], { expr: 'happy', heartEyes: true, heartAge: lt }),
        lt, [0.45, 5.5], [1.45, 7.55], 0.4, 11.8
      ));
    } else {
      // Cleo faces Dylan -> transforms -> drains -> turns sharp toward Bo -> switches to FULL FRONT symmetrical wings & flies up into dusk sky!
      const isFlying = lt >= 51.0;
      const lookAtBo = lt >= 45.5 && !isFlying;
      const cleoDir = isFlying ? [0, -1] : (lookAtBo ? [-0.72, -0.68] : [0.85, -0.52]);
      if (vanishFade > 0.02) {
        actors.push(actor('cleo', 0.55, 7.65, cleoDir, {
          elev: cleoElev,
          opacity: vanishFade,
          expr: transProg >= 0.4 ? 'smirk' : 'smile',
          succubusForm: transProg,
          wingFlap: flapSpeed,
          purpleGlint: lt >= 16.5 ? 1.0 : 0,
          arm: lt >= 26.5 && lt < 41.5 ? ARM.reach : (lt >= 51.5 ? ARM.wave : ARM.idle),
          farArm: lt >= 51.5 ? ARM.wave : ARM.relaxedFar,
        }));
      }

      // Violet smoke & ash burst right as Cleo vanishes high in the dusk sky (lt = 58.2..64.8s)!
      if (lt >= 58.2) {
        extras.push(l => drawSkyVanishFX(l, 0.55, 5.85, 7.65, t, ramp(lt, 58.2, 64.5)));
      }

      // 5-phase dark-violet smoke vortex during transformation!
      if (lt >= 17.8 && lt <= 23.8) {
        extras.push(l => drawTransformVortexFX(l, 0.55, 7.65, t, ramp(lt, 17.8, 23.8)));
      }

      // Dylan stands entranced -> drained of life force -> collapses UNCONSCIOUS STILL WITH HEART EYES!
      const dylanCollapse = lt >= 40.0;
      actors.push(actor('dylan', 1.65, 7.55, [-0.95, -0.30], {
        expr: dylanCollapse ? 'worried' : (lt >= 26.5 ? 'shock' : 'happy'),
        heartEyes: true,
        heartAge: lt,
        knockedOut: dylanCollapse,
        arm: lt >= 26.5 && !dylanCollapse ? ARM.chest : ARM.idle,
        farArm: ARM.relaxedFar,
      }));

      // Supernatural cyan-violet energy drain stream (lt = 26.5..40.5s)!
      const drainPower = pulse(lt, 26.5, 27.6, 39.2, 40.5);
      if (drainPower > 0.02) {
        extras.push(l => drawEnergyDrainStream(l, [1.55, 1.15, 7.52], [0.68, 1.24, 7.62], t, drainPower));
      }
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

// HUD: Drops from 98% -> 85% with RED ALERT border after Bo witnesses Cleo's true Succubus form feed!
function drawHUD(c, t) {
  const alertMode = t >= 158.0;
  const pct = alertMode ? Math.round(lerp(98, 85, ease(ramp(t, 158.0, 166.0)))) : 98;
  const bx = W - 432, by = 40, bw = 392, bh = 56;
  rect(c, bx, by, bw, bh, 14, alertMode ? 'rgba(42,10,18,0.90)' : 'rgba(18,13,28,0.84)');
  c.save();
  c.strokeStyle = alertMode ? '#ef4444' : '#f472b6';
  c.lineWidth = alertMode ? 3.5 : 2.5;
  c.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
  c.restore();
  drawHeart(c, bx + 32, by + 28, 12, alertMode ? '#ef4444' : '#f43f5e', 'rgba(244,63,94,0.6)');
  text(c, `魅了耐性：${pct}%`, bx + 58, by + 36, 22, alertMode ? '#fecaca' : '#fbcfe8', 'left', 800);
}

const SPEAKER_COLS = { vo: '#fff6e8', bo: '#ffe29e', mom: '#fbcfe8', okafor: '#bae6fd' };
const SPEAKER_LABELS = { bo: 'BO', mom: 'MOM', okafor: 'MR. OKAFOR' };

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
    const midLt = Math.min(dur - .05, (cutStart + cutEnd) * .5);
    const midActors = stageFor(bi, midLt, dur, beat.start + midLt, kind).actors;
    focusActor = midActors.find(a => a.name === target) ?? actors.find(a => a.name === target) ?? null;
  }
  const cam = getCamera(kind, target, focusActor);
  const zScale = isFastZoom ? (1 + .13 * cue(lt - cutStart, 0, .45) + .05 * ease(cutU)) : (isZoom ? (1 + .11 * ease(cutU)) : 1);

  c.save();
  if (zScale > 1.0001) {
    c.translate(W * .5, H * .48);
    c.scale(zScale, zScale);
    c.translate(-W * .5, -H * .48);
  }
  scenery(c, kind, cam, (k, cm) => buildSet(k, cm, kind));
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
