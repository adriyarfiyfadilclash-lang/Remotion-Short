// Jalan kampung di bawah jembatan kereta dan truk Bang Jupri. Jalan searah sumbu X; jembatan melintang di x = 0.
import React, { useMemo } from "react";
import * as THREE from "three";
import { warna as keWarna, useCahaya } from "../LightingSystem";
import { Kabel, V3, acak } from "./kampung/bahan";
import { Kelapa, Pisang } from "./kampung/tanaman";
import { HURUF, Papan, tulisan, useKayu } from "./PantaiDunia";
import { Bayang, Pohon, RumahLukis, RumputTepi, useLukis } from "./lukisan";

/** Tinggi bawah jembatan (m), tinggi atap truk dengan ban penuh, dan turunnya badan saat ban kempis. */
export const BAWAH_JEMBATAN = 3, TINGGI_TRUK = 3.035, TURUN = 0.085;
const R = 0.46;

const Roda: React.FC<{ pos: V3; putar: number; kempis: number }> = ({ pos, putar, kempis }) => {
  const g = useMemo(() => { const q = new THREE.CylinderGeometry(R, R, 0.3, 48, 1); q.rotateX(Math.PI / 2); return q; }, []);
  // Ban kempis: bagian bawahnya rata di tanah dan melebar, pelek ikut turun
  const ban = useMemo(() => { const q = g.clone(), p = q.attributes.position, y0 = -R + TURUN * kempis; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < y0) p.setY(i, y0); const b = Math.exp(-(((y + R) / 0.16) ** 2)) * kempis; p.setX(i, p.getX(i) * (1 + 0.12 * b)); p.setZ(i, p.getZ(i) * (1 + 0.4 * b)); } q.computeVertexNormals(); return q; }, [g, kempis]);
  return <group position={[pos[0], R - TURUN * kempis, pos[2]]}>
    <mesh geometry={ban} castShadow receiveShadow><meshStandardMaterial color="#2a2726" roughness={0.9} /></mesh>
    <group rotation={[0, 0, putar]}>{[-1, 1].map((s) => <group key={s} position={[0, 0, s * 0.155]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.25, 0.25, 0.03, 28]} /><meshStandardMaterial color="#d8cdb6" roughness={0.5} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.11, 0.09, 18]} /><meshStandardMaterial color="#a4452f" roughness={0.5} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[Math.cos(i * 1.047) * 0.17, Math.sin(i * 1.047) * 0.17, s * 0.018]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.03, 8]} /><meshStandardMaterial color="#5e5850" roughness={0.5} /></mesh>)}
    </group>)}</group>
  </group>;
};
/** `x` = tepi depan boks (yang terjepit). Kabin di depannya, menghadap +X. */
export const Truk: React.FC<{ x: number; z?: number; kempis?: number; guncang?: number }> = ({ x, z = 0, kempis = 0, guncang = 0 }) => {
  const kayu = useKayu("#b5763f", "#5e3214", 12), biru = useLukis("#3f7288", ["#2c5468", "#6c9aa8"], 4, { bintik: 260, besar: 12, kasar: 0.5 }), rangka = useKayu("#4b4541", "#262220", 2), terpal = useLukis("#c9a25a", ["#9a7636", "#e2c585"], 9, { bintik: 300 });
  const bak = useMemo(() => tulisan(1024, 512, "#a4452f", (c) => { c.fillStyle = "#f0d9a0"; c.fillRect(0, 0, 1024, 34); c.fillRect(0, 478, 1024, 34); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#3f7288" : "#e0a63c"; c.beginPath(); c.moveTo(i * 64, 478); c.lineTo(i * 64 + 32, 420); c.lineTo(i * 64 + 64, 478); c.fill(); } c.fillStyle = "#fff3d2"; c.font = HURUF.replace("%", "150"); c.fillText("DOA IBU", 512, 210); c.font = HURUF.replace("%", "64"); c.fillStyle = "#f0c65a"; c.fillText("pelan asal sampai", 512, 335); }), []);
  const belakang = useMemo(() => tulisan(512, 512, "#a4452f", (c) => { c.strokeStyle = "#f0d9a0"; c.lineWidth = 22; c.strokeRect(24, 24, 464, 464); c.beginPath(); c.moveTo(256, 24); c.lineTo(256, 488); c.stroke(); c.fillStyle = "#fff3d2"; c.font = HURUF.replace("%", "78"); c.fillText("AWAS", 140, 200); c.fillText("REM", 372, 200); c.font = HURUF.replace("%", "44"); c.fillText("jaga jarak", 140, 290); c.fillText("mendadak", 372, 290); }), []);
  const P = 4.3, L = 2.05, B = TINGGI_TRUK, dasar = 1.02;
  return <group position={[x, 0, z]}>
    {[1.0, -3.2].flatMap((a) => [-0.86, 0.86].map((b) => <Roda key={`${a}${b}`} pos={[a, 0, b]} putar={-x / R} kempis={kempis} />))}
    <group position={[0, -TURUN * kempis + 0.012 * guncang, 0]} rotation={[0, 0, 0.004 * guncang]}>
      <Papan pos={[-1.4, 0.86, 0]} uk={[6.1, 0.16, 0.9]} m={rangka} /><Papan pos={[-P / 2, dasar - 0.03, 0]} uk={[P, 0.12, L]} m={kayu} />
      {[-1, 1].map((s) => <mesh key={s} position={[-P / 2, (dasar + B) / 2, (s * L) / 2]} rotation={[0, s < 0 ? Math.PI : 0, 0]} castShadow receiveShadow><boxGeometry args={[P, B - dasar, 0.06]} /><meshStandardMaterial map={bak} roughness={0.7} /></mesh>)}
      <mesh position={[-P, (dasar + B) / 2, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow><boxGeometry args={[L, B - dasar, 0.07]} /><meshStandardMaterial map={belakang} roughness={0.7} /></mesh>
      <mesh position={[0, (dasar + B) / 2, 0]} material={terpal} castShadow><boxGeometry args={[0.06, B - dasar, L]} /></mesh>
      <mesh position={[-P / 2, B - 0.03, 0]} material={terpal} castShadow receiveShadow><boxGeometry args={[P + 0.06, 0.06, L + 0.08]} /></mesh>
      {[0, 0.62, 3.38, 4].map((i) => [-1, 1].map((s) => <Papan key={`${i}${s}`} pos={[-0.06 - i * 1.04, (dasar + B) / 2, s * (L / 2 + 0.05)]} uk={[0.09, B - dasar, 0.06]} m={kayu} />))}
      {/* Kabin; pintunya sedikit menonjol supaya sopir bisa melongok dari jendela */}
      <mesh position={[0.58, 1.17, 1.05]} material={biru} castShadow receiveShadow><boxGeometry args={[0.86, 1.06, 0.07]} /></mesh><Papan pos={[0.58, 1.72, 1.05]} uk={[0.88, 0.05, 0.09]} m={kayu} /><mesh position={[0.3, 1.38, 1.1]}><boxGeometry args={[0.18, 0.035, 0.03]} /><meshStandardMaterial color="#e9dfc8" roughness={0.35} /></mesh>
      <mesh position={[0.96, 1.22, 0]} material={biru} castShadow receiveShadow><boxGeometry args={[1.62, 0.95, 1.9]} /></mesh>
      <mesh position={[0.86, 2.02, 0]} material={biru} castShadow receiveShadow><boxGeometry args={[1.36, 0.16, 1.84]} /></mesh>
      {[[0.24, 0.93], [1.0, 0.93], [1.46, 0.93]].flatMap(([a, b]) => [-1, 1].map((s) => <mesh key={`${a}${s}`} position={[a, 1.84, s * (b - 0.05)]} material={biru} castShadow><boxGeometry args={[0.09, 0.4, 0.07]} /></mesh>))}
      <mesh position={[0.86, 1.83, 0]}><boxGeometry args={[1.26, 0.34, 1.74]} /><meshPhysicalMaterial color="#9cc3cd" roughness={0.12} transparent opacity={0.55} /></mesh>
      {[-1, 1].map((s) => <React.Fragment key={s}><mesh position={[1.79, 1.13, s * 0.66]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 0.06, 20]} /><meshStandardMaterial color="#fff2c4" roughness={0.2} /></mesh><mesh position={[0.62, 1.38, s * 0.96]}><boxGeometry args={[0.18, 0.035, 0.03]} /><meshStandardMaterial color="#e9dfc8" roughness={0.35} /></mesh><Papan pos={[1.0, 1.0, s * 0.955]} uk={[1.0, 0.09, 0.02]} m={kayu} /></React.Fragment>)}
      <Papan pos={[1.84, 0.82, 0]} uk={[0.14, 0.2, 2]} m={rangka} />
      {[-0.72, 0.72].map((b) => <mesh key={b} position={[-P - 0.05, 0.92, b]}><boxGeometry args={[0.04, 0.12, 0.26]} /><meshStandardMaterial color="#e2512f" roughness={0.3} /></mesh>)}
      <mesh position={[-P - 0.05, 0.92, 0]}><boxGeometry args={[0.03, 0.17, 0.5]} /><meshStandardMaterial color="#1f1d1d" roughness={0.6} /></mesh>
    </group>
    <Bayang x={-1.3} z={0} l={7} d={2.7} k={0.75} />
  </group>;
};
const Jembatan: React.FC = () => {
  const batu = useLukis("#a59a88", ["#7d7364", "#c9bea9", "#8a8f74"], 21, { bintik: 500, ulang: [1.2, 1.2], garis: (c) => { c.strokeStyle = "rgba(60,50,42,.55)"; c.lineWidth = 6; for (let y = 0; y < 6; y++) { const h = 512 / 6; c.beginPath(); c.moveTo(0, y * h); c.lineTo(512, y * h); c.stroke(); for (let x = 0; x < 4; x++) { c.beginPath(); c.moveTo(x * 128 + (y % 2) * 64, y * h); c.lineTo(x * 128 + (y % 2) * 64, (y + 1) * h); c.stroke(); } } } });
  const baja = useLukis("#6f7f78", ["#a0593a", "#50605a", "#8d9c92"], 31, { bintik: 900, kasar: 0.6, ulang: [4, 0.6] }), kayu = useKayu("#6a4f38", "#2e1f13", 14), tanah = useLukis("#7f8a4c", ["#5f6d38", "#a39a5c", "#8c7448"], 41, { ulang: [3, 2] });
  const belang = useMemo(() => tulisan(1024, 64, "#f0c23c", (c) => { c.fillStyle = "#25211e"; for (let i = -1; i < 18; i++) { c.beginPath(); c.moveTo(i * 64, 64); c.lineTo(i * 64 + 32, 64); c.lineTo(i * 64 + 64, 0); c.lineTo(i * 64 + 32, 0); c.fill(); } }), []);
  const rambu = useMemo(() => tulisan(512, 512, "#a59a88", (c) => { c.clearRect(0, 0, 512, 512); c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fillStyle = "#c9382a"; c.fill(); c.beginPath(); c.arc(256, 256, 195, 0, 7); c.fillStyle = "#fbf3e0"; c.fill(); c.fillStyle = "#1e1a18"; c.font = HURUF.replace("%", "190"); c.fillText("3 m", 256, 268); c.beginPath(); c.moveTo(216, 96); c.lineTo(296, 96); c.lineTo(256, 146); c.fill(); c.beginPath(); c.moveTo(216, 424); c.lineTo(296, 424); c.lineTo(256, 374); c.fill(); }), []);
  const H = BAWAH_JEMBATAN, lereng = useMemo(() => { const s = new THREE.Shape([new THREE.Vector2(-6.6, 0), new THREE.Vector2(-1.9, H + 0.62), new THREE.Vector2(1.9, H + 0.62), new THREE.Vector2(6.6, 0)]); return new THREE.ExtrudeGeometry(s, { depth: 40, bevelEnabled: false }); }, [H]);
  return <>
    {[-1, 1].map((s) => <React.Fragment key={s}>
      <mesh position={[0, H / 2, s * 3.6]} material={batu} castShadow receiveShadow><boxGeometry args={[3.5, H, 1.3]} /></mesh>
      <mesh position={[0, H + 0.08, s * 3.55]} material={batu} castShadow receiveShadow><boxGeometry args={[3.8, 0.2, 1.5]} /></mesh>
      {s < 0 ? <mesh position={[0, -0.02, -44.1]} geometry={lereng} material={tanah} receiveShadow castShadow /> : <mesh position={[0.6, -0.02, 4.3]} scale={[0.62, 1, 1]} geometry={lereng} material={tanah} receiveShadow castShadow />}
    </React.Fragment>)}
    {[-1.45, 1.45].map((x) => <React.Fragment key={x}>
      <mesh position={[x, H + 0.4, 0]} rotation={[0, Math.PI / 2, 0]} material={baja} castShadow receiveShadow><boxGeometry args={[8.4, 0.8, 0.1]} /></mesh>
      {[0.03, 0.78].map((y) => <mesh key={y} position={[x, H + y, 0]} rotation={[0, Math.PI / 2, 0]} material={baja} castShadow><boxGeometry args={[8.4, 0.06, 0.36]} /></mesh>)}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[x + Math.sign(x) * 0.1, H + 0.4, -3.8 + i * 0.95]} material={baja} castShadow><boxGeometry args={[0.14, 0.72, 0.06]} /></mesh>)}
    </React.Fragment>)}
    <mesh position={[-1.64, H + 0.11, 0]} rotation={[0, -Math.PI / 2, 0]}><boxGeometry args={[6, 0.19, 0.03]} /><meshStandardMaterial map={belang} roughness={0.6} /></mesh>
    {Array.from({ length: 80 }, (_, i) => <Papan key={i} pos={[0, H + 0.88, -39.6 + i]} uk={[2.5, 0.14, 0.24]} m={kayu} />)}
    {[-0.62, 0.62].map((x) => <mesh key={x} position={[x, H + 1.02, 0]} castShadow><boxGeometry args={[0.08, 0.16, 80]} /><meshStandardMaterial color="#9a8d82" metalness={0.6} roughness={0.35} /></mesh>)}
    <mesh position={[-1.72, H + 0.52, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.44, 40]} /><meshStandardMaterial map={rambu} roughness={0.5} /></mesh>
  </>;
};
export const TrukDunia: React.FC = () => {
  const k = useCahaya(), aspal = useLukis("#77736f", ["#5b5753", "#979089", "#6b6660"], 51, { bintik: 3600, ulang: [16, 1.4], garis: (c) => { c.strokeStyle = "rgba(45,40,38,.6)"; c.lineWidth = 2.5; for (let i = 0; i < 4; i++) { c.beginPath(); let x = acak(i + 3) * 512, y = acak(i + 9) * 512; c.moveTo(x, y); for (let j = 0; j < 9; j++) { x += (acak(i * 9 + j) - 0.4) * 50; y += (acak(i * 5 + j) - 0.5) * 50; c.lineTo(x, y); } c.stroke(); } } });
  const tanah = useLukis("#a88d5e", ["#8a6f44", "#c6ae7c", "#7f8448"], 61, { ulang: [22, 22], bintik: 2200 }), beton = useLukis("#b0a899", ["#8b8376", "#cfc8ba"], 71, { ulang: [30, 0.3] });
  const rumput = useMemo(() => Array.from({ length: 230 }, (_, i): V3 => { const s = i % 2 ? 1 : -1; return [-26 + acak(i * 3) * 50, 0, s * (3.05 + acak(i * 7) ** 2 * 3.4)]; }).filter(([x, , z]) => Math.abs(x) > 2.2 && !(z > 0 && x > -9 && acak(x) > 0.35)), []);
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} material={tanah} receiveShadow><planeGeometry args={[150, 150]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={aspal} receiveShadow><planeGeometry args={[70, 5.2]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[0, 0.05, s * 2.68]} material={beton} castShadow receiveShadow><boxGeometry args={[70, 0.16, 0.2]} /></mesh>)}
    {Array.from({ length: 14 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-26 + i * 4, 0.008, 0]} receiveShadow><planeGeometry args={[1.7, 0.11]} /><meshStandardMaterial color="#e6dfcf" roughness={0.9} transparent opacity={0.75} /></mesh>)}
    <Jembatan />
    <RumahLukis pos={[-8.6, 0, -8.2]} cat="#d9b77c" benih={1} /><RumahLukis pos={[-16.5, 0, -9]} cat="#8fb0a4" atap="#94523a" benih={2} l={7} /><RumahLukis pos={[11.5, 0, -8.4]} cat="#cf8f74" benih={3} /><RumahLukis pos={[19.5, 0, -9.4]} cat="#d8cba8" benih={4} />
    <RumahLukis pos={[-13, 0, 19]} arah={Math.PI} cat="#c9a58c" benih={5} />
    <Pohon pos={[-4.7, 0, -6.6]} s={1.05} benih={1} /><Pohon pos={[8, 0, -6]} s={1.2} benih={2} /><Pohon pos={[-12.6, 0, -6]} s={0.9} benih={3} /><Pohon pos={[15.8, 0, -5.6]} s={1} benih={4} /><Pohon pos={[9, 0, 6.6]} s={1.1} benih={5} />
    {[-6.4, 6.7, 12.5].map((x, i) => <Pohon key={x} pos={[x, 0, -4.2 - i * 0.3]} s={0.5} benih={i + 9} batang={false} />)}
    <Pisang pos={[-11, 0, -5.2]} s={1} benih={2} /><Pisang pos={[7, 0, -9]} s={1.2} benih={4} />
    <Kelapa pos={[-6, 0, -16]} tinggi={9.5} benih={1} /><Kelapa pos={[-14, 0, -17]} tinggi={11} benih={2} /><Kelapa pos={[14, 0, -15]} tinggi={10} benih={3} /><Kelapa pos={[22, 0, -16]} tinggi={9} benih={4} />
    <RumputTepi titik={rumput} />
    {[-20, -10.6, 8.6, 18].map((x, i) => <React.Fragment key={x}><mesh position={[x, 3, -3.4]} castShadow><cylinderGeometry args={[0.08, 0.12, 6.4, 12]} /><meshStandardMaterial color="#9b9488" roughness={0.9} /></mesh><mesh position={[x, 5.8, -3.4]}><boxGeometry args={[0.08, 0.08, 1.2]} /><meshStandardMaterial color="#5b4636" /></mesh>{i % 2 === 0 && [-0.5, 0.5].map((q) => <Kabel key={q} a={[x, 5.86, -3.4 + q]} b={[[-10.6, 0, 18][i], 5.86, -3.4 + q]} turun={0.35} />)}</React.Fragment>)}
    <fog attach="fog" args={["#fff", 34, 130]} color={keWarna(k.ufuk)} />
  </>;
};
/** Bola plastik Tito: `kempis` 0..1. */
export const Bola: React.FC<{ pos: V3; r?: number; putar?: number; kempis?: number }> = ({ pos, r = 0.13, putar = 0, kempis = 0 }) => {
  const m = useMemo(() => tulisan(256, 128, "#e9e2d0", (c) => { for (let i = 0; i < 6; i++) { c.fillStyle = ["#d8573c", "#f1ead8", "#3f7f8c"][i % 3]; c.fillRect(i * 42.7, 0, 43, 128); } }), []);
  return <group position={[pos[0], pos[1] - r * 0.25 * kempis, pos[2]]} scale={[1 + 0.1 * kempis, 1 - 0.28 * kempis, 1 + 0.1 * kempis]}><mesh rotation={[0.4, 0, putar]} castShadow><sphereGeometry args={[r, 28, 20]} /><meshStandardMaterial map={m} roughness={0.4} /></mesh></group>;
};

