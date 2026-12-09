// Part 2 Director & Frame Renderer for "What If Your Crush Was a Succubus?" (01:00–04:00, exact 180.0s).
// Obeys ALL 7 rules in LUU-Y-DUNG-PHIM.md: organic 3D crowd depth, readable hand-held props,
// relaxed free arms, continuousWalk, zero table clipping, centered signs, vivid expressions.
import {
  W, H, perspective, layer, scenery, ease, cue, ramp, pulse, lerp, clamp,
  oval, rect, text, glow, shadow, polygon, drawHeart,
} from './world.mjs';
import { rooms, lightFor, buildSet, dynamicProps, drawLuxuryCar3D } from './sets.mjs';
import { actor, walk, continuousWalk, livingCrowd, turnDir, placeActor, drawCleoMemoryPortrait, propUmbrella, ARM } from './cast.mjs';
import { ell } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';

const timeline = await fetch('./timeline-part2.json').then(r => r.json());
export const TOTAL = timeline.total;
export const beats = timeline.beats;

const spec = (eye, at, lens) => ({ eye, at, lens });
const CAM_PRESETS = {
  wide:        spec([0,    1.34, .35],  [0,   1.34, 5.20], .90),
  duo:         spec([0,    1.34, 1.35], [0,   1.34, 4.85], 1.02),
  dreamOTS:    spec([-.82, 1.52, 1.45], [.18, 1.44, 8.60], 1.02),
  hotelWindow: spec([3.6,  3.77, 3.85], [3.6, 3.77, 8.48], 1.58),
};

const CLOSE_TARGETS = new Set(['cleo', 'bo', 'dylan', 'stu5']);
const cameraCache = new Map();

