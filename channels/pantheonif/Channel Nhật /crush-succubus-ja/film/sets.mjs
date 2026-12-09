// 5 ultra-detailed 2.5D sets for the first minute of "What If Your Crush Was a Succubus?":
// SET_01: Oakridge High School Gate (schoolGate)
// SET_02: School Locker Hallway (hallway)
// SET_03: Outdoor Basketball Court (court)
// SET_04: School Cafeteria (cafeteria)
// SET_05: School Library (library)
import {
  W, H, layer, plankFloor, panel, windowWall, plant, pendant,
  seat, worktable, sign, polygon, rect, oval, text, grad, glow, shadow,
} from './world.mjs';
import {
  drawKitchenRoom, wallBanded, floorGrid, curtainWindow, wallClock,
  wallArt, plantPot, ambientOcclusion, vignette, rugPerspective, chainLinkFence,
} from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';

const palettes = {
  morning: ['#d8e6f2', '#95b2c9', '#5a6e82', '#fff3d6'],
  hall:    ['#cfd9e3', '#7f93a8', '#4f5e70', '#eef5ff'],
  court:   ['#c7e0f4', '#86b4d9', '#4a6e8a', '#fff6dc'],
  cafe:    ['#e6d5c3', '#9e8474', '#69544c', '#ffe9c7'],
  library: ['#d9c7b2', '#876b56', '#543f35', '#ffe5bd'],
  bedroom:   ['#27314a', '#181f33', '#0e1324', '#9ec5ff'],
  dream:     ['#241438', '#150b24', '#0b0514', '#d8b4fe'],
  hotel:     ['#1e2538', '#121826', '#0a0e18', '#b8d4ff'],
  kitchen:   ['#f0dec6', '#b89b7e', '#755c47', '#fff2d6'],
  classroom: ['#dfd8cc', '#9c9488', '#5c554c', '#fff4dc'],
  alley:     ['#2d2236', '#1b1324', '#0e0a14', '#e9a8ff'],
};

export const rooms = {
  schoolGate:  { tone: 'morning', out: true },
  hallway:     { tone: 'hall' },
  court:       { tone: 'court', out: true },
  cafeteria:   { tone: 'cafe' },
  library:     { tone: 'library' },
  bedroom:     { tone: 'bedroom' },
  dream:       { tone: 'dream' },
  hotelStreet: { tone: 'hotel', out: true },
  kitchen:       { tone: 'kitchen' },
  classroom:     { tone: 'classroom' },
  classroomBack: { tone: 'classroom' },
  alley:         { tone: 'alley', out: true },
  hotelRoom404:  { tone: 'dream' },
  rainEscape:    { tone: 'hotel', out: true },
  rooftop:       { tone: 'hotel', out: true },
};

export const lightFor = key => palettes[rooms[key]?.tone ?? 'morning'][3];
const farZ = 7.8;

function drawSky(c, top, mid, bot) {
  const g = c.createLinearGradient(0, 0, 0, H * .56);
  g.addColorStop(0, top);
  g.addColorStop(.6, mid);
  g.addColorStop(1, bot);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // Soft morning clouds
  c.fillStyle = 'rgba(255,252,245,0.62)';
  for (const [cx, cy, rx, ry] of [[340, 145, 160, 42], [960, 110, 210, 48], [1560, 165, 180, 44]]) {
    oval(c, cx, cy, rx, ry, 'rgba(255,252,245,0.58)');
    oval(c, cx - rx * .45, cy + 10, rx * .62, ry * .75, 'rgba(255,252,245,0.48)');
    oval(c, cx + rx * .45, cy + 12, rx * .58, ry * .72, 'rgba(255,252,245,0.48)');
  }
  // Warm sun bloom upper-left
  glow(c, 260, 120, 420, 'rgba(255,244,205,0.42)');
}

function drawTree(l, x, z, scale = 1, blossoms = false) {
  const s = scale;
  l.box([x - .14 * s, z - .14 * s, x + .14 * s, z + .14 * s], 0, 1.85 * s, '#5c4034');
  l.drawAt([x, 2.35 * s, z], p => {
    const c = l.context, k = p.ppm * s;
    oval(c, p.x, p.y, k * .95, k * .78, blossoms ? '#ba6d87' : '#3f6e4c');
    oval(c, p.x - k * .42, p.y + k * .15, k * .65, k * .56, blossoms ? '#de91a6' : '#4d8258');
    oval(c, p.x + k * .42, p.y + k * .12, k * .68, k * .58, blossoms ? '#bd768f' : '#355e41');
    oval(c, p.x - k * .15, p.y - k * .26, k * .58, k * .46, blossoms ? '#f1afbd' : '#659c6c');
  });
}

function lockerBank(l, x0, z, count, w = .52, h = 2.08) {
  for (let i = 0; i < count; i++) {
    const x = x0 + i * w;
    l.box([x, z - .34, x + w - .02, z], 0, h, i % 2 ? '#59748c' : '#506a82');
    // Vent slits & handle
    panel(l, x + .08, x + w - .10, z - .35, h - .38, h - .32, '#324557', .01);
    panel(l, x + .08, x + w - .10, z - .35, h - .28, h - .22, '#324557', .01);
    panel(l, x + w - .12, x + w - .07, z - .36, 1.05, 1.24, '#cbd5e1', .02);
  }
}

function bookshelf(l, x0, z, w = 1.65, h = 2.45) {
  l.box([x0, z - .36, x0 + w, z], 0, h, '#694734');
  const bookCols = ['#a8464e', '#3e6985', '#4c7a5c', '#c9974d', '#6d517a', '#8c563b'];
  for (let shelf = 0; shelf < 5; shelf++) {
    const sy = .22 + shelf * .44;
    l.box([x0 + .04, z - .38, x0 + w - .04, z - .02], sy - .04, sy, '#4d3224');
    // Colorful books packed on shelf
    let bx = x0 + .07;
    let idx = shelf * 7;
    while (bx < x0 + w - .16) {
      const bw = .07 + (idx % 3) * .025;
      const bh = .25 + (idx % 4) * .03;
      l.box([bx, z - .33, bx + bw - .008, z - .06], sy, sy + bh, bookCols[idx % bookCols.length]);
      bx += bw + .006;
      idx++;
    }
  }
}

