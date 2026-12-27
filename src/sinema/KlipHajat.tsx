// Gambar video hajatan. Semua gerak dari hajatCerita.ts.
import React from "react";
import type { V3 } from "../AudioSystem";
import { acak } from "./kampung/bahan";
import { Api, DapurDunia, DuniaMikro, Racun, Rombongan, TudungSaji, Wadah } from "./DapurDunia";
import { HajatDunia, KursiPlastik, Panci, TongSampah } from "./HajatDunia";
import { Benda, shotDi } from "./hajatCerita";
import { Isi, KlipStik } from "./KlipStik";

const POTONG = ["#5a2c16", "#73391b", "#472211"];
/** Rendang yang jatuh dari bibir panci ke tong. */
const Tumpah: React.FC<{ dari: V3; ke: V3; f: number; kuat: number }> = ({ dari, ke, f, kuat }) => <>{Array.from({ length: 34 }, (_, i) => { const q = (f / 13 + i / 34) % 1, s = (0.03 + 0.03 * acak(i * 3)) * kuat; return <mesh key={i} position={[dari[0] + (ke[0] - dari[0]) * Math.sqrt(q) + (acak(i * 7) - 0.5) * 0.16, dari[1] + (ke[1] - dari[1]) * q * q, dari[2] + (ke[2] - dari[2]) * q + (acak(i * 11) - 0.5) * 0.12]} rotation={[f / 5 + i, i, 0]} scale={[s, s * 0.7, s]} castShadow><dodecahedronGeometry args={[1, 1]} /><meshStandardMaterial color={POTONG[i % 3]} roughness={0.5} /></mesh>; })}</>;
const Piring: React.FC<{ pos: V3 }> = ({ pos }) => <group position={pos} rotation={[0.5, 0, 0]}><mesh castShadow><cylinderGeometry args={[0.17, 0.11, 0.025, 30]} /><meshStandardMaterial color="#fbf6ea" roughness={0.3} /></mesh><mesh position={[0, 0.02, 0]} scale={[1, 0.18, 0.72]} castShadow><sphereGeometry args={[0.125, 24, 12]} /><meshStandardMaterial color="#f0bd3c" roughness={0.6} /></mesh>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.06 + i * 0.04, 0.041, 0.02 * (i % 2)]}><sphereGeometry args={[0.011, 8, 6]} /><meshStandardMaterial color={i % 2 ? "#5d8a3a" : "#c8452e"} /></mesh>)}</group>;
const IsiHajat: Isi<Benda> = ({ s, b, f, g, tangan }) => {
  if (!b) return null;
  const P = b.panciTangan, a = P && tangan("ratna", 0), c = P && tangan("ratna", 1);
  return <>
    {b.tempat === "halaman" ? <HajatDunia jam={b.jarum} /> : b.tempat === "mikro" ? <DuniaMikro panas={b.panas ?? 0} /> : <DapurDunia jam={b.jarum} malam={b.tempat === "dapur"} lampu={b.lampu ?? 0} pintuKulkas={b.kulkas?.[0]} isiKulkas={b.kulkas?.[1]} />}
    {b.tong && <TongSampah pos={b.tong} />}
    {P && a && c && <><group position={[(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.05, a[2] + 0.12]} rotation={[0, 0, -2.0 * P.miring]}><Panci pos={[0, -0.13, 0]} r={0.23} isi={0.8 * (1 - P.miring)} uap={0} /></group>{P.tumpah > 0.02 && b.tong && <Tumpah dari={[(a[0] + c[0]) / 2 + 0.2, a[1] + 0.02, a[2] + 0.12]} ke={[b.tong[0], 0.62, b.tong[2]]} f={f} kuat={P.tumpah} />}</>}
    {b.panci?.map((p, i) => <Panci key={i} {...p} />)}{b.api && <Api pos={b.api} r={0.17} />}
    {b.sutil && (() => { const t = tangan("ratna", 1); return <mesh position={[t[0] + 0.04, t[1] - 0.05, -1.3]} rotation={[0.35, 0, 0.12]} castShadow><cylinderGeometry args={[0.014, 0.018, 0.62, 10]} /><meshStandardMaterial color="#8a5a30" roughness={0.7} /></mesh>; })()}
    {b.piring?.map((i) => { const u = s.orang(g)[i], t = tangan(i, u.siapa === "ratna" ? 1 : 0); return <Piring key={i} pos={[t[0] + (u.siapa === "ratna" ? 0.06 : 0.1), t[1] + 0.05, t[2] + 0.12]} />; })}
    {s.id === "tamu" && s.orang(g).map((o, i) => <KursiPlastik key={i} pos={[o.pos[0], 0, o.pos[2] - 0.2]} arah={0} warna={["#c8553d", "#3f7288", "#d9a53b"][i % 3]} />)}
    {b.wadah?.map((p, i) => <Wadah key={i} pos={p} />)}
    {b.tudung !== undefined && <><mesh position={[0, 0.84, 0]} castShadow><cylinderGeometry args={[0.3, 0.2, 0.03, 32]} /><meshStandardMaterial color="#f7f1e2" roughness={0.3} /></mesh><group position={[0, 0.84, -0.42]} rotation={[-b.tudung, 0, 0]}><TudungSaji pos={[0, 0, 0.42]} /></group></>}
    {b.kuman && <Rombongan isi={b.kuman} f={f} />}{b.racun?.map((r, i) => <Racun key={i} {...r} f={f} i={i} />)}
  </>;
};
const JAM: Record<string, number> = { halaman: 10.8, dapur: 2, siang: 10, mikro: 10.5 };
export const DuniaHajat: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiHajat} jam={(id, g, n) => (id === "putar" ? 10.8 - 7.6 * Math.max(0, Math.min(1, (g - 10) / (n - 20))) : JAM[shotDi(shotMulai[id]).benda(0)!.tempat])} />;
import { cerita } from "./hajatCerita";
const shotMulai = Object.fromEntries(cerita().map((s) => [s.id, s.mulai]));
