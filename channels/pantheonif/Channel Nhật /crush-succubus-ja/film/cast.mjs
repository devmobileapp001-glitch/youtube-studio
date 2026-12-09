// Approved 2D PantheonIF character rig + Crush Succubus custom designs:
// - CLEO_ALLURE_NORMAL (velvet-black off-shoulder top, purple-gem choker, wine-burgundy pleated skirt via drawSkirt, dark stockings, passive allure aura)
// - BO_SUCCUBUS (approved BO + BO_HEIRLOOM_PENDANT 8-point silver starburst crest on chest)
// - EYE_HEART overlay, BO_BLUSH_NORMAL, teacher glasses slide, janitor mop, basketball hero dive/KO!
import {
  BO, CLEO, MAX, TANNER, DIVERSE_CAST,
  setCanvas, person, personBody, crispRim, walkPose, walkArms, breathe, blinkWave, crowdAct, ell, rr, drawSkirt,
} from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';
import { W, H as SCREEN_H, clamp, cue, lerp, mixPoint, shadow, drawHeart, glow, oval } from './world.mjs';

// 1. BO with Silver Sunburst Heirloom Pendant (BO_HEIRLOOM_PENDANT)
// Synced with updated BO.deco side-profile geometry: drapes diagonally from collar/neck onto the front chest edge in side profile!
const REN = {
  ...BO,
  hair: 'parted',
  hairCol: '#272532',
  torso: '#303e57',
  torsoDark: '#202b40',
  sleeve: '#303e57',
  cuff: '#263347',
  collar: '#eff1e8',
  pants: '#42434e',
  pantsDark: '#272934',
  deco: (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    traceTorso(c);
    c.clip();
    const x = cx + f * tw * .38;
    c.fillStyle = '#eaece6';
    c.beginPath();
    c.moveTo(x - .14 * H, top);
    c.lineTo(x + .14 * H, top);
    c.lineTo(x, top + .23 * H);
    c.fill();
    c.fillStyle = '#9c414b';
    c.beginPath();
    c.moveTo(x - .026 * H, top + .065 * H);
    c.lineTo(x + .025 * H, top + .065 * H);
    c.lineTo(x + .035 * H, top + .175 * H);
    c.lineTo(x, top + .222 * H);
    c.lineTo(x - .036 * H, top + .175 * H);
    c.fill();
    for (const y of [top + .37 * H, hip - .12 * H]) {
      c.fillStyle = '#c2aa72';
      ell(c, x, y, .014 * H, .014 * H);
      c.fill();
    }
    c.restore();
  },
};

function makeBoWithPendant(pendantGlow = 0) {
  return {
    ...REN,
    deco: (c, cx, top, hip, tw, H, f, traceTorso, legs) => {
      REN.deco(c, cx, top, hip, tw, H, f, traceTorso, legs);
      const absT = Math.abs(f), dir = Math.sign(f) || 1;
      const px = cx + f * tw * lerp(.0, .42, absT);
      const py = top + .21 * H;
      const scX = lerp(1, .42, absT);
      c.save();
      if (traceTorso) { traceTorso(c); c.clip(); }
      c.strokeStyle = '#d8dce6';
      c.lineWidth = Math.max(1.2, .016 * H);
      c.beginPath();
      if (absT > .62) {
        // Side profile: chain drapes naturally diagonally from base of neck down to front chest medallion (NO looping up to outer shoulder!)
        const neckX = cx + dir * .02 * H;
        c.moveTo(neckX - dir * .04 * H, top + .005 * H);
        c.quadraticCurveTo(lerp(neckX, px, .55), py - .02 * H, px, py);
        c.moveTo(neckX + dir * .09 * H, top + .010 * H);
        c.quadraticCurveTo(lerp(neckX + dir * .09 * H, px, .60), py - .04 * H, px, py);
      } else {
        // Front / 3/4 view: symmetrical U-drape from left & right collar edges down to center chest medallion
        const xL = cx - .14 * H * lerp(1, .55, absT) + f * tw * .18;
        const xR = cx + .14 * H * lerp(1, .55, absT) + f * tw * .18;
        c.moveTo(xL, top + .015 * H);
        c.quadraticCurveTo(px, py + .035 * H, xR, top + .015 * H);
      }
      c.stroke();
      // Subtle glow if pulse/burst active
      if (pendantGlow > 0.02) {
        const g = c.createRadialGradient(px, py, 0, px, py, .28 * H * (0.6 + pendantGlow));
        g.addColorStop(0, `rgba(255,248,200,${Math.min(0.95, pendantGlow)})`);
        g.addColorStop(.45, `rgba(255,213,79,${Math.min(0.65, pendantGlow * .6)})`);
        g.addColorStop(1, 'transparent');
        c.fillStyle = g;
        ell(c, px, py, .28 * H, .28 * H);
        c.fill();
      }
      // Perspective-foreshortened silver circular medallion + 8-point starburst + warm ivory center gem
      c.save();
      c.translate(px, py);
      c.scale(scX, 1);
      c.fillStyle = '#d8dce6';
      ell(c, 0, 0, .048 * H, .048 * H);
      c.fill();
      c.strokeStyle = '#ffffff';
      c.lineWidth = Math.max(1, .010 * H);
      c.stroke();
      c.strokeStyle = '#8b94a8';
      c.lineWidth = Math.max(0.8, .008 * H);
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 4;
        c.beginPath();
        c.moveTo(-Math.cos(a) * .035 * H, -Math.sin(a) * .035 * H);
        c.lineTo( Math.cos(a) * .035 * H,  Math.sin(a) * .035 * H);
        c.stroke();
      }
      c.fillStyle = '#fff6d6';
      ell(c, 0, 0, .016 * H, .016 * H);
      c.fill();
      c.restore();
      c.restore();
    },
  };
}

// 2. CLEO_ALLURE_NORMAL (per thiet-ke-nhan-vat-va-hieu-ung.md)
// Velvet-black off-shoulder/V-neck top, black choker with purple gem, wine-burgundy pleated A-line skirt (drawSkirt),
// sheer dark over-the-knee stockings, burgundy low-heel shoes, jet-black wavy hair with burgundy tint & silver clip.
const CLEO_ALLURE_NORMAL = {
  ...CLEO,
  torso: '#514859',
  torsoDark: '#302a38',
  sleeve: '#514859',
  cuff: '#3d2438',
  collar: '#18141f',
  hair: 'bob',
  hairCol: '#282126',
  clipCol: '#e5e7eb',
  pants: '#282032',
  pantsDark: '#1b1524',
  pantsLight: '#493c58',
  legShade: {
    near: ['#261e30', '#3d314b', '#1b1523'],
    far:  ['#1d1726', '#2e253b', '#14101c'],
  },
  shoe: '#362c35',
  soleCol: '#2b0711',
  torsoWidth: ({ tw = .55 }) => Math.max(tw, .68),
  deco: (c, cx, top, hip, tw, H, f, traceTorso, legs) => {
    // 1. Inside torso clip: off-shoulder skin/collarbone V-neck + velvet sheen + choker + waist accent
    c.save();
    traceTorso(c);
    c.clip();
    const shift = f * .04 * H;
    // Simple blouse front beneath the knit cardigan and a burgundy bow.
    c.fillStyle = '#efe6df';
    c.beginPath();
    c.moveTo(cx + shift - tw * .32, top);
    c.lineTo(cx + shift + tw * .32, top);
    c.lineTo(cx + shift + tw * .12, hip - .17 * H);
    c.lineTo(cx + shift - tw * .12, hip - .17 * H);
    c.closePath();
    c.fill();
    const bx = cx + shift;
    const by = top + .13 * H;
    c.fillStyle = '#8e384e';
    c.beginPath();
    c.moveTo(bx - .115 * H, by - .045 * H);
    c.lineTo(bx, by);
    c.lineTo(bx + .115 * H, by - .045 * H);
    c.lineTo(bx + .108 * H, by + .055 * H);
    c.lineTo(bx, by + .022 * H);
    c.lineTo(bx - .108 * H, by + .055 * H);
    c.closePath();
    c.fill();
    ell(c, bx, by + .006 * H, .025 * H, .019 * H);
    c.fill();
    // Waistline dark velvet band + tiny silver clasp
    c.fillStyle = '#2d1222';
    c.fillRect(cx - tw * .6, hip - .18 * H, tw * 1.2, .065 * H);
    c.fillStyle = '#e5e7eb';
    ell(c, cx + shift, hip - .148 * H, .024 * H, .024 * H);
    c.fill();
    c.restore();

    // 2. Wine-burgundy pleated A-line skirt (strictly via drawSkirt so it wraps knees when sitting!)
    drawSkirt(c, cx, hip, tw, H, f, legs, {
      fill: '#39465e',
      pleatCol: 'rgba(16,26,45,0.65)',
      sheen: 'rgba(244,114,182,0.16)',
      flare: .82,
    });
  },
  backDeco: (c, cx, _top, hip, tw, H, f, _traceTorso, legs) => {
    c.fillStyle = '#2d1222';
    c.fillRect(cx - tw * .6, hip - .18 * H, tw * 1.2, .065 * H);
    drawSkirt(c, cx, hip, tw, H, f, legs, {
      fill: '#39465e',
      pleatCol: 'rgba(16,26,45,0.65)',
      sheen: 'rgba(244,114,182,0.16)',
      flare: .82,
    });
  },
};

