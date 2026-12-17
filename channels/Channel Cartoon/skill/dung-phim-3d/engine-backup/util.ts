// sp3d engine: small math helpers shared by every film
export type V3 = [number, number, number];
export const sm = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (6 * t - 15) + 10); };
export const cl = (t: number) => Math.min(1, Math.max(0, t));
export const mx = (a: number, b: number, t: number) => a + (b - a) * t;
export const mv = (a: V3, b: V3, t: number): V3 => [mx(a[0], b[0], t), mx(a[1], b[1], t), mx(a[2], b[2], t)];
export const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** camera flip-shake: alternating sign, decays over 8 frames from frame `at` */
export const kick = (fl: number, at: number, amp: number) => (fl > at && fl < at + 8 ? (fl % 2 ? 1 : -1) * amp * (1 - (fl - at) / 8) : 0);
