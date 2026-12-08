// drama2d/actors.mjs — dàn diễn viên dùng chung cho phim drama học đường PantheonIF.
// Bo/Cleo/Max/Tanner giữ NGUYÊN preset chuẩn (char2d.js). Người lớn & quần chúng phối từ preset có sẵn.
// Phần ARMS / move / drawActor kế thừa từ film3 của crush-clothes-vanished-0c (bản FINAL đã duyệt).
import {
  BO, CLEO, CLEO_BERRY, MAX, TANNER, DIVERSE_CAST, DAD, AGENT, PILOT, TRAVELER, COMMUTER, BUSKER, GRANDMA,
  TEE_ORANGE, TEE_TEAL, TEE_PURPLE_GYM, TEE_GREY_GYM, OUTFIT_DECO, drawSkirt, withShortSleeve,
  person, anim8, pickDir8, poseByAngle, crowdAct, setCanvas, crispRim, blinkWave,
} from '../nhan-vat-2d/char2d.js';
import { panel, disk, fire, shadow, glow, label, noise, ramp, sample, ease, cyc, lerp } from './visual.mjs';

// ── Người lớn (vai phụ có thoại) ──
const suit = (torso, dark, light, extra = {}) => ({
  torso, torsoDark: dark, sleeve: torso, cuff: dark, pants: dark, pantsDark: shadeDark(dark), pantsLight: light,
  shoe: '#1a1a20', soleCol: '#0d0d12', shoeStyle: 'side', collar: '#f4f1ec', collarRing: false,
  tw: .82, torH: 1.14, legL: 1.46, softArm: true, ...extra,
});
function shadeDark(hex) { return '#' + hex.slice(1).match(/../g).map(v => Math.round(parseInt(v, 16) * .72).toString(16).padStart(2, '0')).join(''); }
export const STERLING = suit('#2f2f3a', '#1f1f28', '#55566a', {
  hair: 'parted', hairCol: '#1d1a1c', hairStreak: true, facialHair: 'mustache', facialHairCol: '#2a2224',
  deco: OUTFIT_DECO.suit({ shirtCol: '#f4f1ec', tieCol: '#b3242e', pocketCol: '#e8c45e' }),
});
export const CHAIRMAN = suit('#1d2b45', '#121c2f', '#4a5d82', {
  hair: 'parted', hairCol: '#d7dbe3', facialHair: 'beard', facialHairCol: '#c9ced8', glasses: 'rect', glassesCol: '#e8c45e',
  tw: .86, deco: OUTFIT_DECO.suit({ shirtCol: '#f7f4ee', tieCol: '#d4a63a', pocketCol: '#f7f4ee' }),
});
export const ASSISTANT = suit('#202228', '#15161b', '#454955', {
  hair: 'short', hairCol: '#1e1a1a', deco: OUTFIT_DECO.suit({ shirtCol: '#f4f1ec', tieCol: '#202228' }),
});
export const DRIVER = { ...ASSISTANT, hair: 'cap', hairCol: '#16171c' };
export const OKAFOR = {
  ...DAD, torso: '#6b5a44', torsoDark: '#4d4031', sleeve: '#6b5a44', cuff: '#594a38', collar: '#a8c4dc',
  hair: 'short', hairCol: '#1c1716', facialHair: 'beard', facialHairCol: '#241c1a', glasses: 'round', glassesCol: '#d9c08a',
  deco: OUTFIT_DECO.cardigan({ innerCol: '#a8c4dc', btnCol: '#e8d7b8' }),
};
export const PRINCIPAL = suit('#5e6470', '#434852', '#8a91a0', {
  hair: 'short', hairCol: '#b9bcc4', glasses: 'rect', glassesCol: '#3b3f48', facialHair: 'mustache', facialHairCol: '#a9adb6',
  tw: .86, deco: OUTFIT_DECO.suit({ shirtCol: '#eef1f4', tieCol: '#2f5d8a' }),
});

// ── Học sinh quần chúng: biến thể màu, không trùng Bo/Max/Tanner ──
const hoodie = (col, dark, hair, hairCol, extra = {}) => ({ ...MAX, torso: col, torsoDark: dark, sleeve: col, cuff: dark, collar: dark, hair, hairCol,
  deco: OUTFIT_DECO.hoodie({ cordCol: '#f3ecdf', pocketCol: 'rgba(0,0,0,.14)', hoodCol: dark }), ...extra });
const girlTop = (base, col, dark, hair, hairCol) => ({ ...base, torso: col, torsoDark: dark, sleeve: col, cuff: dark, hair, hairCol, lash: true });
export const STUDENTS = [
  TEE_ORANGE, TEE_TEAL, TEE_PURPLE_GYM, TEE_GREY_GYM,
  hoodie('#c9a23a', '#9c7c26', 'short', '#2a1d16'),
  hoodie('#7a5bb0', '#5a4088', 'puffs', '#1f1613', { lash: true }),
  hoodie('#3c7fb8', '#2a5f8c', 'parted', '#6f4931'),
  hoodie('#b85a5a', '#8c3f3f', 'bob', '#2b2026', { lash: true }),
  girlTop(COMMUTER, '#3f8f7a', '#2c6b5b', 'bun', '#3b2d2a'),
  girlTop(COMMUTER, '#e0a24a', '#b57d2f', 'long', '#7a4a2a'),
  { ...TRAVELER }, withShortSleeve(TEE_TEAL, {}),
  hoodie('#4f5b6b', '#363f4c', 'afro', '#2a1a12'),
  girlTop(BUSKER, '#8e4f7a', '#6a3a5b', 'beanie', '#e0b13b'),
];
export const PARENTS = [DAD, GRANDMA, AGENT, ASSISTANT, PRINCIPAL, { ...DAD, torso: '#7a4b3a', torsoDark: '#5a3529', sleeve: '#7a4b3a', hair: 'short', hairCol: '#2a1d16' }];