// 3. CLEO_SUCCUBUS_DARK (Full Dark Succubus form per thiet-ke-nhan-vat-va-hieu-ung.md!)
// Pitch-black silhouette head & body with neon-purple rim-light, Gothic black asymmetrical corset dress,
// glowing purple crystal pendant on neckline, dark knee-high boots, glowing violet eyes!
const CLEO_SUCCUBUS_DARK = {
  ...CLEO_ALLURE_NORMAL,
  headPalette: ['#1a1026', '#0c0614', '#07030d'],
  faceInk: '#f0abfc',
  torso: '#100818',
  torsoDark: '#07030c',
  sleeve: '#100818',
  cuff: '#a21caf',
  collar: '#0a0510',
  hairCol: '#090410',
  clipCol: '#e879f9',
  pants: '#0b0512',
  pantsDark: '#06020a',
  pantsLight: '#2e1645',
  legShade: {
    near: ['#0e0717', '#241236', '#07030c'],
    far:  ['#090410', '#180b26', '#040107'],
  },
  shoe: '#1a0a26',
  soleCol: '#07020c',
  deco: (c, cx, top, hip, tw, H, f, traceTorso, legs) => {
    c.save();
    traceTorso(c);
    c.clip();
    const shift = f * .04 * H;
    // Gothic corset neon-violet lacing & V-neckline trim
    c.strokeStyle = '#d946ef';
    c.lineWidth = Math.max(1.4, .018 * H);
    c.beginPath();
    c.moveTo(cx - tw * .42, top + .14 * H);
    c.lineTo(cx + shift, top + .38 * H);
    c.lineTo(cx + tw * .42, top + .14 * H);
    c.stroke();
    // Glowing purple crystal pendant at center chest!
    const px = cx + shift, py = top + .22 * H;
    const g = c.createRadialGradient(px, py, 0, px, py, .18 * H);
    g.addColorStop(0, 'rgba(240,171,252,0.95)');
    g.addColorStop(.5, 'rgba(192,38,211,0.55)');
    g.addColorStop(1, 'transparent');
    c.fillStyle = g;
    ell(c, px, py, .18 * H, .18 * H);
    c.fill();
    c.fillStyle = '#fae8ff';
    c.beginPath();
    c.moveTo(px, py - .052 * H);
    c.lineTo(px + .035 * H, py);
    c.lineTo(px, py + .062 * H);
    c.lineTo(px - .035 * H, py);
    c.closePath();
    c.fill();
    // Corset waist belt with violet highlight
    c.fillStyle = '#2e1042';
    c.fillRect(cx - tw * .6, hip - .18 * H, tw * 1.2, .075 * H);
    c.strokeStyle = '#e879f9';
    c.lineWidth = Math.max(1, .012 * H);
    c.strokeRect(cx - tw * .5, hip - .18 * H, tw, .075 * H);
    c.restore();

    // Flowing Gothic black asymmetrical flared skirt with subtle magenta sheen
    drawSkirt(c, cx, hip, tw, H, f, legs, {
      fill: '#0e0618',
      pleatCol: 'rgba(192,132,252,0.28)',
      sheen: 'rgba(217,70,239,0.22)',
      flare: .94,
    });
  },
  backDeco: (c, cx, _top, hip, tw, H, f, _traceTorso, legs) => {
    c.fillStyle = '#2e1042';
    c.fillRect(cx - tw * .6, hip - .18 * H, tw * 1.2, .075 * H);
    drawSkirt(c, cx, hip, tw, H, f, legs, {
      fill: '#0e0618',
      pleatCol: 'rgba(192,132,252,0.28)',
      sheen: 'rgba(217,70,239,0.22)',
      flare: .94,
    });
  },
};

// Cast registry (all using approved PantheonIF 2D presets)
const people = {
  bo:        [REN, .515, 12],
  cleo:      [CLEO_ALLURE_NORMAL, .512, 23],
  max:       [MAX, .512, 37],
  dylan:     [TANNER, .515, 48],
  heroBoy:   [{ ...DIVERSE_CAST.TEE_ORANGE, hair: 'parted', hairCol: '#4a3224', torso: '#d96b38', torsoDark: '#a64b22' }, .505, 53],
  teacher:   [{ ...DIVERSE_CAST.DAD, hair: 'parted', hairCol: '#4b4452', glasses: 'rect', glassesCol: '#e8d29e', torso: '#46546b', torsoDark: '#303b4d', sleeve: '#46546b' }, .522, 61],
  janitor:   [{ ...DIVERSE_CAST.GRANDMA, hair: 'bun', hairCol: '#594842', torso: '#4d7c8a', torsoDark: '#375c68', sleeve: '#4d7c8a', collar: '#dce6ea' }, .488, 67],
  stu1:      [DIVERSE_CAST.COMMUTER, .492, 103],
  stu2:      [DIVERSE_CAST.TRAVELER, .486, 117],
  stu3:      [DIVERSE_CAST.TEE_TEAL, .495, 131],
  stu4:      [DIVERSE_CAST.TEE_PURPLE_GYM, .488, 149],
  stu5:      [DIVERSE_CAST.BUSKER, .500, 163],
  stu6:      [DIVERSE_CAST.TEE_GREY_GYM, .494, 179],
  stu7:      [{ ...DIVERSE_CAST.AGENT, glasses: null, torso: '#7b4e63', torsoDark: '#583446', sleeve: '#7b4e63', hair: 'bob', hairCol: '#38252c' }, .486, 193],
  stu8:      [{ ...DIVERSE_CAST.TEE_ORANGE, torso: '#4b6fa8', torsoDark: '#355180', hair: 'afro', hairCol: '#2d201c' }, .498, 211],
  stu9:      [{ ...DIVERSE_CAST.COMMUTER, torso: '#688464', torsoDark: '#4a6147', sleeve: '#688464', hair: 'bun', hairCol: '#4a2f22' }, .485, 227],
  stu10:     [{ ...DIVERSE_CAST.TRAVELER, torso: '#9e5d56', torsoDark: '#73403b', sleeve: '#9e5d56', hair: 'parted', hairCol: '#2e2420' }, .496, 241],
  stu11:     [DIVERSE_CAST.GROUND_CREW, .502, 257],
  stu12:     [{ ...DIVERSE_CAST.TEE_TEAL, torso: '#8a6b9e', torsoDark: '#634a73', hair: 'puffs', hairCol: '#2a1c19' }, .484, 271],
  stu13:     [{ ...DIVERSE_CAST.COMMUTER, torso: '#b86b52', torsoDark: '#874c39', sleeve: '#b86b52', hair: 'parted', hairCol: '#3d281f' }, .496, 283],
  stu14:     [{ ...DIVERSE_CAST.TRAVELER, torso: '#4f7a8a', torsoDark: '#365866', sleeve: '#4f7a8a', hair: 'bob', hairCol: '#241e26' }, .488, 293],
  stu15:     [{ ...DIVERSE_CAST.TEE_ORANGE, torso: '#5b8a6b', torsoDark: '#3f634c', hair: 'afro', hairCol: '#38251e' }, .500, 307],
  stu16:     [{ ...DIVERSE_CAST.TEE_PURPLE_GYM, torso: '#a85a73', torsoDark: '#7a3d52', hair: 'bun', hairCol: '#4a2d25' }, .485, 317],
  stu17:     [{ ...DIVERSE_CAST.BUSKER, torso: '#52658c', torsoDark: '#394866', sleeve: '#52658c', hair: 'parted', hairCol: '#2e221e' }, .498, 331],
  stu18:     [{ ...DIVERSE_CAST.TEE_GREY_GYM, torso: '#c4934d', torsoDark: '#916a33', hair: 'puffs', hairCol: '#2b1e1b' }, .490, 347],
  businessman: [{ ...DIVERSE_CAST.DAD, hair: 'parted', hairCol: '#2b2429', glasses: null, torso: '#262b38', torsoDark: '#171b24', sleeve: '#262b38', collar: '#f4f1ec', pants: '#1f232e', pantsDark: '#14171f', shoe: '#18181b' }, .535, 367],
  mom:       [{ ...DIVERSE_CAST.AGENT, glasses: null, hair: 'bun', hairCol: '#4a3228', torso: '#b06458', torsoDark: '#7d4138', sleeve: '#b06458', collar: '#fdf4e7', pants: '#3b4252', pantsDark: '#262b36' }, .505, 383],
  june:      [{ ...DIVERSE_CAST.TRAVELER, hair: 'puffs', hairCol: '#38241d', torso: '#eab308', torsoDark: '#b45309', sleeve: '#eab308', pants: '#3b82f6', pantsDark: '#1d4ed8' }, .425, 397],
  okafor:    [{ ...DIVERSE_CAST.DAD, hair: 'short', hairCol: '#262228', glasses: 'round', glassesCol: '#e5c17b', torso: '#5c4636', torsoDark: '#3d2e23', sleeve: '#5c4636', collar: '#f8f4ec', pants: '#2f2c2a', pantsDark: '#1c1a19' }, .528, 409],
};

export const actor = (name, x, z, dir, props = {}) => ({ name, x, z, dir, ...props });

export function turnDir(fromDir, toDir, t, t0, t1) {
  const u = cue(t, t0, t1);
  const dx = lerp(fromDir[0], toDir[0], u);
  const dz = lerp(fromDir[1], toDir[1], u);
  const n = Math.hypot(dx, dz) || 1;
  return [dx / n, dz / n];
}

export const ARM = {
  idle:       [.03,  -1.56, .06, .06],
  relaxedFar: [.02,  -1.56, .06, .06],
  seated:     [.18,  -1.08, .08, .08],
  seatedFar:  [.12,  -1.18, .08, .08],
  point:      [.96,   .18,  .08, .08],
  hold:       [.34,  -.46,  .08, .09],
  books:      [.36,   .10,  .08, .08],
  readBook:   [.50,   .42,  .08, .08],
  cup:        [.44,   .22,  .08, .08],
  reach:      [.68,  -.08,  .08, .09],
  chest:      [.28,  -.92,  .08, .08],
  think:      [.52,   .82,  .08, .08],
  phone:      [.52,   .48,  .08, .08],
  wave:       [1.26,  .58,  .09, .08],
  explain:    [.38,  -.12,  .08, .08],
  hips:       [-.22, -.88,  .08, .08],
  cross:      [.22,  -1.18, .08, .08],
  shock:      [.74,   .88,  .08, .08],
  dive:       [1.45,  .45,  .08, .08],
  chinRest:   [.46,   .92,  .08, .08],
};

