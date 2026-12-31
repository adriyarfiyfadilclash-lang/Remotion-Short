// Dunia cerita satpam: parkiran terbuka di siang terik, minimarket, pos satpam, dan mobil yang jadi pokok cerita.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Tinta } from "../tokoh3d/Tokoh3D";
import { bahanTinta, batang, V3 } from "../tokoh3d/tinta";
import type { Orang3 } from "../tokoh3d/panggung";
import { Balok, Pohon } from "./dermaga/DermagaDunia";
import { kanvas } from "./kampung/bahan";
import { Dataran, Genteng, Jendela, Rumput, Tali, Tembok } from "./stik3d/alam";
import { Mobil } from "./stik3d/mobil";
import { kertas, orang, pecah, suhu, telepon, tongkat, W } from "./satpamCerita";

const PI = Math.PI;
const Papan: React.FC<{ p: V3; uk: [number, number]; r?: V3; dasar: string; tulis: [string, number, string][]; menyala?: boolean }> = ({ p, uk, r, dasar, tulis, menyala }) => { const t = useMemo(() => { const h = Math.round((1024 * uk[1]) / uk[0]); return kanvas(1024, h, (c) => { c.fillStyle = dasar; c.fillRect(0, 0, 1024, h); c.textAlign = "center"; let y = 0; const tot = tulis.reduce((a, q) => a + q[1], 0) * 1.12; y = (h - tot) / 2; for (const [s, k, w] of tulis) { c.font = `bold ${k}px Lilita, sans-serif`; c.fillStyle = w; y += k * 1.12; c.fillText(s, 512, y - k * 0.24); } }); }, []); return <mesh position={p} rotation={r}><planeGeometry args={uk} />{menyala ? <meshBasicMaterial map={t} /> : <meshStandardMaterial map={t} roughness={0.75} />}</mesh>; };
const Garis: React.FC<{ p: V3; uk: [number, number]; warna?: string }> = ({ p, uk, warna = "#efe9da" }) => <mesh position={p} rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={uk} /><meshStandardMaterial color={warna} roughness={0.95} polygonOffset polygonOffsetFactor={-2} /></mesh>;
const Minimarket: React.FC = () => <group position={[0.5, 0, -9.6]}>
  <Tembok p={[0, 2.0, 0]} uk={[17, 4.0, 5.0]} warna="#efe3cb" /><Tembok p={[0, 3.55, 2.62]} uk={[17.2, 1.1, 0.3]} warna="#d9483b" jenis="polos" /><Tembok p={[0, 2.94, 2.7]} uk={[17.2, 0.14, 0.42]} warna="#f2c14e" jenis="polos" /><Papan p={[1.6, 3.56, 2.785]} uk={[5.4, 0.92]} dasar="#d9483b" tulis={[["SUMBER REJEKI", 104, "#fff6e4"]]} />
  {[-6.8, -4.9, -0.9, 1.1, 5.4, 7.3].map((x) => <Jendela key={x} p={[x, 1.42, 2.53]} l={1.8} t={2.1} kusen="#dfe4e6" kaca="#8fbcc8" />)}
  <Tembok p={[3.25, 1.2, 2.5]} uk={[2.0, 2.4, 0.1]} warna="#5f8b98" jenis="polos" />{[2.8, 3.7].map((x) => <Jendela key={x} p={[x, 1.2, 2.56]} l={0.86} t={2.2} kusen="#c9d0d4" kaca="#a5cdd4" />)}
  <Tembok p={[-3.0, 1.15, 2.5]} uk={[1.1, 2.3, 0.1]} warna="#3f7f8c" jenis="polos" /><Papan p={[-3.0, 2.55, 2.54]} uk={[1.0, 0.3]} dasar="#2b4a63" tulis={[["KANTOR", 200, "#fff6e4"]]} />
  <Tembok p={[0, 0.06, 3.4]} uk={[17.4, 0.12, 1.9]} warna="#c9bda6" jenis="batu" />
  {[[-0.2, "#5a9fd8"], [0.45, "#e6b84a"], [-5.8, "#7fb069"], [6.3, "#e27b58"]].map(([x, w]) => <group key={x as number} position={[x as number, 0.12, 3.0]}>{[0, 0.32].map((y) => <Tembok key={y} p={[0, 0.16 + y, 0]} uk={[0.5, 0.3, 0.4]} warna={w as string} jenis="polos" />)}</group>)}