export function buildSet(c, cam, key) {
  const l = layer(c, cam);

  if (key === 'schoolGate') {
    drawSky(c, '#74b1de', '#b3d7f0', '#f6e7cf');
    // Distant school building
    panel(l, -5.8, 5.8, 9.6, 0, 3.85, '#c4927a', .4);
    panel(l, -6.0, 6.0, 9.5, 3.72, 4.02, '#7d4d42', .5);
    for (let x = -4.6; x <= 4.6; x += 1.55) {
      windowWall(l, x - .45, x + .45, 9.52, 1.25, 2.85, true);
    }
    // Sidewalk & tiled school plaza
    plankFloor(l, -7.2, .6, 7.2, 9.4, { base: '#b5aa9d', kind: 'tile', step: .68, cols: ['#c8bfb4', '#b8afa4', '#cfc7bc', '#beb5aa'] });
    // Lawn strips left & right
    l.face([[-7.2, .005, 3.2], [-3.2, .005, 3.2], [-3.2, .005, 9.2], [-7.2, .005, 9.2]], '#5c8c58');
    l.face([[3.2, .005, 3.2], [7.2, .005, 3.2], [7.2, .005, 9.2], [3.2, .005, 9.2]], '#5c8c58');
    // Trees
    drawTree(l, -4.6, 6.4, 1.15, true);
    drawTree(l, 4.8, 6.8, 1.22, true);
    drawTree(l, -5.2, 4.2, .95);
    // Brick gate pillars + iron fence + 桜ヶ丘大学 arch sign
    for (const px of [-2.45, 2.45]) {
      l.box([px - .32, 5.45, px + .32, 6.05], 0, 2.72, '#8c4b42');
      l.box([px - .38, 5.38, px + .38, 6.12], 2.68, 2.86, '#dfd3c3');
    }
    // Iron fence bars
    for (const side of [-1, 1]) {
      const xStart = side < 0 ? -6.4 : 2.8;
      const xEnd = side < 0 ? -2.8 : 6.4;
      l.box([xStart, 5.68, xEnd, 5.82], 0, .55, '#8c4b42');
      for (let bx = xStart + .15; bx < xEnd; bx += .24) {
        l.box([bx - .02, 5.72, bx + .02, 5.78], .55, 2.15, '#2b2d3a');
      }
      l.box([xStart, 5.71, xEnd, 5.79], 2.02, 2.10, '#2b2d3a');
    }
    // Arch header banner: 桜ヶ丘大学 (dead-center inside gold-trimmed navy frame)
    panel(l, -2.62, 2.62, 5.62, 2.74, 3.36, '#1f2336', .14);
    panel(l, -2.52, 2.52, 5.56, 2.80, 3.30, '#c9a25e', .02);
    panel(l, -2.44, 2.44, 5.53, 2.85, 3.25, '#2f3550', .03);
    sign(l, '桜ヶ丘大学', 0, 3.05, 5.49, .26, '#fff0c4');
    l.flush();
    // Morning sun rays diagonal from upper-left
    c.save();
    c.globalAlpha = .14;
    polygon(c, [[0, 0], [520, 0], [1120, H], [320, H]], '#fff6d6');
    c.restore();
    return;
  }

  if (key === 'hallway') {
    c.fillStyle = '#dce3eb';
    c.fillRect(0, 0, W, H);
    // Floor
    plankFloor(l, -6.8, .5, 6.8, farZ, { base: '#c5bcb0', kind: 'tile', step: .58, cols: ['#d2c9be', '#bfb5a8', '#c9bfb3', '#d8d0c5'] });
    // Back wall with double doors + frosted windows
    panel(l, -6.8, 6.8, farZ, 0, 3.45, '#d9d3c9', .12);
    panel(l, -6.8, 6.8, farZ - .04, 0, 1.15, '#9eaab8', .05);
    // Ceiling + fluorescent light strips
    l.face([[-6.8, 3.42, .5], [6.8, 3.42, .5], [6.8, 3.42, farZ], [-6.8, 3.42, farZ]], '#eef2f6');
    for (const lz of [2.4, 4.6, 6.6]) {
      l.face([[-1.8, 3.39, lz - .14], [1.8, 3.39, lz - .14], [1.8, 3.39, lz + .14], [-1.8, 3.39, lz + .14]], '#ffffff');
    }
    // Rows of school lockers along back wall (left & right of center hallway exit)
    lockerBank(l, -5.8, farZ - .06, 8, .52, 2.08);
    lockerBank(l, 1.65, farZ - .06, 8, .52, 2.08);
    // Center corridor double doorway + crisp framed HALL B sign + room plaque
    panel(l, -1.25, 1.25, farZ - .06, 0, 2.48, '#4a5566', .10);
    windowWall(l, -1.02, -.08, farZ - .10, 1.15, 2.24, true);
    windowWall(l, .08, 1.02, farZ - .10, 1.15, 2.24, true);
    // Framed hallway sign (gold trim + centered text + sub-label)
    panel(l, -.82, .82, farZ - .08, 2.58, 3.06, '#e2e8f0', .04);
    panel(l, -.77, .77, farZ - .11, 2.63, 3.01, '#7f1d2d', .04);
    sign(l, '講義棟 B', 0, 2.87, farZ - .15, .15, '#fff5db');
    sign(l, '201〜214 講義室', 0, 2.71, farZ - .15, .075, '#f8d7a4');
    // Detailed bulletin board on left with pinned flyers
    panel(l, -3.85, -1.95, farZ - .06, 2.22, 3.08, '#6e4b34', .04);
    panel(l, -3.77, -2.03, farZ - .09, 2.30, 3.00, '#c89d6e', .02);
    panel(l, -3.62, -3.12, farZ - .11, 2.55, 2.90, '#f8fafc', .01);
    panel(l, -3.00, -2.52, farZ - .11, 2.42, 2.84, '#fef08a', .01);
    panel(l, -2.42, -2.12, farZ - .11, 2.58, 2.92, '#fbcfe8', .01);
    // School wall clock on right
    l.drawAt([2.85, 2.68, farZ - .12], p => {
      const k = l.context, r = .24 * p.ppm;
      oval(k, p.x, p.y, r, r, '#334155');
      oval(k, p.x, p.y, r * .86, r * .86, '#f8fafc');
      k.strokeStyle = '#1e293b'; k.lineWidth = Math.max(1.5, r * .10); k.lineCap = 'round';
      k.beginPath(); k.moveTo(p.x, p.y); k.lineTo(p.x, p.y - r * .55); k.stroke();
      k.beginPath(); k.moveTo(p.x, p.y); k.lineTo(p.x + r * .42, p.y + r * .15); k.stroke();
    });
    // Sunbeams from right windows
    l.flush();
    c.save();
    c.globalAlpha = .11;
    polygon(c, [[W, 120], [W, 480], [920, H], [540, H]], '#fff5d8');
    c.restore();
    return;
  }

  if (key === 'court') {
    drawSky(c, '#6ba9db', '#aad3ef', '#f4e8d2');
    // Distant school gym wall
    panel(l, -6.6, 6.6, 9.2, 0, 3.6, '#b8a596', .3);
    panel(l, -6.6, 6.6, 9.12, 2.65, 3.55, '#4c6580', .08);
    // Chain-link fence posts along z=7.4
    for (let fx = -6.0; fx <= 6.0; fx += 1.5) {
      l.box([fx - .04, 7.35, fx + .04, 7.45], 0, 2.55, '#6a7785');
    }
    l.box([-6.2, 7.37, 6.2, 7.43], 2.48, 2.56, '#6a7785');
    // Basketball court concrete floor (terracotta key + blue-grey outer)
    plankFloor(l, -7.2, .6, 7.2, 7.6, { base: '#7d8a96', kind: 'concrete' });
    l.face([[-4.6, .008, 2.2], [4.6, .008, 2.2], [4.6, .008, 6.8], [-4.6, .008, 6.8]], '#b86c4d');
    // Crisp white court lines
    l.line([-4.6, .012, 2.2], [4.6, .012, 2.2], '#f8fafc', .045);
    l.line([-4.6, .012, 6.8], [4.6, .012, 6.8], '#f8fafc', .045);
    l.line([0, .012, 2.2], [0, .012, 6.8], '#f8fafc', .04);
    // Basketball hoop & backboard on right
    l.box([3.95, 5.75, 4.18, 5.98], 0, 3.15, '#3b4252');
    l.box([3.45, 5.80, 4.15, 5.92], 2.95, 3.10, '#3b4252');
    panel(l, 2.95, 3.65, 5.76, 2.55, 3.45, '#f1f5f9', .06);
    panel(l, 3.12, 3.48, 5.73, 2.68, 3.05, '#e05336', .02);
    // Orange rim
    l.box([2.72, 5.62, 3.12, 5.90], 2.58, 2.65, '#ea580c');
    drawTree(l, -5.4, 7.9, 1.1);
    drawTree(l, 5.5, 8.0, 1.15);
    l.flush();
    return;
  }

  if (key === 'cafeteria') {
    c.fillStyle = '#e3d5c5';
    c.fillRect(0, 0, W, H);
    plankFloor(l, -6.8, .5, 6.8, farZ, { base: '#c4b09d', kind: 'tile', step: .56, cols: ['#d4c2ae', '#bfa996', '#cbb7a3', '#d9c9b8'] });
    // Warm back wall + serving counter window
    panel(l, -6.8, 6.8, farZ, 0, 3.45, '#d9c5b2', .12);
    panel(l, -6.8, 6.8, farZ - .04, 0, 1.15, '#7e6357', .05);
    // Serving counter with stainless sneeze guard, trays & framed CAFETERIA menu board (well inside frame!)
    panel(l, -3.4, 3.4, farZ - .08, 1.08, 2.30, '#3d3238', .12);
    l.box([-3.5, farZ - .88, 3.5, farZ - .08], 0, 1.00, '#7d6256');
    l.box([-3.56, farZ - .94, 3.56, farZ - .06], .96, 1.06, '#cbd5e1');
    // Food trays along serving counter
    for (const tx of [-2.4, -1.1, 0.2, 1.5, 2.6]) {
      l.box([tx - .38, farZ - .72, tx + .38, farZ - .22], 1.06, 1.16, '#94a3b8');
      l.box([tx - .30, farZ - .64, tx + .30, farZ - .30], 1.16, 1.20, tx < 0 ? '#eab308' : '#22c55e');
    }
    // Framed CAFETERIA sign & menu header (positioned cleanly at y=2.34..2.94 so close-ups never clip it awkwardly)
    panel(l, -2.15, 2.15, farZ - .09, 2.36, 2.96, '#8c6244', .05);
    panel(l, -2.06, 2.06, farZ - .12, 2.43, 2.89, '#2b232a', .04);
    sign(l, '学生食堂', 0, 2.74, farZ - .16, .18, '#ffe6b3');
    sign(l, '日替わり定食・サラダ・飲み物', 0, 2.53, farZ - .16, .085, '#cbd5e1');
    // Large windows left & right
    windowWall(l, -6.1, -3.9, farZ - .06, 1.25, 2.85, true);
    windowWall(l, 3.9, 6.1, farZ - .06, 1.25, 2.85, true);
    // Pendant lights
    for (const px of [-3.2, 0, 3.2]) pendant(l, px, 4.4, 2.75, '#c98a5b');
    l.flush();
    return;
  }

  if (key === 'library') {
    c.fillStyle = '#d4c3b0';
    c.fillRect(0, 0, W, H);
    // Warm oak wood floor
    plankFloor(l, -6.8, .5, 6.8, farZ, { base: '#7d5b44', kind: 'wood', step: .48 });
    // Back wall
    panel(l, -6.8, 6.8, farZ, 0, 3.45, '#c9b49c', .12);
    panel(l, -6.8, 6.8, farZ - .04, 0, 1.05, '#6b4d3b', .05);
    // Tall sunlit window center-right + bookshelves left & far right with brass section plaques
    windowWall(l, -.8, 2.0, farZ - .06, .95, 2.82, true);
    bookshelf(l, -5.8, farZ - .08, 1.75, 2.55);
    bookshelf(l, -3.7, farZ - .08, 1.75, 2.55);
    bookshelf(l, 2.5, farZ - .08, 1.75, 2.55);
    bookshelf(l, 4.5, farZ - .08, 1.75, 2.55);
    // Brass section labels on top of bookshelves
    for (const [sx, lbl] of [[-4.92, 'FICTION'], [-2.82, 'FOLKLORE'], [3.38, 'HISTORY'], [5.38, 'SCIENCE']]) {
      panel(l, sx - .52, sx + .52, farZ - .44, 2.56, 2.76, '#3d281e', .04);
      sign(l, lbl, sx, 2.66, farZ - .48, .085, '#f6d89c');
    }
    // Framed 大学図書館 header plaque (cleanly centered inside window header)
    panel(l, -1.45, 1.45, farZ - .08, 2.86, 3.28, '#c99b59', .04);
    panel(l, -1.38, 1.38, farZ - .11, 2.91, 3.23, '#3b2820', .04);
    sign(l, '大学図書館', 0, 3.07, farZ - .15, .17, '#fce8c0');
    // Warm study pendants + potted plant
    for (const px of [-2.8, .6, 3.4]) pendant(l, px, 4.3, 2.68, '#b57b4a');
    plant(l, -2.05, 6.85, .95);
    l.flush();
    // Soft afternoon sunbeam slanting across library table
    c.save();
    c.globalAlpha = .13;
    polygon(c, [[820, 140], [1340, 140], [1680, H], [980, H]], '#fff3d1');
    c.restore();
    return;
  }

  if (key === 'bedroom') {
    // SET_06: Bo's Night Bedroom — crisp perspective wood floor, cozy rug, proper horizontal 3D bed with headboard & nightstand!
    c.fillStyle = '#151c30';
    c.fillRect(0, 0, W, H);
    // Crisp dark oak wood plank floor + cozy bedroom area rug
    plankFloor(l, -6.8, .5, 6.8, farZ, { base: '#3d303c', kind: 'wood', step: .48 });
    l.face([[-3.3, .008, 4.1], [1.6, .008, 4.1], [1.6, .008, 6.9], [-3.3, .008, 6.9]], '#2e3b5c');
    l.face([[-3.18, .010, 4.22], [1.48, .010, 4.22], [1.48, .010, 6.78], [-3.18, .010, 6.78]], '#3b4a70');
    // Bedroom back wall + wainscoting trim + baseboard
    panel(l, -6.8, 6.8, farZ, 0, 3.55, '#252e47', .12);
    panel(l, -6.8, 6.8, farZ - .04, 0, 1.05, '#1d243b', .05);
    panel(l, -6.8, 6.8, farZ - .06, 1.02, 1.08, '#3d4a6b', .04);
    panel(l, -6.8, 6.8, farZ - .06, 0, .14, '#141929', .04);
    // Bedroom door on far left with frame & brass doorknob
    panel(l, -5.65, -4.25, farZ - .06, 0, 2.48, '#4a3d57', .08);
    panel(l, -5.55, -4.35, farZ - .10, .06, 2.38, '#382e45', .04);
    panel(l, -4.52, -4.38, farZ - .15, 1.08, 1.20, '#e8c45e', .03);
    // Night window center-right with moonlit curtains
    windowWall(l, .85, 3.15, farZ - .06, 1.15, 2.95, false);
    for (const cx of [.62, 3.16]) {
      l.box([cx, farZ - .16, cx + .30, farZ - .04], 1.05, 3.05, '#3b4a6b');
    }
    // Shoji-style wooden lattice on the translucent inner screen.
    for (const x of [1.18, 1.55, 1.92, 2.29, 2.66, 3.03]) {
      l.line([x, 1.18, farZ - .28], [x, 2.92, farZ - .28], '#a08b79', .028);
    }
    for (const y of [1.42, 1.75, 2.08, 2.41, 2.74]) {
      l.line([.88, y, farZ - .28], [3.12, y, farZ - .28], '#a08b79', .028);
    }
    // Framed posters on wall above bed
    panel(l, -2.9, -1.75, farZ - .06, 1.85, 2.85, '#171c2b', .03);
    panel(l, -2.82, -1.83, farZ - .09, 1.93, 2.77, '#4f46e5', .02);
    panel(l, -1.35, -.35, farZ - .06, 1.95, 2.75, '#171c2b', .03);
    panel(l, -1.27, -.43, farZ - .09, 2.03, 2.67, '#e8702a', .02);
    // Nightstand with glowing warm bedside lamp next to headboard (left of bed)
    l.box([-3.62, 5.45, -2.98, 6.25], 0, .66, '#4e3c52');
    l.box([-3.56, 5.42, -3.04, 5.46], .36, .60, '#5e4963');
    l.box([-3.36, 5.78, -3.24, 5.90], .66, .96, '#94a3b8');
    l.box([-3.48, 5.68, -3.12, 6.00], .92, 1.18, '#fde68a');
    l.drawAt([-3.30, 1.08, 5.84], p => glow(l.context, p.x, p.y, p.ppm * .95, 'rgba(255,214,135,0.34)'));
    // Study desk & chair on far right
    worktable(l, { x: 3.65, z: 6.25, w: 1.75, d: .78, h: .78, color: '#4c3e57', legCol: '#292233' });
    l.box([4.05, 6.08, 4.25, 6.28], .78, 1.20, '#64748b');
    l.flush();
    // Cool blue moonlight beam from window
    c.save();
    c.globalAlpha = .15;
    polygon(c, [[1080, 180], [1520, 180], [1180, H], [460, H]], '#93c5fd');
    c.restore();
    return;
  }

  if (key === 'dream') {
    // SET_07: GRAND ANCIENT TEMPLE / PALACE HALL — colossal carved columns, gothic arches, gold-inlaid stone mosaic floor, glowing arcane braziers & huge moonlit sanctuary rose-window!
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#070312');
    g.addColorStop(.52, '#1a0c30');
    g.addColorStop(1, '#0b0518');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    // Ornate palace marble & purple-gold mosaic floor receding deep to z=11.5
    l.face([[-8.5, 0, .5], [8.5, 0, .5], [8.5, 0, 11.5], [-8.5, 0, 11.5]], '#150c26');
    // Royal crimson-purple velvet carpet runner down the center nave with gold trim!
    l.face([[-1.28, .006, .5], [1.28, .006, .5], [1.28, .006, 10.6], [-1.28, .006, 10.6]], '#4a1438');
    l.line([-1.18, .009, .5], [-1.18, .009, 10.6], '#d4af37', .045);
    l.line([1.18, .009, .5], [1.18, .009, 10.6], '#d4af37', .045);
    // Stone floor tile seams
    for (let fz = 1.6; fz <= 10.8; fz += 1.15) {
      l.line([-8.2, .005, fz], [8.2, .005, fz], 'rgba(168,85,247,0.18)', .018);
    }

    // Far sanctuary back wall + raised dais steps where Cleo stands far away (z=8.4..11.2)
    panel(l, -8.5, 8.5, 11.4, 0, 5.8, '#170d2b', .3);
    // Raised 2-tier altar dais in back
    l.box([-2.8, 7.8, 2.8, 10.6], 0, .14, '#24153d');
    l.box([-2.2, 8.1, 2.2, 10.4], .14, .26, '#2f1c4f');
    // Grand glowing gothic rose-window / moonlit portal high on the back sanctuary wall!
    l.drawAt([0, 3.15, 11.25], p => {
      const k = l.context, r = 1.65 * p.ppm;
      glow(k, p.x, p.y, r * 2.1, 'rgba(192,132,252,0.34)');
      oval(k, p.x, p.y, r, r, '#2c184a');
      k.strokeStyle = '#d4af37';
      k.lineWidth = Math.max(2, r * .05);
      k.beginPath(); k.arc(p.x, p.y, r, 0, Math.PI * 2); k.stroke();
      oval(k, p.x, p.y, r * .78, r * .78, 'rgba(216,180,254,0.32)');
      // Ornate stained-glass spokes
      k.strokeStyle = 'rgba(212,175,55,0.65)';
      k.lineWidth = Math.max(1.5, r * .025);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        k.beginPath(); k.moveTo(p.x, p.y); k.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); k.stroke();
      }
      oval(k, p.x, p.y, r * .28, r * .28, 'rgba(245,208,254,0.55)');
    });

    // Colossal carved marble temple columns + gold capitals + vaulted beams + glowing violet braziers!
    for (const pz of [3.4, 5.4, 7.4, 9.4]) {
      for (const sx of [-3.4, 3.4]) {
        // Pedestal base
        l.box([sx - .42, pz - .42, sx + .42, pz + .42], 0, .42, '#2d1c45');
        l.box([sx - .36, pz - .36, sx + .36, pz + .36], .42, .52, '#b89446'); // gold ring
        // Tall fluted column shaft
        l.box([sx - .28, pz - .28, sx + .28, pz + .28], .52, 4.45, '#24163b');
        // Ornate gold capital
        l.box([sx - .42, pz - .42, sx + .42, pz + .42], 4.45, 4.75, '#b89446');
        // Glowing temple brazier pedestal standing slightly inward of each column!
        const bx = sx > 0 ? sx - .88 : sx + .88;
        l.box([bx - .18, pz - .18, bx + .18, pz + .18], 0, .95, '#33204d');
        l.box([bx - .26, pz - .26, bx + .26, pz + .26], .92, 1.12, '#c9a25e');
        l.drawAt([bx, 1.32, pz], p => {
          const k = l.context, fr = .26 * p.ppm;
          glow(k, p.x, p.y, fr * 4.5, 'rgba(217,70,239,0.34)');
          oval(k, p.x, p.y, fr * .72, fr * 1.15, '#e879f9');
          oval(k, p.x, p.y + fr * .15, fr * .42, fr * .72, '#fef08a');
        });
      }
      // Grand overhead vaulted stone arch beam
      l.box([-3.8, pz - .22, 3.8, pz + .22], 4.65, 5.15, '#1d1033');
      l.box([-3.6, pz - .24, 3.6, pz + .24], 4.62, 4.70, '#b89446');
    }
    l.flush();

    // Soft atmospheric violet mist along the grand palace floor
    c.save();
    const mg = c.createLinearGradient(0, H * .72, 0, H);
    mg.addColorStop(0, 'transparent');
    mg.addColorStop(1, 'rgba(88,28,135,0.30)');
    c.fillStyle = mg;
    c.fillRect(0, H * .72, W, H * .28);
    c.restore();
    return;
  }

  if (key === 'hotelStreet') {
    // SET_08: Detailed Rainy Downtown City Street + ホテル月見 far right + brick shopfront left (ZERO wall clipping!)
    const g = c.createLinearGradient(0, 0, 0, H * .56);
    g.addColorStop(0, '#060914');
    g.addColorStop(.55, '#10182b');
    g.addColorStop(1, '#1d2944');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    // Distant downtown city skyline silhouettes with warm & cool lit apartment/office windows
    const skyline = [
      [40, 210, 130, 310], [185, 165, 145, 355], [345, 225, 120, 295],
      [480, 140, 165, 380], [665, 195, 150, 325], [840, 125, 180, 395],
      [1520, 155, 175, 365], [1710, 195, 190, 325],
    ];
    for (const [bx, by, bw, bh] of skyline) {
      c.fillStyle = '#0d1324';
      c.fillRect(bx, by, bw, bh);
      // Tiny lit city windows
      for (let wy = by + 18; wy < by + bh - 45; wy += 24) {
        for (let wx = bx + 14; wx < bx + bw - 18; wx += 22) {
          if (((wx * 13 + wy * 7) % 11) < 4) {
            c.fillStyle = ((wx + wy) % 3 === 0) ? 'rgba(253,224,71,0.36)' : 'rgba(147,197,253,0.28)';
            c.fillRect(wx, wy, 10, 12);
          }
        }
      }
    }

    // Wet dark asphalt road + raised tiled city sidewalk + curb line
    plankFloor(l, -8.2, .5, 8.2, 9.6, { base: '#161c29', kind: 'concrete' });
    // Foreground sidewalk strip where Bo walks cleanly (z = 3.8..4.95)
    l.face([[-8.2, .014, 3.75], [-1.8, .014, 3.75], [-1.8, .014, 5.15], [-8.2, .014, 5.15]], '#272f42');
    l.line([-8.2, .018, 3.75], [-1.8, .018, 3.75], '#475569', .045);
    // Far hotel sidewalk (z = 6.2..9.6) + crisp stone curb
    l.face([[-8.2, .016, 6.25], [8.2, .016, 6.25], [8.2, .016, 9.6], [-8.2, .016, 9.6]], '#2d3548');
    l.line([-8.2, .022, 6.25], [8.2, .022, 6.25], '#64748b', .055);
    // White crosswalk between the station-side pavement and the hotel block.
    for (let z = 5.17; z < 6.19; z += .22) {
      l.face([[-7.5, .026, z], [-4.45, .026, z], [-4.45, .026, z + .10], [-7.5, .026, z + .10]], '#a9b4bf');
    }
    // Sidewalk paving seams
    for (let sx = -7.5; sx <= 7.5; sx += 1.25) {
      l.line([sx, .020, 6.28], [sx, .020, 9.2], 'rgba(15,23,42,0.35)', .022);
    }
    // Wet asphalt dashed yellow lane markings + crosswalk stripes
    for (let rx = -7.2; rx <= 7.2; rx += 1.55) {
      l.line([rx, .018, 5.55], [rx + .78, .018, 5.55], 'rgba(250,204,21,0.52)', .055);
    }
    for (let cz = 4.25; cz <= 6.05; cz += .38) {
      l.line([-1.35, .018, cz], [-0.45, .018, cz], 'rgba(226,232,240,0.30)', .16);
    }

    // Left downtown brick shopfront building (recessed cleanly at z = 8.4 so Bo NEVER clips it!)
    panel(l, -7.8, -1.6, 8.6, 0, 5.0, '#2a222b', .35);
    // Warm shopfront window + striped awning + glowing neon "24H CAFE" sign
    panel(l, -6.2, -2.8, 8.50, .45, 2.05, '#1e1b29', .06);
    l.face([[-6.05, .55, 8.44], [-2.95, .55, 8.44], [-2.95, 1.95, 8.44], [-6.05, 1.95, 8.44]], '#fbbf24', { alpha: .38 });
    panel(l, -6.35, -2.65, 8.20, 2.08, 2.52, '#7f1d1d', .42); // burgundy awning
    sign(l, '喫茶あかり', -4.5, 2.30, 8.12, .15, '#fde68a');
    // Split noren within the existing shopfront plane.
    for (const x of [-5.12, -4.70, -4.28]) {
      panel(l, x, x + .38, 8.04, 1.68, 2.02, '#443458', .015);
    }
    sign(l, '珈琲', -4.51, 1.84, 8.00, .09, '#f4d3c4');
    // Upper apartment windows on left brick building
    for (const ax of [-5.8, -4.4, -3.0]) {
      panel(l, ax - .42, ax + .42, 8.52, 3.0, 4.15, '#17131e', .05);
      l.face([[ax - .34, 3.08, 8.46], [ax + .34, 3.08, 8.46], [ax + .34, 4.08, 8.46], [ax - .34, 4.08, 8.46]],
        ax === -4.4 ? '#fde68a' : '#1e293b', { alpha: ax === -4.4 ? .55 : .85 });
    }

    // ホテル月見 multi-story luxury facade positioned FURTHER AWAY on the right (x = 0.2..7.6, z = 8.65)
    panel(l, 0.2, 7.6, 8.65, 0, 5.5, '#252c42', .45);
    panel(l, 0.1, 7.7, 8.56, 2.62, 2.82, '#d4af37', .14); // ornate gold cornice
    panel(l, 0.1, 7.7, 8.56, 4.78, 4.94, '#b89446', .14); // top cornice
    // Decorative vertical pilasters along hotel facade
    for (const px of [0.45, 2.25, 4.95, 7.25]) {
      l.box([px - .14, 8.38, px + .14, 8.65], 0, 5.2, '#313a56');
    }
    // Upper floor luxury arched/mullioned windows (wx = 3.60 is the Succubus lightning window!)
    for (const wx of [1.35, 3.60, 6.10]) {
      const isLit = wx === 3.60;
      panel(l, wx - .66, wx + .66, 8.54, 3.02, 4.52, '#141928', .06);
      l.face([[wx - .58, 3.10, 8.48], [wx + .58, 3.10, 8.48], [wx + .58, 4.44, 8.48], [wx - .58, 4.44, 8.48]],
        isLit ? '#fef08a' : '#1e2d48', { lit: isLit ? '#fffbeb' : undefined });
      // Crisp window muntins
      l.line([wx, 3.10, 8.46], [wx, 4.44, 8.46], '#1e2436', .035);
      l.line([wx - .58, 3.77, 8.46], [wx + .58, 3.77, 8.46], '#1e2436', .035);
    }
    // Grand Hotel marquee canopy + centered gold ホテル月見 sign + warm canopy downlights
    panel(l, 1.55, 5.65, 7.95, 2.08, 2.66, '#171a29', .68);
    panel(l, 1.63, 5.57, 7.90, 2.14, 2.60, '#d4af37', .03);
    panel(l, 1.70, 5.50, 7.86, 2.20, 2.54, '#21273d', .03);
    sign(l, 'ホテル月見', 3.60, 2.37, 7.80, .18, '#fde68a');
    // Plush red carpet runner from hotel entrance out across sidewalk!
    l.face([[2.65, .024, 6.32], [4.55, .024, 6.32], [4.55, .024, 8.48], [2.65, .024, 8.48]], '#7f1d1d');
    l.line([2.72, .027, 6.32], [2.72, .027, 8.48], '#d4af37', .035);
    l.line([4.48, .027, 6.32], [4.48, .027, 8.48], '#d4af37', .035);
    // Warm-lit glass revolving entrance door + planters
    panel(l, 2.55, 4.65, 8.54, 0, 2.08, '#475569', .08);
    l.face([[2.68, .08, 8.46], [4.52, .08, 8.46], [4.52, 1.98, 8.46], [2.68, 1.98, 8.46]], '#fcd34d', { alpha: .62 });
    for (const plx of [2.15, 5.05]) {
      l.box([plx - .22, 7.95, plx + .22, 8.35], 0, .52, '#334155');
      l.drawAt([plx, .78, 8.15], p => oval(l.context, p.x, p.y, .32 * p.ppm, .40 * p.ppm, '#1e4620'));
    }

    // Two classic ornate city street lamps casting warm puddles of light in the rain!
    for (const [lx, lz] of [[-2.05, 6.38], [5.85, 6.38]]) {
      l.box([lx - .07, lz - .07, lx + .07, lz + .07], 0, 3.55, '#1e293b');
      l.box([lx - .18, lz - .14, lx + .18, lz + .14], 3.42, 3.68, '#fef08a');
      l.drawAt([lx, 3.55, lz], p => glow(l.context, p.x, p.y, p.ppm * 1.65, 'rgba(253,224,71,0.32)'));
    }

    // Recessed brick alley pillar strictly BEHIND left edge (x=-5.6..-4.35, z=5.05..5.85) so Bo walking at z=4.35 NEVER clips it!
    l.box([-5.65, 5.05, -4.35, 5.85], 0, 3.85, '#3b282b');
    l.box([-4.42, 5.02, -4.32, 5.88], 0, 3.85, '#291b1d');

    l.flush();
    // Warm golden wet-puddle reflections on asphalt street
    glow(c, W * .68, H * .78, 340, 'rgba(251,191,36,0.16)');
    glow(c, W * .35, H * .76, 210, 'rgba(253,224,71,0.10)');
    return;
  }

  if (key === 'kitchen') {
    // SET_09: Full 20+ detail PantheonIF Kitchen via pantheon-component-25d skill (drawKitchenRoom)!
    // Includes wallBanded, backsplashTiles, upper/lower Shaker cabinets, stove/kettle, microwave LED,
    // wallShelfProps mugs, curtainWindow, wallClock, wallSwitch, rugPerspective & ambientOcclusion!
    drawKitchenRoom(c, W, H, {
      floorY: 660,
      wallTop: '#f3eadb',
      wallBot: '#c9b296',
      cabCol: '#2d5c46',
      floorCol: '#a88462',
      timeText: '7:44',
      night: false,
    });
    // Warm morning sunbeam slanting across breakfast table
    c.save();
    c.fillStyle = 'rgba(255,248,220,0.14)';
    c.beginPath(); c.moveTo(W * .56, 0); c.lineTo(W * .88, 0); c.lineTo(W * .68, H); c.lineTo(W * .32, H); c.closePath(); c.fill();
    c.restore();
    return;
  }

  if (key === 'classroom') {
    // SET_10 (Front View — looking from back of class toward chalkboard & Mr. Okafor):
    // Built using pantheon-component-25d helpers (wallBanded, floorGrid, ambientOcclusion, wallClock, plantPot, vignette)!
    const floorY = 665;
    wallBanded(c, 0, 0, W, floorY, { topCol: '#e8e0d4', botCol: '#5d6b85', split: .62, railCol: '#8b99b5', baseCol: '#3e485e' });
    c.fillStyle = '#9c8369';
    c.fillRect(0, floorY, W, H - floorY);
    floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 12, rows: 5, col: 'rgba(35,24,14,.14)' });
    ambientOcclusion(c, 0, floorY, W, 28, { dir: 'down', alpha: .22 });
    ambientOcclusion(c, 0, 0, W, 32, { dir: 'down', alpha: .12 });

    // Left sunlit classroom window + wall clock + tall potted plant
    curtainWindow(c, 28, 78, 225, 340, { curtainCol: '#6c7c99', night: false });
    wallClock(c, 315, 138, 42, { hr: 9, min: 15 });
    plantPot(c, 130, floorY + 8, 1.05);

    // Grand wooden-framed dark green chalkboard (center-left) with chalk tray & crisp folklore title
    c.fillStyle = '#6e4e35'; c.fillRect(380, 92, 740, 390);
    c.fillStyle = '#1e3f32'; c.fillRect(398, 110, 704, 344);
    c.fillStyle = '#8f6948'; c.fillRect(374, 462, 752, 22); // chalk tray
    // Tiny chalk sticks & eraser on tray
    c.fillStyle = '#f8fafc'; c.fillRect(435, 456, 36, 7); c.fillRect(482, 456, 28, 7);
    c.fillStyle = '#334155'; c.fillRect(980, 448, 54, 15);
    text(c, 'サキュバス ─ 中世ヨーロッパの伝承', 750, 198, 34, '#f8fafc', 'center', 800);
    text(c, '第４章・84ページ　夢魔と幻影', 750, 266, 20, '#cbd5e1', 'center', 700);
    text(c, '・鏡に映らない　・記憶に残らない', 750, 324, 18, '#fde68a', 'center', 700);
    text(c, '・魔力に抗う者だけが正体を見抜く', 750, 366, 18, '#fde68a', 'center', 700);

    // Illuminated Projector Screen (right-center) showing detailed Medieval Woodcut Engraving of a Succubus!
    c.fillStyle = '#1e293b'; c.fillRect(1155, 86, 480, 392);
    c.fillStyle = '#f7f1e3'; c.fillRect(1172, 102, 446, 358);
    c.strokeStyle = '#78350f'; c.lineWidth = 4; c.strokeRect(1192, 120, 406, 320);
    // Detailed woodcut silhouette on projector screen
    const wx = 1395, wy = 274, s = 88;
    c.save();
    c.fillStyle = '#241126';
    for (const sd of [-1, 1]) {
      c.beginPath();
      c.moveTo(wx + sd * 10, wy - 8);
      c.quadraticCurveTo(wx + sd * s * .95, wy - s * .72, wx + sd * s * 1.48, wy - s * .25);
      c.quadraticCurveTo(wx + sd * s * 1.15, wy + s * .38, wx + sd * s * .74, wy + s * .46);
      c.quadraticCurveTo(wx + sd * s * .40, wy + s * .18, wx + sd * 10, wy + s * .24);
      c.closePath(); c.fill();
      c.beginPath();
      c.moveTo(wx + sd * 12, wy - s * .56);
      c.quadraticCurveTo(wx + sd * s * .48, wy - s * 1.02, wx + sd * s * .24, wy - s * 1.16);
      c.quadraticCurveTo(wx + sd * s * .26, wy - s * .84, wx + sd * 4, wy - s * .60);
      c.closePath(); c.fill();
    }
    oval(c, wx, wy - s * .46, s * .22, s * .24, '#241126');
    c.beginPath(); c.moveTo(wx - 16, wy - 20); c.lineTo(wx + 16, wy - 20); c.lineTo(wx + 32, wy + 72); c.lineTo(wx - 32, wy + 72); c.closePath(); c.fill();
    c.strokeStyle = '#241126'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(wx + 10, wy + 44); c.bezierCurveTo(wx + 72, wy + 60, wx + 98, wy + 12, wx + 76, wy - 6); c.stroke();
    text(c, '木版画・1480年頃', wx, wy + 132, 16, '#78350f', 'center', 800);
    c.restore();

    // Cork bulletin board with pinned literature notes on far right + teacher podium
    c.fillStyle = '#8c694a'; c.fillRect(1668, 102, 224, 340);
    c.fillStyle = '#c9a680'; c.fillRect(1682, 116, 196, 312);
    for (const [nx, ny, col] of [[1700, 140, '#fef3c7'], [1786, 152, '#e0f2fe'], [1710, 264, '#fce7f3'], [1792, 276, '#f1f5f9']]) {
      c.fillStyle = col; c.fillRect(nx, ny, 72, 86);
      oval(c, nx + 36, ny + 10, 5, 5, '#dc2626');
    }
    // Warm sunlight slanting across class from left window
    c.save();
    c.fillStyle = 'rgba(255,248,215,0.14)';
    c.beginPath(); c.moveTo(0, 80); c.lineTo(360, 80); c.lineTo(680, H); c.lineTo(120, H); c.closePath(); c.fill();
    c.restore();
    vignette(c, W, H, .18);
    return;
  }

  if (key === 'classroomBack') {
    // SET_10 (Reverse Angle — looking from teacher's podium back toward Bo's face & rear classroom wall!):
    const floorY = 665;
    wallBanded(c, 0, 0, W, floorY, { topCol: '#e8e0d4', botCol: '#5d6b85', split: .62, railCol: '#8b99b5', baseCol: '#3e485e' });
    c.fillStyle = '#9c8369';
    c.fillRect(0, floorY, W, H - floorY);
    floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 12, rows: 5, col: 'rgba(35,24,14,.14)' });
    ambientOcclusion(c, 0, floorY, W, 28, { dir: 'down', alpha: .22 });
    // Rear classroom sunlit windows, wooden bookshelf, wall art posters & clock!
    curtainWindow(c, 120, 85, 310, 355, { curtainCol: '#6c7c99', night: false });
    curtainWindow(c, 1490, 85, 310, 355, { curtainCol: '#6c7c99', night: false });
    wallArt(c, 530, 115, 220, 175, { frameCol: '#6e4e35', artCol: '#c7d2fe' });
    wallArt(c, 1170, 115, 220, 175, { frameCol: '#6e4e35', artCol: '#fde68a' });
    wallClock(c, 960, 145, 44, { hr: 9, min: 22 });
    // Rear wooden bookcase filled with colorful literature volumes
    c.fillStyle = '#6e4e35'; c.fillRect(790, 310, 340, 355);
    c.fillStyle = '#473223'; c.fillRect(806, 326, 308, 326);
    const bkCols = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2'];
    for (let row = 0; row < 3; row++) {
      const ry = 342 + row * 104;
      c.fillStyle = '#6e4e35'; c.fillRect(804, ry + 84, 312, 12);
      for (let b = 0; b < 11; b++) {
        c.fillStyle = bkCols[(row * 5 + b) % bkCols.length];
        c.fillRect(816 + b * 26, ry + (b % 2) * 8, 22, 84 - (b % 2) * 8);
      }
    }
    plantPot(c, 470, floorY + 8, 1.0);
    plantPot(c, 1430, floorY + 8, 1.0);
    vignette(c, W, H, .20);
    return;
  }

  if (key === 'alley') {
    // SET_11: Secluded School Back Alley at Dusk — Brick Walls, Chain-Link Fence, Flickering Alley Lamp & Green Dumpster!
    const g = c.createLinearGradient(0, 0, 0, H * .60);
    g.addColorStop(0, '#120a24');
    g.addColorStop(.45, '#2b1942');
    g.addColorStop(.82, '#5e2c59');
    g.addColorStop(1, '#8c4459'); // eerie twilight dusk horizon
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // Wet cracked concrete alley pavement
    plankFloor(l, -6.5, .5, 6.5, 11.2, { base: '#211c2b', kind: 'concrete' });
    // Deep brick alley walls enclosing left & right sides (open sky above!)
    l.box([-6.8, 1.0, -3.75, 11.0], 0, 4.6, '#36222c');
    l.box([ 3.75, 1.0,  6.8, 11.0], 0, 4.6, '#2d1c26');
    // Brick masonry horizontal mortar accent lines on side walls
    for (let hy = .6; hy <= 4.0; hy += .68) {
      l.line([-3.73, hy, 1.2], [-3.73, hy, 10.6], 'rgba(15,8,16,0.35)', .025);
      l.line([ 3.73, hy, 1.2], [ 3.73, hy, 10.6], 'rgba(15,8,16,0.35)', .025);
    }
    // Far chain-link fence & distant gym silhouette at end of alley (z = 10.6)
    panel(l, -3.75, 3.75, 10.75, 0, 2.45, '#1a1426', .04);
    for (let fx = -3.4; fx <= 3.4; fx += .68) {
      l.line([fx, 0, 10.65], [fx, 2.45, 10.65], '#475569', .022);
    }
    l.line([-3.75, 2.45, 10.65], [3.75, 2.45, 10.65], '#64748b', .045);
    // Wall-mounted flickering alley lamp on right brick wall (z = 7.4)
    l.box([3.25, 7.35, 3.75, 7.55], 3.45, 3.65, '#1e293b');
    l.drawAt([3.32, 3.35, 7.45], p => {
      glow(l.context, p.x, p.y, p.ppm * 1.9, 'rgba(253,224,71,0.32)');
      oval(l.context, p.x, p.y, .16 * p.ppm, .16 * p.ppm, '#fef08a');
    });
    // Green metal dumpster tucked cleanly against left alley wall (x=-3.65..-2.35, z=5.2..6.2)
    // leaving open hiding spot right beside it for Bo at x=-2.15, z=4.35 (ZERO clipping!)
    l.box([-3.65, 5.15, -2.35, 6.25], 0, 1.18, '#1e4635');
    l.box([-3.70, 5.12, -2.30, 6.28], 1.14, 1.28, '#143326'); // dumpster lid
    // Puddle reflecting eerie purple twilight glow in middle of alley
    l.drawAt([0.4, .02, 7.2], p => {
      oval(l.context, p.x, p.y, 1.35 * p.ppm, .24 * p.ppm, 'rgba(192,132,252,0.16)');
    });
    l.flush();
    return;
  }

  if (key === 'hotelRoom404') {
    // SET_12: Dark Stormy Grand View Hotel Room 404 (pantheon-component-25d: wallBanded, curtainWindow, rugPerspective, wallArt, ambientOcclusion!)
    const floorY = 668;
    wallBanded(c, 0, 0, W, floorY, { topCol: '#241b35', botCol: '#171126', split: .64, railCol: '#4c3869', baseCol: '#100c1c' });
    c.fillStyle = '#291c36'; c.fillRect(0, floorY, W, H - floorY);
    floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 10, rows: 5, col: 'rgba(10,5,18,.26)' });
    ambientOcclusion(c, 0, floorY, W, 32, { dir: 'down', alpha: .34 });
    rugPerspective(c, 340, floorY + 42, 780, 1180, 220, { col: '#4a1936', borderCol: '#2b0d20', diamondCol: '#782b57', fringe: false });

    // Large stormy hotel window on left-center with billowing drapes & cold moonlight
    curtainWindow(c, 180, 76, 440, 390, { curtainCol: '#38244a', night: true });
    wallArt(c, 740, 125, 310, 220, { frameCol: '#b89446', artCol: '#2c1e42' });
    // Hotel Room 404 heavy dark wood door on right wall with brass plaque "404"
    c.fillStyle = '#3b242a'; c.fillRect(1420, 175, 230, floorY - 175);
    c.strokeStyle = '#6b434b'; c.lineWidth = 6; c.strokeRect(1438, 195, 194, floorY - 210);
    c.fillStyle = '#d4af37'; c.fillRect(1498, 252, 74, 34);
    text(c, '404', 1535, 276, 22, '#1e141a', 'center', 900);
    oval(c, 1456, 445, 10, 10, '#facc15'); // brass doorknob
    // Warm bedside lamp on small nightstand far left (actual 3D hotel bed is Z-sorted in dynamicProps!)
    c.fillStyle = '#2d1c2e'; c.fillRect(48, 535, 115, floorY - 535);
    c.fillStyle = '#f59e0b'; c.fillRect(72, 465, 68, 52);
    glow(c, 106, 490, 120, 'rgba(251,191,36,0.22)');
    // Cold stormy moonlight spilling across carpet
    c.save();
    c.fillStyle = 'rgba(165,180,252,0.10)';
    c.beginPath(); c.moveTo(180, 466); c.lineTo(620, 466); c.lineTo(860, H); c.lineTo(120, H); c.closePath(); c.fill();
    c.restore();
    vignette(c, W, H, .38);
    return;
  }

  if (key === 'rainEscape') {
    // Base night sky backdrop (continuous non-repeating scrolling city blocks are drawn live per frame in drawScrollingRainStreet!)
    const sg = c.createLinearGradient(0, 0, 0, H * .62);
    sg.addColorStop(0, '#050812'); sg.addColorStop(.55, '#0e1629'); sg.addColorStop(1, '#1a2540');
    c.fillStyle = sg; c.fillRect(0, 0, W, H);
    return;
  }

  if (key === 'rooftop') {
    // SET_13: High School Rooftop in Torrential Thunderstorm (chainLinkFence, water tank, iron roof door, wet concrete reflections!)
    const floorY = 640;
    const sg = c.createLinearGradient(0, 0, 0, floorY);
    sg.addColorStop(0, '#070914');
    sg.addColorStop(.52, '#151c33');
    sg.addColorStop(1, '#262342');
    c.fillStyle = sg; c.fillRect(0, 0, W, floorY);
    // Distant stormy city skyline below rooftop edge
    const city = [[40, 440, 140, 200], [210, 390, 160, 250], [420, 460, 150, 180], [640, 370, 190, 270], [900, 430, 170, 210], [1160, 385, 185, 255], [1420, 450, 160, 190], [1640, 405, 220, 235]];
    for (const [bx, by, bw, bh] of city) {
      c.fillStyle = '#0c1121'; c.fillRect(bx, by, bw, bh);
      for (let wy = by + 20; wy < floorY - 25; wy += 26) {
        for (let wx = bx + 16; wx < bx + bw - 20; wx += 26) {
          if (((wx * 7 + wy * 11) % 9) < 3) {
            c.fillStyle = 'rgba(253,224,71,0.24)'; c.fillRect(wx, wy, 9, 11);
          }
        }
      }
    }
    // Tall chain-link safety fence along rooftop perimeter
    chainLinkFence(c, 0, 360, W, 280, { col: 'rgba(148,163,184,0.34)', step: 34 });
    // Rooftop concrete parapet & wet dark concrete floor
    c.fillStyle = '#334155'; c.fillRect(0, floorY - 24, W, 26);
    c.fillStyle = '#1e2433'; c.fillRect(0, floorY, W, H - floorY);
    floorGrid(c, W, H, floorY, { vpX: W * .5, cols: 12, rows: 5, col: 'rgba(15,23,42,.35)' });
    ambientOcclusion(c, 0, floorY, W, 30, { dir: 'down', alpha: .32 });
    // Steel rooftop stairwell door housing on far left
    c.fillStyle = '#2d3748'; c.fillRect(30, 290, 255, floorY - 290);
    c.fillStyle = '#1e293b'; c.fillRect(88, 355, 145, floorY - 355);
    c.strokeStyle = '#64748b'; c.lineWidth = 4; c.strokeRect(88, 355, 145, floorY - 355);
    // Giant elevated rooftop water tank on right (where Max slumps!)
    c.fillStyle = '#1e293b'; c.fillRect(1480, 440, 24, floorY - 440); c.fillRect(1740, 440, 24, floorY - 440);
    c.fillStyle = '#475569'; c.fillRect(1440, 175, 360, 275);
    c.fillStyle = '#334155'; c.fillRect(1440, 175, 360, 26);
    c.fillStyle = '#64748b'; c.fillRect(1440, 275, 360, 12); c.fillRect(1440, 365, 360, 12);
    // Wet puddles reflecting violet storm glow
    oval(c, W * .48, H * .82, 340, 48, 'rgba(192,132,252,0.12)');
    oval(c, W * .26, H * .86, 210, 32, 'rgba(147,197,253,0.10)');
    vignette(c, W, H, .34);
    return;
  }
}

