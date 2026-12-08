import { ell, rr, clamp01, mix } from '../core/canvas.js';
import { DARK_HEAD, CLEO_HEAD } from '../parts/head.js';
import { OUTFIT_DECO, CLEO_CARDIGAN, drawSkirt } from '../parts/outfits.js';
const BO = { torso: '#2a2933', torsoDark: '#1b1a23', sleeve: '#efe4cf', cuff: '#e8702a', pants: '#2b2d3b', pantsDark: '#1f2030', pantsLight: '#5a5d78', shoe: '#f3ecdf', collar: '#1f1e27', collarStripe: '#f07a2a', tw: .74, torH: 1.0, legL: 1.3,
  headPalette: ['#f8ebde', '#e2c7b0', '#b8957a'], faceInk: '#2d2124', hair: 'anime', hairCol: '#253b68',
  headScale: .85, headLift: .075, collarRing: false,
  softArm: true, armSpread: .055, handStyle: { size: .22, near: '#e5cbb5', far: '#c6a58c', crease: '#8a6a55', creaseScale: .83 },
  legShade: {
    followKnee: true,
    near: ['#292b3b', '#383b4e', '#242637'],
    far: ['#1e2030', '#2b2e41', '#1b1d2c'],
  },
  deco: (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    if (opts?.back) {
      c.fillStyle = '#1f1e27'; c.fillRect(cx - tw / 2, hip - .14 * H, tw, .16 * H);
      c.fillStyle = '#f07a2a'; c.fillRect(cx - tw / 2, hip - .1 * H, tw, .025 * H); c.fillRect(cx - tw / 2, hip - .05 * H, tw, .025 * H);
      c.fillStyle = '#181720'; c.fillRect(cx - .009 * H, top + .14 * H, .018 * H, hip - top - .28 * H);
      return;
    }
    const absT = Math.abs(f), dir = Math.sign(f) || 1;
    const frontShift = f * tw * mix(.18, .45, absT);
    const zipX = cx + frontShift, btnX = cx + f * tw * mix(.20, .44, absT);
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    const zipW = mix(.035, .026, absT) * H;
    c.fillStyle = '#16151c'; c.fillRect(zipX - zipW / 2, top + .05 * H, zipW, hip - top);
    c.fillStyle = '#efe4cf';
    const btnRx = mix(.025, .014, absT) * H, btnRy = .024 * H;
    for (let k = 1; k < 4; k++) { ell(c, btnX, top + k * .26 * H, btnRx, btnRy); c.fill(); }
    c.fillStyle = '#1f1e27'; c.fillRect(cx - tw / 2, hip - .14 * H, tw, .16 * H); c.fillStyle = '#f07a2a'; c.fillRect(cx - tw / 2, hip - .1 * H, tw, .025 * H); c.fillRect(cx - tw / 2, hip - .05 * H, tw, .025 * H);
    const drawB = (bx, scX, alpha) => {
      if (alpha <= .02 || scX <= .05) return;
      c.save(); c.globalAlpha = alpha; c.translate(bx, top + .3 * H); c.scale(scX, 1);
      c.font = `900 ${.24 * H}px Fredoka`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = .045 * H; c.strokeStyle = '#efe4cf'; c.strokeText('B', 0, 0);
      c.fillStyle = '#f07a2a'; c.fillText('B', 0, 0); c.restore();
    };
    if (absT > .65) {
      // Góc nhìn ngang: chữ B nằm gọn ở mặt trước ngực (trước tay gần, cạnh hàng khóa/cúc), không trôi ra sau lưng.
      drawB(cx + dir * tw * .31, mix(.74, .58, clamp01((absT - .65) / .35)), 1);
    } else if (f <= .20) {
      // Chính diện & nghiêng trái: chữ B ở ngực trái người xem (mặt trước bên trái khóa kéo).
      const bx = f < 0 ? cx - mix(.21 * H, tw * .34, absT / .65) : cx - mix(.21 * H, .18 * H, absT / .20);
      drawB(bx, mix(1, .76, absT / .65), 1);
    } else {
      // Nghiêng phải (0.20..0.65): đưa chữ B sang mặt ngực trước bên phải để không bị tay gần che khuất.
      const u = clamp01((f - .20) / .45);
      drawB(cx + mix(tw * .26, tw * .31, u), mix(.82, .74, u), clamp01(u * 1.4));
    }
    c.restore();
  } };
