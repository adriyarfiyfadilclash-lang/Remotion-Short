// Gambar video kaporit: kolam berkanopi di atas air, dan dunia butir kaporit di bawahnya.
import React from "react";
import type { V3 } from "../AudioSystem";
import { acak } from "./kampung/bahan";
import { BanBebek, KolamRenang, Mengapung, Pelampung, Peluit } from "./KaporitDunia";
import { Benda, shotDi } from "./kaporitCerita";
import { MEJA } from "./kaporitTempat";
import { Isi, KlipStik } from "./KlipStik";
import { AwanKuning, BawahAir, Butir, Cipratan, DASAR, Gas, Kotoran, Mahkota } from "./stikAir";
import { halus, jepit } from "./stikAlat";
import { RUPA } from "./TokohKampung";

/** Babak di bawah air, semua dihitung dari q (0..1) dan nomor frame. */
const Dalam: React.FC<{ f: number; g: number; babak: NonNullable<Benda["dalam"]>["babak"]; q: number }> = ({ f, g, babak, q }) => {
  const keruh = babak === "kuning" ? 0.35 * q : babak === "habis" ? 0.6 : babak === "lemas" ? 0.45 : babak === "datang" ? 0.45 * (1 - q) : 0;
  return <><BawahAir f={f} keruh={keruh} />
    {/* Barisan penjaga, berbaris dari kiri ke kanan */}{babak === "jaga" && Array.from({ length: 18 }, (_, i) => { const b = i % 3, k = Math.floor(i / 3), x = ((k * 0.95 + g * 0.022 + b * 0.3 + 2.8) % 5.7) - 2.85; return <Butir key={i} f={f} i={i} p={[x, -0.55 + b * 0.72 + 0.07 * Math.abs(Math.sin(g / 5 + i)), 0.9 - b * 1.1]} s={0.25 - b * 0.02} arah={0.45} />; })}
    {babak === "kotor" && <>{Array.from({ length: 9 }, (_, i) => { const a = i * 0.7, x = -1.7 + 3.4 * ((i % 3) / 2) * 1 + 0.12 * Math.sin(a), y = -0.75 + Math.floor(i / 3) * 0.62; return <Butir key={i} f={f} i={i} marah p={[x + 0.05 * Math.sin(g / 4 + i), y + 0.04 * Math.cos(g / 5 + i), 1.25 - 0.3 * Math.floor(i / 3)]} s={0.2} arah={0.2 * Math.sin(i)} />; })}{Array.from({ length: 8 }, (_, i) => { const t = jepit(q * 1.5 - i * 0.05), x = -1.5 + (i % 4) * 1.0 + 0.1 * Math.sin(i * 5); return <Kotoran key={i} f={f} i={i} jenis={i % 2 ? "daki" : "keringat"} s={0.15} p={[x, 2.1 - t * (1.9 + 0.3 * (i % 3)), 0.9 - 0.1 * (i % 2)]} />; })}</>}
    {babak === "kuning" && <><AwanKuning p={[0.35, 1.95, 0.1]} f={f} besar={0.15 + 1.25 * halus(0.05, 0.9, q)} />{Array.from({ length: 7 }, (_, i) => <Butir key={i} f={f} i={i} marah p={[-1.5 + i * 0.5 + 0.04 * Math.sin(g / 5 + i), 0.05 + 0.3 * Math.sin(i * 2.3) + 0.03 * Math.cos(g / 6 + i), 1.1]} s={0.18} arah={0.35 - i * 0.05} lelah={0.35 * q} />)}</>}
    {/* Penjaga lelah satu per satu lalu menjadi gelembung hijau yang naik */}{babak === "habis" && Array.from({ length: 13 }, (_, i) => { const t0 = 0.12 + 0.045 * i, gas = halus(t0, t0 + 0.12, q), naik = Math.max(0, q - t0 - 0.06) * 3.4, x = -1.5 + (i % 5) * 0.75 + 0.15 * acak(i), y = -0.7 + Math.floor(i / 5) * 0.62; return <Butir key={i} f={f} i={i} gas={gas} lelah={halus(0, t0, q)} p={[x + 0.12 * Math.sin(g / 7 + i) * gas, Math.min(2.35, y + naik), 0.9 - 0.25 * Math.floor(i / 5)]} s={0.21} />; })}
    {babak === "lemas" && <>{[-0.75, 0.0, 0.78].map((x, i) => <Butir key={x} f={f} i={i} lelah={1} p={[x, DASAR + 0.26 + 0.02 * Math.sin(g / 12 + i), 0.5 - 0.3 * Math.abs(x)]} s={0.3} arah={-x * 0.3} />)}{Array.from({ length: 9 }, (_, i) => <Kotoran key={i} f={f} i={i} jenis={i % 3 ? "keringat" : "daki"} s={0.1} p={[-1.5 + i * 0.37, -1.15 + 0.35 * Math.sin(i * 2), -0.5]} />)}</>}
    {babak === "datang" && <>{[-0.75, 0.0, 0.78].map((x, i) => <Butir key={x} f={f} i={i} lelah={1 - halus(0.35, 0.6, q)} p={[x, DASAR + 0.28 + 0.12 * Math.abs(Math.sin(g / 4 + i)) * halus(0.5, 0.65, q), 0.5 - 0.3 * Math.abs(x)]} s={0.3} arah={-x * 0.3} />)}{Array.from({ length: 16 }, (_, i) => { const t = halus(0.02 * i, 0.3 + 0.02 * i, q); return <Butir key={`b${i}`} f={f} i={i + 9} p={[-2.0 + (i % 6) * 0.8 + 0.2 * acak(i), 2.9 - t * (3.9 - 0.7 * Math.floor(i / 6)) + 0.04 * Math.sin(g / 6 + i), -0.3 - 0.5 * Math.floor(i / 6)]} s={0.22} />; })}</>}
  </>;
};
const IsiKaporit: Isi<Benda> = ({ s, b = {}, f, g, tangan }) => {
  if (b.dalam) return <Dalam f={f} g={g} {...b.dalam} />;
  const O = s.orang(g), ada = (n: string) => O.find((o) => o.siapa === n), k = s.kamera(g), badan = O.filter((o) => o.pos[1] < -0.3 && o.pos[1] > -1.3).map((o) => [o.pos[0], o.pos[2]] as [number, number]), yuni = ada("yuni"), ya = b.kotak && yuni ? [tangan("yuni", 0), tangan("yuni", 1)] : undefined, pel = b.peluit && tangan(b.peluit, 1), di = ada("dito"), bg = ada("bagas");
  const hidung = (n: string): V3 | undefined => { const o = ada(n); return o && [o.pos[0] + 0.03, o.pos[1] + 1.38 * RUPA[o.siapa].u, o.pos[2] + 0.12]; };
  return <><KolamRenang f={f} kam={k.dari} riak={b.riak} badan={badan} hangat={b.hangat} pancur={b.pancur} sup={b.sup} tali={b.tali} kotak={ya ? [(ya[0][0] + ya[1][0]) / 2, (ya[0][1] + ya[1][1]) / 2 + 0.03, ya[0][2] + 0.14] : [MEJA[0] + 0.1, 0.74, MEJA[2] - 0.3]} />
    {b.ciprat?.map((c, i) => <React.Fragment key={i}><Cipratan {...c} benih={i * 31 + 1} />{c.besar > 0.85 && c.p[1] < 0 && <Mahkota p={c.p} t={c.t} besar={c.besar * 0.42} />}</React.Fragment>)}
    {b.ban === "dito" && di && <BanBebek p={[di.pos[0], -0.03 + 0.02 * Math.sin(f / 10), di.pos[2]]} arah={-0.25} miring={0.03 * Math.sin(f / 13)} s={1.05} />}{b.ban && b.ban !== "dito" && <BanBebek p={[b.ban[0], b.ban[1] + 0.02 * Math.sin(f / 10), b.ban[2]]} arah={-0.5 + 0.3 * Math.sin(f / 40)} />}
    {b.apung && <Mengapung p={b.apung} f={f} />}{pel && <Peluit p={[pel[0], pel[1] + 0.02, pel[2] + 0.06]} s={1.25} />}
    {b.angkat && bg && (() => { const t = tangan("bagas", 1); return <Pelampung p={[t[0], t[1] + 0.22, t[2] + 0.03]} rot={[0, 0, 0.15 * Math.sin(g / 5)]} />; })()}
    {b.gas?.map((q, i) => { const h = hidung(q.siapa); return h && q.kuat > 0 && <Gas key={i} a={q.dari} b={h} f={f + i * 17} kuat={q.kuat} />; })}
  </>;
};
const BAWAH = ["jaga", "kotor", "kuning", "habis", "lemas", "datang"];
export const DuniaKaporit: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiKaporit} jam={(id) => (BAWAH.includes(id) ? 12 : 9.4)} cahaya={{ hadap: 0.5, sinar: 0.28, pendar: 0.34, lembut: true, gradasi: true, luas: 13, petaBayang: 2048 }} />;