const JUNE = {
  ...CLEO_BERRY,
  hat: null, hair: 'bun', hairCol: '#3a261e',
  tw: .56, torH: .88, legL: 1.18,
  torso: '#2a7a4f', torsoDark: '#1c5636', sleeve: '#2a7a4f', cuff: '#c8343a', collar: '#f4f1ec',
  pants: '#2b3a55', pantsDark: '#1c273b', pantsLight: '#455a7d', shoe: '#c8343a', soleCol: '#f4f1ea',
  deco: OUTFIT_DECO.hoodie({ cordCol: '#ffd166', pocketCol: 'rgba(0,0,0,.14)', hoodCol: '#1c5636' }),
};
const MOM = {
  ...CLEO_BERRY,
  hat: null, hair: 'bun', hairCol: '#4a2e22',
  tw: .68, torH: 1.04, legL: 1.44,
  torso: '#8b2635', torsoDark: '#611824', sleeve: '#8b2635', cuff: '#f4efe6', collar: '#f4efe6',
  pants: '#2d3544', pantsDark: '#1e2430', pantsLight: '#465166', shoe: '#4a3524', soleCol: '#e8e2d8',
  deco: OUTFIT_DECO.cardigan({ innerCol: '#f5efe6', btnCol: '#e8c45e' }),
};
const VENDOR = {
  ...CHAIRMAN,
  hair: 'short', hairCol: '#e6e8ee', facialHair: 'beard', facialHairCol: '#eceef4',
  torso: '#8f242c', torsoDark: '#64161c', sleeve: '#8f242c', cuff: '#f4f1ea', collar: '#f4f1ea',
  deco: OUTFIT_DECO.cardigan({ innerCol: '#2a5a42', btnCol: '#ffd166' }),
};
const base = {
  bo: BO, cleo: CLEO_BERRY, max: MAX, tanner: TANNER, sterling: STERLING, chairman: CHAIRMAN, okafor: OKAFOR,
  principal: PRINCIPAL, aide1: ASSISTANT, aide2: ASSISTANT, aide3: ASSISTANT, driver: DRIVER,
  june: JUNE, mom: MOM, vendor: VENDOR, judge: PRINCIPAL,
};
const headMeters = { bo: .54, cleo: .51, max: .51, tanner: .53, sterling: .5, chairman: .5, okafor: .5, principal: .5, june: .42, mom: .51, vendor: .52, judge: .51 };
const clothing = {};
for (const [name, style] of Object.entries(base)) clothing[name] = { school: style };
clothing.cleo.xmas = {
  ...CLEO_BERRY,
  torso: '#b82534', torsoDark: '#821824', sleeve: '#b82534', cuff: '#f4efe6', collar: '#f4efe6',
};
clothing.cleo.xmasScarf = {
  ...CLEO_BERRY,
  torso: '#b82534', torsoDark: '#821824', sleeve: '#b82534', cuff: '#f4efe6', collar: '#e88b3a',
};
// Áo khoác đồng phục cho lễ (tuỳ chọn): Tanner vest đỏ đô, kẻ bắt nạt hầm hố (bully), tạp dề hồng, Cleo chị gái ngầu (sister) & biker
clothing.tanner.blazer = { ...TANNER, torso: '#5b1f2c', torsoDark: '#3e1520', deco: OUTFIT_DECO.suit({ shirtCol: '#f4f1ec', tieCol: '#e8c45e' }) };
clothing.tanner.bully = {
  ...TANNER,
  tw: .92, torH: 1.15, legL: 1.48,
  torso: '#1c1d24', torsoDark: '#101118', sleeve: '#8b1e2b', cuff: '#181920', collar: '#14151c',
  pants: '#1f232c', pantsDark: '#13161d', pantsLight: '#363c4a',
  shoe: '#8b1e2b', soleCol: '#f2efe8', capCol: '#7a1622',
  deco: (c, cx, top, hip, tw, H, f, _t, _legs, opts) => {
    const h = hip - top;
    if (!opts?.back) {
      // Áo thun đỏ sậm cổ chữ V + dây chuyền bạc + khóa kéo áo khoác da kẻ bắt nạt + chữ T đỏ viền vàng
      c.fillStyle = '#5a1420';
      c.beginPath(); c.moveTo(cx - tw * .24, top); c.lineTo(cx + tw * .24, top); c.lineTo(cx, top + h * .34); c.closePath(); c.fill();
      c.strokeStyle = '#cfd6e2'; c.lineWidth = Math.max(1.4, .024 * H);
      c.beginPath(); c.arc(cx, top + h * .11, tw * .18, .15 * Math.PI, .85 * Math.PI); c.stroke();
      // Khóa kéo kim loại chạy giữa ngực
      c.strokeStyle = '#aeb6c4'; c.lineWidth = Math.max(1.2, .022 * H);
      c.beginPath(); c.moveTo(cx, top + h * .32); c.lineTo(cx, hip - .06 * H); c.stroke();
      // Chữ T hầm hố bên ngực phải
      label(c, 'T', cx - tw * .25, top + h * .38, Math.max(8, .20 * H), { color: '#f2c94c', weight: 900 });
      // Sọc bo gấu áo đỏ-trắng
      panel(c, cx - tw * .49, hip - .12 * H, tw * .98, .09 * H, .02 * H, '#8b1e2b');
      panel(c, cx - tw * .49, hip - .08 * H, tw * .98, .025 * H, .01 * H, '#f4f1e8');
    } else {
      // Sau lưng áo khoác kẻ bắt nạt: vạch sọc đỏ + tia sét vàng
      panel(c, cx - tw * .48, hip - .12 * H, tw * .96, .09 * H, .02 * H, '#8b1e2b');
      label(c, '⚡', cx, top + h * .42, Math.max(10, .30 * H), { color: '#f2c94c', weight: 900 });
    }
  },
};
clothing.tanner.apron = {
  ...clothing.tanner.bully,
  deco: (c, cx, top, hip, tw, H, f, _t, _legs, opts) => {
    clothing.tanner.bully.deco(c, cx, top, hip, tw, H, f, _t, _legs, opts);
    const absT = Math.abs(opts?.turn ?? 0);
    const frontAmt = Math.max(0, 1 - absT * 1.15);
    const h = hip - top;
    if (opts?.back) {
      // Sau lưng: chỉ thấy dây thắt nơ hồng ngang eo
      panel(c, cx - tw * .48, top + h * .55, tw * .96, .065 * H, .02 * H, '#f59ab9');
      disk(c, cx, top + h * .58, .08 * H, .045 * H, '#e07a9e');
      return;
    }
    if (absT < .68) {
      // Chính diện & góc 3/4: tạp dề hồng dịch chuẩn về phía trước ngực
      const shift = f * tw * .22 * Math.min(1, absT * 1.3);
      const aw = tw * (.80 * frontAmt + .52 * (1 - frontAmt));
      panel(c, cx + shift - aw * .5, top + .14 * H, aw, h * .95, .055 * H, '#f59ab9');
      panel(c, cx + shift - aw * .32, top + .50 * H, aw * .64, .21 * H, .04 * H, '#e07a9e');
      label(c, '♥', cx + shift, top + .605 * H, Math.max(7, .14 * H), { color: '#fff2f6', weight: 900 });
    } else {
      // Góc ngang hoàn toàn: tạp dề chỉ ôm gọn mặt trước bụng/ngực (phía f), lưng vẫn lộ áo khoác kẻ bắt nạt + dây nơ hồng thắt sau eo!
      const frontX = f > 0 ? cx + tw * .04 : cx - tw * .50;
      const aw = tw * .46;
      panel(c, frontX, top + .14 * H, aw, h * .95, .045 * H, '#f59ab9');
      panel(c, frontX + (f > 0 ? aw * .25 : aw * .08), top + .50 * H, aw * .65, .18 * H, .035 * H, '#e07a9e');
      // Dây đeo cổ & dây thắt lưng vòng ra sau kèm nơ hồng nhỏ sau lưng
      c.strokeStyle = '#f59ab9'; c.lineWidth = Math.max(2, .04 * H);
      c.beginPath(); c.moveTo(cx + f * tw * .24, top + .14 * H); c.lineTo(cx, top + .02 * H); c.stroke();
      panel(c, cx - tw * .48, top + h * .56, tw * .96, .06 * H, .02 * H, '#f59ab9');
      disk(c, cx - f * tw * .52, top + h * .59, .065 * H, .05 * H, '#e07a9e');
    }
  },
};
clothing.cleo.sister = {
  ...CLEO_BERRY,
  hat: null, // Dáng chị gái lớn ngầu, chững chạc, sắc sảo hơn
  tw: .64, torH: 1.04, legL: 1.48,
  torsoWidth: ({ tw = .54 }) => tw,
  torso: '#1b1d26', torsoDark: '#10121a', sleeve: '#1b1d26', cuff: '#2f3342', collar: '#8b1e2b',
  pants: '#1a1c24', pantsDark: '#101118', pantsLight: '#333848',
  shoe: '#161820', soleCol: '#8b1e2b',
  hairCol: '#382220',
  deco: (c, cx, top, hip, tw, H, f, _traceTorso, legs, opts) => {
    const absT = Math.abs(opts?.turn ?? 0);
    const frontAmt = Math.max(0, 1 - absT * 1.05); // 1 ở chính diện, 0 ở góc ngang hoàn toàn
    const shift = f * tw * .26 * Math.min(1, absT * 1.25);
    if (!opts?.back) {
      if (absT < .78) {
        // Chính diện & góc 3/4: áo trong đỏ rượu + ve áo biker + đinh tán bạc thu hẹp chuẩn theo góc xoay
        const rw = tw * (.24 * frontAmt + .10 * (1 - frontAmt));
        const rx = cx + shift;
        c.fillStyle = '#9e2334';
        c.beginPath();
        c.moveTo(rx - rw, top + .01 * H); c.lineTo(rx + rw, top + .01 * H);
        c.lineTo(rx + rw * .78, hip - .14 * H); c.lineTo(rx - rw * .78, hip - .14 * H);
        c.closePath(); c.fill();
        c.strokeStyle = '#d4dbe8'; c.lineWidth = Math.max(1.1, .018 * H);
        c.beginPath();
        c.moveTo(rx - rw, top + .04 * H); c.lineTo(rx - rw * .82, hip - .14 * H);
        c.moveTo(rx + rw, top + .04 * H); c.lineTo(rx + rw * .82, hip - .14 * H);
        c.stroke();
        if (frontAmt > .25) {
          disk(c, rx - rw * 1.28, top + .14 * H, .022 * H, .022 * H, '#dce2ee');
          disk(c, rx + rw * 1.28, top + .14 * H, .022 * H, .022 * H, '#dce2ee');
        }
        // Choker đen nhỏ ôm cổ
        panel(c, rx - tw * .16 * (.5 + .5 * frontAmt), top - .025 * H, tw * .32 * (.5 + .5 * frontAmt), .048 * H, .02 * H, '#121318');
        disk(c, rx, top, .020 * H, .020 * H, '#e8c45e');
      } else {
        // Góc ngang hoàn toàn: thân áo khoác da gọn, viền đỏ rượu mỏng phía mép ngực + 1 đinh tán bên ve
        const edgeX = cx + f * tw * .36;
        c.fillStyle = '#9e2334';
        c.fillRect(edgeX - (f > 0 ? tw * .10 : 0), top + .03 * H, tw * .10, hip - top - .18 * H);
        c.strokeStyle = '#cfd6e2'; c.lineWidth = Math.max(1, .016 * H);
        c.beginPath(); c.moveTo(edgeX - f * tw * .08, top + .05 * H); c.lineTo(edgeX - f * tw * .08, hip - .15 * H); c.stroke();
        disk(c, cx + f * tw * .18, top + .14 * H, .020 * H, .020 * H, '#dce2ee');
      }
      // Thắt lưng da ôm sát eo theo chiều ngang thực tế của thân
      panel(c, cx - tw * .49, hip - .19 * H, tw * .98, .065 * H, .015 * H, '#14151c');
      panel(c, cx + shift - .055 * H, hip - .185 * H, .11 * H, .055 * H, .012 * H, '#cfd6e2');
    } else {
      c.strokeStyle = '#343848'; c.lineWidth = Math.max(1.2, .018 * H);
      c.beginPath(); c.moveTo(cx, top + .06 * H); c.lineTo(cx, hip - .16 * H); c.stroke();
      panel(c, cx - tw * .49, hip - .19 * H, tw * .98, .065 * H, .015 * H, '#14151c');
    }
    // Chân váy xếp ly 3D chuẩn phối cảnh (tự động thích ứng góc ngang/chính diện/đi/ngồi)
    drawSkirt(c, cx, hip, tw, H, f, legs, {
      topCol: '#321c2a', botCol: '#1c1018', pleatCol: '#12080f', hemCol: '#8b1e2b',
      len: .56, ...opts,
    });
  },
  backDeco: (c, cx, top, hip, tw, H, f, _traceTorso, legs, opts) => {
    c.strokeStyle = '#343848'; c.lineWidth = Math.max(1.2, .018 * H);
    c.beginPath(); c.moveTo(cx, top + .06 * H); c.lineTo(cx, hip - .16 * H); c.stroke();
    panel(c, cx - tw * .49, hip - .19 * H, tw * .98, .065 * H, .015 * H, '#14151c');
    drawSkirt(c, cx, hip, tw, H, f, legs, {
      topCol: '#321c2a', botCol: '#1c1018', pleatCol: '#12080f', hemCol: '#8b1e2b',
      len: .56, ...opts,
    });
  },
};
clothing.cleo.biker = clothing.cleo.sister;
// Bộ đồ biker ĐEN nguyên cây cho Cleo lúc cưỡi mô-tô (áo khoác da đen + quần ôm đen + bốt đen, KHÔNG mặc váy!)
clothing.cleo.motoBlack = {
  ...CLEO_BERRY,
  hat: null,
  tw: .64, torH: 1.04, legL: 1.48,
  torsoWidth: ({ tw = .54 }) => tw,
  torso: '#181a22', torsoDark: '#0e1016', sleeve: '#181a22', cuff: '#2a2e3a', collar: '#c82b38',
  pants: '#171920', pantsDark: '#0d0f14', pantsLight: '#2f3442',
  legCol: '#171920', legDark: '#0d0f14', legLight: '#2f3442', legTone: '#171920',
  shoe: '#121318', soleCol: '#c82b38',
  hairCol: '#382220',
  deco: (c, cx, top, hip, tw, H, f, _traceTorso, _legs, opts) => {
    const absT = Math.abs(opts?.turn ?? 0);
    if (!opts?.back) {
      // Sọc đỏ đô thể thao dọc ngực áo biker + khóa kéo bạc + thắt lưng da đen
      const edgeX = cx + f * tw * (absT > .7 ? .28 : .08);
      c.strokeStyle = '#c82b38'; c.lineWidth = Math.max(1.5, .028 * H);
      c.beginPath(); c.moveTo(edgeX, top + .05 * H); c.lineTo(edgeX, hip - .18 * H); c.stroke();
      c.strokeStyle = '#cfd6e2'; c.lineWidth = Math.max(1, .016 * H);
      c.beginPath(); c.moveTo(edgeX - f * .035 * H, top + .05 * H); c.lineTo(edgeX - f * .035 * H, hip - .18 * H); c.stroke();
      panel(c, cx - tw * .49, hip - .18 * H, tw * .98, .065 * H, .015 * H, '#0f1016');
      panel(c, edgeX - .045 * H, hip - .175 * H, .09 * H, .055 * H, .012 * H, '#cfd6e2');
    } else {
      panel(c, cx - tw * .49, hip - .18 * H, tw * .98, .065 * H, .015 * H, '#0f1016');
    }
  },
  backDeco: (c, cx, _top, hip, tw, H) => {
    panel(c, cx - tw * .49, hip - .18 * H, tw * .98, .065 * H, .015 * H, '#0f1016');
  },
};
export function registerCast(name, preset, meters = .5) { base[name] = preset; clothing[name] = { school: preset }; headMeters[name] = meters; }
const supportingCast = STUDENTS;