const MAX = { torso: '#5fa35a', torsoDark: '#3f7d42', sleeve: '#5fa35a', cuff: '#4d8c4c', ribbedCuff: true, pants: '#3d4a6b', pantsDark: '#2e3852', pantsLight: '#7f8db5', shoe: '#f3ecdf', soleCol: '#cbc6bf', shoeStyle: 'side', collar: '#4d8c4c', hair: 'afro', hairCol: '#5a3a26', tw: .78, torH: 1.0, legL: 1.28,
  deco: OUTFIT_DECO.hoodie({ cordCol: '#f3ecdf', pocketCol: 'rgba(0,0,0,.14)', hoodCol: '#3f7d42' }) };
const TANNER = { torso: '#34495e', torsoDark: '#253546', sleeve: '#ece6da', cuff: '#dcd5c7', ribbedCuff: true, pants: '#22303c', pantsDark: '#18222c', pantsLight: '#55687c', shoe: '#ece6da', soleCol: '#c6c1ba', shoeStyle: 'side', collar: '#ece6da', hair: 'cap', hairCol: '#d64040', tw: .78, torH: 1.12, legL: 1.42, stance: .22, hipW: .15, legs: 'knee',
  deco: OUTFIT_DECO.vest({ shirtCol: '#ece6da', vestDark: 'rgba(0,0,0,.2)' }) };
const CLEO = { torso: CLEO_CARDIGAN, torsoDark: '#c27d93', sleeve: CLEO_CARDIGAN, cuff: '#f6ead8', pants: '#f7f1f2', pantsDark: '#e0d9e3', pantsLight: '#fffaf9', shoe: '#8e2a3c', soleCol: '#5e1a27', shoeH: .145, collar: '#ede4e6', hair: 'long', hairCol: '#5a3326', clipCol: '#ff9ec0', lash: true, sizeScale: .95, tw: .55, sleeveW: .175, torH: .98, legL: 1.45, hipGap: .115, thighW: .115,
  headPalette: CLEO_HEAD, headScale: .82, headLift: .075, collarRing: false, faceInk: '#443747', wavyHair: true, chestFit: .064, chestLift: .04,
  softArm: true, handStyle: { size: .18, near: '#faf6f5', far: '#ece6ed', crease: '#c5becc' },
  legShade: {
    near: ['#e6dfea', '#fffaf9', '#ccc6d6'],
    far: ['#d4cddb', '#f4eef3', '#bfb8ca'],
  },
  // Chuẩn Cleo (H là đường kính đầu): hai đùi gọn trong thân (.115H), váy xếp ly dùng drawSkirt co giãn theo 2 đùi.
  // Áo đen, xám và các màu thay thế rộng ít nhất .68H ở gấu. Cardigan hồng giữ eo chiết.
  torsoWidth: ({ torso, tw = .55 }) => torso === CLEO_CARDIGAN ? tw : Math.max(tw, .68),
  deco: (c, cx, top, hip, tw, H, f, _traceTorso, legs, opts) => {   // Hàng cúc dưới cổ ngang trượt đúng theo hình trụ mặt trước, eo chiết và váy xếp ly xanh than co giãn theo chân.
    if (!opts?.back) {
      const absT = Math.abs(f || 0);
      const btnX = cx + (f || 0) * tw * mix(.22, .44, absT);
      const btnRx = mix(.022, .012, absT) * H;
      c.fillStyle = '#fff4e6'; for (let k = 1; k < 4; k++) { ell(c, btnX, top + .18 * H + k * .16 * H, btnRx, .022 * H); c.fill(); }
    }
    c.fillStyle = '#b86a82'; c.fillRect(cx - tw / 2, hip - .2 * H, tw, .05 * H);
    drawSkirt(c, cx, hip, tw, H, f, legs, opts); },
  backDeco: (c, cx, _top, hip, tw, H, f, _traceTorso, legs, opts) => {
    c.fillStyle = '#b86a82'; c.fillRect(cx - tw / 2, hip - .2 * H, tw, .05 * H);
    drawSkirt(c, cx, hip, tw, H, f, legs, opts);
  } };