// Clearly readable everyday school props (anchored at hand.grip & scaled so they read crisply even in wide shots!)
export function propUmbrella(k, gx, gy, H) {
  k.save();
  // Sleek metallic umbrella shaft rising from Bo's fist cleanly above his head
  const shaftTopY = gy - 1.78 * H;
  const canopyBaseY = gy - 1.32 * H;
  const rx = 1.28 * H;
  // Curved J-handle below fist
  k.strokeStyle = '#334155';
  k.lineWidth = Math.max(2.2, .052 * H);
  k.lineCap = 'round';
  k.beginPath();
  k.moveTo(gx, gy - .02 * H);
  k.lineTo(gx, gy + .18 * H);
  k.arc(gx - .08 * H, gy + .18 * H, .08 * H, 0, Math.PI, false);
  k.stroke();
  // Metallic shaft
  k.strokeStyle = '#cbd5e1';
  k.lineWidth = Math.max(1.8, .036 * H);
  k.beginPath();
  k.moveTo(gx, gy);
  k.lineTo(gx, shaftTopY - .14 * H);
  k.stroke();
  // Umbrella canopy dome (dark slate-navy with wet rain sheen & 4 scalloped ribs)
  const domeG = k.createLinearGradient(gx - rx, shaftTopY, gx + rx, canopyBaseY);
  domeG.addColorStop(0, '#334155');
  domeG.addColorStop(.45, '#1e293b');
  domeG.addColorStop(1, '#0f172a');
  k.fillStyle = domeG;
  k.beginPath();
  k.moveTo(gx - rx, canopyBaseY);
  k.quadraticCurveTo(gx - rx * .85, shaftTopY - .05 * H, gx, shaftTopY);
  k.quadraticCurveTo(gx + rx * .85, shaftTopY - .05 * H, gx + rx, canopyBaseY);
  // 4 clean scalloped arches along the bottom rim
  const seg = (rx * 2) / 4;
  for (let i = 3; i >= 0; i--) {
    const x1 = gx - rx + i * seg;
    const x2 = x1 + seg;
    k.quadraticCurveTo((x1 + x2) * .5, canopyBaseY - .12 * H, x1, canopyBaseY);
  }
  k.closePath();
  k.fill();
  k.strokeStyle = 'rgba(148,163,184,0.65)';
  k.lineWidth = Math.max(1.4, .022 * H);
  k.stroke();
  // Curved panel rib lines radiating from top ferrule
  k.strokeStyle = 'rgba(148,163,184,0.42)';
  k.lineWidth = Math.max(1.1, .016 * H);
  for (const frac of [-0.5, 0, 0.5]) {
    k.beginPath();
    k.moveTo(gx, shaftTopY);
    k.quadraticCurveTo(gx + frac * rx * .85, shaftTopY + .18 * H, gx + frac * rx, canopyBaseY);
    k.stroke();
  }
  // Subtle wet sky reflection highlight on upper-left dome
  k.fillStyle = 'rgba(186,230,253,0.16)';
  k.beginPath();
  k.ellipse(gx - rx * .36, shaftTopY + .20 * H, rx * .32, .085 * H, -0.32, 0, Math.PI * 2);
  k.fill();
  // Top silver ferrule tip
  k.fillStyle = '#e2e8f0';
  k.fillRect(gx - .022 * H, shaftTopY - .16 * H, .044 * H, .16 * H);
  k.restore();
}

export function propSmartphone(k, gx, gy, H) {
  k.save();
  const w = .26 * H, h = .44 * H;
  // Soft cyan screen glow
  const g = k.createRadialGradient(gx, gy - h * .38, 0, gx, gy - h * .38, .42 * H);
  g.addColorStop(0, 'rgba(125,211,252,0.42)');
  g.addColorStop(1, 'transparent');
  k.fillStyle = g;
  ell(k, gx, gy - h * .38, .42 * H, .42 * H);
  k.fill();
  // Phone body + bright silver border
  rr(k, gx - w * .5, gy - h * .82, w, h, .045 * H);
  k.fillStyle = '#0f172a';
  k.fill();
  k.strokeStyle = '#cbd5e1';
  k.lineWidth = Math.max(1.4, .022 * H);
  k.stroke();
  // Glowing screen + chat UI lines
  rr(k, gx - w * .40, gy - h * .73, w * .80, h * .80, .024 * H);
  k.fillStyle = '#bae6fd';
  k.fill();
  k.fillStyle = '#3b82f6';
  k.fillRect(gx - w * .30, gy - h * .62, w * .52, h * .12);
  k.fillStyle = '#ffffff';
  k.fillRect(gx - w * .18, gy - h * .44, w * .48, h * .11);
  k.fillStyle = '#38bdf8';
  k.fillRect(gx - w * .30, gy - h * .26, w * .44, h * .10);
  k.restore();
}

function propBookStack(k, gx, gy, H, f = 1) {
  k.save();
  const w = .58 * H, bh = .135 * H;
  const bx = gx - w * .52 + f * .04 * H;
  const books = [
    { dy: 0,           cover: '#2563eb', pages: '#f8fafc', band: '#93c5fd' },
    { dy: -bh * 1.06,  cover: '#dc2626', pages: '#fefce8', band: '#fca5a5' },
    { dy: -bh * 2.12,  cover: '#d97706', pages: '#fffbeb', band: '#fde68a' },
  ];
  for (const b of books) {
    rr(k, bx, gy + b.dy - bh * .6, w, bh, .022 * H);
    k.fillStyle = b.cover;
    k.fill();
    // Crisp white page block along front edge
    k.fillStyle = b.pages;
    k.fillRect(bx + .05 * H, gy + b.dy - bh * .42, w - .10 * H, bh * .64);
    // Spine highlight
    k.fillStyle = b.band;
    k.fillRect(bx + .015 * H, gy + b.dy - bh * .55, .04 * H, bh * .90);
  }
  k.restore();
}

function propOpenBook(k, gx, gy, H) {
  k.save();
  const hw = .34 * H, hh = .40 * H;
  const by = gy - hh * .55;
  // Colored hard back cover (V-open)
  k.fillStyle = '#4f46e5';
  k.beginPath();
  k.moveTo(gx - hw * 1.08, by - hh * .06);
  k.lineTo(gx, by + hh * .10);
  k.lineTo(gx + hw * 1.08, by - hh * .06);
  k.lineTo(gx + hw * 1.04, by + hh * .96);
  k.lineTo(gx, by + hh * 1.08);
  k.lineTo(gx - hw * 1.04, by + hh * .96);
  k.closePath();
  k.fill();
  // Left & right cream pages
  k.fillStyle = '#fffbeb';
  k.beginPath();
  k.moveTo(gx - hw * .96, by);
  k.lineTo(gx - .015 * H, by + hh * .12);
  k.lineTo(gx - .015 * H, by + hh * .96);
  k.lineTo(gx - hw * .92, by + hh * .86);
  k.closePath();
  k.fill();
  k.beginPath();
  k.moveTo(gx + hw * .96, by);
  k.lineTo(gx + .015 * H, by + hh * .12);
  k.lineTo(gx + .015 * H, by + hh * .96);
  k.lineTo(gx + hw * .92, by + hh * .86);
  k.closePath();
  k.fill();
  // Text lines on both pages
  k.strokeStyle = '#64748b';
  k.lineWidth = Math.max(1.2, .018 * H);
  for (let row = 0; row < 4; row++) {
    const ry = by + hh * (.26 + row * .16);
    k.beginPath(); k.moveTo(gx - hw * .78, ry - hh * .04); k.lineTo(gx - hw * .18, ry + hh * .04); k.stroke();
    k.beginPath(); k.moveTo(gx + hw * .18, ry + hh * .04); k.lineTo(gx + hw * .78, ry - hh * .04); k.stroke();
  }
  k.restore();
}

function propDrinkCup(k, gx, gy, H) {
  k.save();
  const w = .25 * H, h = .38 * H;
  // Tall red straw
  k.strokeStyle = '#ef4444';
  k.lineWidth = Math.max(2, .030 * H);
  k.lineCap = 'round';
  k.beginPath();
  k.moveTo(gx + .01 * H, gy - h * .82);
  k.lineTo(gx + .07 * H, gy - h * 1.42);
  k.stroke();
  // Cup body
  k.fillStyle = '#f8fafc';
  k.beginPath();
  k.moveTo(gx - w * .54, gy - h * .76);
  k.lineTo(gx + w * .54, gy - h * .76);
  k.lineTo(gx + w * .38, gy + h * .28);
  k.lineTo(gx - w * .38, gy + h * .28);
  k.closePath();
  k.fill();
  // Caramel drink sleeve band
  k.fillStyle = '#d97706';
  k.fillRect(gx - w * .46, gy - h * .38, w * .92, h * .36);
  // Lid
  rr(k, gx - w * .60, gy - h * .90, w * 1.20, h * .18, .03 * H);
  k.fillStyle = '#cbd5e1';
  k.fill();
  k.restore();
}

function right(dir) { return [dir[1], -dir[0]]; }
function off(p, dir, f, r) {
  const s = right(dir);
  return [p[0] + f * dir[0] + r * s[0], p[1], p[2] + f * dir[1] + r * s[1]];
}
function basis(v) { const n = Math.hypot(...v); return v.map(x => x / (n || 1)); }

function poseOnChair(a, hip, h) {
  const dir = a.dir, spread = (a.name === 'cleo' ? .115 : .152) * h;
  const limb = ((people[a.name][0].legL ?? 1.31) + .026) * h * .5;
  return [-1, 1].map(sign => {
    // Hip rests securely on top of seat cushion (hip[1]), thigh extends forward slightly downward to knee, shin drops cleanly to floor!
    const joint = off([hip[0], hip[1] + .02, hip[2]], dir, -.02, spread * sign);
    const knee = off(joint, dir, limb * .94, 0);
    knee[1] = Math.max(.26, hip[1] - .055);
    const ankle = off(knee, dir, .045 + (sign > 0 ? .02 : 0), .018 * sign);
    ankle[1] = .065 * h;
    return { joint, knee, ankle };
  });
}

