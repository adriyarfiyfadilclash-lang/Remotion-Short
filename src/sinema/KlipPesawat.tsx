// Gambar video pesawat: kabin, botol, butir udara, telinga, dan pesawat dari luar.
import React from "react";
import { Botol, Buku, DuniaBotol, DuniaTelinga, IsiTas, KabinDunia, Kacamata, LandasanDunia, LuarDunia, Permen, Sumpit, Udara } from "./PesawatDunia";
import { Isi, KlipStik } from "./KlipStik";
import { acak, V3 } from "./kampung/bahan";
import { RUPA } from "./TokohKampung";
import { BOTOL } from "./pesawatTempat";
import { Benda, bunyi, cerita, shotDi } from "./pesawatCerita";

const IsiPesawat: Isi<Benda> = ({ s, b = {}, f, g, tangan }) => {
  if (b.telinga) return <DuniaTelinga f={f} e={b.telinga} />;
  if (b.mikroBotol) return <DuniaBotol f={f} {...b.mikroBotol} />;
  if (b.luar) return <LuarDunia f={f} {...b.luar} />;
  if (b.darat) return <LandasanDunia f={f} {...b.darat} />;
  const O = s.orang(g), cari = (n: string) => O.find((o) => o.siapa === n), P = (n: "vero" | "danu" | "mira" | "bubu", i: 0 | 1): V3 | undefined => (cari(n) ? tangan(n, i) : undefined);
  const muka = (n: string): V3 | undefined => { const o = cari(n); if (!o) return; const r = RUPA[o.siapa], [kx, ky] = o.s.kepala; return [o.pos[0] + (o.s.condong * 1.2 + kx * r.kepala[0] * 0.46) * r.u, o.pos[1] + (1.075 + r.kepala[1] + o.s.naik + ky * 0.06 - 0.02) * r.u, o.pos[2] + 0.03]; };
  const vt = P("vero", 0), v1 = P("vero", 1), d0 = P("danu", 0), m1 = P("mira", 1), mb = muka("bubu"), mv = muka("vero"), gp = b.geserBotol ?? 0;
  return <><KabinDunia awan={b.awan} sabuk={b.sabuk} />
    {b.botol !== undefined && !b.pegangBotol && <Botol pos={[BOTOL[0] + gp, BOTOL[1], BOTOL[2]]} s={0.165} remuk={b.botol} f={f} gemetar={b.gemetar} />}
    {b.pegangBotol && vt && <Botol pos={[vt[0] + 0.1, vt[1] - 0.02, vt[2] + 0.12]} s={0.165} remuk={0} tutup={b.tutup} f={f} />}
    {b.sumpit && v1 && <Sumpit a={[v1[0] + 0.06, v1[1] + 0.03, v1[2] + 0.05]} b={b.sumpit} />}
    {b.buku && d0 && <Buku pos={[d0[0] + 0.03, d0[1] + 0.02, d0[2] + 0.08]} />}
    {b.tas && m1 && <IsiTas pos={[m1[0] + 0.1, m1[1] - 0.18, m1[2] + 0.14]} g={g} />}
    {!!b.udaraKabin && Array.from({ length: b.udaraKabin }, (_, i) => <Udara key={i} pos={[-2.0 + 1.9 * acak(i * 3) + 0.12 * Math.sin(f / 23 + i), 1.05 + 1.0 * acak(i * 7) + 0.07 * Math.sin(f / 17 + i * 2), 0.55 + 0.5 * acak(i * 5)]} s={0.062} muka="santai" lihat={Math.sin(f / 30 + i)} />)}
    {b.anting !== undefined && mv && <Udara pos={[mv[0] + 0.3 + 0.5 * (1 - b.anting), mv[1] - 0.05 + 0.5 * (1 - b.anting), mv[2] + 0.1]} s={0.07} muka="senang" lihat={-1} />}
    {b.permen && <Permen {...b.permen} s={0.055} />}
    {b.kacamata && mb && <Kacamata pos={[mb[0], mb[1] + 0.005, mb[2] + 0.02]} s={0.72} />}
  </>;
};
const R = bunyi().redam, mati = (f: number) => f >= R[0] && f < R[1];
/** Selama telinga tersumbat, dunia di dalam kabin ikut pudar; warnanya kembali bersama suaranya. */
export const DuniaPesawat: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiPesawat} jam={() => 16.8} saring={(id, g) => { const s = cerita().find((x) => x.id === id)!; return s.benda(0)?.telinga || s.benda(0)?.mikroBotol || s.benda(0)?.luar || ["renggang"].includes(id) || !mati(s.mulai + g) ? undefined : "saturate(0.55) brightness(0.9) contrast(0.96)"; }} />;