// Áo vai trần dành cho phiên bản Cleo trưởng thành.
const CLEO_EVENING = {
  ...CLEO, sleeve: '#e6dfe4', sleeveW: .18, cuff: null,
  collar: '#eae4e8', shoe: '#34263c'
};
function cleoNeckline(shape, color, shade, accent) {
  return (c, x, top, hip, w, h, f, traceTorso, legs, opts) => {
    const half = w * .468, shoulder = top + h * .19, edge = top + h * .265;
    c.save(); traceTorso(c); c.clip();
    c.beginPath(); c.moveTo(x - w, top - h * .03);
    c.lineTo(x - w, shoulder); c.lineTo(x - half, shoulder);
    if (shape === 'v') {
      c.lineTo(x, top + h * (opts?.back ? .30 : .41)); c.lineTo(x + half, shoulder);
    } else c.quadraticCurveTo(x, edge + h * (opts?.back ? .015 : .045), x + half, shoulder);
    c.lineTo(x + w, shoulder); c.lineTo(x + w, top - h * .03); c.closePath();
    const neck = c.createLinearGradient(x - w / 2, top, x + w / 2, edge);
    neck.addColorStop(0, '#faf4f2'); neck.addColorStop(1, '#d9d3df');
    c.fillStyle = neck; c.fill();
    for (const side of [-1, 1]) {
      c.strokeStyle = shade; c.lineWidth = h * (shape === 'straight' ? .047 : .082); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + side * w * .29, top + h * .035);
      c.lineTo(x + side * w * .395, top + h * .214); c.stroke();
    }
    c.restore();
    drawSkirt(c, x, hip, w, h, f, legs, {
      ...(opts || {}),
      waistY: hip - h * .095,
      waistHalf: .47,
      standLen: h * .615,
      flare: .62,
      pleats: 0,
      pleatCol: null,
      sheen: null,
      fill: (ctx, lx, rx, wy, by) => {
        const cloth = ctx.createLinearGradient(lx, wy, rx, by);
        cloth.addColorStop(0, color); cloth.addColorStop(1, shade);
        return cloth;
      }
    });
  };
}
function makeCleoBeanie({ topCol, topDark, beltCol, btnCol, cuffCol, skirtTop, skirtBot, pleatCol, shoeCol, soleCol, hatCol = '#f6f4f2' }) {
  const makeSkirtOpts = (opts) => ({
    ...(opts || {}),
    pleatCol,
    fill: (ctx, lx, rx, wy, by) => {
      const g = ctx.createLinearGradient(lx, wy, rx, by);
      g.addColorStop(0, skirtTop);
      g.addColorStop(1, skirtBot);
      return g;
    },
  });
  return {
    ...CLEO,
    hat: 'beanie',
    hatCol,
    torso: topCol,
    torsoDark: topDark,
    sleeve: topCol,
    cuff: cuffCol,
    shoe: shoeCol,
    soleCol,
    torsoWidth: ({ tw = .55 }) => tw,
    deco: (c, cx, top, hip, tw, H, f, _traceTorso, legs, opts) => {
      if (!opts?.back) {
        const absT = Math.abs(f || 0);
        const btnX = cx + (f || 0) * tw * mix(.22, .44, absT);
        const btnRx = mix(.022, .012, absT) * H;
        c.fillStyle = btnCol;
        for (let k = 1; k < 4; k++) { ell(c, btnX, top + .18 * H + k * .16 * H, btnRx, .022 * H); c.fill(); }
      }
      c.fillStyle = beltCol; c.fillRect(cx - tw / 2, hip - .2 * H, tw, .05 * H);
      drawSkirt(c, cx, hip, tw, H, f, legs, makeSkirtOpts(opts));
    },
    backDeco: (c, cx, _top, hip, tw, H, f, _traceTorso, legs, opts) => {
      c.fillStyle = beltCol; c.fillRect(cx - tw / 2, hip - .2 * H, tw, .05 * H);
      drawSkirt(c, cx, hip, tw, H, f, legs, makeSkirtOpts(opts));
    },
  };
}
const CLEO_BEANIE = { ...CLEO, hat: 'beanie', hatCol: '#f6f4f2' };
const CLEO_MATCHA = makeCleoBeanie({
  topCol: '#8db49c', topDark: '#668c76', beltCol: '#5a7e68', btnCol: '#fff7eb', cuffCol: '#f6efe4',
  skirtTop: '#8e5d44', skirtBot: '#613b29', pleatCol: '#45271a', shoeCol: '#583424', soleCol: '#361e14',
});
const CLEO_SKY = makeCleoBeanie({
  topCol: '#8ab4d8', topDark: '#618cb3', beltCol: '#527ba1', btnCol: '#ffffff', cuffCol: '#f2f6fa',
  skirtTop: '#4b5568', skirtBot: '#2f3747', pleatCol: '#1f2532', shoeCol: '#2e394e', soleCol: '#1c2330',
});
const CLEO_BERRY = makeCleoBeanie({
  topCol: '#efe2d0', topDark: '#d2bea6', beltCol: '#bfa78b', btnCol: '#8a5a42', cuffCol: '#fbf6ef',
  skirtTop: '#8f3147', skirtBot: '#611b2c', pleatCol: '#42101c', shoeCol: '#6f2134', soleCol: '#46121f',
});
const CLEO_LAVENDER = makeCleoBeanie({
  topCol: '#b69cd6', topDark: '#8d74ad', beltCol: '#7c639c', btnCol: '#fff9fd', cuffCol: '#f5effa',
  skirtTop: '#405b82', skirtBot: '#283e5e', pleatCol: '#1a2b44', shoeCol: '#4c365e', soleCol: '#2e1f3b',
});
const CLEO_OUTFITS = {
  straight: {...CLEO_EVENING, torso: '#292536', torsoDark: '#1b1927',
    deco: cleoNeckline('straight', '#302b3f', '#221f31', '#9b829b')},
  vNeck: {...CLEO_EVENING, torso: '#4c586a', torsoDark: '#303949',
    deco: cleoNeckline('v', '#55667a', '#363d55', '#a2b5d0')},
  beanie: CLEO_BEANIE,
  matcha: CLEO_MATCHA,
  sky: CLEO_SKY,
  berry: CLEO_BERRY,
  lavender: CLEO_LAVENDER,
};