</group>;
const Pos: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Tembok p={[0, 1.15, 0]} uk={[1.9, 2.3, 1.7]} warna="#e9ddc3" /><Tembok p={[0, 0.36, 0]} uk={[1.96, 0.72, 1.76]} warna="#33506e" /><Jendela p={[0, 1.45, 0.86]} l={1.2} t={0.85} kusen="#33506e" /><Jendela p={[-0.96, 1.45, 0]} r={[0, -PI / 2, 0]} l={1.0} t={0.85} kusen="#33506e" /><Papan p={[0, 2.13, 0.862]} uk={[1.4, 0.3]} dasar="#33506e" tulis={[["POS SATPAM", 170, "#ffe9b8"]]} /><Genteng p={[0, 2.86, 0]} lebar={2.6} panjang={2.4} miring={0.32} warna="#a5523f" /></group>;
const Kerucut: React.FC<{ p: V3 }> = ({ p }) => { const b = useMemo(() => ({ a: new THREE.ConeGeometry(0.16, 0.56, 24).translate(0, 0.3, 0), k: new THREE.BoxGeometry(0.4, 0.04, 0.4), g: new THREE.CylinderGeometry(0.075, 0.105, 0.1, 24, 1, true).translate(0, 0.33, 0), m: bahanTinta({ warna: "#f0762e" }) }), []); return <group position={p}><mesh geometry={b.k} position={[0, 0.02, 0]} castShadow><meshStandardMaterial color="#d9622a" /></mesh><Tinta g={b.a} bahan={b.m} tebal={0.01} /><mesh geometry={b.g}><meshStandardMaterial color="#fff6e4" side={THREE.DoubleSide} /></mesh></group>; };
/** Penghalang silang di pintu masuk dan lampu jalan. */
const Tiang2: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Tembok p={[0, 0.12, 0]} uk={[0.4, 0.24, 0.4]} warna="#c9bda6" jenis="batu" /><Tali titik={[[0, 0, 0], [0, 2.6, 0], [0, 4.2, 0], [0.5, 4.6, 0], [1.1, 4.62, 0]]} r={0.05} warna="#5d6770" /><Balok p={[1.25, 4.6, 0]} uk={[0.5, 0.1, 0.2]} jenis="polos" warna="#d9dde0" /></group>;

const diTangan = (o: Orang3, i: 0 | 1, d: V3 = [0, 0, 0]): V3 => { const q = o.pose.tangan[i], C = Math.cos(o.arah), S = Math.sin(o.arah), x = q[0] + d[0], z = q[2] + d[2]; return [o.pos[0] + x * C + z * S, o.pos[1] + q[1] + d[1], o.pos[2] - x * S + z * C]; };
const Bawaan: React.FC<{ f: number }> = ({ f }) => {
  const b = useMemo(() => ({ tongkat: batang([[0, -0.13, 0], [0, 0.52, 0]], 0.03, 14), gagang: batang([[0, -0.14, 0], [0, 0.06, 0]], 0.037, 14), hp: new THREE.BoxGeometry(0.13, 0.26, 0.025), kertas: new THREE.BoxGeometry(0.44, 0.3, 0.012), mt: bahanTinta({ warna: "#2b2a33", kilau: "badan" }), mg: bahanTinta({ warna: "#6b4a35" }), mh: bahanTinta({ warna: "#f2c14e" }), mk: bahanTinta({ warna: "#d9b27a" }) }), []), O = orang(f), B = O.find((o) => o.id === "bima"), S = O.find((o) => o.id === "sinta");
  return <>{B && tongkat(f) && (() => { const g = B.pose.tangan[1], naik = Math.max(-0.4, Math.min(1, (g[1] - 1.05) / 0.5)); return <group position={diTangan(B, 1)} rotation={[0, B.arah, 0]}><group rotation={[1.15 - naik * 1.55, 0, -0.18]}><Tinta g={b.tongkat} bahan={b.mt} tebal={0.009} /><Tinta g={b.gagang} bahan={b.mg} tebal={0.009} /></group></group>; })()}
    {B && kertas(f) && <group position={diTangan(B, 1, [-0.1, 0.05, 0.12])} rotation={[0, B.arah, 0]}><group rotation={[-0.9 + 0.35 * Math.sin(f / 2.2), 0, 0.1]}><Tinta g={b.kertas} bahan={b.mk} tebal={0.007} /></group></group>}
    {S && telepon(f) && <group position={diTangan(S, 1, [-0.03, 0.08, 0.02])} rotation={[0, S.arah, 0]}><group rotation={[0.1, 0.9, 0.12]}><Tinta g={b.hp} bahan={b.mh} tebal={0.008} /></group></group>}</>;
};
/** Udara panas di dalam mobil: warna kabin menghangat mengikuti suhu. */
const Panas: React.FC<{ f: number }> = ({ f }) => { const k = (suhu(f) - 32) / 11; return <>{[0, 1, 2, 3, 4].map((i) => { const u = (f / 46 + i / 5) % 1; return <Tali key={i} titik={Array.from({ length: 6 }, (_, j) => [-1.1 + i * 0.42 + 0.05 * Math.sin(j * 1.5 + f / 7 + i), 1.8 + 0.13 * j + 0.42 * u, 0.1 * Math.sin(i * 3)] as V3)} r={0.006 + 0.016 * k * Math.sin(u * PI)} warna="#ff9a52" />; })}<pointLight position={[-0.3, 1.25, 0]} color="#ff7a3a" intensity={3.2 * k} distance={2.4} /></>; };

