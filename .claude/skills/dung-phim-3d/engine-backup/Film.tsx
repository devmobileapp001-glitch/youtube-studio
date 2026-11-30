// sp3d engine: generic renderer for the "Infinite Superpowers" 3D style (approved by the user 2026-11-09, pilot = Spk v14).
// A film is DATA: sets + cast + shots (+ optional setup/onFrame hooks for one-off effects). makeFilm() turns it into a
// Remotion component: 1920x1080 with the reference letterbox (70 px bars), PBR + RoomEnvironment, soft shadows, N8AO,
// lens blur, bloom, vignette. Every frame: camera, collision-safe poses (no walking/sitting/arms through props or people).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { BlendFunction, BloomEffect, VignetteEffect, ToneMappingEffect, ToneMappingMode, EffectComposer as PPComposer, RenderPass, EffectPass } from "postprocessing";
import { LensBlur } from "../bridge/lensblur";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
// @ts-ignore n8ao ships no type declarations
import { N8AOPostPass } from "n8ao";
import { V3 } from "./util";
import { getInputProps } from "remotion";
import { WORLD, boxPen } from "./world";
import { Char, Pose, Spec, makeChar, applyPose } from "./character";

export type Cam = { pos: V3; look: V3; fov: number; roll: number; shake?: number; dof?: number; focus?: V3 };
export type ShotOut = { cam: Cam; poses: Record<string, Pose>;
  /** who this shot is actually framing. Omit = every visible character; [] = a prop detail where bodies may leave the frame. */
  frame?: string[]; [k: string]: unknown };
export type Shot = { a: number; b: number; set: string; at: (fl: number, n: number, f: number) => ShotOut };
export type BuiltSet = { g: THREE.Group; coll: THREE.Mesh[]; [k: string]: any };
export type SetDef = {
  id: string; build: () => BuiltSet; offset: number; // sets live side by side on the x axis (offset in m)
  bg: string; env: number;                            // background colour, environment-reflection strength (day ~0.3, night ~0.08)
  camDy?: number;                                     // legacy camera lift (pilot only); new films: 0
  seat?: (b: THREE.Box3) => boolean;                  // colliders that may be SAT ON (bed, sofa, chair seat)
};
export type Ctx = { f: number; shot: Shot; out: ShotOut; set: SetDef; off: number; sets: Record<string, BuiltSet>; chars: Record<string, Char>;
  scene: THREE.Scene; cam: THREE.PerspectiveCamera; extra: any };
export type FilmDef = {
  frames: number; cast: Record<string, Spec | (() => Char)>; sets: SetDef[]; shots: Shot[];
  letterbox?: boolean;            // default true (Infinite Superpowers look: 1920x940 picture in 1920x1080). After AI 3D: false
  tone?: "none" | "aces";         // default "none" (flat cartoon). After AI 3D: "aces" (doc: ACES filmic)
  bloom?: { intensity: number; threshold: number }; // default 0.75 / 0.95
  vignette?: number;              // darkness, default 0.42
  far?: number;                   // camera far plane in metres, default 200 (the city needs ~1500 for the mother ship)
  setup?: (c: { scene: THREE.Scene; sets: Record<string, BuiltSet>; chars: Record<string, Char> }) => any; // extra objects (fx)
  onFrame?: (c: Ctx) => void;                                                                            // one-off effects per frame
  minGap?: number; // min distance between characters' feet (m), default 0.46
};

