// Dapur Bu Ratna (malam berlampu, atau siang) dan dunia kecil di permukaan rendang tempat bakteri. Penonton melihat dari +Z.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { V3, acak } from "./kampung/bahan";
import { Jam, Meja } from "./HajatDunia";
import { Papan as PapanM, useKayu } from "./PantaiDunia";
import { Bayang, useLukis } from "./lukisan";

const Papan: React.FC<{ pos: V3; uk: V3; m?: THREE.Material; warna?: string; rot?: V3 }> = ({ warna, m, ...p }) => { const b = useMemo(() => m ?? new THREE.MeshStandardMaterial({ color: warna, roughness: 0.5 }), [m, warna]); return <PapanM {...p} m={b} />; };
export const KOMPOR: V3 = [2.05, 0.93, -1.5], KULKAS: V3 = [-2.65, 0, -1.55];
/** Kotak wadah kecil berisi rendang. */
export const Wadah: React.FC<{ pos: V3; s?: number }> = ({ pos, s = 1 }) => <group position={pos} scale={s}><mesh position={[0, 0.065, 0]} castShadow receiveShadow><boxGeometry args={[0.36, 0.13, 0.26]} /><meshStandardMaterial color="#8a4a22" roughness={0.5} /></mesh><mesh position={[0, 0.05, 0]}><boxGeometry args={[0.375, 0.1, 0.275]} /><meshPhysicalMaterial color="#dceff0" transparent opacity={0.35} roughness={0.15} /></mesh><mesh position={[0, 0.142, 0]} castShadow><boxGeometry args={[0.4, 0.025, 0.3]} /><meshStandardMaterial color="#3f8f86" roughness={0.45} /></mesh></group>;
export const Api: React.FC<{ pos: V3; r: number }> = ({ pos, r }) => { const t = useCurrentFrame() / 30; return <group position={pos}>{Array.from({ length: 16 }, (_, i) => { const a = i * 0.3927, h = 0.1 + 0.03 * Math.sin(t * 19 + i * 2.3); return <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]}><mesh position={[0, h / 2, 0]}><coneGeometry args={[0.026, h, 8]} /><meshBasicMaterial color="#3f8df0" transparent opacity={0.85} toneMapped={false} /></mesh><mesh position={[0, h * 0.75, 0]}><coneGeometry args={[0.014, h * 0.7, 8]} /><meshBasicMaterial color="#ffc057" toneMapped={false} /></mesh></group>; })}<pointLight color="#ff9a4a" intensity={1.6 + 0.3 * Math.sin(t * 17)} distance={3} position={[0, 0.15, 0.4]} /></group>; };
export const TudungSaji: React.FC<{ pos: V3; angkat?: number }> = ({ pos, angkat = 0 }) => { const m = useLukis("#d2693c", ["#e8b04c", "#a8432c"], 33, { ulang: [8, 2], bintik: 200, garis: (c) => { c.strokeStyle = "rgba(90,30,16,.7)"; c.lineWidth = 14; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, 512); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(512, i * 128); c.stroke(); } } }); return <group position={pos} rotation={[-angkat, 0, 0]}><mesh material={m} scale={[1, 0.62, 1]} castShadow receiveShadow><sphereGeometry args={[0.42, 40, 16, 0, 6.2832, 0, Math.PI / 2]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.42, 0.018, 8, 40]} /><meshStandardMaterial color="#8a3a22" /></mesh><mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.04, 14, 10]} /><meshStandardMaterial color="#5e2a1a" /></mesh></group>; };
export const DapurDunia: React.FC<{ jam: number; lampu: number; malam?: boolean; pintuKulkas?: number; isiKulkas?: number }> = ({ jam, lampu, malam = true, pintuKulkas = 0, isiKulkas = 0 }) => {
  const kayu = useKayu("#a97443", "#5e3a1c", 41), tembok = useLukis(malam ? "#c99f6a" : "#e3c48c", ["#b48a55", "#ecd3a4"], 43, { bintik: 500, ulang: [3, 1.4] });
  const lantai = useLukis("#a8613f", ["#8c4c30", "#c07c55"], 44, { ulang: [7, 6], bintik: 240, garis: (c) => { c.strokeStyle = "#5e3323"; c.lineWidth = 12; c.strokeRect(0, 0, 512, 512); } }), ubin = useLukis("#d9e2d2", ["#c3d0bd", "#eef3e8"], 45, { ulang: [16, 2], bintik: 60, garis: (c) => { c.strokeStyle = "#93a596"; c.lineWidth = 16; c.strokeRect(0, 0, 512, 512); } });
  const [kx, , kz] = KULKAS;
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={lantai} receiveShadow><planeGeometry args={[14, 12]} /></mesh>
    {/* Dinding belakang berjendela */}
    <Papan pos={[-2.6, 1.6, -2.1]} uk={[4.4, 3.2, 0.12]} m={tembok} /><Papan pos={[3.6, 1.6, -2.1]} uk={[5.2, 3.2, 0.12]} m={tembok} /><Papan pos={[0.3, 0.6, -2.1]} uk={[1.4, 1.2, 0.12]} m={tembok} /><Papan pos={[0.3, 2.8, -2.1]} uk={[1.4, 0.8, 0.12]} m={tembok} />
    <mesh position={[1.9, 1.16, -2.03]} material={ubin} receiveShadow><planeGeometry args={[4.4, 0.55]} /></mesh>
    {[[-4.4, Math.PI / 2], [5.6, -Math.PI / 2]].map(([x, a]) => <mesh key={x} position={[x, 2.6, 1.5]} rotation={[0, a, 0]} material={tembok} receiveShadow><planeGeometry args={[7.4, 5.2]} /></mesh>)}
    {[[-0.41, 1.8, 0.07, 1.3], [1.01, 1.8, 0.07, 1.3], [0.3, 1.8, 0.05, 1.2]].map(([x, y, l, t]) => <Papan key={x} pos={[x, y, -2.03]} uk={[l, t, 0.1]} m={kayu} />)}{[1.18, 1.8, 2.42].map((y) => <Papan key={y} pos={[0.3, y, -2.03]} uk={[1.5, y === 1.8 ? 0.045 : 0.08, 0.12]} m={kayu} />)}
    {malam && <><mesh position={[0.3, 1.8, -9]}><planeGeometry args={[14, 9]} /><meshBasicMaterial color="#16264a" fog={false} /></mesh><mesh position={[0.72, 3.0, -8.9]}><circleGeometry args={[0.42, 32]} /><meshBasicMaterial color="#fff3cf" toneMapped={false} fog={false} /></mesh>{Array.from({ length: 26 }, (_, i) => <mesh key={i} position={[-2 + acak(i * 3) * 5, 1.6 + acak(i * 5) * 2.4, -8.95]}><circleGeometry args={[0.012 + acak(i) * 0.02, 8]} /><meshBasicMaterial color="#dfe8ff" toneMapped={false} fog={false} /></mesh>)}</>}
    <Papan pos={[0.4, 4.2, -2.1]} uk={[11, 2, 0.12]} m={tembok} />
    {/* Meja dapur dan kompor */}
    <Papan pos={[2.2, 0.86, -1.55]} uk={[2.6, 0.08, 0.9]} m={kayu} /><Papan pos={[2.2, 0.42, -1.6]} uk={[2.5, 0.84, 0.75]} m={ubin} />
    <Papan pos={[2.05, 0.95, -1.5]} uk={[0.85, 0.1, 0.6]} warna="#4b4f52" /><mesh position={[2.05, 1.005, -1.5]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.016, 8, 26]} /><meshStandardMaterial color="#1f1f22" /></mesh>
    {[-0.25, 0.25].map((q) => <mesh key={q} position={[2.05 + q, 0.95, -1.19]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.03, 16]} /><meshStandardMaterial color="#d8573c" /></mesh>)}
    <Papan pos={[2.35, 2.06, -1.93]} uk={[2.3, 0.05, 0.28]} m={kayu} />{Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[1.4 + i * 0.32, 2.2, -1.93]} castShadow><cylinderGeometry args={[0.075, 0.065, 0.2 + 0.08 * (i % 2), 18]} /><meshStandardMaterial color={["#c8553d", "#e0b04a", "#5d8055", "#efe5cf"][i % 4]} roughness={0.4} /></mesh>)}
    {[0, 1, 2].map((i) => <group key={i} position={[-1.85 + i * 0.42, 1.95, -2.0]}><mesh position={[0, -0.2, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.15 - i * 0.02, 0.13 - i * 0.02, 0.05, 26]} /><meshStandardMaterial color={["#8f8a80", "#b06a42", "#6f7678"][i]} metalness={0.5} roughness={0.4} /></mesh><Papan pos={[0, 0.02, 0.03]} uk={[0.03, 0.2, 0.02]} m={kayu} /></group>)}
    <Jam pos={[-0.95, 2.6, -2.0]} jam={jam} />
    {/* Kulkas */}
    <group position={[kx, 0, kz]}><Papan pos={[0, 0.9, -0.36]} uk={[0.86, 1.8, 0.06]} warna="#bcd6d2" />{[-0.41, 0.41].map((x) => <Papan key={x} pos={[x, 0.9, 0]} uk={[0.05, 1.8, 0.72]} warna="#bcd6d2" />)}{[0.05, 0.62, 1.12, 1.77].map((y) => <Papan key={y} pos={[0, y, 0]} uk={[0.8, 0.05, 0.7]} warna="#e4f0ec" />)}{isiKulkas > 0 && [[-0.18, 0.65], [0.2, 0.65], [-0.18, 1.15], [0.2, 1.15], [-0.18, 0.82], [0.2, 0.82]].slice(0, Math.floor(isiKulkas)).map(([x, y], i) => <Wadah key={i} pos={[x, y, 0.1]} s={0.92} />)}
      <group position={[-0.43, 0.9, 0.37]} rotation={[0, -1.95 * pintuKulkas, 0]}><Papan pos={[0.43, 0, 0.03]} uk={[0.86, 1.8, 0.07]} warna="#a9cbc6" /><Papan pos={[0.74, 0.1, 0.09]} uk={[0.04, 0.5, 0.05]} warna="#f3f0e4" /></group>{pintuKulkas > 0.1 && <pointLight color="#dff4ff" intensity={2.2 * pintuKulkas} distance={3} position={[0, 1.5, 0.5]} />}<Bayang x={0} z={0} l={1.2} d={1} /></group>
    <Meja pos={[0, 0, 0]} l={2.3} warna="#7d9a5b" />
    {/* Lampu gantung */}
    <mesh position={[0, 2.95, 0.1]}><cylinderGeometry args={[0.008, 0.008, 0.9, 6]} /><meshStandardMaterial color="#2a2220" /></mesh><mesh position={[0, 2.5, 0.1]} castShadow={false}><coneGeometry args={[0.27, 0.2, 28, 1, true]} /><meshStandardMaterial color="#3f7f6c" side={THREE.DoubleSide} roughness={0.5} /></mesh><mesh position={[0, 2.42, 0.1]}><sphereGeometry args={[0.075, 16, 12]} /><meshBasicMaterial color={lampu > 0.5 ? "#fff0c0" : "#8c8470"} toneMapped={false} /></mesh>
    {lampu > 0 && <><pointLight color="#ffc67a" intensity={16 * lampu} distance={11} decay={1.7} position={[0, 2.25, 0.9]} /><pointLight color="#ffb56a" intensity={6 * lampu} distance={12} decay={1.4} position={[0, 2.0, 4]} /></>}
  </>;
};

