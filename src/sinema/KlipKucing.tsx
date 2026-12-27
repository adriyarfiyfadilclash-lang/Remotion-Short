// Gambar video kucing. Semua gerak dari kucingCerita.ts.
import React from "react";
import { arahKe } from "./stikAlat";
import { Isi, KlipStik } from "./KlipStik";
import { Kucing } from "./Kucing";
import { Benda, cerita, shotDi } from "./kucingCerita";
import { Foto, Karung, Mangkuk, StasiunDunia } from "./StasiunDunia";
const IsiKucing: Isi<Benda> = ({ s, b, f, g, tangan }) => {
  if (!b) return null;
  const K = s.kamera(g).dari, maju = (v: [number, number, number], y = 0): [number, number, number] => [v[0], v[1] + y, v[2] + 0.09];
  return <>
    <StasiunDunia kereta={b.kereta} baru={b.baru} naik={b.naik} kandang={b.kandang} plang={b.plang} tutup={b.tutup} bunga={b.bunga} />
    {b.kucing.map((k, i) => <Kucing key={i} {...k} f={f} arah={0.8 * arahKe(K, k.pos)} />)}
    {b.mangkuk && <Mangkuk pos={b.mangkuk.pos} isi={b.mangkuk.isi} />}{b.karung?.map((p, i) => <Karung key={i} pos={p} s={1 - 0.1 * i} />)}
    {b.foto && <Foto pos={[-3.1, 0.98, -1.1]}><Kucing pos={[0, 0.16, 0.06]} pose="duduk" topi medali f={0} s={0.8} kepala={[0, 0.05]} ekor={0} /></Foto>}
    {b.ponsel?.map((o) => <mesh key={o} position={maju(tangan(o, 1), 0.07)} rotation={[0, 0, 0.12]} castShadow><boxGeometry args={[0.13, 0.23, 0.02]} /><meshStandardMaterial color="#2a2c38" roughness={0.3} /></mesh>)}
    {b.medali && <group position={maju(tangan(b.medali, 0), -0.1)}><mesh position={[0, 0.06, 0]}><planeGeometry args={[0.05, 0.16]} /><meshStandardMaterial color="#c8453c" side={2} /></mesh><mesh position={[0, -0.07, 0.01]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.09, 0.09, 0.025, 28]} /><meshStandardMaterial color="#f0c23c" metalness={0.5} roughness={0.3} /></mesh></group>}
    {b.topiTangan && <group position={maju(tangan(b.topiTangan, 0), -0.02)}><mesh castShadow><cylinderGeometry args={[0.14, 0.12, 0.12, 24]} /><meshStandardMaterial color="#26304e" roughness={0.6} /></mesh><mesh position={[0, -0.05, 0.05]}><cylinderGeometry args={[0.15, 0.15, 0.02, 24]} /><meshStandardMaterial color="#161b2c" roughness={0.4} /></mesh><mesh position={[0, 0.02, 0.135]}><circleGeometry args={[0.03, 14]} /><meshBasicMaterial color="#f3cf5a" /></mesh></group>}
  </>;
};
export const DuniaKucing: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiKucing} jam={(id, g) => cerita().find((s) => s.id === id)!.benda(g)!.jam} />;
