// Gambar video lebah. Semua gerak dari lebahCerita.ts.
import React from "react";
import { Isi, KlipStik } from "./KlipStik";
import { Benda, shotDi } from "./lebahCerita";
import { AIR, Kabut, Kawanan, KulitPisang, LebahDunia, Tandan } from "./LebahDunia";
import { acak } from "./kampung/bahan";

const IsiLebah: Isi<Benda> = ({ s, b, f, tangan }) => {
  const orang = s.orang(f - s.mulai), mbah = orang.find((o) => o.siapa === "darmo"), c = b?.cebur ?? -1;
  return <>
    <LebahDunia sisa={b?.batang ? -1 : b?.sisa ?? 3} layang={b?.layang} riak={b?.riak} gelembung={b?.gelembung} pintu={b?.pintu} goyang={b?.goyang} />
    {b?.lebah && <Kawanan k={b.lebah} f={f} />}{b?.lebah2 && <Kawanan k={b.lebah2} f={f + 400} />}
    {b?.kabut && !b.kelabu && <Kabut k={b.kabut} f={f} />}
    {b?.batang && (() => { const p = tangan("tarsih", 0); return <Tandan pos={[p[0], p[1] + 0.34, p[2] + 0.1]} rot={[0, 0, 0.12]} sisa={2} s={0.85} />; })()}
    {b?.plak !== undefined && b.plak < 0.35 && Array.from({ length: 9 }, (_, i) => { const a = i * 0.698, q = 0.12 + b.plak! * 0.9; return <mesh key={i} position={[-4.83 + Math.cos(a) * q, 1.14 + Math.sin(a) * q, -0.45]} rotation={[0, 0, a]}><boxGeometry args={[0.13 * (1 - b.plak! * 2.6), 0.022, 0.01]} /><meshBasicMaterial color={i % 2 ? "#ff5a34" : "#ffd84a"} toneMapped={false} /></mesh>; })}
    {c > 0 && c < 1.2 && Array.from({ length: 46 }, (_, i) => { const a = acak(i * 3) * 6.28, v = 0.5 + acak(i * 5) * 1.3, y = AIR + (2.2 + acak(i * 7) * 2.6) * c - 5.2 * c * c; return y < AIR ? null : <mesh key={i} position={[7.9 + Math.cos(a) * v * c, y, -0.2 + Math.sin(a) * v * c]} scale={0.035 + 0.05 * acak(i * 11)}><sphereGeometry args={[1, 10, 8]} /><meshPhysicalMaterial color="#d8f4ee" transparent opacity={0.85} roughness={0.05} /></mesh>; })}
    {b?.lap && (() => { const p = tangan("tarsih", 1); return <mesh position={[p[0], p[1] - 0.14, p[2] + 0.05]} rotation={[0, 0, 0.08 * Math.sin(f / 6)]} castShadow><boxGeometry args={[0.26, 0.3, 0.02]} /><meshStandardMaterial color="#f2c53a" roughness={0.9} /></mesh>; })()}
    {b?.kilau && [[15.3, 0.9], [18.3, 1.85], [16.1, 1.9]].map(([x, y], i) => { const q = Math.max(0, Math.sin(f / 9 + i * 2)); return <group key={i} position={[x, y, 0.95]} rotation={[0, 0, f / 50]} scale={q}>{[0, 1].map((j) => <mesh key={j} rotation={[0, 0, j * 1.571]} scale={[1, 0.16, 1]}><circleGeometry args={[0.17, 4]} /><meshBasicMaterial color="#fffbe0" toneMapped={false} /></mesh>)}</group>; })}
    {b?.kartu && (() => { const p = tangan("tini", 0); return <mesh position={[p[0] - 0.05, p[1] + 0.03, p[2] + 0.1]} rotation={[0, 0, 0.5]} castShadow><boxGeometry args={[0.17, 0.11, 0.012]} /><meshStandardMaterial color="#3f7fb8" roughness={0.3} /></mesh>; })()}
    {b?.handuk && (() => { const p = tangan("tarsih", 0), q = tangan("tarsih", 1); return <mesh position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.02, p[2] + 0.1]} castShadow><boxGeometry args={[0.5, 0.15, 0.16]} /><meshStandardMaterial color="#fff6e2" roughness={0.95} /></mesh>; })()}
    {b?.kulit !== undefined && mbah && <KulitPisang pos={[mbah.pos[0] + 0.24, mbah.pos[1] + 1.52 - 0.1 * b.kulit, mbah.pos[2] + 0.2]} rot={[0, 0.3, 0.16 * Math.sin(f / 11)]} s={0.4 + 0.75 * b.kulit} />}
  </>;
};
/** Di mata lebah dunia kelabu; hanya kabut tanda bahaya yang berwarna. */
const LapisKabut: Isi<Benda> = ({ s, b, f, g }) => (b?.kabut ? <>{s.orang(g).filter((o) => o.siapa === "wawan").map((o, i) => <group key={i} position={o.pos} renderOrder={-5}>{/* bentuk tak terlihat: kabut di belakang tokoh tetap tertutup tokohnya */}{([[1.5, 0.29, 0.36], [0.85, 0.24, 0.34]] as const).map(([y, l, t]) => <mesh key={y} position={[0, y, 0]} scale={[l, t, 1]} renderOrder={-5}><circleGeometry args={[1, 32]} /><meshBasicMaterial colorWrite={false} side={2} /></mesh>)}</group>)}<Kabut k={b.kabut} f={f} /></> : null);
export const DuniaLebah: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiLebah} Lapis={LapisKabut} saring={(id) => (id === "mata" || id === "besar" ? "grayscale(1) contrast(1.12) brightness(0.72)" : undefined)} jam={() => 8.5} />;
