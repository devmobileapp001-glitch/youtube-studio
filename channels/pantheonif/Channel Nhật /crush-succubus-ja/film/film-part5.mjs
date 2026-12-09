// Part 5 Director & Frame Renderer for "What If Your Crush Was a Succubus?" (09:30–11:45, exact 135.0s).
// Covers Beats 12 & 13 per dung-phim-pantheon Gatekeeper 6/6:
// - b17_rooftop_climax (0–85s): Rooftop Thunderstorm -> CLEO_SUCCUBUS_DARK vs Bo -> Ranged Life-Force Drain ->
//   Lightning charges Silver Pendant -> Bo throws Silver Necklace -> CHOANG!! Purple Crystal Shatters -> Max recovers -> Bo helps Max leave!
// - b18_mirror_ending (85–135s): Sunny Classroom (Empty desk, "Who's Cleo?") -> Mirror Library Scene ->
//   Mystery New Girl smiles -> Tilt-down Floor Shadow wags a Heart-Tipped Tail -> Cut to Black: RUN or STAY?
import {
  W, H, perspective, layer, scenery, ease, cue, ramp, pulse, lerp, clamp,
  oval, rect, text, glow, shadow, polygon, drawHeart,
} from './world.mjs';
import { rooms, lightFor, buildSet, dynamicProps } from './sets.mjs';
import { actor, walk, continuousWalk, livingCrowd, turnDir, placeActor, ARM } from './cast.mjs';
import { ell } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';

const timeline = await fetch('./timeline-part5.json').then(r => r.json());
export const TOTAL = timeline.total;
export const beats = timeline.beats;

const spec = (eye, at, lens) => ({ eye, at, lens });
const CAM_PRESETS = {
  wide:    spec([0, 1.34, .35], [0, 1.34, 5.20], .90),
  rooftop: spec([0, 1.42, .40], [0, 1.42, 5.40], .90),
  duo:     spec([0, 1.34, 1.35],[0, 1.34, 4.85], 1.02),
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
  // b17_rooftop_climax (0–85s): Rooftop wide -> Cleo reveal CU -> Bo steps up -> Ranged drain -> Lightning & Throw -> CHOANG Shatter -> Max wakes & Bo leaves!
  [[0.0, 'rooftop:rooftop'], [10.0, 'z:rooftop:cleo'], [22.0, 'zf:rooftop:bo'], [28.0, 'rooftop:rooftop'], [45.0, 'zf:rooftop:bo'], [51.5, 'rooftop:rooftop'], [65.0, 'zf:rooftop:cleo'], [72.0, 'rooftop:rooftop']],
  // b18_mirror_ending (85–135s): Classroom empty desk (0–17s) -> Mirror Library (17–36s) -> Floor Shadow Heart-Tail (36–41s) -> Cut to Black RUN or STAY? (41–50s)!
  [[0.0, 'classroomBack:wide'], [6.0, 'zf:classroomBack:max'], [17.0, 'library:duo'], [27.5, 'zf:library:cleo'], [34.5, 'library:duo']],
];

function drawRooftopStormFX(c, t, rainPower = 1.25, flash = 0) {
  c.save();
  if (rainPower > 0.02) {
    c.strokeStyle = `rgba(186,214,255,${0.34 * rainPower})`;
    c.lineWidth = 2.2;
    c.lineCap = 'round';
    const count = Math.round(115 * rainPower);
    for (let i = 0; i < count; i++) {
      const rx = ((i * 197 + t * 600) % (W + 260)) - 130;
      const ry = ((i * 131 + t * 1700) % (H + 180)) - 90;
      c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 16, ry + 52); c.stroke();
    }
  }
  if (flash > 0.02) {
    c.fillStyle = `rgba(240,248,255,${flash * 0.36})`;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = `rgba(255,255,255,${flash})`;
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(W * .34, 0); c.lineTo(W * .31, H * .22); c.lineTo(W * .37, H * .28); c.lineTo(W * .29, H * .56);
    c.stroke();
  }
  c.restore();
}

