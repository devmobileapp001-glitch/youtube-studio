// engine/sets/ham-ga.js — BỐI CẢNH DÙNG CHUNG: hầm ga tàu điện ngầm + Tháp Định Vị Hấp Dẫn (Tập 2 s04).
// BẢN ĐỒ: sân ga bêtông x -10…10, z -12…10; cột thép dọc x = ±3.8; 2 mũi khoan tím + trụ Gravity Beacon ở z = -6.5.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { markFx, glowTex } from '../fx.js';

export async function hamGa(S) {
  const { THREE, toon, mesh, canvasTex } = S;
  const rb = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const add = (m, label, x, y, z) => { m.position.set(x, y, z); m.traverse(o => { o.userData.label = label; }); S.scene.add(m); return m; };
  const conc = canvasTex(512, 512, (g, w) => {
    g.fillStyle = '#484d54'; g.fillRect(0, 0, w, w);
    g.fillStyle = '#d8b43a'; g.fillRect(0, w - 42, w, 24);
    g.strokeStyle = 'rgba(20,22,26,.45)'; g.lineWidth = 3;
    for (let i = 0; i < w; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.stroke(); }
  }, [4, 4]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(28, 32), toon(0xffffff, { map: conc }));
  floor.rotation.x = -Math.PI / 2; floor.userData.ground = true; S.scene.add(floor);
  // tường hầm tối + vòm trần
  const wallM = toon(0x30363e);
  add(mesh(new THREE.BoxGeometry(24, 5.5, 0.4), wallM, 0.02), 'tường hầm', 0, 2.75, -13);
  add(mesh(new THREE.BoxGeometry(0.4, 5.5, 28), wallM, 0.02), 'tường hầm', -10.5, 2.75, 0);
  add(mesh(new THREE.BoxGeometry(0.4, 5.5, 28), wallM, 0.02), 'tường hầm', 10.5, 2.75, 0);
  add(mesh(new THREE.BoxGeometry(22, 0.3, 28), toon(0x22262e), 0.02), 'trần hầm', 0, 5.6, 0);
  // cột thép hai bên hành lang (tránh tâm x = -3…3)
  [-4.4, 4.4].forEach(x => [-8, -2, 4].forEach(z => {
    add(mesh(rb(0.55, 5.5, 0.55, 0.04), toon(0x3a4854), 0.015), 'cột thép', x, 2.75, z);
  }));
  // 2 mũi khoan năng lượng tím + trụ Gravity Beacon ở z = -7.5
  const drills = [-2.4, 2.4].map(x => {
    const g = new THREE.Group();
    const frame = mesh(rb(1.3, 3.2, 1.3, 0.08), toon(0x242834), 0.02); frame.position.y = 1.6; g.add(frame);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.08, 2.6, 12), new THREE.MeshBasicMaterial({ color: 0xc050ff, fog: false }));
    beam.position.y = 1.3; markFx(beam); g.add(beam);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S, 'rgba(200,90,255,1)'), color: 0xb84aff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    gl.position.y = 0.6; gl.scale.setScalar(3.6); markFx(gl); g.add(gl);
    add(g, 'mũi khoan', x, 0, -7.2);
    return { g, beam, gl };
  });
  const beaconL = new THREE.PointLight(0xb050ff, 22, 22, 1.4); beaconL.position.set(0, 2.4, -7.2); S.scene.add(beaconL);
  const workL = new THREE.PointLight(0xffb45a, 10, 18, 1.5); workL.position.set(0, 4.6, 3.5); S.scene.add(workL);
  S.hemi.color.set(0x526478); S.hemi.groundColor.set(0x1c2028); S.hemi.intensity = 0.9;
  S.sun.color.set(0x9ab0d0); S.sun.intensity = 0.8; S.sun.position.set(0, 10, 8);
  return {
    drills,
    setDrills(on, t) {
      beaconL.intensity = on ? 22 * (0.85 + 0.15 * Math.sin(t * 16)) : 0;
      drills.forEach(d => { d.beam.visible = on; d.gl.visible = on; d.gl.scale.setScalar(3.4 + 0.4 * Math.sin(t * 14)); });
    },
  };
}
