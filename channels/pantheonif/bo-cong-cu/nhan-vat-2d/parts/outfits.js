import { ell, rr, clamp01, mix } from '../core/canvas.js';
// Cylindrical 3D projection for front-chest outfit details at any turn angle (-1..1).
// At front view (f=0): midX=cx, sqX=1 (100% identical to original flat design).
// At 3/4 & side view (|f|>0): shifts centerline smoothly toward front chest edge and foreshortens width.
function frontGeom(cx, tw, f = 0) {
  const t = Math.max(-1, Math.min(1, f || 0));
  const absT = Math.abs(t);
  const midX = cx + t * tw * mix(.22, .44, absT);
  const sqX = mix(1, .34, absT * absT);
  const rx = (off) => midX + off * sqX;
  return { t, absT, midX, sqX, rx };
}

function torsoDetails(c, spec, x, top, hip, w, h, back = false, f = 0) {
  function seam(ax, ay, bx, by, contrast = .30) {
    c.lineCap = 'round';
    c.lineWidth = h * .022;
    c.strokeStyle = 'rgba(32,24,39,' + contrast + ')';
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    c.lineWidth = h * .010;
    c.strokeStyle = 'rgba(251,230,211,' + contrast * .64 + ')';
    c.beginPath(); c.moveTo(ax, ay - .014 * h); c.lineTo(bx, by - .014 * h); c.stroke();
  }
  if (back) {
    seam(x - .36 * w, top + .14 * h, x + .36 * w, top + .14 * h, .18);
    seam(x, top + .14 * h, x, hip - .14 * h, .16);
    return;
  }
  const { absT, rx } = frontGeom(x, w, f);
  const showSide = (side) => absT < .42 || side * Math.sign(f) <= 0; // hide far pocket rotated behind torso
  if (spec.torso === '#2a2933' && spec.cuff === '#e8702a') {
    for (const side of [-1, 1]) {
      if (showSide(side)) seam(rx(side * .36 * w), hip - .30 * h, rx(side * .18 * w), hip - .22 * h, .46);
    }
  } else if (spec.torso === '#5fa35a' && spec.hair === 'afro') {
    for (const side of [-1, 1]) {
      if (showSide(side)) seam(rx(side * .28 * w), hip - .51 * h, rx(side * .19 * w), hip - .38 * h, .37);
    }
    seam(x - .32 * w, hip - .12 * h, x + .32 * w, hip - .12 * h);
  } else if (spec.torso === CLEO_CARDIGAN && spec.collarRing === false) {
    for (const side of [-1, 1]) {
      if (showSide(side)) seam(rx(side * .34 * w), top + .43 * h, rx(side * .24 * w), hip - .24 * h, .24);
    }
  } else {
    if (showSide(-1)) seam(rx(-.38 * w), hip - .24 * h, rx(-.19 * w), hip - .16 * h, .33);
    if (showSide(1)) seam(rx(.36 * w), hip - .28 * h, rx(.22 * w), hip - .21 * h, .28);
    seam(x - .39 * w, hip - .082 * h, x + .39 * w, hip - .082 * h, .26);
  }
}