// Smooth, detailed 2D/2.5D curved Luxury Black Sedan (sleek aerodynamic silhouette, tinted glass, chrome trim,
// glowing LED headlights + light beam, red taillights, multi-spoke alloy wheels — ZERO boxy rectangles!)
export function drawLuxuryCar3D(l, x, z) {
  shadow(l, x, z, 1.85, .58, .48);
  l.drawAt([x, 0, z], p => {
    const k = l.context, s = p.ppm;
    const cx = p.x, gy = p.y;
    k.save();

    // 1. Soft warm headlight beam projecting forward across wet asphalt
    const beam = k.createLinearGradient(cx + 1.45 * s, gy - .48 * s, cx + 3.4 * s, gy - .25 * s);
    beam.addColorStop(0, 'rgba(254,249,195,0.45)');
    beam.addColorStop(.55, 'rgba(254,240,138,0.16)');
    beam.addColorStop(1, 'transparent');
    k.fillStyle = beam;
    k.beginPath();
    k.moveTo(cx + 1.52 * s, gy - .58 * s);
    k.lineTo(cx + 3.45 * s, gy - .92 * s);
    k.lineTo(cx + 3.45 * s, gy + .05 * s);
    k.lineTo(cx + 1.52 * s, gy - .36 * s);
    k.closePath();
    k.fill();

    // 2. Main aerodynamic metallic black sedan body (smooth Bezier contours!)
    const bodyG = k.createLinearGradient(cx, gy - 1.38 * s, cx, gy - .16 * s);
    bodyG.addColorStop(0, '#2a3347');
    bodyG.addColorStop(.38, '#171c29');
    bodyG.addColorStop(.68, '#232b3d');
    bodyG.addColorStop(1, '#0b0e17');
    k.fillStyle = bodyG;
    k.beginPath();
    k.moveTo(cx - 1.58 * s, gy - .24 * s);                         // rear bumper bottom
    k.quadraticCurveTo(cx - 1.70 * s, gy - .46 * s, cx - 1.62 * s, gy - .74 * s); // rear trunk edge
    k.quadraticCurveTo(cx - 1.52 * s, gy - .86 * s, cx - 1.15 * s, gy - .90 * s); // trunk deck
    k.bezierCurveTo(cx - .88 * s, gy - 1.24 * s, cx - .55 * s, gy - 1.38 * s, cx - .05 * s, gy - 1.38 * s); // sleek roof arc
    k.bezierCurveTo(cx + .45 * s, gy - 1.38 * s, cx + .72 * s, gy - 1.16 * s, cx + .96 * s, gy - .88 * s);  // sloped windshield
    k.quadraticCurveTo(cx + 1.44 * s, gy - .84 * s, cx + 1.64 * s, gy - .66 * s); // sculpted hood
    k.quadraticCurveTo(cx + 1.74 * s, gy - .48 * s, cx + 1.66 * s, gy - .24 * s); // front bumper
    k.lineTo(cx - 1.58 * s, gy - .24 * s);
    k.closePath();
    k.fill();
    k.strokeStyle = 'rgba(148,163,184,0.35)';
    k.lineWidth = Math.max(1.4, .018 * s);
    k.stroke();

    // 3. Sleek dark tinted cabin glass (front + rear side windows with B-pillar & glossy reflection!)
    const glassG = k.createLinearGradient(cx, gy - 1.30 * s, cx, gy - .88 * s);
    glassG.addColorStop(0, '#3b4c6b');
    glassG.addColorStop(.45, '#1e293b');
    glassG.addColorStop(1, '#0f172a');
    k.fillStyle = glassG;
    k.beginPath();
    k.moveTo(cx - .98 * s, gy - .90 * s);
    k.bezierCurveTo(cx - .74 * s, gy - 1.18 * s, cx - .48 * s, gy - 1.28 * s, cx - .04 * s, gy - 1.28 * s);
    k.bezierCurveTo(cx + .38 * s, gy - 1.28 * s, cx + .62 * s, gy - 1.12 * s, cx + .82 * s, gy - .90 * s);
    k.closePath();
    k.fill();
    // Chrome window trim outline
    k.strokeStyle = '#cbd5e1';
    k.lineWidth = Math.max(1.5, .022 * s);
    k.stroke();
    // Glossy diagonal glass sheen
    k.fillStyle = 'rgba(226,232,240,0.16)';
    k.beginPath();
    k.moveTo(cx - .35 * s, gy - 1.26 * s);
    k.lineTo(cx - .05 * s, gy - 1.26 * s);
    k.lineTo(cx - .24 * s, gy - .91 * s);
    k.lineTo(cx - .52 * s, gy - .91 * s);
    k.closePath();
    k.fill();
    // Dark B-pillar + C-pillar divider & side mirror
    k.fillStyle = '#0f131e';
    k.fillRect(cx - .10 * s, gy - 1.28 * s, .09 * s, .39 * s);
    oval(k, cx + .78 * s, gy - .86 * s, .09 * s, .055 * s, '#1e2436');

    // 4. Sculpted chrome shoulder beltline + door handles + lower rocker trim
    k.strokeStyle = 'rgba(203,213,225,0.68)';
    k.lineWidth = Math.max(1.5, .022 * s);
    k.beginPath();
    k.moveTo(cx - 1.54 * s, gy - .78 * s);
    k.quadraticCurveTo(cx, gy - .82 * s, cx + 1.55 * s, gy - .74 * s);
    k.stroke();
    // Two chrome door handles
    k.fillStyle = '#e2e8f0';
    k.fillRect(cx - .54 * s, gy - .75 * s, .18 * s, .038 * s);
    k.fillRect(cx + .18 * s, gy - .75 * s, .18 * s, .038 * s);
    // Lower chrome sill strip
    k.fillStyle = 'rgba(148,163,184,0.45)';
    k.fillRect(cx - .70 * s, gy - .30 * s, 1.40 * s, .035 * s);

    // 5. Glowing LED Headlight (right) & Sleek Red Taillight (left)
    glow(k, cx + 1.58 * s, gy - .54 * s, .42 * s, 'rgba(254,240,138,0.62)');
    k.fillStyle = '#fef9c3';
    k.beginPath();
    k.moveTo(cx + 1.38 * s, gy - .62 * s);
    k.quadraticCurveTo(cx + 1.62 * s, gy - .60 * s, cx + 1.66 * s, gy - .48 * s);
    k.lineTo(cx + 1.46 * s, gy - .46 * s);
    k.closePath();
    k.fill();

    glow(k, cx - 1.60 * s, gy - .62 * s, .36 * s, 'rgba(239,68,68,0.58)');
    k.fillStyle = '#ef4444';
    k.beginPath();
    k.moveTo(cx - 1.64 * s, gy - .70 * s);
    k.lineTo(cx - 1.38 * s, gy - .68 * s);
    k.lineTo(cx - 1.42 * s, gy - .54 * s);
    k.lineTo(cx - 1.66 * s, gy - .56 * s);
    k.closePath();
    k.fill();

    // 6. Wheel wells + thick rubber tires + 5-spoke silver luxury alloy rims!
    for (const wx of [cx - 1.02 * s, cx + 1.02 * s]) {
      const wy = gy - .28 * s, r = .30 * s;
      // Dark wheel arch recess
      k.fillStyle = '#05060a';
      k.beginPath(); k.arc(wx, wy, r * 1.14, Math.PI, Math.PI * 2); k.fill();
      // Tire
      oval(k, wx, wy, r, r, '#0b0c10');
      k.strokeStyle = '#272b38';
      k.lineWidth = Math.max(1.2, .025 * s);
      k.beginPath(); k.arc(wx, wy, r * .88, 0, Math.PI * 2); k.stroke();
      // Alloy rim + 5 spokes + hubcap
      oval(k, wx, wy, r * .62, r * .62, '#94a3b8');
      oval(k, wx, wy, r * .50, r * .50, '#1e293b');
      k.strokeStyle = '#e2e8f0';
      k.lineWidth = Math.max(1.6, .032 * s);
      for (let i = 0; i < 5; i++) {
        const a = i * (Math.PI * 2 / 5) + x * 1.8;
        k.beginPath();
        k.moveTo(wx, wy);
        k.lineTo(wx + Math.cos(a) * r * .54, wy + Math.sin(a) * r * .54);
        k.stroke();
      }
      oval(k, wx, wy, r * .16, r * .16, '#cbd5e1');
    }

    k.restore();
  });
}