export function makeFilm(def: FilmDef): React.FC {
  const shotAt = (f: number) => def.shots.find((s) => f >= s.a && f < s.b) ?? def.shots[def.shots.length - 1];
  const Inner: React.FC = () => {
    const f = useCurrentFrame();
    const { camera, scene, gl, size } = useThree();
    const S = useMemo(() => {
      const sets: Record<string, BuiltSet> = {}, boxes: Record<string, { b: THREE.Box3; seat: boolean }[]> = {};
      for (const sd of def.sets) { WORLD.coll = null; const b = sd.build(); b.g.position.x = sd.offset; scene.add(b.g); sets[sd.id] = b; }
      scene.updateMatrixWorld(true);
      for (const sd of def.sets) boxes[sd.id] = sets[sd.id].coll.map((m) => { const b = new THREE.Box3().setFromObject(m); return { b, seat: sd.seat ? sd.seat(b) : false }; });
      const chars: Record<string, Char> = {};
      for (const [k, spec] of Object.entries(def.cast)) { chars[k] = typeof spec === "function" ? spec() : makeChar(spec); scene.add(chars[k].root); }
      gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
      const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      const extra = def.setup ? def.setup({ scene, sets, chars }) : {};
      return { sets, boxes, chars, extra };
    }, [scene, gl]);
    const P = useMemo(() => {
      const lens = new LensBlur({ maxCoC: 18, nearScale: 1.1 });
      const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: def.bloom?.intensity ?? 0.75, luminanceThreshold: def.bloom?.threshold ?? 0.95, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.7 });
      const vig = new VignetteEffect({ offset: 0.32, darkness: def.vignette ?? 0.42 });
      const tone = def.tone === "aces" ? new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }) : null;
      const c = new PPComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
      c.addPass(new RenderPass(scene, camera));
      const ao = new N8AOPostPass(scene, camera, size.width, size.height);
      Object.assign(ao.configuration, { aoRadius: 0.6, distanceFalloff: 0.5, intensity: 2.2, aoSamples: 16, denoiseSamples: 8, denoiseRadius: 12, halfRes: false, gammaCorrection: false });
      c.addPass(ao as unknown as RenderPass);
      c.addPass(new EffectPass(camera, lens.pre)); c.addPass(new EffectPass(camera, lens.main)); c.addPass(tone ? new EffectPass(camera, bloom, tone, vig) : new EffectPass(camera, bloom, vig));
      return { c, lens };
    }, [gl, scene, camera, size]);
    useEffect(() => { P.c.setSize(size.width, size.height, false); }, [P, size]);
    useFrame(() => { P.c.render(); }, 1);
    // hold each capture a few animation frames so the composer has rendered
    const [hold] = useState(() => delayRender("first frame"));
    useEffect(() => { const h = delayRender("f" + f); let k = 0; const tick = () => { if (++k >= 4) { continueRender(h); continueRender(hold); } else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, [f, hold]);

    const shot = shotAt(f), fl = f - shot.a, n = fl / Math.max(1, shot.b - shot.a - 1);
    const out = shot.at(fl, n, f), set = def.sets.find((s) => s.id === shot.set)!, off = set.offset, dy = set.camDy ?? 0;
    for (const sd of def.sets) S.sets[sd.id].g.visible = sd.id === set.id;
    scene.environmentIntensity = set.env; scene.background = new THREE.Color(set.bg);
    // camera
    const cam = camera as THREE.PerspectiveCamera, c = out.cam, sh = c.shake ?? 0;
    cam.fov = c.fov; cam.near = 0.1; cam.far = def.far ?? 200; cam.updateProjectionMatrix();
    cam.position.set(c.pos[0] + off + sh * 2, c.pos[1] + dy + sh, c.pos[2]);
    cam.up.set(Math.sin((c.roll * Math.PI) / 180), Math.cos((c.roll * Math.PI) / 180), 0); cam.lookAt(c.look[0] + off, c.look[1] + dy, c.look[2]);
    { const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const fp = c.focus ?? c.look; const fv = new THREE.Vector3(fp[0] + off, fp[1] + dy, fp[2]);
      P.lens.focus = Math.max(0.3, fv.sub(cam.position).dot(fwd)); P.lens.cInf = c.dof ?? 0; }
    // world for collisions
    WORLD.boxes = S.boxes[set.id];
    WORLD.obs = [(w, r) => { let pen = 0; for (const col of WORLD.boxes) if (!col.seat) pen += boxPen(col.b, w, r); return pen; }];
    // characters never overlap each other (push feet apart in XZ before posing)
    const gap = def.minGap ?? 0.46, names = Object.keys(def.cast);
    const ps = names.map((k) => out.poses[k]).filter((q) => q && q.vis !== false && !q.pass);
    for (let it = 0; it < 6; it++) for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d < gap) { const k = (gap - d) / 2 / Math.max(d, 1e-3); a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; }
    }
    names.forEach((k, i) => { const p = out.poses[k] ?? { x: 0, z: 0, expr: "neutral", vis: false }; applyPose(S.chars[k], { ...p, x: p.x + off }, f, i * 2); });
    def.onFrame?.({ f, shot, out, set, off, sets: S.sets, chars: S.chars, scene, cam, extra: S.extra });
    // ---- shot check (inputProps.check): numbers instead of pictures, so framing faults are found without looking.
    // For each visible character: is the lens line of sight blocked, how much of the frame height does the body fill,
    // is it inside the frame at all, and how close is the nearest geometry to the lens.
    if ((getInputProps() as { check?: boolean }).check) {
      const parts: string[] = [];
      const ray = new THREE.Raycaster(); ray.far = 400;
      const blockers = scene.children.filter((o) => o.visible);
      for (const [k, ch] of Object.entries(S.chars)) {
        if (!ch.root.visible) continue;
        ch.root.updateMatrixWorld(true);
        const head = ch.head.localToWorld(new THREE.Vector3(0, ch.headR * 1.1, 0));
        const feet = ch.root.localToWorld(new THREE.Vector3(0, 0, 0));
        const dir = head.clone().sub(cam.position); const dist = dir.length(); dir.normalize();
        ray.set(cam.position, dir);
        let blocked = "-";
        for (const h of ray.intersectObjects(blockers, true)) {
          if (h.distance > dist - 0.18) break;
          let o: THREE.Object3D | null = h.object, own = false;
          while (o) { if (o === ch.root) { own = true; break; } o = o.parent; }
          if (own) continue;
          if (h.object.name === "sky" || (h.object as THREE.Mesh).material === undefined) continue;
          blocked = h.distance.toFixed(2); break;
        }
        const nh = head.clone().project(cam), nf = feet.clone().project(cam);
        const frac = Math.abs(nh.y - nf.y) / 2;
        const inFrame = Math.abs(nh.x) < 1 && Math.abs(nh.y) < 1 && nh.z < 1;
        const want = out.frame === undefined || out.frame.includes(k);
        parts.push(`${k}${want ? "*" : ""} h=${(frac * 100).toFixed(0)}% ${inFrame ? "in" : "OUT"} blk=${blocked}`);
      }
      // nearest geometry straight ahead: anything under ~0.4 m fills the lens as an unreadable blob
      const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
      ray.set(cam.position, fwd); ray.far = 60;
      const first = ray.intersectObjects(blockers, true)[0];
      console.log(`CHK f=${f} shot=${def.shots.indexOf(shot) + 1} ${parts.join(" | ")} near=${first ? first.distance.toFixed(2) : "-"}`);
    }
    return null;
  };
  const LB = def.letterbox ?? true;
  const Film: React.FC = () => (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", left: 0, top: LB ? 70 : 0, width: 1920, height: LB ? 940 : 1080 }}>
        <ThreeCanvas width={1920} height={LB ? 940 : 1080} shadows gl={{ antialias: true, toneMapping: THREE.NoToneMapping }} camera={{ fov: 40, near: 0.1, far: 200 }}>
          <Inner />
        </ThreeCanvas>
      </div>
    </AbsoluteFill>
  );
  return Film;
}