// ── Đạo cụ học đường (vẽ vector tại arm.grip) ──
function schoolProp(c, x, y, h, kind, t) {
  switch (kind) {
    case 'tray':
      panel(c, x - h * .42, y - h * .06, h * .84, h * .09, h * .03, '#9aa7b4');
      panel(c, x - h * .32, y - h * .16, h * .22, h * .1, h * .04, '#e9b44c');
      panel(c, x - h * .04, y - h * .15, h * .16, h * .09, h * .04, '#7cb56a');
      panel(c, x + h * .16, y - h * .22, h * .12, h * .16, h * .03, '#f2a03d');
      return true;
    case 'lunchbox':
      panel(c, x - h * .24, y - h * .14, h * .48, h * .2, h * .05, '#4f8fc0');
      panel(c, x - h * .24, y - h * .15, h * .48, h * .05, h * .03, '#f6e7c8');
      return true;
    case 'notebook': case 'folder': {
      const col = kind === 'folder' ? '#3d5a80' : '#f2e6c8';
      panel(c, x - h * .22, y - h * .3, h * .44, h * .34, h * .03, col);
      c.fillStyle = kind === 'folder' ? '#e8c45e' : '#9aa4b8';
      for (let k = 0; k < 4; k++) c.fillRect(x - h * .16, y - h * .24 + k * h * .07, h * .3, h * .012);
      return true;
    }
    case 'blueprint':
      panel(c, x - h * .3, y - h * .32, h * .56, h * .38, h * .02, '#2f6fae');
      c.strokeStyle = 'rgba(230,244,255,.8)'; c.lineWidth = h * .012;
      c.strokeRect(x - h * .24, y - h * .27, h * .22, h * .16); c.beginPath(); c.arc(x + h * .1, y - h * .15, h * .07, 0, 6.3); c.stroke();
      return true;
    case 'pencil':
      c.strokeStyle = '#f0b63a'; c.lineWidth = h * .045; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - h * .05, y + h * .05); c.lineTo(x + h * .22, y - h * .22); c.stroke();
      return true;
    case 'mic':
      c.strokeStyle = '#2b2b33'; c.lineWidth = h * .06; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y + h * .05); c.lineTo(x + h * .05, y - h * .22); c.stroke();
      disk(c, x + h * .06, y - h * .27, h * .07, h * .08, '#4a4b55'); disk(c, x + h * .045, y - h * .3, h * .025, h * .025, '#9a9caa');
      return true;
    case 'usb':
      panel(c, x - h * .03, y - h * .14, h * .07, h * .14, h * .015, '#e8c45e');
      panel(c, x - h * .02, y - h * .19, h * .05, h * .06, h * .005, '#c9ced8');
      return true;
    case 'juice':
      panel(c, x - h * .08, y - h * .2, h * .16, h * .22, h * .03, '#f2a03d');
      c.fillStyle = '#fff'; c.fillRect(x + h * .02, y - h * .3, h * .02, h * .12);
      return true;
    case 'bag':
      panel(c, x - h * .2, y - h * .05, h * .4, h * .36, h * .05, '#c9a77a');
      c.strokeStyle = '#8a6a44'; c.lineWidth = h * .025; c.beginPath(); c.arc(x, y - h * .02, h * .1, Math.PI, 0); c.stroke();
      return true;
    case 'umbrella': {
      // Cán ô vươn cao hẳn qua đỉnh đầu (top = y - 2.10H) để tán ô che tròn trên đầu 2 người, không cắt ngang vai/cổ
      const top = y - h * 2.10;
      const tipX = x + h * .14; // nghiêng rất nhẹ tạo thế che cho người đi cạnh
      // Tay cầm gỗ chữ J dưới bàn tay nắm
      c.strokeStyle = '#6b442a'; c.lineWidth = h * .045; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y + h * .02); c.lineTo(x, y + h * .18);
      c.arc(x - h * .07, y + h * .18, h * .07, 0, Math.PI, false); c.stroke();
      // Thân cán ô kim loại
      c.strokeStyle = '#2d2830'; c.lineWidth = h * .034; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y + h * .04); c.lineTo(tipX, top - h * .38); c.stroke();
      // Tán ô vòm rộng 3D trên đỉnh đầu
      const w = h * 1.65;
      const g = c.createLinearGradient(tipX - w, top - h * .35, tipX + w, top + h * .25);
      g.addColorStop(0, '#27435a'); g.addColorStop(.45, '#4b789a'); g.addColorStop(1, '#233a4e');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(tipX - w, top + h * .24);
      c.quadraticCurveTo(tipX, top - h * .64, tipX + w, top + h * .24);
      for (let k = 4; k >= 0; k--) {
        const sx = tipX - w + (2 * w) * k / 4;
        c.quadraticCurveTo(sx + w / 4, top + h * .10, sx, top + h * .24);
      }
      c.fill();
      // Nan ô nổi nhẹ + chóp đỉnh + miếng vá cũ đặc trưng của Bo
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = h * .014;
      for (let k = 1; k < 4; k++) {
        c.beginPath(); c.moveTo(tipX, top - h * .36);
        c.quadraticCurveTo(tipX - w * .35 + (w * .7) * k / 4, top - h * .08, tipX - w + 2 * w * k / 4, top + h * .20);
        c.stroke();
      }
      panel(c, tipX - w * .24, top - h * .04, w * .20, h * .07, h * .02, '#cfa04a'); // miếng vá cũ
      return true;
    }
    case 'ladle':
      c.strokeStyle = '#9a6b42'; c.lineWidth = h * .045; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y + h * .10); c.lineTo(x + h * .06, y - h * .34); c.stroke();
      disk(c, x + h * .07, y - h * .38, h * .10, h * .07, '#b57e4e');
      return true;
    case 'milk':
      panel(c, x - h * .08, y - h * .22, h * .16, h * .24, h * .025, '#6b442a');
      panel(c, x - h * .08, y - h * .14, h * .16, h * .07, h * .01, '#f4e6cf');
      return true;
    case 'ball':
      disk(c, x, y - h * .12, h * .22, h * .22, '#e2742b');
      c.strokeStyle = '#3a2010'; c.lineWidth = Math.max(1, h * .02);
      c.beginPath(); c.moveTo(x - h * .22, y - h * .12); c.lineTo(x + h * .22, y - h * .12);
      c.moveTo(x, y - h * .34); c.lineTo(x, y + h * .10); c.stroke();
      return true;
    case 'helmet':
      disk(c, x, y - h * .14, h * .24, h * .22, '#1d1f28');
      panel(c, x - h * .06, y - h * .22, h * .26, h * .11, h * .04, '#5e88b0');
      return true;
    default: return false;
  }
}
function backpackBack(g, rig, p, pixels, cx) {
  const top = rig.torsoBox.top + (rig.shift ?? 0) + (p.yOff ?? 0) + .2 * pixels;
  panel(g, cx - .33 * pixels, top, .66 * pixels, .62 * pixels, .14 * pixels, '#6d7f6a');
  panel(g, cx - .25 * pixels, top + .3 * pixels, .5 * pixels, .26 * pixels, .07 * pixels, '#8a9c86');
}

