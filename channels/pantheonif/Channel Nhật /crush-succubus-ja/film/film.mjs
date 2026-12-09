// 1-Minute Preview Director & Frame Renderer for "What If Your Crush Was a Succubus?" (00:00–01:00).
// v2 Upgrade: Dense living crowd (14-16/scene) chatting/walking/playing basketball naturally BEFORE Cleo arrives,
// Cleo glides nonstop across every scene without pausing, charmed students turn & follow behind Cleo,
// physically believable basketball rescue + true 3D spinning basketball with curved seams & locked ゴンッ！ impact.
import {
  W, H, perspective, layer, scenery, ease, cue, ramp, pulse, lerp, clamp,
  oval, rect, text, glow, shadow, polygon, drawHeart,
} from './world.mjs';
import { rooms, lightFor, buildSet, dynamicProps } from './sets.mjs';
import { actor, walk, continuousWalk, livingCrowd, turnDir, placeActor, ARM } from './cast.mjs';
import { ell } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';

const timeline = await fetch('./timeline.json').then(r => r.json());
export const TOTAL = timeline.total;
export const beats = timeline.beats;

// Pure horizontal 2D camera presets (eye.y === at.y: zero vertical tilt/distortion)
const spec = (eye, at, lens) => ({ eye, at, lens });
const CAM_PRESETS = {
  wide: spec([0, 1.34, .35], [0, 1.34, 5.20], .90),
  duo:  spec([0, 1.34, 1.35], [0, 1.34, 4.85], 1.02),
};

const CLOSE_TARGETS = new Set(['cleo', 'bo', 'heroBoy', 'teacher', 'janitor']);
const cameraCache = new Map();

