// Gambar klip uji 26.12 (gerak kaki dan tubuh); geraknya di gerakCerita.ts. Tempatnya depan kantor di kota.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Balok, HIJAU, Pohon, Tiang, Toko } from "./ContohLatar";
import { BEL, LANDAI, POT, shotDi, TANGGA } from "./gerakCerita";
import { Isi, KlipStik } from "./KlipStik";
import { Dedaunan, LantaiBatu, plester } from "./latarKaya";
import { Debu } from "./stikBenda";
import { halus } from "./stikAlat";

const Tangga: React.FC<{ nyala: boolean }> = ({ nyala }) => { const batu = useMemo(() => plester("#d9cdb8", 31), []), baji = useMemo(() => { const q = new THREE.Shape(); q.moveTo(LANDAI.x0, 0); q.lineTo(LANDAI.x1, LANDAI.y); q.lineTo(LANDAI.x1, 0); q.closePath(); return new THREE.ExtrudeGeometry(q, { depth: 2, bevelEnabled: false }); }, []), L = 5, ujung = TANGGA.x + TANGGA.maju * (TANGGA.n - 1);
  return <group><mesh geometry={baji} position={[0, 0, -1.2]} material={batu} castShadow receiveShadow /><Balok p={[(LANDAI.x1 + L) / 2, LANDAI.y / 2, -0.2]} u={[L - LANDAI.x1, LANDAI.y, 2]} s={0.008} m={batu} />
    {Array.from({ length: TANGGA.n }, (_, k) => { const x = TANGGA.x + k * TANGGA.maju, y = LANDAI.y + k * TANGGA.naik; return <React.Fragment key={k}><Balok p={[(x + L) / 2, y + TANGGA.naik / 2, -0.2]} u={[L - x, TANGGA.naik, 2]} s={0.012} m={batu} /><Balok p={[x + 0.035, y + TANGGA.naik + 0.001, -0.2]} u={[0.05, 0.008, 1.96]} s={0.003} w="#b5603c" /></React.Fragment>; })}
    <Tiang p={[BEL[0] + 0.14, 1.2, BEL[2]]} a={0.07} t={1.15} w="#2f4a48" l={0.3} r={0.4} /><Balok p={[BEL[0] + 0.12, BEL[1] + 0.02, BEL[2]]} u={[0.16, 0.36, 0.24]} s={0.03} w="#35505f" r={0.35} /><mesh position={[BEL[0] + 0.025, BEL[1], BEL[2]]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.055, 0.055, 0.05, 20]} /><meshStandardMaterial color={nyala ? "#ffd25a" : "#e0563c"} emissive={nyala ? "#ffb52a" : "#300"} emissiveIntensity={nyala ? 1.6 : 0.3} /></mesh>
    <group position={[ujung + 2.3, 0.64, -1.1]}><Balok p={[0, 1.15, 0]} u={[1.1, 2.3, 0.12]} s={0.03} w="#3f8a7a" /><Balok p={[0, 1.4, 0.05]} u={[0.8, 1.4, 0.08]} s={0.03} w="#bfe0e4" r={0.1} /></group></group>; };
export const Isian: Isi<Record<string, never>> = ({ s, f, g, tangan }) => { const naik = s.id === "g1", hp = s.id === "g2" ? tangan("anton", 1) : undefined; return <>
  <LantaiBatu p={[0, 0, -14]} uk={[16, 40]} dekat={12} benih={5} />
  {[["KANTOR POS", "#f2c9a0", "#3f8a7a", "#2f5f58"], ["KOPI SENJA", "#a9cfc4", "#e0563c", "#a63d2c"], ["BUKU LAMA", "#f0dc9c", "#4a78b4", "#33528a"], ["ES LEMON", "#c6d8ea", "#f2b63a", "#c2821f"]].map(([n, w, a, p], i) => <group key={n} position={[-6.6 + i * 4.4, 0, naik ? -4.6 : -6]}><Toko nama={n} l={4.3} t={7.6 + (i % 2) * 2} w={w} a={a} b="#fff3dc" daun={a} papan={p} benih={520 + i} /></group>)}
  <Pohon x={-2.9} z={-3.4} benih={12} />{!naik && <Pohon x={3.1} z={-3.9} benih={33} />}
  {naik && <Tangga nyala={g >= 108 && g < 122} />}
  {s.id === "g0" && <><group position={[POT, 0, 0]}><Tiang p={[0, 0.13, 0]} a={0.2} b={0.15} t={0.26} w="#c0683f" /><Dedaunan n={150} p={[0, 0.34, 0]} l={[0.2, 0.12, 0.2]} s={0.11} benih={71} palet={HIJAU} f={f} angin={0.04 + 0.12 * halus(46, 52, g) * (1 - halus(56, 80, g))} /></group><Debu pos={[1.15, 0.03, 0.05]} t={(g - 63) / 30} s={0.28} /></>}
  {hp && <Balok p={[hp[0], hp[1] + 0.07, hp[2] + 0.04]} u={[0.13, 0.24, 0.025]} s={0.012} w="#2b2830" />}</>; };
export const KlipGerak: React.FC = () => <KlipStik shotDi={shotDi} Isi={Isian} jam={() => 15.8} cahaya={{ hadap: 0.5, sinar: 0.6, pendar: 0.4, lembut: true, luas: 12, petaBayang: 2048 }} />;
