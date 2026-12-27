// Halaman rumah yang sedang hajatan: tenda, meja prasmanan, panci rendang, kursi tamu, dan tempat sampah. Penonton melihat dari +Z.
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { warna as keWarna, useCahaya } from "../LightingSystem";
import { V3, acak } from "./kampung/bahan";
import { Kelapa, Pisang } from "./kampung/tanaman";
import { HURUF, Papan, tulisan, useKayu } from "./PantaiDunia";
import { Bayang, Pohon, RumahLukis, RumputTepi, useLukis } from "./lukisan";

const KAIN = ["#d9903a", "#f2e4c2", "#a4452f", "#f2e4c2"];
const Tenda: React.FC<{ z: number; d: number; l: number }> = ({ z, d, l }) => {
  const t = useCurrentFrame() / 30, n = 32;
  const atap = useMemo(() => { const p: number[] = [], w: number[] = [], c = new THREE.Color(); const y = (u: number, v: number) => 3.05 + 1.15 * (1 - Math.abs(v * 2 - 1)) - 0.12 * Math.sin(u * Math.PI * 4) ** 2; for (let i = 0; i < n; i++) for (let j = 0; j < 12; j++) { const q = [[i, j], [i, j + 1], [i + 1, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]; c.set(KAIN[Math.floor(i / 2) % 4]); for (const [a, b] of q) { p.push((a / n - 0.5) * l, y(a / n, b / 12), z + (b / 12 - 0.5) * d); w.push(c.r, c.g, c.b); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(w, 3)); g.computeVertexNormals(); return g; }, [z, d, l]);
  const rumbai = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.2, 0); s.lineTo(0.2, 0); s.lineTo(0.2, -0.2); s.absarc(0, -0.2, 0.2, 0, Math.PI, true); s.lineTo(-0.2, 0); return new THREE.ShapeGeometry(s, 10); }, []);
  const m = Math.round(l / 0.4);
  return <>
    <mesh geometry={atap} castShadow receiveShadow><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.85} /></mesh>
    {[-1, 1].flatMap((s) => Array.from({ length: m }, (_, i) => <mesh key={`${s}${i}`} geometry={rumbai} position={[-l / 2 + 0.2 + i * 0.4, 3.03, z + (s * d) / 2]} rotation={[0.12 * Math.sin(t * 2.4 + i * 0.6), 0, 0]} castShadow><meshStandardMaterial color={KAIN[i % 4]} side={THREE.DoubleSide} roughness={0.85} /></mesh>))}
    {[-l / 2, 0, l / 2].flatMap((x) => [-1, 1].map((s) => (x === 0 ? null : <group key={`${x}${s}`} position={[x, 0, z + (s * d) / 2]}><mesh position={[0, 1.55, 0]} castShadow><cylinderGeometry args={[0.045, 0.05, 3.1, 12]} /><meshStandardMaterial color="#efe6d0" roughness={0.6} /></mesh>{[0.5, 1.2, 1.9, 2.6].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[0.35, 0, 0]}><torusGeometry args={[0.055, 0.022, 8, 18]} /><meshStandardMaterial color="#c8553d" roughness={0.7} /></mesh>)}</group>)))}
  </>;
};
/** Panci besar bertutup. `buka` 0..1 menggeser tutup; `isi` 0..1 tinggi rendang. */
export const Panci: React.FC<{ pos: V3; r?: number; rot?: V3; isi?: number; tutup?: boolean; uap?: number }> = ({ pos, r = 0.3, rot = [0, 0, 0], isi = 0.8, tutup = false, uap = 0 }) => {
  const t = useCurrentFrame() / 30, h = r * 1.15, profil = useMemo(() => [[0, 0], [r * 0.92, 0], [r, r * 0.1], [r, h], [r * 1.07, h + 0.012], [r * 1.07, h + 0.03], [r * 0.95, h + 0.02], [r * 0.93, 0.03], [0, 0.03]].map(([a, b]) => new THREE.Vector2(a, b)), [r, h]);
  const potong = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ a: acak(i * 3) * 6.28, q: Math.sqrt(acak(i * 7)) * r * 0.8, s: 0.045 + acak(i * 11) * 0.035, w: ["#5a2c16", "#73391b", "#472211"][i % 3] })), [r]);
  return <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow><latheGeometry args={[profil, 40]} /><meshStandardMaterial color="#c3c0b8" metalness={0.75} roughness={0.34} side={THREE.DoubleSide} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * r * 1.02, h * 0.72, 0]} rotation={[0, 0, (s * Math.PI) / 2]} castShadow><torusGeometry args={[0.055, 0.013, 8, 18, Math.PI]} /><meshStandardMaterial color="#9b968c" metalness={0.7} roughness={0.4} /></mesh>)}
    {isi > 0 && !tutup && <group position={[0, 0.03 + (h - 0.08) * isi, 0]}><mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r * 0.94, 36]} /><meshStandardMaterial color="#7a3f1c" roughness={0.45} /></mesh>{potong.map((p, i) => <mesh key={i} position={[Math.cos(p.a) * p.q, 0.012, Math.sin(p.a) * p.q]} rotation={[p.a, p.a * 2, 0]} scale={[p.s, p.s * 0.6, p.s * 0.85]} castShadow><dodecahedronGeometry args={[1, 1]} /><meshStandardMaterial color={p.w} roughness={0.55} /></mesh>)}</group>}
    {tutup && <><mesh position={[0, h + 0.02, 0]} scale={[1, 0.25, 1]} castShadow><sphereGeometry args={[r * 1.04, 36, 12, 0, 6.2832, 0, Math.PI / 2]} /><meshStandardMaterial color="#cbc8c0" metalness={0.75} roughness={0.3} /></mesh><mesh position={[0, h + 0.02 + r * 0.29, 0]}><sphereGeometry args={[0.035, 14, 10]} /><meshStandardMaterial color="#3a2a20" /></mesh></>}
    {uap > 0 && [0, 1, 2, 3, 4].map((i) => { const q = (t * 0.45 + i / 5) % 1; return <mesh key={i} position={[Math.sin(i * 2.4 + t) * 0.09, h + 0.1 + q * 0.75, 0.05 * Math.cos(i * 3)]} scale={0.07 + 0.13 * q}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#fff8ea" transparent opacity={0.17 * uap * Math.sin(q * Math.PI)} depthWrite={false} /></mesh>; })}
  </group>;
};
export const Meja: React.FC<{ pos: V3; l: number; warna: string }> = ({ pos, l, warna }) => {
  const kain = useMemo(() => { const g = new THREE.PlaneGeometry(l, 0.78, 60, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.022 * Math.sin(p.getX(i) * 17) * (0.5 - p.getY(i) / 0.78)); g.computeVertexNormals(); return g; }, [l]), atas = useLukis("#f4ead2", ["#e2d3b0", "#fffaf0"], 81, { bintik: 200 });
  return <group position={pos}><mesh position={[0, 0.8, 0]} material={atas} castShadow receiveShadow><boxGeometry args={[l, 0.05, 0.85]} /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[0, 0.4, s * 0.43]} rotation={[0, s < 0 ? Math.PI : 0, 0]} geometry={kain} castShadow receiveShadow><meshStandardMaterial color={warna} side={THREE.DoubleSide} roughness={0.9} /></mesh>)}<mesh position={[0, 0.74, 0.448]}><boxGeometry args={[l, 0.09, 0.012]} /><meshStandardMaterial color="#e6b24c" roughness={0.7} /></mesh><Bayang x={0} z={0} l={l + 0.5} d={1.4} k={0.7} /></group>;
};
export const KursiPlastik: React.FC<{ pos: V3; arah: number; warna: string }> = ({ pos, arah, warna }) => {
  const b = <meshStandardMaterial color={warna} roughness={0.45} />;
  return <group position={pos} rotation={[0, arah, 0]}><mesh position={[0, 0.44, 0]} castShadow receiveShadow><boxGeometry args={[0.44, 0.04, 0.42]} />{b}</mesh>{[-0.19, 0.19].flatMap((x) => [-0.18, 0.18].map((z) => <mesh key={`${x}${z}`} position={[x, 0.22, z]} castShadow><boxGeometry args={[0.045, 0.44, 0.045]} />{b}</mesh>))}{[-0.15, -0.05, 0.05, 0.15].map((x) => <mesh key={x} position={[x, 0.7, -0.21]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[0.06, 0.5, 0.025]} />{b}</mesh>)}<mesh position={[0, 0.94, -0.24]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[0.44, 0.1, 0.035]} />{b}</mesh></group>;
};
/** Tong sampah dengan kantong hitam. */
export const TongSampah: React.FC<{ pos: V3 }> = ({ pos }) => <group position={pos}><mesh position={[0, 0.34, 0]} castShadow receiveShadow><cylinderGeometry args={[0.33, 0.27, 0.68, 30, 1, true]} /><meshStandardMaterial color="#4c7a52" roughness={0.6} side={THREE.DoubleSide} /></mesh>{[0.2, 0.48].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.285 + y * 0.075, 0.014, 8, 34]} /><meshStandardMaterial color="#3c6442" roughness={0.6} /></mesh>)}<mesh position={[0, 0.69, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.33, 0.03, 10, 34]} /><meshStandardMaterial color="#25252a" roughness={0.35} /></mesh><mesh position={[0, 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.31, 30]} /><meshStandardMaterial color="#17171b" roughness={0.6} /></mesh><Bayang x={0} z={0} l={1} d={0.95} /></group>;
export const Jam: React.FC<{ pos: V3; jam: number }> = ({ pos, jam }) => <group position={pos}><mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.24, 0.24, 0.05, 32]} /><meshStandardMaterial color="#6b4327" roughness={0.5} /></mesh><mesh position={[0, 0, 0.03]}><circleGeometry args={[0.2, 32]} /><meshStandardMaterial color="#fbf3df" /></mesh>{Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[Math.sin(i * 0.5236) * 0.165, Math.cos(i * 0.5236) * 0.165, 0.034]}><circleGeometry args={[i % 3 ? 0.008 : 0.015, 10]} /><meshBasicMaterial color="#2a1c14" /></mesh>)}{[[jam / 12, 0.1, 0.02], [jam % 1, 0.15, 0.013]].map(([q, p, l], i) => <group key={i} position={[0, 0, 0.038]} rotation={[0, 0, -q * Math.PI * 2]}><mesh position={[0, p / 2, 0]}><planeGeometry args={[l, p]} /><meshBasicMaterial color="#1b1512" /></mesh></group>)}</group>;

