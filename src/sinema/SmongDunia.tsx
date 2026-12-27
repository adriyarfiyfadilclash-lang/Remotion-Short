// Kampung pantai di Simeulue, bukitnya, dan kamar Nenek pada malam hari. Laut ada di -Z, bukit di belakang penonton. Penonton melihat dari +Z.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { warna as keWarna, useCahaya } from "../LightingSystem";
import { tanah } from "./smongTempat";
import { V3, acak } from "./kampung/bahan";
import { Kelapa, Pisang } from "./kampung/tanaman";
import { Papan, useKayu } from "./PantaiDunia";
import { Bayang, Pohon, RumputTepi, useLukis } from "./lukisan";

export const BUKIT: V3 = [0, 9.5, 27];
const RumahPanggung: React.FC<{ pos: V3; arah?: number; cat: string; benih: number; miring?: number }> = ({ pos, arah = 0, cat, benih, miring = 0 }) => {
  const papan = useKayu(cat, "#4a321e", benih), tiang = useKayu("#7d5c3c", "#3b2716", benih + 1), daun = useLukis("#8d7446", ["#6a5530", "#b39a62"], benih + 2, { ulang: [4, 2], bintik: 200, garis: (c) => { c.strokeStyle = "rgba(60,42,20,.6)"; for (let i = 0; i < 90; i++) { c.lineWidth = 2 + acak(i) * 3; const x = acak(i * 3) * 512; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (acak(i * 5) - 0.5) * 30, 512); c.stroke(); } } });
  return <group position={pos} rotation={[miring * 0.12, arah, miring * 0.3]}>
    {[-1.7, 0, 1.7].flatMap((x) => [-1.3, 1.3].map((z) => <Papan key={`${x}${z}`} pos={[x, 0.55, z]} uk={[0.16, 1.2, 0.16]} m={tiang} />))}
    <Papan pos={[0, 1.15, 0.25]} uk={[4.1, 0.12, 3.6]} m={tiang} /><Papan pos={[0, 2.1, -0.4]} uk={[3.7, 1.8, 2.2]} m={papan} />
    {[-1.1, 1.1].map((x) => <group key={x} position={[x, 2.2, 0.72]}><mesh><boxGeometry args={[0.75, 0.8, 0.04]} /><meshStandardMaterial color="#3a3a36" roughness={0.5} /></mesh><Papan pos={[-0.55, 0, 0.05]} rot={[0, 0.5, 0]} uk={[0.38, 0.84, 0.05]} m={tiang} /><Papan pos={[0.55, 0, 0.05]} rot={[0, -0.5, 0]} uk={[0.38, 0.84, 0.05]} m={tiang} /></group>)}<Papan pos={[0, 1.95, 0.72]} uk={[0.8, 1.5, 0.05]} m={tiang} />
    {[-1, 1].map((s) => <mesh key={s} position={[0, 3.45, s * 1.05]} rotation={[s * 0.72, 0, 0]} material={daun} castShadow receiveShadow><boxGeometry args={[4.7, 0.16, 2.9]} /></mesh>)}
    {[0, 1, 2, 3].map((i) => <Papan key={i} pos={[0, 0.25 + i * 0.27, 2.75 - i * 0.22]} uk={[0.9, 0.06, 0.24]} m={tiang} />)}
    <Bayang x={0} z={0} l={5} d={4.4} k={0.7} />
  </group>;
};
const Perahu: React.FC<{ pos: V3; rot?: V3; warna: string }> = ({ pos, rot = [0, 0, 0], warna }) => { const g = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-1.6, 0.55); s.quadraticCurveTo(-1.1, 0, 0, 0); s.quadraticCurveTo(1.1, 0, 1.6, 0.55); s.lineTo(1.3, 0.5); s.quadraticCurveTo(0, 0.36, -1.3, 0.5); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.1, bevelSegments: 3 }); }, []); return <group position={pos} rotation={rot}><mesh geometry={g} position={[0, 0, -0.3]} castShadow receiveShadow><meshStandardMaterial color={warna} roughness={0.6} /></mesh><mesh position={[0, 0.42, 0]}><boxGeometry args={[2.3, 0.03, 0.56]} /><meshStandardMaterial color="#6b4a2c" /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[0, 0.3, s * 1.1]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.05, 0.05, 2.6, 10]} /><meshStandardMaterial color="#d8cf9a" /></mesh>)}{[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 2.3, 8]} /><meshStandardMaterial color="#8a6a3c" /></mesh>)}</group>; };
/** Ikan yang menggelepar di pasir: badan pipih dengan ekor. */
const IkanDarat: React.FC<{ pos: V3; f: number; i: number }> = ({ pos, f, i }) => { const h = Math.max(0, Math.sin(f / 3.2 + i * 2.1)), s = 0.8 + 0.5 * acak(i * 5); return <group position={[pos[0], pos[1] + 0.06 + 0.14 * h, pos[2]]} rotation={[0.2, i * 1.3, 0.7 * h * (i % 2 ? 1 : -1)]} scale={s}><mesh scale={[1.7, 0.75, 0.4]} castShadow><sphereGeometry args={[0.13, 18, 12]} /><meshStandardMaterial color={["#8fb8c8", "#d8a24c", "#c8d0d0"][i % 3]} metalness={0.35} roughness={0.35} /></mesh><mesh position={[-0.27, 0, 0]} rotation={[0, 0, Math.PI / 4]} castShadow><boxGeometry args={[0.13, 0.13, 0.02]} /><meshStandardMaterial color="#6f98a8" /></mesh><mesh position={[0.15, 0.03, 0.045]}><sphereGeometry args={[0.018, 8, 6]} /><meshBasicMaterial color="#17110f" /></mesh></group>; };
export const Ember: React.FC<{ pos: V3; rot?: V3 }> = ({ pos, rot }) => <group position={pos} rotation={rot}><mesh position={[0, 0.15, 0]} castShadow><cylinderGeometry args={[0.18, 0.13, 0.3, 24, 1, true]} /><meshStandardMaterial color="#d8573c" roughness={0.5} side={THREE.DoubleSide} /></mesh><mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.13, 0.13, 0.02, 20]} /><meshStandardMaterial color="#b8402c" /></mesh><mesh position={[0, 0.3, 0]}><torusGeometry args={[0.17, 0.01, 6, 22, Math.PI]} /><meshStandardMaterial color="#cfcabd" /></mesh></group>;
/** `laut` = tinggi muka laut (0 = biasa, -1 = surut jauh, 1 = menggenangi kampung); `ombak` = letak z puncak gelombang besar, `tinggi`nya. */
export const PulauDunia: React.FC<{ laut?: number; ombak?: number; tinggi?: number; lama?: boolean; ikan?: number; rusak?: number }> = ({ laut = 0, ombak, tinggi = 0, lama, ikan = 0, rusak = 0 }) => {
  const k = useCahaya(), f = useCurrentFrame(), t = f / 30;
  const pasir = useLukis("#d9bf8c", ["#c2a36c", "#ecd9ae", "#b8a074"], 91, { ulang: [26, 26], bintik: 2600 }), rumputTanah = useLukis("#8f9a52", ["#6f7f3c", "#b0b06a", "#a08a58"], 92, { ulang: [16, 16], bintik: 2400 });
  const geo = useMemo(() => { const bikin = (z0: number, z1: number) => { const g = new THREE.PlaneGeometry(150, z1 - z0, 60, Math.round((z1 - z0) * 1.2)); g.rotateX(-Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, tanah(p.getX(i), p.getZ(i))); g.computeVertexNormals(); return g; }; return { pantai: bikin(-85, 0), darat: bikin(-3.2, 60) }; }, []);
  const muka = laut < 0 ? -0.32 + 1.75 * laut : -0.32 + 3.1 * laut, R = useRef<THREE.Mesh>(null);
  const bahanAir = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.93 }), []);
  const air = useMemo(() => { const g = new THREE.PlaneGeometry(170, 150, 110, 210); g.rotateX(-Math.PI / 2); g.translate(0, 0, -55); g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g; }, []);
  useLayoutEffect(() => {
    const p = air.attributes.position, c = air.attributes.color, dalam = new THREE.Color("#2f7f92"), dangkal = new THREE.Color("#7cc7bf"), busa = new THREE.Color("#f7faf4"), keruh = new THREE.Color("#7a7a5c"), w = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), d = ombak === undefined ? 99 : z - ombak - 1.6 * Math.sin(x * 0.11 + 1) - 0.8 * Math.sin(x * 0.31), g = tanah(x, z);
      const h = ombak === undefined ? 0 : tinggi * (d > 0 ? Math.exp(-((d / 2.2) ** 2)) : 0.55 + 0.45 * Math.exp(-((d / 9) ** 2)));
      const y = muka + h + 0.06 * Math.sin(x * 0.5 + t * 1.5) * Math.cos(z * 0.45 + t * 1.2) + 0.05 * Math.sin(z * 0.9 + t * 1.9 + x * 0.12);
      p.setY(i, y); const kedalaman = y - g;
      w.copy(dangkal).lerp(dalam, Math.min(1, Math.max(0, kedalaman / 1.6))); w.lerp(keruh, Math.max(tinggi > 0.1 ? 0.25 + 0.3 * Math.min(1, h / 3) : 0, laut > 0.05 ? 0.62 : 0));
      const b = Math.max(kedalaman < 0.16 ? 1 - Math.max(0, kedalaman) / 0.16 : 0, tinggi > 0.1 && Math.abs(d - 0.7) < 1.5 ? 0.95 - 0.35 * Math.abs(d - 0.7) + 0.3 * Math.sin(x * 3 + z * 5 + t * 6) : 0, 0.55 * Math.max(0, Math.sin(z * 0.62 - t * 1.1 + 0.6 * Math.sin(x * 0.2)) - 0.86) * 7 * (kedalaman < 1.4 ? 1 : 0.35)); w.lerp(busa, Math.min(1, Math.max(0, b)));
      c.setXYZ(i, w.r, w.g, w.b);
    }
    p.needsUpdate = c.needsUpdate = true; air.computeVertexNormals(); if (R.current) R.current.frustumCulled = false;
  });
  const rumput = useMemo(() => Array.from({ length: 190 }, (_, i): V3 => { const x = -18 + acak(i * 3) * 36, z = -3 + acak(i * 7) * 13; return [x, tanah(x, z), z]; }).filter(([x, , z]) => !(Math.abs(x) < 7 && z > -0.5 && z < 5)), []);
  const W = ["#b98a5a", "#7f9a8c", "#c9a36a", "#a9785a"];
  return <>
    <mesh geometry={geo.pantai} material={pasir} receiveShadow /><mesh geometry={geo.darat} material={rumputTanah} position={[0, 0.012, 0]} receiveShadow />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.6]} material={pasir} receiveShadow><planeGeometry args={[70, 3.4]} /></mesh>
    <mesh ref={R} geometry={air} material={bahanAir} receiveShadow />
    {([[-7.4, -2.6, 0.15], [-1.6, -3.4, -0.06], [4.6, -2.9, 0.1], [10.6, -2.4, -0.15], [-13.6, -3.2, 0.2], [16.5, -3.6, -0.2]] as V3[]).map(([x, z, a], i) => (rusak > 0.5 && i % 2 ? null : <RumahPanggung key={i} pos={[x, 0, z]} arah={a} cat={lama ? "#8a6c48" : W[i % 4]} benih={41 + i} miring={rusak * (i % 3 ? 0.8 : -0.4)} />))}
    {([[-5.4, -11, 0.5, "#d8a03c"], [2.2, -12.4, -0.3, "#c8553d"], [8.4, -10.6, 0.25, "#3f88a0"]] as [number, number, number, string][]).map(([x, z, a, w], i) => { const y = Math.max(tanah(x, z), muka - 0.08), kandas = tanah(x, z) > muka - 0.1; return <Perahu key={i} pos={[x, y + (kandas ? 0 : 0.04 * Math.sin(t * 1.6 + i)), z]} rot={[kandas ? 0.28 : 0.05 * Math.sin(t + i), a, 0.03 * Math.sin(t * 1.3 + i)]} warna={w} />; })}
    {ikan > 0 && Array.from({ length: 26 }, (_, i) => { const x = -5 + acak(i * 3) * 11, z = -8.5 - acak(i * 7) * 9; return i / 26 < ikan ? <IkanDarat key={i} pos={[x, tanah(x, z), z]} f={f} i={i} /> : null; })}
    {/* Karang dan rumput laut yang tersingkap */}
    {Array.from({ length: 26 }, (_, i) => { const x = -15 + acak(i * 11) * 30, z = -16 - acak(i * 13) * 20, s = 0.3 + acak(i * 17) * 0.6; return <mesh key={i} position={[x, tanah(x, z), z]} rotation={[i, i * 2, 0]} scale={[s * 1.3, s * 0.6, s]} castShadow receiveShadow><dodecahedronGeometry args={[1, 1]} /><meshStandardMaterial color={["#7d6f5c", "#8a5f58", "#5f7358"][i % 3]} roughness={0.95} /></mesh>; })}
    <Kelapa pos={[-4.6, 0, -5.2]} tinggi={6.6} benih={1} /><Kelapa pos={[-0.9, 0, -5.9]} tinggi={7.4} benih={2} /><Kelapa pos={[7.7, 0, -5.4]} tinggi={6.8} benih={3} /><Kelapa pos={[-10.8, 0, -5.6]} tinggi={7.6} benih={4} /><Kelapa pos={[13.6, 0, -5.8]} tinggi={7} benih={5} />
    {!lama && <><Pisang pos={[-4.4, 0, -1.4]} s={0.95} benih={3} /><Pisang pos={[7.6, 0, -1.6]} s={1} benih={6} /></>}<Pohon pos={[-10.5, 0, 0]} s={0.95} benih={41} /><Pohon pos={[13, 0, 0.4]} s={1.05} benih={42} />
    <Pohon pos={[-8, tanah(0, 23), 23]} s={1.2} benih={43} /><Pohon pos={[9, tanah(0, 24), 24]} s={1.25} benih={44} /><Pohon pos={[-12.5, tanah(0, 18), 18]} s={1.1} benih={45} /><Pohon pos={[13.5, tanah(0, 19), 19]} s={1.15} benih={46} />
    <RumputTepi titik={rumput} />
    <fog attach="fog" args={["#fff", 40, 150]} color={keWarna(k.ufuk)} />
  </>;
};
/** Hiasan puncak bukit; dunia pulau digeser turun supaya puncaknya jadi y = 0. */
export const DariBukit: React.FC<{ children: React.ReactNode }> = ({ children }) => { const batu = useLukis("#8a8474", ["#6a6556", "#b0aa96", "#6f7a4c"], 96, { bintik: 600 }), r = useMemo(() => Array.from({ length: 70 }, (_, i): V3 => [-7 + acak(i * 3) * 14, 0, -3.2 + acak(i * 7) * 6.5]).filter(([, , z]) => z < -1.6 || z > 1.8), []); return <><group position={[-BUKIT[0], -BUKIT[1], -BUKIT[2]]}>{children}</group><RumputTepi titik={r} />{([[-3.8, -1.7, 0.5], [3.9, -1.5, 0.62], [5.2, 0.8, 0.4], [-5.4, 0.6, 0.45]] as V3[]).map(([x, z, s], i) => <mesh key={i} position={[x, 0.1, z]} rotation={[0, i, 0]} scale={[s * 1.4, s * 0.8, s]} material={batu} castShadow receiveShadow><dodecahedronGeometry args={[1, 1]} /></mesh>)}</>; };

