// engine/sets/thien-van.js — BỐI CẢNH DÙNG CHUNG: đài thiên văn thành phố trên đồi (ngoài trời chạng vạng + phòng kính thiên văn).
// const R = await thienVan(S, { backdrop: '<ảnh Codex>' })
// NGOÀI (gốc 0,0): toà tròn bán kính 6, cao 5, mái vòm bạc có khe mở; cửa phụ mặt trước z = +6 (x = 2,2); sàn mái vòng quanh vòm ở y = 5
//   (bán kính 6 → 7,6, có lan can) — đứng được (s15 Cleo/Max phát trực tiếp). Lối sỏi từ cửa xuống dốc theo +z.
// TRONG (tâm IN = (120, 0, 0)): phòng tròn bán kính 7; kính thiên văn trên bệ ở giữa-sau (IN + (0,0,-2.2)); bàn điều khiển 3 màn hình
//   dọc tường trái-trước (IN + (-3.6, 0, 1.4), mặt hướng +x); ghế xoay của Reyes IN + (-2.6, 0, 1.4); cửa vào IN + (3.2, 0, 5.9).
// R.screens[i] = { g, tex, w, h } — vẽ radar/biểu đồ lên canvas mỗi khung rồi tex.needsUpdate = true.
import { backdrop } from '../world.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const IN = { x: 120, y: 0, z: 0 };