// ───────── DÀN NHÂN VẬT MỞ RỘNG (tổng hợp & đa dạng hoá từ videomau2.mp4) ─────────
const AGENT = {
  torso: '#243252', torsoDark: '#172138', sleeve: '#243252', cuff: '#1c2842',
  pants: '#1a2338', pantsDark: '#111726', pantsLight: '#495a80', shoe: '#1d222e', soleCol: '#0f121a', shoeStyle: 'side',
  collar: '#f4f1ec', collarRing: false, hair: 'bob', hairCol: '#292434', clipCol: '#e8c45e', lash: true,
  glasses: 'rect', glassesCol: '#f2e8cf', glassesChain: '#e8c45e',
  headScale: .9, headLift: .05, tw: .66, torH: 1.04, legL: 1.4, chestFit: .048,
  softArm: true, handStyle: { size: .2, near: '#121016', far: '#241b2c', crease: '#bfb0cc' },
  deco: OUTFIT_DECO.blazer({ shirtCol: '#f4f1ec', tieCol: '#c9403e', badgeCol: '#e8c45e', radioCol: '#1c1f29' })
};
const PILOT = {
  torso: '#1d2436', torsoDark: '#121724', sleeve: '#1d2436', cuff: '#182032',
  cuffStripes: { count: 4, col: '#e8c45e', w: .012, gap: .024, base: .06 },
  pants: '#171c2b', pantsDark: '#0f131f', pantsLight: '#424d6b', shoe: '#17181f', soleCol: '#0c0d12', shoeStyle: 'side',
  collar: '#f4f1ec', collarRing: false, hair: 'parted', hairCol: '#382a24', hairStreak: true,
  tw: .8, torH: 1.14, legL: 1.44, softArm: true,
  deco: OUTFIT_DECO.pilot({ shirtCol: '#f4f1ec', tieCol: '#1c1f29', goldCol: '#e8c45e' })
};
const GROUND_CREW = {
  torso: '#e36426', torsoDark: '#b44814', sleeve: '#e36426', cuff: '#c9521b', ribbedCuff: true,
  cuffStripes: { count: 1, col: '#eef2f7', w: .03, gap: .03, base: .14 },
  pants: '#2e3545', pantsDark: '#1f2430', pantsLight: '#5a667d', shoe: '#4e3829', soleCol: '#2e2017', shoeStyle: 'side',
  collar: '#b44814', hair: 'beanie', hairCol: '#24314a', headAcc: 'earmuffs', headAccCol: '#222632',
  facialHair: 'mustache', facialHairCol: '#ececf2',
  tw: .82, torH: 1.08, legL: 1.38, coatLen: .12, softArm: true,
  deco: OUTFIT_DECO.hivis({ stripeCol: '#eef2f7', accentCol: '#b84214' })
};
const DAD = {
  torso: '#5b6478', torsoDark: '#3f4657', sleeve: '#5b6478', cuff: '#4a5263',
  pants: '#2c3d5e', pantsDark: '#1e2b45', pantsLight: '#5c729c', shoe: '#473429', soleCol: '#291d16', shoeStyle: 'side',
  collar: '#d9a43b', collarRing: false, hair: 'parted', hairCol: '#5b3e2b',
  glasses: 'rect', glassesCol: '#e5bc6e', facialHair: 'mustache', facialHairCol: '#5b3e2b',
  tw: .84, torH: 1.1, legL: 1.4, coatLen: .28, softArm: true,
  deco: OUTFIT_DECO.coat({ innerCol: '#d9a43b', lapelCol: 'rgba(0,0,0,.2)', btnCol: '#ebe0c8' })
};
const GRANDMA = {
  torso: '#2d6d6c', torsoDark: '#1d4c4b', sleeve: '#2d6d6c', cuff: '#245958',
  pants: '#292e40', pantsDark: '#1b1f2e', pantsLight: '#535c7a', shoe: '#782b39', soleCol: '#4f1b24',
  collar: '#f2eadc', collarRing: false, hair: 'afro', hairCol: '#d4d8e4', lash: true,
  glasses: 'round', glassesCol: '#e6d7b8',
  headScale: .94, headLift: .03, tw: .74, torH: 1.0, legL: 1.24, coatLen: .26, softArm: true,
  deco: OUTFIT_DECO.cardigan({ innerCol: '#f2eadc', btnCol: '#7a5238' })
};
const BUSKER = {
  torso: '#27574b', torsoDark: '#193b32', sleeve: '#27574b', cuff: '#1f473d',
  pants: '#252a36', pantsDark: '#171b24', pantsLight: '#4f576b', shoe: '#382a24', soleCol: '#1f1613', shoeStyle: 'side',
  collar: '#c84b3c', collarRing: false, hair: 'beanie', hairCol: '#dfb13b', hairUnder: '#2a222b', lash: true,
  headScale: .9, headLift: .04, tw: .68, torH: 1.02, legL: 1.38, chestFit: .046, coatLen: .32, softArm: true,
  deco: OUTFIT_DECO.coat({ innerCol: '#d95344', scarfCol: '#c84b3c', btnCol: '#e8d7b8', beltCol: 'rgba(0,0,0,.18)' })
};
const COMMUTER = {
  torso: '#263452', torsoDark: '#182238', sleeve: '#263452', cuff: '#49a6a6', ribbedCuff: true,
  pants: '#1d2230', pantsDark: '#12151f', pantsLight: '#49526b', shoe: '#692a3b', soleCol: '#421924',
  collar: '#49a6a6', collarRing: false, hair: 'bun', hairCol: '#3b2d2a', lash: true,
  headScale: .88, headLift: .05, tw: .64, torH: .98, legL: 1.42, chestFit: .056, softArm: true,
  deco: OUTFIT_DECO.turtleneck({ stripeA: '#49a6a6', stripeB: '#e5b95c' })
};
const TRAVELER = {
  torso: '#36465d', torsoDark: '#232f42', sleeve: '#c6d7eb', cuff: '#afc2db', ribbedCuff: true,
  pants: '#8d755a', pantsDark: '#695540', pantsLight: '#b39a7d', shoe: '#ece6da', soleCol: '#c2bcb2', shoeStyle: 'side',
  collar: '#c6d7eb', hair: 'parted', hairCol: '#6f4931', headAcc: 'earbud', headAccCol: '#f6f7fb',
  tw: .76, torH: 1.06, legL: 1.38, softArm: true,
  deco: OUTFIT_DECO.vest({ shirtCol: '#c6d7eb', vestDark: 'rgba(0,0,0,.2)', strapCol: '#8b95a8' })
};
const VENDOR = {
  torso: '#559c4e', torsoDark: '#397334', sleeve: '#559c4e', cuff: '#44823e', ribbedCuff: true,
  pants: '#32415c', pantsDark: '#222d42', pantsLight: '#5a6e91', shoe: '#47362b', soleCol: '#291e17', shoeStyle: 'side',
  collar: '#dfe6dc', hair: 'cap', hairCol: '#cf443b', facialHair: 'beard', facialHairCol: '#593b28',
  tw: .85, torH: 1.06, legL: 1.28, softArm: true,
  deco: OUTFIT_DECO.apron({ apronCol: '#2e593b', zipCol: '#dfe6dc' })
};
const KID = {
  torso: '#c9444c', torsoDark: '#962c33', sleeve: '#c9444c', cuff: '#a8333a', ribbedCuff: true,
  pants: '#28334a', pantsDark: '#1b2233', pantsLight: '#526285', shoe: '#f0ece4', soleCol: '#c7c2b9', shoeStyle: 'side',
  collar: '#b0323a', collarRing: false, hair: 'puffs', hairCol: '#3d2820', headAcc: 'headphones', headAccCol: '#232634',
  headScale: 1.04, tw: .72, torH: .86, legL: 1.04, sleeveW: .18, softArm: true,
  deco: OUTFIT_DECO.puffer({ collarCol: '#b0323a' })
};

