// Kai's action poses. Actor-root space uses +Z forward and Y=0 as the floor.
// Limb IK is solved in body space by limbs.js. Index 0 is the character's right.
const TAU = 2 * Math.PI;
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const mix = (a, b, u) => a + (b - a) * u;
const ease = (a, b, t) => {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const beat = (u, start, peak, end) => ease(start, peak, u) * (1 - ease(peak, end, u));
const phase = (t, t0, dur) => clamp((t - t0) / Math.max(0.001, dur));
const wrap = x => Math.atan2(Math.sin(x), Math.cos(x));
const sideOf = i => i === 0 ? -1 : 1;

function setBody(S, p, x, y, z, pitch, yaw, roll) {
  const center = S.V3(0, (p.legs[0].H.y + p.legs[1].H.y) / 2, 0);
  p.body.rotation.set(pitch, yaw, roll, 'YXZ');
  p.body.position.set(x, y, z).add(center).sub(center.applyQuaternion(p.body.quaternion));
}

// Counter-rotate the neck toward a root-relative gaze, within neck mobility.
function gaze(S, p, yaw = 0, pitch = 0, roll = 0) {
  const { THREE } = S;
  const target = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ'));
  const neck = new THREE.Euler().setFromQuaternion(p.body.quaternion.clone().invert().multiply(target), 'YXZ');
  p.head.rotation.set(clamp(neck.x, -0.72, 0.56), clamp(neck.y, -1.18, 1.18),
    clamp(neck.z, -0.42, 0.42), 'YXZ');
}

function foot(x, z, yaw = 0, pitch = 0, lift = 0) {
  return { x, z, yaw, pitch, lift };
}

// Derive the ankle joint that puts the rounded sole on the floor. Leg.update
// applies its own toe-pivot offset, so undo that offset when feeding the IK.
function floorAnkle(S, p, leg, contact) {
  const { THREE, V3 } = S;
  const { x, z, yaw, pitch, lift } = contact;
  const bodyQ = p.body.quaternion;
  const forward = V3(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
    .applyQuaternion(bodyQ.clone().invert());
  const localYaw = Math.asin(clamp(forward.x, -1, 1));
  // Leg.update skips its pivot correction for exactly zero pitch.
  const localPitch = Math.atan2(-forward.y, forward.z) || Number.EPSILON;
  const local = new THREE.Quaternion().setFromEuler(new THREE.Euler(localPitch, localYaw, 0));
  const sole = bodyQ.clone().multiply(local);
  const scale = leg.ankleH / 0.105;
  const ballZ = pitch < 0 ? -0.094 : 0.17;
  const pivot = V3(0, -leg.ankleH, ballZ * scale);
  const ankle = V3(x, lift, z)
    .add(pivot.clone().applyAxisAngle(V3(0, 1, 0), yaw))
    .sub(pivot.applyQuaternion(sole));

  // Dimensions of the rounded sole in limbs.js, measured from the ankle.
  const up = V3(0, 1, 0).applyQuaternion(sole.clone().invert());
  ankle.y = lift + scale * (0.088 * up.y - 0.045 * up.z + 0.016
    + 0.064 * Math.abs(up.x) + 0.002 * Math.abs(up.y) + 0.139 * Math.abs(up.z));
  const rigPivot = V3(0, -leg.ankleH, 0.17 * scale);
  const offset = rigPivot.clone().sub(rigPivot.applyQuaternion(local)).applyQuaternion(bodyQ);
  return { joint: ankle.sub(offset), ankle: localPitch, yaw: localYaw };
}

function setLeg(S, leg, joint, ankle, yaw) {
  const link = joint.clone().sub(leg.H);
  const length = clamp(link.length(), 0.34 * (leg.L1 + leg.L2), leg.L1 + leg.L2 - 0.004);
  if (link.lengthSq() < 1e-10) link.copy(S.V3(0, -1, 0));
  Object.assign(leg.ctl, { foot: leg.H.clone().add(link.setLength(length)), ankle, yaw });
}

function placeFeetWorld(S, p, contacts) {
  const feet = contacts.map((contact, i) => contact && floorAnkle(S, p, p.legs[i], contact));

  // Preserve the plant by adjusting pelvis height before resorting to an IK clamp.
  let minY = -Infinity, maxY = Infinity;
  feet.forEach((f, i) => {
    if (!f) return;
    const leg = p.legs[i];
    const hip = leg.H.clone().applyQuaternion(p.body.quaternion);
    const dx = f.joint.x - p.body.position.x - hip.x;
    const dz = f.joint.z - p.body.position.z - hip.z;
    const reach = leg.L1 + leg.L2 - (contacts[i].lift > 0 ? 0.009 : 0.016);
    const dy = Math.sqrt(Math.max(0, reach * reach - dx * dx - dz * dz));
    minY = Math.max(minY, f.joint.y - hip.y - dy);
    maxY = Math.min(maxY, f.joint.y - hip.y + dy);
  });
  p.body.position.y = Math.min(maxY, Math.max(minY, p.body.position.y));
  p.body.updateMatrix();
  const inverse = p.body.matrix.clone().invert();
  feet.forEach((f, i) => {
    if (f) setLeg(S, p.legs[i], f.joint.applyMatrix4(inverse), f.ankle, f.yaw);
  });
}

function airLeg(S, leg, x, drop, z, ankle, yaw) {
  const reach = leg.L1 + leg.L2;
  setLeg(S, leg, leg.H.clone().add(S.V3(x * reach, -drop * reach, z * reach)), ankle, yaw);
}

// Clamp by elbow flexion, with a pole projected perpendicular to the reach.
// The solver's two links are 0.37 + 0.345 in the current studio rig.
function armIK(S, arm, target, pole, pose = 'fist', twist = 0, wristX = 0) {
  const d = target.clone().sub(arm.S);
  if (d.lengthSq() < 1e-10) d.copy(S.V3(0, -1, 0));
  const lengthAt = angle => Math.sqrt(arm.L1 ** 2 + arm.L2 ** 2 + 2 * arm.L1 * arm.L2 * Math.cos(angle));
  const length = clamp(d.length(), lengthAt(2.36), lengthAt(0.25));
  d.normalize();
  const hint = pole.clone().addScaledVector(d, -pole.dot(d));
  if (hint.lengthSq() < 1e-6) {
    hint.copy(S.V3(arm.s, -0.45, 0.13)).addScaledVector(d, -hint.dot(d));
  }
  Object.assign(arm.ctl, {
    target: arm.S.clone().addScaledVector(d, length), hint: hint.normalize(),
    palm: null, finger: null, orientW: 0, pose, twist, wristX, wristZ: 0,
  });
}

function relaxedHand(S, p, i, sway = 0, back = 0, spread = 0, pose = 'relax', raise = 0) {
  const arm = p.arms[i];
  const s = sideOf(i);
  const reach = arm.L1 + arm.L2;
  const wrist = S.V3(
    arm.S.x + s * (0.11 + spread),
    arm.S.y - 0.975 * reach + 0.02 * spread,
    arm.S.z + sway - back,
  );
  const pole = S.V3(s * 0.57, -0.10, -1);
  if (raise) {
    wrist.lerp(S.V3(arm.S.x + s * 0.015, arm.S.y - 0.075, arm.S.z + 0.37), raise);
    pole.lerp(S.V3(s * 0.55, -1, -0.22), raise);
  }
  armIK(S, arm, wrist, pole, pose, raise * 0.38, 0.025);
}

function guardHand(S, p, i) {
  return S.V3(sideOf(i) * 0.205, p.arms[i].S.y - (i ? 0.13 : 0.085), i ? 0.375 : 0.415);
}

const guardPole = (S, i) => S.V3(sideOf(i) * 0.65, -1, -0.34);

function defaultGuard(S, p, i, z = 0) {
  const hand = guardHand(S, p, i);
  hand.z += z;
  armIK(S, p.arms[i], hand, guardPole(S, i), 'fist', 0.18);
}

function fightFeet(side = 1) {
  return [foot(-0.235, 0.285 * side, -0.14), foot(0.235, -0.285 * side, 0.20)];
}

export function combatStance(S, p, t, { side = 1, intensity = 1 } = {}) {
  const k = clamp(intensity, 0, 1.4);
  const rock = Math.sin(t * 2.5);
  setBody(S, p, -0.045 * rock * side * k, -0.055 - (0.055 + 0.022 * Math.cos(t * 4.9)) * k,
    0.034 * rock * side * k, 0.14 * k, (-0.23 * side + 0.06 * rock) * k, 0.065 * rock * side * k);
  placeFeetWorld(S, p, fightFeet(side));
  defaultGuard(S, p, 0, 0.024 * Math.sin(t * 4.7) * k);
  defaultGuard(S, p, 1, -0.017 * Math.sin(t * 4.7) * k);
  gaze(S, p, 0, 0.02);
}

export function heroicIdle(S, p, t, { mood = 'alert', side = 1 } = {}) {
  const breath = Math.sin(t * 2.5);
  const sway = Math.sin(t * 1.12);
  const roaring = mood === 'roar';
  const inspect = mood === 'inspect';
  const look = Math.sin(t * 1.24);
  const tremor = roaring ? 0.004 * Math.sin(t * 32) : 0;
  setBody(S, p, 0.043 * sway * side + tremor, (roaring ? -0.085 : -0.035) + breath * 0.009,
    0.01, roaring ? -0.12 : 0.035, -0.08 * side + (inspect ? -0.045 : 0.025) * look, -0.035 * sway);
  placeFeetWorld(S, p, [foot(-0.2, 0.075 * side, -0.14), foot(0.2, -0.075 * side, 0.14)]);

  // A short look at the right fist, followed by a return to the same hang.
  const glance = inspect ? beat(((t % 2.8) + 2.8) % 2.8, 0.14, 1.14, 2.35) : 0;
  const talking = mood === 'talk';
  relaxedHand(S, p, 0, 0.016 + (talking ? 0.035 : 0.013) * breath, roaring ? 0.105 : 0,
    roaring ? 0.04 : 0, roaring || inspect ? 'fist' : 'relax', glance);
  relaxedHand(S, p, 1, 0.013 - 0.011 * breath, roaring ? 0.105 : 0, roaring ? 0.04 : 0,
    roaring ? 'fist' : 'relax');

  gaze(S, p, roaring ? 0 : mix((talking ? 0.19 : 0.12) * look, -0.30, glance),
    roaring ? -0.32 : mix(-0.025, 0.35, glance), 0.022 * look);
}

export function powerCharge(S, p, t, { charge = 0.5, release = 0 } = {}) {
  const c = clamp(charge);
  const r = 1 - (1 - clamp(release)) ** 2;
  const tension = c * (1 - 0.77 * r);
  const shake = Math.sin(t * 43) * tension;
  setBody(S, p, 0.006 * shake, mix(-0.11 - 0.24 * c, -0.10, r),
    mix(-0.07 - 0.09 * c, 0.015, r), mix(0.12 + 0.25 * c, -0.19, r),
    0.023 * tension * Math.sin(t * 19), 0.013 * shake);
  placeFeetWorld(S, p, [foot(-0.36, 0.10, -0.30), foot(0.36, -0.075, 0.31)]);
  p.arms.forEach((arm, i) => {
    const s = sideOf(i);
    const wrist = arm.S.clone().add(S.V3(s * mix(0.11, 0.21, r),
      mix(-0.49 + 0.055 * c, -0.65, r) + 0.008 * shake * s,
      mix(0.10, -0.17, r) + 0.009 * tension * Math.cos(t * 37 + i)));
    armIK(S, arm, wrist, S.V3(s * mix(0.29, 0.5, r), -0.35, -1), 'fist', 0.12);
  });
  gaze(S, p, 0, mix(0.13 + 0.12 * c, -0.41, r));
}

// Keep contact Z linear in distance during stance, then return the foot on a
// raised arc. The two 39%-duty cycles leave a brief flight between contacts.
function runFoot(leg, distance, stride, offset) {
  const duty = 0.39;
  const cycle = distance / stride + offset;
  const u = cycle - Math.floor(cycle);
  const x = leg.H.x * 1.12;
  const half = duty * stride / 2;
  if (u < duty) {
    const v = u / duty;
    return foot(x, half - u * stride, leg.s * 0.09,
      -0.12 * (1 - ease(0, 0.26, v)) + 0.42 * ease(0.55, 1, v));
  }
  const v = (u - duty) / (1 - duty);
  // Match the ground-relative velocity at toe-off and strike.
  const q = v * v * (3 - 2 * v);
  const z = mix(-half, half, q) - stride * (1 - duty) * v * (1 - v) * (1 - 2 * v);
  return foot(x + leg.s * 0.025 * Math.sin(Math.PI * v), z, leg.s * 0.09,
    mix(0.42, -0.12, ease(0.13, 0.89, v)), 0.32 * Math.sin(Math.PI * ease(0, 1, v)));
}

export function sprintStep(S, p, t, { x0 = 0, z0 = 0, ang = 0, speed = 5.2, t0 = 0, t1 = null, L = null } = {}) {
  const elapsed = Math.max(0, t - t0);
  const span = t1 == null ? null : Math.max(0.01, t1 - t0);
  const ramp = span == null ? 0.14 : Math.min(0.16, span * 0.25);
  const integral = x => x < ramp ? x * x / (2 * ramp) : x - ramp / 2;
  const s = span == null ? elapsed : Math.min(elapsed, span);
  const path = span == null ? speed * integral(s)
    : (L ?? speed * span) * (integral(s) - integral(Math.max(0, s - (span - ramp)))) / (span - ramp);
  const w = ease(0, ramp, s) * (span == null ? 1 : 1 - ease(span - ramp, span, s));
  const dist = path;
  const magnitude = Math.abs(dist);
  const direction = Math.sign(dist || speed) || 1;
  const stride = 2.15;
  const rhythm = TAU * magnitude / stride;
  const rock = Math.cos(rhythm - 0.25 * Math.PI);
  p.root.position.set(x0 + Math.sin(ang) * dist, 0, z0 + Math.cos(ang) * dist);
  p.root.rotation.y = ang;
  setBody(S, p, -0.044 * rock * w, -0.04 + (-0.035 - 0.057 * Math.cos(2 * rhythm - 0.13)) * w,
    0.035 * w * direction, 0.25 * w * direction, -0.16 * rock * w * direction, 0.047 * rock * w);
  const feet = p.legs.map((leg, i) => {
    const f = runFoot(leg, magnitude, stride, i * 0.5);
    return foot(f.x, mix(0.052 * -leg.s, f.z * direction, w), f.yaw, f.pitch * w, f.lift * w);
  });
  placeFeetWorld(S, p, feet);
  p.arms.forEach((arm, i) => {
    const swing = -Math.cos(rhythm + i * Math.PI - 0.12) * w * direction;
    const reach = arm.L1 + arm.L2;
    const wrist = arm.S.clone().add(S.V3(arm.s * (0.11 + 0.025 * w),
      -reach * mix(0.975, 0.52 - 0.26 * swing, w), 0.015 + 0.20 * w + 0.30 * swing));
    armIK(S, arm, wrist, S.V3(arm.s * 0.52, -0.55 - 0.38 * swing, -1), 'relax', 0.12 * w);
  });
  gaze(S, p);
  return { dist, w };
}

function actionBody(S, p, x, y, z, pitch, yaw, roll, feet = fightFeet()) {
  setBody(S, p, x, -0.115 + y, 0.025 + z, 0.14 + pitch, -0.17 + yaw, roll);
  placeFeetWorld(S, p, feet);
}

export function punchCombo(S, p, t, t0, { dur = 0.85, hand = 0, power = 1.0 } = {}) {
  const u = phase(t, t0, dur);
  const s = sideOf(hand);
  const load = beat(u, 0.02, 0.29, 0.46);
  const drive = beat(u, 0.28, 0.47, 1);
  const force = clamp(power, 0, 1.5);
  const turn = force * s * (0.38 * load - 0.49 * drive);
  const feet = fightFeet();
  const rearRoll = beat(u, 0.30, 0.48, 0.94);
  feet[1] = foot(feet[1].x, feet[1].z, 0.20 + 0.23 * rearRoll, 0.29 * rearRoll);
  actionBody(S, p, force * (s * 0.048 * load - 0.07 * drive),
    force * (-0.07 * load + 0.045 * drive), force * (-0.09 * load + 0.13 * drive),
    force * (0.065 * load + 0.15 * drive), turn, s * (0.06 * load - 0.045 * drive), feet);

  const arm = p.arms[hand];
  const wrist = guardHand(S, p, hand);
  wrist.lerp(arm.S.clone().add(S.V3(s * 0.18, -0.40, 0.075)), load);
  // The lead knuckles travel toward +Z even as the shoulder turns through.
  const forward = S.V3(-s * 0.075, -0.075, mix(0.52, 0.70, force / 1.5))
    .applyQuaternion(p.body.quaternion.clone().invert());
  wrist.lerp(arm.S.clone().add(forward), drive);
  const pole = guardPole(S, hand).lerp(S.V3(s * 0.69, -1, -0.25), drive);
  armIK(S, arm, wrist, pole, 'fist', 0.18 + 0.48 * drive, 0.02 * drive);
  defaultGuard(S, p, 1 - hand, 0.025 * load - 0.035 * drive);
  gaze(S, p, 0, 0.05 * load);
  return { u, hit: u >= 0.40 && u <= 0.56 };
}

export function armSweepWave(S, p, t, t0, { dur = 1.3, hand = 0, airborne = false } = {}) {
  const u = phase(t, t0, dur);
  const s = sideOf(hand);
  const load = beat(u, 0, 0.32, 0.51);
  const stroke = ease(0.32, 0.56, u);
  const through = beat(u, 0.32, 0.58, 1);
  const turn = s * (0.41 * load - 0.61 * through);
  const x = s * (-0.06 * load + 0.11 * through);
  const pitch = 0.055 * load + 0.10 * through;
  const roll = s * (0.065 * load - 0.09 * through);
  if (airborne) {
    setBody(S, p, x * 0.7, 0.025 * Math.sin(t * 3), 0.025 * through, 0.07 + pitch, turn, roll);
    airLeg(S, p.legs[0], -0.05 - 0.08 * through, 0.89 - 0.15 * load, 0.15, 0.29, -0.10);
    airLeg(S, p.legs[1], 0.09, 0.92, -0.23 - 0.10 * through, 0.38, 0.12);
  } else {
    const feet = fightFeet();
    const pivot = through * 0.24;
    feet[1] = foot(feet[1].x, feet[1].z, 0.20 - s * pivot, 0.18 * through);
    actionBody(S, p, x, -0.055 * load, -0.05 * load + 0.085 * through, pitch, turn, roll, feet);
  }

  const arm = p.arms[hand];
  const reach = arm.L1 + arm.L2;
  const arc = mix(-0.79, 1.45, stroke);
  const sweep = arm.S.clone().add(S.V3(s * reach * 0.87 * Math.sin(arc),
    -0.17 + 0.12 * stroke, 0.17 + reach * 0.74 * Math.cos(arc)));
  const weight = ease(0, 0.32, u) * (1 - 0.59 * ease(0.60, 1, u));
  armIK(S, arm, guardHand(S, p, hand).lerp(sweep, weight),
    S.V3(s * (0.78 - 0.50 * stroke), -0.85, -0.2 - 0.60 * stroke), 'open', 0.22 + 0.37 * stroke);
  defaultGuard(S, p, 1 - hand, -0.04 * through);
  gaze(S, p, 0, 0.025, 0);
}

export function uppercut(S, p, t, t0, { dur = 0.8, hand = 0 } = {}) {
  const u = phase(t, t0, dur);
  const s = sideOf(hand);
  const down = beat(u, 0, 0.34, 0.53);
  const up = beat(u, 0.31, 0.55, 1);
  const feet = fightFeet();
  feet[1] = foot(feet[1].x, feet[1].z, 0.20 + 0.20 * up, 0.40 * up);
  actionBody(S, p, s * (0.075 * down - 0.045 * up), -0.24 * down + 0.095 * up,
    -0.085 * down + 0.095 * up, 0.24 * down - 0.27 * up,
    s * (0.41 * down - 0.46 * up), s * (0.13 * down - 0.11 * up), feet);
  const arm = p.arms[hand];
  const wrist = guardHand(S, p, hand);
  wrist.lerp(arm.S.clone().add(S.V3(s * 0.13, -0.46, 0.09)), down);
  wrist.lerp(arm.S.clone().add(S.V3(s * 0.02, 0.31, 0.42)), up);
  armIK(S, arm, wrist, S.V3(s * 0.59, -1, 0.12), 'fist', -0.20 * up, 0.05);
  defaultGuard(S, p, 1 - hand);
  gaze(S, p, 0, 0.025 * down - 0.14 * up);
}

export function guardBlock(S, p, t, t0, { dur = 0.8 } = {}) {
  const u = phase(t, t0, dur);
  const cover = beat(u, 0.02, 0.37, 0.98);
  const absorb = beat(u, 0.28, 0.46, 0.90);
  actionBody(S, p, 0.078 * absorb, -0.19 * absorb, -0.14 * absorb,
    0.145 * absorb, -0.13 * cover, -0.105 * absorb);
  p.arms.forEach((arm, i) => {
    const s = sideOf(i);
    // Depth and height separate the two forearms at the crossing.
    const cross = S.V3(-s * 0.075, arm.S.y + (i ? 0.11 : 0.17), i ? 0.45 : 0.57);
    armIK(S, arm, guardHand(S, p, i).lerp(cross, cover),
      S.V3(s * 0.62, -0.98, 0.02), 'fist', 0.21 + 0.25 * cover);
  });
  gaze(S, p, 0, 0.09 * absorb);
}

export function spinKick(S, p, t, t0, { dur = 0.75, leg = 0 } = {}) {
  const u = phase(t, t0, dur);
  const s = sideOf(leg);
  const support = 1 - leg;
  const feet = fightFeet();
  const plant = feet[support];
  const weight = beat(u, 0, 0.48, 1);
  const chamber = ease(0.18, 0.37, u) * (1 - ease(0.67, 0.88, u));
  const strike = beat(u, 0.37, 0.53, 0.72);
  const turn = TAU * s * ease(0.14, 0.67, u);
  const recoil = beat(u, 0.02, 0.17, 0.31);
  const yaw = turn - 0.27 * s * recoil;
  const toe = beat(u, 0.09, 0.52, 0.94);
  feet[support] = foot(plant.x, plant.z, plant.yaw + turn, 0.33 * toe);
  const swing = feet[leg];
  feet[leg] = null;
  actionBody(S, p, 0.85 * plant.x * weight, -0.07 * recoil + 0.085 * weight,
    (plant.z - 0.025) * weight, 0.06 * recoil - 0.20 * strike, yaw, -s * 0.25 * strike, feet);
  const kick = p.legs[leg];
  const planted = floorAnkle(S, p, kick, swing);
  const home = planted.joint.applyMatrix4(p.body.matrix.clone().invert());
  const reach = kick.L1 + kick.L2;
  const extension = kick.H.clone().add(S.V3(s * reach * mix(0.24, 0.82, strike),
    reach * mix(-0.42, 0.10, strike), reach * mix(0.34, 0.48, strike)));
  setLeg(S, kick, home.lerp(extension, chamber),
    mix(planted.ankle, -0.17 * strike + 0.20 * chamber, chamber), mix(planted.yaw, s * 0.32, chamber));
  p.arms.forEach((arm, i) => {
    const a = sideOf(i);
    const counter = arm.S.clone().add(S.V3(a * 0.43, -0.24, a * s * 0.16 + 0.08));
    const pole = guardPole(S, i).lerp(S.V3(a * 0.94, -0.72, -0.10), weight);
    armIK(S, arm, guardHand(S, p, i).lerp(counter, 0.80 * weight),
      pole, 'fist', 0.18);
  });
  // Spot the target until the neck reaches its range, then reacquire it as
  // the torso comes around. Blend the turn across the rear-facing frames.
  const behind = 1 - ease(0.50, 2.45, Math.abs(wrap(yaw - Math.PI)));
  gaze(S, p, yaw + (1 - behind) * wrap(-yaw), 0.045 * weight);
}

export function dodgeDuck(S, p, t, t0, { dur = 0.7 } = {}) {
  const u = phase(t, t0, dur);
  const down = ease(0, 0.36, u) * (1 - ease(0.51, 1, u));
  const arc = down * Math.cos(Math.PI * u);
  actionBody(S, p, 0.13 * arc, -0.31 * down, -0.09 * down,
    0.39 * down, 0.18 * arc, -0.19 * arc);
  defaultGuard(S, p, 0, -0.025 * down);
  defaultGuard(S, p, 1, -0.02 * down);
  gaze(S, p, 0, 0.05 * down);
}

export function comboChain(S, p, t, t0, { dur = 3.2 } = {}) {
  const dt = t - t0;
  const seg = dur / 4;
  // Each beat returns through the same right-lead stance and wrist targets.
  if (dt < seg) return punchCombo(S, p, t, t0, { dur: seg, hand: 1, power: 0.95 });
  if (dt < seg * 2) return punchCombo(S, p, t, t0 + seg, { dur: seg, hand: 0, power: 1.15 });
  if (dt < seg * 3) return dodgeDuck(S, p, t, t0 + seg * 2, { dur: seg });
  return spinKick(S, p, t, t0 + seg * 3, { dur: seg, leg: 0 });
}

export function hoverFloat(S, p, t, { tilt = 0.08, lookY = 0 } = {}) {
  const bob = Math.sin(t * 2.25);
  const drift = Math.sin(t * 1.6);
  setBody(S, p, 0.022 * drift, 0.048 * bob, 0.015 * drift, tilt + 0.026 * bob, 0.28 * lookY, -0.03 * drift);
  airLeg(S, p.legs[0], -0.065, 0.925 - 0.026 * bob, 0.19, 0.27 + 0.04 * bob, -0.08);
  airLeg(S, p.legs[1], 0.085, 0.96 + 0.015 * bob, -0.13, 0.36 - 0.04 * bob, 0.08);
  relaxedHand(S, p, 0, 0.014 * drift, 0.035, 0.018);
  relaxedHand(S, p, 1, -0.017 * drift, 0.045, 0.014);
  gaze(S, p, lookY + 0.07 * drift, -0.025);
}

export function airDash(S, p, t, { bank = 0, pitch = 0.58 } = {}) {
  const lean = clamp(pitch, -0.40, 1.28);
  const roll = clamp(bank, -0.75, 0.75);
  const drift = Math.sin(t * 5.3);
  setBody(S, p, -0.035 * Math.sin(roll), 0.013 * drift, 0.018,
    lean, 0.11 + 0.05 * roll, roll);
  airLeg(S, p.legs[0], -0.045, 0.91, -0.33 + 0.035 * drift, 0.43, -0.07);
  airLeg(S, p.legs[1], 0.095, 0.66 + 0.035 * drift, 0.27, 0.29, 0.14);
  const lead = p.arms[0];
  const direction = S.V3(-0.028, -0.11, 0.64).applyQuaternion(p.body.quaternion.clone().invert());
  armIK(S, lead, lead.S.clone().add(direction),
    S.V3(-0.48, -1, -0.08), 'fist', 0.31);
  const trail = p.arms[1];
  armIK(S, trail, trail.S.clone().add(S.V3(0.135, -0.48, -0.33 - 0.028 * drift)),
    S.V3(0.45, -0.22, -1), 'fist', 0.10);
  gaze(S, p, 0, 0, roll * 0.15);
}

export function heavyLand(S, p, t, t0, { dur = 1.0 } = {}) {
  const u = phase(t, t0, dur);
  const compression = beat(u, 0, 0.23, 1);
  const touch = beat(u, 0.14, 0.25, 0.61);
  const feet = [foot(-0.28, 0.30, -0.27), foot(0.32, -0.30, 0.33)];
  setBody(S, p, -0.12 * compression, -0.11 - 0.44 * compression,
    -0.08 * compression, 0.08 + 0.72 * compression, -0.20 * compression, -0.13 * compression);
  placeFeetWorld(S, p, feet);
  const right = p.arms[0];
  const wrist = S.V3(-0.35, 0.106, 0.44).applyMatrix4(p.body.matrix.clone().invert());
  const hang = right.S.clone().add(S.V3(-0.105, -0.68, 0.12));
  armIK(S, right, hang.lerp(wrist, touch), S.V3(-0.82, -0.12, -0.68), 'fist', 0.18);
  const left = p.arms[1];
  armIK(S, left, left.S.clone().add(S.V3(0.095 + 0.27 * compression, -0.67 + 0.26 * compression,
    -0.27 * compression)), S.V3(0.50, -0.48, -0.86), 'relax', 0.10);
  gaze(S, p, 0, 0.17 * compression);
}