export const HajatDunia: React.FC<{ jam?: number }> = ({ jam = 11 }) => {
  const k = useCahaya(), t = useCurrentFrame() / 30, kayu = useKayu("#c9a35e", "#7a5626", 3);
  const tanah = useLukis("#b3966a", ["#92774c", "#cdb588", "#8b8450"], 91, { ulang: [20, 20], bintik: 2400 }), karpet = useLukis("#9c3f33", ["#7a2c25", "#c26a4c"], 95, { ulang: [6, 1.5], bintik: 300, garis: (c) => { c.strokeStyle = "#e3b765"; c.lineWidth = 10; c.strokeRect(18, 18, 476, 476); c.fillStyle = "#e3b765"; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.save(); c.translate(128 + i * 128, 128 + j * 128); c.rotate(0.785); c.fillRect(-15, -15, 30, 30); c.restore(); } } });
  const spanduk = useMemo(() => tulisan(1400, 260, "#a4452f", (c) => { c.strokeStyle = "#f0c65a"; c.lineWidth = 16; c.strokeRect(18, 18, 1364, 224); c.fillStyle = "#fff3d2"; c.font = HURUF.replace("%", "124"); c.fillText("SELAMAT DATANG", 700, 112); c.font = HURUF.replace("%", "54"); c.fillStyle = "#f0c65a"; c.fillText("syukuran keluarga Pak Broto", 700, 200); }), []);
  const bendera = useMemo(() => { const s = new THREE.Shape([new THREE.Vector2(-0.13, 0), new THREE.Vector2(0.13, 0), new THREE.Vector2(0, -0.27)]); return new THREE.ShapeGeometry(s); }, []);
  const rumput = useMemo(() => Array.from({ length: 150 }, (_, i): V3 => [(acak(i * 3) - 0.5) * 30, 0, acak(i * 7) > 0.5 ? -5.1 - acak(i * 5) * 2 : 6 + acak(i * 5) * 3]), []);
  const tamu = ["#c8553d", "#3f7288", "#d9a53b", "#5d8055"];
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={tanah} receiveShadow><planeGeometry args={[130, 130]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.9]} material={karpet} receiveShadow><planeGeometry args={[11, 2.6]} /></mesh>
    <RumahLukis pos={[0, 0, -5.4]} l={8.4} cat="#dcbf86" benih={11} />
    <Jam pos={[1.5, 2.02, -5.34]} jam={jam} />
    <RumahLukis pos={[-12, 0, -8]} cat="#8fb0a4" benih={12} /><RumahLukis pos={[12.5, 0, -8.4]} cat="#cf8f74" atap="#94523a" benih={13} />
    <Tenda z={-0.6} d={6.4} l={11.2} />
    <mesh position={[0, 2.72, -3.6]} castShadow><boxGeometry args={[3.7, 0.69, 0.03]} /><meshStandardMaterial map={spanduk} roughness={0.8} /></mesh>
    <Meja pos={[-1.2, 0, -1.7]} l={5.2} warna="#3f7288" />
    <Panci pos={[-2.9, 0.825, -1.7]} r={0.3} uap={1} /><Panci pos={[-2.05, 0.825, -1.72]} r={0.3} tutup /><Panci pos={[0.55, 0.825, -1.7]} r={0.26} tutup />
    {/* Nasi tumpeng, piring, dan kerupuk */}
    <mesh position={[-1.15, 0.84, -1.65]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[0.36, 36]} /><meshStandardMaterial color="#6e8f45" roughness={0.6} /></mesh><mesh position={[-1.15, 1.1, -1.65]} castShadow><coneGeometry args={[0.24, 0.52, 30]} /><meshStandardMaterial color="#e6b83c" roughness={0.9} /></mesh>{Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-1.15 + Math.cos(i * 0.5236) * 0.29, 0.865, -1.65 + Math.sin(i * 0.5236) * 0.29]} castShadow><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color={["#c23a2c", "#f3ead2", "#4f7a3a"][i % 3]} roughness={0.6} /></mesh>)}
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.3, 0.835 + i * 0.014, -1.6]} castShadow><cylinderGeometry args={[0.14, 0.09, 0.012, 26]} /><meshStandardMaterial color="#f7f1e2" roughness={0.3} /></mesh>)}
    <mesh position={[0.08, 0.98, -1.75]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.3, 24]} /><meshPhysicalMaterial color="#d8e2dc" transparent opacity={0.4} roughness={0.1} /></mesh><mesh position={[0.08, 1.145, -1.75]}><cylinderGeometry args={[0.137, 0.137, 0.04, 24]} /><meshStandardMaterial color="#c23a2c" roughness={0.4} /></mesh>{Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0.08 + (acak(i) - 0.5) * 0.12, 0.87 + i * 0.022, -1.75 + (acak(i * 3) - 0.5) * 0.12]} rotation={[acak(i * 5) * 3, 0, acak(i * 7) * 3]}><cylinderGeometry args={[0.05, 0.05, 0.012, 12]} /><meshStandardMaterial color="#f0c98a" /></mesh>)}
    {[0, 1, 2, 3].flatMap((i) => [0, 1].map((j) => <KursiPlastik key={`${i}${j}`} pos={[2.75 + i * 0.68, 0, -2.5 + j * 1.15]} arah={-0.35} warna={tamu[(i + j) % 4]} />))}
    {[0, 1, 2].map((i) => <KursiPlastik key={i} pos={[-5 + i * 0.66, 0, -2.6]} arah={0.35} warna={tamu[(i + 1) % 4]} />)}
    {/* Janur dan umbul segitiga */}
    {[-1, 1].map((s) => <group key={s} position={[s * 5.95, 0, 3.0]}>{Array.from({ length: 9 }, (_, i) => { const q = i / 8, a = q * 1.9; return <Papan key={i} pos={[-s * (1 - Math.cos(a)) * 0.9, 2.6 * q + Math.sin(a) * 0.9, 0]} rot={[0, 0, s * a * 0.7]} uk={[0.05, 0.62, 0.05]} m={kayu} />; })}{Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[-s * (0.5 + i * 0.045), 3.35 - (i % 5) * 0.1, 0.03]} rotation={[0, 0, s * 0.12 * Math.sin(t * 2 + i)]} castShadow><planeGeometry args={[0.035, 0.7 + (i % 3) * 0.2]} /><meshStandardMaterial color={i % 2 ? "#d8cf6a" : "#a9b84c"} side={THREE.DoubleSide} /></mesh>)}</group>)}
    {Array.from({ length: 34 }, (_, i) => { const q = i / 33, x = -5.6 + q * 11.2; return <mesh key={i} geometry={bendera} position={[x, 2.95 - 0.16 * Math.abs(Math.sin(q * Math.PI * 3)), 2.62]} rotation={[0.25 * Math.sin(t * 3 + i * 0.8), 0, 0]} castShadow><meshStandardMaterial color={tamu[i % 4]} side={THREE.DoubleSide} roughness={0.8} /></mesh>; })}
    <Pohon pos={[-7.4, 0, -4.6]} s={1.05} benih={21} /><Pohon pos={[7.6, 0, -5]} s={1.15} benih={22} /><Pisang pos={[-9, 0, -4]} s={1.1} benih={3} /><Kelapa pos={[-6, 0, -14]} tinggi={10} benih={2} /><Kelapa pos={[6.5, 0, -15]} tinggi={11} benih={4} />
    <RumputTepi titik={rumput} />
    <fog attach="fog" args={["#fff", 34, 130]} color={keWarna(k.ufuk)} />
  </>;
};