export function walk(a, t, from, to, t0, t1, { backward = false, run = false, slow = false } = {}) {
  const direction = basis([to[0] - from[0], to[1] - from[1]]);
  const path = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const spd = run ? 2.6 : (slow ? 0.92 : 1.32);
  const naturalDur = Math.max(1.0, Math.min(t1 - t0, path / spd));
  const endT = t0 + naturalDur;
  const norm = clamp((t - t0) / naturalDur);
  const p = norm - .30 * Math.sin(2 * Math.PI * norm) / (Math.PI * 2);
  const moving = norm > .01 && norm < .99 ? Math.sin(Math.PI * norm) ** .35 : 0;
  const amp = run ? 1.28 : (slow ? 0.80 : 0.96);
  // Zero foot-sliding: lock step phase strictly to ACTUAL distance traveled (stride = 0.42m * amp per π rad)!
  const distTraveled = p * path;
  const phase = (distTraveled / Math.max(0.24, 0.42 * amp)) * Math.PI;
  const dir = backward ? direction.map(x => -x) : direction;
  const prepare = cue(norm, 0, .08);
  const finish = cue(norm, .90, 1);
  const body = basis(dir.map((x, i) => lerp(lerp(a.dir[i], x, prepare), a.dir[i], finish)));
  return {
    ...a,
    x: lerp(from[0], to[0], p),
    z: lerp(from[1], to[1], p),
    dir: body,
    walking: moving > .03 && t < endT,
    running: Boolean(run && moving > .03 && t < endT),
    phase,
    swing: moving * amp,
  };
}

// Smooth nonstop linear walk / athletic sprint across a scene (ZERO foot-sliding: phase locked to true stride!)
export function continuousWalk(a, t, from, to, t0, t1, { run = false, cadence = null } = {}) {
  const direction = basis([to[0] - from[0], to[1] - from[1]]);
  const path = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const span = Math.max(0.1, t1 - t0);
  const norm = clamp((t - t0) / span);
  const speed = path / span;
  const distTraveled = norm * path;
  const amp = run ? 1.32 : Math.min(1.04, Math.max(0.72, speed * 0.72));
  // Lock step phase to exact foot-contact stride (0.42m * amp per half-cycle π) so feet NEVER skate!
  const phase = cadence ? (distTraveled * cadence) : ((distTraveled / Math.max(0.24, 0.42 * amp)) * Math.PI);
  const moving = (t >= t0 && t <= t1) ? 1 : 0;
  return {
    ...a,
    x: lerp(from[0], to[0], norm),
    z: lerp(from[1], to[1], norm),
    dir: direction,
    walking: moving > 0,
    running: Boolean(run && moving > 0),
    phase,
    swing: moving * amp,
  };
}

// Living crowd member: behaves naturally (chatting with partner, walking past, phone, waiting)
// UNTIL Cleo walks close -> reacts with heart eyes -> optionally turns & follows Cleo!
export function livingCrowd(name, x0, z0, initDir, t, seed = 1, {
  role = 'chat',
  strollTo = null,
  strollSpan = [0, 12],
  cleoPos = null,
  cleoSpeed = 0.8,
  reactDist = 0.75,
  getsHearts = true,
  followCleo = false,
  followDelay = 0.75,
  followSpeed = 0.72,
  seat = null,
  prop = undefined,
} = {}) {
  // 1. Natural pre-Cleo position & pose
  let curX = x0, curZ = z0, curDir = initDir, isWalking = false, phase = 0, swing = 0;
  if (strollTo && !seat) {
    const s0 = strollSpan[0], s1 = strollSpan[1];
    const u = clamp((t - s0) / Math.max(0.1, s1 - s0));
    curX = lerp(x0, strollTo[0], u);
    curZ = lerp(z0, strollTo[1], u);
    const ddx = strollTo[0] - x0, ddz = strollTo[1] - z0;
    const dist = Math.hypot(ddx, ddz);
    if (dist > 0.05) {
      curDir = [ddx / dist, ddz / dist];
      isWalking = u > 0.005 && u < 0.995;
      phase = (u * dist) * 6.0;
      swing = isWalking ? 0.92 : 0;
    }
  }

  // 2. Determine exact moment Cleo enters their awareness (when Cleo's x passes curX - reactDist)
  let reacted = false, reactAge = 0;
  if (cleoPos) {
    const passed = cleoPos[0] >= curX - reactDist;
    if (passed) {
      reacted = true;
      reactAge = Math.max(0, (cleoPos[0] - (curX - reactDist)) / Math.max(0.25, cleoSpeed));
    }
  }

  const act = crowdAct(role, t, seed, { mood: 'calm', f: curDir[0] >= 0 ? 1 : -1 });

  // Assign rich, unmistakable school props: phone (looking at screen), open book (reading!), book stack (hugging textbooks), drink cup, or relaxed empty hands!
  let autoProp = prop;
  let propArm = null;
  let propDown = null;
  if (!autoProp) {
    if (seat) {
      // Seated library students hold an open book reading or check their phone!
      if (role === 'phone') {
        autoProp = propSmartphone;
        propArm = ARM.phone;
        propDown = 0.28;
      } else {
        autoProp = propOpenBook;
        propArm = ARM.readBook;
        propDown = 0.30;
      }
    } else if (role === 'phone') {
      autoProp = propSmartphone;
      propArm = ARM.phone;
      propDown = 0.30;
    } else if (seed % 4 === 0) {
      autoProp = propBookStack;
      propArm = ARM.books;
    } else if (seed % 4 === 1) {
      autoProp = propOpenBook;
      propArm = ARM.readBook;
      propDown = 0.28;
    } else if (seed % 4 === 2) {
      autoProp = propDrinkCup;
      propArm = ARM.cup;
    }
  }

  // 3. Before Cleo arrives: 100% natural behavior & relaxed arms!
  if (!reacted) {
    let natExpr = act.expr;
    let natTalking = false;
    let natDown = propDown ?? act.down;
    if (role === 'chat') {
      const cycle = Math.floor((t * 0.75 + seed * 0.9) % 4);
      if (cycle === 0) { natExpr = 'talk'; natTalking = true; }
      else if (cycle === 1) natExpr = 'smile';
      else if (cycle === 2) natExpr = seed % 2 ? 'laugh' : 'calm';
      else natExpr = 'happy';
    } else if (role === 'phone') {
      natExpr = (Math.floor(t * 0.4 + seed) % 2) ? 'smirk' : 'calm';
    } else {
      natExpr = (Math.floor(t * 0.5 + seed) % 3 === 0) ? 'smile' : 'calm';
    }

    let nearA = ARM.idle, farA = ARM.relaxedFar;
    if (autoProp) {
      nearA = propArm;
      farA = seat ? ARM.seatedFar : ARM.relaxedFar;
    } else if (seat) {
      nearA = ARM.seated;
      farA = ARM.seatedFar;
    } else if (natTalking) {
      nearA = ARM.explain;
      farA = ARM.relaxedFar;
    }

    return actor(name, curX, curZ, curDir, {
      seat,
      walking: isWalking,
      phase,
      swing,
      talking: natTalking,
      arm: nearA,
      farArm: farA,
      expr: natExpr,
      look: act.look * 0.40,
      down: natDown,
      blink: act.blink,
      prop: isWalking ? undefined : autoProp,
    });
  }

  // 4. After Cleo passes: smoothly track Cleo's exact (x, z) with head + heart eyes -> optionally follow her!
  const dx = cleoPos[0] - curX, dz = cleoPos[1] - curZ;
  const len = Math.hypot(dx, dz) || 1;
  const uTurn = cue(reactAge, 0, 0.35);
  let finalDir = basis([lerp(curDir[0], dx / len, uTurn), lerp(curDir[1], dz / len, uTurn)]);
  let finalX = curX, finalZ = curZ;
  let followWalk = false, followPhase = 0, followSwing = 0;

  if (followCleo && !seat && reactAge > followDelay) {
    const dtFollow = reactAge - followDelay;
    const safeSpeed = Math.min(followSpeed, cleoSpeed * 0.68);
    const travel = dtFollow * safeSpeed;
    const targetX = curX + travel;
    if (targetX > curX + 0.02) {
      finalX = targetX;
      finalDir = [1, Math.max(-0.25, Math.min(0.25, (cleoPos[1] - curZ) * 0.12))];
      followWalk = true;
      followPhase = (finalX - curX) * 6.0;
      followSwing = 0.94;
    }
  }

  // Continuous natural eye/head tracking angle toward Cleo (or sprinting Bo when getsHearts=false!)
  const trackDx = cleoPos[0] - finalX, trackDz = cleoPos[1] - finalZ;
  const trackYaw = Math.max(-0.82, Math.min(0.82, Math.atan2(trackDx, Math.max(0.55, Math.abs(trackDz))) * 0.78));
  const charmedExpr = getsHearts
    ? (reactAge < 0.55 ? 'gasp' : (seed % 3 === 0 ? 'happy' : 'smile'))
    : (reactAge < 3.6 ? (seed % 2 === 0 ? 'gasp' : 'shock') : 'worried');

  // Natural arms: keep holding prop if they had one, or lift one hand naturally in surprise/charm!
  let cNear = ARM.idle, cFar = ARM.relaxedFar;
  if (autoProp && !followWalk) {
    cNear = propArm;
    cFar = seat ? ARM.seatedFar : ARM.relaxedFar;
  } else if (seat) {
    cNear = ARM.seated;
    cFar = ARM.seatedFar;
  } else if (!followWalk && getsHearts && seed % 3 === 0) {
    cNear = ARM.chest;
    cFar = ARM.relaxedFar;
  } else if (!followWalk && !getsHearts && reactAge < 3.2 && seed % 2 === 0) {
    cNear = ARM.chest;
    cFar = ARM.relaxedFar;
  }

  return actor(name, finalX, finalZ, finalDir, {
    seat,
    walking: followWalk,
    phase: followPhase,
    swing: followSwing,
    arm: cNear,
    farArm: cFar,
    lockArm: !followWalk,
    expr: charmedExpr,
    heartEyes: getsHearts,
    heartAge: reactAge,
    forceYaw: trackYaw,
    look: trackYaw * 0.55,
    down: getsHearts ? -0.05 : 0.02,
    blink: getsHearts ? 0 : act.blink,
    prop: followWalk ? undefined : autoProp,
  });
}

