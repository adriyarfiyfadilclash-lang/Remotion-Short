// Gambar video kabel. Semua gerak dari kabelCerita.ts.
import React from "react";
import type { V3 } from "../AudioSystem";
import { Angkot, Asap, Bambu, Burung, KabelDunia, Kilat, MobilPetugas, Nyala, Percik, Riak, UJUNG_KABEL } from "./KabelDunia";
import { Benda, shotDi } from "./kabelCerita";
import { Isi, KlipStik } from "./KlipStik";
import { RUPA } from "./TokohKampung";

const geser = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const IsiKabel: Isi<Benda> = ({ s, b, f, g, tangan }) => {
  if (!b) return null;
  const T = s.orang(g), kaki = (siapa: string, i: 0 | 1): V3 => { const o = T.find((x) => x.siapa === siapa)!, u = RUPA[o.siapa].u; return [o.pos[0] + o.s.kaki[i][0] * u, o.pos[1] + o.s.kaki[i][1] * u + 0.03, o.pos[2] + 0.08]; };
  const depan = (v: V3) => geser(v, 0, 0, 0.1);
  return <>
    <KabelDunia roboh={b.roboh} /><Angkot x={b.angkot} guncang={b.guncang} />
    {!!b.percik && b.percik > 0.03 && <Percik pos={UJUNG_KABEL} f={f} kuat={b.percik} />}
    {b.arus === "mobil" && <>{([[[-1.5, 2.5, 0.8], [-1.72, 1.2, 0.95]], [[-1.72, 1.2, 0.95], [-1.3, 0.1, 0.95]], [[1.5, 2.5, 0.8], [1.85, 1.3, 0.95]], [[1.85, 1.3, 0.95], [1.32, 0.1, 0.95]], [[-1.5, 2.5, 0.8], [1.5, 2.5, 0.8]]] as [V3, V3][]).map(([p, q], i) => <Kilat key={i} a={p} b={q} f={f + i * 9} kuat={0.9} tebal={0.03} />)}</>}
    {b.arus === "badan" && (() => { const o = T.find((x) => x.siapa === "togar")!, h = depan(tangan("togar", 0)), d = geser(o.pos, 0.02, 1.0, 0.12), k = depan(kaki("togar", 1)); return <><Kilat a={h} b={d} f={f} kuat={0.7} tebal={0.026} /><Kilat a={d} b={k} f={f + 5} kuat={0.8} tebal={0.026} /></>; })()}
    {b.arus === "kaki" && (() => { const o = T.find((x) => x.siapa === "togar")!, p = geser(o.pos, 0, 0.62, 0.12); return <><Kilat a={depan(kaki("togar", 0))} b={p} f={f} kuat={0.6} tebal={0.024} /><Kilat a={p} b={depan(kaki("togar", 1))} f={f + 7} kuat={0.6} tebal={0.024} /></>; })()}
    {b.bambu && (() => { const a = tangan("slamet", 1), c = tangan("slamet", 0), d = c.map((v, i) => v - a[i]) as V3, L = Math.hypot(...d), u = (k: number) => a.map((v, i) => v + (d[i] / L) * k + (i === 2 ? 0.06 : 0)) as V3; return <><Bambu a={u(-0.7)} b={u(2.3)} />{b.arus === "bambu" && <><Kilat a={u(2.3)} b={u(0)} f={f} kuat={0.7} tebal={0.026} /><Kilat a={u(0)} b={depan(kaki("slamet", 0))} f={f + 5} kuat={0.8} tebal={0.026} /></>}</>; })()}
    {!!b.riak && b.riak > 0.02 && <Riak pusat={[-0.9, 0, 0.9]} f={f} kuat={b.riak} />}
    {!!b.asap && b.asap > 0.02 && <Asap pos={[-1.75, 1.1, 0.5]} f={f} kuat={b.asap} />}{!!b.api && b.api > 0.02 && <Nyala pos={[-1.7, 1.12, 0.66]} f={f} kuat={b.api} />}
    {b.burung && [[-12.55, "#8a6a4c"], [-11.95, "#6f7f8c"], [-11.35, "#9a7a54"]].map(([x, w], i) => <Burung key={i} pos={[x as number, 5.875, -3.3]} f={f} benih={i} warna={w as string} />)}
    {b.petugas !== undefined && <MobilPetugas x={b.petugas} z={-0.4} f={f} />}
  </>;
};
export const DuniaKabel: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiKabel} jam={() => 16.3} />;