// Z-sorted dynamic furniture drawn in the SAME layer as actors so legs/skirts/bedding NEVER clip!
export function dynamicProps(l, key, { chairPulled = 0, boInBed = false } = {}) {
  if (key === 'bedroom') {
    // Horizontal side-view 3D wooden bed (x=-2.85..-0.35, z=5.25..6.35): headboard on left, footboard on right!
    shadow(l, -1.60, 5.80, 1.45, .68, .32);
    // 4 wooden bed legs + lower frame + headboard (left) + footboard (right)
    l.box([-2.88, 5.25, -2.74, 6.35], 0, 1.38, '#5c424d'); // headboard on left
    l.box([-0.46, 5.25, -0.32, 6.35], 0, .82, '#5c424d');  // footboard on right
    l.box([-2.82, 5.28, -0.38, 6.32], .24, .54, '#47323d'); // bed side rail
    // White crisp mattress
    l.box([-2.76, 5.30, -0.44, 6.30], .52, .74, '#e2e8f0');
    // Plush white pillow on left side of bed
    l.box([-2.70, 5.42, -2.14, 6.18], .74, .92, '#f8fafc');
    // Navy-blue duvet blanket (when boInBed=true, draw blanket slightly in front z=5.26..5.72 covering Bo's legs & waist!)
    if (boInBed) {
      l.box([-1.85, 5.24, -0.42, 6.28], .68, 1.02, '#2d4570');
      l.box([-1.88, 5.23, -1.66, 6.29], .70, 1.04, '#e8702a'); // folded orange varsity blanket hem!
    } else {
      l.box([-2.05, 5.28, -0.42, 6.30], .68, .82, '#2d4570');
      l.box([-2.08, 5.27, -1.86, 6.31], .70, .84, '#e8702a');
    }
    return;
  }
  if (key === 'cafeteria') {
    // Two long lunch tables placed cleanly in the back dining row (z=6.15, front edge z=5.77)
    // leaving z=3.95..5.60 100% open for Cleo, teacher, janitor & walking followers!
    worktable(l, { x: -2.45, z: 6.15, w: 2.35, d: .76, h: .76, color: '#b58d6b' });
    worktable(l, { x: 2.45, z: 6.15, w: 2.35, d: .76, h: .76, color: '#b58d6b' });
    // Janitor's yellow mop bucket near left-back edge (out of walking path)
    l.box([-3.95, 5.15, -3.55, 5.52], 0, .40, '#eab308');
    l.box([-3.90, 5.20, -3.60, 5.47], .36, .42, '#60a5fa');
  } else if (key === 'library') {
    // Bo's study table (w=1.72 -> x=-0.86..+0.86) cleanly spaced from Bo (-1.22) & Cleo (+1.22)
    worktable(l, { x: 0.0, z: 4.75, w: 1.72, d: .88, h: .78, color: '#8f6043' });
    seat(l, { x: -1.26, z: 4.75, dir: 1, y: .46, color: '#6b4735', facing: 'side' });
    seat(l, { x: 1.26 + chairPulled * .32, z: 4.75, dir: -1, y: .46, color: '#6b4735', facing: 'side' });
    // Open textbook on table in front of Bo
    l.box([-.68, 4.58, -.26, 4.92], .785, .82, '#f5eedc');
    l.box([-.70, 4.57, -.24, 4.93], .78, .79, '#3b5978');
    // Background reading tables cleanly in back zone (z=6.05) with front-facing chairs BEHIND them (backrest behind their backs!)
    worktable(l, { x: -3.25, z: 6.05, w: 2.05, d: .72, h: .76, color: '#82573d' });
    worktable(l, { x: 3.25, z: 6.05, w: 2.05, d: .72, h: .76, color: '#82573d' });
    seat(l, { x: -3.72, z: 6.62, y: .46, color: '#6b4735', facing: 'front' });
    seat(l, { x: -2.72, z: 6.62, y: .46, color: '#6b4735', facing: 'front' });
    seat(l, { x: 2.72, z: 6.62, y: .46, color: '#6b4735', facing: 'front' });
    seat(l, { x: 3.72, z: 6.62, y: .46, color: '#6b4735', facing: 'front' });
  } else if (key === 'kitchen') {
    // Family breakfast dining table (z=5.15) with side chairs for Bo (-1.35), June (+1.35) & front-facing spot for Mom
    worktable(l, { x: 0.0, z: 5.15, w: 2.05, d: .95, h: .76, color: '#a8784e' });
    seat(l, { x: -1.35, z: 5.15, dir: 1,  y: .46, color: '#7c5538', facing: 'side' });
    seat(l, { x:  1.35, z: 5.15, dir: -1, y: .46, color: '#7c5538', facing: 'side' });
    // Breakfast cereal bowl (Bo), pancake plate (center), orange juice glasses
    l.drawAt([-.62, .80, 5.12], p => {
      const k = l.context, r = .16 * p.ppm;
      oval(k, p.x, p.y, r, r * .52, '#f8fafc');
      oval(k, p.x, p.y - r * .10, r * .75, r * .32, '#fde68a');
    });
    l.drawAt([0.0, .80, 5.15], p => {
      const k = l.context, r = .24 * p.ppm;
      oval(k, p.x, p.y, r, r * .48, '#ffffff');
      oval(k, p.x, p.y - r * .12, r * .72, r * .34, '#d97706');
      oval(k, p.x, p.y - r * .24, r * .66, r * .30, '#f59e0b');
    });
    l.drawAt([.62, .82, 5.12], p => {
      const k = l.context, s = .12 * p.ppm;
      rect(k, p.x - s * .45, p.y - s * 1.1, s * .9, s * 1.1, 3, '#fb923c');
    });
  } else if (key === 'classroom') {
    // Front view (looking toward chalkboard): desks IN FRONT of students (at z=5.25 & 6.45), students sit BEHIND desks facing chalkboard (+z)!
    for (const [dx, dz] of [[-2.55, 5.25], [0.0, 5.25], [2.55, 5.25], [-2.55, 6.45], [0.0, 6.45], [2.55, 6.45]]) {
      worktable(l, { x: dx, z: dz, w: 1.48, d: .62, h: .74, color: '#b58e67' });
      l.box([dx - .34, dz - .16, dx + .12, dz + .14], .745, .775, '#f8fafc'); // open textbook
    }
    for (const [cx, cz] of [[-2.55, 4.78], [0.0, 4.78], [2.55, 4.78], [-2.55, 5.98], [0.0, 5.98], [2.55, 5.98]]) {
      seat(l, { x: cx, z: cz, y: .45, color: '#5c4b3d', facing: 'back' });
    }
  } else if (key === 'classroomBack') {
    // Reverse view (looking from teacher podium toward Bo's face): desks in front (z=4.70), Bo & students sit facing camera (-z)!
    for (const [dx, dz] of [[-2.55, 4.70], [0.0, 4.70], [2.55, 4.70], [-2.55, 6.05], [0.0, 6.05], [2.55, 6.05]]) {
      worktable(l, { x: dx, z: dz, w: 1.48, d: .62, h: .74, color: '#b58e67' });
      l.box([dx - .34, dz - .16, dx + .12, dz + .14], .745, .775, '#f8fafc');
    }
    for (const [cx, cz] of [[-2.55, 5.15], [0.0, 5.15], [2.55, 5.15], [-2.55, 6.50], [0.0, 6.50], [2.55, 6.50]]) {
      seat(l, { x: cx, z: cz, y: .45, color: '#5c4b3d', facing: 'front' });
    }
  } else if (key === 'alley') {
    // Foreground-left protruding brick corner wall (Z-sorted in actor layer at z=4.15..4.68!)
    // Bo hides furtively BEHIND it (z=4.95, x=-2.02) peeking half his head & shoulder past the right brick edge (x=-2.18)!
    l.box([-4.95, 4.15, -2.18, 4.68], 0, 3.85, '#3b242e');
    l.box([-2.26, 4.13, -2.16, 4.70], 0, 3.85, '#26161d'); // crisp dark brick corner edge
  } else if (key === 'hotelRoom404') {
    // Full 3D Luxury Hotel Bed (x=-2.55..-0.25, z=5.05..6.15, mattress top y=0.66) so Bo can sit on edge & lie down cleanly!
    shadow(l, -1.40, 5.60, 1.45, .66, .38);
    l.box([-2.62, 5.05, -2.44, 6.15], 0, 1.48, '#4a253a'); // tufted velvet headboard on left
    l.box([-0.34, 5.05, -0.20, 6.15], 0, .74, '#3d1f30');  // footboard on right
    l.box([-2.54, 5.08, -0.26, 6.12], .22, .50, '#2e1624'); // dark mahogany frame
    l.box([-2.48, 5.10, -0.32, 6.10], .48, .68, '#f1f5f9'); // plush white mattress
    l.box([-2.42, 5.20, -1.86, 6.00], .68, .86, '#ffffff'); // plump white hotel pillow
    l.box([-1.75, 5.08, -0.30, 6.12], .64, .74, '#6e1428'); // burgundy hotel runner blanket
  } else if (key === 'rooftop') {
    // Solid concrete utility block under water tank (y=0.42) so seated Max has a real physical seat!
    l.box([3.08, 5.12, 3.88, 5.82], 0, .42, '#475569');
    l.box([3.06, 5.10, 3.90, 5.84], .39, .43, '#64748b');
  }
}

