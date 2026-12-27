// Benda khas gang kampung: tiang listrik, warung, pos ronda, gerobak, jemuran, dan barang kecil.
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { lampu, useCahaya } from "../../LightingSystem";
import { acak, Kabel, kanvas, Kotak, Model, Tabung, useBahan, V3 } from "./bahan";

const tulisan = (w: number, h: number, latar: string, baris: { t: string; u: number; w: string; y: number }[], tepi?: string) => kanvas(w, h, (c) => {
  c.fillStyle = latar; c.fillRect(0, 0, w, h);
  if (tepi) { c.strokeStyle = tepi; c.lineWidth = h * 0.03; c.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9); }
  c.textAlign = "center"; c.textBaseline = "middle";
  for (const b of baris) { c.font = `800 ${b.u}px "DejaVu Sans", Arial, sans-serif`; c.fillStyle = b.w; c.fillText(b.t, w / 2, b.y, w * 0.9); }
  // Pudar matahari dan debu
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${acak(i) > 0.5 ? "235,225,205" : "60,50,40"},${acak(i * 3) * 0.09})`; c.fillRect(acak(i * 5) * w, acak(i * 7) * h, 8 + acak(i * 9) * 90, 2 + acak(i * 11) * 16); }
});

export const Tiang: React.FC<{ pos: V3; benih: number; miring?: number; bayangan?: boolean }> = ({ pos, benih, miring = 0, bayangan = false }) => {
  const beton = useBahan("concrete_floor_worn_001", "#a9a59b", 1.5);
  const n = lampu(useCahaya(), benih);
  const d = pos[0] > 0 ? -1 : 1;
  return (
    <group position={pos} rotation={[0, 0, miring]}>
      <Tabung pos={[0, 3.6, 0]} r={0.14} r2={0.09} t={7.6} bahan={beton} />
      {[6.9, 6.45].map((y) => <group key={y}><Kotak pos={[0, y, 0]} uk={[1.3, 0.08, 0.08]} warna="#5b5650" logam={0.4} />{[-0.55, -0.2, 0.2, 0.55].map((x) => <Tabung key={x} pos={[x, y + 0.1, 0]} r={0.035} t={0.12} sisi={10} warna="#d8d2c6" kasar={0.25} />)}</group>)}
      <Kotak pos={[d * 0.12, 3.1, 0.02]} uk={[0.14, 0.36, 0.26]} warna="#7f8a86" logam={0.5} kasar={0.5} />
      <Tabung pos={[d * 0.42, 4.95, 0]} r={0.022} t={0.95} rot={[0, 0, d * -1.25]} warna="#6b6e6c" logam={0.6} />
      <group position={[d * 0.88, 5.08, 0]}>
        <mesh rotation={[0, 0, 0]} castShadow><coneGeometry args={[0.2, 0.14, 18, 1, true]} /><meshStandardMaterial color="#4e5a55" metalness={0.4} roughness={0.5} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.06, 0]}><sphereGeometry args={[0.07, 14, 12]} /><meshStandardMaterial color="#f1ead8" emissive="#ffc67a" emissiveIntensity={n * 10} /></mesh>
        {n > 0.01 && <spotLight position={[0, -0.05, 0]} ref={(l) => { if (l) { l.target.position.set(pos[0] + d * 1.0, 0, pos[2]); l.target.updateMatrixWorld(); } }} angle={1.2} penumbra={0.8} color="#ffba6c" intensity={n * 42} distance={18} decay={1.8} castShadow={bayangan} shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} shadow-normalBias={0.04} />}
      </group>
    </group>
  );
};

/** Kemasan warung dengan label karangan sendiri (tanpa merek asli). */
const LABEL = ([["KOPI", "#4a2a1c", "#e8c27a"], ["TEH", "#b0392e", "#f4e9cf"], ["MIE", "#d29a2f", "#8c2318"], ["SABUN", "#dfe6e4", "#2d6a8a"], ["GULA", "#eee6d2", "#b0392e"], ["BISKUIT", "#2f6a4d", "#f2d98a"], ["GARAM", "#33597c", "#f2f0e6"], ["SUSU", "#e9ecec", "#2b4f8c"]] as const).map(([t, a, b]) => kanvas(128, 176, (c) => {
  c.fillStyle = a; c.fillRect(0, 0, 128, 176);
  c.fillStyle = b; c.beginPath(); c.ellipse(64, 112, 42, 34, 0.2, 0, 7); c.fill(); c.fillRect(0, 150, 128, 8);
  c.fillStyle = a; c.beginPath(); c.arc(64, 112, 16, 0, 7); c.fill();
  c.fillStyle = b; c.font = `900 ${t.length > 5 ? 24 : 34}px "DejaVu Sans", Arial`; c.textAlign = "center"; c.fillText(t, 64, 52, 116);
}));
const Kemasan: React.FC<{ pos: V3; uk: V3; rot?: V3; j: number; kasar?: number }> = ({ pos, uk, rot, j, kasar = 0.5 }) => <mesh position={pos} rotation={rot} castShadow receiveShadow><boxGeometry args={uk} /><meshStandardMaterial map={LABEL[Math.floor(j * 7.99)]} color="#d2ccc0" roughness={kasar} /></mesh>;

const Galon: React.FC<{ pos: V3; isi?: number }> = ({ pos, isi = 1 }) => {
  const g = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.125, 0], [0.135, 0.02], [0.135, 0.1], [0.127, 0.115], [0.135, 0.13], [0.135, 0.21], [0.127, 0.225], [0.135, 0.24], [0.132, 0.33], [0.09, 0.4], [0.032, 0.43], [0.028, 0.48], [0, 0.48]].map(([x, y]) => new THREE.Vector2(x, y)), 28), []);
  return <group position={pos}><mesh geometry={g} castShadow><meshPhysicalMaterial color={isi ? "#5f9cc4" : "#9cc3da"} roughness={0.12} transparent opacity={0.72} envMapIntensity={1.6} /></mesh><Tabung pos={[0, 0.47, 0]} r={0.033} t={0.045} warna="#d8dde0" /></group>;
};

const Sandal: React.FC<{ pos: V3; rot: number; warna: string }> = ({ pos, rot, warna }) => {
  const g = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.035, -0.12); s.bezierCurveTo(-0.045, 0, -0.055, 0.1, -0.03, 0.125); s.bezierCurveTo(0, 0.15, 0.05, 0.12, 0.048, 0.06); s.bezierCurveTo(0.04, 0, 0.042, -0.06, 0.035, -0.12); s.bezierCurveTo(0.02, -0.145, -0.02, -0.145, -0.035, -0.12); return new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 }); }, []);
  return <group position={pos} rotation={[0, rot, 0]}>{[-0.06, 0.06].map((x, i) => <group key={x} position={[x, 0, i * 0.035]} rotation={[0, (i - 0.5) * 0.25, 0]}><mesh geometry={g} rotation={[-Math.PI / 2, 0, 0]} scale={[i ? -1 : 1, 1, 1]} castShadow receiveShadow><meshStandardMaterial color={warna} roughness={0.85} side={THREE.DoubleSide} /></mesh>{[-1, 1].map((d) => <Tabung key={d} pos={[d * 0.02, 0.032, -0.03]} rot={[1.1, 0, d * 0.75]} r={0.005} t={0.09} sisi={6} warna="#24425e" />)}</group>)}</group>;
};
export const DepanPintu: React.FC<{ pos: V3 }> = ({ pos }) => <group position={pos}><Kotak pos={[0, 0.008, 0]} uk={[0.45, 0.016, 0.75]} warna="#6b5140" kasar={1} /><Sandal pos={[0.42, 0, 0.16]} rot={1.4} warna="#c9c4b8" /><Sandal pos={[0.5, 0, -0.22]} rot={1.9} warna="#3f5b74" /></group>;

/** Jemuran: tiang bambu dan pakaian yang diayun angin. Membentang sepanjang x. */
export const Jemuran: React.FC<{ pos: V3; rotY: number; pjg?: number }> = ({ pos, rotY, pjg = 3 }) => {
  const f = useCurrentFrame() / 30;
  const baju = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-0.2, 0); s.lineTo(-0.08, 0.02); s.quadraticCurveTo(0, -0.05, 0.08, 0.02); s.lineTo(0.2, 0); s.lineTo(0.36, -0.2); s.lineTo(0.27, -0.27); s.lineTo(0.2, -0.17); s.lineTo(0.21, -0.62); s.lineTo(-0.21, -0.62); s.lineTo(-0.2, -0.17); s.lineTo(-0.27, -0.27); s.lineTo(-0.36, -0.2);
    const h = new THREE.PlaneGeometry(0.62, 0.9, 14, 10); h.translate(0, -0.45, 0);
    const p = h.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 16) * 0.025 * -p.getY(i)); h.computeVertexNormals();
    return [new THREE.ShapeGeometry(s, 6), h];
  }, []);
  const kotak = useMemo(() => { const t = kanvas(128, 128, (c) => { c.fillStyle = "#7a3b2f"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 8; i++) { c.fillStyle = "rgba(240,225,190,.35)"; c.fillRect(i * 16, 0, 5, 128); c.fillRect(0, i * 16, 128, 5); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }, []);
  const isi = ["#d9d3c4", "sarung", "#6d8aa0", "#b99a5a", "#f0ece2"];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {[-pjg / 2, pjg / 2].map((x) => <Tabung key={x} pos={[x, 0.95, 0]} r={0.03} t={1.95} warna="#a08a58" rot={[0, 0, x * 0.02]} />)}
      <Kabel a={[-pjg / 2, 1.88, 0]} b={[pjg / 2, 1.88, 0]} turun={0.07} r={0.006} warna="#ccc" />
      {isi.map((w, i) => { const x = (i + 0.5) * (pjg / isi.length) - pjg / 2; return (
        <group key={i} position={[x, 1.84 - 0.05 * Math.sin((i + 0.5) / isi.length * Math.PI), 0]} rotation={[0.1 + Math.sin(f * 1.7 + i) * 0.08, 0, 0]}>
          <mesh geometry={baju[w === "sarung" ? 1 : 0]} castShadow receiveShadow scale={w === "sarung" ? 0.85 : 0.86}><meshStandardMaterial color={w === "sarung" ? "#fff" : w} map={w === "sarung" ? kotak : null} side={THREE.DoubleSide} roughness={0.95} /></mesh>
        </group>); })}
    </group>
  );
};

/** Warung kelontong; muka menghadap +z, titik 0 di tengah muka warung. */
export const Warung: React.FC<{ pos: V3; rotY: number }> = ({ pos, rotY }) => {
  const seng = useBahan("worn_corrugated_iron", "#8f7260", 1.6, { logam: 0.6 });
  const kayu = useBahan("wood_planks_grey", "#a98d72", 1.1);
  const k = useCahaya();
  const n = lampu(k, 3.3);
  const papan = useMemo(() => tulisan(1024, 230, "#2f5b46", [{ t: "WARUNG BAROKAH", u: 104, w: "#f2e6c4", y: 92 }, { t: "Sembako · Es Teh · Gorengan · Gas", u: 46, w: "#e8c25a", y: 180 }], "#d9c98f"), []);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* Atap seng miring dengan tiang kayu */}
      <Kotak pos={[0, 2.62, 0.85]} uk={[4.6, 0.02, 2.0]} rot={[0.2, 0, 0]} bahan={seng} />
      {Array.from({ length: 46 }, (_, i) => <Tabung key={i} pos={[(i - 22.5) * 0.1, 2.635, 0.85]} r={0.022} t={2.0} rot={[Math.PI / 2 + 0.2, 0, 0]} sisi={6} bahan={seng} />)}
      {[-2.1, 2.1].map((x) => <Kotak key={x} pos={[x, 1.2, 1.62]} uk={[0.08, 2.4, 0.08]} bahan={kayu} />)}
      <Kotak pos={[0, 2.38, 1.62]} uk={[4.4, 0.08, 0.06]} bahan={kayu} />
      <mesh position={[0, 2.16, 1.68]} castShadow><planeGeometry args={[3.0, 0.62]} /><meshStandardMaterial map={papan} roughness={0.75} side={THREE.DoubleSide} /></mesh>
      {/* Etalase kaca */}
      <group position={[-0.55, 0, 0.55]}>
        <Kotak pos={[0, 0.45, 0]} uk={[2.4, 0.9, 0.55]} bahan={kayu} />
        {[[-1.18, 0.26], [1.18, 0.26], [-1.18, -0.26], [1.18, -0.26]].map(([x, z], i) => <Kotak key={i} pos={[x, 1.2, z]} uk={[0.03, 0.62, 0.03]} warna="#b9bcb8" logam={0.7} kasar={0.35} />)}
        <Kotak pos={[0, 1.51, 0]} uk={[2.4, 0.025, 0.56]} warna="#b9bcb8" logam={0.6} kasar={0.35} />
        <Kotak pos={[0, 1.2, -0.02]} uk={[2.32, 0.015, 0.46]} warna="#cfd6d2" kasar={0.2} />
        <mesh position={[0, 1.2, 0.275]}><planeGeometry args={[2.34, 0.6]} /><meshPhysicalMaterial color="#cfe0e0" roughness={0.04} transparent opacity={0.16} envMapIntensity={2.4} /></mesh>
        {Array.from({ length: 38 }, (_, i) => { const atas = i % 2; const t = 0.1 + acak(i) * 0.13; return <Kemasan key={i} pos={[-1.08 + (i >> 1) * 0.12, (atas ? 1.21 : 0.905) + t / 2, 0.08 - acak(i * 3) * 0.16]} uk={[0.09, t, 0.07]} rot={[0, (acak(i * 5) - 0.5) * 0.4, 0]} j={acak(i * 7)} />; })}
        {/* Toples kerupuk dan permen */}
        {[-0.95, -0.68, -0.4].map((x, i) => <group key={x} position={[x, 1.525, 0.05]}><mesh position={[0, 0.13, 0]} castShadow><cylinderGeometry args={[0.095, 0.095, 0.26, 20]} /><meshPhysicalMaterial color="#e6ecea" transparent opacity={0.3} roughness={0.05} envMapIntensity={2} /></mesh><Tabung pos={[0, 0.09, 0]} r={0.085} t={0.17} warna={["#d9b77a", "#c4583f", "#cfa04a"][i]} kasar={0.95} /><Tabung pos={[0, 0.275, 0]} r={0.1} t={0.04} warna={["#b2382f", "#2f6a8a", "#b2382f"][i]} kasar={0.4} /></group>)}
      </group>
      {/* Rak dinding dengan barang */}
      {[1.0, 1.42, 1.84].map((y, r) => <group key={y}><Kotak pos={[0.1, y, -0.16]} uk={[3.8, 0.03, 0.3]} bahan={kayu} />{Array.from({ length: 27 }, (_, i) => { const a = acak(i + r * 40), t = 0.13 + a * 0.18; return a > 0.9 ? null : <Kemasan key={i} pos={[-1.72 + i * 0.138, y + 0.015 + t / 2, -0.13]} uk={[0.115, t, 0.12]} rot={[0, (a - 0.5) * 0.25, 0]} j={acak((i >> 1) * 3 + r * 17)} />; })}</group>)}
      {/* Renteng saset bergantung */}
      {Array.from({ length: 11 }, (_, i) => { const x = -1.75 + i * 0.2 + (acak(i) - 0.5) * 0.05; return <group key={i} position={[x, 2.28, 1.3]}>{Array.from({ length: 5 + (i % 3) }, (_, j) => <Kemasan key={j} pos={[0, -j * 0.115, 0]} uk={[0.085, 0.108, 0.012]} rot={[0, (acak(i * 9 + j) - 0.5) * 0.7, 0]} j={acak(i * 2.3)} kasar={0.35} />)}</group>; })}
      {/* Barang di depan */}
      <Model nama="small_lpg_tank" pos={[1.25, 0, 0.75]} rotY={0.7} /><Model nama="small_lpg_tank" pos={[1.65, 0, 0.62]} rotY={2.4} /><Model nama="small_lpg_tank" pos={[1.52, 0, 1.02]} rotY={-0.5} />
      <Galon pos={[-2.0, 0, 0.75]} /><Galon pos={[-2.0, 0, 1.07]} isi={0} /><Galon pos={[-1.98, 0.48, 0.9]} />
      <Model nama="plastic_crate_02" pos={[0.98, 0.0, 1.28]} rotY={1.7} /><Model nama="plastic_crate_02" pos={[1.0, 0.25, 1.27]} rotY={1.62} />
      <Model nama="bananas" bagian="bananas_bunch" pos={[0.95, 0.52, 1.25]} rotY={0.6} skala={1.1} />
      <Model nama="cardboard_box_01" pos={[0.98, 0, 0.4]} rotY={0.2} />
      <Model nama="painted_wooden_stool" pos={[-0.2, 0, 1.55]} rotY={0.35} skala={0.8} />
      {/* Bohlam warung */}
      <Tabung pos={[-0.2, 2.45, 0.8]} r={0.007} t={0.5} sisi={6} warna="#222" />
      <mesh position={[-0.2, 2.17, 0.8]}><sphereGeometry args={[0.05, 14, 12]} /><meshStandardMaterial color="#f3ecdc" emissive="#ffcf86" emissiveIntensity={n * 9} /></mesh>
      {n > 0.01 && <pointLight position={[-0.2, 2.05, 0.8]} color="#ffbf72" intensity={n * 10} distance={8} decay={1.8} />}
    </group>
  );
};

/** Pos ronda panggung dari kayu, muka ke +z. */
export const PosRonda: React.FC<{ pos: V3; rotY: number }> = ({ pos, rotY }) => {
  const kayu = useBahan("wood_planks_grey", "#a5835f", 1.3);
  const seng = useBahan("worn_corrugated_iron", "#a89a8c", 1.6, { logam: 0.5 });
  const n = lampu(useCahaya(), 6.1);
  const papan = useMemo(() => tulisan(768, 200, "#e9e1cc", [{ t: "POS RONDA", u: 96, w: "#7a2b22", y: 78 }, { t: "RT 04 / RW 02", u: 52, w: "#3a332c", y: 156 }], "#7a2b22"), []);
  const jadwal = useMemo(() => tulisan(512, 360, "#ddd8ca", [{ t: "JADWAL RONDA", u: 50, w: "#22303c", y: 46 }, ...["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map((t, i) => ({ t: `${t}  :  Regu ${(i % 3) + 1}`, u: 34, w: "#3d4650", y: 104 + i * 42 }))]), []);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {[-1.15, 1.15].flatMap((x) => [0, -1.7].map((z) => <Kotak key={`${x}${z}`} pos={[x, 1.25, z]} uk={[0.11, 2.5, 0.11]} bahan={kayu} />))}
      <Kotak pos={[0, 0.52, -0.85]} uk={[2.5, 0.08, 1.9]} bahan={kayu} />
      <Kotak pos={[0, 0.42, 0.06]} uk={[2.4, 0.12, 0.06]} bahan={kayu} />
      <Kotak pos={[0, 1.2, -1.72]} uk={[2.4, 1.3, 0.05]} bahan={kayu} />
      {[-1.17, 1.17].map((x) => <Kotak key={x} pos={[x, 0.86, -0.85]} uk={[0.05, 0.6, 1.7]} bahan={kayu} />)}
      <mesh position={[0.15, 1.42, -1.68]}><planeGeometry args={[0.95, 0.66]} /><meshStandardMaterial map={jadwal} roughness={0.8} /></mesh>
      {[-1, 1].map((d) => <Kotak key={d} pos={[0, 2.72, -0.85 + d * 0.66]} uk={[3.0, 0.025, 1.5]} rot={[d * 0.42, 0, 0]} bahan={seng} />)}
      <mesh position={[0, 2.33, 0.09]} castShadow><planeGeometry args={[1.5, 0.39]} /><meshStandardMaterial map={papan} side={THREE.DoubleSide} roughness={0.8} /></mesh>
      {/* Kentongan */}
      <group position={[1.0, 1.72, 0.12]}><Tabung pos={[0, 0.34, 0]} r={0.006} t={0.3} sisi={5} warna="#4a3b2a" /><Tabung pos={[0, 0, 0]} r={0.075} t={0.5} warna="#8a6238" kasar={0.6} /><Kotak pos={[0, 0, 0.066]} uk={[0.025, 0.36, 0.03]} warna="#1f150d" /></group>
      <mesh position={[-0.25, 2.24, -0.7]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 0.9, 12]} /><meshStandardMaterial color="#f4f6f4" emissive="#dfeaff" emissiveIntensity={n * 6} /></mesh>
      {n > 0.01 && <pointLight position={[-0.25, 2.1, -0.6]} color="#d8e4ff" intensity={n * 7} distance={7} decay={1.8} />}
      {/* Tikar, gelas kopi */}
      <Kotak pos={[-0.1, 0.567, -0.85]} uk={[1.9, 0.012, 1.3]} warna="#a4653f" kasar={1} />
      {[[-0.3, -0.45], [0.35, -0.7]].map(([x, z], i) => <group key={i} position={[x, 0.575, z]}><Tabung pos={[0, 0.045, 0]} r={0.03} r2={0.037} t={0.09} warna="#d9e0dc" kasar={0.1} /><Tabung pos={[0, 0.088, 0]} r={0.031} t={0.008} warna="#2b190f" kasar={0.2} /></group>)}
    </group>
  );
};

/** Gerobak bakso terparkir; sisi panjang sepanjang x. */
export const Gerobak: React.FC<{ pos: V3; rotY: number }> = ({ pos, rotY }) => {
  const kayu = useBahan("wood_planks_grey", "#8fa6a0", 1.2);
  const seng = useBahan("worn_corrugated_iron", "#b5b0a6", 1.4, { logam: 0.5 });
  const papan = useMemo(() => tulisan(700, 190, "#a43a2c", [{ t: "BAKSO & MIE AYAM", u: 66, w: "#f7e6b8", y: 95 }], "#f0d58a"), []);
  const roda = (z: number) => <group key={z} position={[0.25, 0.33, z]}><mesh castShadow><torusGeometry args={[0.3, 0.028, 10, 36]} /><meshStandardMaterial color="#1d1b1b" roughness={0.9} /></mesh>{Array.from({ length: 9 }, (_, i) => <Tabung key={i} pos={[0, 0, 0]} rot={[0, 0, (i * Math.PI) / 9]} r={0.005} t={0.58} sisi={5} warna="#9a9a94" logam={0.7} kasar={0.4} />)}<Tabung pos={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} r={0.035} t={0.07} warna="#55534f" logam={0.6} /></group>;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Kotak pos={[0, 0.78, 0]} uk={[1.5, 0.72, 0.68]} bahan={kayu} />
      <mesh position={[0, 0.8, 0.345]}><planeGeometry args={[1.25, 0.34]} /><meshStandardMaterial map={papan} roughness={0.7} /></mesh>
      {[-0.38, 0.38].map(roda)}
      <Kotak pos={[-0.62, 0.22, 0]} uk={[0.06, 0.44, 0.5]} bahan={kayu} />
      {[[-0.72, 0.31], [0.72, 0.31], [-0.72, -0.31], [0.72, -0.31]].map(([x, z], i) => <Kotak key={i} pos={[x, 1.62, z]} uk={[0.045, 1.0, 0.045]} bahan={kayu} />)}
      <Kotak pos={[0, 2.14, 0]} uk={[1.8, 0.03, 0.98]} rot={[0.05, 0, 0]} bahan={seng} />
      {[0.32, -0.32].map((z) => <mesh key={z} position={[-0.3, 1.42, z]}><planeGeometry args={[0.82, 0.55]} /><meshPhysicalMaterial color="#cfe0e0" side={THREE.DoubleSide} roughness={0.05} transparent opacity={0.18} envMapIntensity={2.2} /></mesh>)}
      <Kotak pos={[-0.3, 1.4, 0]} uk={[0.8, 0.02, 0.55]} warna="#b9bcb8" logam={0.5} kasar={0.4} />
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.6 + (i % 5) * 0.14, 1.46, (i > 4 ? 0.1 : -0.06)]} castShadow><sphereGeometry args={[0.055, 14, 10]} /><meshStandardMaterial color="#d8b777" roughness={0.9} /></mesh>)}
      {[0, 1, 2].map((i) => <Tabung key={i} pos={[-0.5 + i * 0.02, 1.17 + i * 0.035, 0.1]} r={0.06} r2={0.095} t={0.06} warna="#ece8dc" kasar={0.2} />)}
      <Tabung pos={[0.42, 1.26, 0]} r={0.2} t={0.26} warna="#b8bbb8" logam={0.85} kasar={0.35} /><Tabung pos={[0.42, 1.405, 0]} r={0.2} r2={0.05} t={0.05} warna="#c4c7c4" logam={0.85} kasar={0.3} />
      {[-0.28, 0.28].map((z) => <Tabung key={z} pos={[-1.0, 1.02, z]} rot={[0, 0, Math.PI / 2]} r={0.022} t={0.55} warna="#6d5037" />)}
    </group>
  );
};

/** Tandon air oranye di atas menara besi. */
export const Tandon: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    {[-0.55, 0.55].flatMap((x) => [-0.55, 0.55].map((z) => <Kotak key={`${x}${z}`} pos={[x, 2.6, z]} uk={[0.07, 5.2, 0.07]} warna="#6a5d50" logam={0.4} />))}
    {[1.6, 3.4, 5.2].map((y) => <Kotak key={y} pos={[0, y, 0]} uk={[1.25, 0.06, 1.25]} warna="#63584d" logam={0.3} />)}
    <Tabung pos={[0, 5.95, 0]} r={0.56} t={1.4} sisi={28} warna="#c4703a" kasar={0.45} />{[5.5, 5.8, 6.1, 6.4].map((y) => <Tabung key={y} pos={[0, y, 0]} r={0.585} t={0.06} sisi={28} warna="#b5642f" kasar={0.45} />)}
    <Tabung pos={[0, 6.75, 0]} r={0.56} r2={0.2} t={0.22} sisi={28} warna="#c4703a" kasar={0.45} /><Tabung pos={[0, 6.9, 0]} r={0.2} t={0.1} warna="#3a3632" />
  </group>
);

export const Spanduk: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => {
  const f = useCurrentFrame() / 30;
  const t = useMemo(() => tulisan(1400, 260, "#e4dcc6", [{ t: "KERJA BAKTI MINGGU PAGI", u: 92, w: "#8c2c22", y: 96 }, { t: "Bawa alat kebersihan masing-masing · Karang Taruna RT 04", u: 40, w: "#2d4a3a", y: 192 }], "#8c2c22"), []);
  const L = b[0] - a[0];
  const g = useMemo(() => { const p = new THREE.PlaneGeometry(L * 0.8, L * 0.8 * 0.186, 40, 6); const q = p.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i) / L; q.setZ(i, Math.sin(x * 17) * 0.035 + Math.sin(x * 7 + 1) * 0.06); q.setY(i, q.getY(i) + x * x * 0.55); } p.computeVertexNormals(); return p; }, [L]);
  return <group><mesh geometry={g} position={[(a[0] + b[0]) / 2, a[1] - 0.32, a[2]]} rotation={[Math.sin(f * 1.3) * 0.06, 0, 0]} castShadow receiveShadow><meshStandardMaterial map={t} side={THREE.DoubleSide} roughness={0.9} /></mesh>{[0, 0.55].map((d) => <Kabel key={d} a={[a[0], a[1] - d, a[2]]} b={[b[0], b[1] - d, b[2]]} turun={0.12} r={0.006} warna="#d8d2c2" />)}{[a, b].map((q, i) => <Tabung key={`t${i}`} pos={[q[0], 2.3, q[2]]} r={0.035} t={4.7} warna="#9c8656" rot={[0, 0, i ? -0.02 : 0.02]} />)}</group>;
};

