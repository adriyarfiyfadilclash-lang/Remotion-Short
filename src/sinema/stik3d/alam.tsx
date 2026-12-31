// Bagian latar bersama: tanah, rumput, rumah berdinding tembok dan bergenteng, pagar bambu, tali. Semua bentuk dan corak dari kode.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { V3 } from "../../tokoh3d/tinta";
import { batang } from "../../tokoh3d/tinta";
import { daunan, Jenis, lukisan } from "../dermaga/bahanLukis";
import { Balok, Banyak, fbm, Tiang } from "../dermaga/DermagaDunia";
import { acak } from "../kampung/bahan";

const PI = Math.PI;
export const Dataran: React.FC<{ p?: V3; uk: number; jenis: Jenis; warna: string; tinggi?: (x: number, z: number) => number; n?: number; timbul?: number }> = ({ p = [0, 0, 0], uk, jenis, warna, tinggi, n = 90, timbul = 1.3 }) => { const g = useMemo(() => { const g0 = new THREE.PlaneGeometry(uk, uk, tinggi ? n : 1, tinggi ? n : 1).rotateX(-PI / 2), a = g0.getAttribute("position"); if (tinggi) { for (let i = 0; i < a.count; i++) a.setY(i, tinggi(a.getX(i) + p[0], a.getZ(i) + p[2])); g0.computeVertexNormals(); } return g0; }, []); return <mesh geometry={g} position={p} material={lukisan(jenis, warna, timbul)} receiveShadow />; };
/** Rumput: helai melengkung di tempat yang diizinkan `boleh`. */
export const Rumput: React.FC<{ kotak: [number, number, number, number]; n: number; boleh: (x: number, z: number) => boolean; tinggi?: (x: number, z: number) => number; warna?: string; s?: number }> = ({ kotak: [x0, x1, z0, z1], n, boleh, tinggi = () => 0, warna = "#7f9a45", s = 1 }) => {
  const b = useMemo(() => { const g = new THREE.PlaneGeometry(0.035, 1, 1, 4).translate(0, 0.5, 0), q = g.getAttribute("position"); for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setX(i, q.getX(i) * (1 - y * 0.92)); q.setZ(i, 0.32 * y * y); } g.computeVertexNormals(); const isi: { p: V3; r: V3; s: V3 }[] = []; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * acak(i + 0.3), z = z0 + (z1 - z0) * acak(i + 5000.7); if (!boleh(x, z) || fbm(x * 0.9, z * 0.9) < 0.4) continue; const t = (0.1 + 0.2 * acak(i + 9000)) * s; isi.push({ p: [x, tinggi(x, z) - 0.01, z], r: [0, acak(i + 700) * 6.28, 0], s: [1, t, t] }); } return { g, isi, m: daunan(null, warna, 0.05) }; }, []);
  return <Banyak g={b.g} m={b.m} isi={b.isi} bayang={false} />;
};
export const Pagar: React.FC<{ a: [number, number]; b: [number, number]; t?: number; warna?: string }> = ({ a, b, t = 1.05, warna = "#b99a5c" }) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.13), ar = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const d = useMemo(() => { const g = new THREE.CylinderGeometry(0.038, 0.043, 1, 8).translate(0, 0.5, 0); return { g, isi: Array.from({ length: n }, (_, i) => ({ p: [a[0] + (b[0] - a[0]) * (i / n), -0.03, a[1] + (b[1] - a[1]) * (i / n)] as V3, r: [(acak(i) - 0.5) * 0.06, i, (acak(i + 9) - 0.5) * 0.07] as V3, s: [1, t * (0.88 + 0.2 * acak(i + 30)), 1] as V3 })) }; }, []);
  return <><Banyak g={d.g} m={lukisan("polos", warna)} isi={d.isi} />{[0.32, 0.78].map((y) => <Balok key={y} p={[(a[0] + b[0]) / 2, y * t, (a[1] + b[1]) / 2 + 0.05]} uk={[L, 0.05, 0.04]} r={[0, -ar, 0]} warna="#94754a" />)}</>;
};
/** Genteng: satu bidang miring berisi lembaran melengkung. Titik nol di tepi atas, turun ke +z. */
export const Genteng: React.FC<{ p: V3; r?: V3; lebar: number; panjang: number; miring: number; warna: string }> = ({ p, r, lebar, panjang, miring, warna }) => {
  const d = useMemo(() => { const g = new THREE.CylinderGeometry(0.15, 0.15, 0.36, 8, 1, true, -1.15, 2.3).rotateX(-PI / 2).translate(0, -0.09, 0.18), nx = Math.round(lebar / 0.24), nz = Math.round(panjang / 0.29), isi: { p: V3; r: V3; s: number }[] = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) isi.push({ p: [-lebar / 2 + (i + 0.5) * (lebar / nx) + (acak(i * 7 + j) - 0.5) * 0.02, -j * 0.29 * Math.sin(miring) + 0.03 + 0.02 * acak(i + j * 31), j * 0.29 * Math.cos(miring)], r: [miring - 0.07 + (acak(i + j * 13) - 0.5) * 0.05, (acak(i * 3 + j * 5) - 0.5) * 0.06, 0], s: 1 }); return { g, isi }; }, []);
  const m = useMemo(() => { const x = lukisan("batu", warna, 0.7); x.side = THREE.DoubleSide; return x; }, [warna]);
  return <group position={p} rotation={r}><mesh position={[0, -Math.sin(miring) * panjang * 0.5 - 0.08, Math.cos(miring) * panjang * 0.5]} rotation={[miring, 0, 0]} material={lukisan("kayu", "#7a5c45")} castShadow><boxGeometry args={[lebar, 0.05, panjang]} /></mesh><Banyak g={d.g} m={m} isi={d.isi} /></group>;
};
export const Jendela: React.FC<{ p: V3; r?: V3; l?: number; t?: number; kusen?: string; kaca?: string; nyala?: number }> = ({ p, r, l = 0.9, t = 1.0, kusen = "#6d4a35", kaca = "#4c6472", nyala = 0 }) => <group position={p} rotation={r}><mesh position={[0, 0, 0.02]}><planeGeometry args={[l, t]} />{nyala > 0 ? <meshBasicMaterial color={new THREE.Color("#ffbd62").multiplyScalar(nyala)} /> : <meshStandardMaterial color={kaca} roughness={0.12} metalness={0.2} />}</mesh>{[-l / 2, 0, l / 2].map((x) => <Balok key={x} p={[x, 0, 0.04]} uk={[0.07, t + 0.12, 0.09]} warna={kusen} />)}{[-t / 2, t / 2].map((y) => <Balok key={y} p={[0, y, 0.05]} uk={[l + 0.18, 0.08, 0.11]} warna={kusen} />)}</group>;
export const Pintu: React.FC<{ p: V3; l?: number; t?: number; warna?: string }> = ({ p, l = 0.95, t = 2.05, warna = "#8a5a3c" }) => <group position={p}><Balok p={[0, t / 2, 0.03]} uk={[l, t, 0.06]} warna={warna} />{[0.28, 0.72].map((y) => <Balok key={y} p={[0, t * y, 0.07]} uk={[l * 0.68, t * 0.32, 0.03]} warna={warna} />)}{[-1, 1].map((s) => <Balok key={s} p={[s * (l / 2 + 0.05), t / 2, 0.05]} uk={[0.1, t + 0.1, 0.12]} warna="#5b3f30" />)}<Balok p={[0, t + 0.06, 0.05]} uk={[l + 0.24, 0.1, 0.12]} warna="#5b3f30" /><mesh position={[l * 0.38, t * 0.48, 0.13]}><sphereGeometry args={[0.035, 12, 10]} /><meshStandardMaterial color="#d9b04a" metalness={0.7} roughness={0.3} /></mesh></group>;
export const Tembok: React.FC<{ p: V3; uk: V3; warna: string; r?: V3; jenis?: Jenis }> = ({ p, uk, warna, r, jenis = "tembok" }) => { const g = useMemo(() => new RoundedBoxGeometry(...uk, 1, 0.012), [uk.join()]); return <mesh geometry={g} position={p} rotation={r} material={lukisan(jenis, warna, 0.8)} castShadow receiveShadow />; };
/** Rumah kampung masa kini: tembok bercat, teras berlantai keramik, atap genteng. */
export const Rumah: React.FC<{ p: V3; r?: number; l?: number; cat: string; atap: string; kusen?: string }> = ({ p, r = 0, l = 6, cat, atap, kusen = "#6d4a35" }) => <group position={p} rotation={[0, r, 0]}>
  <Tembok p={[0, 1.4, -1.6]} uk={[l, 2.8, 3.2]} warna={cat} /><Tembok p={[0, 0.09, 0.8]} uk={[l + 0.3, 0.18, 1.7]} warna="#c9b9a4" jenis="batu" /><Tembok p={[0, 0.32, 0.03]} uk={[l + 0.02, 0.62, 0.06]} warna="#8d6f5e" />
  <Pintu p={[-0.3, 0.18, 0.02]} warna={kusen} /><Jendela p={[-l * 0.32, 1.45, 0.02]} kusen={kusen} /><Jendela p={[l * 0.24, 1.45, 0.02]} l={1.2} kusen={kusen} />
  {[-l / 2 + 0.12, l / 2 - 0.12].map((x) => <Tembok key={x} p={[x, 1.35, 1.5]} uk={[0.2, 2.4, 0.2]} warna="#efe5d2" />)}
  <Genteng p={[0, 4.35, -1.4]} lebar={l + 0.7} panjang={3.7} miring={0.5} warna={atap} /><Genteng p={[0, 4.35, -1.4]} r={[0, PI, 0]} lebar={l + 0.7} panjang={2.6} miring={0.5} warna={atap} /><Tiang a={[-l / 2 - 0.4, 4.42, -1.4]} b={[l / 2 + 0.4, 4.42, -1.4]} r={0.11} warna={atap} />
</group>;
/** Tali yang melewati titik-titik. */
export const Tali: React.FC<{ titik: V3[]; r?: number; warna?: string }> = ({ titik, r = 0.022, warna = "#d8b277" }) => { const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik.map((p) => new THREE.Vector3(...p)), false, "centripetal"), 40, r, 7), [JSON.stringify(titik)]); return <mesh geometry={g} castShadow><meshStandardMaterial color={warna} roughness={0.9} /></mesh>; };
/** Lampu bohlam di plafon atau dinding, lengkap dengan cahayanya. */
export const Lampu: React.FC<{ p: V3; kuat?: number; jauh?: number; warna?: string }> = ({ p, kuat = 3, jauh = 6, warna = "#ffc27a" }) => <group position={p}><mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.05, 0.07, 0.08, 16]} /><meshStandardMaterial color="#3b3a40" roughness={0.6} /></mesh><mesh><sphereGeometry args={[0.075, 18, 14]} /><meshBasicMaterial color={new THREE.Color(warna).multiplyScalar(1.4)} toneMapped={false} /></mesh><pointLight position={[0, -0.12, 0.05]} color={warna} intensity={kuat} distance={jauh} decay={1.6} /></group>;
export { batang };