// Helper & Preset nhân vật áo ngắn tay (chuẩn mẫu 1 & u5)
const withShortSleeve = (base, { sleeveRatio = .48, armSkin, ...rest } = {}) => ({
  ...base, shortSleeve: true, cuff: null, sleeveRatio, ...(armSkin ? { armSkin } : {}), ...rest,
});
const TEE_ORANGE = {
  torso: '#e26c47', torsoDark: '#b84c2c', sleeve: '#e26c47', shortSleeve: true, sleeveRatio: .46,
  pants: '#252d44', pantsDark: '#181e30', pantsLight: '#4d5b80', shoe: '#f0ece4', soleCol: '#c7c2b9', shoeStyle: 'side',
  collar: '#c95634', hair: 'puffs', hairCol: '#2e2226', lash: true,
  headScale: .88, tw: .68, torH: .98, legL: 1.36, sleeveW: .19, softArm: true,
};
const TEE_TEAL = {
  torso: '#3a8c84', torsoDark: '#286660', sleeve: '#3a8c84', shortSleeve: true, sleeveRatio: .48,
  pants: '#343b4a', pantsDark: '#232833', pantsLight: '#606b82', shoe: '#ece8e0', soleCol: '#c4c0b8', shoeStyle: 'side',
  collar: '#2d7069', hair: 'short', hairCol: '#382a24',
  headScale: .88, tw: .74, torH: 1.02, legL: 1.34, sleeveW: .2, softArm: true,
};
const TEE_PURPLE_GYM = {
  torso: '#5c3c8a', torsoDark: '#412866', sleeve: '#5c3c8a', shortSleeve: true, sleeveRatio: .46,
  pants: '#222430', pantsDark: '#161822', pantsLight: '#494e66', shoe: '#eef2f6', soleCol: '#c2c8d1', shoeStyle: 'side',
  collar: '#eceef2', hair: 'bun', hairCol: '#5a3a26',
  headScale: .88, tw: .74, torH: 1.0, legL: 1.34, sleeveW: .195, softArm: true,
  deco: (c, cx, top, hip, tw, H) => {
    c.fillStyle = '#eceef2';
    c.fillRect(cx - tw * .34, top + .38 * H, tw * .68, .065 * H);
  },
};
const TEE_GREY_GYM = {
  ...TEE_PURPLE_GYM,
  torso: '#9aa0ab', torsoDark: '#737985', sleeve: '#9aa0ab', collar: '#2b2f3a',
  hair: 'parted', hairCol: '#3b2b24',
};
const MOM_APRON = {
  torso: '#6c3952', torsoDark: '#4f273b', sleeve: '#6c3952', shortSleeve: true, sleeveRatio: .48,
  pants: '#362d42', pantsDark: '#241d2e', pantsLight: '#5c4f70', shoe: '#734a54', soleCol: '#4d2f36', shoeStyle: 'side',
  collar: '#572b40', hair: 'bun', hairCol: '#24202b', lash: true,
  headScale: .88, tw: .68, torH: 1.02, legL: 1.36, sleeveW: .185, softArm: true,
  deco: OUTFIT_DECO.apron({ apronCol: '#ee7b68', zipCol: '#f5b1a5' }),
};

const DIVERSE_CAST = { AGENT, PILOT, GROUND_CREW, DAD, GRANDMA, BUSKER, COMMUTER, TRAVELER, VENDOR, KID, TEE_ORANGE, TEE_TEAL, TEE_PURPLE_GYM, TEE_GREY_GYM, MOM_APRON };

export { makeCleoBeanie, BO, MAX, TANNER, CLEO, CLEO_BEANIE, CLEO_MATCHA, CLEO_SKY, CLEO_BERRY, CLEO_LAVENDER, CLEO_EVENING, CLEO_OUTFITS, AGENT, PILOT, GROUND_CREW, DAD, GRANDMA, BUSKER, COMMUTER, TRAVELER, VENDOR, KID, TEE_ORANGE, TEE_TEAL, TEE_PURPLE_GYM, TEE_GREY_GYM, MOM_APRON, withShortSleeve, DIVERSE_CAST };