export const ARMS = {
  rub: { armNear:[.50,.84,.09,.07], armFar:[.53,.65,.08,.07] },
  grab: { armNear:[.86,.39,.09,.07], nearMode:'open' },
  point: { armNear:[1.19,1.02,.09,.07], nearMode:'point' },
  shield: { armNear:[.65,1.35,.09,.07], armFar:[.40,.68,.07,.06] },
  clutch: { armNear:[.22,-.92,.07,.07], armFar:[.04,-1.40,.09,.07] },
  phone: { armNear:[.64,.88,.09,.07], armFar:[.04,-1.40,.10,.05] },
  cup: { armNear:[.36,-.45,.09,.07], armFar:[.04,-1.40,.10,.05] },
  umbrella: { armNear:[.34,-.24,.10,.06], armFar:[.04,-1.40,.12,.05] },
  reachLow: { armNear:[.86,.07,.08,.09], nearMode:'open' },
  torch: { armNear:[1.16,.52,.08,.09] },
  cover: { armNear:[.62,1.62,.09,.07], armFar:[.55,1.55,.08,.07], nearMode:'open' },
  hug: { armNear:[.42,.78,.09,.07], armFar:[.48,.86,.08,.07] },
  hand: { armNear:[1.02,.30,.08,.07], nearMode:'open' },
  climb: { armNear:[1.42,1.10,.08,.07], armFar:[.62,.70,.08,.07], nearMode:'open' },
  pull: { armNear:[1.10,-.10,.08,.07], armFar:[.55,.60,.08,.07], nearMode:'open' },
  support: { armNear:[1.08,.60,.08,.07], nearMode:'open' },
  brace: { armNear:[.72,.28,.09,.08], armFar:[.08,-1.28,.09,.07], nearMode:'open' },
  holdUp: { armNear:[.58,.18,.10,.06], armFar:[.06,-1.36,.10,.06] },
  reachUp: { armNear:[.12,-1.42,.12,.05], armFar:[1.95,.62,.08,.07], farHandMode:'open' },
  gripDown: { armNear:[.82,-.78,.08,.07], armFar:[-.05,-1.48,.12,.05], nearMode:'open' },
  warmClock: { armNear:[1.45,1.08,.12,.06], armFar:[1.35,.96,.12,.06], nearMode:'open', farHandMode:'open' },
  shove:     { armNear:[1.26,.46,.08,.07], armFar:[1.18,.38,.08,.07], nearMode:'open', farHandMode:'open' },
  punch:     { armNear:[1.36,.56,.08,.07], armFar:[-.28,.12,.09,.07] },
  scold:     { armNear:[1.18,.86,.08,.07], armFar:[-.18,-.58,.10,.06], nearMode:'point' },
  cower:     { armNear:[.52,.94,.09,.07], armFar:[.44,.86,.09,.07], nearMode:'open', farHandMode:'open' },
  cross:     { armNear:[.32,-.36,.10,.07], armFar:[-.24,-.40,.10,.07] },
  dribble:   { armNear:[.84,-.18,.09,.07], armFar:[.58,.12,.09,.07], nearMode:'open', farHandMode:'open', dynamic: 'dribble' },
  defend:    { armNear:[1.02,.32,.09,.07], armFar:[.92,.24,.09,.07], nearMode:'open', farHandMode:'open', dynamic: 'defend' },
  shoot:     { armNear:[1.35,1.22,.08,.07], armFar:[.95,.88,.08,.07], nearMode:'open', farHandMode:'open' },
  motoRide:  { armNear:[1.24,.28,.09,.07], armFar:[1.14,.24,.09,.07] },
  motoHug:   { armNear:[.75,-.02,.08,.06], armFar:[1.05,.04,.09,.07] },
  liftOne:   { armNear:[2.82,1.46,.32,.14], armFar:[.08,-1.36,.14,.06], armR:[2.82,1.46,.32,.14], armL:[.08,-1.36,.14,.06], nearMode:'open' },
  liftBoth:  { armNear:[2.84,1.48,.34,.14], armFar:[2.84,1.48,.34,.14], armL:[2.84,1.48,.34,.14], armR:[2.84,1.48,.34,.14], nearMode:'open', farHandMode:'open' },
};