export async function thienVan(S, { backdrop: bg = null } = {}) {
  const { THREE, toon, mesh, canvasTex, rnd } = S;
  const rb = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  const bd = bg ? await backdrop(S, bg, { horizon: 0.25, copies: 2, eyeY: -3, radius: 58, rot: Math.PI / 2, fadeTop: 0.15 }) : null;
  // ---------------- NGOÀI ----------------
  const grassT = canvasTex(512, 512, (g, w) => { g.fillStyle = '#4f6a4a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${30 + rnd() * 50},${70 + rnd() * 50},${40 + rnd() * 30},.5)`; g.fillRect(rnd() * w, rnd() * w, 2, 5); } }, [10, 10]);
  const hill = new THREE.Mesh(new THREE.CircleGeometry(57.5, 64), toon(0xffffff, { map: grassT })); hill.rotation.x = -Math.PI / 2; hill.position.y = -0.01; hill.userData.ground = true; S.scene.add(hill);
  const gravel = canvasTex(256, 256, (g, w) => { g.fillStyle = '#b8b0a2'; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${80 + rnd() * 90},${80 + rnd() * 80},${70 + rnd() * 70},.6)`; g.beginPath(); g.arc(rnd() * w, rnd() * w, 1 + rnd() * 2, 0, 7); g.fill(); } }, [1, 6]);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 24), toon(0xffffff, { map: gravel })); path.rotation.x = -Math.PI / 2; path.position.set(2.2, 0.008, 17.5); path.userData.ground = true; S.scene.add(path);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(9.5, 48), toon(0xffffff, { map: gravel })); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.006; plaza.userData.ground = true; S.scene.add(plaza);
  const wallT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ece6da'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, y + 30, w, 2); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,110,100,${rnd() * 0.08})`; g.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 40, 3); } }, [6, 2]);
  const obs = new THREE.Group();
  const drum = mesh(new THREE.CylinderGeometry(6, 6.15, 5, 48), toon(0xffffff, { map: wallT }), 0.025); drum.position.y = 2.5; obs.add(drum);
  const band = mesh(new THREE.CylinderGeometry(6.2, 6.2, 0.3, 48), toon(0x3a4a6a), 0.012); band.position.y = 4.85; obs.add(band);
  const deck = mesh(new THREE.CylinderGeometry(7.6, 7.6, 0.22, 48), toon(0x8a8a92), 0.014); deck.position.y = 4.9; obs.add(deck); S.walkable(deck);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, p = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6), toon(0x2a2a32), 0.004); p.position.set(Math.cos(a) * 7.45, 5.5, Math.sin(a) * 7.45); obs.add(p); }
  const railR = mesh(new THREE.TorusGeometry(7.45, 0.05, 6, 80), toon(0x2a2a32), 0.004); railR.rotation.x = Math.PI / 2; railR.position.y = 6.0; obs.add(railR);
  // vòm bạc có khe mở (2 nửa tách nhau), khe tối
  const domeT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#c8ccd6'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(40,50,70,.22)'; g.fillRect(x, 0, 3, h); } for (let y = 0; y < h; y += 40) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y, w, 2); } });
  [-1, 1].forEach(s => { const half = mesh(new THREE.SphereGeometry(5.6, 40, 20, s > 0 ? 0.08 : Math.PI + 0.08, Math.PI - 0.16, 0, Math.PI / 2), toon(0xffffff, { map: domeT }), 0.02); half.position.y = 5.0; half.rotation.y = Math.PI / 2; obs.add(half); });
  const slit = mesh(new THREE.BoxGeometry(0.9, 5.2, 5.4), toon(0x141826), 0); slit.position.set(0, 7.4, -0.3); slit.rotation.x = 0.55; obs.add(slit);
  const tube = mesh(new THREE.CylinderGeometry(0.55, 0.65, 5.5, 20), toon(0xe8e8ee), 0.015); tube.position.set(0, 8.4, -1.2); tube.rotation.x = 0.7; obs.add(tube);
  // cửa phụ + đèn cửa + biển tên
  const door = mesh(rb(1.5, 2.8, 0.12, 0.03), toon(0x3a5a7a), 0.012); door.position.set(2.2, 1.4, 6.05); obs.add(door);
  const dfr = mesh(rb(1.75, 3.0, 0.1, 0.02), toon(0xf4f1ea), 0.008); dfr.position.set(2.2, 1.5, 6.0); obs.add(dfr);
  const knob = mesh(new THREE.SphereGeometry(0.06, 10, 8), toon(0xd9b45a), 0.004); knob.position.set(2.75, 1.4, 6.15); obs.add(knob);
  const dl = mesh(rb(0.24, 0.32, 0.22, 0.04), toon(0xffe2a0, { emissive: 0xffc060, emissiveIntensity: 1.0 }), 0.008); dl.position.set(2.2, 3.25, 6.2); obs.add(dl);
  const signT = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#1f2a44'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8c27a'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#f4ead0'; g.font = 'bold 64px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WESTBROOK CITY OBSERVATORY', w / 2, h / 2 + 2); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.72), toon(0xffffff, { map: signT })); sign.position.set(-1.6, 3.7, 6.12); sign.rotation.y = -0.18; obs.add(sign);
  const hrs = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, w); g.fillStyle = '#2a3a5a'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('OPEN', w / 2, 60); g.font = '24px Arial'; g.fillText('TUE–SAT', w / 2, 110); g.fillText('10 AM – 5 PM', w / 2, 150); g.fillStyle = '#a83a2a'; g.font = 'bold 30px Arial'; g.fillText('CLOSED', w / 2, 215); });
  const hp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), toon(0xffffff, { map: hrs })); hp.position.set(3.35, 1.7, 6.13); obs.add(hp);
  add(obs, 'đài thiên văn', 0, 0, 0);
  S.walkable(drum);
  // hàng rào gỗ mép dốc, thông, ghế đá, kính ngắm có xu
  for (let i = 0; i < 18; i++) { const a = -0.9 + i * 0.1; if (Math.abs(Math.sin(a) * 12 - 2.2) < 1.6) continue; const g = new THREE.Group();   // chừa lối đi sỏi const p = mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), toon(0x6a4a30), 0.005); p.position.y = 0.5; g.add(p);
    const r = mesh(new THREE.BoxGeometry(1.2, 0.08, 0.06), toon(0x6a4a30), 0.004); r.position.y = 0.85; r.rotation.y = Math.PI / 2; g.add(r); add(g, 'hàng rào', Math.sin(a) * 12, 0, Math.cos(a) * 12, a); }
  const pine = (x, z, s = 1) => { const g = new THREE.Group(); const tr = mesh(new THREE.CylinderGeometry(0.2 * s, 0.28 * s, 1.6 * s, 8), toon(0x5a3a26), 0.01); tr.position.y = 0.8 * s; g.add(tr);
    [[2.2, 2.6, 1.6], [1.7, 2.2, 3.0], [1.1, 1.8, 4.2]].forEach(([r, h, y]) => { const c = mesh(new THREE.ConeGeometry(r * s, h * s, 9), toon(0x2f5a3a, { flatShading: true }), 0.018); c.position.y = y * s; g.add(c); }); return add(g, 'cây thông', x, 0, z); };
  pine(-11, -4, 1.1); pine(-9.5, 5, 0.9); pine(11, -6, 1.2); pine(13, 3, 0.95); pine(-14, -12, 1.3); pine(8, -13, 1.1);
  const bench = new THREE.Group(); const seat = mesh(rb(2.0, 0.12, 0.55, 0.03), toon(0x8a5a36), 0.008); seat.position.y = 0.5; bench.add(seat); const back = mesh(rb(2.0, 0.5, 0.1, 0.03), toon(0x8a5a36), 0.008); back.position.set(0, 0.85, -0.25); bench.add(back);
  [-0.85, 0.85].forEach(x => { const l = mesh(new THREE.BoxGeometry(0.1, 0.5, 0.5), toon(0x3a3a42), 0.004); l.position.set(x, 0.25, 0); bench.add(l); }); add(bench, 'ghế', -5.0, 0, 9.2, 0.4); S.walkable(seat);
  const scope = new THREE.Group(); const sp = mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 10), toon(0x3a4a6a), 0.006); sp.position.y = 0.6; scope.add(sp);
  const sh2 = mesh(rb(0.32, 0.3, 0.6, 0.08), toon(0x3a4a6a), 0.008); sh2.position.set(0, 1.35, 0); sh2.rotation.x = -0.3; scope.add(sh2); add(scope, 'ống nhòm xu', 6.0, 0, 9.5, 0.6);
  // đèn sân
  [[-3.5, 8.5], [6.5, 8.0]].forEach(([x, z]) => { const g = new THREE.Group(); const p = mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.4, 10), toon(0x2a2a32), 0.008); p.position.y = 1.7; g.add(p);
    const l = mesh(new THREE.SphereGeometry(0.26, 14, 10), toon(0xffe8b0, { emissive: 0xffc870, emissiveIntensity: 1.1 }), 0.006); l.position.y = 3.5; g.add(l); add(g, 'cột đèn', x, 0, z); });
  const doorL = new THREE.PointLight(0xffc070, 2.0, 9, 1.6); doorL.position.set(2.2, 3.0, 7.0); S.scene.add(doorL);

  // ---------------- TRONG ----------------
  const X = IN.x, Z = IN.z, room = new THREE.Group();
  const floorT = canvasTex(512, 512, (g, w) => { g.fillStyle = '#5a5a66'; g.fillRect(0, 0, w, w); for (let i = 0; i < 16; i++) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, w / 2, i * 18, 0, 7); g.stroke(); } }, [1, 1]);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(7, 48), toon(0xffffff, { map: floorT })); fl.rotation.x = -Math.PI / 2; fl.position.set(X, 0.004, Z); fl.userData.ground = true; S.scene.add(fl);
  const inWallT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#2c3348'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a4560'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 2, h); }, [5, 1]);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 5, 48, 1, true), toon(0xffffff, { map: inWallT, side: THREE.DoubleSide })); wall.position.y = 2.5; room.add(wall);
  const cdome = new THREE.Mesh(new THREE.SphereGeometry(7, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x3a4260, { side: THREE.DoubleSide })); cdome.position.y = 5; room.add(cdome);
  const skyS = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 7.5), new THREE.MeshBasicMaterial({ color: 0x6a4a9a, fog: false })); skyS.position.set(0, 9.6, -1.6); skyS.rotation.x = 0.95; room.add(skyS);   // khe mở thấy trời tím
  for (let i = 0; i < 24; i++) { const r = mesh(new THREE.BoxGeometry(0.12, 0.12, 7.2), toon(0x22283a), 0.004); const a = i / 24 * Math.PI * 2; r.position.set(Math.cos(a) * 3.5 * 0, 5, 0); r.rotation.y = a; r.visible = false; room.add(r); }
  // kính thiên văn: bệ, ngàm, ống lớn, ống ngắm nhỏ, ốc, dây
  const tel = new THREE.Group();
  const pier = mesh(new THREE.CylinderGeometry(0.7, 0.9, 2.2, 20), toon(0x4a4f60), 0.015); pier.position.y = 1.1; tel.add(pier);
  const mount = mesh(rb(1.2, 0.8, 1.0, 0.1), toon(0x2a2f3c), 0.012); mount.position.y = 2.5; tel.add(mount);
  const fork = mesh(rb(0.25, 1.4, 1.2, 0.06), toon(0x2a2f3c), 0.01); fork.position.set(0.7, 3.1, 0); tel.add(fork);
  const ota = new THREE.Group(); const tb = mesh(new THREE.CylinderGeometry(0.62, 0.62, 5.0, 28), toon(0xf2f2f6), 0.02); ota.add(tb);
  [-2.2, 0, 2.0].forEach(y => { const ring = mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.18, 28), toon(0x1f2433), 0.006); ring.position.y = y; ota.add(ring); });
  const fin = mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.6, 12), toon(0x1f2433), 0.006); fin.position.set(0.75, 1.0, 0); ota.add(fin);
  const eye = mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.5, 10), toon(0x1f2433), 0.005); eye.position.set(0, -2.6, 0.3); eye.rotation.x = 0.6; ota.add(eye);
  ota.position.set(0, 3.3, 0); ota.rotation.x = 0.75; tel.add(ota);
  room.add(tel); tel.position.set(0, 0, -2.2); tel.traverse(o => { o.userData.label = 'kính thiên văn'; });
  // bàn điều khiển + 3 màn hình canvas + bàn phím + cốc + giấy tờ
  const screens = [];
  const desk = new THREE.Group();
  const top = mesh(rb(1.0, 0.08, 3.6, 0.03), toon(0x6a5a4a), 0.01); top.position.y = 1.02; desk.add(top); S.walkable(top);
  [[-0.4, -1.6], [-0.4, 1.6], [0.4, -1.6], [0.4, 1.6]].forEach(([x, z]) => { const l = mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), toon(0x2a2a32), 0.004); l.position.set(x, 0.5, z); desk.add(l); });
  const drawers = mesh(rb(0.85, 0.7, 0.9, 0.03), toon(0x5a4a3a), 0.008); drawers.position.set(0, 0.6, 1.1); desk.add(drawers);
  [-1.15, 0, 1.15].forEach((z, i) => { const sc = { w: 512, h: 320 }; sc.tex = canvasTex(sc.w, sc.h, (g, w, h) => { sc.g = g; g.fillStyle = '#06140c'; g.fillRect(0, 0, w, h); });
    const bez = mesh(rb(0.08, 0.72, 1.08, 0.03), toon(0x1b1d24), 0.008); bez.position.set(-0.32, 1.55, z); bez.rotation.z = 0.05; desk.add(bez);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), new THREE.MeshBasicMaterial({ map: sc.tex, toneMapped: false })); pl.position.set(-0.27, 1.55, z); pl.rotation.y = Math.PI / 2; desk.add(pl);
    const st = mesh(new THREE.BoxGeometry(0.06, 0.4, 0.1), toon(0x1b1d24), 0.004); st.position.set(-0.36, 1.18, z); desk.add(st); sc.plane = pl; screens.push(sc); });
  const kb = mesh(rb(0.25, 0.04, 0.8, 0.02), toon(0x2a2c34), 0.004); kb.position.set(0.15, 1.08, -0.1); desk.add(kb);
  const mugR = new THREE.Group(); const mb = mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.15, 14), toon(0xd8543a), 0.004); mugR.add(mb); mugR.position.set(0.2, 1.14, 1.0); desk.add(mugR);
  const papers = mesh(new THREE.BoxGeometry(0.4, 0.03, 0.55), toon(0xf4f1ea), 0.003); papers.position.set(0.2, 1.07, 0.55); papers.rotation.y = 0.2; desk.add(papers);
  room.add(desk); desk.position.set(-3.6, 0, 1.4); desk.traverse(o => { o.userData.label = 'bàn điều khiển'; });
  // ghế xoay (Reyes)
  const chair = new THREE.Group(); const cs = mesh(rb(0.62, 0.12, 0.6, 0.04), toon(0x2a2c3a), 0.008); cs.position.y = 0.62; chair.add(cs); S.walkable(cs);
  const cb = mesh(rb(0.1, 0.75, 0.58, 0.04), toon(0x2a2c3a), 0.008); cb.position.set(0.32, 1.05, 0); chair.add(cb);
  const cp = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), toon(0x6a6a72), 0.004); cp.position.y = 0.32; chair.add(cp);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, leg = mesh(new THREE.BoxGeometry(0.34, 0.04, 0.05), toon(0x6a6a72), 0.003); leg.position.set(Math.cos(a) * 0.17, 0.06, Math.sin(a) * 0.17); leg.rotation.y = -a; chair.add(leg); }
  room.add(chair); chair.position.set(-2.6, 0, 1.4); chair.traverse(o => { o.userData.label = 'ghế xoay'; });
  // kệ sách, áp phích bản đồ sao, đồng hồ treo, đèn bàn
  const shelf = new THREE.Group(); const fr = mesh(rb(0.45, 2.4, 1.8, 0.02), toon(0x5a4a3a), 0.01); fr.position.y = 1.2; shelf.add(fr);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { const bk = mesh(new THREE.BoxGeometry(0.3, 0.38 + rnd() * 0.12, 0.16), toon([0x8a2a2a, 0x2a5a8a, 0x3a7a4a, 0xc8a04a, 0x5a3a6a][(r * 7 + k) % 5]), 0.003); bk.position.set(0.05, 0.35 + r * 0.55, -0.75 + k * 0.22); shelf.add(bk); }
  room.add(shelf); shelf.position.set(-4.9, 0, -3.6); shelf.rotation.y = 0.6; shelf.traverse(o => { o.userData.label = 'kệ sách'; });
  const posterT = canvasTex(512, 360, (g, w, h) => { g.fillStyle = '#0c1430'; g.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.strokeStyle = 'rgba(160,200,255,.6)'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); for (let j = 0; j < 5; j++) g.lineTo(60 + k * 90 + rnd() * 50, 60 + rnd() * 240); g.stroke(); }
    g.fillStyle = '#f4ead0'; g.font = 'bold 28px Georgia'; g.fillText('NORTHERN SKY · WINTER', 24, h - 22); });
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), toon(0xffffff, { map: posterT })); poster.position.set(5.6, 2.4, -3.6); poster.rotation.y = -0.98; room.add(poster);
  const clkT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#1b1420'; g.lineWidth = 10; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#1b1420'; g.fillRect(w / 2 + Math.cos(a) * 100 - 4, w / 2 + Math.sin(a) * 100 - 4, 8, 8); }
    g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + 60, w / 2 - 10); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 - 10, w / 2 - 90); g.stroke(); });
  const clk = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), toon(0xffffff, { map: clkT })); clk.position.set(-6.5, 3.4, 2.3); clk.rotation.y = 1.25; room.add(clk);
  const lampD = new THREE.Group(); const lb = mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 12), toon(0x2a2a32), 0.003); lampD.add(lb); const la = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), toon(0x2a2a32), 0.002); la.position.y = 0.25; la.rotation.z = 0.3; lampD.add(la);
  const lh = mesh(new THREE.ConeGeometry(0.14, 0.2, 14, 1, true), toon(0x3a7a5a, { side: THREE.DoubleSide }), 0.003); lh.position.set(-0.08, 0.5, 0); lh.rotation.z = 2.4; lampD.add(lh); lampD.position.set(0.1, 1.08, -1.5); desk.add(lampD);
  [wall, cdome, skyS].forEach(m => { m.userData.noCollide = true; });   // vỏ phòng tròn: hộp bao = cả phòng → không tính va chạm (người không đi sát tường)
  room.position.set(X, 0, Z); room.traverse(o => { if (!o.userData.label) o.userData.label = 'phòng kính thiên văn'; }); S.scene.add(room);
  const inL = new THREE.PointLight(0xffd8a8, 5.0, 16, 1.2); inL.position.set(X - 2.5, 3.2, Z + 2); S.scene.add(inL);
  const scrL = new THREE.PointLight(0x5aff9a, 1.6, 6, 1.6); scrL.position.set(X - 3.2, 1.6, Z + 1.4); S.scene.add(scrL);
  const redL = new THREE.PointLight(0xff4a3a, 0, 9, 1.4); redL.position.set(X - 2.8, 2.4, Z + 1.4); S.scene.add(redL);
  // ánh sáng chạng vạng
  S.hemi.color.set(0xb8a8e0); S.hemi.groundColor.set(0x3a3a5a); S.hemi.intensity = 1.05; S.sun.color.set(0xffb890); S.sun.intensity = 1.6; S.sun.position.set(-14, 7, -12); S.sun.target.position.set(0, 0, 0);
  const groundAt = (x, z) => { const r = Math.hypot(x, z); return r < 7.6 && r > 6.05 ? 0 : 0; };
  return { bd, groundAt, screens, redL, scrL, chair, desk: { x: X - 3.6, z: Z + 1.4, top: 1.06 }, tel: { x: X, z: Z - 2.2 }, door: { x: 2.2, z: 6.05 }, inDoor: { x: X + 3.2, z: Z + 5.9 }, deckY: 5.01, IN: { x: X, z: Z } };
}
