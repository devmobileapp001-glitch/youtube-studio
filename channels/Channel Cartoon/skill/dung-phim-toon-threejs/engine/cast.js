// engine/cast.js — DÀN NHÂN VẬT DÙNG CHUNG (Earth's Defender và các phim sau). Gọi S.person({ ...CAST.KAI, main: true }).
// Đổi thiết kế ở ĐÂY, không chép tham số vào từng phim.
import { KAI } from '/youtube-studio/channels/If do/nhan-vat/kai/kai-gioi-thieu.js';
export { KAI };
export const JUNE = { shirt: 0xf28fb0, cuff: 0xffd2df, pants: 0x4467a8, hair: 0x4a2c1c, style: 'pigtail', face: true, shoe: 0xf2f2f5, sock: 0xffffff,
  faceStyle: { cute: true, iris: '#b0743f', irisDark: '#5a3318', irisLight: '#f0c38a' }, scale: 0.76, headK: 1.12 };   // em gái 9 tuổi
export const MAX = { shirt: 0xf08a24, cuff: 0xffffff, pants: 0x34465a, hair: 0x2b1a12, style: 'spiky', face: true, shoe: 0x2b2b33, sock: 0xffffff, scale: 1.04 };  // bạn thân, gói snack CRUNCH
export const CLEO = { shirt: 0x3f9a6a, cuff: 0xe8f2ea, pants: 0x2f3a5a, hair: 0x15121a, style: 'long', skirt: true, face: true, shoe: 0x5a3a2a, sock: 0xffffff, scale: 0.98,
  faceStyle: { iris: '#6a4a2a', irisDark: '#2a1a0a', irisLight: '#c89a60' }, glasses: true };   // CLB thiên văn, kính tròn
export const TANNER = { shirt: 0xf4f4f6, cuff: 0xc9a227, pants: 0x1c2230, hair: 0xe0b84a, style: 'spiky', face: true, shoe: 0xffffff, sock: 0xffffff, scale: 1.06 };  // con nhà giàu
export const OKAFOR = { shirt: 0xe8eef6, cuff: 0x2f4f7a, pants: 0x4a4038, hair: 0x1a1412, style: 'short', face: true, shoe: 0x3a2a20, sock: 0x2a2a30, scale: 1.12, glasses: true, tie: 0x8a2a2a };  // thầy toán
export const MOM = { shirt: 0x4fa3b8, cuff: 0x4fa3b8, pants: 0x4fa3b8, hair: 0x6a3a22, style: 'long', face: true, shoe: 0xf2f2f5, sock: 0xffffff, scale: 1.08 };  // đồng phục y tế
// Phụ kiện gắn đầu/thân (engine chưa có sẵn): gọi sau S.person
export function accessories(S, p, o) {
  const { THREE } = S, HR = S.PROP.HR * (o.headK || 1);
  if (o.glasses) { const g = new THREE.Group(), m = S.toon(0x1b1b22);
    [-1, 1].forEach(s => { const r = new THREE.Mesh(new THREE.TorusGeometry(HR * 0.2, HR * 0.03, 8, 24), m); r.position.set(s * HR * 0.3, HR * 0.98, HR * 0.97); r.userData.part = 'collar'; r.userData.sub = 50 + s; g.add(r); });
    const br = new THREE.Mesh(new THREE.BoxGeometry(HR * 0.2, HR * 0.03, HR * 0.03), m); br.position.set(0, HR * 1.0, HR * 1.0); br.userData.part = 'collar'; br.userData.sub = 52; g.add(br);
    p.head.add(g); }
  if (o.tie) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.03), S.toon(o.tie)); t.position.set(0, 1.28, 0.2); t.userData.part = 'collar'; t.userData.sub = 53; p.body.add(t); }
  return p;
}
export const REYES = { shirt: 0x7a4a9a, cuff: 0xe8dff0, pants: 0x3a3a48, hair: 0x3a2218, style: 'long', face: true, shoe: 0x4a3a30, sock: 0x2a2a30, scale: 1.06, glasses: true };   // TS. Reyes, nhà thiên văn, áo len tím (áo trắng dưới đèn vàng trông như da → bỏ)
export const WALT = { shirt: 0x8a5a3a, cuff: 0xd8c8a8, pants: 0x5a6a7a, hair: 0xe8e8e8, style: 'short', face: true, shoe: 0x4a3a2a, sock: 0xffffff, scale: 1.02 };   // ông hàng xóm
// quần chúng nhanh: màu áo/tóc đa dạng, tự nhiên
export const EXTRA_COLORS = { shirt: [0x5fb3e6, 0xe6c84a, 0x7a5cc8, 0xd8543a, 0x3a8a5a, 0xf2a0b8, 0x4a4a5a, 0xc8a06a, 0x2f6fd0, 0xe8e2d0], hair: [0x2a1a10, 0x5a3a22, 0x101010, 0xc89a50, 0x8a3a1a, 0xe8e8e8], style: ['short', 'long', 'spiky', 'pigtail'] };
export function extra(S, i, o = {}) { const C = EXTRA_COLORS, h = k => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
  const st = C.style[Math.floor(h(1) * 4)];
  return S.person({ shirt: C.shirt[Math.floor(h(2) * C.shirt.length)], pants: [0x2b2b38, 0x3a4a6a, 0x5a4a3a, 0x1c2230][Math.floor(h(3) * 4)], hair: C.hair[Math.floor(h(4) * C.hair.length)], style: st, skirt: st === 'pigtail' || (st === 'long' && h(5) > 0.5), face: true, shoe: [0xf2f2f5, 0x2b2b33, 0x8a3a2a][Math.floor(h(6) * 3)], sock: 0xffffff, scale: 0.92 + 0.14 * h(7), extra: true, ...o }); }
