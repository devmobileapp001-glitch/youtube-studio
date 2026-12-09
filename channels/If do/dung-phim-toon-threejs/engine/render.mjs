// node render.mjs <phim.js> check [bước_khung=2]   → kiểm tra nhanh bằng số (va chạm, khung, máy quay), không vẽ
// node render.mjs <phim.js> duyet                  → KIỂM DUYỆT ĐẦY ĐỦ: check + đo độ dày bối cảnh trên ảnh thật + tấm ảnh tổng
//                                                    → ghi <phim>.duyet.md / .duyet.json / -duyet.jpg cạnh file phim
// node render.mjs <phim.js> stills <thư mục> t1 t2 ...
// node render.mjs <phim.js> video <out.mp4> [giây] → TỪ CHỐI nếu còn lỗi nặng (FORCE=1 để bỏ qua, phải ghi lý do trong báo cáo)
// Biến môi trường: DBG=1 (xem lớp ID của viền mực)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire('/Users/user/lemo-opuscar/package.json');
const { chromium } = require('playwright-core');
const ROOT = '/Users/user';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [filmArg, mode = 'video', out, ...rest] = process.argv.slice(2);
if (!filmArg) { console.error('cần đường dẫn file phim'); process.exit(2); }
const film = path.resolve(filmArg);
if (!film.startsWith(ROOT)) { console.error('file phim phải nằm trong', ROOT); process.exit(2); }
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
const enc = p => '/' + path.relative(ROOT, p).split(path.sep).map(encodeURIComponent).join('/');

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
// SIÊU LẤY MẪU: mặc định 2 (09/12: nhanh ~1,7× so với 3, không thấy khác); NHAP=1 → 1. SS=… để ghi đè.
const NHAP = !!process.env.NHAP, SSV = Number(process.env.SS || (NHAP ? 1 : 2));
const url = `http://127.0.0.1:${server.address().port}${enc(HERE)}/index.html?film=${encodeURIComponent(enc(film))}${process.env.DBG ? '&dbg=1' : ''}&ss=${SSV}${process.env.PM ? '&pm=' + process.env.PM : ''}`;

const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
page.on('pageerror', e => { console.error('PAGE ERROR:', e); process.exit(1); });
page.on('console', m => m.type() === 'error' && console.error('console:', m.text()));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
const meta = await page.evaluate(() => window.__meta);
if (meta.W !== 540 || meta.H !== 960) {   // khung ngang / vuông: đổi khung trình duyệt rồi nạp lại
  await page.setViewportSize({ width: meta.W, height: meta.H });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
}
const FPS = meta.fps, total = Math.round(meta.duration * FPS);
const el = await page.$('#wrap');
const t0 = Date.now();