export const ParkirDunia: React.FC<{ f: number; panas: boolean }> = ({ f, panas }) => <>
  <Dataran p={[0, 0, 0]} uk={90} jenis="aspal" warna="#8e8892" timbul={0.9} />
  {[-5.4, -2.7, 2.7, 5.4, 8.1].map((x) => <Garis key={x} p={[x, 0.006, 0]} uk={[0.1, 4.6]} />)}<Garis p={[1.35, 0.006, -2.3]} uk={[13.5, 0.1]} />{[-7, -4, -1, 2, 5, 8].map((x) => <Garis key={x} p={[x, 0.006, 5.6]} uk={[1.5, 0.13]} warna="#f2c14e" />)}
  <Minimarket /><Pos p={[-7.4, 0, -2.6]} /><Kerucut p={[-3.4, 0, 2.7]} /><Kerucut p={[5.6, 0, 3.1]} /><Kerucut p={[-5.2, 0, -4.2]} />
  <Mobil warna="#d8483c" celah={0.07} pecah={pecah(f)} />
  <Mobil p={[7.1, 0, -0.3]} r={PI / 2 + 0.03} warna="#4f8fb8" polos /><Mobil p={[-5.3, 0, 8.4]} r={0.02} warna="#e9e4d6" polos /><Mobil p={[4.6, 0, 9.3]} r={PI} warna="#6f9f72" polos />
  <Tembok p={[3.2, 0.09, 4.6]} uk={[0.01, 0.01, 0.01]} warna="#c9bda6" />
  <Tembok p={[0, 0.5, 13.5]} uk={[46, 1.0, 0.24]} warna="#e3cfa6" /><Tembok p={[0, 1.04, 13.5]} uk={[46, 0.1, 0.34]} warna="#b5684a" />
  <Tembok p={[-15, 0.5, 2]} uk={[0.24, 1.0, 24]} warna="#e3cfa6" /><Tembok p={[15.5, 0.5, 2]} uk={[0.24, 1.0, 24]} warna="#e3cfa6" />
  <Rumput kotak={[-20, 20, 14, 17]} n={2600} boleh={() => true} />
  {([[-10, 16, 6, 2], [-3.4, 17, 7, 9], [3.6, 16.4, 6.2, 14], [10.5, 17, 7.4, 5], [-18, 3, 7, 21], [18.6, 5, 6.6, 8], [17, -7, 7.2, 17], [-13, -8, 7.4, 12]] as const).map(([x, z, t, s]) => <Pohon key={s} p={[x, 0, z]} t={t} lebar={t * 0.4} benih={s} warna="#7da14d" daun={900} />)}
  {/* Pohon peneduh di pulau taman, tempat Tika dibaringkan */}
  <group position={[4.9, 0, 0.55]}><Tembok p={[0, 0.09, 0]} uk={[1.1, 0.18, 1.1]} warna="#c9bda6" jenis="batu" /><Pohon p={[0, 0.1, 0]} t={4.4} lebar={2.6} benih={33} warna="#86a94f" daun={1300} /></group>
  <Tiang2 p={[-4.0, 0, 6.6]} /><Tiang2 p={[9.6, 0, -4.4]} />
  <Papan p={[-9.2, 1.9, 5.2]} uk={[1.5, 1.0]} r={[0, 0.7, 0]} dasar="#2f6f63" tulis={[["PARKIR", 240, "#fff6e4"], ["TAMU", 190, "#ffd84d"]]} />
  {f >= W.M["s4"] - 5 && f < W.M["n9"] + 400 && <mesh position={[3.15, 0.012, 2.0]} rotation={[-PI / 2, 0, 0.12]} receiveShadow><planeGeometry args={[1.9, 1.15]} /><meshStandardMaterial color="#5aa3a0" roughness={0.95} /></mesh>}
  {panas && <Panas f={f} />}<Bawaan f={f} />
</>;