// Individualized crowd member that reacts in a wave when Cleo walks past!
export function crowdMember(name, x, z, dir, t, seed = 1, {
  role = null, focus = null, mood = 'calm', seat = null,
  heartAt = null, cleoPos = null, prop = undefined,
} = {}) {
  const roles = ['chat', 'phone', 'wait', 'chat'];
  const chosenRole = role ?? roles[seed % roles.length];
  const act = crowdAct(chosenRole, t, seed, { mood, f: dir[0] >= 0 ? 1 : -1 });
  const charmed = heartAt !== null && t >= heartAt;
  let finalDir = dir;
  let look = focus ? Math.sign(focus[0] - x) * .35 : (act.look - .45);
  if (charmed && cleoPos) {
    const dx = cleoPos[0] - x, dz = cleoPos[1] - z;
    const len = Math.hypot(dx, dz) || 1;
    const u = cue(t, heartAt, heartAt + .45);
    finalDir = basis([lerp(dir[0], dx / len, u), lerp(dir[1], dz / len, u)]);
    look = Math.sign(dx) * .32;
  }
  return actor(name, x, z, finalDir, {
    seat,
    arm: seat ? ARM.seated : (charmed ? ARM.chest : act.armNear),
    farArm: seat ? [.18, -.86, .08, .09] : (charmed ? ARM.chest : act.armFar),
    lockArm: charmed,
    expr: charmed ? 'smile' : (act.expr === 'talk' ? 'smile' : act.expr),
    heartEyes: charmed,
    heartAge: charmed ? Math.max(0, t - heartAt) : 0,
    look,
    down: charmed ? -.04 : act.down,
    blink: charmed ? 0 : act.blink,
    prop,
  });
}

// Draw EYE_HEART overlay right over the character's EXACT eyes (100% synced with parts/head.js face geometry!)
function drawHeartEyesOverlay(g, cx, cy, R, yaw, down, t, age = 0) {
  const fx = cx + yaw * R * .38;
  const fy = cy + (down || 0) * R * .22;
  const beat = 1 + .12 * Math.sin(t * 7.5) + .16 * Math.exp(-age * 4.5);
  for (const sd of [-1, 1]) {
    const farAmt = clamp(-sd * yaw / .35);
    const sq = lerp(1, .70, farAmt), sp = lerp(1, .80, farAmt);
    const ex = fx + sd * R * .30 * sp;
    const ey = fy - R * .02;
    g.save();
    g.translate(ex, ey);
    g.scale(sq * beat, beat);
    drawHeart(g, 0, 0, R * .24, '#ff3b6b', 'rgba(255,59,107,0.72)');
    g.restore();
    // Rosy charmed blush right below each eye
    g.fillStyle = 'rgba(255,90,140,0.34)';
    ell(g, ex + sd * R * .04, ey + R * .25, R * .11 * sq, R * .055);
    g.fill();
  }
  // Floating mini hearts rising near head
  for (let i = 0; i < 2; i++) {
    const p = ((t * 0.8 + i * .5) % 1);
    const hx = cx + (i ? 1 : -1) * R * (.85 + p * .35);
    const hy = cy - R * (.55 + p * 1.15);
    g.save();
    g.globalAlpha = Math.sin(p * Math.PI) * .85;
    drawHeart(g, hx, hy, R * (.14 + i * .03), '#ff4f86', null);
    g.restore();
  }
}

// Draw EYE_RED_RAGE overlay (100% synced with parts/head.js exact eye centers!)
function drawRedEyesOverlay(g, cx, cy, R, yaw, down, t) {
  const fx = cx + yaw * R * .38;
  const fy = cy + (down || 0) * R * .22;
  const pulseR = 1 + .09 * Math.sin(t * 11.0);
  g.save();
  for (const sd of [-1, 1]) {
    const farAmt = clamp(-sd * yaw / .35);
    const sq = lerp(1, .70, farAmt), sp = lerp(1, .80, farAmt);
    const ex = fx + sd * R * .30 * sp;
    const ey = fy - R * .02;
    const rg = g.createRadialGradient(ex, ey, 0, ex, ey, R * .30 * pulseR);
    rg.addColorStop(0, 'rgba(255,30,30,0.88)');
    rg.addColorStop(.55, 'rgba(220,20,20,0.38)');
    rg.addColorStop(1, 'transparent');
    g.fillStyle = rg;
    ell(g, ex, ey, R * .30 * sq * pulseR, R * .30 * pulseR);
    g.fill();
    g.fillStyle = '#ff1e1e';
    ell(g, ex, ey, R * .175 * sq, R * .215);
    g.fill();
    g.fillStyle = '#fecaca';
    ell(g, ex + yaw * R * .04 * sq, ey, R * .065 * sq, R * .08);
    g.fill();
    // Deep angry V-brow aligned exactly with head.js brow height
    g.strokeStyle = '#ffffff';
    g.lineWidth = Math.max(2, R * .082);
    g.lineCap = 'round';
    g.beginPath();
    if (sd < 0) {
      g.moveTo(ex - R * .16 * sq, ey - R * .28);
      g.lineTo(ex + R * .13 * sq, ey - R * .18);
    } else {
      g.moveTo(ex - R * .13 * sq, ey - R * .18);
      g.lineTo(ex + R * .16 * sq, ey - R * .28);
    }
    g.stroke();
  }
  g.restore();
}