// Arms rest by default (skill rule: hands hang naturally / rest on the lap).
// An authored gesture plays as a beat: on while speaking, otherwise a short
// duty cycle with eased transitions. Holds, grips, props and walking swing
// are never overridden.
const HOLD_ARMS=new Set(['torch','pull','climb','hand','cover','support','reachLow','reachUp','holdUp','liftOne','liftBoth','gripDown','umbrella','warmClock','shove','punch','cower','cross','dribble','defend','shoot','motoRide','motoHug']);
const REST_STAND={armNear:[.06,-1.36,.12,.05],armFar:[.04,-1.40,.12,.05]};
const REST_SIT={armNear:[.18,-.55,.14,.1],armFar:[.12,-.62,.14,.1]};
function liveArms(a,t,talking,ordinary,seed,seated){
  const walking=a.route&&a.velocity&&Math.hypot(...a.velocity)>.005;
  if(walking&&!a.armLock) return {};
  // Không đung đưa tay khi đứng yên (loại bỏ lỗi lắc lư qua lại nhẹ); chỉ cử động tự nhiên khi nói hoặc diễn cử chỉ
  const sway = talking ? Math.sin(t * (2.6 + (seed % 3) * .25) + seed * 1.7) * .035 : 0;
  const sway2 = talking ? Math.cos(t * (2.1 + (seed % 4) * .2) + seed * 2.3) * .03 : 0;
  const baseRest=seated?REST_SIT:{armNear:ordinary.armNear??REST_STAND.armNear,armFar:ordinary.armFar??REST_STAND.armFar};
  const rest={
    armNear:[baseRest.armNear[0]+sway,baseRest.armNear[1]+sway2,...baseRest.armNear.slice(2)],
    armFar:[baseRest.armFar[0]-sway*.7,baseRest.armFar[1]-sway2*.7,...baseRest.armFar.slice(2)],
  };
  if(!a.arm) return rest;
  const g=ARMS[a.arm]; if(!g) return rest;
  if(HOLD_ARMS.has(a.arm)||a.prop||a.armLock){
    if (g.dynamic === 'dribble') {
      // Nhịp tay đập bóng rổ khớp tuyệt đối chu kỳ bóng nảy (2.15 Hz)
      const u = cyc(t * 2.15, 1);
      const lift = 1 - (2 * u - 1) ** 2; // 0 khi bóng chạm sàn, 1 khi bóng nảy lên tay
      return {
        ...g,
        armNear: [.82 + .08 * lift, -.52 + .58 * lift, .09, .07],
        armFar:  [.56 + .06 * Math.sin(t * 4.2), .10 + .12 * Math.cos(t * 4.2), .09, .07],
      };
    }
    if (g.dynamic === 'defend') {
      // Tay giang rộng phòng thủ linh hoạt theo nhịp trượt ngang
      const w1 = Math.sin(t * 5.2), w2 = Math.cos(t * 4.6);
      return {
        ...g,
        armNear: [1.05 + .14 * w1, .28 + .22 * w2, .09, .07],
        armFar:  [.92 - .14 * w1,  .22 - .18 * w2, .09, .07],
      };
    }
    return {
      ...g,
      ...(g.armNear?{armNear:[g.armNear[0]+sway*.45,g.armNear[1]+sway2*.55,...g.armNear.slice(2)]}:{}),
      ...(g.armFar?{armFar:[g.armFar[0]-sway*.35,g.armFar[1]-sway2*.45,...g.armFar.slice(2)]}:{}),
    };
  }
  let w;
  if(talking) w=.78+.22*Math.sin(t*3.8+seed);
  else{
    const period=3.8+(seed%5)*.32, on=2.0;
    const u=((t+seed*1.913)%period+period)%period;
    const ramp=(x,a0,a1)=>Math.min(1,Math.max(0,(x-a0)/(a1-a0)));
    const e=x=>x*x*(3-2*x);
    w=e(ramp(u,0,.40))*(1-e(ramp(u,on,on+.40)));
  }
  const mix=(r,q)=>q?(r??q).map((v,i)=>v+((q[i]??v)-v)*w):r;
  return {
    armNear:mix(rest.armNear,g.armNear??rest.armNear),
    armFar:mix(rest.armFar,g.armFar??rest.armFar),
    ...(w>.55&&g.nearMode?{nearMode:g.nearMode}:{}),
  };
}

export function actor(name, x, z, dir, options = {}) {
  return { name, x, z, dir, action: 'idle', outfit: 'school', ...options, ...(options.seatDir&&!options.dir?{dir:options.seatDir}:{}) };
}

export const WALK_STRIDE=.95, RUN_STRIDE=1.45;
export const WALK_SPEED=1.18, RUN_SPEED=2.75;

// Natural pacing: authored keys give the path and the start time. The walker
// covers it at a human speed with a short ease in/out, then holds at the end.
export function paced(keys,speed){
  const start=keys[0][0], end=keys.at(-1)[0];
  let total=0;const lengths=[0];
  for(let i=1;i<keys.length;i++){total+=Math.hypot(keys[i][1]-keys[i-1][1],keys[i][2]-keys[i-1][2]);lengths.push(total);}
  if(total<.02)return keys;
  const natural=total/speed+.30;
  if(natural>=end-start)return keys;
  const out=lengths.map((d,i)=>[start+natural*(d/total),keys[i][1],keys[i][2]]);
  out.push([end,keys.at(-1)[1],keys.at(-1)[2]]);
  return out;
}

export function move(name,t,keys,{dir,run=false,pace=true,...options}={}) {
  const explicitRest=dir!==undefined, rest=dir??[0,-1];
  if(pace)keys=paced(keys,run?RUN_SPEED:WALK_SPEED);
  const [x,z]=sample(keys,t);
  let distance=0, total=0, velocity=[0,0];
  const route=keys.map(([at,px,pz],index)=>{
    if(index>0){
      const [before,ax,az]=keys[index-1];
      const dx=px-ax,dz=pz-az,length=Math.hypot(dx,dz);
      distance+=length*ramp(t,before,at);
      total+=length;
      if(t>=before&&t<at) velocity=[dx/(at-before),dz/(at-before)];
    }
    return [total,px,pz];
  });
  const active=Math.hypot(...velocity)>.005;
  const floor=typeof options.floor==='function'?options.floor(z):options.floor;
  if(!active){
    // Idle before or after the route: keep facing along the path (start or
    // finish heading) unless the scene sets an explicit rest direction.
    let face=rest;
    if(!explicitRest&&keys.length>1){
      const [a,b]=t<=keys[0][0]?[keys[0],keys[1]]:[keys.at(-2),keys.at(-1)];
      const dx=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dz);
      if(l>.01)face=[dx/l,dz/l];
    }
    return actor(name,x,z,face,{...options,floor});
  }
  const [sx,sz]=sample(keys,t-.11);
  const [ex,ez]=sample(keys,t+.11);
  const smooth=[ex-sx,ez-sz];
  const heading=smooth[0]*velocity[0]+smooth[1]*velocity[1]>0?smooth:velocity;
  const length=Math.hypot(...heading);
  const heading1=heading.map(n=>n/length);
  return actor(name,x,z,heading1,{...options,floor,action:run?'run':'walk',distance,route,velocity,total});
}

function propDraw(c, grip, h, kind, t, hot, outward=1, fade=0) {
  const [x,y] = grip.grip;
  if (fade) c.globalAlpha *= Math.max(0,1-fade);
  if (schoolProp(c, x, y, h, kind, t)) return;
  if (kind === 'phone' || kind === 'live') {
    panel(c, x-h*.075,y-h*.23,h*.16,h*.27,h*.019,'#171d2a');
    panel(c, x-h*.06,y-h*.20,h*.128,h*.208,h*.010,'#608ba6');
    if (kind === 'live') disk(c,x+h*.035,y-h*.171,h*.020,h*.020,'#ff7469');
    return;
  }
  if (kind === 'mug') {
    panel(c,x+h*.068,y-h*.105,h*.074,h*.11,h*.029,'#e4c9a1');
    panel(c,x+h*.083,y-h*.082,h*.037,h*.063,h*.017,'#634542');
    panel(c,x-h*.10,y-h*.136,h*.20,h*.19,h*.027,'#d1a477');
    disk(c,x,y-h*.133,h*.10,h*.036,'#3f292b');
    if(hot) glow(c,x,y-h*.25,h*.11,'rgba(232,231,230,.28)');
    return;
  }
  if (kind === 'torch' || kind === 'poker') {
    c.strokeStyle = kind === 'torch' ? '#815742' : '#252e36';
    c.lineWidth = h * .085; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x-h*.10*outward,y+h*.22); c.lineTo(x+h*.34*outward,y-h*.40); c.stroke();
    if (kind === 'torch') fire(c, x+h*.34*outward, y-h*.36, h*.40, t, .95);
    else disk(c, x+h*.14, y-h*.53, h*.044, h*.042, '#fb9959');
    return;
  }
  if (kind === 'logs') {
    for (let j = 0; j < 3; j++) {
      panel(c,x-h*.31+j*h*.064,y-h*.17+j*h*.079,h*.64,h*.10,h*.035,'#78553f');
      disk(c,x+h*.30+j*h*.064,y-h*.12+j*h*.079,h*.045,h*.053,'#be9263');
    }
  } else if (kind === 'journal') {
    panel(c,x-h*.19,y-h*.18,h*.37,h*.29,h*.03,'#5e372c');
    panel(c,x-h*.135,y-h*.142,h*.288,h*.224,h*.013,'#dbc39c');
  } else if (kind === 'curtains') {
    for (let j = 0; j < 2; j++) {
      panel(c,x-h*.30+j*h*.10,y-h*.22+j*h*.07,h*.52,h*.34,h*.08,j?'#b06a7f':'#566b7c');
      c.strokeStyle=j?'#f0c7a8':'#b9a583';c.lineWidth=h*.018;
      for(let k=0;k<3;k++){c.beginPath();c.moveTo(x-h*.24+j*h*.1+k*h*.15,y-h*.2+j*h*.07);c.lineTo(x-h*.20+j*h*.1+k*h*.15,y+h*.1+j*h*.07);c.stroke();}
    }
  } else if (kind === 'curtainOne') {
    panel(c,x-h*.24,y-h*.20,h*.46,h*.40,h*.08,'#b06a7f');
    c.strokeStyle='#f0c7a8';c.lineWidth=h*.018;
    for(let k=0;k<3;k++){c.beginPath();c.moveTo(x-h*.17+k*h*.15,y-h*.18);c.lineTo(x-h*.13+k*h*.15,y+h*.18);c.stroke();}
  } else if (kind === 'cloth') {
    panel(c,x-h*.19,y-h*.075,.34*h,.27*h,.036*h,'#b4a08d');
  } else if (kind === 'sweater' || kind === 'coat') {
    // held up by the shoulders: body, two hanging sleeves, rib hem, knit/plaid detail
    const coat = kind === 'coat';
    const [base, dark, light] = coat ? ['#6f4a5e','#4a2f40','#9a7088'] : ['#a07c58','#77573b','#c9a57c'];
    const W = h*(coat?.46:.42), L = h*(coat?.72:.46), top = y+h*.02;
    const g = c.createLinearGradient(x-W/2,0,x+W/2,0);
    g.addColorStop(0,dark); g.addColorStop(.45,light); g.addColorStop(1,dark);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x-W*.30,top); c.lineTo(x+W*.30,top);
    c.lineTo(x+W*.52,top+h*.08); c.lineTo(x+W*.50,top+L); c.lineTo(x-W*.50,top+L); c.lineTo(x-W*.52,top+h*.08);
    c.closePath(); c.fill();
    for (const sd of [-1,1]) {           // sleeves
      c.fillStyle = sd<0 ? dark : base;
      c.beginPath();
      c.moveTo(x+sd*W*.50,top+h*.06); c.lineTo(x+sd*W*.70,top+L*.85); c.lineTo(x+sd*W*.56,top+L*.88); c.lineTo(x+sd*W*.44,top+h*.20);
      c.closePath(); c.fill();
      panel(c,x+sd*W*.63-h*.05,top+L*.82,h*.10,h*.06,h*.02,dark);
    }
    c.fillStyle = dark; c.beginPath(); c.ellipse(x,top+h*.01,W*.20,h*.045,0,0,Math.PI); c.fill(); // neckline
    c.strokeStyle = coat ? 'rgba(255,220,235,.35)' : 'rgba(80,55,35,.55)'; c.lineWidth = h*.014;
    if (coat) {
      for (let k=1;k<4;k++){c.beginPath();c.moveTo(x-W*.5,top+L*k/4);c.lineTo(x+W*.5,top+L*k/4);c.stroke();}
      for (let k=-1;k<=1;k++){c.beginPath();c.moveTo(x+k*W*.25,top+h*.05);c.lineTo(x+k*W*.25,top+L);c.stroke();}
      for (let k=0;k<3;k++) disk(c,x+W*.08,top+L*(.25+k*.2),h*.018,h*.018,'#e9d3a7');
    } else {
      for (let k=-2;k<=2;k++){c.beginPath();for(let j=0;j<=6;j++){const yy=top+h*.06+j*(L-h*.1)/6;c.lineTo(x+k*W*.18+(j%2?h*.018:-h*.018),yy);}c.stroke();}
      panel(c,x-W*.5,top+L-h*.07,W,h*.07,h*.02,dark);
    }
  }
}

