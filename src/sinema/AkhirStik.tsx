// Lapisan akhir bersama video stickman: dunia yang sudah dirender, teks 1-3 kata berwarna per tokoh, tulisan tambahan, dan suara campuran.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { huruf } from "./KlipStik";

type D = { id: string; siapa: string; f: number; n: number };
type Kata = Record<string, [string, number][]>;
const potong = (dialog: D[], kata: Kata) => dialog.flatMap((d) => {
  const w = kata[d.id].map(([t, a]) => ({ t, f: d.f + Math.round(a * 30) })), hasil: { siapa: string; w: typeof w; dari: number; sampai: number }[] = [];
  let k: typeof w = [];
  w.forEach((x, i) => { k.push(x); const pjg = k.map((y) => y.t).join(" ").length, lanjut = i < w.length - 1 ? w[i + 1].t.length : 99; if (/[.,?!]$/.test(x.t) || k.length >= 3 || pjg + lanjut > 17 || i === w.length - 1) { hasil.push({ siapa: d.siapa, w: k, dari: k[0].f, sampai: 0 }); k = []; } });
  hasil.forEach((x, i) => { x.sampai = i < hasil.length - 1 ? hasil[i + 1].dari : d.f + d.n + 6; });
  return hasil;
});
/** Tulisan besar yang meletup masuk. */
export const Letup: React.FC<{ f: number; dari: number; atas: number; uk: number; warna: string; miring?: number; children: React.ReactNode }> = ({ f, dari, atas, uk, warna, miring = -3, children }) => f < dari ? null : <div style={{ position: "absolute", top: atas, width: "100%", textAlign: "center", fontFamily: "Lilita", fontSize: uk, lineHeight: 1, color: warna, WebkitTextStroke: `${uk * 0.19}px #fff6e4`, paintOrder: "stroke fill", filter: "drop-shadow(0 9px 0 rgba(20,14,12,.55))", transform: `scale(${interpolate(f - dari, [0, 4, 8], [0.5, 1.12, 1], { extrapolateRight: "clamp" })}) rotate(${miring}deg)` }}>{children}</div>;
export const AkhirStik: React.FC<{ nama: string; dialog: D[]; kata: unknown; warna: Record<string, string>; children?: React.ReactNode }> = ({ nama, dialog, kata, warna, children }) => {
  const f = useCurrentFrame(), [h] = useState(() => delayRender("font")), [W] = useState(() => potong(dialog, kata as Kata)), k = [...W].reverse().find((x) => f >= x.dari && f < x.sampai);
  useEffect(() => { huruf().finally(() => continueRender(h)); }, [h]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={staticFile(`uji/${nama}/dunia.mp4`)} muted style={{ width: "100%", height: "100%" }} />
      {children}
      {k && <div style={{ position: "absolute", top: 1330, left: 60, right: 60, textAlign: "center", fontFamily: "Lilita", fontSize: 92, lineHeight: 1.05, transform: `scale(${interpolate(f - k.dari, [0, 2, 5], [0.88, 1.05, 1], { extrapolateRight: "clamp" })})`, WebkitTextStroke: "19px #17110f", paintOrder: "stroke fill", filter: "drop-shadow(0 7px 0 rgba(0,0,0,.35))" }}>
        {k.w.map((x, i) => <span key={i} style={{ color: f >= x.f && (i === k.w.length - 1 || f < k.w[i + 1].f) ? warna[k.siapa] : "#fff" }}>{x.t.replace(/[.,]$/, "")}{i < k.w.length - 1 ? " " : ""}</span>)}
      </div>}
      <Audio src={staticFile(`uji/${nama}/suara.wav`)} />
    </AbsoluteFill>
  );
};