export type Kuman = { pos: V3; s: number; putar?: number; mati?: number };
/** Rombongan bakteri kartun: badan kapsul hijau, dua mata, dan senyum. Mati = pucat dan rebah. */
export const Rombongan: React.FC<{ isi: Kuman[]; f: number; warna?: string }> = ({ isi, f, warna = "#7cc04a" }) => {
  const badan = useRef<THREE.InstancedMesh>(null), putih = useRef<THREE.InstancedMesh>(null), hitam = useRef<THREE.InstancedMesh>(null), mulut = useRef<THREE.InstancedMesh>(null), N = isi.length, g = useMemo(() => ({ b: new THREE.CapsuleGeometry(0.3, 0.42, 8, 20), m: new THREE.SphereGeometry(0.1, 14, 10), h: new THREE.SphereGeometry(0.052, 10, 8), s: new THREE.TorusGeometry(0.075, 0.018, 6, 14, Math.PI) }), []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Object3D(), w = new THREE.Color(), hidup = new THREE.Color(warna), abu = new THREE.Color("#8d8a70"); o.add(c);
    const taruh = (r: THREE.InstancedMesh | null, i: number, x: number, y: number, z: number, sy = 1, rz = 0) => { c.position.set(x, y, z); c.scale.set(1, sy, 1); c.rotation.set(0, 0, rz); o.updateMatrixWorld(true); r?.setMatrixAt(i, c.matrixWorld); };
    isi.forEach((k, i) => {
      const m = k.mati ?? 0, l = Math.abs(Math.sin(f / 5 + i * 1.7)) * (1 - m); o.position.set(k.pos[0], k.pos[1] + k.s * (0.5 + 0.13 * l - 0.2 * m), k.pos[2]); o.rotation.set(0, k.putar ?? 0, 0.12 * Math.sin(f / 7 + i * 2.1) * (1 - m) + 1.45 * m); o.scale.set(k.s * (1.05 - 0.07 * l), k.s * (0.95 + 0.1 * l), k.s);
      taruh(badan.current, i, 0, 0, 0); badan.current?.setColorAt(i, w.copy(hidup).offsetHSL((acak(i * 7) - 0.5) * 0.06, 0, (acak(i * 3) - 0.5) * 0.08).lerp(abu, m));
      const kedip = (f + i * 23) % 80 < 4 || m > 0.5 ? 0.12 : 1;
      [-0.11, 0.11].forEach((x, j) => { taruh(putih.current, i * 2 + j, x, 0.2, 0.25, kedip); taruh(hitam.current, i * 2 + j, x + 0.012, 0.2, 0.325, kedip); }); taruh(mulut.current, i, 0, 0.055, 0.295, 1, m > 0.5 ? 0 : Math.PI);
    });
    for (const r of [badan, putih, hitam, mulut]) if (r.current) { r.current.instanceMatrix.needsUpdate = true; if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true; r.current.frustumCulled = false; }
  });
  if (!N) return null;
  return <React.Fragment key={N}><instancedMesh ref={badan} args={[g.b, undefined, N]} castShadow receiveShadow><meshStandardMaterial roughness={0.35} /></instancedMesh><instancedMesh ref={putih} args={[g.m, undefined, N * 2]}><meshStandardMaterial color="#fffdf5" roughness={0.3} /></instancedMesh><instancedMesh ref={hitam} args={[g.h, undefined, N * 2]}><meshBasicMaterial color="#17110f" /></instancedMesh><instancedMesh ref={mulut} args={[g.s, undefined, N]}><meshBasicMaterial color="#17110f" /></instancedMesh></React.Fragment>;
};
/** Racun: tetes ungu berkacamata hitam yang tidak terganggu panas. */
export const Racun: React.FC<{ pos: V3; s: number; f: number; i: number }> = ({ pos, s, f, i }) => { const g = useMemo(() => new THREE.LatheGeometry([[0, -0.3], [0.17, -0.26], [0.28, -0.12], [0.3, 0.02], [0.22, 0.2], [0.1, 0.38], [0, 0.56]].map(([a, b]) => new THREE.Vector2(a, b)), 30), []); return s < 0.02 ? null : <group position={[pos[0], pos[1] + s * (0.3 + 0.03 * Math.sin(f / 9 + i)), pos[2]]} rotation={[0, 0, 0.07 * Math.sin(f / 11 + i * 2)]} scale={s}><mesh geometry={g} castShadow><meshStandardMaterial color="#8a4bc0" roughness={0.2} /></mesh>{[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.04, 0.265]} rotation={[0, x * 2.6, 0]}><boxGeometry args={[0.16, 0.1, 0.03]} /><meshStandardMaterial color="#120d14" roughness={0.12} /></mesh>)}<mesh position={[0, 0.07, 0.29]}><boxGeometry args={[0.1, 0.02, 0.02]} /><meshStandardMaterial color="#120d14" /></mesh><mesh position={[0.02, -0.1, 0.262]} rotation={[0.3, 0, Math.PI]}><torusGeometry args={[0.06, 0.014, 6, 14, Math.PI * 0.8]} /><meshBasicMaterial color="#1d1024" /></mesh></group>; };
/** Permukaan rendang sebagai daratan; `panas` 0..1 menyalakan api dan uap di sekitarnya. */
export const DuniaMikro: React.FC<{ panas: number }> = ({ panas }) => {
  const f = useCurrentFrame(), kuah = useLukis("#8a4519", ["#6d3210", "#b06224", "#d08a3a"], 71, { ulang: [7, 7], bintik: 900, kasar: 0.35 }), daging = useLukis("#5d2f18", ["#3f1d0e", "#82492a"], 72, { bintik: 500, kasar: 0.6 });
  const batu = useMemo(() => Array.from({ length: 34 }, (_, i) => { const a = acak(i * 3) * 6.283, q = 4.6 + acak(i * 5) * 13; return { p: [Math.cos(a) * q, 0.1, Math.sin(a) * q - 3] as V3, s: 0.7 + acak(i * 7) * 1.3, r: acak(i * 11) * 6 }; }).filter((b) => b.p[2] < 1.5), []);
  const gradasi = useMemo(() => { const g = new THREE.SphereGeometry(60, 24, 16), c: number[] = [], a = new THREE.Color("#5a2a12"), b = new THREE.Color("#e8a558"), w = new THREE.Color(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { w.copy(b).lerp(a, Math.min(1, Math.max(0, p.getY(i) / 34))); c.push(w.r, w.g, w.b); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; }, []);
  return <>
    <mesh geometry={gradasi}><meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} color={new THREE.Color(1, 1 - 0.3 * panas, 1 - 0.55 * panas)} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={kuah} receiveShadow><planeGeometry args={[90, 90]} /></mesh>
    {batu.map((b, i) => <mesh key={i} position={b.p} rotation={[b.r, b.r * 2, 0]} scale={[b.s * 1.4, b.s * 0.75, b.s]} material={daging} castShadow receiveShadow><dodecahedronGeometry args={[1, 2]} /></mesh>)}
    {Array.from({ length: 26 }, (_, i) => { const q = (f / (panas > 0.3 ? 16 : 40) + acak(i * 9)) % 1; return <mesh key={i} position={[(acak(i * 3) - 0.5) * 13, 0.02, 1 - acak(i * 5) * 10]} scale={(0.1 + 0.16 * acak(i)) * Math.sin(q * Math.PI)}><sphereGeometry args={[1, 16, 10]} /><meshPhysicalMaterial color="#e8a04a" roughness={0.1} transparent opacity={0.75} /></mesh>; })}
    {panas > 0.02 && Array.from({ length: 30 }, (_, i) => { const q = (f / 24 + acak(i * 7)) % 1; return <mesh key={i} position={[(acak(i * 13) - 0.5) * 14, q * 4, 0.5 - acak(i * 17) * 9]} scale={(0.12 + 0.4 * q) * panas}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#ffd9a8" transparent opacity={0.2 * Math.sin(q * Math.PI) * panas} depthWrite={false} /></mesh>; })}
  </>;
};