export function faceDirection(cam, a) {
  if(!a.dir) console.warn("no dir", a.name); const [dx,dz]=a.dir??[0,-1];
  if(!a.route){
    const here=cam.toView([a.x,0,a.z]);
    const forward=cam.toView([a.x+dx,0,a.z+dz]);
    return a.view??pickDir8(forward[0]-here[0],forward[2]-here[2],{action:a.action});
  }
  const [ex,,ez]=cam.eye;
  const ox=a.x-ex,oz=a.z-ez;
  const radial=Math.max(.05,Math.hypot(ox,oz));
  return pickDir8((dx*oz-dz*ox)/radial,(dx*ox+dz*oz)/radial,{action:a.action});
}

function emote(g, kind, rig, pixels, t, back) {
  const [rx, ry] = rig.head;
  const top = ry + (rig.shift ?? 0) - .66*pixels;
  g.save();
  if (kind === '!' || kind === '!!') {
    const n = kind.length;
    for (let i = 0; i < n; i++) {
      const x = rx + (i - (n-1)/2)*.17*pixels, bob = Math.sin(t*14+i)*pixels*.02;
      g.fillStyle = '#ffdf5c'; g.strokeStyle = '#3b2a1f'; g.lineWidth = pixels*.03;
      g.beginPath(); g.moveTo(x-.045*pixels, top-.28*pixels+bob); g.lineTo(x+.045*pixels, top-.28*pixels+bob); g.lineTo(x+.02*pixels, top-.02*pixels+bob); g.lineTo(x-.02*pixels, top-.02*pixels+bob); g.closePath(); g.stroke(); g.fill();
      disk(g, x, top+.06*pixels+bob, .035*pixels, .035*pixels, '#ffdf5c');
    }
  } else if (kind === 'steam') {
    for (let i = 0; i < 4; i++) {
      const ph = cyc(t*1.6 + i*.25, 1), side = i%2 ? 1 : -1;
      g.globalAlpha = (1-ph)*.8;
      disk(g, rx + side*(.22+.12*ph)*pixels, top + .25*pixels - ph*.35*pixels, (.06+.07*ph)*pixels, (.05+.05*ph)*pixels, '#ffffff');
    }
  } else if (kind === 'sweat') {
    const x = rx + .36*pixels, y = ry - .18*pixels + cyc(t*1.2,1)*.10*pixels;
    g.fillStyle = '#9fdcff'; g.beginPath(); g.moveTo(x, y-.07*pixels); g.quadraticCurveTo(x+.05*pixels, y, x, y+.04*pixels); g.quadraticCurveTo(x-.05*pixels, y, x, y-.07*pixels); g.fill();
  } else if (kind === 'zzz') {
    for (let i = 0; i < 3; i++) {
      const ph = cyc(t*.45 + i/3, 1);
      g.globalAlpha = Math.sin(ph*Math.PI);
      label(g, 'z', rx + (.20+.22*ph)*pixels, top + .10*pixels - ph*.45*pixels, (.10+.10*ph)*pixels, { color:'#dfe9ff' });
    }
  } else if (kind === 'heart') {
    const ph = cyc(t*.6, 1); g.globalAlpha = Math.sin(ph*Math.PI);
    label(g, '♥', rx + .30*pixels, top + .1*pixels - ph*.2*pixels, .2*pixels, { color:'#ff7a9a' });
  } else if (kind === 'vein') {
    // Gân tức giận giật trên thái dương (tức giận nhưng không thể làm gì!)
    const pulse = 1 + .14 * Math.sin(t * 14);
    const vx = rx + .28 * pixels, vy = ry - .26 * pixels, r = .09 * pixels * pulse;
    g.strokeStyle = '#ff3b4a'; g.lineWidth = Math.max(2, .034 * pixels); g.lineCap = 'round';
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      g.beginPath(); g.moveTo(vx + sx * r, vy + sy * r * .3); g.quadraticCurveTo(vx + sx * r * .25, vy + sy * r * .25, vx + sx * r * .3, vy + sy * r); g.stroke();
    }
  }
  g.restore();
}