// Draw BO_TERROR_SHADOW overlay: FULL recognizable CLEO SILHOUETTE (wavy long hair, slender shoulders,
// cinched waist & A-line skirt) cast across Bo's terrified face, progressively growing curved horns ->
// 4-ribbed bat wings -> sculpted heart-arrowhead tail directly out of Cleo's shadow!
function drawTerrorShadowOverlay(g, cx, cy, R, progress) {
  const p = clamp(progress);
  if (p <= 0.01) return;
  g.save();
  ell(g, cx, cy, R * .99, R * .99);
  g.clip();

  // Eerie cold purple-black darkness creeping over face (keeps Bo's terrified eyes readable underneath)
  g.fillStyle = `rgba(10,4,22,${0.38 * p})`;
  g.fillRect(cx - R, cy - R, R * 2, R * 2);

  // Anchor Cleo's full-body silhouette squarely centered across Bo's face
  const uBody = cue(p, 0.00, 0.22);
  const uHorn = cue(p, 0.16, 0.50);
  const uWing = cue(p, 0.40, 0.78);
  const uTail = cue(p, 0.70, 1.00);

  const sy = cy + R * .12; // Cleo silhouette torso center on Bo's face
  const sc = R * .95;      // Silhouette scale
  const silFill = `rgba(6,2,14,${0.80 * uBody})`;
  const silRim  = `rgba(217,70,239,${0.48 * uBody})`;

  // 1. Behind Cleo's silhouette: 4-ribbed articulated bat wings unfurling from her back!
  if (uWing > 0.01) {
    g.save();
    g.fillStyle = `rgba(5,1,12,${0.80 * uWing})`;
    g.strokeStyle = `rgba(192,132,252,${0.44 * uWing})`;
    g.lineWidth = Math.max(1.3, R * .018);
    for (const sd of [-1, 1]) {
      const sp = sc * (0.20 + 0.80 * uWing);
      g.beginPath();
      g.moveTo(cx + sd * sc * .08, sy - sc * .02);
      g.quadraticCurveTo(cx + sd * sp * .44, sy - sc * .46 * uWing, cx + sd * sp * .66, sy - sc * .42 * uWing);
      g.lineTo(cx + sd * sp * 1.04, sy - sc * .22 * uWing);
      // 3 sharp scalloped bat-wing membrane arcs
      g.quadraticCurveTo(cx + sd * sp * .86, sy + sc * .08, cx + sd * sp * .82, sy + sc * .38 * uWing);
      g.quadraticCurveTo(cx + sd * sp * .62, sy + sc * .18, cx + sd * sp * .50, sy + sc * .42 * uWing);
      g.quadraticCurveTo(cx + sd * sp * .32, sy + sc * .20, cx + sd * sp * .24, sy + sc * .36 * uWing);
      g.quadraticCurveTo(cx + sd * sp * .12, sy + sc * .18, cx + sd * sc * .08, sy + sc * .20);
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  // 2. Sculpted heart-arrowhead tail curving out from Cleo's lower waist!
  if (uTail > 0.01) {
    g.save();
    g.strokeStyle = `rgba(5,1,12,${0.88 * uTail})`;
    g.lineWidth = Math.max(2.6, R * .058);
    g.lineCap = 'round';
    const tx = lerp(cx + sc * .16, cx + sc * .68, uTail);
    const ty = lerp(sy + sc * .44, sy - sc * .18, uTail);
    g.beginPath();
    g.moveTo(cx + sc * .06, sy + sc * .46);
    g.bezierCurveTo(cx + sc * .58, sy + sc * .56, cx + sc * .82, sy + sc * .12, tx, ty);
    g.stroke();
    g.save();
    g.translate(tx, ty);
    g.rotate(-0.42);
    drawHeart(g, 0, 0, R * .16 * uTail, '#070212', 'rgba(244,63,94,0.75)');
    g.restore();
    g.restore();
  }

  // 3. FULL CLEO SILHOUETTE (wavy long hair flowing past shoulders + head + slender neck + bodice + A-line skirt!)
  if (uBody > 0.01) {
    g.save();
    g.fillStyle = silFill;
    g.strokeStyle = silRim;
    g.lineWidth = Math.max(1.2, R * .018);

    // Cleo's signature long wavy hair mass cascading down behind shoulders
    g.beginPath();
    g.moveTo(cx, sy - sc * .62);
    g.bezierCurveTo(cx + sc * .30, sy - sc * .62, cx + sc * .34, sy - sc * .34, cx + sc * .28, sy - sc * .10);
    g.bezierCurveTo(cx + sc * .35, sy + sc * .08, cx + sc * .26, sy + sc * .24, cx + sc * .32, sy + sc * .38);
    g.quadraticCurveTo(cx + sc * .18, sy + sc * .34, cx + sc * .15, sy + sc * .26);
    g.lineTo(cx - sc * .15, sy + sc * .26);
    g.quadraticCurveTo(cx - sc * .18, sy + sc * .34, cx - sc * .32, sy + sc * .38);
    g.bezierCurveTo(cx - sc * .26, sy + sc * .24, cx - sc * .35, sy + sc * .08, cx - sc * .28, sy - sc * .10);
    g.bezierCurveTo(cx - sc * .34, sy - sc * .34, cx - sc * .30, sy - sc * .62, cx, sy - sc * .62);
    g.closePath();
    g.fill();
    g.stroke();

    // Cleo's head sphere + slender neck + off-shoulder torso + cinched waist + flared A-line skirt
    g.beginPath();
    g.moveTo(cx + sc * .06, sy - sc * .24);
    g.quadraticCurveTo(cx + sc * .20, sy - sc * .20, cx + sc * .22, sy - sc * .04);
    g.quadraticCurveTo(cx + sc * .18, sy + sc * .14, cx + sc * .12, sy + sc * .26);
    g.quadraticCurveTo(cx + sc * .28, sy + sc * .52, cx + sc * .36, sy + sc * .92);
    g.lineTo(cx - sc * .36, sy + sc * .92);
    g.quadraticCurveTo(cx - sc * .28, sy + sc * .52, cx - sc * .12, sy + sc * .26);
    g.quadraticCurveTo(cx - sc * .18, sy + sc * .14, cx - sc * .22, sy - sc * .04);
    g.quadraticCurveTo(cx - sc * .20, sy - sc * .20, cx - sc * .06, sy - sc * .24);
    g.closePath();
    g.fill();
    g.stroke();

    // Clean head silhouette on top
    ell(g, cx, sy - sc * .42, sc * .19, sc * .20);
    g.fill();
    g.restore();
  }

  // 4. Curved double-S demon horns sprouting directly from the top of Cleo's silhouette head!
  if (uHorn > 0.01) {
    g.save();
    g.fillStyle = `rgba(5,1,12,${0.88 * uHorn})`;
    g.strokeStyle = `rgba(240,171,252,${0.56 * uHorn})`;
    g.lineWidth = Math.max(1.3, R * .020);
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx + sd * sc * .10, sy - sc * .54);
      g.bezierCurveTo(
        cx + sd * sc * (.30 + .12 * uHorn), sy - sc * (.64 + .10 * uHorn),
        cx + sd * sc * (.42 + .08 * uHorn), sy - sc * (.82 + .18 * uHorn),
        cx + sd * sc * (.20 + .06 * uHorn), sy - sc * (.66 + .44 * uHorn)
      );
      g.bezierCurveTo(
        cx + sd * sc * (.30 + .04 * uHorn), sy - sc * (.78 + .14 * uHorn),
        cx + sd * sc * .18, sy - sc * (.62 + .08 * uHorn),
        cx + sd * sc * .03, sy - sc * .56
      );
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  g.restore();

  // Cold terror sweat drops on Bo's temples
  if (p > 0.25) {
    g.save();
    g.fillStyle = '#bae6fd';
    for (const [sx, sy2] of [[cx - R * .68, cy - R * .18], [cx + R * .70, cy - R * .08]]) {
      g.beginPath();
      g.moveTo(sx, sy2 - R * .11);
      g.quadraticCurveTo(sx + R * .08, sy2 + R * .04, sx, sy2 + R * .08);
      g.quadraticCurveTo(sx - R * .08, sy2 + R * .04, sx, sy2 - R * .11);
      g.closePath();
      g.fill();
    }
    g.restore();
  }
}

// Draw BO_BLUSH_NORMAL cheeks — vivid, unmistakable crimson blush across cheeks & upper face (keeps Bo's normal human eyes!)
function drawBlushOverlay(g, cx, cy, R, yaw, down, intensity = 1) {
  const fx = cx + yaw * R * .38;
  const fy = cy + (down || 0) * R * .22;
  const k = clamp(intensity);
  g.save();
  g.globalAlpha = k;
  // Soft full-face crimson flush clipped inside head sphere
  g.save();
  ell(g, cx, cy, R * .98, R * .98);
  g.clip();
  const faceFlush = g.createRadialGradient(fx, fy + R * .12, R * .08, fx, fy + R * .12, R * .92);
  faceFlush.addColorStop(0, 'rgba(255,48,82,0.52)');
  faceFlush.addColorStop(.55, 'rgba(235,38,72,0.28)');
  faceFlush.addColorStop(1, 'transparent');
  g.fillStyle = faceFlush;
  ell(g, fx, fy + R * .12, R * .95, R * .82);
  g.fill();
  g.restore();

  // Intense glowing crimson cheek ovals + cute anime blush hash strokes (/// ///) synced strictly with head.js eye cheeks!
  for (const sd of [-1, 1]) {
    const farAmt = clamp(-sd * yaw / .35);
    const sq = lerp(1, .70, farAmt), sp = lerp(1, .80, farAmt);
    const ex = fx + sd * R * .32 * sp;
    const ey = fy + R * .21;
    const bg = g.createRadialGradient(ex, ey, 0, ex, ey, R * .30);
    bg.addColorStop(0, 'rgba(255,45,78,0.95)');
    bg.addColorStop(.55, 'rgba(255,75,105,0.62)');
    bg.addColorStop(1, 'transparent');
    g.fillStyle = bg;
    ell(g, ex, ey, R * .30 * sq, R * .16);
    g.fill();
    // Blush hash lines
    g.strokeStyle = 'rgba(255,155,175,0.85)';
    g.lineWidth = Math.max(1.2, R * .026);
    g.lineCap = 'round';
    for (const dx of [-.09, 0, .09]) {
      const lx = ex + dx * R * sq;
      g.beginPath();
      g.moveTo(lx - R * .025, ey + R * .045);
      g.lineTo(lx + R * .030, ey - R * .045);
      g.stroke();
    }
  }
  // Tiny nervous sweat drop on temple
  const sx = cx - Math.sign(yaw || 1) * R * .62, sy = cy - R * .26;
  g.fillStyle = '#7dd3fc';
  g.beginPath();
  g.moveTo(sx, sy - R * .12);
  g.quadraticCurveTo(sx + R * .09, sy + R * .04, sx, sy + R * .08);
  g.quadraticCurveTo(sx - R * .09, sy + R * .04, sx, sy - R * .12);
  g.closePath();
  g.fill();
  g.restore();
}

let canvas;
export function placeActor(l, a, t, light, quality) {
  const entry = people[a.name];
  if (!entry) return;
  const [baseDesign, height, seed] = entry;
  const design = a.name === 'bo'
    ? makeBoWithPendant(a.pendantGlow ?? 0)
    : (a.name === 'cleo' && (a.succubusForm ?? 0) >= 0.5 ? CLEO_SUCCUBUS_DARK : baseDesign);
  const ground = l.camera.point([a.x, 0, a.z]);
  if (!ground || ground.depth < .34 || ground.x < -550 || ground.x > 2470) return;

  const rigH = height * (design.sizeScale ?? 1);
  const elev = a.elev ?? 0;
  const hipY = (a.seat ?? ((design.legL ?? 1.31) * rigH + .10 * rigH - .010 - (a.swing ?? 0) * .042)) + elev;
  const hip = l.camera.point([a.x, hipY, a.z]);
  if (!hip) return;
  const h = rigH * hip.ppm;

  const screenFacing = l.camera.toView([a.x + a.dir[0], hipY, a.z + a.dir[1]]);
  const base = l.camera.toView([a.x, hipY, a.z]);
  const q = screenFacing[0] - base[0];
  const front = base[2] - screenFacing[2];
  const turn = Math.max(-1, Math.min(1, q * 1.02));
  const direction = Math.sign(turn) || 1;
  const back = a.forceBack ? true : (a.back ?? (front < -.72));

  let seatedFeet = null;
  if (a.seat) {
    seatedFeet = poseOnChair(a, [a.x, hipY, a.z], rigH)
      .map(j => Object.fromEntries(Object.entries(j).map(([k, p]) => [k, l.camera.point(p)])));
    if (seatedFeet.some(pair => Object.values(pair).some(p => !p))) return;
    seatedFeet.sort((u, v) => u.joint.x - v.joint.x);
  }

  // Ground shadow + animated comic dust puffs kicking up behind heels when sprinting!
  if (a.knockedOut) {
    shadow(l, a.x, a.z, .68, .26, .30);
  } else if (!a.lyingOnBed) {
    shadow(l, a.x + .04, a.z + .03, .29, .20, a.seat ? .12 : (elev > .05 ? .16 : .28));
  }
  if (a.running) {
    // 3 expanding & fading comic dust puffs trailing behind the sprinter's heels!
    l.drawAt([a.x - direction * .22, .06, a.z + .04], p => {
      const k = l.context, sc = p.ppm * .18;
      for (let i = 0; i < 3; i++) {
        const u = ((t * 3.4 + seed * .17 + i * .33) % 1);
        const px = p.x - direction * (u * sc * 4.2 + i * sc * .55);
        const py = p.y - u * sc * 1.15 - (i % 2) * sc * .25;
        const rad = sc * (.55 + u * 1.15);
        k.save();
        k.globalAlpha = (1 - u) * .52;
        oval(k, px, py, rad, rad * .74, '#e2e8f0');
        oval(k, px - direction * rad * .35, py + rad * .12, rad * .68, rad * .55, '#cbd5e1');
        k.restore();
      }
    });
  }

  // Passive Allure Aura behind Cleo (PASSIVE_ALLURE_AURA) — wings & tail now draw INSIDE Cleo's character canvas so they are 100% locked to her spine!
  if (a.name === 'cleo' && (a.aura !== false || (a.succubusForm ?? 0) > 0.02)) {
    const sf = clamp(a.succubusForm ?? 0);
    l.drawAt([a.x, hipY + .18, a.z + .06], p => {
      const k = l.context;
      const rad = h * (sf > 0.1 ? 2.8 : 2.1);
      glow(k, p.x, p.y - h * .35, rad, sf > 0.1 ? 'rgba(192,38,211,0.34)' : 'rgba(217,70,239,0.16)');
      glow(k, p.x - direction * h * .55, p.y + h * .55, rad * .72, 'rgba(244,63,94,0.12)');
      for (let i = 0; i < (sf > 0.1 ? 10 : 6); i++) {
        const sp = ((t * .75 + i * .17) % 1);
        const sx = p.x + Math.sin(t * 1.8 + i * 2.1) * h * 1.15 - direction * sp * h * .85;
        const sy = p.y + h * (.95 - sp * 2.5);
        k.save();
        k.globalAlpha = Math.sin(sp * Math.PI) * .78;
        k.fillStyle = sf > 0.1 ? (i % 2 ? '#e879f9' : '#c084fc') : (i % 2 ? '#f0abfc' : '#fda4af');
        ell(k, sx, sy, sf > 0.1 ? 4.2 : 3.2, sf > 0.1 ? 4.2 : 3.2);
        k.fill();
        k.restore();
      }
    });
  }

  l.drawAt([a.x, hipY, a.z], () => {
    const c = l.context;
    if (!canvas) canvas = document.createElement('canvas');
    const w = Math.ceil(Math.min(W * 1.5, h * 5.6 + 40) * quality);
    const hh = Math.ceil(Math.min(SCREEN_H * 2.2, h * 7.0 + 40) * quality);
    if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; }
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, hh);

    const ox = Math.round(quality * hip.x - w / 2);
    const oy = Math.round(quality * hip.y - h * quality * 3.95);
    const local = p => [quality * p.x - ox, quality * p.y - oy];
    const [x, y] = local(hip);
    const H = h * quality;
    const _legs = seatedFeet ? Object.fromEntries(seatedFeet.map((f, i) => {
      const sd = i === 0 ? -1 : 1;
      return [sd, { hip: local(f.joint), knee: local(f.knee), ankle: local(f.ankle), sd }];
    })) : undefined;

    const isTalking = Boolean(a.talking);
    const expr = isTalking ? 'talk' : (a.expr ?? 'calm');
    const rimCol = a.name === 'cleo' ? '#f5c2ff' : light;

    const legPose = a.seat ? undefined : (a.walking ? walkPose(a.phase, a.swing) : breathe(t + seed * .3, .75));
    const animator = a.walking ? walkArms(a.phase, a.swing) : null;
    // Energetic athletic sprint bounce + natural idle breathing bob so standing/seated actors NEVER look frozen!
    const idleBreath = (!a.walking && !a.knockedOut && !a.lyingOnBed) ? Math.sin(t * 2.5 + seed * 1.9) * .015 * H : 0;
    const bounce = a.walking ? -Math.abs(Math.sin(a.phase)) * (a.running ? .095 : .045) * H * Math.min(1.4, a.swing) : idleBreath;
    const isAliveIdle = !a.walking && !a.knockedOut && !a.lyingOnBed;
    const liveWave = isAliveIdle
      ? (Math.sin(t * 2.35 + seed * 1.7) * .085 + Math.sin(t * 1.15 + seed * 3.1) * .045)
      : 0;
    const talkWave = (isTalking && isAliveIdle && !a.prop && !a.lockArm)
      ? Math.sin(t * 5.6 + seed * 1.3) * .15
      : 0;
    const idleTorsoRot = isAliveIdle
      ? Math.sin(t * 1.25 + seed * 2.7) * (isTalking ? .040 : .024)
      : 0;
    const idleHipX = (isAliveIdle && !a.seat)
      ? Math.sin(t * 1.25 + seed * 2.7) * .018 * H
      : 0;
    let near, far;
    if (a.running) {
      // Updated 03/12 side-profile sprint arms (near shoulder on center axis, far arm behind torso!)
      const sp = Math.sin(a.phase);
      near = [sp * 1.05 + .08, .32 + sp * .40];
      far  = [-sp * 1.05 + .08, .32 - sp * .40];
    } else if (a.lyingOnBed) {
      // Exact TURNAROUND_POSES.side arm resting pose
      near = [.07, -1.38];
      far  = [-.04, -1.46];
    } else {
      near = (a.walking && !a.lockArm) ? (animator?.arm ?? ARM.idle) : (a.arm ?? ARM.idle);
      far  = a.walking ? (animator?.far ?? ARM.idle) : (a.farArm ?? (a.seat ? [.18, -.86, .08, .09] : ARM.idle));
    }
    if (!a.walking && !back && !a.knockedOut && !a.lyingOnBed) {
      near = [near[0] + liveWave + talkWave, near[1] + liveWave * .75 + talkWave * 1.35, near[2] ?? .08, near[3] ?? .08];
      far  = [far[0] - liveWave * .60 - talkWave * .45, far[1] - liveWave * .50 - talkWave * .55, far[2] ?? .08, far[3] ?? .08];
    }
    if (back) {
      near = a.waveBack ? a.arm : (a.walking ? (animator?.arm ?? [.16, -1.50, .08, .08]) : [.16 + liveWave * .4, -1.52 + liveWave * .3, .08, .08]);
      far  = a.walking ? (animator?.far ?? [.14, -1.52, .08, .08]) : [.14 - liveWave * .3, -1.54 - liveWave * .2, .08, .08];
    }

    const yVirtual = a.seat ? (y + ((design.legL ?? 1.31) + .08) * H) : (quality * ground.y - oy + bounce - elev * hip.ppm * quality);
    const groundLine = quality * ground.y - oy;
    const mouth = isTalking ? (.24 + .54 * Math.abs(Math.sin(t * 17) * Math.cos(t * 8))) : 0;
    const headLead = a.look ?? (a.walking ? 0 : (Math.sin(t * 1.25 + seed * 2.3) * .18 + Math.sin(t * 0.55 + seed) * .09));
    const nod = a.down ?? (.04 + (a.walking ? 0 : (Math.sin(t * 1.75 + seed) * .045 + (isTalking ? Math.sin(t * 5.2 + seed) * .035 : 0))));
    const headTurn = back ? 0 : Math.max(-1, Math.min(1, a.forceYaw !== undefined ? a.forceYaw : (turn + headLead)));
    const handMode = back ? false : (a.point ? 'point' : (isTalking && !a.prop ? 'open' : (a.handMode ?? false)));

    setCanvas(w, hh);
    // Use the user's newly updated 03/12 full side-profile standard (`turn: ±1, look: .88` -> near shoulder centered on torso, far arm hidden behind torso, narrowed hipGap!)
    const pureSide = Boolean(a.running || a.lyingOnBed);
    const sideDir = a.lyingOnBed ? 1 : direction;
    const drawFn = a.seat ? personBody : person;

    // Draw Cleo's 4-ribbed bat wings & heart tail DIRECTLY INSIDE her character canvas behind her torso!
    // Supports BOTH Front View (symmetrical wings unfurling left & right) AND Side Profile (both wings anchored on back sweeping cleanly behind her spine — NEVER poking through her chest!)
    if (a.name === 'cleo' && (a.succubusForm ?? 0) > 0.05) {
      const sf = clamp(a.succubusForm);
      const wingProg = cue(sf, 0.22, 0.90);
      const tailProg = cue(sf, 0.42, 1.0);
      const legL = design.legL ?? 1.45, torH = design.torH ?? 0.98;
      const hipPosY = a.seat ? y : (yVirtual - (legL + .08) * H);
      const spineY = hipPosY - torH * H * .66;
      const flapY = Math.sin(a.wingFlap ?? 0) * H * .40;
      const absTurn = Math.abs(pureSide ? sideDir : turn);
      const isSideWing = absTurn > 0.50;

      const drawSingleWing = (rootX, rootY, sd, scaleW, scaleH, dyOff, darkFar) => {
        const sp = H * (0.55 + 1.85 * wingProg) * scaleW;
        const sh = H * scaleH;
        g.save();
        g.fillStyle = darkFar ? '#05010a' : '#090312';
        g.strokeStyle = darkFar ? 'rgba(168,85,247,0.52)' : 'rgba(217,70,239,0.85)';
        g.lineWidth = Math.max(1.8, H * (darkFar ? .026 : .034));
        g.beginPath();
        g.moveTo(rootX, rootY + dyOff);
        g.quadraticCurveTo(rootX + sd * sp * .44, rootY - sh * .85 * wingProg + flapY + dyOff, rootX + sd * sp * .66, rootY - sh * .78 * wingProg + flapY + dyOff);
        g.lineTo(rootX + sd * sp * 1.12, rootY - sh * .26 * wingProg + flapY * 1.15 + dyOff);
        g.quadraticCurveTo(rootX + sd * sp * .90, rootY + sh * .36 + flapY * .5 + dyOff, rootX + sd * sp * .86, rootY + sh * .94 * wingProg + flapY * .4 + dyOff);
        g.quadraticCurveTo(rootX + sd * sp * .66, rootY + sh * .54 + dyOff, rootX + sd * sp * .54, rootY + sh * 1.00 * wingProg + flapY * .3 + dyOff);
        g.quadraticCurveTo(rootX + sd * sp * .34, rootY + sh * .56 + dyOff, rootX + sd * sp * .26, rootY + sh * .88 * wingProg + flapY * .2 + dyOff);
        g.quadraticCurveTo(rootX + sd * sp * .12, rootY + sh * .52 + dyOff, rootX, rootY + sh * .48 + dyOff);
        g.closePath();
        g.fill();
        g.stroke();
        // 4 glowing violet wing bones radiating from wing bend
        const bx = rootX + sd * sp * .64, by = rootY - sh * .75 * wingProg + flapY + dyOff;
        g.strokeStyle = darkFar ? 'rgba(192,132,252,0.34)' : 'rgba(240,171,252,0.62)';
        g.lineWidth = Math.max(1.2, H * .020);
        for (const [tx, ty] of [
          [rootX + sd * sp * 1.12, rootY - sh * .26 * wingProg + flapY * 1.15 + dyOff],
          [rootX + sd * sp * .86,  rootY + sh * .94 * wingProg + flapY * .4 + dyOff],
          [rootX + sd * sp * .54,  rootY + sh * 1.00 * wingProg + flapY * .3 + dyOff],
          [rootX + sd * sp * .26,  rootY + sh * .88 * wingProg + flapY * .2 + dyOff],
        ]) {
          g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke();
        }
        g.restore();
      };

      if (wingProg > 0.01) {
        if (isSideWing) {
          // SIDE PROFILE: BOTH wings tucked closely together behind her back (-sideDir) as a layered folded pair!
          const backDir = -sideDir;
          const backRootX = x + backDir * H * .11;
          drawSingleWing(backRootX + backDir * H * .05, spineY, backDir, 0.78, 0.88, -H * .14, true);
          drawSingleWing(backRootX, spineY, backDir, 0.92, 0.96, H * .02, false);
        } else {
          // FRONT / 3/4 VIEW: Symmetrical wings anchored behind left & right shoulder blades!
          for (const sd of [-1, 1]) {
            drawSingleWing(x + sd * H * .06, spineY, sd, 1.0, 1.0, 0, false);
          }
        }
      }
      if (tailProg > 0.01) {
        const tailDir = isSideWing ? -sideDir : sideDir;
        const sway = Math.sin(t * 3.8) * H * .14;
        const tx = x + tailDir * H * (0.48 + 0.92 * tailProg);
        const ty = hipPosY + H * (.05 - .55 * tailProg) + sway;
        g.save();
        g.strokeStyle = '#090312';
        g.lineWidth = Math.max(3.5, H * .082);
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x + tailDir * H * .06, hipPosY + H * .04);
        g.bezierCurveTo(x + tailDir * H * .68, hipPosY + H * .25, x + tailDir * H * 1.15, hipPosY - H * .20, tx, ty);
        g.stroke();
        g.strokeStyle = 'rgba(244,63,94,0.72)';
        g.lineWidth = Math.max(1.4, H * .024);
        g.stroke();
        drawHeart(g, tx, ty - H * .02, H * .22 * tailProg, '#090312', 'rgba(244,63,94,0.88)');
        g.restore();
      }
    }

    const drawRes = drawFn(g, { ...design, sizeScale: 1, H }, {
      x, y: yVirtual,
      turn: pureSide ? sideDir : (back ? 0 : turn),
      f: sideDir,
      headTurn: pureSide ? sideDir : (back ? 0 : headTurn),
      gaze: a.gaze ?? 0,
      look: pureSide ? .88 : .74,
      down: nod, back,
      expr,
      mouthOpen: mouth,
      blink: a.heartEyes ? 0 : (a.blink ?? blinkWave(t, seed)),
      armNear: near, armFar: far,
      nearMode: handMode,
      torsoRot: idleTorsoRot,
      hipX: idleHipX,
      legPose,
      _legs,
      _shift: a.seat ? (yVirtual - groundLine) : 0,
      prop: (!back && a.prop) ? (k, hand, diameter) => a.prop(k, hand.grip[0], hand.grip[1], diameter, sideDir) : undefined,
    });

    // Use EXACT head center & R returned directly by core/person.js so eyes/blush/horns align to the pixel!
    if (!back && (a.heartEyes || a.redEyes || a.blush || a.terrorShadow || a.purpleGlint || (a.succubusForm ?? 0) > 0.15)) {
      const R = drawRes.R;
      const headCx = drawRes.head[0];
      const headCy = drawRes.head[1] + (drawRes.shift || 0);
      const effHeadTurn = pureSide ? sideDir : (back ? 0 : headTurn);
      const effLook = pureSide ? .88 : .74;
      const rawYaw = effLook * effHeadTurn + (a.gaze ?? 0);
      if (a.heartEyes) drawHeartEyesOverlay(g, headCx, headCy, R, rawYaw, nod, t, a.heartAge ?? 0);
      if (a.redEyes) drawRedEyesOverlay(g, headCx, headCy, R, rawYaw, nod, t);
      if (a.blush) drawBlushOverlay(g, headCx, headCy, R, rawYaw, nod, a.blush);
      if (a.terrorShadow) drawTerrorShadowOverlay(g, headCx, headCy, R, a.terrorShadow);
      if ((a.purpleGlint || (a.succubusForm ?? 0) >= 0.45) && (a.blink ?? 0) < 0.7) {
        const fx = headCx + rawYaw * R * .38;
        const fy = headCy + (nod || 0) * R * .22;
        const glAlpha = (a.succubusForm ?? 0) >= 0.45 ? 0.95 : clamp(a.purpleGlint);
        g.save();
        g.globalAlpha = glAlpha;
        for (const sd of [-1, 1]) {
          const farAmt = clamp(-sd * rawYaw / .35);
          const sp = lerp(1, .80, farAmt);
          const ex = fx + sd * R * .30 * sp, ey = fy - R * .02;
          glow(g, ex, ey, R * .36, 'rgba(232,121,249,0.85)');
          g.fillStyle = '#fae8ff';
          ell(g, ex, ey, R * .10, R * .06);
          g.fill();
        }
        g.restore();
      }
      if ((a.succubusForm ?? 0) > 0.15) {
        // Curved double-S demon horns sprouting right from Cleo's head!
        const uH = cue(a.succubusForm, 0.15, 0.65);
        g.save();
        g.fillStyle = '#090312';
        g.strokeStyle = 'rgba(240,171,252,0.82)';
        g.lineWidth = Math.max(1.8, R * .045);
        for (const sd of [-1, 1]) {
          g.beginPath();
          g.moveTo(headCx + sd * R * .34, headCy - R * .72);
          g.bezierCurveTo(
            headCx + sd * R * (.95 + .35 * uH), headCy - R * (1.05 + .28 * uH),
            headCx + sd * R * (1.25 + .22 * uH), headCy - R * (1.65 + .45 * uH),
            headCx + sd * R * (.65 + .18 * uH), headCy - R * (1.15 + 1.25 * uH)
          );
          g.bezierCurveTo(
            headCx + sd * R * (.88 + .10 * uH), headCy - R * (1.50 + .35 * uH),
            headCx + sd * R * .56, headCy - R * (1.02 + .18 * uH),
            headCx + sd * R * .10, headCy - R * .82
          );
          g.closePath();
          g.fill();
          g.stroke();
        }
        g.restore();
      }
    }

    c.save();
    const drawX = ox / quality, drawY = oy / quality;
    const totalTilt = a.tilt ?? 0;
    if (totalTilt || a.knockedOut || a.lyingOnBed) {
      // Rotate around elevated hip for lyingOnBed/running, or ground for knockedOut flat on floor!
      const cxScreen = hip.x;
      const cyScreen = a.lyingOnBed ? hip.y : (a.knockedOut ? (ground.y - h * .35) : hip.y);
      c.translate(cxScreen, cyScreen);
      c.rotate(a.lyingOnBed ? -Math.PI / 2 : (a.knockedOut ? -Math.PI / 2 : totalTilt));
      c.translate(-cxScreen, -cyScreen);
    }
    c.translate(drawX, drawY);
    c.scale(1 / quality, 1 / quality);
    const alpha = a.opacity ?? 1;
    c.globalAlpha = alpha;
    crispRim(c, canvas, {
      ox: -4.6 * quality, oy: -2.1 * quality, col: rimCol, alpha: .92 * alpha,
      backOx: 2.5 * quality, backOy: 1.0 * quality,
      backCol: a.name === 'cleo' ? `rgba(217,70,239,${.45 * alpha})` : `rgba(180,210,255,${.32 * alpha})`,
    });
    c.drawImage(canvas, 0, 0);
    c.restore();
    setCanvas(1920, 1080);
  });
}

