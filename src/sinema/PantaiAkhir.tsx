// Lapisan akhir video pantai: dunia yang sudah dirender, teks 1-3 kata, nama arus, dan suara campuran.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { dialog, shotDi, totalCerita } from "./pantaiCerita";
import kata from "./pantaiKata.json";

const useFont = () => {
  const [h] = useState(() => delayRender("font"));
  useEffect(() => { const f = new FontFace("Lilita", `url(${staticFile("font/lilita-one.woff2")}) format("woff2")`); f.load().then(() => { (document.fonts as unknown as Set<FontFace>).add(f); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
};
const WARNA: Record<string, string> = { narator: "#ffd84a", mila: "#6fe0d6", lala: "#ff9db4", damar: "#ffb45c" };
const W = dialog().flatMap((d) => {
  const w = (kata as unknown as Record<string, [string, number][]>)[d.id].map(([t, a]) => ({ t, f: d.f + Math.round(a * 30) })), hasil: { siapa: string; w: typeof w; dari: number; sampai: number }[] = [];
  let k: typeof w = [];
  w.forEach((x, i) => { k.push(x); const pjg = k.map((y) => y.t).join(" ").length, lanjut = i < w.length - 1 ? w[i + 1].t.length : 99; if (/[.,?!]$/.test(x.t) || k.length >= 3 || pjg + lanjut > 17 || i === w.length - 1) { hasil.push({ siapa: d.siapa, w: k, dari: k[0].f, sampai: 0 }); k = []; } });
  hasil.forEach((x, i) => { x.sampai = i < hasil.length - 1 ? hasil[i + 1].dari : d.f + d.n + 6; });
  return hasil;
});
const Teks: React.FC = () => {
  const f = useCurrentFrame(), k = [...W].reverse().find((x) => f >= x.dari && f < x.sampai);
  if (!k) return null;
  return (
    <div style={{ position: "absolute", top: 1330, left: 60, right: 60, textAlign: "center", fontFamily: "Lilita", fontSize: 92, lineHeight: 1.05, transform: `scale(${interpolate(f - k.dari, [0, 2, 5], [0.88, 1.05, 1], { extrapolateRight: "clamp" })})`, WebkitTextStroke: "19px #17110f", paintOrder: "stroke fill", filter: "drop-shadow(0 7px 0 rgba(0,0,0,.35))" }}>
      {k.w.map((x, i) => <span key={i} style={{ color: f >= x.f && (i === k.w.length - 1 || f < k.w[i + 1].f) ? WARNA[k.siapa] : "#fff" }}>{x.t.replace(/[.,]$/, "")}{i < k.w.length - 1 ? " " : ""}</span>)}
    </div>
  );
};
const NAMA = (() => { const d = dialog().find((x) => x.id === "n6")!, w = (kata as unknown as Record<string, [string, number][]>).n6; return d.f + Math.round(w[w.length - 2][1] * 30); })();
export const PantaiAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f);
  useFont();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={staticFile("uji/pantai/dunia.mp4")} muted style={{ width: "100%", height: "100%" }} />
      {s.id === "dalam" && f >= NAMA && <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: "Lilita", fontSize: 138, color: "#ff5a3c", WebkitTextStroke: "26px #fff6e4", paintOrder: "stroke fill", filter: "drop-shadow(0 9px 0 rgba(16,37,44,.55))", transform: `scale(${interpolate(f - NAMA, [0, 4, 8], [0.5, 1.12, 1], { extrapolateRight: "clamp" })}) rotate(-3deg)` }}>ARUS BALIK</div>}
      <Teks />
      <Audio src={staticFile("uji/pantai/suara.wav")} />
    </AbsoluteFill>
  );
};
export { totalCerita };