const sprites = new Map();
export function drawActor(l, a, t, light, talking) {
  const c = l.context;
  const groundY = a.floor ?? 0;
  const foot = l.camera.point([a.x,groundY,a.z]);
  if (!foot || foot.depth < .55 || foot.x < -470 || foot.x > 2390) return;
  const isSeated = a.seat !== undefined;
  const bodyDir = isSeated && a.seatDir
    ? faceDirection(l.camera, { ...a, dir: a.seatDir })
    : faceDirection(l.camera, a);
  const headDir = isSeated && a.seatDir ? faceDirection(l.camera, a) : bodyDir;
  const h = (headMeters[a.name] ?? .48) * (a.size ?? 1);
  const preset = clothing[a.name]?.[a.outfit] ?? a.design ?? supportingCast[(a.seed ?? 0) % supportingCast.length];
  const pixels = (preset.sizeScale ?? 1) * h * foot.ppm;
  if (pixels < 12) return;

  const w = Math.ceil((pixels * 5.5 + 32)/64)*64;
  const ht = Math.ceil((pixels * 6.25 + 36)/64)*64;
  const previous = sprites.get(a.name);
  const sprite = previous?.width === w && previous.height === ht ? previous : new OffscreenCanvas(w, ht);
  sprites.set(a.name,sprite);
  const g = sprite.getContext('2d');
  g.clearRect(0,0,w,ht);
  // Khi đội mũ bảo hiểm full-face: ẩn toàn bộ tóc/kẹp tóc để mũ trùm kín gọn gàng không lòi tóc ra ngoài; buff: hình thái lực điền
  const s = { ...preset, H:pixels, sizeScale:1, ...(a.buff ? { buff: true } : {}), ...(a.helmet === 'full' ? { hair: null, hat: null, clipCol: null, hairCol: null } : {}) };
  const seed = a.seed ?? {bo:3,cleo:8,max:11,tanner:19,sterling:23,chairman:29,okafor:31,principal:37}[a.name] ?? 1;
  const run = a.action === 'run';
  const cx = w/2;
  const cy = pixels*4.36;
  const seatPt = isSeated ? l.camera.point([a.x, a.seat, a.z]) : null;
  const seatHeightPx = isSeated
    ? Math.max(pixels * .42, Math.min(pixels * 1.05, seatPt ? (foot.y - seatPt.y) : pixels * .72))
    : undefined;
  const seatY = isSeated ? (cy - seatHeightPx) : undefined;
  const edge = a.route ? ease(Math.min(1, a.distance / .26, Math.max(0, (a.total - a.distance) / .26))) : 1;
  const ordinary = anim8(isSeated ? 'sit' : a.action, bodyDir, a.route ? a.distance : t, {
    S: s, seed,
    speed: Math.PI * 2 / (run ? RUN_STRIDE : WALK_STRIDE),
    amp: a.route ? (.35 + .65 * edge) : undefined,
    seatY, groundY: cy, seatHeight: seatHeightPx,
    expr: a.expr ?? 'calm',
  });
  if (isSeated && headDir !== bodyDir) {
    const headBase = anim8('idle', headDir, t, { S: s, seed });
    if (!headBase.back && !ordinary.back) {
      ordinary.headTurn = headBase.headTurn;
      ordinary.look = headBase.look;
    }
  }
  const custom = a.pose ? poseByAngle(a.pose, bodyDir, t, { dir: ordinary.f }) : {};
  const originX = foot.x - cx + (a.shiver ? Math.sin(t*47+seed)*pixels*.010*a.shiver : 0);
  const tilt = a.tilt ?? 0;
  const fallPivot = cy - 1.95*pixels;
  const fallDrop = Math.max(0, (1.95*(1-Math.cos(tilt))-.20*Math.abs(Math.sin(tilt)))*pixels);
  const originY = foot.y - cy + fallDrop;
  const other = a.torchAvoid && l.camera.point([a.torchAvoid[0], groundY, a.torchAvoid[1]]);
  const torchSide = other ? (other.x >= foot.x ? -1 : 1) : null;
  const farSide = ordinary.back && Math.abs(ordinary.turn) >= .22 ? -ordinary.f : ordinary.f;
  const useFar = torchSide === null ? a.propFar : torchSide === farSide;
  const carry = [1.18,.50,.92,1.06], free = [.16,-1.25,.16,.19];
  const pose = torchSide === null ? liveArms(a, t, talking, ordinary, seed, isSeated) : {
    armL:undefined, armR:undefined, armNear:useFar?free:carry, armFar:useFar?carry:free,
  };
  const grip = a.prop ? (ctx, hand, d) => propDraw(ctx, hand, d, a.prop, t, true, torchSide ?? 1, a.propFade ?? 0) : undefined;
  // Loại bỏ lắc thân qua lại khi đứng yên; chỉ nhấn nhẹ phần thân/đầu khi nhân vật đang nói
  const liveSway = (!a.route && a.action !== 'lie' && talking)
    ? Math.sin(t * (2.2 + (seed % 4) * .20) + seed * 2.1) * .016
    : 0;
  const headDrift = (!a.route && !ordinary.back && a.action !== 'lie' && talking)
    ? Math.sin(t * (1.2 + (seed % 3) * .18) + seed * 3.1) * .055
    : 0;
  const headNod = (!ordinary.back && a.action !== 'lie' && talking)
    ? .042 * Math.sin(t * 5.2 + seed)
    : 0;
  const browLift = talking ? .042 * Math.max(0, Math.sin(t * 4.8 + seed)) : .012 * Math.sin(t * 1.1 + seed * 2.7);
  const gazeMicro = (!ordinary.back && !a.route) ? Math.sin(t * .85 + seed * 2.3) * .055 : 0;
  const mouthEnv = .18 + .72 * Math.abs(Math.sin(t * 13.8 + seed * .7)) * (.55 + .45 * Math.abs(Math.sin(t * 5.4 + seed * 1.9)));
  const p = {
    ...ordinary, ...custom, ...pose,
    blink: a.eyesClosed ? 1 : blinkWave(t, seed),
    x: cx, y: cy,
    ...(seatY !== undefined ? { seatY } : {}),
    headTurn: (ordinary.headTurn ?? ordinary.turn ?? 0) + headDrift,
    gaze: (ordinary.gaze ?? 0) + gazeMicro,
    down: (ordinary.down ?? 0) + headNod,
    expr: a.expr ?? ordinary.expr ?? 'calm',
    talking,
    browLift,
    mouthOpen: talking ? mouthEnv : 0,
    torsoRot: (a.lean ?? custom.torsoRot ?? ordinary.torsoRot ?? 0) + liveSway,
    hideFarLeg: !!a.hideFarLeg,
    hideNearLeg: !!a.hideNearLeg,
    farHidden: !!a.farHidden,
    nearHidden: !!a.nearHidden,
    farHidden: !!a.farHidden,
    ...(a.tilt ? { bodyRot: 0 } : {}),
    prop: a.prop === 'torch' && useFar ? undefined : grip,
    farProp: a.prop === 'torch' && useFar ? grip : undefined,
  };
  setCanvas(w, ht);
  const rig = person(g, s, p);
  if (a.backpack && !isSeated && ordinary.back) backpackBack(g, rig, p, pixels, cx);
  const withHeadTransform = (fn) => {
    g.save();
    if (p.yOff) g.translate(0, p.yOff);
    if (p.bodyRot) {
      g.translate(p.x, p.y);
      g.rotate(p.bodyRot);
      g.translate(-p.x, -p.y);
    }
    if (rig.shift) g.translate(0, rig.shift);
    const hipX = p.hipX || 0, tRot = p.torsoRot || 0;
    if (Math.abs(tRot) > 1e-4 || Math.abs(hipX) > 1e-4) {
      g.translate(rig.torsoBox.cx + hipX, rig.torsoBox.hip);
      if (tRot) g.rotate(tRot);
      g.translate(-rig.torsoBox.cx, -rig.torsoBox.hip);
    }
    fn();
    g.restore();
  };
  const rawTurn = p.turn ?? 0;
  const rawHeadTurn = Math.max(-1, Math.min(1, p.headTurn ?? rawTurn));
  const faceYaw = Math.max(-1, Math.min(1, (p.look ?? .58) * rawHeadTurn + (p.gaze ?? 0)));
  const faceDown = p.down || 0;
  if (a.flush && !ordinary.back) {
    withHeadTransform(() => {
      const [rx, ry] = rig.head, R = rig.R;
      const k = typeof a.flush === 'number' ? a.flush : 1;
      const fx = rx + faceYaw * R * .38, fy = ry + faceDown * R * .22;
      const tint = a.name === 'bo' ? '255,92,120' : '238,96,128';
      g.save();
      g.beginPath(); g.arc(rx, ry, R * .97, 0, Math.PI * 2); g.clip();
      for (const sd of [-1, 1]) {
        const farAmt = Math.min(1, Math.max(0, -sd * faceYaw / .35));
        const sq = lerp(1, .7, farAmt), sp = lerp(1, .8, farAmt);
        const cxCheek = fx + sd * R * .35 * sp;
        const cyCheek = fy + R * .23;
        const rad = R * (.22 + .07 * Math.min(1.5, k - .6)) * sq;
        glow(g, cxCheek, cyCheek, rad, `rgba(${tint},${Math.min(.92, .56 * k)})`);
        if (k > 1.4) {
          g.save();
          g.strokeStyle = `rgba(214,70,104,${Math.min(.75, .48 * (k - 1))})`;
          g.lineWidth = Math.max(1, R * .034); g.lineCap = 'round';
          for (let n = -1; n <= 1; n++) {
            const bx = cxCheek + n * R * .065 * sq, by = cyCheek - R * .02;
            g.beginPath(); g.moveTo(bx - R * .025, by); g.lineTo(bx + R * .025, by + R * .07); g.stroke();
          }
          g.restore();
        }
      }
      g.restore();
    });
  }
  if (a.nosebleed && !ordinary.back) {
    withHeadTransform(() => {
      const [rx, ry] = rig.head, R = rig.R;
      const u = Math.min(1, a.nosebleed);
      const nx = rx + faceYaw * R * .40, ny = ry + faceDown * R * .22 + R * .18;
      g.save();
      g.beginPath(); g.arc(rx, ry, R * .97, 0, Math.PI * 2); g.clip();
      g.lineCap = 'round';
      for (const side of [-1, 1]) {
        const sx = nx + side * R * .075, len = R * (.12 + .26 * u) * (side > 0 ? 1 : .82);
        const grad = g.createLinearGradient(sx, ny, sx, ny + len);
        grad.addColorStop(0, '#ff4057'); grad.addColorStop(1, '#c3122e');
        g.strokeStyle = grad; g.lineWidth = Math.max(1.2, R * .062);
        g.beginPath(); g.moveTo(sx, ny); g.quadraticCurveTo(sx + side * R * .02, ny + len * .6, sx, ny + len); g.stroke();
        disk(g, sx, ny + len + R * .02, R * .044, R * .055, '#d21835');
      }
      g.restore();
    });
  }
  if (a.helmet === 'full') {
    // Mũ bảo hiểm full-face cỡ lớn (R * 1.32) trùm kín hoàn toàn đầu & tóc, kính chắn gió tối màu, sọc thể thao
    withHeadTransform(() => {
      const [rx, ry] = rig.head, R = rig.R;
      const f = ordinary.f || 1;
      const shellCol = a.helmetCol ?? (a.name === 'cleo' ? '#181a22' : '#1b2436');
      const stripeCol = a.helmetStripe ?? (a.name === 'cleo' ? '#c82b38' : '#e67e22');
      g.save();
      const hg = g.createRadialGradient(rx - f * R * .25, ry - R * .38, R * .18, rx, ry, R * 1.48);
      hg.addColorStop(0, '#444b5e'); hg.addColorStop(.45, shellCol); hg.addColorStop(1, '#0b0c10');
      g.fillStyle = hg;
      g.beginPath();
      g.arc(rx, ry - R * .05, R * 1.30, Math.PI * .74, Math.PI * 2.26);
      g.quadraticCurveTo(rx + f * R * 1.48, ry + R * .48, rx + f * R * 1.24, ry + R * .94);
      g.quadraticCurveTo(rx + f * R * .18, ry + R * 1.14, rx - f * R * 1.10, ry + R * .88);
      g.closePath(); g.fill();
      // Viền cao su đáy mũ
      g.strokeStyle = '#2d323e'; g.lineWidth = Math.max(2, R * .08);
      g.beginPath(); g.moveTo(rx - f * R * 1.05, ry + R * .85); g.quadraticCurveTo(rx + f * R * .15, ry + R * 1.10, rx + f * R * 1.20, ry + R * .90); g.stroke();
      // Sọc thể thao chạy dọc đỉnh mũ
      g.strokeStyle = stripeCol; g.lineWidth = Math.max(2.5, R * .16); g.lineCap = 'round';
      g.beginPath(); g.arc(rx, ry - R * .05, R * 1.18, -Math.PI * .80, -Math.PI * .20); g.stroke();
      // Kính chắn gió full-face tối màu có vệt phản chiếu sáng
      if (!ordinary.back) {
        const vx = rx + f * R * .14, vy = ry - R * .28;
        g.fillStyle = '#121a26';
        g.beginPath();
        g.moveTo(vx, vy);
        g.quadraticCurveTo(vx + f * R * 1.04, vy - R * .06, vx + f * R * 1.24, vy + R * .18);
        g.lineTo(vx + f * R * 1.16, vy + R * .68);
        g.quadraticCurveTo(vx + f * R * .54, vy + R * .76, vx + f * R * .04, vy + R * .52);
        g.closePath(); g.fill();
        g.strokeStyle = '#7c889e'; g.lineWidth = Math.max(1.5, R * .048); g.stroke();
        g.strokeStyle = 'rgba(210,235,255,.58)'; g.lineWidth = Math.max(1.8, R * .075);
        g.beginPath(); g.moveTo(vx + f * R * .38, vy + R * .14); g.lineTo(vx + f * R * .86, vy + R * .46); g.stroke();
        panel(g, rx + f * R * .88 - R * .12, ry + R * .68, R * .26, R * .13, R * .04, '#2f3542');
      }
      g.restore();
    });
  }
  if (a.emote) withHeadTransform(() => emote(g, a.emote, { ...rig, shift: 0 }, pixels, t, ordinary.back));
  shadow(l, a.x, a.z, .33*h, .23*h, isSeated ? .17 : .28, .009 + groundY);
  let sortZ = a.z;
  if (a.belowEdge !== undefined && l.camera.eye[2] > a.belowEdge && a.z < a.belowEdge && (a.floor ?? 0) < .2) sortZ = a.z - 6;
  l.drawAt([a.x, isSeated ? a.seat : groundY + .57, sortZ], () => {
    c.save();
    // Hiệu ứng AURA năng lượng sắc nét kiểu anime (ngọn lửa khí năng lượng bốc lên + tia sét nhỏ + vòng sóng dưới chân, KHÔNG che mờ nhân vật!)
    if (a.buff || a.aura) {
      const ax = foot.x, ay = foot.y - pixels * 1.55, ar = pixels * 1.35;
      c.save();
      c.globalCompositeOperation = 'lighter';
      const pulse = 0.92 + 0.10 * Math.sin(t * 14);
      const ag = c.createRadialGradient(ax, ay, ar * .25, ax, ay, ar * 1.25 * pulse);
      ag.addColorStop(0, 'rgba(255,220,120,.24)');
      ag.addColorStop(.62, 'rgba(255,110,175,.16)');
      ag.addColorStop(1, 'rgba(255,90,160,0)');
      c.fillStyle = ag;
      c.beginPath(); c.ellipse(ax, ay, ar * 1.05 * pulse, ar * 1.38 * pulse, 0, 0, Math.PI * 2); c.fill();
      // 10 ngọn lửa năng lượng sắc nhọn bốc lên quanh viền ngoài cơ thể
      for (let i = 0; i < 10; i++) {
        const ph = ((t * 2.8 + i * .11) % 1);
        const side = i % 2 ? 1 : -1;
        const spread = pixels * (.55 + (i % 3) * .22);
        const bx = ax + side * spread + Math.sin(t * 9 + i) * pixels * .08;
        const by = foot.y - ph * pixels * 2.75;
        const fw = pixels * .10 * (1 - ph * .6), fh = pixels * (.48 + .25 * Math.sin(t * 12 + i));
        c.fillStyle = i % 2 ? `rgba(255,224,110,${(.72 * Math.sin(ph * Math.PI)).toFixed(2)})` : `rgba(255,120,185,${(.62 * Math.sin(ph * Math.PI)).toFixed(2)})`;
        c.beginPath();
        c.moveTo(bx, by - fh);
        c.quadraticCurveTo(bx + fw, by - fh * .35, bx + fw * .5, by);
        c.lineTo(bx - fw * .5, by);
        c.quadraticCurveTo(bx - fw, by - fh * .35, bx, by - fh);
        c.closePath(); c.fill();
      }
      // Vòng sóng năng lượng sắc nét dưới chân
      const wr = ((t * 1.8) % 1) * pixels * 1.55;
      c.strokeStyle = `rgba(255,220,120,${(.75 * (1 - (t * 1.8) % 1)).toFixed(2)})`;
      c.lineWidth = Math.max(2, pixels * .036);
      c.beginPath(); c.ellipse(foot.x, foot.y - pixels * .05, wr, wr * .24, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
    }
    c.translate(originX,originY);
    if (tilt) {
      c.translate(cx,fallPivot);
      c.rotate(tilt);
      c.translate(-cx,-fallPivot);
    }
    crispRim(c,sprite,{ col:light, alpha:.74, ox:-2.2, oy:-1.4, backOx:1.6, backOy:1.2, backCol:'rgba(119,164,195,.22)' });
    c.drawImage(sprite,0,0);
    c.restore();
  });
  setCanvas(1920,1080);
}


// ── Quần chúng học đường: chỗ đứng/ngồi do bối cảnh cấp, vai & cử chỉ riêng (crowdAct), seed cố định ──
export function extras(spots, t, { seed = 0, look, pool = STUDENTS, eventTime, react } = {}) {
  const roles = ['phone', 'chat', 'wait', 'chat', 'phone', 'wait', 'chat', 'notebook'];
  return spots.map((spot, i) => {
    const [gx, gz, opt = {}] = spot;
    const s = seed * 37 + i * 7 + 3;
    const role = opt.role ?? roles[(i + seed) % roles.length];
    const act = crowdAct(role === 'notebook' ? 'wait' : role, t, s);
    let dir = opt.dir;
    const fired = eventTime !== undefined && t >= eventTime + .12 * (i % 5);
    if (look && (fired || eventTime === undefined && !opt.dir)) {
      const dx = look[0] - gx, dz = look[1] - gz, l = Math.hypot(dx, dz) || 1; dir = [dx / l, dz / l];
    }
    if (!dir) dir = [(i % 2 ? .5 : -.5), -.86];
    const arm = fired && react ? react : role === 'phone' ? 'phone' : role === 'notebook' ? 'cup' : (i % 5 === 2 ? 'point' : undefined);
    const prop = fired && react ? undefined : role === 'phone' ? 'phone' : role === 'notebook' ? 'notebook' : undefined;
    return actor(`x${seed}_${i}`, gx, gz, dir, {
      seed: s, design: opt.design ?? pool[(i * 5 + seed * 3) % pool.length],
      expr: fired && react === 'cover' ? 'shock' : fired ? (opt.expr ?? 'shock') : (act.expr ?? 'calm'),
      size: opt.size ?? (.9 + .1 * noise(s + 23)), arm, prop,
      ...(opt.seat !== undefined ? { seat: opt.seat, seatDir: dir } : {}),
    });
  });
}