function getCamera(roomKey, view, focusActor = null) {
  if (CLOSE_TARGETS.has(view) && focusActor) {
    const fx = Math.round((focusActor.x + (focusActor.knockedOut ? -.48 : 0)) * 10) / 10;
    const fy = focusActor.knockedOut ? .46 : (focusActor.seat ? 1.24 : 1.46);
    const fz = Math.round((focusActor.z - (focusActor.knockedOut ? 2.75 : 2.35)) * 10) / 10;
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

// Snappy 2.5–4.0s shot list across the 5 beats of the 1-minute preview
export const cutList = [
  // b01_gate (0–12s): Wide continuous glide -> Close-up Cleo -> Wide crowd following behind Cleo
  [[0.0, 'z:schoolGate:wide'], [5.0, 'zf:schoolGate:cleo'], [8.0, 'schoolGate:wide']],
  // b02_hallway (12–22s): Wide continuous glide -> Close-up Cleo -> Wide crowd trailing & dropped books
  [[0.0, 'z:hallway:wide'], [4.0, 'zf:hallway:cleo'], [6.6, 'hallway:wide']],
  // b03_court (22–34s): Wide basketball play + wild pass + hero dive ゴンッ！ -> Close-up KO heart-eyes -> Wide Cleo glides past + followers
  [[0.0, 'court:wide'], [5.5, 'zf:court:heroBoy'], [8.8, 'z:court:wide']],
  // b04_cafeteria (34–46s): Wide cafeteria glide + tray slip -> Close-up Teacher -> Close-up Janitor
  [[0.0, 'cafeteria:wide'], [4.0, 'zf:cafeteria:teacher'], [8.0, 'zf:cafeteria:janitor']],
  // b05_library (46–60s): Wide Bo alone + Cleo enters -> Duo Cleo sits -> CLEO_SMILE_FOCUS -> BO_BLUSH_NORMAL + pendant glint
  [[0.0, 'library:wide'], [4.2, 'library:duo'], [7.5, 'zf:library:cleo'], [10.4, 'zf:library:bo']],
];

// Custom props for hands & world
function propCoffeeMug(k, gx, gy, H) {
  k.save();
  k.fillStyle = '#f5eedc';
  k.fillRect(gx - .09 * H, gy - .12 * H, .18 * H, .22 * H);
  k.strokeStyle = '#d6cbb8';
  k.lineWidth = Math.max(2, .025 * H);
  k.beginPath();
  k.arc(gx + .09 * H, gy - .01 * H, .06 * H, -Math.PI / 2, Math.PI / 2);
  k.stroke();
  k.fillStyle = '#4a2e1f';
  k.fillRect(gx - .07 * H, gy - .11 * H, .14 * H, .04 * H);
  k.restore();
}

function propMop(k, gx, gy, H) {
  k.save();
  k.strokeStyle = '#9c7853';
  k.lineWidth = Math.max(3, .042 * H);
  k.lineCap = 'round';
  k.beginPath();
  k.moveTo(gx, gy - .55 * H);
  k.lineTo(gx, gy + 1.15 * H);
  k.stroke();
  k.fillStyle = '#e2ddd5';
  ell(k, gx, gy + 1.20 * H, .22 * H, .11 * H);
  k.fill();
  k.restore();
}

// Upgraded TRUE 3D spinning basketball with curved seams, spherical lighting, bounce rim & speed streaks!
function drawBasketball3D(l, x, y, z, r = .175, spin = 0, speedStreaks = false) {
  shadow(l, x, z, r * (1.15 + y * .12), r * .55, Math.max(.07, .32 - y * .09));
  l.drawAt([x, y, z], p => {
    const c = l.context, R = r * p.ppm;
    c.save();

    // Motion speed lines behind flying ball
    if (speedStreaks) {
      c.strokeStyle = 'rgba(255,245,220,0.65)';
      c.lineWidth = Math.max(2, R * .10);
      c.lineCap = 'round';
      for (const dy of [-.45, 0, .48]) {
        c.beginPath();
        c.moveTo(p.x + R * 1.15, p.y + dy * R);
        c.lineTo(p.x + R * (2.65 + Math.abs(dy) * .6), p.y + dy * R - R * .12);
        c.stroke();
      }
    }

    // Spherical 3D base lighting gradient
    const g = c.createRadialGradient(p.x - R * .32, p.y - R * .32, R * .06, p.x, p.y, R * 1.02);
    g.addColorStop(0.0, '#fed7aa');
    g.addColorStop(0.24, '#fb923c');
    g.addColorStop(0.62, '#ea580c');
    g.addColorStop(0.88, '#9a3412');
    g.addColorStop(1.0, '#5c1d0a');
    c.fillStyle = g;
    ell(c, p.x, p.y, R, R);
    c.fill();

    // Clip inside sphere for curved 3D rotating seams + pebbled dimples + bounce light
    c.beginPath();
    c.arc(p.x, p.y, R, 0, Math.PI * 2);
    c.clip();

    // Subtle lower-right ambient floor bounce rim
    const rimG = c.createRadialGradient(p.x + R * .45, p.y + R * .48, R * .05, p.x + R * .35, p.y + R * .35, R * .85);
    rimG.addColorStop(0, 'rgba(253,186,116,0.34)');
    rimG.addColorStop(1, 'transparent');
    c.fillStyle = rimG;
    c.fillRect(p.x - R, p.y - R, R * 2, R * 2);

    // Subtle leather pebble texture dots
    c.fillStyle = 'rgba(92,29,10,0.22)';
    for (let i = 0; i < 18; i++) {
      const a = spin * .5 + i * 1.37;
      const d = ((i * 29) % 85) / 100 * R * .88;
      ell(c, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, R * .038, R * .038);
      c.fill();
    }

    // Rotating 3D black curved seams
    c.translate(p.x, p.y);
    c.rotate(spin);
    c.strokeStyle = '#241108';
    c.lineWidth = Math.max(1.8, R * .085);
    c.lineCap = 'round';
    // Curved equator seam
    c.beginPath();
    c.ellipse(0, 0, R * 1.02, R * .26, 0, 0, Math.PI * 2);
    c.stroke();
    // Curved vertical meridian seam
    c.beginPath();
    c.ellipse(0, 0, R * .32, R * 1.02, 0, 0, Math.PI * 2);
    c.stroke();
    // Left & right C-shaped rib seams
    c.beginPath();
    c.arc(-R * .86, 0, R * .64, -Math.PI * .42, Math.PI * .42);
    c.stroke();
    c.beginPath();
    c.arc(R * .86, 0, R * .64, Math.PI * .58, Math.PI * 1.42);
    c.stroke();

    // Crisp glossy top-left specular highlight
    c.rotate(-spin);
    c.fillStyle = 'rgba(255,248,235,0.42)';
    ell(c, -R * .34, -R * .34, R * .24, R * .15);
    c.fill();

    c.restore();
  });
}

function drawBonk3D(l, x, y, z, u) {
  l.drawAt([x, y, z], p => {
    const c = l.context;
    c.save();
    c.globalAlpha = 1 - u * .85;
    glow(c, p.x, p.y, 170 * (0.65 + u), 'rgba(255,235,130,0.82)');
    // Shockwave ring
    c.strokeStyle = '#fef08a';
    c.lineWidth = Math.max(2, 9 * (1 - u));
    c.beginPath();
    c.arc(p.x, p.y, 35 + u * 125, 0, Math.PI * 2);
    c.stroke();
    // Comic starburst locked right at ball-head contact!
    c.fillStyle = '#fde047';
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + u * .25;
      const r = (i % 2 ? 115 : 54) * (0.72 + u * .45);
      const px = p.x + Math.cos(a) * r, py = p.y + Math.sin(a) * r;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
    text(c, 'ゴンッ！', p.x, p.y + 16, 48, '#b91c1c', 'center', 900);
    c.restore();
  });
}

function drawDroppedNotebooks(l, x, z, dropU) {
  const cols = ['#e05a6d', '#4d82b8', '#e6b85c'];
  for (let i = 0; i < 3; i++) {
    const bx = x + (i - 1) * .22 * dropU;
    const bz = z - .15 * dropU + i * .08;
    const by = lerp(.92, .03 + i * .025, dropU * dropU);
    l.box([bx - .14, bz - .10, bx + .14, bz + .10], by, by + .04, cols[i]);
  }
}

function drawSlidingTray(l, x, z, slipU) {
  const tx = x + slipU * .48;
  const ty = lerp(.79, .05, clamp((slipU - .35) / .65) ** 2);
  l.box([tx - .24, z - .16, tx + .24, z + .16], ty, ty + .035, '#94a3b8');
  l.box([tx - .14, z - .08, tx + .06, z + .08], ty + .035, ty + .09, '#f59e0b');
}

// Verified dense living staging across all 5 beats
export function stageFor(bi, lt, dur, t) {
  const actors = [];
  const extras = [];
  const fx = [];
  let chairPulled = 0;

  if (bi === 0) {
    // SET_01: Oakridge High School Gate (0–12s)
    // Cleo glides NONSTOP from x=-4.2 to x=+4.2 across the entire 12s beat!
    const cleo = continuousWalk(actor('cleo', -4.2, 3.95, [1, 0], { expr: 'smirk' }), lt, [-4.2, 3.95], [4.2, 3.95], 0.0, 12.0);
    actors.push(cleo);
    const cleoPos = [cleo.x, cleo.z];
    const cleoSpeed = 8.4 / 12.0;

    // 16 living students in organic, non-uniform 3D depth clusters (z=4.52 near-mid -> z=7.48 deep background!)
    // Zero grid/row alignment: natural 2-person chat pairs, solo phone users, walkers & staggered followers!
    const crowdSpec = [
      // Near-mid organic clusters (larger in perspective!)
      ['stu1',  -3.65, 4.58, [0.9, 0.3],  'chat',  null,          true,  false, 0.80],
      ['stu2',  -2.68, 4.86, [-0.9, -0.3],'chat',  null,          true,  false, 0.80],
      ['stu6',   0.95, 4.52, [0.8, 0.4],  'chat',  null,          true,  false, 0.80],
      ['stu7',   1.92, 4.84, [-0.8, -0.4],'chat',  null,          true,  false, 0.80],
      ['stu14',  3.45, 4.65, [-0.6, -0.7],'phone', null,          false, false, 0.90],
      // Mid-depth staggered followers (varied z so they form an organic fan crowd trailing Cleo!)
      ['stu3',  -3.35, 5.58, [0.8, -0.4], 'wait',  null,          true,  true,  0.55],
      ['stu4',  -0.75, 4.76, [0.2, -0.9], 'phone', null,          false, false, 0.90],
      ['stu5',  -1.45, 5.74, [-0.6, -0.6],'chat',  null,          true,  true,  0.55],
      ['stu8',   0.65, 5.56, [0.7, -0.5], 'wait',  null,          true,  true,  0.55],
      ['stu15',  2.78, 5.78, [-0.8, -0.3],'wait',  null,          true,  true,  0.55],
      // Deeper walking lane (z=6.28 & 6.52)
      ['stu9',  -3.90, 6.32, [1, 0],      'wait',  [-1.9, 6.32],  true,  true,  0.55],
      ['stu10',  3.85, 6.55, [-1, 0],     'wait',  [1.9, 6.55],   true,  true,  0.55],
      // Deep background schoolyard clusters (smaller in perspective for rich 3D depth!)
      ['stu11', -2.95, 7.18, [0.9, 0.2],  'chat',  null,          true,  false, 0.90],
      ['stu12', -1.85, 7.42, [-0.9, -0.2],'chat',  null,          false, false, 0.90],
      ['stu13',  0.35, 7.28, [0.8, 0.3],  'chat',  null,          true,  false, 0.90],
      ['stu16',  1.45, 7.46, [-0.8, -0.3],'chat',  null,          false, false, 0.90],
    ];
    for (const [idx, [nm, x, z, dir, role, strollTo, hearts, follow, fDelay]] of crowdSpec.entries()) {
      actors.push(livingCrowd(nm, x, z, dir, lt, 10 + idx, {
        role,
        strollTo,
        strollSpan: [0, 12],
        cleoPos,
        cleoSpeed,
        reactDist: 0.85,
        getsHearts: hearts,
        followCleo: follow,
        followDelay: fDelay,
        followSpeed: 0.48,
      }));
    }
  } else if (bi === 1) {
    // SET_02: Locker Hallway (12–22s)
    // Cleo glides NONSTOP from x=-4.2 to x=+4.2 across the entire 10s beat!
    const cleo = continuousWalk(actor('cleo', -4.2, 4.00, [1, 0], { expr: 'smirk' }), lt, [-4.2, 4.00], [4.2, 4.00], 0.0, 10.0);
    actors.push(cleo);
    const cleoPos = [cleo.x, cleo.z];
    const cleoSpeed = 8.4 / 10.0;

    // 16 hallway students in organic, non-uniform 3D depth clusters (z=4.55 near -> z=7.35 near lockers!)
    const crowdSpec = [
      // Near-mid clusters & stu7 dropping notebooks
      ['stu1',  -3.68, 4.62, [0.9, 0.3],  'chat',  null,         true,  false, 0.70],
      ['stu2',  -2.62, 4.88, [-0.9, -0.3],'chat',  null,         true,  false, 0.70],
      ['stu7',  -1.15, 4.58, [0.2, -0.9], 'wait',  null,         true,  false, 0.70], // drops notebooks!
      ['stu4',   0.52, 4.86, [0.8, 0.4],  'chat',  null,         false, false, 0.75],
      ['stu6',   1.62, 4.60, [-0.8, -0.4],'chat',  null,         true,  false, 0.75],
      ['stu14',  3.35, 4.82, [-0.5, -0.8],'phone', null,         true,  false, 0.75],
      // Mid-depth staggered followers
      ['stu3',  -3.40, 5.48, [0.8, -0.4], 'wait',  null,         true,  true,  0.50],
      ['stu5',  -1.20, 5.76, [-0.6, -0.6],'chat',  null,         true,  true,  0.50],
      ['stu12',  1.05, 5.52, [0.6, -0.6], 'phone', null,         true,  true,  0.50],
      ['stu16',  3.25, 5.78, [-0.8, -0.4],'wait',  null,         true,  true,  0.50],
      // Deeper corridor walkers
      ['stu9',  -3.85, 6.32, [1, 0],      'wait',  [-1.9, 6.32], true,  true,  0.50],
      ['stu8',   3.80, 6.52, [-1, 0],     'wait',  [1.9, 6.52],  true,  true,  0.50],
      // Deep locker-wall pairs (smaller in perspective!)
      ['stu10', -3.15, 7.12, [0.9, 0.2],  'chat',  null,         true,  false, 0.80],
      ['stu11', -2.02, 7.36, [-0.9, -0.2],'chat',  null,         false, false, 0.80],
      ['stu13',  1.15, 7.22, [0.9, 0.2],  'chat',  null,         true,  false, 0.80],
      ['stu17',  2.35, 7.38, [-0.9, -0.2],'chat',  null,         false, false, 0.80],
    ];
    for (const [idx, [nm, x, z, dir, role, strollTo, hearts, follow, fDelay]] of crowdSpec.entries()) {
      actors.push(livingCrowd(nm, x, z, dir, lt, 30 + idx, {
        role,
        strollTo,
        strollSpan: [0, 10],
        cleoPos,
        cleoSpeed,
        reactDist: 0.80,
        getsHearts: hearts,
        followCleo: follow,
        followDelay: fDelay,
        followSpeed: 0.50,
      }));
    }
    const dropU = cue(lt, 3.6, 4.4);
    if (dropU > 0.01) extras.push(l => drawDroppedNotebooks(l, -1.05, 4.58, dropU));
  } else if (bi === 2) {
    // SET_03: Basketball Court (22–34s) — Physically logical basketball game -> distracted wild pass -> heroBoy sprints & dives to block for Cleo!
    const cleo = continuousWalk(
      actor('cleo', -4.4, 3.95, [1, 0], { expr: lt > 4.2 ? 'smile' : 'smirk' }),
      lt, [-4.4, 3.95], [4.4, 3.95], 0.0, 12.0
    );
    actors.push(cleo);
    const cleoPos = [cleo.x, cleo.z];
    const cleoSpeed = 8.8 / 12.0;

    // Passer (stu8) dribbles near x=2.6, z=5.05, winds up & throws at lt=3.05
    const passerX = lerp(3.2, 2.35, cue(lt, 0.0, 2.9));
    actors.push(actor('stu8', passerX, 5.05, [-1, -.25], {
      walking: lt < 2.8,
      phase: lt * 7.5,
      swing: lt < 2.8 ? .95 : 0,
      expr: lt > 4.15 ? 'shock' : 'calm',
      arm: lt < 2.8 ? ARM.hold : (lt < 3.4 ? ARM.reach : ARM.shock),
    }));

    // Receiver (stu5) jogs near x=1.0, z=5.10 -> gets distracted seeing Cleo at lt=2.7 (EYE_HEART!) & misses the pass!
    const recDistracted = lt >= 2.7;
    actors.push(actor('stu5', lerp(1.6, 1.0, cue(lt, 0.0, 2.6)), 5.10, recDistracted ? [-.5, -.85] : [1, 0], {
      walking: lt < 2.5,
      phase: lt * 7.2,
      swing: lt < 2.5 ? .9 : 0,
      expr: recDistracted ? 'smile' : 'calm',
      heartEyes: recDistracted,
      heartAge: Math.max(0, lt - 2.7),
      arm: recDistracted ? ARM.chest : ARM.reach,
    }));

    // 3D Basketball physics:
    const impactX = -0.62, impactY = 1.44, impactZ = 4.12;
    if (lt < 3.05) {
      const bx = passerX - 0.35;
      const by = 0.175 + Math.abs(Math.sin(lt * 7.8)) * 0.88;
      extras.push(l => drawBasketball3D(l, bx, by, 4.92, .185, lt * 6.0, false));
    } else if (lt <= 4.15) {
      const u = ramp(lt, 3.05, 4.15);
      const bx = lerp(passerX - 0.35, impactX, u);
      const bz = lerp(4.92, impactZ, u);
      const by = lerp(1.38, impactY, u) + Math.sin(u * Math.PI) * 0.42;
      extras.push(l => drawBasketball3D(l, bx, by, bz, .185, lt * 18.0, true));
    } else if (lt <= 6.8) {
      const u = ramp(lt, 4.15, 6.2);
      const bx = lerp(impactX, 1.85, u);
      const bz = lerp(impactZ, 4.65, u);
      const bounce1 = u < .42 ? Math.sin((u / .42) * Math.PI * .5 + Math.PI * .5) * (impactY - .185) : 0;
      const bounce2 = (u >= .42 && u < .76) ? Math.sin(((u - .42) / .34) * Math.PI) * 0.62 : 0;
      const bounce3 = (u >= .76) ? Math.sin(((u - .76) / .24) * Math.PI) * 0.24 : 0;
      const by = .185 + Math.max(bounce1, bounce2, bounce3);
      extras.push(l => drawBasketball3D(l, bx, by, bz, .185, -lt * 11.0, false));
    }

    // Hero Boy: starts near x=0.55, z=4.72 -> sprints & dives in front of Cleo to block it at (-0.62, 4.12)!
    let hero;
    if (lt < 3.15) {
      hero = actor('heroBoy', 0.55, 4.72, [-.8, -.6], {
        expr: 'smile',
        heartEyes: lt > 1.8,
        heartAge: Math.max(0, lt - 1.8),
        arm: lt > 1.8 ? ARM.chest : ARM.idle,
      });
    } else if (lt < 3.60) {
      hero = continuousWalk(actor('heroBoy', 0.55, 4.72, [-1, -.3], {
        expr: 'laugh',
        heartEyes: true,
        heartAge: lt - 1.8,
      }), lt, [0.55, 4.72], [-0.05, 4.35], 3.15, 3.60, { run: true });
    } else if (lt < 4.25) {
      const u = cue(lt, 3.60, 4.15);
      hero = actor('heroBoy', lerp(-0.05, impactX, u), lerp(4.35, impactZ, u), [-1, 0], {
        elev: Math.sin(u * Math.PI) * .54,
        tilt: -0.74 * Math.sin(u * Math.PI * .72),
        expr: 'laugh',
        heartEyes: true,
        heartAge: lt - 1.8,
        arm: ARM.dive,
        farArm: ARM.dive,
      });
    } else {
      const fallU = cue(lt, 4.25, 4.72);
      const ko = lt >= 4.65;
      hero = actor('heroBoy', lerp(impactX, impactX - 0.12, fallU), impactZ + 0.08, [0, -1], {
        elev: lerp(.20, 0, fallU),
        knockedOut: ko,
        tilt: ko ? 0 : lerp(-.70, -1.45, fallU),
        expr: 'smile',
        heartEyes: true,
        heartAge: lt - 1.8,
        arm: ARM.idle,
      });
    }
    actors.push(hero);

    // 3D-locked ゴンッ！ impact placed slightly ABOVE ball contact so the 3D basketball stays 100% visible!
    if (lt >= 4.10 && lt <= 4.72) {
      const u = ramp(lt, 4.10, 4.72);
      extras.push(l => drawBonk3D(l, impactX, impactY + 0.34, impactZ - 0.18, u));
    }

    // 10 other court players & sideline spectators in clean staggered z-lanes
    // 10 other court players & sideline spectators at organic staggered depths (z=5.75 -> z=7.35!)
    const courtCrowd = [
      ['stu1',  -3.65, 5.75, [0.9, 0.3],  'chat',  null,         true,  true,  0.75],
      ['stu4',  -1.35, 5.98, [-0.6, -0.7],'wait',  null,         true,  true,  0.75],
      ['stu17',  1.35, 5.78, [-0.7, -0.6],'wait',  null,         true,  true,  0.75],
      ['stu11',  3.62, 6.08, [-0.9, -0.2],'wait',  null,         true,  false, 0.90],
      // Deep sideline clusters near fence
      ['stu2',  -3.85, 6.82, [0.9, 0.2],  'chat',  null,         false, false, 0.90],
      ['stu13', -2.55, 7.15, [-0.9, -0.2],'chat',  null,         true,  false, 0.90],
      ['stu14', -0.75, 6.90, [0.8, 0.3],  'chat',  null,         false, false, 0.90],
      ['stu15',  0.55, 7.22, [-0.8, -0.3],'chat',  null,         true,  false, 0.90],
      ['stu18',  2.45, 6.88, [-0.5, -0.8],'phone', null,         false, false, 0.90],
      ['stu16',  3.85, 7.25, [-0.8, -0.4],'wait',  null,         true,  false, 0.90],
    ];
    for (const [idx, [nm, x, z, dir, role, strollTo, hearts, follow, fDelay]] of courtCrowd.entries()) {
      actors.push(livingCrowd(nm, x, z, dir, lt, 45 + idx, {
        role,
        strollTo,
        strollSpan: [0, 12],
        cleoPos,
        cleoSpeed,
        reactDist: 0.90,
        getsHearts: hearts,
        followCleo: follow,
        followDelay: fDelay,
        followSpeed: 0.48,
      }));
    }
  } else if (bi === 3) {
    // SET_04: Cafeteria (34–46s) — Cleo glides NONSTOP from x=-4.3 to x=+4.3; bustling cafeteria with 13 students + teacher + janitor in clean z-lanes!
    const cleo = continuousWalk(actor('cleo', -4.3, 3.95, [1, 0], { expr: 'smirk' }), lt, [-4.3, 3.95], [4.3, 3.95], 0.0, 12.0);
    actors.push(cleo);
    const cleoPos = [cleo.x, cleo.z];
    const cleoSpeed = 8.6 / 12.0;

    // Teacher on right-mid (x=1.55, z=4.68) sipping coffee normally -> freezes & tracks Cleo with heart eyes!
    const teacherCharmed = lt >= 4.4;
    const tYaw = teacherCharmed ? Math.max(-0.72, Math.min(0.72, Math.atan2(cleo.x - 1.55, 0.85) * 0.72)) : undefined;
    actors.push(actor('teacher', 1.55, 4.68, turnDir([-.2, -1], [Math.sign(cleo.x - 1.55) * .65, -.75], lt, 4.1, 4.8), {
      expr: teacherCharmed ? 'smile' : 'calm',
      heartEyes: teacherCharmed,
      heartAge: Math.max(0, lt - 4.4),
      forceYaw: tYaw,
      arm: teacherCharmed ? ARM.hold : [0.55 + Math.sin(lt * 2.5) * .08, -0.35, .08, .09],
      farArm: ARM.idle,
      prop: propCoffeeMug,
    }));

    // Janitor on left-mid (x=-1.45, z=4.68) actively mopping -> freezes & tracks Cleo with heart eyes!
    const janitorCharmed = lt >= 8.2;
    const mopSweep = janitorCharmed ? 0 : Math.sin(lt * 3.8) * 0.22;
    const jx = -1.45 + mopSweep * .35;
    const jYaw = janitorCharmed ? Math.max(-0.72, Math.min(0.72, Math.atan2(cleo.x - jx, 0.85) * 0.72)) : undefined;
    actors.push(actor('janitor', jx, 4.68, turnDir([.4, -1], [.75, -.65], lt, 7.8, 8.4), {
      expr: janitorCharmed ? 'smile' : 'calm',
      heartEyes: janitorCharmed,
      heartAge: Math.max(0, lt - 8.2),
      forceYaw: jYaw,
      arm: janitorCharmed ? ARM.chest : [0.45 + mopSweep, -0.55, .08, .09],
      farArm: janitorCharmed ? ARM.chest : [0.35 - mopSweep, -0.65, .08, .09],
      prop: janitorCharmed ? undefined : propMop,
    }));

    // 13 cafeteria students at organic varied depths (zero grid rows, zero table clipping!)
    const diners = [
      // Front open aisle (staggered z=4.48..4.78)
      ['stu10', -3.35, 4.52, [0.8, 0.4],  'chat',  null, true,  false, 0.80],
      ['stu12',  0.10, 4.78, [-0.2, -0.9],'phone', null, true,  false, 0.80],
      ['stu18',  3.48, 4.56, [-0.8, -0.4],'chat',  null, true,  false, 0.80],
      // Follower aisle cleanly IN FRONT of lunch tables (staggered z=5.25..5.52 vs table front 5.77!)
      ['stu3',  -3.25, 5.32, [0.9, 0.2],  'chat',  null, true,  true,  0.55],
      ['stu13', -1.05, 5.52, [-0.6, -0.7],'wait',  null, true,  true,  0.55],
      ['stu15',  1.15, 5.28, [0.7, -0.5], 'chat',  null, true,  true,  0.55],
      ['stu16',  3.35, 5.50, [-0.8, -0.3],'wait',  null, true,  true,  0.55],
      // Back lunch table diners cleanly BEHIND tables (varied z=6.68..7.05)
      ['stu1',  -3.45, 6.72, [0.9, 0.2],  'chat',  null, true,  false, 0.80],
      ['stu2',  -2.32, 6.95, [-0.9, -0.2],'chat',  null, false, false, 0.80],
      ['stu4',  -1.15, 6.70, [0.7, -0.5], 'chat',  null, true,  false, 0.80],
      ['stu5',   1.32, 6.92, [0.9, 0.2],  'chat',  null, true,  false, 0.80],
      ['stu6',   2.45, 6.68, [-0.9, -0.2],'chat',  null, true,  false, 0.80],
      ['stu9',   3.58, 7.02, [-0.6, -0.7],'phone', null, false, false, 0.80],
    ];
    for (const [idx, [nm, x, z, dir, role, strollTo, hearts, follow, fDelay]] of diners.entries()) {
      actors.push(livingCrowd(nm, x, z, dir, lt, 60 + idx, {
        role,
        strollTo,
        strollSpan: [0, 12],
        cleoPos,
        cleoSpeed,
        reactDist: 0.85,
        getsHearts: hearts,
        followCleo: follow,
        followDelay: fDelay,
        followSpeed: 0.48,
      }));
    }
    const slipU = cue(lt, 2.2, 3.2);
    if (slipU > 0.01) extras.push(l => drawSlidingTray(l, -1.65, 5.95, slipU));
  } else if (bi === 4) {
    // SET_05: Library (46–60s) — ZERO table clipping! Study table x=-0.86..+0.86; Bo at -1.22, Cleo at +1.22!
    const cleoSitting = lt >= 5.2;
    chairPulled = lt >= 4.2 ? (lt < 5.6 ? cue(lt, 4.2, 5.0) : (1 - .45 * cue(lt, 5.6, 6.4))) : 0;

    // Vivid crimson blush ramps up right as Cleo smiles at Bo!
    const boBlush = cue(lt, 9.6, 10.8);
    const pendantGlow = pulse(lt, 11.8, 12.4, 12.9, 13.7);
    actors.push(actor('bo', -1.24, 4.75, [1, .08], {
      seat: .46,
      expr: lt < 6.0 ? 'calm' : (lt < 10.4 ? 'shock' : 'worried'),
      down: lt < 5.6 ? .26 : .02,
      arm: lt < 6.0 ? ARM.seated : ARM.chest,
      farArm: ARM.seated,
      blush: boBlush,
      pendantGlow,
      heartEyes: false,
    }));

    let cleo;
    if (!cleoSitting) {
      cleo = continuousWalk(actor('cleo', 4.1, 4.75, [-1, 0], { expr: 'smirk' }), lt, [4.1, 4.75], [1.34, 4.75], 0.4, 5.1);
    } else {
      cleo = actor('cleo', 1.24 + chairPulled * .32, 4.75, [-1, .08], {
        seat: .46,
        expr: lt >= 8.2 ? 'smile' : 'smirk',
        arm: lt >= 7.5 ? ARM.chinRest : ARM.seated,
        farArm: ARM.seated,
        down: .02,
      });
    }
    actors.push(cleo);

    // 7 library students: 4 seated cleanly on front-facing chairs BEHIND reading tables (facing forward toward books!),
    // plus 3 browsing at varied deeper z positions in the open center bookshelf aisle!
    const readers = [
      ['stu1',  -3.72, 6.58, [0.15, -1],  'chat',  true,  .46],
      ['stu2',  -2.72, 6.58, [-0.15, -1], 'chat',  false, .46],
      ['stu4',   2.72, 6.58, [0.15, -1],  'wait',  true,  .46],
      ['stu6',   3.72, 6.58, [-0.15, -1], 'phone', false, .46],
      ['stu11', -0.42, 6.72, [0.7, -0.6], 'wait',  false, null],
      ['stu9',   0.62, 7.12, [0.0, -1.0], 'wait',  true,  null],
      ['stu14',  1.72, 6.85, [-0.7, -0.6],'wait',  true,  null],
    ];
    for (const [idx, [nm, x, z, dir, role, hearts, seatY]] of readers.entries()) {
      const reacted = lt > (1.8 + idx * 0.30);
      actors.push(livingCrowd(nm, x, z, dir, lt, 80 + idx, {
        role,
        seat: seatY,
        cleoPos: reacted ? [cleo.x, cleo.z] : null,
        cleoSpeed: 0.7,
        reactDist: 9.0,
        getsHearts: hearts,
        followCleo: false,
      }));
    }
  }

  return { actors, extras, fx, chairPulled };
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
  const pct = t >= 57.6 ? 98 : 100;
  const pulseTick = t >= 57.5 && t <= 58.3 ? Math.sin((t - 57.5) * 18) * 3 : 0;
  const bx = W - 432 + pulseTick, by = 40, bw = 392, bh = 56;
  rect(c, bx, by, bw, bh, 14, 'rgba(18,13,28,0.84)');
  c.save();
  c.strokeStyle = pct < 100 ? '#f472b6' : '#c084fc';
  c.lineWidth = 2.5;
  c.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
  c.restore();
  drawHeart(c, bx + 32, by + 28, 12, '#f43f5e', 'rgba(244,63,94,0.5)');
  text(c, `魅了耐性：${pct}%`, bx + 58, by + 36, 22, pct < 100 ? '#fbcfe8' : '#f5d0fe', 'left', 800);

  if (t >= 0.4 && t <= 4.6) {
    const a = cue(t, 0.4, 1.0) * (1 - cue(t, 3.8, 4.6));
    c.save();
    c.globalAlpha = a;
    rect(c, W / 2 - 430, 38, 860, 62, 16, 'rgba(18,12,28,0.88)');
    text(c, '好きな子がサキュバスだったら？', W / 2, 81, 33, '#fdf2f8', 'center', 900);
    c.restore();
  }
}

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
  const col = line.by === 'bo' ? '#ffe29e' : '#fff6e8';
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

  const { actors, extras, fx, chairPulled } = stageFor(bi, lt, dur, t);
  let focusActor = null;
  if (CLOSE_TARGETS.has(target)) {
    const midLt = Math.min(dur - .05, (cutStart + cutEnd) * .5);
    const midActors = stageFor(bi, midLt, dur, beat.start + midLt).actors;
    focusActor = midActors.find(a => a.name === target) ?? actors.find(a => a.name === target) ?? null;
  }
  const cam = getCamera(kind, target, focusActor);
  const zScale = isFastZoom
    ? (1 + .13 * cue(lt - cutStart, 0, .45) + .05 * ease(cutU))
    : (isZoom ? (1 + .11 * ease(cutU)) : 1);

  c.save();
  if (zScale > 1.0001) {
    c.translate(W * .5, H * .48);
    c.scale(zScale, zScale);
    c.translate(-W * .5, -H * .48);
  }
  scenery(c, kind, cam, (k, cm) => buildSet(k, cm, kind));
  const l = layer(c, cam);
  dynamicProps(l, kind, { chairPulled });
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

  if (t < .45) rect(c, 0, 0, W, H, 0, `rgba(12,10,20,${1 - t / .45})`);
  else if (t > TOTAL - .65) rect(c, 0, 0, W, H, 0, `rgba(12,10,20,${Math.min(1, (t - (TOTAL - .65)) / .65)})`);

  c.restore();
}