// Continuous NON-REPEATING 3-layer parallax rainy night city street for Bo's escape (0..18.5s):
// Zone 1 (Hotel facade) -> Zone 2 (Neon 24H Mart, Cafe & Bus Stop) -> Zone 3 (Park Trees & City Bridge)!
export function drawScrollingRainStreet(c, t, rlt) {
  const floorY = 675;
  const scrollFar = rlt * 65;
  const scrollMid = rlt * 255;
  const scrollNear = rlt * 400;

  c.save();
  // 1. Stormy night sky + slow-scrolling distant city skyline silhouettes
  const sg = c.createLinearGradient(0, 0, 0, floorY);
  sg.addColorStop(0, '#040710'); sg.addColorStop(.55, '#0c1428'); sg.addColorStop(1, '#1a2644');
  c.fillStyle = sg; c.fillRect(0, 0, W, floorY);

  const farTowers = [
    [60, 220, 150, 455], [240, 150, 180, 525], [460, 260, 140, 415], [640, 120, 210, 555],
    [900, 200, 165, 475], [1120, 140, 195, 535], [1370, 240, 160, 435], [1580, 130, 220, 545],
    [1860, 210, 170, 465], [2080, 160, 190, 515], [2340, 250, 160, 425], [2550, 145, 210, 530],
    [2820, 190, 185, 485], [3060, 130, 220, 545], [3340, 230, 175, 445],
  ];
  for (const [bx, by, bw, bh] of farTowers) {
    const sx = bx - scrollFar;
    if (sx + bw < -40 || sx > W + 40) continue;
    c.fillStyle = '#0b1121'; c.fillRect(sx, by, bw, bh);
    for (let row = 0; by + 24 + row * 28 < floorY - 60; row++) {
      const wy = by + 24 + row * 28;
      for (let col = 0; 18 + col * 24 < bw - 22; col++) {
        if (((bx * 7 + row * 13 + col * 5) % 11) < 4) {
          c.fillStyle = ((row + bx) % 3 === 0) ? 'rgba(253,224,71,0.30)' : 'rgba(147,197,253,0.24)';
          c.fillRect(sx + 18 + col * 24, wy, 10, 12);
        }
      }
    }
  }

  // 2. Mid-layer unique sequential city landmarks scrolling continuously past Bo (NO repetition!)
  // Landmark A (x=120..1250): ホテル月見 exit & brick wall
  const drawLandmark = (wx, w, fn) => {
    const sx = wx - scrollMid;
    if (sx + w < -200 || sx > W + 200) return;
    fn(sx);
  };

  drawLandmark(80, 1180, sx => {
    c.fillStyle = '#22283d'; c.fillRect(sx, 140, 1140, floorY - 140);
    c.fillStyle = '#d4af37'; c.fillRect(sx, 360, 1140, 18);
    c.fillStyle = '#171b2b'; c.fillRect(sx + 220, 385, 620, 74);
    c.strokeStyle = '#d4af37'; c.lineWidth = 4; c.strokeRect(sx + 226, 391, 608, 62);
    text(c, 'ホテル月見', sx + 530, 434, 34, '#fde68a', 'center', 900);
    c.fillStyle = 'rgba(252,211,77,0.48)'; c.fillRect(sx + 380, 465, 300, floorY - 465);
  });

  // Landmark B (x=1360..2550): Downtown Neon 24H MART & Late-Night Diner
  drawLandmark(1360, 1180, sx => {
    c.fillStyle = '#261e2c'; c.fillRect(sx, 220, 540, floorY - 220);
    c.fillStyle = '#0f172a'; c.fillRect(sx + 40, 390, 460, 220);
    c.fillStyle = 'rgba(56,189,248,0.34)'; c.fillRect(sx + 52, 402, 436, 196);
    c.fillStyle = '#0284c7'; c.fillRect(sx + 90, 305, 360, 62);
    text(c, '24時間 コンビニ', sx + 270, 346, 30, '#e0f2fe', 'center', 900);
    glow(c, sx + 270, 340, 190, 'rgba(56,189,248,0.22)');
    // Adjacent brick cafe
    c.fillStyle = '#332229'; c.fillRect(sx + 580, 190, 560, floorY - 190);
    c.fillStyle = '#991b1b'; c.fillRect(sx + 620, 330, 480, 56);
    text(c, '深夜喫茶', sx + 860, 368, 28, '#fef08a', 'center', 900);
    c.fillStyle = 'rgba(251,191,36,0.30)'; c.fillRect(sx + 650, 410, 420, 200);
  });

  // Landmark C (x=2700..4100): Rainy Bus Shelter, Neon Pharmacy & Subway Entrance
  drawLandmark(2700, 1400, sx => {
    // Glass bus shelter
    c.fillStyle = '#1e293b'; c.fillRect(sx + 60, 380, 460, 22);
    c.fillStyle = '#334155'; c.fillRect(sx + 80, 402, 18, floorY - 402); c.fillRect(sx + 480, 402, 18, floorY - 402);
    c.fillStyle = 'rgba(148,163,184,0.22)'; c.fillRect(sx + 98, 402, 382, floorY - 430);
    c.fillStyle = '#f59e0b'; c.fillRect(sx + 180, 335, 220, 42);
    text(c, '駅前バス停 14', sx + 290, 364, 24, '#0f172a', 'center', 900);
    // Subway stairs housing
    c.fillStyle = '#1f2937'; c.fillRect(sx + 740, 340, 520, floorY - 340);
    c.fillStyle = '#16a34a'; c.fillRect(sx + 820, 362, 360, 54);
    text(c, '桜ヶ丘駅・地下鉄', sx + 1000, 398, 26, '#ffffff', 'center', 900);
  });

  // Landmark D (x=4250..6900): Open Stormy City Bridge, Iron Railings & Wind-Bent Night Trees!
  drawLandmark(4250, 2700, sx => {
    // Iron bridge railing & dark silhouettes of storm-blown park trees
    c.fillStyle = '#1e293b'; c.fillRect(sx, 505, 2650, 18);
    c.fillStyle = '#334155'; c.fillRect(sx, 625, 2650, 50);
    for (let rx = 0; rx <= 2600; rx += 95) {
      c.fillStyle = '#334155'; c.fillRect(sx + rx, 515, 10, 115);
    }
    // Tall suspension bridge arches & dark storm trees
    for (const tx of [380, 1020, 1680, 2250]) {
      c.fillStyle = '#0f172a'; c.fillRect(sx + tx - 18, 280, 36, floorY - 280);
      oval(c, sx + tx, 275, 130, 115, '#132030');
      oval(c, sx + tx + 55, 315, 95, 85, '#0f1b29');
    }
  });

  // Periodic tall city street lamps whizzing past along the sidewalk
  for (let lx = 320; lx <= 7400; lx += 680) {
    const sx = lx - scrollMid;
    if (sx < -120 || sx > W + 120) continue;
    c.fillStyle = '#1e293b'; c.fillRect(sx - 8, 210, 16, floorY - 210);
    c.fillStyle = '#fef08a'; c.fillRect(sx - 28, 195, 56, 22);
    glow(c, sx, 220, 210, 'rgba(253,224,71,0.28)');
  }

  // 3. Fast-scrolling wet sidewalk, asphalt curb & splashing puddles!
  c.fillStyle = '#252d3f'; c.fillRect(0, floorY, W, 155);
  c.fillStyle = '#141924'; c.fillRect(0, floorY + 155, W, H - floorY - 155);
  c.fillStyle = '#475569'; c.fillRect(0, floorY + 148, W, 10);
  // Scrolling sidewalk joints & wet yellow reflections
  const tileOff = -(scrollNear % 240);
  c.strokeStyle = 'rgba(15,23,42,0.45)'; c.lineWidth = 4;
  for (let tx = tileOff; tx < W + 240; tx += 240) {
    c.beginPath(); c.moveTo(tx, floorY); c.lineTo(tx - 65, floorY + 148); c.stroke();
    oval(c, tx + 90, floorY + 86, 75, 16, 'rgba(147,197,253,0.14)');
  }
  const dashOff = -(scrollNear % 320);
  c.fillStyle = 'rgba(250,204,21,0.48)';
  for (let dx = dashOff; dx < W + 320; dx += 320) {
    c.fillRect(dx, floorY + 245, 145, 14);
  }
  c.restore();
}
