// Rambut, topi, dan hiasan kepala tokoh 3D bergaya tinta. Semua bervolume dan jelas bentuknya dari belakang.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Muka, Rupa, Tinta } from "./Tokoh3D";
import { bahanTinta, batang, kulit, V3 } from "./tinta";

const PI = Math.PI;
type H = React.FC<{ R: Rupa; KEP: Muka }>;
type Bagian = { g: THREE.BufferGeometry; w: string; t?: number; p?: V3; k?: "ruas" };
const halus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Menyusun beberapa bagian hiasan menjadi satu komponen. */
export const hiasan = (buat: (R: Rupa, K: Muka, r: number) => Bagian[]): H => { const C: H = ({ R, KEP }) => { const b = useMemo(() => buat(R, KEP, R.r).map((x) => ({ ...x, m: bahanTinta({ warna: x.w, kilau: x.k && R.busana ? "rambut" : x.k }) })), [R, KEP]); return <>{b.map((x, i) => <Tinta key={i} g={x.g} bahan={x.m} tebal={(x.t ?? 0.045) * R.r} pos={x.p} />)}</>; }; return C; };
export const gabung = (...f: ((R: Rupa, K: Muka, r: number) => Bagian[])[]) => (R: Rupa, K: Muka, r: number) => f.flatMap((x) => x(R, K, r));
/** Rambut menutup kepala: `dahi` tepi depan, `bawah` tepi samping-belakang, `buka` setengah lebar bukaan muka. */
export const rambut = (w: string, o: { dahi?: number; bawah?: number; buka?: number; tebal?: number; ikal?: number; poni?: number }) => (_: Rupa, K: Muka): Bagian[] => {
  const { dahi = 0.55, bawah = -0.55, buka = 0.95, tebal = 0.1, ikal = 0.03, poni = 0.04 } = o;
  const tepi = (az: number) => { const a = Math.abs(az); return dahi + (bawah - dahi) * halus(buka - 0.12, buka + 0.28, a) + poni * Math.sin(az * 9) * (a < buka ? 1 : 0.4); };
  return [{ w, k: "ruas", g: kulit((u, v) => { const az = -PI + 2 * PI * u, e0 = tepi(az), el = e0 + (PI / 2 - e0) * v; return K(az, el, tebal * (0.75 + 0.5 * Math.sin(Math.min(1, v * 1.4) * PI * 0.5)) + ikal * Math.sin(az * 8 + el * 4) * Math.sin(el * 7 + az * 2) * Math.cos(el)); }, 84, 22) }];
};
/** Lingkar rambut di samping-belakang untuk kepala botak. */
export const sisiUban = (w: string, uk = 0.26) => (_: Rupa, K: Muka, r: number): Bagian[] => Array.from({ length: 13 }, (__, i) => { const t = i / 12, az = 1.3 + t * (2 * PI - 2.6), e = Math.sin(t * PI) ** 0.4; return { w, t: 0.035, p: K(az, 0.02 - 0.16 * e + 0.05 * Math.sin(i * 2.4), 0.03), g: new THREE.SphereGeometry(uk * (0.85 + 0.25 * Math.sin(i * 1.9) ** 2) * r, 16, 12) }; });
export const bulat = (w: string, az: number, el: number, luar: number, uk: number, gepeng: V3 = [1, 1, 1]) => (_: Rupa, K: Muka, r: number): Bagian[] => [{ w, k: "ruas", p: K(az, el, luar), g: new THREE.SphereGeometry(uk * r, 20, 16).scale(...gepeng) }];
/** Untaian rambut yang menjuntai dari satu titik. */
export const untai = (w: string, az: number, el: number, arah: V3, tebal = 0.2) => (_: Rupa, K: Muka, r: number): Bagian[] => { const p = K(az, el, 0.06), q = arah.map((v, i) => p[i] + v * r) as V3, d = p.map((v, i) => v + (q[i] - v) * 0.5 + (i === 1 ? 0.2 * r : v * 0.35)) as V3, L = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...p), new THREE.Vector3(...d), new THREE.Vector3(...q)); return [{ w, k: "ruas", g: kulit((u, v) => { const f = 2 * PI * u, c = L.getPoint(v), t = tebal * r * Math.sin(Math.min(1, v * 0.9 + 0.1) * PI) ** 0.5; return [c.x + Math.cos(f) * t, c.y, c.z + Math.sin(f) * t]; }, 16, 16, true) }]; };
/** Tangkai rambut jabrik di puncak kepala. */
export const jabrik = (w: string, n = 7, uk = 0.42) => (_: Rupa, K: Muka, r: number): Bagian[] => Array.from({ length: n }, (__, i) => { const t = i / (n - 1), z = 0.62 - t * 1.25, el = PI / 2 - Math.abs(z) * 0.9, a = K(z > 0 ? 0 : PI, el, 0.02), g = new THREE.ConeGeometry(0.17 * r, uk * r * (1 - 0.35 * t), 10).translate(0, uk * r * 0.4, 0).rotateX(z * 0.85 + 0.18); return { w, k: "ruas" as const, g, p: a }; });
export const kacamata = (w = "#17110f", uk = 0.25) => (_: Rupa, K: Muka, r: number): Bagian[] => { const m = [-1, 1].map((s) => Array.from({ length: 25 }, (__, i) => { const f = (i / 24) * 2 * PI; return new THREE.Vector3(...K(s * 0.36 + Math.cos(f) * uk, 0.02 + Math.sin(f) * uk * 0.95, 0.06)); })); return [...m.map((p) => ({ w, t: 0, g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.slice(0, 24), true), 48, 0.032 * r, 6, true) })), { w, t: 0, g: batang([K(-0.12, 0.06, 0.07), K(0, 0.1, 0.09), K(0.12, 0.06, 0.07)], 0.03 * r, 6) }, ...[-1, 1].map((s) => ({ w, t: 0, g: batang([K(s * (0.36 + uk), 0.05, 0.06), K(s * 1, 0.08, 0.08), K(s * 1.5, 0.05, 0.03)], 0.028 * r, 6) }))]; };
export const janggut = (w: string) => (_: Rupa, K: Muka, r: number): Bagian[] => [{ w, g: kulit((u, v) => { const f = 2 * PI * u, t = v, l = 0.5 * Math.sin(Math.min(1, 1.02 - t) * PI * 0.5) ** 0.6, p = K(Math.sin(f) * l * 1.35, -0.62 - 0.2 * t, 0.05 + 0.1 * Math.cos(f)); return [p[0] * (1 - t * 0.25), p[1] - t * 0.5 * r, p[2] + 0.06 * r * Math.sin(t * PI)]; }, 24, 12, true) }];
/** Kumis tebal yang turun ke samping mulut. */
export const kumisTurun = (w: string) => (_: Rupa, K: Muka): Bagian[] => [-1, 1].map((d) => ({ w, t: 0.03, g: kulit((u, v) => { const f = 2 * PI * u, tb = 0.1 * Math.sin(Math.min(1, v * 0.85 + 0.15) * PI) ** 0.6; return K(d * (-0.02 + 0.44 * v), -0.2 - 0.34 * v * v + Math.sin(f) * tb, 0.085 + Math.cos(f) * tb * 0.8); }, 18, 18, d > 0) }));
/** Topi dari profil putar [jari-jari, tinggi] dalam r; `miring` ke belakang. */
export const topiPutar = (w: string, profil: [number, number][], el = 0.62, lonjong = 1) => (R: Rupa, _: Muka, r: number): Bagian[] => [{ w, p: [0, R.kepala[1] * Math.sin(el) * r, -0.04 * r], g: new THREE.LatheGeometry(profil.map(([a, b]) => new THREE.Vector2(a * r, b * r)), 48).scale(lonjong * R.kepala[0], 1, R.kepala[0]) }];
/** Topi satpam: mahkota lebar, pita, lencana, dan lidah topi. */
export const topiSatpam = (w: string, pita: string) => (R: Rupa, K: Muka, r: number): Bagian[] => { const y = R.kepala[1] * 0.5 * r, L = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a * r, b * r)), 48).scale(R.kepala[0], 1, R.kepala[0]); return [
  { w, p: [0, y, 0], g: L([[0.94, 0.16], [1.02, 0.26], [1.2, 0.46], [1.17, 0.56], [0.7, 0.66], [0, 0.68]]).rotateX(-0.1) }, { w: pita, p: [0, y, 0], g: L([[0.9, -0.02], [0.98, 0], [0.97, 0.24], [0.9, 0.26]]) },
  { w: "#1b1a20", p: [0, y, 0], g: kulit((u, v) => { const a = -1.05 + 2.1 * u, q = 0.95 + 0.42 * v * Math.cos(a * 1.35) ** 0.6; return [Math.sin(a) * q * r * R.kepala[0], (0.02 - 0.14 * v * Math.cos(a)) * r, Math.cos(a) * q * r * R.kepala[0]]; }, 26, 6), t: 0.035 },
  { w: "#f2c14e", p: [0, y + 0.36 * r, 1.06 * r * R.kepala[0]], g: new THREE.SphereGeometry(0.12 * r, 14, 12).scale(1, 1.2, 0.5), t: 0.025 }]; void K; };