// ---------- kiểm tra theo khung + phân tích máy quay ----------
async function audit(stepF = 2) {
  const agg = new Map(), cams = [];
  for (let f = 0; f < total; f += stepF) {
    const r = await page.evaluate(fr => window.__check(fr), f);
    cams.push({ t: r.t, ...r.cam });
    r.issues.forEach(({ lv, msg }) => {
      const k = lv + '|' + msg.replace(/ d=[-\d.]+$/, '').replace(/ \d+%$/, '');
      if (!agg.has(k)) agg.set(k, []); agg.get(k).push(r.t.toFixed(2) + 's' + ((msg.match(/d=([-\d.]+)$/) || [])[1] ? `(${msg.match(/d=([-\d.]+)$/)[1]})` : ''));
    });
  }
  const issues = [...agg].map(([k, ts]) => { const [lv, msg] = k.split('|'); return { lv, msg, n: ts.length, ts }; });
  return { issues, camera: cameraReport(cams, stepF) };
}
const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180 / Math.PI;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const sizeOf = h => h <= 0 ? 'không mặt' : h > 0.38 ? 'cận (close)' : h > 0.26 ? 'cận vừa (MCU)' : h > 0.16 ? 'trung (medium)' : h > 0.07 ? 'toàn thân (full)' : 'toàn cảnh (wide)';   // h = chiều cao đầu / chiều cao khung
const angOf = r => r < -1.45 ? 'thấp (low)' : r > 0.6 ? 'cao (high)' : 'ngang tầm';   // r = cao độ máy − đỉnh đầu (đơn vị ×scale)
function cameraReport(cams, stepF) {
  const segs = []; let cur = [cams[0]];
  for (let i = 1; i < cams.length; i++) {
    const a = cams[i - 1], b = cams[i], dt = (b.t - a.t) || 1 / FPS;
    // cắt = bước nhảy vượt ngưỡng VÀ lớn gấp 2,5 lần bước trước (máy xoay/lia nhanh nhưng đều thì không tính là cắt)
    const pa = cams[i - 2], dp = dist(a.p, b.p), da = ang(a.d, b.d), dp0 = pa ? dist(pa.p, a.p) : 0, da0 = pa ? ang(pa.d, a.d) : 0;
    if ((dp > 0.35 * stepF / 2 + 0.25 && dp > 2.5 * dp0) || (da > 12 * stepF / 2 + 4 && da > 2.5 * da0) || Math.abs(a.fov - b.fov) > 6) { segs.push(cur); cur = []; }
    cur.push(b);
  }
  segs.push(cur);
  const med = arr => { const s = [...arr].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const shots = segs.map(s => {
    let mv = 0, rot = 0; for (let i = 1; i < s.length; i++) { mv += dist(s[i - 1].p, s[i].p); rot += ang(s[i - 1].d, s[i].d); }
    const dur = s[s.length - 1].t - s[0].t + stepF / FPS;
    // cỡ cảnh/góc "có mặt" trong shot = loại giữ ≥ 0,5 s (shot đẩy/kéo máy đi qua nhiều cỡ cảnh)
    const keep = f => { const c = new Map(); s.forEach(x => { const k = f(x); c.set(k, (c.get(k) || 0) + stepF / FPS); }); return [...c].filter(([, d]) => d >= 0.5).map(([k]) => k); };
    return { t0: s[0].t, dur, move: mv, rot, size: sizeOf(med(s.map(c => c.headFrac))), angle: angOf(med(s.map(c => c.camRel))),
      sizes: keep(c => sizeOf(c.headFrac)), angles: keep(c => angOf(c.camRel)), dir: s[Math.floor(s.length / 2)].d };
  });
  const iss = [], D = meta.duration;
  shots.forEach((s, i) => {
    const still = s.move < 0.06 * s.dur && s.rot < 1.5 * s.dur;
    s.still = still;
    if (still && s.dur > 1.2) iss.push({ lv: 'canh', msg: `shot ${i + 1} (${s.t0.toFixed(1)}s, ${s.dur.toFixed(1)}s) máy quay đứng im — thêm đẩy/kéo/lia/xoay hoặc rung tay` });
    if (s.dur > 3.5) iss.push({ lv: 'canh', msg: `shot ${i + 1} dài ${s.dur.toFixed(1)}s không cắt (mẫu u8 ≈ 1,4 s/shot)` });
    const p = shots[i - 1];
    if (p && p.size === s.size && p.angle === s.angle && ang(p.dir, s.dir) < 30) iss.push({ lv: 'canh', msg: `cắt nhảy giữa shot ${i} → ${i + 1}: cùng cỡ cảnh + góc, lệch < 30° — đổi cỡ cảnh hoặc góc máy` });
  });
  if (shots.every(s => s.still)) iss.push({ lv: 'loi', msg: 'máy quay đứng im suốt phim' });
  const sizes = new Set(shots.flatMap(s => s.sizes.length ? s.sizes : [s.size])), angles = new Set(shots.flatMap(s => s.angles.length ? s.angles : [s.angle]));
  if (D > 3 && sizes.size < 2 && angles.size < 2) iss.push({ lv: 'loi', msg: `góc máy đơn điệu: chỉ 1 cỡ cảnh (${[...sizes]}) và 1 góc (${[...angles]}) — cần ≥ 2 cỡ cảnh hoặc ≥ 2 góc máy` });
  else if (D > 4 && sizes.size < 2) iss.push({ lv: 'canh', msg: `chỉ 1 cỡ cảnh (${[...sizes]}) — xen toàn/trung/cận` });
  if (D > 4 && D / shots.length > 2.5) iss.push({ lv: 'canh', msg: `trung bình ${(D / shots.length).toFixed(1)} s/shot — chậm hơn mẫu (u7 1,53 s · u8 1,4 s; nên ≤ 2,5 s)` });
  // phim 1 shot nằm trong bản dựng lớn (film.single): luật đa dạng góc/nhịp xét trên cả bản dựng → chỉ cảnh báo
  if (meta.single) iss.forEach(i => { if (i.lv === 'loi') { i.lv = 'canh'; i.msg += ' (single: xét lại trên cả bản dựng)'; } });
  return { shots, issues: iss };
}
function printIssues(list) {
  const L = list.filter(i => i.lv === 'loi'), C = list.filter(i => i.lv === 'canh');
  L.forEach(i => console.log(`✗ LỖI  ${i.msg}${i.n ? `: ${i.n} lần — ${i.ts.slice(0, 6).join(', ')}${i.ts.length > 6 ? ' …' : ''}` : ''}`));
  C.forEach(i => console.log(`△ cảnh báo  ${i.msg}${i.n ? `: ${i.n} lần — ${i.ts.slice(0, 6).join(', ')}${i.ts.length > 6 ? ' …' : ''}` : ''}`));
  if (!L.length && !C.length) console.log('CHECK OK — không phát hiện lỗi');
  return L.length;
}

if (mode === 'bando') {                                                        // BẢN ĐỒ BỐI CẢNH (luật 17): node render.mjs phim.js bando [giây]
  const t = Number(out || 0), r = await page.evaluate(f => window.__bando(f), Math.round(t * FPS)), base = film.replace(/\.js$/, '');
  fs.writeFileSync(base + '.bando.png', Buffer.from(r.png.split(',')[1], 'base64'));
  fs.writeFileSync(base + '.bando.json', JSON.stringify({ t, vat: r.bang, nguoi: r.ppl }, null, 1));
  const md = [`# Bản đồ bối cảnh · ${path.basename(film)} · t=${t}s`, '', 'Toạ độ thế giới (m). x trái–phải, z sâu (+z về phía máy mặc định), y cao. "đứng lên được" = walkable.', '', `![sơ đồ](${path.basename(base)}.bando.png)`, '',
    '| Vật | mảnh | x từ → đến | z từ → đến | cao (y) | đứng lên được |', '|---|---|---|---|---|---|',
    ...r.bang.sort((a, b) => a.z[0] - b.z[0] || a.x[0] - b.x[0]).map(b => `| ${b.name} | ${b.n} | ${b.x[0]} → ${b.x[1]} | ${b.z[0]} → ${b.z[1]} | ${b.y[0]} → ${b.y[1]} | ${b.walk ? 'có' : ''} |`),
    '', '## Người lúc t', '| P | chính | x | z | hướng (rad) |', '|---|---|---|---|---|', ...r.ppl.map(p => `| P${p.i} | ${p.main ? 'có' : ''} | ${p.x} | ${p.z} | ${p.rot} |`)];
  fs.writeFileSync(base + '.bando.md', md.join('\n') + '\n'); console.log('ghi', base + '.bando.{md,png,json}', `(${r.bang.length} vật, ${r.ppl.length} người)`);
} else if (mode === 'stills') {
  fs.mkdirSync(out, { recursive: true });
  for (const t of rest.map(Number)) {
    await page.evaluate(f => window.renderFrame(f), Math.round(t * FPS));
    fs.writeFileSync(path.join(out, `t${t}.png`), await el.screenshot({ type: 'png' }));
  }
} else if (mode === 'check') {
  const a = await audit(Number(out || 2));
  printIssues([...a.issues, ...a.camera.issues]);
  console.log('máy quay: ' + a.camera.shots.map((s, i) => `#${i + 1} ${s.t0.toFixed(1)}s ${s.sizes.join('→') || s.size}/${s.angles.join('→') || s.angle}${s.still ? ' (đứng im)' : ''}`).join(' · '));
} else if (mode === 'duyet') {
  const a = await audit(2);
  // độ dày bối cảnh: đo trên khung thật ở giữa mỗi shot + mỗi 1 s
  const base = film.replace(/\.m?js$/, ''), sheetDir = base + '-duyet';
  fs.rmSync(sheetDir, { recursive: true, force: true }); fs.mkdirSync(sheetDir, { recursive: true });
  const ts = [...new Set([...a.camera.shots.map(s => s.t0 + s.dur / 2), ...Array.from({ length: Math.floor(meta.duration) }, (_, i) => i + 0.5)]
    .map(t => Math.min(meta.duration - 1 / FPS, Math.round(t * 10) / 10)))].sort((x, y) => x - y);
  const scene = [];
  for (const [k, t] of ts.entries()) {
    await page.evaluate(f => window.renderFrame(f), Math.round(t * FPS));
    const st = await page.evaluate(() => window.__stats());
    scene.push({ t, ...st });
    fs.writeFileSync(path.join(sheetDir, `f${String(k).padStart(3, '0')}.png`), await el.screenshot({ type: 'png' }));
  }
  const sIss = [];
  scene.forEach(s => {
    if (s.empty > 0.72) sIss.push({ lv: 'loi', msg: `${s.t}s bối cảnh trống: ${Math.round(s.empty * 100)}% khung là trời/đất trơn` });
    else if (s.empty > 0.55) sIss.push({ lv: 'canh', msg: `${s.t}s bối cảnh thưa: ${Math.round(s.empty * 100)}% khung là trời/đất trơn` });
    if ((s.painted || 0) > 0.3) {}   // phông Codex chiếm phần lớn khung (shot trời/toàn cảnh xa): đủ chi tiết, bỏ luật đếm khối
    else if (s.envCount < 4 && s.chars < 0.25) sIss.push({ lv: 'loi', msg: `${s.t}s bối cảnh quá đơn giản: chỉ ${s.envCount} khối bối cảnh thấy được (cần ≥ 8)` });
    else if (s.envCount < 8 && s.chars < 0.25) sIss.push({ lv: 'canh', msg: `${s.t}s ít chi tiết: ${s.envCount} khối bối cảnh (nên ≥ 8: nhà, cây, đạo cụ tiền/trung/hậu cảnh)` });
  });
  const cols = Math.min(6, ts.length), sheet = base + '-duyet.jpg';
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(sheetDir, 'f%03d.png'), '-vf', `scale=270:-1,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=4:color=white`, '-frames:v', '1', '-q:v', '3', sheet]);
  fs.rmSync(sheetDir, { recursive: true, force: true });
  const all = [...a.issues, ...a.camera.issues, ...sIss], nL = all.filter(i => i.lv === 'loi').length, nC = all.length - nL;
  const ngay = new Date().toISOString().slice(0, 10);
  const md = `---
ngày: ${ngay}
loại: báo cáo kiểm duyệt dựng phim (tự động)
nguồn: dung-phim-toon-threejs/engine/render.mjs duyet
tags: [kiem-duyet, threejs, u8]
tóm tắt: ${path.basename(film)} — ${nL ? `${nL} LỖI, ` : ''}${nC} cảnh báo → ${nL ? 'KHÔNG ĐẠT (sửa rồi chạy lại)' : 'ĐẠT tự động, còn duyệt mắt theo references/kiem-duyet.md'}
---
# Kiểm duyệt: ${meta.title || path.basename(film)} (${meta.duration}s)

Kết quả: **${nL ? 'KHÔNG ĐẠT' : 'ĐẠT (tự động)'}** · ${nL} lỗi · ${nC} cảnh báo · ảnh tổng: \`${path.basename(sheet)}\`

## Lỗi (phải sửa)
${all.filter(i => i.lv === 'loi').map(i => `- ${i.msg}${i.n ? ` — ${i.n} lần: ${i.ts.slice(0, 8).join(', ')}` : ''}`).join('\n') || '- (không)'}

## Cảnh báo (sửa hoặc ghi lý do giữ)
${all.filter(i => i.lv === 'canh').map(i => `- ${i.msg}${i.n ? ` — ${i.n} lần: ${i.ts.slice(0, 8).join(', ')}` : ''}`).join('\n') || '- (không)'}

## Máy quay
| # | bắt đầu | dài | cỡ cảnh | góc | di chuyển | xoay |
|---|---|---|---|---|---|---|
${a.camera.shots.map((s, i) => `| ${i + 1} | ${s.t0.toFixed(1)}s | ${s.dur.toFixed(1)}s | ${s.sizes.join(' → ') || s.size} | ${s.angles.join(' → ') || s.angle} | ${s.move.toFixed(2)} m${s.still ? ' (đứng im)' : ''} | ${s.rot.toFixed(0)}° |`).join('\n')}

## Bối cảnh (đo trên khung thật)
| giây | trống (trời/đất) | nhân vật | số khối bối cảnh |
|---|---|---|---|
${scene.map(s => `| ${s.t} | ${Math.round(s.empty * 100)}% | ${Math.round(s.chars * 100)}% | ${s.envCount}${s.painted ? ` (+phông ${Math.round(s.painted * 100)}%)` : ''} |`).join('\n')}

## Duyệt mắt (người/Claude tick sau khi xem ảnh tổng)
- [ ] Bối cảnh có tiền – trung – hậu cảnh, hợp câu chuyện
- [ ] Nhân vật đứng/đi/ngồi hợp lý, không đè lên đồ vật, không đứng giữa lối đi vô lý
- [ ] Tương tác (chạm, đưa đồ, vỗ tay) chạm đúng mặt, không xuyên
- [ ] Mặt nhân vật chính luôn thấy rõ ở nhịp thoại
- [ ] Máy quay có chủ ý: mỗi cắt đổi cỡ/góc, có di máy theo cảm xúc
`;
  fs.writeFileSync(base + '.duyet.md', md);
  fs.writeFileSync(base + '.duyet.json', JSON.stringify({ film: path.basename(film), date: ngay, pass: !nL, issues: all, camera: a.camera.shots, scene }, null, 1));
  printIssues(all);
  console.log(`\nBÁO CÁO: ${base}.duyet.md · ẢNH TỔNG: ${sheet}`);
  if (nL) process.exitCode = 3;
} else {
  if (!process.env.FORCE) {
    const a = await audit(3); const nL = printIssues([...a.issues, ...a.camera.issues]);
    if (nL) { console.error('\n⛔ Còn LỖI kiểm duyệt → không render. Sửa rồi chạy lại, hoặc FORCE=1 (ghi lý do vào báo cáo).'); await browser.close(); server.close(); process.exit(3); }
  }
  // ---- KHOẢNG KHUNG CẦN RENDER ----
  // video <out.mp4> [giây]      : cả phim (hoặc giây đầu)
  // sua <video.mp4> <t0> <t1>   : (A, 09/12) CHỈ render lại đoạn t0–t1 (nới ra keyframe gần nhất) rồi ghép vào video cũ, không nén lại phần còn lại.
  // NHAP=1                      : (D, 09/12) bản nháp duyệt nhanh: 960×540, 15 khung/s, SS=1, nén nhanh → ~4–5× nhanh hơn.
  const STEP = NHAP ? 2 : 1, OFPS = FPS / STEP, SCALE = NHAP ? 1 : 2, totalOut = Math.round(meta.duration * OFPS);
  const side = f => f.replace(/\.mp4$/i, '') + '.render.json';
  let O0 = 0, O1 = Math.round(Number(rest[0] || meta.duration) * OFPS), A = 0, Bk = null;
  if (mode === 'sua') {
    if (!out || !fs.existsSync(out) || rest.length < 2) { console.error('dùng: render.mjs <phim.js> sua <video.mp4 đã render> <t0> <t1>'); process.exit(2); }
    const info = fs.existsSync(side(out)) ? JSON.parse(fs.readFileSync(side(out), 'utf8')) : null;
    if (info && (info.ss !== SSV || !!info.nhap !== NHAP)) { console.error(`⛔ video gốc render với SS=${info.ss}${info.nhap ? ' NHAP=1' : ''} → chạy lại sửa với cùng thông số (SS=${info.ss}${info.nhap ? ' NHAP=1' : ''}).`); process.exit(2); }
    if (!info) console.log('△ video gốc không có .render.json (render trước 09/12) → giả định SS=' + SSV + '; nếu bản gốc dựng ss 3 thì đoạn sửa mịn khác rất nhẹ.');
    // keyframe = gói có cờ K (IDR) — chỉ cắt được ở đây khi ghép không nén lại
    const kf = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', out]).stdout.toString().trim().split('\n').filter(l => l.includes('K')).map(x => parseFloat(x)).filter(x => !isNaN(x));
    const t0s = Number(rest[0]), t1s = Number(rest[1]);
    A = Math.max(0, ...kf.filter(k => k <= t0s + 1e-6)); Bk = kf.find(k => k >= t1s - 1e-6) ?? null;
    O0 = Math.round(A * OFPS); O1 = Bk === null ? totalOut : Math.round(Bk * OFPS);
    console.log(`sửa ${t0s}–${t1s} s → render ${A.toFixed(2)}–${(Bk ?? meta.duration).toFixed(2)} s (${O1 - O0}/${totalOut} khung, keyframe gần nhất)`);
  }
  const n = O1 - O0;
  // RENDER SONG SONG: chia đoạn thành JOBS phần liền nhau, mỗi phần 1 trang trình duyệt + 1 ffmpeg riêng → ghép lại không nén lại (-c copy).
  // Phim phải tất định theo t (frame(S, t) không phụ thuộc khung trước) — engine đã đảm bảo (rnd có hạt, tick theo t).
  // CHỤP KHUNG: jpeg q95 mặc định (png chỉ chậm hơn ~10%). CAP=png để lấy lại bản cũ.
  // CHỤP KHUNG: jpeg q95 qua CDP (CAP=png để dùng PNG).
  // 09/12 ĐÃ THỬ hướng B (đọc điểm ảnh WebGL / trang tự nén JPEG + lớp chữ ghép riêng): CHẬM HƠN 3–7× → đã gỡ. Đo 1 luồng: chụp CDP chỉ ~8 ms
  // phụ trội, còn lại là chờ GPU vẽ xong (~88 ms/khung ở SS 2) → nút cổ chai thật là GPU (siêu lấy mẫu + shader viền), không phải khâu chụp.
  const CAP = process.env.CAP || 'jpeg';
  const JOBS = Math.max(1, Math.min(Number(process.env.JOBS || 2), Math.ceil(n / 30)));
  const tmp = fs.mkdtempSync(path.join(path.dirname(path.resolve(out)), '.render-'));
  // keyframe mỗi 1 s (-g) → lần "sua" sau chỉ phải render lại đoạn nhỏ quanh chỗ sửa
  const encArgs = NHAP ? ['-c:v', 'libx264', '-crf', '24', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-g', String(OFPS)]
    : ['-c:v', 'libx264', '-crf', '13', '-preset', 'slow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-g', String(FPS)];
  const done = new Array(JOBS).fill(0), prof = { draw: 0, shot: 0 };
  const progress = () => process.stdout.write(`\r${done.reduce((x, y) => x + y, 0)}/${n} khung · ${JOBS} luồng${NHAP ? ' · NHÁP' : ''}`);
  async function worker(j) {
    const f0 = O0 + Math.floor(n * j / JOBS), f1 = O0 + Math.floor(n * (j + 1) / JOBS);
    let pg = page;
    if (j > 0) {
      pg = await browser.newPage({ viewport: { width: meta.W, height: meta.H }, deviceScaleFactor: 2 });
      pg.on('pageerror', e => { console.error('PAGE ERROR:', e); process.exit(1); });
      await pg.goto(url, { waitUntil: 'networkidle' });
      await pg.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
    }
    const cdp = await pg.context().newCDPSession(pg), seg = path.join(tmp, `seg${String(j).padStart(2, '0')}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-vcodec', CAP === 'png' ? 'png' : 'mjpeg', '-r', String(OFPS), '-i', '-', ...encArgs, seg], { stdio: ['pipe', 'ignore', 'inherit'] });
    for (let f = f0; f < f1; f++) {
      let q0 = Date.now(); await pg.evaluate(fr => { window.renderFrame(fr); const c = document.querySelector('canvas'); (c.getContext('webgl2') || c.getContext('webgl'))?.finish?.(); }, f * STEP); prof.draw += Date.now() - q0;
      q0 = Date.now(); const buf = Buffer.from((await cdp.send('Page.captureScreenshot', { format: CAP, ...(CAP === 'jpeg' ? { quality: Number(process.env.Q || 95) } : {}), optimizeForSpeed: true, clip: { x: 0, y: 0, width: meta.W, height: meta.H, scale: SCALE } })).data, 'base64'); prof.shot += Date.now() - q0;
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      done[j]++; if (done[j] % 15 === 0) progress();
    }
    ff.stdin.end();
    await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
    return seg;
  }
  const segs = await Promise.all([...Array(JOBS).keys()].map(worker));
  if (process.env.PROF) console.log(`\nđo: vẽ ${(prof.draw / n).toFixed(0)} ms/khung · chụp ${(prof.shot / n).toFixed(0)} ms/khung (cộng dồn các luồng)`);
  const q = f => `file '${f.replace(/'/g, "'\\''")}'`;
  const concat = (list, dst) => { fs.writeFileSync(path.join(tmp, 'list.txt'), list.join('\n'));
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', '-movflags', '+faststart', dst], { stdio: 'inherit' });
    if (r.status !== 0) { console.error('ghép đoạn lỗi, giữ lại các đoạn trong', tmp); process.exit(1); } };
  const frames = f => parseFloat(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f]).stdout.toString().trim());
  if (mode === 'sua') {
    const mid = path.join(tmp, 'moi.mp4'), res = path.join(tmp, 'ket-qua.mp4'), src = path.resolve(out);
    concat(segs.map(q), mid);
    // tách bản gốc đúng tại 2 keyframe (segment muxer giữ nguyên gói, không lệch khung như inpoint/outpoint), rồi nối: đầu cũ + đoạn mới + đuôi cũ
    const cuts = [O0 > 0 ? A : null, Bk].filter(x => x !== null).map(x => (x - 0.5 / FPS).toFixed(4));
    if (cuts.length) spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-map', '0:v', '-c', 'copy', '-f', 'segment', '-segment_times', cuts.join(','), '-reset_timestamps', '1', path.join(tmp, 'goc%d.mp4')], { stdio: 'inherit' });
    const head = O0 > 0 ? [q(path.join(tmp, 'goc0.mp4'))] : [], tail = Bk !== null ? [q(path.join(tmp, `goc${O0 > 0 ? 2 : 1}.mp4`))] : [];
    concat([...head, q(mid), ...tail], res);
    const nb = frames(res), nOld = frames(src);
    if (!(nb > 0) || nb !== nOld) { console.error(`⛔ số khung sau ghép ${nb} ≠ bản gốc ${nOld} → không thay video. Giữ ${tmp}`); await browser.close(); server.close(); process.exitCode = 1; await new Promise(r => setTimeout(r, 200)); process.exit(1); }
    fs.renameSync(src, src.replace(/\.mp4$/i, '') + '.truoc-sua.mp4'); fs.renameSync(res, src);
    console.log(`\nđã thay đoạn ${A.toFixed(2)}–${(Bk ?? meta.duration).toFixed(2)} s trong ${path.basename(src)} (bản cũ: .truoc-sua.mp4)`);
  } else {
    concat(segs.map(q), out);
  }
  if (mode !== 'sua' || !fs.existsSync(side(out))) fs.writeFileSync(side(out), JSON.stringify({ film: path.basename(film), ss: SSV, nhap: NHAP, fps: OFPS, frames: totalOut, date: new Date().toISOString().slice(0, 10) }, null, 1));
  fs.rmSync(tmp, { recursive: true, force: true });
}
await browser.close(); server.close();
console.log(`\nDONE ${out ?? ''} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