// EPIC Rooftop Battle Skills & Magic FX: Giant Succubus Magic Circle + Dual-Helix Energy Drain +
// Lightning-Charged 8-Point Silver Crest + Blazing Silver Comet Throw + Multi-Wave Purple Crystal SHATTER!
function drawRooftopActionFX(l, t, lt) {
  // 0. Giant glowing Succubus Magic Circle rotating on wet rooftop under Cleo (lt = 8.5..55.2s)!
  const circleA = pulse(lt, 8.5, 10.5, 54.5, 55.3);
  if (circleA > 0.02) {
    l.drawAt([1.45, .04, 5.25], pt => {
      const c = l.context, k = pt.ppm;
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = circleA * 0.85;
      glow(c, pt.x, pt.y - k * .65, k * 3.0, 'rgba(192,38,211,0.34)');
      // Outer & inner concentric arcane rings projected on floor
      c.strokeStyle = '#e879f9'; c.lineWidth = 4.5;
      c.beginPath(); c.ellipse(pt.x, pt.y, k * 1.95, k * .44, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#f43f5e'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(pt.x, pt.y, k * 1.35, k * .30, 0, 0, Math.PI * 2); c.stroke();
      // Rotating arcane hexagram points on floor
      for (let i = 0; i < 6; i++) {
        const a0 = t * 1.4 + i * Math.PI / 3;
        const a1 = a0 + Math.PI * 2 / 3;
        c.strokeStyle = 'rgba(240,171,252,0.75)'; c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(pt.x + Math.cos(a0) * k * 1.88, pt.y + Math.sin(a0) * k * .42);
        c.lineTo(pt.x + Math.cos(a1) * k * 1.88, pt.y + Math.sin(a1) * k * .42);
        c.stroke();
      }
      c.restore();
    });
  }

  // 1. MASSIVE Dual-Helix Life-Force Drain Beam + Absorption Vortex from Bo (-1.75) -> Cleo (+1.35) (lt = 26.5..55.0s)!
  const drainP = pulse(lt, 26.5, 28.0, 54.0, 55.2);
  if (drainP > 0.02) {
    const p0 = l.camera.point([-1.75, 1.12, 5.25]);
    const p1 = l.camera.point([ 1.35, 1.24, 5.25]);
    if (p0 && p1) {
      l.drawAt([0, 1.15, 5.10], () => {
        const c = l.context;
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = drainP;
        // Large pulsing energy auras at Bo's chest & Cleo's purple crystal
        glow(c, p0.x, p0.y, 165 * drainP, 'rgba(56,189,248,0.68)');
        glow(c, p1.x, p1.y, 210 * drainP, 'rgba(232,121,249,0.78)');
        // Main wide energy torrent
        const g = c.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
        g.addColorStop(0, '#38bdf8'); g.addColorStop(.45, '#c084fc'); g.addColorStop(1, '#f43f5e');
        c.strokeStyle = g; c.lineWidth = 42 * drainP; c.lineCap = 'round';
        c.beginPath(); c.moveTo(p0.x, p0.y);
        const mx = (p0.x + p1.x) * .5, my = (p0.y + p1.y) * .5 - 45 + Math.sin(t * 9) * 24;
        c.quadraticCurveTo(mx, my, p1.x, p1.y); c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = 12 * drainP; c.stroke();
        // 2 crackling helical energy strands swirling around the main drain beam!
        for (let r = 0; r < 2; r++) {
          c.strokeStyle = r === 0 ? '#7dd3fc' : '#f0abfc';
          c.lineWidth = 5 * drainP;
          c.beginPath();
          for (let s = 0; s <= 32; s++) {
            const u = s / 32;
            const bx = (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * mx + u * u * p1.x;
            const by = (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * my + u * u * p1.y;
            const off = Math.sin(u * Math.PI * 6 - t * 14 + r * Math.PI) * 32 * Math.sin(u * Math.PI);
            s === 0 ? c.moveTo(bx, by + off) : c.lineTo(bx, by + off);
          }
          c.stroke();
        }
        // 18 glowing life-force orbs streaming rapidly into Cleo's crystal!
        for (let i = 0; i < 18; i++) {
          const u = ((t * 1.65 + i * .055) % 1);
          const bx = (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * mx + u * u * p1.x;
          const by = (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * my + u * u * p1.y + Math.sin(u * 14 + i) * 18;
          oval(c, bx, by, 10, 10, i % 2 ? '#ffffff' : '#bae6fd');
        }
        c.restore();
      });
    }
  }

  // 1b. Sacred 8-Point Golden Starburst Crest charging around Bo when lightning strikes (lt = 45.2..52.0s)!
  const chargeP = pulse(lt, 45.2, 46.2, 51.2, 52.0);
  if (chargeP > 0.02) {
    l.drawAt([-1.85, 1.18, 5.12], p => {
      const c = l.context;
      c.save();
      c.globalCompositeOperation = 'lighter';
      glow(c, p.x, p.y, 260 * chargeP, 'rgba(254,240,138,0.88)');
      c.strokeStyle = `rgba(253,224,71,${0.95 * chargeP})`;
      c.lineWidth = 6 * chargeP;
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + t * 2.8;
        const len = (i % 2 === 0 ? 155 : 95) * chargeP;
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + Math.cos(a) * len, p.y + Math.sin(a) * len); c.stroke();
      }
      c.beginPath(); c.arc(p.x, p.y, 88 * chargeP, 0, Math.PI * 2); c.stroke();
      c.restore();
    });
  }

  // 2. Blazing Golden-Silver Comet Necklace thrown by Bo straight through the violet stream into Cleo's crystal (lt = 51.8..55.2s)!
  if (lt >= 51.8 && lt <= 55.4) {
    const u = ease(ramp(lt, 51.8, 55.2));
    const nx = lerp(-1.55, 1.42, u);
    const ny = 1.24 + Math.sin(u * Math.PI) * .48;
    l.drawAt([nx, ny, 5.05], p => {
      const c = l.context;
      c.save();
      c.globalCompositeOperation = 'lighter';
      glow(c, p.x, p.y, 210, 'rgba(254,240,138,0.98)');
      // Long blazing comet tail
      const tg = c.createLinearGradient(p.x - 240, p.y + 30, p.x, p.y);
      tg.addColorStop(0, 'transparent'); tg.addColorStop(.6, 'rgba(253,224,71,0.75)'); tg.addColorStop(1, '#ffffff');
      c.strokeStyle = tg; c.lineWidth = 24; c.lineCap = 'round';
      c.beginPath(); c.moveTo(p.x - 240, p.y + 30); c.lineTo(p.x, p.y); c.stroke();
      oval(c, p.x, p.y, 24, 24, '#ffffff');
      c.restore();
    });
  }

  // 3. MASSIVE CHOANG!! Purple Crystal Detonation + Sky Pillar + 3 Shockwaves + 48 Shards (lt = 55.2..64.0s)!
  if (lt >= 55.2 && lt <= 64.0) {
    const u = ramp(lt, 55.2, 64.0);
    l.drawAt([1.45, 1.25, 5.05], p => {
      const c = l.context, k = p.ppm;
      c.save();
      c.globalCompositeOperation = 'lighter';
      const burst = Math.sin(clamp(u * 2.0) * Math.PI);
      if (burst > 0.01) {
        // Towering sky light pillar erupting into the storm clouds!
        const pw = k * 1.4 * burst;
        const pg = c.createLinearGradient(p.x - pw, 0, p.x + pw, 0);
        pg.addColorStop(0, 'transparent'); pg.addColorStop(.5, `rgba(255,251,220,${0.82 * burst})`); pg.addColorStop(1, 'transparent');
        c.fillStyle = pg; c.fillRect(p.x - pw, 0, pw * 2, H);
        glow(c, p.x, p.y, k * (4.5 + u * 3.5), `rgba(255,248,200,${0.92 * burst})`);
        glow(c, p.x, p.y, k * (3.6 + u * 2.8), `rgba(217,70,239,${0.82 * burst})`);
        // 3 concentric expanding shockwave rings!
        for (let r = 0; r < 3; r++) {
          c.strokeStyle = r === 0 ? `rgba(255,255,255,${0.95 * burst})` : (r === 1 ? `rgba(253,224,71,${0.85 * burst})` : `rgba(240,171,252,${0.78 * burst})`);
          c.lineWidth = (14 - r * 3) * burst;
          c.beginPath(); c.arc(p.x, p.y, u * k * (5.6 - r * 1.1), 0, Math.PI * 2); c.stroke();
        }
      }
      // 48 exploding purple crystal & golden star shards!
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2 + i * .19;
        const dist = u * k * (2.6 + (i % 6) * .78);
        const sx = p.x + Math.cos(a) * dist;
        const sy = p.y + Math.sin(a) * dist + u * u * k * 1.25;
        const fade = Math.max(0, 1 - u * 1.04);
        c.globalAlpha = fade;
        c.fillStyle = i % 3 === 0 ? '#fef08a' : (i % 2 === 0 ? '#f0abfc' : '#d946ef');
        c.beginPath();
        c.moveTo(sx, sy - 14 * fade); c.lineTo(sx + 10 * fade, sy); c.lineTo(sx, sy + 14 * fade); c.lineTo(sx - 10 * fade, sy);
        c.closePath(); c.fill();
      }
      c.globalCompositeOperation = 'source-over';
      if (u < 0.35) {
        text(c, 'バリン！', p.x, p.y - 145 - u * 90, 64, '#fef08a', 'center', 900);
      }
      c.restore();
    });
  }
}

// Mirror Library Floor Shadow Wagging a Heart-Tipped Tail + Cut to Black "RUN or STAY?"
function drawEndingTwistFX(c, t, lt) {
  // 1. Floor Shadow Wagging a Heart-Tipped Tail under the Library Table (lt = 34.5..39.8s)
  if (lt >= 34.5 && lt < 40.0) {
    const u = pulse(lt, 34.5, 35.2, 39.2, 39.9);
    const wag = Math.sin((lt - 34.5) * 6.5) * 58;
    c.save();
    c.globalAlpha = u;
    c.fillStyle = 'rgba(26,18,14,0.92)';
    c.fillRect(0, 0, W, H);
    // Warm afternoon library wooden floorboards with slanting golden sunlight
    c.fillStyle = '#8b6543'; c.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 92) {
      c.strokeStyle = 'rgba(42,26,14,0.35)'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    }
    // Wooden table legs & chair legs framing the under-table library floor view
    c.fillStyle = '#5c3c24';
    c.fillRect(140, 0, 52, 420); c.fillRect(1720, 0, 52, 420);
    c.fillStyle = '#472c1a';
    c.fillRect(1260, 0, 36, 560); c.fillRect(1540, 0, 36, 560);
    // Warm golden sunlight beam slanting diagonally across the floor
    const sun = c.createLinearGradient(0, 0, W * .85, H);
    sun.addColorStop(0, 'rgba(254,240,138,0.34)'); sun.addColorStop(.7, 'rgba(254,240,138,0.12)'); sun.addColorStop(1, 'transparent');
    c.fillStyle = sun; c.fillRect(0, 0, W, H);

    // Cleo's unmistakable elongated humanoid shadow (wavy hair, head, shoulders, flared skirt) cast across the sunlit floor — WAGGING A HEART-TIPPED TAIL!
    const sx = W * .60, sy = H * .56;
    c.fillStyle = 'rgba(14,8,20,0.78)';
    // Shadow of skirt & torso stretching leftward across floor
    c.beginPath();
    c.moveTo(sx + 165, sy - 95); c.lineTo(sx + 215, sy + 75);
    c.quadraticCurveTo(sx + 65, sy + 110, sx - 65, sy + 68);
    c.quadraticCurveTo(sx - 95, sy + 10, sx - 65, sy - 58);
    c.quadraticCurveTo(sx + 60, sy - 95, sx + 165, sy - 95);
    c.closePath(); c.fill();
    // Shadow of Cleo's head + flowing wavy hair!
    oval(c, sx - 130, sy - 6, 78, 72, 'rgba(14,8,20,0.80)');
    c.beginPath();
    c.moveTo(sx - 130, sy - 78);
    c.bezierCurveTo(sx - 210, sy - 95, sx - 235, sy - 20, sx - 195, sy + 42);
    c.bezierCurveTo(sx - 140, sy + 95, sx - 70, sy + 60, sx - 70, sy - 10);
    c.closePath(); c.fill();
    // Wagging demon tail shadow emerging from her skirt!
    c.strokeStyle = 'rgba(14,8,20,0.86)';
    c.lineWidth = 22; c.lineCap = 'round';
    const tx = sx - 370, ty = sy + 125 + wag;
    c.beginPath(); c.moveTo(sx + 30, sy + 55); c.bezierCurveTo(sx - 95, sy + 150, sx - 235, sy + 55 + wag * .5, tx, ty); c.stroke();
    drawHeart(c, tx, ty, 38, 'rgba(14,8,20,0.92)', 'rgba(217,70,239,0.58)');
    c.restore();
  }

  // 2. Hard Cut to Black End Card: "RUN or STAY?" (lt = 40.0..50.0s)
  if (lt >= 40.0) {
    c.save();
    c.fillStyle = '#07040d';
    c.fillRect(0, 0, W, H);
    glow(c, W * .5, H * .46, 460, 'rgba(192,38,211,0.28)');
    text(c, '逃げる？　残る？', W * .5, H * .46, 94, '#ffffff', 'center', 900);
    text(c, 'コメントで教えて', W * .5, H * .56, 32, '#f0abfc', 'center', 800);
    c.restore();
  }
}

export function stageFor(bi, lt, dur, t, activeRoom = null) {
  const actors = [];
  const extras = [];
  const fx = [];

  if (bi === 0) {
    // b17_rooftop_climax (0–85s): Rooftop Thunderstorm Showdown -> Shatter Purple Crystal -> Bo helps Max leave!
    const shattered = lt >= 55.2;
    const leaving = lt >= 73.5;

    // 1. Max slumped against right water tank -> wakes up coughing after crystal shatters (55.2s) -> leaves with Bo (73.5s)!
    if (!leaving) {
      actors.push(actor('max', 3.45, 5.45, [-0.95, -0.25], {
        expr: shattered ? 'gasp' : 'worried',
        heartEyes: !shattered,
        heartAge: lt,
        seat: !shattered ? .42 : undefined,
        arm: shattered ? ARM.explain : ARM.idle,
        farArm: ARM.relaxedFar,
      }));
    } else {
      actors.push(continuousWalk(actor('max', 2.45, 5.25, [-1, 0], { expr: 'worried' }), lt, [2.45, 5.25], [-4.8, 5.25], 73.5, 83.5));
    }

    // 2. Bo bursts onto rooftop -> advances bravely -> pushed back during drain -> steps up & throws silver -> runs over to help Max leave!
    if (lt < 5.5) {
      actors.push(continuousWalk(actor('bo', -4.2, 5.25, [1, 0], { expr: 'shock' }), lt, [-4.2, 5.25], [-1.85, 5.25], 0.0, 5.5, { run: true }));
    } else if (lt >= 10.0 && lt < 14.5) {
      actors.push(continuousWalk(actor('bo', -1.85, 5.25, [1, 0], { expr: 'angry' }), lt, [-1.85, 5.25], [-1.15, 5.25], 10.0, 14.5));
    } else if (lt >= 63.0 && lt < 71.5) {
      actors.push(continuousWalk(actor('bo', -1.35, 4.55, [1, 0], { expr: 'worried' }), lt, [-1.35, 4.55], [2.45, 4.85], 63.0, 71.5, { run: true }));
    } else if (!leaving) {
      const drained = lt >= 30.0 && lt < 50.5;
      const throwing = lt >= 50.5 && lt < 54.5;
      const boX = lt < 10.0 ? -1.85 : (lt < 30.0 ? -1.15 : (lt < 48.0 ? lerp(-1.15, -2.05, ease(ramp(lt, 30.0, 38.0))) : (lt < 63.0 ? lerp(-2.05, -1.35, ease(ramp(lt, 48.0, 52.0))) : 2.45)));
      const boZ = lt >= 71.5 ? 4.85 : 5.25;
      actors.push(actor('bo', boX, boZ, [0.95, -0.25], {
        expr: shattered ? 'worried' : (drained ? 'shock' : 'angry'),
        pendantGlow: pulse(lt, 45.0, 46.5, 51.5, 52.5) * 1.5,
        arm: throwing ? ARM.wave : (drained ? ARM.chest : (lt >= 71.5 ? ARM.reach : ARM.point)),
        farArm: ARM.relaxedFar,
      }));
    } else {
      actors.push(continuousWalk(actor('bo', 2.45, 4.85, [-1, 0], { expr: 'worried' }), lt, [2.45, 4.85], [-5.4, 4.85], 73.5, 83.5));
    }

    // 3. Cleo in full CLEO_SUCCUBUS_DARK -> hovers slightly channeling rooftop magic -> crystal shatters -> collapses UNCONSCIOUS with EYES CLOSED (blink: 1)!
    const cleoDown = lt >= 60.5;
    const cleoHover = (!shattered && lt >= 18.0) ? (0.08 + Math.sin(lt * 2.4) * 0.06) : 0;
    actors.push(actor('cleo', 1.45, 5.25, [-0.95, -0.25], {
      elev: cleoHover,
      expr: shattered ? 'worried' : 'smirk',
      blink: cleoDown ? 1 : undefined,
      succubusForm: shattered ? Math.max(0, 1 - ramp(lt, 55.2, 59.5)) : 1.0,
      wingFlap: shattered ? 0 : (lt * 3.8),
      purpleGlint: shattered ? 0 : 1.0,
      knockedOut: cleoDown,
      aura: !shattered,
      arm: !shattered && lt >= 26.5 ? ARM.reach : ARM.idle,
      farArm: ARM.relaxedFar,
    }));

    extras.push(l => drawRooftopActionFX(l, t, lt));
    const flash1 = pulse(lt, 8.3, 8.6, 8.9, 9.4);
    const flash2 = pulse(lt, 45.2, 45.5, 46.0, 46.6);
    const rainPower = lt >= 65.0 ? lerp(1.3, 0.35, ramp(lt, 65.0, 82.0)) : 1.3;
    fx.push(c => drawRooftopStormFX(c, t, rainPower, Math.max(flash1, flash2)));
  } else {
    // b18_mirror_ending (85–135s, lt=0..50s):
    // 0..17.0s: Sunny morning classroom — Cleo's desk is empty, Max has NO idea who Cleo is!
    // 17.0..50.0s: Mirror Library Scene -> Mystery New Girl sits opposite & smiles -> Floor Shadow wags Heart-Tail -> RUN or STAY?
    if (lt < 17.0) {
      actors.push(actor('bo', -0.0, 5.15, [0.55, -0.82], {
        seat: .45, expr: 'worried', arm: ARM.explain, farArm: ARM.seatedFar,
      }));
      actors.push(actor('max', 2.55, 5.15, [-0.65, -0.75], {
        seat: .45, expr: 'calm', arm: ARM.hold, farArm: ARM.seatedFar,
      }));
      // Background classmates studying normally (8-seat classroom, desk at -2.55, 5.15 stays EMPTY for Cleo!)
      const mates = [
        ['stu1', -2.55, 6.50, 'wait'],
        ['stu3',  0.0,  6.50, 'chat'],
        ['stu4',  2.55, 6.50, 'wait'],
      ];
      for (const [idx, [nm, x, z, role]] of mates.entries()) {
        actors.push(livingCrowd(nm, x, z, [0.05 * (idx % 2 ? 1 : -1), -1], lt, 240 + idx, {
          role, seat: .45, cleoPos: null, getsHearts: false,
        }));
      }
    } else {
      // Mirror Library Scene (lt = 17.0..50.0s)
      const mlt = lt - 17.0;
      const girlArrived = mlt >= 7.2;
      actors.push(actor('bo', -1.24, 4.75, [1, .08], {
        seat: .46,
        expr: girlArrived ? 'shock' : 'calm',
        arm: girlArrived ? ARM.chest : ARM.readBook,
        farArm: ARM.seatedFar,
      }));
      if (mlt >= 3.5 && mlt < 7.2) {
        actors.push(continuousWalk(
          actor('cleo', 3.8, 3.92, [-1, 0], { expr: 'smile', aura: false }),
          mlt, [3.8, 3.92], [1.45, 4.75], 3.5, 7.2
        ));
      } else if (girlArrived) {
        actors.push(actor('cleo', 1.24, 4.75, [-1, .08], {
          seat: .46,
          expr: 'smile',
          aura: false,
          purpleGlint: pulse(mlt, 11.0, 12.2, 16.5, 17.5) * 0.65,
          arm: ARM.chinRest,
          farArm: ARM.seatedFar,
        }));
      }
      // Background library readers
      const readers = [
        ['stu1', -3.72, 6.58, [0.15, -1],  'chat',  .46],
        ['stu2', -2.72, 6.58, [-0.15, -1], 'chat',  .46],
        ['stu4',  2.72, 6.58, [0.15, -1],  'wait',  .46],
        ['stu6',  3.72, 6.58, [-0.15, -1], 'phone', .46],
      ];
      for (const [idx, [nm, x, z, dir, role, seatY]] of readers.entries()) {
        actors.push(livingCrowd(nm, x, z, dir, mlt, 260 + idx, {
          role, seat: seatY, cleoPos: null, getsHearts: false,
        }));
      }
      fx.push(c => drawEndingTwistFX(c, t, lt));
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
  let label = '魅了耐性：60%';
  let border = '#ef4444', bg = 'rgba(42,10,18,0.90)', txt = '#fecaca';
  if (t >= 26.5 && t < 55.2) {
    const p = Math.round(lerp(40, 11, ease(ramp(t, 26.5, 50.0))));
    label = `魅了耐性：${p}%`;
  } else if (t >= 55.2 && t < 120.0) {
    label = '魅了耐性：100%';
    border = '#22c55e'; bg = 'rgba(10,36,24,0.88)'; txt = '#bbf7d0';
  } else if (t >= 120.0) {
    label = '魅了耐性：???%';
    border = '#d946ef'; bg = 'rgba(30,10,42,0.92)'; txt = '#f5d0fe';
  }
  const bx = W - 432, by = 40, bw = 392, bh = 56;
  rect(c, bx, by, bw, bh, 14, bg);
  c.save(); c.strokeStyle = border; c.lineWidth = 3.2; c.strokeRect(bx + 1, by + 1, bw - 2, bh - 2); c.restore();
  drawHeart(c, bx + 32, by + 28, 12, border, 'rgba(244,63,94,0.55)');
  text(c, label, bx + 58, by + 36, 22, txt, 'left', 800);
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
