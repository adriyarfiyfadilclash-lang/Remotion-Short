// Gambar video monyet: tebing wisata, monyet 2D bergaris tinta, barang yang berpindah tangan, dan pandangan mata monyet (kelabu, hanya barang berharga yang bersinar).
import React from "react";
import type { V3 } from "../AudioSystem";
import { Balok, Tiang } from "./ContohLatar";
import { Isi, KlipStik } from "./KlipStik";
import { Hp, Kacang, KameraPeneliti, Kunci, Monyet, PanggilanMama, Pendar, Pisang, tanganMonyet, TebingWisata, Tebusan, Telur, Topi } from "./MonyetDunia";
import { MONYET, SiapaMonyet } from "./monyetGambar";
import { Barang, Benda, shotDi } from "./monyetCerita";
import { arahKe } from "./stikAlat";
import { Kawanan } from "./stikHidup";
import { RUPA, Siapa } from "./TokohKampung";

type Letak = (b: Barang) => V3 | undefined;
const letakBarang = (s: Parameters<Isi<Benda>>[0]["s"], b: Benda, g: number, tangan: Parameters<Isi<Benda>>[0]["tangan"]): Letak => { const kam = s.kamera(s.n / 2).dari, O = s.orang(g); return (q) => { if (q.p) return q.p; const [n, i] = q.di!; if (n in MONYET) { const k = b.kera?.find((x) => x.siapa === n); if (!k) return undefined; const h = tanganMonyet(n as SiapaMonyet, k.p, arahKe(kam, k.p), k.s.tangan[i]); return [h[0], h[1], h[2] + 0.05]; } const o = O.find((x) => x.siapa === n); if (!o) return undefined; if (q.j === "kulit") { const u = RUPA[o.siapa].u; return [o.pos[0] + (o.s.kepala[0] * 0.1 + o.s.condong * 0.9 + 0.03) * u, o.pos[1] + (1.52 + o.s.naik) * u, o.pos[2] + 0.05]; } const h = tangan(n as Siapa, i); return [h[0], h[1], h[2] + 0.06]; }; };
const Satu: React.FC<{ b: Barang; p: V3; f: number }> = ({ b, p, f }) => { const r = b.rot ?? [0, 0, 0], s = b.s ?? 1; switch (b.j) {
  case "hp": return <Hp p={p} rot={r} s={s} nyala={b.nyala} getar={b.getar} />;
  case "pisang": return <Pisang p={p} rot={r} s={s} />; case "telur": return <Telur p={p} rot={r} s={s} />; case "kacang": return <Kacang p={p} rot={r} s={s} />; case "kunci": return <Kunci p={p} rot={r} s={s} kilau={b.kilau} />; case "topi": return <Topi p={p} rot={r} s={s} />;
  case "kulit": return <group position={p} rotation={[0.2, 0, 0.5]} scale={1.05}><Kacang p={[0, 0, 0]} /></group>;
  case "kacamata": return <group position={p} scale={s}>{[-0.07, 0.07].map((x) => <mesh key={x} position={[x, 0.02, 0]}><torusGeometry args={[0.055, 0.012, 8, 22]} /><meshStandardMaterial color="#d8342c" /></mesh>)}<Balok p={[0, 0.03, 0]} u={[0.05, 0.014, 0.014]} s={0.004} w="#d8342c" /></group>;
  case "tas": return <group position={[p[0], p[1] - 0.17, p[2]]}><Balok p={[0, 0, 0]} u={[0.34, 0.26, 0.14]} s={0.05} w="#8a5a34" /><Balok p={[0, 0.07, 0.03]} u={[0.35, 0.13, 0.13]} s={0.04} w="#a8703f" /><mesh position={[0, 0.02, 0.1]}><sphereGeometry args={[0.022, 10, 8]} /><meshStandardMaterial color="#f2c440" /></mesh></group>;
  case "bekal": return <group position={[p[0] + 0.13, p[1] - 0.02, p[2] + 0.06]}><Balok p={[0, 0, 0]} u={[0.38, 0.11, 0.24]} s={0.03} w="#f4c944" />{[-0.11, 0, 0.11].map((x, i) => <mesh key={x} position={[x, 0.07, 0.02]} scale={[0.055, 0.045, 0.06]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={["#fffdf4", "#e0563c", "#7fae4a"][i]} /></mesh>)}</group>;
  default: return <group position={[p[0], p[1] + 0.06, p[2]]} rotation={[0, 0, 0.1 + 0.03 * Math.sin(f / 5)]}><Balok p={[0, 0, 0]} u={[0.22, 0.3, 0.08]} s={0.03} w="#e0702c" /><Tiang p={[0, 0.02, 0.045]} rot={[Math.PI / 2, 0, 0]} a={0.07} t={0.01} w="#ffe08a" /></group>; } };
const IsiMonyet: Isi<Benda> = ({ s, b = {}, f, g, tangan }) => { const k = s.kamera(g), kam = s.kamera(s.n / 2).dari, L = letakBarang(s, b, g, tangan);
  return <><TebingWisata f={f} kam={k.dari} guncang={b.guncang} /><Kawanan p={[-16, 5, -34]} f={f % 800} n={5} laju={[0.05, 0.003, 0]} warna="#f4f6f4" />{b.kera?.map((m) => <Monyet key={m.siapa} siapa={m.siapa} p={m.p} arah={arahKe(kam, m.p)} s={m.s} />)}{b.barang?.map((q, i) => { const p = L(q); return p && <Satu key={i} b={q} p={p} f={f} />; })}{b.kamera && <KameraPeneliti p={b.kamera[0]} arah={b.kamera[1]} />}
    {b.mama !== undefined && <PanggilanMama p={[0.95, 1.58, -0.7]} mama={b.mama} bos={{ tangan: [[-0.2, 0.2], [0.2, 0.2]], waktu: g, buka: 1.4, alis: 0.9, kepala: [0.15 * Math.sin(g / 9), 0], mata: [0, 0.1], mulut: g > 24 ? 0.5 + 0.3 * Math.sin(g / 2) : 0, senyum: 0.5 }} />}</>; };
/** Yang tetap berwarna di mata monyet: barang berharga dan tebusannya. */
const Berharga: Isi<Benda> = ({ s, b = {}, f, g, tangan }) => { const L = letakBarang(s, b, g, tangan); return <><ambientLight intensity={2.2} /><directionalLight position={[2, 4, 5]} intensity={2} />{b.barang?.map((q, i) => { const p = q.k ? L(q) : undefined; return p && <React.Fragment key={i}><Pendar p={[p[0], p[1], p[2] - 0.03]} s={0.95 * q.k!} kuat={0.8 * Math.min(1, q.k!)} /><Satu b={q} p={p} f={f} /></React.Fragment>; })}{b.tebus?.map((t, i) => <Tebusan key={i} {...t} f={f} />)}</>; };
const KELABU = ["matamonyet", "tebusan", "tutuptoko"];
export const DuniaMonyet: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiMonyet} Lapis={Berharga} saring={(id) => (KELABU.includes(id) ? "grayscale(0.92) brightness(0.72) contrast(1.05)" : undefined)} jam={() => 8.7} cahaya={{ hadap: 0.55, sinar: 0.3, pendar: 0.34, lembut: true, gradasi: true, luas: 13, petaBayang: 2048 }} />;
