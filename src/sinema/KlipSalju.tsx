// Gambar video salju: palang, lidah, es, teh, dan dunia kecil di ujung lidah.
import React from "react";
import { AirMata, Aliran, BukuTaruhan, BungaEs, Cangkir, DuniaLidah, JamSaku, Lidah, SaljuDunia, Sarung, Selancar, Termos, Uang, Uap } from "./SaljuDunia";
import { Debu } from "./stikBenda";
import { Isi, KlipStik } from "./KlipStik";
import { V3, acak } from "./kampung/bahan";
import { RUPA } from "./TokohKampung";
import { GUNDUK } from "./saljuTempat";
import { Benda, shotDi } from "./saljuCerita";

const Hembus: React.FC<{ pos: V3; f: number }> = ({ pos, f }) => <>{Array.from({ length: 14 }, (_, i) => { const q = (f / 22 + i / 14) % 1; return <mesh key={i} position={[pos[0] + (acak(i) - 0.5) * 0.5 * q, pos[1] - 0.12 * q + 0.1 * acak(i * 3) * q, pos[2] + 0.1 + 0.5 * q]} scale={0.03 + 0.1 * q}><sphereGeometry args={[1, 12, 9]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.42 * (1 - q)} depthWrite={false} /></mesh>; })}</>;
const IsiSalju: Isi<Benda> = ({ s, b = {}, f, g, tangan }) => {
  if (b.mikro) return <DuniaLidah m={b.mikro} f={f} />;
  const O = s.orang(g), cari = (n: string) => O.find((o) => o.siapa === n), ke = s.kamera(g).ke, T = (n: Parameters<typeof tangan>[0], i: 0 | 1) => tangan(n, i);
  const mulut = (n: string): V3 | undefined => { const o = cari(n); if (!o) return; const r = RUPA[o.siapa], [kx, ky] = o.s.kepala, my = o.siapa === "anton" ? 0.5 : 0.44; return [o.pos[0] + (o.s.condong * 1.35 + kx * r.kepala[0] * 0.46 + (kx * 0.07 + o.s.condong * 0.35 - o.s.miring) * r.kepala[1] * 0.5) * r.u, o.pos[1] + (1.075 + o.s.naik + r.kepala[1] * (1 - my) + ky * 0.06 - 0.03) * r.u, o.pos[2] + 0.03]; };
  const M = mulut("raka");
  return <><SaljuDunia palang={b.palang ?? 0} getar={b.getar} hijau={b.hijau} menit={b.menit} gunduk={b.gunduk} pusat={[ke[0], 0, ke[2]]} />
    {b.lidah?.map((l, i) => { const m = mulut(l.siapa); return m && <React.Fragment key={i}><Lidah a={m} b={l.ke} /><BungaEs pos={[l.ke[0], l.ke[1] + 0.01, l.ke[2] + 0.03]} k={(l.es ?? 1) * 0.95} /></React.Fragment>; })}
    {b.airmata && M && <AirMata pos={[M[0], M[1] + 0.06, M[2]]} k={b.airmata} />}
    {b.semburan && M && <Hembus pos={M} f={f} />}
    {b.sisa !== undefined && b.sisa > 0 && b.lidah && Array.from({ length: 16 }, (_, i) => { const t = b.sisa! / 30, a = acak(i * 3) * 6.28, p = b.lidah![0]?.ke ?? [-0.25, 2.3, 0.35]; return <mesh key={i} position={[p[0] + Math.cos(a) * t * (0.4 + acak(i)), p[1] + Math.sin(a) * t * 0.6 - 3 * t * t, p[2] + 0.05]} rotation={[i, t * 9, i]} scale={0.022 + 0.02 * acak(i * 5)}><tetrahedronGeometry args={[1, 0]} /><meshPhysicalMaterial color="#bfe8ff" emissive="#62b8ee" emissiveIntensity={0.3} roughness={0.05} /></mesh>; })}
    {s.id === "jatuh" && <Debu pos={[GUNDUK[0], 0.35, GUNDUK[2] + 0.2]} t={(g - 13) / 30} s={1.15} warna="#ffffff" n={30} />}
    {b.termos && cari("oma") && (() => { const p = T("oma", 1), pp: V3 = [p[0], p[1] + 0.02, p[2] + 0.1]; return <><Termos pos={pp} miring={b.termos.miring} buka={b.termos.buka} />{b.termos.uap ? <Uap pos={[pp[0] - 0.2 * Math.sin(b.termos.miring), pp[1] + 0.22, pp[2]]} f={f} k={b.termos.uap} /> : null}</>; })()}
    {b.cangkir && cari(b.cangkir.siapa) && (() => { const i = s.id === "semur" ? 0 : 1, p = T(b.cangkir.siapa, i); return <Cangkir pos={[p[0] + 0.05, p[1] + 0.05, p[2] + 0.09]} miring={b.cangkir.miring} isi={b.cangkir.isi} />; })()}
    {b.alir && <Aliran {...b.alir} f={f} />}
    {b.botol !== undefined && cari("cici") && (() => { const p = T("cici", 1); return <group position={[p[0], p[1] + 0.02, p[2] + 0.07]} rotation={[0, 0, -b.botol]}><mesh castShadow><cylinderGeometry args={[0.055, 0.055, 0.22, 20]} /><meshStandardMaterial color="#3fa0d8" roughness={0.3} /></mesh><mesh position={[0, 0.14, 0]}><cylinderGeometry args={[0.025, 0.05, 0.07, 16]} /><meshStandardMaterial color="#fff3d8" /></mesh></group>; })()}
    {b.selancar && <Selancar {...b.selancar} f={f} />}
    {b.sarung?.map((q, i) => <Sarung key={i} {...q} />)}
    {b.jam && cari("anton") && (() => { const p = T("anton", 1); return <JamSaku pos={[p[0], p[1] + 0.06, p[2] + 0.07]} />; })()}
    {b.buku && cari("cici") && (() => { const p = T("cici", 0); return <BukuTaruhan pos={[p[0] - 0.05, p[1] - 0.02, p[2] + 0.1]} isi={b.buku} />; })()}
    {b.uang && <Uang pos={b.uang} rot={0.12 * Math.sin(f / 5)} />}
  </>;
};
export const DuniaSalju: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiSalju} jam={() => 8.9} />;