/** Bangku kayu di pinggir jalan. */
export const Bangku: React.FC<{ pos: V3 }> = ({ pos }) => {
  const m = useKayu("#a9763f", "#5e3214", 22);
  return <group position={pos}>{[-0.15, 0, 0.15].map((z) => <Papan key={z} pos={[0, 0.4, z]} uk={[1.5, 0.05, 0.13]} m={m} />)}{[-0.62, 0.62].flatMap((x) => [-0.14, 0.14].map((z) => <Papan key={`${x}${z}`} pos={[x, 0.19, z]} uk={[0.08, 0.38, 0.08]} m={m} />))}<Bayang x={0} z={0} l={1.7} d={0.6} /></group>;
};
/** Kereta yang lewat di atas jembatan; `z` = gerbong terdepan. */
export const Kereta: React.FC<{ z: number }> = ({ z }) => <>{Array.from({ length: 6 }, (_, i) => <group key={i} position={[0, BAWAH_JEMBATAN + 2.35, z - i * 9.2]}>
  <mesh castShadow receiveShadow><boxGeometry args={[2.3, 2.1, 8.8]} /><meshStandardMaterial color="#e8e0cf" roughness={0.45} /></mesh>
  <mesh position={[0, -0.55, 0]}><boxGeometry args={[2.33, 0.42, 8.82]} /><meshStandardMaterial color="#c9562f" roughness={0.45} /></mesh>
  <mesh position={[0, 1.1, 0]}><boxGeometry args={[2.1, 0.16, 8.7]} /><meshStandardMaterial color="#77726a" roughness={0.6} /></mesh>
  {Array.from({ length: 7 }, (_, j) => <mesh key={j} position={[0, 0.25, -3.6 + j * 1.2]}><boxGeometry args={[2.34, 0.62, 0.8]} /><meshStandardMaterial color="#3d5a66" roughness={0.15} /></mesh>)}
</group>)}</>;
export const Gergaji: React.FC = () => { const g = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0.06, 0.05); s.lineTo(0.72, 0.03); s.lineTo(0.72, -0.03); for (let i = 0; i < 22; i++) { s.lineTo(0.72 - (i + 0.5) * 0.03, -0.075 - i * 0.002); s.lineTo(0.72 - (i + 1) * 0.03, -0.045 - i * 0.002); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }); }, []); return <group><mesh geometry={g} castShadow><meshStandardMaterial color="#d3d6d6" metalness={0.5} roughness={0.35} /></mesh><mesh position={[0, 0, 0]} castShadow><torusGeometry args={[0.075, 0.028, 10, 22]} /><meshStandardMaterial color="#b3562b" roughness={0.6} /></mesh></group>; };
export const Pompa: React.FC<{ tekan?: number }> = ({ tekan = 0 }) => <group><mesh position={[0, 0.27, 0]} castShadow><cylinderGeometry args={[0.045, 0.05, 0.46, 20]} /><meshStandardMaterial color="#d8573c" roughness={0.4} /></mesh><mesh position={[0, 0.02, 0]} castShadow><boxGeometry args={[0.26, 0.035, 0.12]} /><meshStandardMaterial color="#38332f" roughness={0.6} /></mesh><mesh position={[0, 0.6 - 0.16 * tekan, 0]}><cylinderGeometry args={[0.013, 0.013, 0.3, 10]} /><meshStandardMaterial color="#cfcabd" metalness={0.6} roughness={0.3} /></mesh><mesh position={[0, 0.75 - 0.16 * tekan, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.022, 0.022, 0.3, 12]} /><meshStandardMaterial color="#38332f" roughness={0.6} /></mesh></group>;
/** Angin yang keluar dari pentil ban: garis-garis kecil yang terlempar lalu hilang. */
export const Desis: React.FC<{ pos: V3; f: number; kuat: number }> = ({ pos, f, kuat }) => <>{Array.from({ length: 14 }, (_, i) => { const q = (f / 11 + i / 14) % 1, a = (acak(i * 3) - 0.5) * 1.1, j = 0.06 + q * 0.5; return <mesh key={i} position={[pos[0] + Math.sin(a) * j, pos[1] + (acak(i * 7) - 0.35) * j * 0.8, pos[2] + Math.cos(a) * j]} scale={(0.018 + 0.05 * q) * kuat}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.65 * (1 - q) * kuat} depthWrite={false} /></mesh>; })}</>;
/** Panah tegak pipih yang menghadap penonton; `naik` -1 = ke bawah. */
export const PanahTegak: React.FC<{ pos: V3; s: number; warna: string; naik?: number }> = ({ pos, s, warna, naik = 1 }) => { const g = useMemo(() => new THREE.ShapeGeometry(new THREE.Shape([[-0.05, 0], [0.05, 0], [0.05, 0.16], [0.13, 0.16], [0, 0.32], [-0.13, 0.16], [-0.05, 0.16]].map(([a, b]) => new THREE.Vector2(a, b)))), []); return s < 0.02 ? null : <group position={pos} scale={[s, s * naik, s]}><mesh geometry={g} position={[0, -0.022, -0.002]} scale={[1.28, 1.14, 1]} renderOrder={20}><meshBasicMaterial color="#17110f" side={THREE.DoubleSide} depthTest={false} toneMapped={false} /></mesh><mesh geometry={g} renderOrder={21}><meshBasicMaterial color={warna} side={THREE.DoubleSide} depthTest={false} toneMapped={false} /></mesh></group>; };