/** Ayunan kain yang digantung dari balok; `ayun` = simpangan sekarang. */
export const Ayunan: React.FC<{ pos: V3; ayun: number; warna: string }> = ({ pos, ayun, warna }) => {
  const kain = useMemo(() => { const g = new THREE.SphereGeometry(0.42, 36, 20, 0, 6.2832, Math.PI * 0.46, Math.PI * 0.54); g.scale(1.45, 0.95, 0.72); return g; }, []), m = useLukis(warna, ["#ffffff", "#7a3a2c"], 97, { ulang: [5, 2], bintik: 40, garis: (c) => { c.strokeStyle = "rgba(255,240,205,.65)"; c.lineWidth = 16; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 128 + 40, 0); c.lineTo(i * 128 + 40, 512); c.moveTo(0, i * 128 + 40); c.lineTo(512, i * 128 + 40); c.stroke(); } } });
  useMemo(() => { m.side = THREE.DoubleSide; }, [m]);
  return <group position={[pos[0], pos[1] + 2.0, pos[2]]} rotation={[0, 0, ayun]}>
    {[-1, 1].flatMap((s) => [-0.14, 0.14].map((z) => { const a = new THREE.Vector3(0, 0, 0), b = new THREE.Vector3(s * 0.58, -1.12, z), d = b.clone().sub(a); return <mesh key={`${s}${z}`} position={b.clone().multiplyScalar(0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())} castShadow><cylinderGeometry args={[0.014, 0.03, d.length(), 8]} /><meshStandardMaterial color={warna} roughness={0.9} /></mesh>; }))}
    <mesh geometry={kain} material={m} position={[0, -1.12, 0]} castShadow receiveShadow />
    {/* Bayi terbungkus */}
    <mesh position={[0.05, -1.17, 0]} scale={[1.5, 0.75, 0.9]}><sphereGeometry args={[0.22, 22, 14]} /><meshStandardMaterial color="#f3e2bd" roughness={0.95} /></mesh><mesh position={[-0.34, -1.02, 0.06]} castShadow><sphereGeometry args={[0.15, 24, 16]} /><meshStandardMaterial color="#fffdf8" roughness={0.6} /></mesh>{[-0.4, -0.29].map((x) => <mesh key={x} position={[x, -1.0, 0.2]}><boxGeometry args={[0.045, 0.012, 0.01]} /><meshBasicMaterial color="#17110f" /></mesh>)}
  </group>;
};
export const KamarNenek: React.FC<{ ayun: number; banyak?: boolean }> = ({ ayun, banyak }) => {
  const f = useCurrentFrame(), t = f / 30, dinding = useKayu("#a58a66", "#5c4630", 61), lantai = useKayu("#8d633c", "#43290f", 62), balok = useKayu("#6e4b2c", "#2f1c0e", 63), tikar = useLukis("#c9a45c", ["#a8803c", "#e0c284"], 98, { ulang: [2, 1.4], bintik: 200, garis: (c) => { c.strokeStyle = "rgba(150,60,50,.75)"; c.lineWidth = 18; c.strokeRect(30, 30, 452, 452); c.strokeRect(80, 80, 352, 352); } });
  const L = banyak ? 9 : 4.6, k = 1 + 0.07 * Math.sin(t * 9) + 0.05 * Math.sin(t * 23);
  return <>
    <Papan pos={[0, -0.05, 1]} uk={[L * 2, 0.1, 9]} m={lantai} />
    {Array.from({ length: Math.round(L * 2 / 0.42) }, (_, i) => { const x = -L + 0.21 + i * 0.42, j = [0.95, 1.5].some((q) => Math.abs(x - 1.25 * 1) < q * 0.7); return j && !banyak ? <React.Fragment key={i}><Papan pos={[x, 0.55, -1.9]} uk={[0.4, 1.1, 0.06]} m={dinding} /><Papan pos={[x, 4.15, -1.9]} uk={[0.4, 3.8, 0.06]} m={dinding} /></React.Fragment> : <Papan key={i} pos={[x, 3, -1.9 - 0.02 * (i % 2)]} uk={[0.4, 6.1, 0.06]} m={dinding} />; })}
    {!banyak && <><mesh position={[1.4, 1.7, -14]}><planeGeometry args={[26, 12]} /><meshBasicMaterial color="#1b3050" fog={false} /></mesh><mesh position={[2.35, 2.6, -13.8]}><circleGeometry args={[0.75, 36]} /><meshBasicMaterial color="#fff3cf" toneMapped={false} fog={false} /></mesh>{Array.from({ length: 30 }, (_, i) => <mesh key={i} position={[-4 + acak(i * 3) * 11, 0.6 + acak(i * 5) * 5, -13.9]}><circleGeometry args={[0.02 + acak(i) * 0.03, 8]} /><meshBasicMaterial color="#dfe8ff" toneMapped={false} fog={false} /></mesh>)}<mesh position={[1.4, -0.9, -13.7]}><planeGeometry args={[26, 3.6]} /><meshBasicMaterial color="#2a5570" fog={false} /></mesh>{Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[2.3 + (acak(i) - 0.5) * 1.3, 0.6 - i * 0.12, -13.6]}><planeGeometry args={[0.7 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7)), 0.04]} /><meshBasicMaterial color="#ffeeb8" transparent opacity={0.7} fog={false} /></mesh>)}
      <Papan pos={[1.25, 1.12, -1.84]} uk={[2.2, 0.09, 0.16]} m={balok} /><Papan pos={[1.25, 2.24, -1.84]} uk={[2.2, 0.09, 0.14]} m={balok} />{[0.2, 1.25, 2.3].map((x) => <Papan key={x} pos={[x, 1.68, -1.84]} uk={[0.07, 1.1, 0.1]} m={balok} />)}</>}
    {[-1, 1].map((s) => <Papan key={s} pos={[s * L, 2, 1]} uk={[0.08, 8, 6]} m={dinding} />)}
    <Papan pos={[0, 3.35, 0]} uk={[L * 2, 0.18, 0.18]} m={balok} />
    {(banyak ? [-4.4, 0, 4.4] : [-0.45]).map((x, i) => <React.Fragment key={x}><mesh rotation={[-Math.PI / 2, 0, 0]} position={[x + 0.3, 0.012, 0.7]} material={tikar} receiveShadow><planeGeometry args={[3.2, 2.2]} /></mesh><Papan pos={[x, 2.68, 0]} uk={[0.03, 1.3, 0.03]} m={balok} /><Ayunan pos={[x, 0, 0]} ayun={ayun * (i % 2 ? -1 : 1)} warna={["#b8553f", "#4f7f8c", "#c79a3c"][i]} />
      <group position={[x + (banyak ? 1.6 : -2.05), 1.72, -1.62]}><Papan pos={[0, -0.12, 0]} uk={[0.5, 0.05, 0.36]} m={balok} /><mesh castShadow={false}><cylinderGeometry args={[0.07, 0.1, 0.16, 18]} /><meshStandardMaterial color="#c89a4c" metalness={0.5} roughness={0.35} /></mesh><mesh position={[0, 0.17, 0]}><sphereGeometry args={[0.09, 18, 14]} /><meshPhysicalMaterial color="#fff0cf" transparent opacity={0.35} roughness={0.05} /></mesh><mesh position={[0, 0.16, 0]} scale={[1, 1.8 * k, 1]}><sphereGeometry args={[0.034, 12, 10]} /><meshBasicMaterial color="#ffd36a" toneMapped={false} /></mesh><pointLight color="#ffc98c" intensity={8 * k} distance={8} decay={1.5} position={[0.1, 0.3, 0.7]} /></group></React.Fragment>)}
    {!banyak && <><mesh position={[-3.3, 0.35, -1.2]} castShadow receiveShadow><boxGeometry args={[1.1, 0.7, 0.7]} /><meshStandardMaterial color="#8a5a34" roughness={0.8} /></mesh><mesh position={[-3.3, 0.88, -1.2]} castShadow><cylinderGeometry args={[0.16, 0.12, 0.34, 20]} /><meshStandardMaterial color="#a8623c" roughness={0.8} /></mesh>{[0, 1, 2].map((i) => <mesh key={i} position={[3.2, 0.12 + i * 0.16, -1.1]} castShadow><boxGeometry args={[1.0, 0.15, 0.7]} /><meshStandardMaterial color={["#b8553f", "#e8d8b0", "#4f7f8c"][i]} roughness={0.95} /></mesh>)}</>}
    <pointLight color="#ffe0bd" intensity={9} distance={13} decay={1.4} position={[0.4, 2.7, 3.6]} />
  </>;
};