/** Kerudung sapu tangan yang diikat di belakang (bukan hijab): menutup atas kepala, poni terlihat. */
export const bandana = (w: string) => (_: Rupa, K: Muka, r: number): Bagian[] => { const T = (az: number) => 0.62 - 0.95 * ((1 - Math.cos(az)) / 2) ** 1.2; return [{ w, g: kulit((u, v) => { const az = -PI + 2 * PI * u, e0 = T(az); return K(az, e0 + (PI / 2 - e0) * v, 0.17 + 0.02 * Math.sin(az * 6 + v * 5)); }, 60, 16) }, ...[-1, 1].map((s) => ({ w, p: K(PI, -0.32, 0.2), g: kulit((u, v) => [(s * (0.08 + 0.36 * v) + (u - 0.5) * (0.14 + 0.2 * v)) * r, -0.42 * v * r, -0.08 * Math.sin(v * 4) * r] as V3, 6, 8, true) }))]; };
/** Rol rambut di atas dahi. */
export const rol = (w: string) => (_: Rupa, K: Muka, r: number): Bagian[] => [-0.42, 0, 0.42].map((az) => ({ w, p: K(az, 0.86, 0.2), g: new THREE.CapsuleGeometry(0.15 * r, 0.26 * r, 6, 16).rotateZ(PI / 2).rotateY(az), t: 0.03 }));