// Render ACTUAL approved CLEO_ALLURE_NORMAL smiling portrait inside Bo's dreamy memory cloud!
export function drawCleoMemoryPortrait(c, cx, cy, radius, alpha = 1) {
  if (alpha <= 0.02) return;
  const sz = Math.ceil(radius * 2.4);
  if (!canvas) canvas = document.createElement('canvas');
  if (canvas.width < sz || canvas.height < sz) { canvas.width = Math.max(canvas.width, sz); canvas.height = Math.max(canvas.height, sz); }
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, sz, sz);
  setCanvas(sz, sz);
  const H = radius * 1.12;
  person(g, { ...CLEO_ALLURE_NORMAL, sizeScale: 1, H }, {
    x: sz * .5, y: sz * 1.88, turn: -.15, f: -1,
    headTurn: -.18, gaze: 0, look: .74, down: .02, back: false,
    expr: 'smile', mouthOpen: 0, blink: 0,
    armNear: ARM.chinRest, armFar: ARM.seatedFar,
    nearMode: false, legPose: undefined,
  });
  setCanvas(1920, 1080);

  c.save();
  c.globalAlpha = clamp(alpha);
  glow(c, cx, cy, radius * 1.55, 'rgba(244,114,182,0.38)');
  // Soft dreamy cloud oval clip
  c.save();
  ell(c, cx, cy, radius * 1.12, radius * .88);
  c.fillStyle = 'rgba(34,20,52,0.88)';
  c.fill();
  c.clip();
  // Warm library glow behind Cleo portrait
  glow(c, cx, cy, radius * 1.0, 'rgba(255,228,185,0.22)');
  c.drawImage(canvas, 0, 0, sz, sz, cx - sz * .5, cy - sz * .48, sz, sz);
  c.restore();
  // Glowing violet-pink border ring + trailing thought bubbles
  c.strokeStyle = 'rgba(240,171,252,0.78)';
  c.lineWidth = 3.5;
  c.beginPath(); c.ellipse(cx, cy, radius * 1.12, radius * .88, 0, 0, Math.PI * 2); c.stroke();
  oval(c, cx - radius * 1.18, cy + radius * .62, 22, 16, 'rgba(240,171,252,0.52)');
  oval(c, cx - radius * 1.50, cy + radius * .92, 13, 10, 'rgba(240,171,252,0.38)');
  c.restore();
}