// ── DÀN NHÂN VẬT (dàn của kênh) ──
const OUTFIT_DECO = {
  sweater: ({ knitCol = 'rgba(0,0,0,.12)', hemCol = 'rgba(0,0,0,.2)' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.strokeStyle = knitCol; c.lineWidth = .012 * H; c.lineCap = 'round';
    for (let y = top + .14 * H; y < hip - .14 * H; y += .11 * H) {
      for (let x = cx - tw * .42; x <= cx + tw * .42; x += .1 * H) {
        c.beginPath();
        c.moveTo(x - .03 * H, y - .02 * H); c.lineTo(x, y + .02 * H); c.lineTo(x + .03 * H, y - .02 * H);
        c.stroke();
      }
    }
    c.fillStyle = hemCol; c.fillRect(cx - tw / 2, hip - .12 * H, tw, .13 * H);
    c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = .01 * H;
    for (let x = cx - tw * .44; x <= cx + tw * .44; x += .055 * H) {
      c.beginPath(); c.moveTo(x, hip - .12 * H); c.lineTo(x, hip + .01 * H); c.stroke();
    }
    c.restore();
  },
  vest: ({ shirtCol = '#ece6da', vestDark = 'rgba(0,0,0,.16)', strapCol = null } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    if (opts?.back) {
      c.fillStyle = shirtCol; rr(c, cx - .17 * H, top - .02 * H, .34 * H, .07 * H, .03 * H); c.fill();
      c.fillStyle = vestDark; c.fillRect(cx - tw / 2, hip - .1 * H, tw, .11 * H);
      c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(cx - .008 * H, top + .06 * H, .016 * H, hip - top - .16 * H);
      if (strapCol) {
        c.strokeStyle = strapCol; c.lineWidth = .085 * H; c.lineCap = 'butt';
        c.beginPath(); c.moveTo(cx + tw * .42, top - .02 * H); c.lineTo(cx - tw * .46, hip - .02 * H); c.stroke();
      }
      c.restore(); return;
    }
    const { midX, sqX, rx } = frontGeom(cx, tw, f);
    c.fillStyle = shirtCol;
    c.beginPath(); c.moveTo(rx(-.14 * H), top - .02 * H); c.lineTo(rx(.14 * H), top - .02 * H);
    c.lineTo(midX, top + .34 * H); c.closePath(); c.fill();
    c.strokeStyle = vestDark; c.lineWidth = .02 * H;
    c.beginPath(); c.moveTo(rx(-.14 * H), top); c.lineTo(midX, top + .34 * H); c.lineTo(rx(.14 * H), top); c.stroke();
    c.fillStyle = vestDark; c.fillRect(cx - tw / 2, hip - .1 * H, tw, .11 * H);
    const seamW = Math.max(.010 * H, .018 * H * sqX);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(midX - seamW / 2, top + .34 * H, seamW, hip - top - .44 * H);
    if (strapCol) {
      c.strokeStyle = strapCol; c.lineWidth = .085 * H; c.lineCap = 'butt';
      c.beginPath(); c.moveTo(cx - tw * .42, top - .02 * H); c.lineTo(cx + tw * .46, hip - .02 * H); c.stroke();
    }
    c.restore();
  },
  suit: ({ shirtCol = '#f4f1ec', tieCol = '#9b2c3b', lapelCol = 'rgba(0,0,0,.22)', pocketCol = '#f4f1ec' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    if (opts?.back) {
      c.fillStyle = shirtCol; rr(c, cx - .16 * H, top - .02 * H, .32 * H, .065 * H, .03 * H); c.fill();
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx - .008 * H, top + .08 * H, .016 * H, hip - top - .1 * H);
      c.restore(); return;
    }
    const { midX, sqX, rx } = frontGeom(cx, tw, f);
    c.fillStyle = shirtCol;
    c.beginPath(); c.moveTo(rx(-.15 * H), top - .02 * H); c.lineTo(rx(.15 * H), top - .02 * H);
    c.lineTo(midX, top + .42 * H); c.closePath(); c.fill();
    c.fillStyle = tieCol;
    c.beginPath(); c.moveTo(rx(-.03 * H), top + .06 * H); c.lineTo(rx(.03 * H), top + .06 * H);
    c.lineTo(rx(.04 * H), top + .36 * H); c.lineTo(midX, top + .42 * H);
    c.lineTo(rx(-.04 * H), top + .36 * H); c.closePath(); c.fill();
    c.fillStyle = lapelCol;
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(rx(s * .15 * H), top); c.lineTo(rx(s * .23 * H), top + .14 * H);
      c.lineTo(midX, top + .42 * H); c.closePath(); c.fill();
    }
    const pSide = Math.abs(f) < .2 ? -1 : -Math.sign(f);
    c.fillStyle = pocketCol;
    c.beginPath(); c.moveTo(rx(pSide * .22 * H), top + .3 * H); c.lineTo(rx(pSide * .12 * H), top + .26 * H);
    c.lineTo(rx(pSide * .09 * H), top + .3 * H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.35)';
    for (const y of [top + .5 * H, top + .68 * H]) { ell(c, midX, y, .022 * H * Math.max(.5, sqX), .022 * H); c.fill(); }
    c.restore();
  },
  coat: ({ innerCol = '#d9a43b', lapelCol = 'rgba(0,0,0,.20)', scarfCol = null, btnCol = 'rgba(255,245,230,.85)', beltCol = null } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    if (opts?.back) {
      c.fillStyle = innerCol; rr(c, cx - .16 * H, top - .02 * H, .32 * H, .065 * H, .03 * H); c.fill();
      c.fillStyle = lapelCol; c.fillRect(cx - .009 * H, top + .06 * H, .018 * H, hip + .24 * H - top);
      if (beltCol) { c.fillStyle = beltCol; c.fillRect(cx - tw / 2, hip - .26 * H, tw, .065 * H); }
      c.restore();
      if (scarfCol) {
        c.save(); c.fillStyle = scarfCol;
        rr(c, cx - .23 * H, top - .03 * H, .46 * H, .13 * H, .06 * H); c.fill();
        rr(c, cx - f * .06 * H - .05 * H, top + .04 * H, .10 * H, .24 * H, .04 * H); c.fill();
        c.restore();
      }
      return;
    }
    // Áo trong (cổ lọ/len) lộ giữa vạt áo khoác dài
    const { midX, sqX, rx } = frontGeom(cx, tw, f);
    c.fillStyle = innerCol;
    c.beginPath(); c.moveTo(rx(-.15 * H), top - .02 * H); c.lineTo(rx(.15 * H), top - .02 * H);
    c.lineTo(rx(.11 * H), hip + .28 * H); c.lineTo(rx(-.11 * H), hip + .28 * H); c.closePath(); c.fill();
    c.fillStyle = lapelCol;
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(rx(s * .15 * H), top); c.lineTo(rx(s * .28 * H), top + .16 * H);
      c.lineTo(rx(s * .08 * H), top + .48 * H); c.closePath(); c.fill();
    }
    c.strokeStyle = lapelCol; c.lineWidth = .018 * H;
    c.beginPath(); c.moveTo(midX, top + .45 * H); c.lineTo(midX, hip + .32 * H); c.stroke();
    c.fillStyle = btnCol;
    for (const y of [top + .52 * H, top + .72 * H, hip - .02 * H]) { ell(c, rx(.02 * H), y, .021 * H * Math.max(.5, sqX), .021 * H); c.fill(); }
    if (beltCol) { c.fillStyle = beltCol; c.fillRect(cx - tw / 2, hip - .26 * H, tw, .065 * H); }
    c.restore();
    if (scarfCol) {
      c.save(); c.fillStyle = scarfCol;
      rr(c, cx - .23 * H, top - .03 * H, .46 * H, .13 * H, .06 * H); c.fill();
      rr(c, cx + f * .06 * H - .06 * H, top + .05 * H, .12 * H, .28 * H, .04 * H); c.fill();
      c.restore();
    }
  },
  blazer: ({ shirtCol = '#f4f1ec', tieCol = '#c9403e', badgeCol = '#e8c45e', radioCol = '#1c1f29' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    if (opts?.back) {
      c.fillStyle = shirtCol; rr(c, cx - .16 * H, top - .02 * H, .32 * H, .065 * H, .03 * H); c.fill();
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx - .008 * H, top + .08 * H, .016 * H, hip - top - .1 * H);
      c.restore(); return;
    }
    const { midX, sqX, rx } = frontGeom(cx, tw, f);
    c.fillStyle = shirtCol;
    c.beginPath(); c.moveTo(rx(-.15 * H), top - .02 * H); c.lineTo(rx(.15 * H), top - .02 * H);
    c.lineTo(midX, top + .44 * H); c.closePath(); c.fill();
    c.fillStyle = tieCol;
    c.beginPath(); c.moveTo(rx(-.035 * H), top + .05 * H); c.lineTo(rx(.035 * H), top + .05 * H);
    c.lineTo(rx(.042 * H), top + .38 * H); c.lineTo(midX, top + .45 * H);
    c.lineTo(rx(-.042 * H), top + .38 * H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.22)';
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(rx(s * .15 * H), top); c.lineTo(rx(s * .24 * H), top + .16 * H);
      c.lineTo(midX, top + .44 * H); c.closePath(); c.fill();
    }
    const side = f === 0 ? -1 : -Math.sign(f);
    if (badgeCol) {
      const bw = .11 * H * Math.max(.45, sqX);
      c.fillStyle = badgeCol; rr(c, rx(side * .17 * H) - bw / 2, top + .30 * H, bw, .055 * H, .012 * H); c.fill();
    }
    if (radioCol) {
      const rw = .08 * H * Math.max(.45, sqX);
      c.fillStyle = radioCol; rr(c, rx(-side * .19 * H) - rw / 2, hip - .36 * H, rw, .15 * H, .02 * H); c.fill();
      c.fillRect(rx(-side * .19 * H) + .018 * H * sqX, hip - .44 * H, .016 * H, .09 * H);
    }
    c.restore();
  },
  pilot: ({ shirtCol = '#f4f1ec', tieCol = '#1c1f29', goldCol = '#e8c45e' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    if (opts?.back) {
      c.fillStyle = shirtCol; rr(c, cx - .16 * H, top - .02 * H, .32 * H, .065 * H, .03 * H); c.fill();
      for (const s of [-1, 1]) {
        const ex = cx + s * tw * .35;
        c.fillStyle = '#111622'; rr(c, ex - .085 * H, top + .01 * H, .17 * H, .065 * H, .015 * H); c.fill();
        c.fillStyle = goldCol;
        for (let k = 0; k < 4; k++) c.fillRect(ex - .065 * H + k * .036 * H, top + .018 * H, .018 * H, .048 * H);
      }
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx - .008 * H, top + .08 * H, .016 * H, hip - top - .1 * H);
      c.restore(); return;
    }
    const { midX, sqX, rx } = frontGeom(cx, tw, f);
    c.fillStyle = shirtCol;
    c.beginPath(); c.moveTo(rx(-.16 * H), top - .02 * H); c.lineTo(rx(.16 * H), top - .02 * H);
    c.lineTo(midX, top + .42 * H); c.closePath(); c.fill();
    c.fillStyle = tieCol;
    c.beginPath(); c.moveTo(rx(-.032 * H), top + .05 * H); c.lineTo(rx(.032 * H), top + .05 * H);
    c.lineTo(rx(.038 * H), top + .36 * H); c.lineTo(midX, top + .42 * H);
    c.lineTo(rx(-.038 * H), top + .36 * H); c.closePath(); c.fill();
    // Cầu vai 4 vạch vàng cơ trưởng
    for (const s of [-1, 1]) {
      const ex = cx + s * tw * .35;
      c.fillStyle = '#111622'; rr(c, ex - .085 * H, top + .01 * H, .17 * H, .065 * H, .015 * H); c.fill();
      c.fillStyle = goldCol;
      for (let k = 0; k < 4; k++) c.fillRect(ex - .065 * H + k * .036 * H, top + .018 * H, .018 * H, .048 * H);
    }
    // Hàng cúc đôi vàng
    c.fillStyle = goldCol;
    for (const y of [top + .54 * H, top + .72 * H]) {
      for (const s of [-.07, .07]) { ell(c, rx(s * H), y, .019 * H * Math.max(.5, sqX), .019 * H); c.fill(); }
    }
    c.restore();
  },
  hivis: ({ stripeCol = '#eef2f7', accentCol = '#b84214' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = accentCol; c.fillRect(cx - tw / 2, top + .08 * H, tw, .08 * H);
    c.fillStyle = stripeCol;
    c.fillRect(cx - tw / 2, top + .42 * H, tw, .07 * H);
    c.fillRect(cx - tw / 2, hip - .18 * H, tw, .07 * H);
    if (!opts?.back) {
      const { midX, sqX, rx } = frontGeom(cx, tw, f);
      const zw = .03 * H * Math.max(.5, sqX);
      c.fillStyle = '#242936'; c.fillRect(midX - zw / 2, top + .05 * H, zw, hip - top + .1 * H);
      c.fillStyle = '#1b1f29'; rr(c, rx(-tw * .34), top + .19 * H, .09 * H * Math.max(.5, sqX), .16 * H, .02 * H); c.fill();
    }
    c.restore();
  },
  cardigan: ({ innerCol = '#f2eadc', btnCol = '#7a5238', trimCol = 'rgba(0,0,0,.18)' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    if (opts?.back) {
      c.fillStyle = innerCol; rr(c, cx - .16 * H, top - .02 * H, .32 * H, .065 * H, .03 * H); c.fill();
      c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(cx - .008 * H, top + .08 * H, .016 * H, hip + .18 * H - top);
      c.restore(); return;
    }
    const { sqX, rx } = frontGeom(cx, tw, f);
    c.fillStyle = innerCol;
    c.beginPath(); c.moveTo(rx(-.15 * H), top - .02 * H); c.lineTo(rx(.15 * H), top - .02 * H);
    c.lineTo(rx(.09 * H), hip + .26 * H); c.lineTo(rx(-.09 * H), hip + .26 * H); c.closePath(); c.fill();
    c.strokeStyle = trimCol; c.lineWidth = .028 * H;
    c.beginPath(); c.moveTo(rx(-.16 * H), top); c.lineTo(rx(-.08 * H), hip + .26 * H); c.stroke();
    c.beginPath(); c.moveTo(rx(.16 * H), top); c.lineTo(rx(.08 * H), hip + .26 * H); c.stroke();
    c.fillStyle = btnCol;
    for (const y of [top + .34 * H, top + .54 * H, top + .74 * H]) { ell(c, rx(.09 * H), y, .021 * H * Math.max(.5, sqX), .021 * H); c.fill(); }
    c.restore();
  },
  turtleneck: ({ stripeA = '#49a6a6', stripeB = '#e5b95c', hemCol = 'rgba(0,0,0,.24)', collarCol = '#263452' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.fillStyle = stripeA; c.fillRect(cx - tw, top + .32 * H, tw * 2, .085 * H);
    c.fillStyle = stripeB; c.fillRect(cx - tw, top + .42 * H, tw * 2, .055 * H);
    c.fillStyle = hemCol; c.fillRect(cx - tw, hip - .11 * H, tw * 2, .13 * H);
    c.restore();
    // Cổ lọ gân ấm
    c.save(); c.fillStyle = collarCol;
    rr(c, cx - .21 * H, top - .05 * H, .42 * H, .13 * H, .05 * H); c.fill();
    c.restore();
  },
  apron: ({ apronCol = '#356a44', pocketCol = 'rgba(255,255,255,.16)', zipCol = '#dfe6dc' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    if (opts?.back) {
      // Dây đeo cổ và dây buộc eo thắt nơ sau lưng tạp dề
      c.fillStyle = apronCol;
      for (const s of [-.22, .22]) c.fillRect(cx + s * tw - .03 * H, top - .02 * H, .06 * H, .14 * H);
      rr(c, cx - .20 * H, top + .06 * H, .40 * H, .065 * H, .03 * H); c.fill();
      c.fillRect(cx - tw / 2, hip - .36 * H, tw, .06 * H);
      ell(c, cx, hip - .33 * H, .055 * H, .045 * H); c.fill();
      c.strokeStyle = apronCol; c.lineWidth = .035 * H; c.lineCap = 'round';
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx, hip - .33 * H); c.lineTo(cx + s * .11 * H, hip - .18 * H); c.stroke(); }
      c.restore(); return;
    }
    const { midX, sqX, rx } = frontGeom(cx, tw, f);
    c.fillStyle = zipCol; c.fillRect(midX - .015 * H * Math.max(.5, sqX), top + .02 * H, .03 * H * Math.max(.5, sqX), .24 * H);
    c.fillStyle = apronCol;
    rr(c, rx(-tw * .38), top + .20 * H, tw * .76 * sqX, hip - top - .12 * H, .04 * H); c.fill();
    for (const s of [-.22, .22]) { c.fillRect(rx(s * tw) - .03 * H * sqX, top - .02 * H, .06 * H * sqX, .25 * H); }
    c.fillStyle = pocketCol; rr(c, rx(-tw * .22), hip - .46 * H, tw * .44 * sqX, .18 * H, .03 * H); c.fill();
    c.restore();
  },
  puffer: ({ ribCol = 'rgba(0,0,0,.22)', zipCol = '#ececf2', collarCol = '#8c2830' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.strokeStyle = ribCol; c.lineWidth = .018 * H;
    for (const y of [top + .25 * H, top + .46 * H, top + .67 * H]) {
      c.beginPath(); c.moveTo(cx - tw, y); c.lineTo(cx + tw, y); c.stroke();
    }
    if (!opts?.back) {
      const { midX, sqX } = frontGeom(cx, tw, f);
      const zw = .028 * H * Math.max(.5, sqX);
      c.fillStyle = zipCol; c.fillRect(midX - zw / 2, top + .04 * H, zw, hip - top);
    }
    c.restore();
    c.save(); c.fillStyle = collarCol;
    rr(c, cx - .23 * H, top - .04 * H, .46 * H, .10 * H, .045 * H); c.fill();
    c.restore();
  },
  hoodie: ({ cordCol = '#f3ecdf', pocketCol = 'rgba(0,0,0,.14)', hoodCol = 'rgba(0,0,0,.22)' } = {}) => (c, cx, top, hip, tw, H, f, traceTorso, _legs, opts) => {
    c.save();
    if (opts?.back) {
      if (traceTorso) { traceTorso(c); c.clip(); }
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(cx - tw / 2, hip - .11 * H, tw, .12 * H);
      c.restore();
      // Mũ trùm 2 lớp rủ tự nhiên xuống lưng trên khi nhìn từ phía sau
      c.save();
      c.fillStyle = hoodCol;
      c.beginPath();
      c.moveTo(cx - tw * .40, top - .02 * H);
      c.bezierCurveTo(cx - tw * .44, top + .22 * H, cx - tw * .18, top + .34 * H, cx, top + .35 * H);
      c.bezierCurveTo(cx + tw * .18, top + .34 * H, cx + tw * .44, top + .22 * H, cx + tw * .40, top - .02 * H);
      c.quadraticCurveTo(cx, top + .05 * H, cx - tw * .40, top - .02 * H);
      c.closePath(); c.fill();
      // Nếp gập trong mũ tạo khối 3D
      c.fillStyle = 'rgba(10,12,20,.18)';
      c.beginPath();
      c.moveTo(cx - tw * .28, top + .01 * H);
      c.quadraticCurveTo(cx, top + .20 * H, cx + tw * .28, top + .01 * H);
      c.quadraticCurveTo(cx, top + .08 * H, cx - tw * .28, top + .01 * H);
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,250,238,.20)'; c.lineWidth = .015 * H; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx - tw * .31, top + .10 * H); c.quadraticCurveTo(cx, top + .31 * H, cx + tw * .31, top + .10 * H); c.stroke();
      c.restore(); return;
    }
    const { midX, sqX, rx } = frontGeom(cx, tw, f);
    c.fillStyle = hoodCol;
    ell(c, cx - f * .04 * H, top + .04 * H, tw * .42, .12 * H); c.fill();
    if (traceTorso) { traceTorso(c); c.clip(); }
    c.strokeStyle = cordCol; c.lineWidth = .02 * H; c.lineCap = 'round';
    for (const d of [-.085, .085]) {
      const dx = rx(d * H);
      c.beginPath(); c.moveTo(dx, top + .07 * H); c.lineTo(dx, top + .42 * H); c.stroke();
      c.fillStyle = cordCol; ell(c, dx, top + .43 * H, .018 * H * Math.max(.55, sqX), .022 * H); c.fill();
    }
    c.fillStyle = pocketCol;
    const pk = new Path2D();
    pk.moveTo(rx(-tw * .33), hip - .46 * H); pk.lineTo(rx(tw * .33), hip - .46 * H);
    pk.lineTo(rx(tw * .26), hip - .18 * H); pk.lineTo(rx(-tw * .26), hip - .18 * H); pk.closePath();
    c.fill(pk);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(cx - tw / 2, hip - .11 * H, tw, .12 * H);
    c.restore();
  }
};

const CLEO_CARDIGAN = '#e3a0b4';
function drawSkirt(c, cx, hip, tw, H, f, legs, {
  waistY = hip - .15 * H,
  waistHalf = .52,
  standLen = .53 * H,
  flare = .82,
  fill = '#2f3a64',
  pleatCol = 'rgba(15,20,45,.55)',
  pleats = 7,
  sheen = 'rgba(255,255,255,.1)',
  back = false,
  absT = 1,
} = {}) {
  const wL = cx - tw * waistHalf, wR = cx + tw * waistHalf;
  const standBotY = waistY + standLen;
  let sitU = 0, frontLeg = null, minKneeDy = 999, maxReach = 0;
  let walkL = cx - tw * flare, walkR = cx + tw * flare;
  if (legs) {
    for (const sd of [-1, 1]) {
      const L = legs[sd];
      if (!L) continue;
      const dy = L.knee[1] - L.hip[1];
      if (dy < minKneeDy) minKneeDy = dy;
      const dx = Math.abs(L.knee[0] - cx);
      if (dx > maxReach) { maxReach = dx; frontLeg = L; }
      const u = dy > .06 * H ? clamp01((standBotY - L.hip[1]) / dy) : 1;
      const rx = mix(L.hip[0], L.knee[0], u);
      walkL = Math.min(walkL, rx - .14 * H);
      walkR = Math.max(walkR, rx + .14 * H);
    }
    sitU = clamp01((.65 * H - minKneeDy) / (.50 * H));
  }
  const frontKnee = frontLeg?.knee;
  const symStraight = absT < .28 || !frontKnee;
  if (sitU > .02 && symStraight) {
    // Ngồi nhìn thẳng từ trước hoặc sau: váy phồng tròn đối xứng che kín 2 đầu gối & hông, không lệch sang 1 bên.
    const lX = cx - tw * mix(.62, .68, sitU), rX = cx + tw * mix(.62, .68, sitU);
    const hemY = mix(standBotY, hip + .24 * H, sitU);
    const sk = new Path2D();
    sk.moveTo(wL, waistY); sk.lineTo(wR, waistY);
    sk.quadraticCurveTo(rX * 1.01 - cx * .01, mix(waistY, hemY, .62), rX, hemY - .04 * H);
    sk.quadraticCurveTo(rX, hemY + .03 * H, cx, hemY + (back ? .02 * H : .04 * H));
    sk.quadraticCurveTo(lX, hemY + .03 * H, lX, hemY - .04 * H);
    sk.quadraticCurveTo(lX * 1.01 - cx * .01, mix(waistY, hemY, .62), wL, waistY);
    sk.closePath();
    c.fillStyle = typeof fill === 'function' ? fill(c, lX, rX, waistY, hemY + .04 * H) : fill;
    c.fill(sk); c.save(); c.clip(sk);
    if (pleats > 0 && pleatCol) {
      c.strokeStyle = pleatCol; c.lineWidth = .015 * H;
      for (let k = 0; k < pleats; k++) {
        const t = (k + .5) / pleats;
        c.beginPath(); c.moveTo(mix(wL, wR, t), waistY);
        c.lineTo(mix(lX, rX, t), hemY + .04 * H); c.stroke();
      }
    }
    if (sheen) { c.fillStyle = sheen; c.fillRect(lX - .05 * H, waistY, (rX - lX) + .1 * H, .04 * H); }
    c.restore(); return;
  }
  const dir = frontKnee && Math.abs(frontKnee[0] - cx) > .05 * H ? Math.sign(frontKnee[0] - cx) : (Math.sign(f) || 1);
  const lapKneeX = frontKnee ? frontKnee[0] + dir * .13 * H : cx + dir * tw * flare;
  const lapKneeY = frontKnee ? frontKnee[1] + .10 * H : standBotY;
  const backX = mix(dir > 0 ? walkL : walkR, cx - dir * tw * .52, sitU);
  const frontX = mix(dir > 0 ? walkR : walkL, lapKneeX, sitU);
  const backBotY = mix(standBotY, hip + .21 * H, sitU);
  const frontBotY = mix(standBotY, lapKneeY, sitU);
  const waistBackX = dir > 0 ? wL : wR, waistFrontX = dir > 0 ? wR : wL;
  let cp1x = frontX, cp1y = frontBotY, cp2x = frontX, cp2y = frontBotY;
  if (sitU > .02 && frontLeg) {
    const tdx = frontLeg.knee[0] - frontLeg.hip[0], tdy = frontLeg.knee[1] - frontLeg.hip[1];
    const tLen = Math.hypot(tdx, tdy) || 1;
    const upX = dir * (tdy / tLen), upY = -Math.abs(tdx) / tLen;
    const midTopX = (frontLeg.hip[0] + frontLeg.knee[0]) / 2 + upX * .145 * H;
    const midTopY = (frontLeg.hip[1] + frontLeg.knee[1]) / 2 + upY * .145 * H;
    cp1x = mix(waistFrontX, midTopX, .65);
    cp1y = mix(mix(waistY, frontBotY, .35), Math.min(waistY - .03 * H, midTopY - .03 * H), sitU);
    cp2x = mix(frontX, frontKnee[0] + dir * .145 * H, sitU);
    cp2y = mix(mix(waistY, frontBotY, .75), frontKnee[1] - .135 * H, sitU);
  }
  const hemCtrlY = mix(Math.max(frontBotY, backBotY) + .035 * H, (frontBotY + backBotY) / 2 - .025 * H, sitU);
  const backHemJoinX = mix(backX, cx - dir * tw * .24, sitU);
  const backHipX = mix(backX, cx - dir * tw * .60, sitU);
  const backHipY = mix(backBotY, mix(waistY, backBotY, .50), sitU);
  const backCornerX = mix(backX, cx - dir * tw * .58, sitU);
  const backCtrlX = mix((backX + waistBackX) / 2, cx - dir * tw * .62, sitU);
  const backCtrlY = mix(waistY, backHipY, .45);
  const sk = new Path2D();
  sk.moveTo(waistBackX, waistY);
  sk.lineTo(waistFrontX, waistY);
  if (sitU > .02) sk.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, frontX, frontBotY);
  else sk.lineTo(frontX, frontBotY);
  sk.quadraticCurveTo((frontX + backHemJoinX) / 2, hemCtrlY, backHemJoinX, backBotY);
  if (sitU > .02) {
    sk.quadraticCurveTo(backCornerX, backBotY, backHipX, backHipY);
    sk.quadraticCurveTo(backCtrlX, backCtrlY, waistBackX, waistY);
  } else sk.closePath();
  c.fillStyle = typeof fill === 'function' ? fill(c, backX, frontX, waistY, Math.max(frontBotY, backBotY)) : fill;
  c.fill(sk); c.save(); c.clip(sk);
  if (pleats > 0 && pleatCol) {
    c.strokeStyle = pleatCol; c.lineWidth = .015 * H;
    for (let k = 0; k < pleats; k++) {
      const t = (k + .5) / pleats;
      const sx = mix(waistBackX, waistFrontX, t), ex = mix(backX, frontX, t), ey = mix(backBotY, frontBotY, t);
      c.beginPath(); c.moveTo(sx, waistY);
      if (sitU > .02 && t > .35) {
        const w = (t - .35) / .65;
        c.bezierCurveTo(mix(sx, cp1x, w), mix(waistY, cp1y, w), mix(ex, cp2x, w), mix(ey, cp2y, w), ex, ey);
      } else c.lineTo(ex, ey);
      c.stroke();
    }
  }
  if (sheen) { c.fillStyle = sheen; c.fillRect(Math.min(backX, frontX) - .1 * H, waistY, Math.abs(frontX - backX) + .2 * H, .04 * H); }
  c.restore();
}
OUTFIT_DECO.skirt = (opts = {}) => (c, cx, _top, hip, tw, H, f, _traceTorso, legs) => drawSkirt(c, cx, hip, tw, H, f, legs, opts);

export { torsoDetails, OUTFIT_DECO, CLEO_CARDIGAN, drawSkirt };
