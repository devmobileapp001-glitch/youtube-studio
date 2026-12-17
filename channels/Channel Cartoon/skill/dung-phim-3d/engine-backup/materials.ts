import * as THREE from "three";
import { rnd } from "./util";
// ---------------------------------------------------------------- outline (inverted hull, width in world units)
// zb pushes the hull away from the camera so it only shows against the background (silhouette line, no inner lines),
// as measured on the reference: arms over the torso and the chin over the hoodie carry no line; hands and hair do.
export const hullMat = (color: string, w: number, additive = false, opacity = 1, zb = 0.12) => new THREE.ShaderMaterial({
  side: THREE.BackSide, transparent: additive, depthWrite: !additive, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  uniforms: { c: { value: new THREE.Color(color) }, w: { value: w }, o: { value: opacity }, zb: { value: zb } },
  vertexShader: "uniform float w; uniform float zb; void main(){ vec4 p = modelViewMatrix*vec4(position,1.0); p.xyz += normalize(normalMatrix*normal)*w; p.xyz += normalize(p.xyz)*zb; gl_Position = projectionMatrix*p; }",
  fragmentShader: "uniform vec3 c; uniform float o; void main(){ gl_FragColor = vec4(c, o); }",
});
// PBR everywhere (v13, user 2026-11-09: more detail, light, reflections, shadows): matte paint by default, scene.environment gives soft reflections
export const lam = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, metalness: 0, ...o });
export const gloss = (c: string, rough = 0.35, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0, ...o });
export const metal = (c: string, rough = 0.3) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0.9 });
// knitted fabric: fine vertical ribs + noise as a bump map, plus sheen so cloth catches light at grazing angles
export let KNIT: THREE.Texture | null = null;
export const knit = () => { if (KNIT) return KNIT; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 4) { g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x, 0, 2, 256); }
  for (let i = 0; i < 2500; i++) { const v = Math.floor(Math.random() * 60 + 98); g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  KNIT = new THREE.CanvasTexture(c); KNIT.wrapS = KNIT.wrapT = THREE.RepeatWrapping; KNIT.repeat.set(6, 6); return KNIT; };
export const fabric = (c: string, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.88, metalness: 0, sheen: 0.7, sheenRoughness: 0.55,
  sheenColor: new THREE.Color(c).lerp(new THREE.Color("#ffffff"), 0.45), bumpMap: knit(), bumpScale: 0.6, ...o });

// ---------------------------------------------------------------- sets
export const canv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
};
export const woodMat = (base: string, rough = 0.55, rep: [number, number] = [1, 1]) => {
  const t = canv(256, 256, (c) => { c.fillStyle = base; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 46; i++) { const y = rnd(i) * 256, w = 1 + rnd(i + 7) * 3; c.strokeStyle = `rgba(60,30,10,${0.06 + rnd(i + 3) * 0.1})`; c.lineWidth = w; c.beginPath(); c.moveTo(0, y);
      for (let x = 0; x <= 256; x += 32) c.lineTo(x, y + Math.sin(x * 0.03 + i) * 4); c.stroke(); }
    for (let i = 0; i < 5; i++) { c.strokeStyle = "rgba(255,240,220,0.08)"; c.lineWidth = 6; c.beginPath(); c.moveTo(0, rnd(i + 30) * 256); c.lineTo(256, rnd(i + 30) * 256 + 6); c.stroke(); } }, rep);
  return new THREE.MeshStandardMaterial({ map: t, roughness: rough });
};
export const checks = (a: string, b: string, n = 8) => canv(256, 256, (c) => { c.fillStyle = a; c.fillRect(0, 0, 256, 256); c.fillStyle = b; const k = 256 / n;
  for (let i = 0; i < n; i++) { c.globalAlpha = 0.5; c.fillRect(i * k, 0, k / 2, 256); c.fillRect(0, i * k, 256, k / 2); } c.globalAlpha = 1; });
export const rugTex = (bg: string, border: string, motif: string) => canv(512, 512, (c) => { c.fillStyle = border; c.fillRect(0, 0, 512, 512); c.fillStyle = bg; c.fillRect(28, 28, 456, 456);
  c.strokeStyle = border; c.lineWidth = 6; c.strokeRect(52, 52, 408, 408); c.fillStyle = motif; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(96 + i * 64, 96 + j * 64, 9, 0, Math.PI * 2); c.fill(); } });