function getCamera(roomKey, view, focusActor = null) {
  if (CLOSE_TARGETS.has(view) && focusActor) {
    const fx = Math.round(focusActor.x * 10) / 10;
    const fy = focusActor.seat ? 1.24 : (focusActor.bedSit ? 1.52 : 1.46);
    const fz = Math.round((focusActor.z - 2.30) * 10) / 10;
    const k = `${roomKey}:${view}:${fx}:${fy}:${fz}`;
    if (!cameraCache.has(k)) {
      cameraCache.set(k, Object.assign(perspective(spec([fx, fy, fz], [fx, fy, focusActor.z], 1.44), W, H), { key: k }));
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

// Snappy cinematic shot list across the 5 beats (180.0s total)
export const cutList = [
  // b06_lib_leave (0–20s): Duo Cleo stands & exits -> Close-up Bo bewildered -> Wide red-eyed mob closes in!
  [[0.0, 'library:duo'], [7.8, 'zf:library:bo'], [13.2, 'z:library:wide']],
  // b07_mob_chase (20–55s): Dylan rage CU -> Boy2 CU -> Bo panic CU -> Library escape -> Hallway chase -> School Gate chase!
  [[0.0, 'zf:library:dylan'], [3.8, 'zf:library:stu5'], [7.2, 'zf:library:bo'], [12.5, 'library:wide'], [17.5, 'hallway:wide'], [26.5, 'schoolGate:wide']],
  // b08_bedroom (55–90s): Bo locks door & enters -> Close-up Bo replaying Cleo's smile -> Wide Bo falls asleep in bed
  [[0.0, 'bedroom:wide'], [11.0, 'zf:bedroom:bo'], [23.0, 'z:bedroom:wide']],
  // b09_nightmare (90–135s): Over-the-shoulder behind Bo in Grand Palace -> Bo waves at distant Cleo + Arcane Magic Circle erupts -> Portrait close-up Demon Shadow on Bo's face! -> HARD CUT Bo bolts awake!
  [[0.0, 'z:dream:dreamOTS'], [15.5, 'z:dream:bo'], [31.4, 'zf:bedroom:bo']],
  // b10_hotel_rain (135–180s): Rainy street + Bo hides -> Cleo & stranger enter hotel -> Upper window LIGHTNING SUCCUBUS! -> Cleo exits alone -> Bo terrified!
  [[0.0, 'hotelStreet:wide'], [10.0, 'z:hotelStreet:wide'], [21.0, 'hotelStreet:hotelWindow'], [31.0, 'hotelStreet:wide'], [39.5, 'zf:hotelStreet:bo']],
];

// Falling rain streaks + optional blinding lightning flash overlay
function drawRainFX(c, t, intensity = 1.0, flash = 0) {
  c.save();
  c.strokeStyle = `rgba(186,214,255,${0.32 * intensity})`;
  c.lineWidth = 2.0;
  c.lineCap = 'round';
  const count = Math.round(95 * intensity);
  for (let i = 0; i < count; i++) {
    const rx = ((i * 197 + t * 520) % (W + 240)) - 120;
    const ry = ((i * 131 + t * 1450) % (H + 160)) - 80;
    c.beginPath();
    c.moveTo(rx, ry);
    c.lineTo(rx - 14, ry + 48);
    c.stroke();
  }
  if (flash > 0.02) {
    c.fillStyle = `rgba(235,245,255,${flash * 0.30})`;
    c.fillRect(0, 0, W, H);
    // Jagged lightning bolt tearing across upper sky
    c.strokeStyle = `rgba(255,255,255,${flash})`;
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(W * .28, 0);
    c.lineTo(W * .25, H * .18);
    c.lineTo(W * .30, H * .22);
    c.lineTo(W * .24, H * .44);
    c.stroke();
  }
  c.restore();
}

// Gorgeous multi-layered Arcane Magic Circle erupting around distant Cleo in the Grand Palace Dream!
// (Concentric rotating rune rings on floor + glowing vertical energy pillar + rising magic ribbons + sparkling particles)
function drawArcaneMagicCircle(l, cx, cy, cz, t, prog) {
  const p = clamp(prog);
  if (p <= 0.01) return;

  // 1. Floor concentric rotating magic rings (projected on palace dais plane at y = cy + 0.02)
  const rOuter = 1.45 * ease(clamp(p * 1.4));
  const rInner = 0.92 * ease(clamp(p * 1.4));
  const rot = t * 1.35;
  const ptsOuter = [], ptsInner = [];
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2 + rot;
    ptsOuter.push([cx + Math.cos(a) * rOuter, cy + .02, cz + Math.sin(a) * rOuter]);
    ptsInner.push([cx + Math.cos(-a) * rInner, cy + .02, cz + Math.sin(-a) * rInner]);
  }
  for (let i = 0; i < 32; i++) {
    l.line(ptsOuter[i], ptsOuter[i + 1], `rgba(232,121,249,${0.88 * p})`, .045);
    if (i % 2 === 0) l.line(ptsInner[i], ptsInner[i + 1], `rgba(250,204,21,${0.82 * p})`, .032);
  }
  // Sacred 6-point arcane hexagram inscribed inside the magic circle!
  for (let tri = 0; tri < 2; tri++) {
    for (let k = 0; k < 3; k++) {
      const a0 = rot * (tri ? -1 : 1) + (k * 2 + tri) * Math.PI / 3;
      const a1 = rot * (tri ? -1 : 1) + ((k + 1) * 2 + tri) * Math.PI / 3;
      l.line(
        [cx + Math.cos(a0) * rOuter * .94, cy + .025, cz + Math.sin(a0) * rOuter * .94],
        [cx + Math.cos(a1) * rOuter * .94, cy + .025, cz + Math.sin(a1) * rOuter * .94],
        `rgba(216,180,254,${0.65 * p})`, .025
      );
    }
  }

  // 2. Vertical ethereal aura pillar + swirling energy ribbons + rising arcane sparks around Cleo!
  l.drawAt([cx, cy + 1.15, cz + .05], pt => {
    const c = l.context, k = pt.ppm;
    c.save();
    c.globalAlpha = clamp(p);
    // Soft glowing pillar of violet-magenta energy
    const pillarW = k * 1.15 * p;
    const pillarH = k * 3.8;
    const pg = c.createLinearGradient(pt.x - pillarW, pt.y, pt.x + pillarW, pt.y);
    pg.addColorStop(0, 'transparent');
    pg.addColorStop(.35, 'rgba(192,132,252,0.22)');
    pg.addColorStop(.5, 'rgba(240,171,252,0.42)');
    pg.addColorStop(.65, 'rgba(192,132,252,0.22)');
    pg.addColorStop(1, 'transparent');
    c.fillStyle = pg;
    c.fillRect(pt.x - pillarW, pt.y - pillarH * .65, pillarW * 2, pillarH);

    // 2 Helical rising energy ribbons spiraling up around Cleo
    for (let r = 0; r < 2; r++) {
      c.strokeStyle = r === 0 ? 'rgba(240,171,252,0.85)' : 'rgba(253,224,71,0.72)';
      c.lineWidth = Math.max(2, k * .045);
      c.lineCap = 'round';
      c.beginPath();
      for (let s = 0; s <= 24; s++) {
        const u = s / 24;
        const ang = u * Math.PI * 3.2 + t * 3.5 + r * Math.PI;
        const rx = pt.x + Math.cos(ang) * k * (.75 + .22 * Math.sin(u * Math.PI)) * p;
        const ry = pt.y + k * 1.05 - u * k * 2.85 * p;
        s === 0 ? c.moveTo(rx, ry) : c.lineTo(rx, ry);
      }
      c.stroke();
    }

    // Floating arcane light orbs rising around Cleo
    for (let i = 0; i < 14; i++) {
      const sp = ((t * .75 + i * .19) % 1);
      const ox = pt.x + Math.sin(t * 2.2 + i * 1.7) * k * 1.05 * p;
      const oy = pt.y + k * 1.05 - sp * k * 2.95 * p;
      const orad = Math.max(2.5, k * (.035 + (i % 3) * .018));
      c.fillStyle = i % 3 === 0 ? '#fef08a' : (i % 2 === 0 ? '#f0abfc' : '#c084fc');
      c.globalAlpha = Math.sin(sp * Math.PI) * p * .92;
      ell(c, ox, oy, orad, orad);
      c.fill();
    }
    c.restore();
  });
}

// Detailed articulated Succubus wings (4 skeletal finger-ribs + scalloped membrane + purple-crimson veins),
// curved double-S segmented horns, and heart-arrowhead tail! Used in Dream Reveal & Hotel Window Lightning!
function drawDetailedSuccubusAppendages(c, cx, cy, k, prog = 1, { showVeins = true, darkFill = '#090312' } = {}) {
  const uHorn = cue(prog, 0.0, 0.35);
  const uWing = cue(prog, 0.20, 0.72);
  const uTail = cue(prog, 0.55, 1.0);
  c.save();
  c.translate(cx, cy);

  // 1. Huge articulated 4-ribbed bat wings behind back
  if (uWing > 0.01) {
    for (const sd of [-1, 1]) {
      const sp = k * (0.35 + 1.15 * uWing);
      c.save();
      // Main translucent dark wing membrane with 3 deep scalloped bat curves
      c.fillStyle = darkFill;
      c.beginPath();
      c.moveTo(sd * k * .10, -k * .05);
      // Wing shoulder -> elbow -> thumb claw -> outer wing tip
      c.quadraticCurveTo(sd * sp * .44, -k * .72 * uWing, sd * sp * .62, -k * .68 * uWing);
      // Small claw spur at wing bend
      c.lineTo(sd * sp * .66, -k * .82 * uWing);
      c.lineTo(sd * sp * .72, -k * .64 * uWing);
      // Outer tip
      c.quadraticCurveTo(sd * sp * .98, -k * .52 * uWing, sd * sp * 1.18, -k * .30 * uWing);
      // 3 sharp scalloped bat-finger arcs
      c.quadraticCurveTo(sd * sp * .96, k * .14, sd * sp * .94, k * .56 * uWing);
      c.quadraticCurveTo(sd * sp * .74, k * .26, sd * sp * .62, k * .62 * uWing);
      c.quadraticCurveTo(sd * sp * .42, k * .28, sd * sp * .32, k * .54 * uWing);
      c.quadraticCurveTo(sd * sp * .18, k * .25, sd * k * .10, k * .30);
      c.closePath();
      c.fill();

      // Wing edge rim-light + 4 skeletal finger-ribs (veins!)
      if (showVeins) {
        c.strokeStyle = 'rgba(192,132,252,0.68)';
        c.lineWidth = Math.max(1.8, k * .028);
        c.stroke();
        // 4 radiating wing bones from wing bend (sp*.64, -k*.64) to finger tips
        const bx = sd * sp * .64, by = -k * .64 * uWing;
        c.strokeStyle = 'rgba(217,70,239,0.52)';
        c.lineWidth = Math.max(1.4, k * .022);
        const tips = [
          [sd * sp * 1.18, -k * .30 * uWing],
          [sd * sp * .94,   k * .56 * uWing],
          [sd * sp * .62,   k * .62 * uWing],
          [sd * sp * .32,   k * .54 * uWing],
        ];
        for (const [tx, ty] of tips) {
          c.beginPath();
          c.moveTo(bx, by);
          c.quadraticCurveTo((bx + tx) * .52, (by + ty) * .45, tx, ty);
          c.stroke();
        }
      }
      c.restore();
    }
  }

  // 2. Curved double-S segmented demon horns on head
  if (uHorn > 0.01) {
    for (const sd of [-1, 1]) {
      c.save();
      c.fillStyle = darkFill;
      c.beginPath();
      c.moveTo(sd * k * .14, -k * .58);
      c.bezierCurveTo(
        sd * k * (.42 + .14 * uHorn), -k * (.74 + .12 * uHorn),
        sd * k * (.54 + .10 * uHorn), -k * (.98 + .24 * uHorn),
        sd * k * (.26 + .08 * uHorn), -k * (.76 + .62 * uHorn)
      );
      c.bezierCurveTo(
        sd * k * (.38 + .04 * uHorn), -k * (.92 + .18 * uHorn),
        sd * k * .24, -k * (.72 + .08 * uHorn),
        sd * k * .04, -k * .62
      );
      c.closePath();
      c.fill();
      if (showVeins) {
        c.strokeStyle = 'rgba(240,171,252,0.72)';
        c.lineWidth = Math.max(1.4, k * .022);
        c.stroke();
      }
      c.restore();
    }
  }

  // 3. Sculpted S-curve demon tail with glowing heart-arrowhead tip
  if (uTail > 0.01) {
    c.save();
    const tx = lerp(k * .15, k * .88, uTail);
    const ty = lerp(k * .48, -k * .12, uTail);
    c.strokeStyle = darkFill;
    c.lineWidth = Math.max(3, k * .065);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(k * .08, k * .46);
    c.bezierCurveTo(k * .68, k * .62, k * .98, k * .16, tx, ty);
    c.stroke();
    if (showVeins) {
      c.strokeStyle = 'rgba(244,63,94,0.65)';
      c.lineWidth = Math.max(1.2, k * .018);
      c.stroke();
    }
    drawHeart(c, tx, ty - k * .02, k * .16 * uTail, darkFill, 'rgba(244,63,94,0.85)');
    c.restore();
  }
  c.restore();
}

// Detailed CLEO SUCCUBUS silhouette projected onto Hotel Upper Window during lightning flash!
// Clearly recognizable as Cleo in Succubus form: long flowing wavy hair, glowing violet eyes,
// slender shoulders, outstretched arms, cinched waist & flared A-line skirt, curved horns, 4-ribbed bat wings & heart tail!
function drawWindowSuccubusSilhouette(l, flashAlpha) {
  if (flashAlpha <= 0.02) return;
  l.drawAt([3.60, 3.80, 8.42], p => {
    const c = l.context, k = p.ppm * .46;
    c.save();
    c.globalAlpha = clamp(flashAlpha);
    // Blinding lightning backlight glowing inside the hotel window
    glow(c, p.x, p.y, k * 2.8, 'rgba(254,249,195,0.92)');
    glow(c, p.x, p.y - k * .15, k * 1.9, 'rgba(232,121,249,0.42)');

    // 1. Massive articulated 4-ribbed bat wings + curved double-S horns + sculpted heart tail behind Cleo!
    drawDetailedSuccubusAppendages(c, p.x, p.y - k * .04, k * 1.04, 1.0, { showVeins: true, darkFill: '#070210' });

    // 2. Recognizable CLEO SUCCUBUS full silhouette (flowing wavy hair, head, slender torso, raised arms, flared skirt)
    c.fillStyle = '#070210';
    c.strokeStyle = 'rgba(232,121,249,0.72)';
    c.lineWidth = Math.max(1.4, k * .022);

    // Cleo's signature long wavy hair billowing dramatically out to both sides
    c.beginPath();
    c.moveTo(p.x, p.y - k * .66);
    c.bezierCurveTo(p.x + k * .32, p.y - k * .64, p.x + k * .38, p.y - k * .34, p.x + k * .32, p.y - k * .08);
    c.bezierCurveTo(p.x + k * .42, p.y + k * .12, p.x + k * .32, p.y + k * .30, p.x + k * .38, p.y + k * .46);
    c.quadraticCurveTo(p.x + k * .22, p.y + k * .40, p.x + k * .18, p.y + k * .28);
    c.lineTo(p.x - k * .18, p.y + k * .28);
    c.quadraticCurveTo(p.x - k * .22, p.y + k * .40, p.x - k * .38, p.y + k * .46);
    c.bezierCurveTo(p.x - k * .32, p.y + k * .30, p.x - k * .42, p.y + k * .12, p.x - k * .32, p.y - k * .08);
    c.bezierCurveTo(p.x - k * .38, p.y - k * .34, p.x - k * .32, p.y - k * .64, p.x, p.y - k * .66);
    c.closePath();
    c.fill();
    c.stroke();

    // Slender neck, off-shoulder upper body, poised outstretched arms, cinched waist & flared A-line skirt
    c.beginPath();
    c.moveTo(p.x + k * .07, p.y - k * .24);
    c.quadraticCurveTo(p.x + k * .22, p.y - k * .20, p.x + k * .38, p.y - k * .06); // right arm slightly out
    c.lineTo(p.x + k * .44, p.y + k * .16);
    c.lineTo(p.x + k * .34, p.y + k * .18);
    c.lineTo(p.x + k * .22, p.y - k * .02);
    c.quadraticCurveTo(p.x + k * .18, p.y + k * .14, p.x + k * .13, p.y + k * .28); // cinched waist
    c.quadraticCurveTo(p.x + k * .30, p.y + k * .56, p.x + k * .38, p.y + k * .96); // flared A-line skirt
    c.lineTo(p.x - k * .38, p.y + k * .96);
    c.quadraticCurveTo(p.x - k * .30, p.y + k * .56, p.x - k * .13, p.y + k * .28); // left waist
    c.quadraticCurveTo(p.x - k * .18, p.y + k * .14, p.x - k * .22, p.y - k * .02);
    c.lineTo(p.x - k * .34, p.y + k * .18);
    c.lineTo(p.x - k * .44, p.y + k * .16);
    c.lineTo(p.x - k * .38, p.y - k * .06); // left arm slightly out
    c.quadraticCurveTo(p.x - k * .22, p.y - k * .20, p.x - k * .07, p.y - k * .24);
    c.closePath();
    c.fill();
    c.stroke();

    // Clean head sphere + fierce glowing magenta-violet Succubus eyes!
    ell(c, p.x, p.y - k * .44, k * .21, k * .22);
    c.fill();
    for (const sd of [-1, 1]) {
      glow(c, p.x + sd * k * .08, p.y - k * .44, k * .12, 'rgba(240,171,252,0.85)');
      c.fillStyle = '#fae8ff';
      c.beginPath();
      c.ellipse(p.x + sd * k * .08, p.y - k * .44, k * .048, k * .022, sd * -0.22, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  });
}

// Real approved CLEO_ALLURE_NORMAL smiling portrait inside Bo's dreamy bedroom thought cloud!
function drawSmileMemoryFX(c, alpha) {
  if (alpha <= 0.02) return;
  drawCleoMemoryPortrait(c, W * .72, H * .30, 140, alpha);
  c.save();
  c.globalAlpha = clamp(alpha);
  text(c, 'あの笑顔…', W * .72, H * .30 + 148, 22, '#f5d0fe', 'center', 800);
  c.restore();
}

export function stageFor(bi, lt, dur, t, activeRoom = null) {
  const actors = [];
  const extras = [];
  const fx = [];
  let chairPulled = 0;
  let boInBed = false;

  if (bi === 0) {
    // b06_lib_leave (0–20s, 01:00–01:20): Cleo stands & walks out smoothly -> Red-eyed mob closes in around Bo!
    const cleoStands = lt >= 1.6;
    chairPulled = lt < 1.6 ? 0.18 : (lt < 3.2 ? lerp(0.18, 0.55, cue(lt, 1.6, 2.5)) : lerp(0.55, 0.0, cue(lt, 3.2, 4.2)));
    const boBlush = 1 - cue(lt, 10.5, 13.5);
    const mobComing = lt >= 13.0;

    actors.push(actor('bo', -1.24, 4.75, [1, .08], {
      seat: .46,
      expr: mobComing ? 'shock' : 'worried',
      blush: boBlush,
      arm: mobComing ? ARM.chest : ARM.seated,
      farArm: ARM.seatedFar,
      heartEyes: false,
    }));

    if (lt < 9.5) {
      if (!cleoStands) {
        actors.push(actor('cleo', 1.24 + chairPulled * .32, 4.75, [-1, .08], {
          seat: .46, expr: 'smirk', arm: ARM.chinRest, farArm: ARM.seatedFar,
        }));
      } else if (lt < 3.4) {
        // Step cleanly forward out from her chair into open front aisle (z=3.92) so she NEVER clips the chair!
        actors.push(continuousWalk(
          actor('cleo', 1.56, 4.75, [.35, -.92], { expr: 'smirk' }),
          lt, [1.56, 4.75], [1.92, 3.92], 2.0, 3.4
        ));
      } else {
        actors.push(continuousWalk(
          actor('cleo', 1.92, 3.92, [1, 0], { expr: 'smirk' }),
          lt, [1.92, 3.92], [5.15, 3.92], 3.4, 8.8
        ));
      }
    }

    // Background library students seated cleanly behind reading tables (facing front, holding open books/phones!)
    const readers = [
      ['stu1', -3.72, 6.58, [0.15, -1],  'chat',  .46],
      ['stu2', -2.72, 6.58, [-0.15, -1], 'chat',  .46],
      ['stu4',  2.72, 6.58, [0.15, -1],  'wait',  .46],
      ['stu6',  3.72, 6.58, [-0.15, -1], 'phone', .46],
    ];
    for (const [idx, [nm, x, z, dir, role, seatY]] of readers.entries()) {
      actors.push(livingCrowd(nm, x, z, dir, lt, 80 + idx, {
        role, seat: seatY, cleoPos: null, getsHearts: false,
      }));
    }

    // At lt >= 13.0s, 6 furious red-eyed boys stride in strictly along open aisles (front z=3.85..4.02, back z=5.42..5.52) -> ZERO chair/table clipping!
    if (mobComing) {
      const mobArr = [
        ['dylan', [3.8, 5.42],  [0.15, 5.42]],
        ['stu5',  [4.2, 3.92],  [0.75, 3.92]],
        ['stu3',  [-4.2, 5.46], [-2.25, 5.46]],
        ['stu8',  [4.6, 5.52],  [1.45, 5.52]],
        ['stu11', [-4.6, 3.90], [-2.35, 3.90]],
        ['stu13', [4.8, 3.96],  [2.15, 3.96]],
      ];
      for (const [nm, from, to] of mobArr) {
        actors.push(continuousWalk(
          actor(nm, from[0], from[1], [Math.sign(to[0] - from[0]), 0], { expr: 'angry', redEyes: true }),
          lt, from, to, 13.0, 19.6
        ));
      }
    }
  } else if (bi === 1) {
    // b07_mob_chase (20–55s, 01:20–01:55): Red-eyed mob surrounds Bo -> Bo steps cleanly into open front aisle & bolts!
    if (lt < 17.5) {
      // Phase A: Library surround (0–12.2s) -> Bo bolts FIRST ahead of everyone (12.2..16.2s), THEN the mob turns & chases behind him!
      const escaped = lt >= 12.2;
      const boX = lt < 12.2 ? -1.24 : (lt < 12.8 ? lerp(-1.24, -0.85, cue(lt, 12.2, 12.8)) : lerp(-0.85, 5.6, clamp((lt - 12.8) / 3.4)));
      const boZ = lt < 12.2 ? 4.75 : (lt < 12.8 ? lerp(4.45, 3.85, cue(lt, 12.2, 12.8)) : 3.85);
      if (!escaped) {
        actors.push(actor('bo', -1.24, 4.75, [1, .08], {
          seat: .46, expr: 'worried', arm: ARM.explain, farArm: ARM.chest,
        }));
      } else if (lt < 12.8) {
        actors.push(continuousWalk(
          actor('bo', -1.24, 4.45, [.35, -.92], { expr: 'shock' }),
          lt, [-1.24, 4.45], [-0.85, 3.85], 12.2, 12.8, { run: true }
        ));
      } else if (lt < 16.5) {
        actors.push(continuousWalk(
          actor('bo', -0.85, 3.85, [1, 0], { expr: 'shock' }),
          lt, [-0.85, 3.85], [5.6, 3.85], 12.8, 16.2, { run: true }
        ));
      }

      // Background library readers look up in natural surprise tracking Bo as he bolts past!
      const libReaders = [
        ['stu1', -3.72, 6.58, [0.15, -1],  'chat',  .46],
        ['stu2', -2.72, 6.58, [-0.15, -1], 'chat',  .46],
        ['stu4',  2.72, 6.58, [0.15, -1],  'wait',  .46],
        ['stu6',  3.72, 6.58, [-0.15, -1], 'phone', .46],
      ];
      for (const [idx, [nm, x, z, dir, role, seatY]] of libReaders.entries()) {
        actors.push(livingCrowd(nm, x, z, dir, lt, 80 + idx, {
          role, seat: seatY, cleoPos: escaped ? [boX, boZ] : null, cleoSpeed: 2.2, reactDist: 7.5, getsHearts: false,
        }));
      }

      // Mob waits until Bo sprints PAST them, reacts in fury turning toward him, THEN sprints in pursuit behind Bo!
      const mobSpec = [
        ['stu3',  -2.25, 5.46, [1, -.3],  13.4, [4.6, 5.46]],
        ['stu11', -2.35, 3.90, [1, .2],   13.5, [4.4, 3.90]],
        ['dylan',  0.15, 5.42, [-1, -.3], 13.9, [5.3, 5.42]],
        ['stu5',   0.75, 3.92, [-1, .2],  14.2, [5.4, 3.92]],
        ['stu8',   1.45, 5.52, [-1, -.3], 14.5, [5.5, 5.52]],
        ['stu13',  2.15, 3.96, [-1, -.1], 14.8, [5.6, 3.96]],
      ];
      for (const [nm, x, z, dir, chaseAt, to] of mobSpec) {
        if (lt < chaseAt) {
          const trackDir = escaped ? [Math.sign(boX - x) || 1, dir[1]] : dir;
          actors.push(actor(nm, x, z, trackDir, {
            expr: 'angry', redEyes: true,
            arm: (nm === 'dylan' && lt < 4.0) || (nm === 'stu5' && lt >= 4.0 && lt < 7.2) || (escaped && nm === 'dylan') ? ARM.point : ARM.hips,
            farArm: ARM.relaxedFar,
          }));
        } else {
          actors.push(continuousWalk(
            actor(nm, x, z, [1, 0], { expr: 'angry', redEyes: true }),
            lt, [x, z], to, chaseAt, 17.5, { run: true }
          ));
        }
      }
    } else if (lt < 26.5) {
      // Phase B: FAST Athletic Hallway Sprint (17.5–26.5s) — Bo leads cleanly ahead, mob pursues behind, crowd tracks Bo in surprise!
      const hlt = lt - 17.5;
      const boX = lerp(-4.6, 5.4, clamp(hlt / 3.6));
      if (hlt <= 4.0) {
        actors.push(continuousWalk(
          actor('bo', -4.6, 4.02, [1, 0], { expr: 'shock' }),
          hlt, [-4.6, 4.02], [5.4, 4.02], 0.0, 3.6, { run: true }
        ));
      }
      const chasers = [
        ['dylan', -4.8, 4.12, 0.7, 4.8],
        ['stu5',  -4.8, 4.78, 1.0, 5.2],
        ['stu3',  -4.8, 5.48, 1.3, 5.6],
        ['stu8',  -4.8, 4.15, 1.6, 6.0],
        ['stu11', -4.8, 4.82, 1.9, 6.4],
        ['stu13', -4.8, 5.52, 2.2, 6.8],
      ];
      for (const [nm, sx, sz, t0, t1] of chasers) {
        if (hlt >= t0 && hlt <= t1 + 0.4) {
          actors.push(continuousWalk(
            actor(nm, sx, sz, [1, 0], { expr: 'angry', redEyes: true }),
            hlt, [sx, sz], [5.4, sz], t0, t1, { run: true }
          ));
        }
      }
      // 8 organic-depth hallway bystanders naturally surprised & turning heads to watch Bo sprint past!
      const bystanders = [
        ['stu1',  -3.45, 6.28, [0.8, -0.5], 'chat'],
        ['stu2',  -2.25, 6.62, [-0.8, -0.5],'phone'],
        ['stu4',  -0.65, 6.38, [0.3, -0.9], 'wait'],
        ['stu6',   0.95, 6.72, [-0.4, -0.9],'chat'],
        ['stu7',   2.35, 6.32, [-0.7, -0.6],'phone'],
        ['stu9',   3.55, 6.68, [-0.8, -0.4],'wait'],
        ['stu12', -1.55, 7.22, [0.5, -0.8], 'chat'],
        ['stu14',  1.65, 7.26, [-0.5, -0.8],'wait'],
      ];
      for (const [idx, [nm, x, z, dir, role]] of bystanders.entries()) {
        actors.push(livingCrowd(nm, x, z, dir, hlt, 120 + idx, {
          role, cleoPos: hlt >= 0.12 ? [boX, 4.02] : null, cleoSpeed: 2.8, reactDist: 3.4, getsHearts: false,
        }));
      }
    } else {
      // Phase C: FAST School Gate Sprint Escape (26.5–35.0s) — Bo bolts out ahead, mob chases behind, crowd watches in surprise!
      const glt = lt - 26.5;
      const boX = lerp(-4.6, 5.4, clamp(glt / 3.5));
      if (glt <= 3.9) {
        actors.push(continuousWalk(
          actor('bo', -4.6, 3.98, [1, 0], { expr: 'shock' }),
          glt, [-4.6, 3.98], [5.4, 3.98], 0.0, 3.5, { run: true }
        ));
      }
      const chasers = [
        ['dylan', -4.8, 4.08, 0.7, 4.6],
        ['stu5',  -4.8, 4.78, 1.0, 5.0],
        ['stu3',  -4.8, 5.50, 1.3, 5.4],
        ['stu8',  -4.8, 4.12, 1.6, 5.8],
        ['stu11', -4.8, 4.82, 1.9, 6.2],
        ['stu13', -4.8, 5.55, 2.2, 6.6],
      ];
      for (const [nm, sx, sz, t0, t1] of chasers) {
        if (glt >= t0 && glt <= t1 + 0.4) {
          actors.push(continuousWalk(
            actor(nm, sx, sz, [1, 0], { expr: 'angry', redEyes: true }),
            glt, [sx, sz], [5.4, sz], t0, t1, { run: true }
          ));
        }
      }
      const gateWatch = [
        ['stu1',  -3.35, 6.45, [0.7, -0.6], 'chat'],
        ['stu2',  -1.95, 6.82, [-0.6, -0.7],'phone'],
        ['stu4',   0.25, 6.55, [0.2, -0.9], 'wait'],
        ['stu6',   1.85, 6.95, [-0.5, -0.8],'chat'],
        ['stu14',  3.35, 6.52, [-0.7, -0.6],'phone'],
      ];
      for (const [idx, [nm, x, z, dir, role]] of gateWatch.entries()) {
        actors.push(livingCrowd(nm, x, z, dir, glt, 140 + idx, {
          role, cleoPos: glt >= 0.12 ? [boX, 3.98] : null, cleoSpeed: 2.8, reactDist: 3.5, getsHearts: false,
        }));
      }
    }
  } else if (bi === 2) {
    // b08_bedroom (55–90s, 01:55–02:30): Bo locks door, sits on edge of bed replaying ACTUAL Cleo smile, then lies ON TOP of bed under duvet!
    if (lt < 5.2) {
      actors.push(walk(actor('bo', -4.4, 6.2, [1, -.3], { expr: 'worried', arm: ARM.chest, farArm: ARM.relaxedFar }), lt, [-4.4, 6.2], [-3.6, 5.2], 0.0, 2.2, { run: true }));
    } else if (lt < 10.5) {
      actors.push(walk(actor('bo', -3.6, 5.2, [1, 0], { expr: 'calm' }), lt, [-3.6, 5.2], [-1.75, 5.15], 5.2, 9.8));
    } else if (lt < 23.0) {
      // Sits cleanly on the front edge of the bed mattress (z=5.15, seat=.72) with real Cleo smile memory cloud!
      actors.push(actor('bo', -1.75, 5.15, [.25, -1], {
        seat: .72, bedSit: true, expr: 'smile', blush: 0.55 * pulse(lt, 12.0, 14.0, 21.0, 23.0),
        arm: ARM.think, farArm: ARM.seatedFar,
      }));
      const memA = pulse(lt, 12.0, 13.8, 20.8, 22.8);
      if (memA > 0.02) fx.push(c => drawSmileMemoryFX(c, memA));
    } else {
      // Lies cleanly ON TOP of the mattress & pillow (head resting squarely on white pillow, duvet covering waist/legs!)
      boInBed = true;
      const sleepU = cue(lt, 24.5, 27.5);
      actors.push(actor('bo', -1.58, 5.75, [0, -1], {
        elev: .30, lyingOnBed: true, expr: 'calm', blink: sleepU, arm: ARM.idle, farArm: ARM.relaxedFar,
      }));
    }
  } else if (bi === 3) {
    // b09_nightmare (90–135s, 02:30–03:15):
    // Shot 1 (0..15.5s): Over-the-shoulder behind Bo in Grand Ancient Palace Hall looking at tiny distant Cleo -> Bo raises arm to wave -> Gorgeous Arcane Magic Circle erupts around Cleo (NO horns/wings on Cleo!)
    // Shot 2 (15.5..31.4s): Portrait Close-Up on Bo's horrified face as a humanoid shadow grows curved horns, 4-ribbed bat wings & heart tail across his face!
    // Shot 3 (31.4..45.0s): HARD CUT to Bo bolting upright on his bed!
    if (lt < 15.5) {
      // Distant Cleo standing alone on the raised palace sanctuary dais far down the hall (z=8.45)
      actors.push(actor('cleo', 0.30, 8.45, [0, 1], { elev: .26, forceBack: true, expr: 'calm', aura: true }));
      // Gorgeous Arcane Magic Circle erupts around Cleo right as Bo starts waving (lt=7.5..15.5s)!
      if (lt >= 7.5) {
        const magicProg = ramp(lt, 7.5, 14.5);
        extras.push(l => drawArcaneMagicCircle(l, 0.30, 0.26, 8.45, t, magicProg));
      }
      // Foreground Bo from behind (over-the-shoulder!) stepping slightly then raising his right arm to wave at distant Cleo!
      const waveU = cue(lt, 5.5, 7.2);
      const waveSwing = lt >= 7.0 ? Math.sin((lt - 7.0) * 5.2) * 0.24 : 0;
      const boArm = lt < 5.5
        ? ARM.idle
        : [lerp(.16, .22, waveU), lerp(-1.50, 1.48, waveU), lerp(.08, .72, waveU), lerp(.08, .42 + waveSwing, waveU)];
      actors.push(actor('bo', -0.82, 3.25, [0.18, 0.98], {
        back: true,
        waveBack: lt >= 5.5,
        expr: 'worried',
        arm: boArm,
        farArm: [.12, -1.52, .08, .08],
      }));
    } else if (lt < 31.4) {
      // Shot 2: Portrait Close-Up on Bo's terrified face with progressive humanoid demon shadow (horns -> bat wings -> heart tail)!
      actors.push(actor('bo', 0.0, 4.25, [0, -1], {
        expr: 'shock',
        arm: ARM.chest,
        farArm: ARM.relaxedFar,
        terrorShadow: ramp(lt, 16.0, 30.8),
      }));
    } else {
      // HARD CUT back to Bedroom (31.4–45.0s): Bo bolts upright ON HIS BED with duvet over lap!
      boInBed = true;
      const wakeU = cue(lt, 31.4, 32.0);
      actors.push(actor('bo', -1.95, 5.75, [0.35, -1], {
        seat: .74, bedSit: true,
        expr: lt < 37.0 ? 'shock' : 'worried',
        arm: ARM.chest, farArm: ARM.chest,
        terrorShadow: 0,
      }));
      if (lt < 32.2) {
        fx.push(c => rect(c, 0, 0, W, H, 0, `rgba(255,255,255,${(1 - wakeU) * 0.45})`));
      }
    }
  } else if (bi === 4) {
    // b10_hotel_rain (135–180s, 03:15–04:00):
    // Detailed rainy downtown street -> Bo walks longer along open foreground sidewalk (ZERO wall clipping!) ->
    // spots Cleo much further away across the street entering ホテル月見 with businessman (BOTH facing away into hotel!) ->
    // Lightning flash reveals detailed Cleo Succubus silhouette in upper window -> Cleo exits alone radiant!
    // Sleek 2D curved luxury black sedan pulls up across the street in front of ホテル月見 (x=1.55, z=5.75)
    const carX = lt < 9.2
      ? lerp(-5.8, 1.55, ease(ramp(lt, 2.2, 8.8)))
      : (lt > 31.0 ? lerp(1.55, 7.8, ease(ramp(lt, 31.5, 37.5))) : 1.55);
    extras.push(l => drawLuxuryCar3D(l, carX, 5.72));

    // Bo walks along the rainy sidewalk holding an umbrella (0.0..7.4s), then stands under his umbrella watching ホテル月見 across the street!
    const umbrellaArm = [.36, -.08, .08, .08];
    let bo;
    if (lt < 7.4) {
      bo = continuousWalk(actor('bo', -4.85, 4.32, [1, 0], {
        expr: 'calm',
        arm: umbrellaArm,
        lockArm: true,
        prop: propUmbrella,
      }), lt, [-4.85, 4.32], [-3.25, 4.32], 0.0, 7.4);
    } else {
      bo = actor('bo', -3.25, 4.32, [0.88, 0.46], {
        expr: lt >= 26.2 ? 'shock' : 'worried',
        arm: umbrellaArm,
        farArm: lt >= 26.2 ? ARM.chest : ARM.relaxedFar,
        prop: propUmbrella,
      });
    }
    actors.push(bo);

    // Cleo & wealthy businessman exit luxury car FAR AWAY (x=3.05..3.85, z=6.45->8.35) and BOTH walk facing away (back: true) into ホテル月見!
    if (lt >= 9.6 && lt <= 20.4) {
      actors.push(continuousWalk(
        actor('cleo', 3.12, 6.45, [0.14, 0.99], { expr: 'smirk', back: true }),
        lt, [3.12, 6.45], [3.35, 8.35], 9.8, 19.6
      ));
      actors.push(continuousWalk(
        actor('businessman', 3.92, 6.45, [-0.10, 0.99], { expr: 'smile', back: true }),
        lt, [3.92, 6.45], [3.85, 8.35], 10.1, 19.9
      ));
    }

    // Upper window LIGHTNING FLASH + DETAILED CLEO SUCCUBUS SILHOUETTE at lt = 26.2s (t = 161.2s)!
    const flash = pulse(lt, 26.12, 26.25, 26.75, 27.10);
    if (flash > 0.02) {
      extras.push(l => drawWindowSuccubusSilhouette(l, flash));
    }

    // Minutes later (lt = 31.2..45.0s): Cleo exits ホテル月見 ALONE, facing forward radiant & full of life!
    if (lt >= 31.2) {
      actors.push(continuousWalk(
        actor('cleo', 3.45, 8.25, [0.62, -0.78], { expr: 'smile', aura: true }),
        lt, [3.45, 8.25], [6.25, 5.85], 31.4, 41.8
      ));
    }

    // Continuous rainstorm + lightning flash overlay
    const rainPower = lt >= 18.0 ? 1.35 : 0.78;
    fx.push(c => drawRainFX(c, t, rainPower, flash));
  }

  return { actors, extras, fx, chairPulled, boInBed };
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
  const bx = W - 432, by = 40, bw = 392, bh = 56;
  rect(c, bx, by, bw, bh, 14, 'rgba(18,13,28,0.84)');
  c.save();
  c.strokeStyle = '#f472b6';
  c.lineWidth = 2.5;
  c.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
  c.restore();
  drawHeart(c, bx + 32, by + 28, 12, '#f43f5e', 'rgba(244,63,94,0.5)');
  text(c, '魅了耐性：98%', bx + 58, by + 36, 22, '#fbcfe8', 'left', 800);
}

const SPEAKER_COLS = { vo: '#fff6e8', bo: '#ffe29e', dylan: '#fca5a5', boy2: '#fdba74' };
const SPEAKER_LABELS = { bo: 'BO', dylan: 'DYLAN', boy2: 'BOY' };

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

  const { actors, extras, fx, chairPulled, boInBed } = stageFor(bi, lt, dur, t, kind);
  let focusActor = null;
  if (CLOSE_TARGETS.has(target)) {
    const midLt = Math.min(dur - .05, (cutStart + cutEnd) * .5);
    const midActors = stageFor(bi, midLt, dur, beat.start + midLt, kind).actors;
    focusActor = midActors.find(a => a.name === target) ?? actors.find(a => a.name === target) ?? null;
  }
  const cam = getCamera(kind, target, focusActor);
  const isNightmareShadow = (bi === 3 && target === 'bo' && kind === 'dream');
  const zScale = isNightmareShadow
    ? (1 + .24 * ease(cutU))
    : (isFastZoom ? (1 + .13 * cue(lt - cutStart, 0, .45) + .05 * ease(cutU)) : (isZoom ? (1 + .11 * ease(cutU)) : 1));

  c.save();
  if (zScale > 1.0001) {
    c.translate(W * .5, H * .48);
    c.scale(zScale, zScale);
    c.translate(-W * .5, -H * .48);
  }
  scenery(c, kind, cam, (k, cm) => buildSet(k, cm, kind));
  const l = layer(c, cam);
  dynamicProps(l, kind, { chairPulled, boInBed });
  for (const ex of extras) ex(l);
  const light = lightFor(kind);
  const activeLine = beat.lines.find(ln => t >= ln.at && t <= ln.end);
  for (const a of actors) {
    const isSpeaker = Boolean(activeLine && (activeLine.by === a.name || (activeLine.by === 'boy2' && a.name === 'stu5')));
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
  // Keep HARD CUT on Nightmare wake-up (no dip!)
  const isWakeCut = (bi === 3 && Math.abs(lt - 31.4) < 0.25);
  if (!isWakeCut) {
    if (roomOf(prevShot) !== kind && (lt - cutStart) < .16) dip = Math.max(dip, 1 - (lt - cutStart) / .16);
    if (roomOf(nextShot) !== kind && (cutEnd - lt) < .16)   dip = Math.max(dip, 1 - (cutEnd - lt) / .16);
  }
  if (dip > 0.01) rect(c, 0, 0, W, H, 0, `rgba(14,11,22,${dip * .55})`);

  if (t < .35) rect(c, 0, 0, W, H, 0, `rgba(12,10,20,${1 - t / .35})`);
  else if (t > TOTAL - .65) rect(c, 0, 0, W, H, 0, `rgba(12,10,20,${Math.min(1, (t - (TOTAL - .65)) / .65)})`);

  c.restore();
}
