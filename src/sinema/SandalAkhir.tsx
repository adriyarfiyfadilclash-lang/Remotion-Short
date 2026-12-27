// Lapisan akhir video sandal: hasil render dunia + dorongan kamera halus, teks per kata, dan suara campuran.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { cerita, dialog, shotDi, totalCerita } from "./sandalCerita";
import kata from "./sandalKata.json";

const useFont = () => {
  const [h] = useState(() => delayRender("font"));
  useEffect(() => { const f = new FontFace("Lilita", `url(${staticFile("font/lilita-one.woff2")}) format("woff2")`); f.load().then(() => { (document.fonts as unknown as Set<FontFace>).add(f); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
};
const WARNA: Record<string, string> = { narator: "#ffd84a", rt: "#ff9a5c", dimas: "#7fe08a", ujo: "#6fdcf0" };
/** Potongan 2-4 kata; tidak melewati tanda baca. */
const KELOMPOK = dialog().flatMap((d) => {
  const w = (kata as unknown as Record<string, [string, number][]>)[d.id].map(([t, a]) => ({ t, f: d.f + Math.round(a * 30) })), hasil: { siapa: string; w: typeof w; dari: number; sampai: number }[] = [];
  let k: typeof w = [];
  w.forEach((x, i) => { k.push(x); if (/[.,?!]$/.test(x.t) || k.length >= 4 || k.map((y) => y.t).join(" ").length > 17 || i === w.length - 1) { hasil.push({ siapa: d.siapa, w: k, dari: k[0].f, sampai: 0 }); k = []; } });
  hasil.forEach((x, i) => { x.sampai = i < hasil.length - 1 ? hasil[i + 1].dari : d.f + d.n + 9; });
  return hasil;
});
const Teks: React.FC = () => {
  const f = useCurrentFrame(), k = KELOMPOK.find((x) => f >= x.dari && f < x.sampai);
  if (!k) return null;
  const pop = interpolate(f - k.dari, [0, 2, 5], [0.88, 1.05, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 1370, left: 70, right: 70, textAlign: "center", fontFamily: "Lilita", fontSize: 84, lineHeight: 1.08, transform: `scale(${pop})`, WebkitTextStroke: "18px #17110f", paintOrder: "stroke fill", filter: "drop-shadow(0 7px 0 rgba(0,0,0,.35))" }}>
      {k.w.map((x, i) => <span key={i} style={{ color: f >= x.f && (i === k.w.length - 1 || f < k.w[i + 1].f) ? WARNA[k.siapa] : "#fff" }}>{x.t.replace(/[.,]$/, "")}{i < k.w.length - 1 ? " " : ""}</span>)}
    </div>
  );
};
export const SandalAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai, [a, b, x, y] = s.zum, total = totalCerita();
  useFont();
  const c = cerita(), kilas = c.filter((q) => q.kilas), k0 = kilas[0].mulai, k1 = kilas[kilas.length - 1].mulai + kilas[kilas.length - 1].n;
  const putih = Math.max(interpolate(f, [k0 - 5, k0, k0 + 9], [0, 0.95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), interpolate(f, [k1 - 5, k1, k1 + 9], [0, 0.95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const t = g / Math.max(1, s.n - 1), z = a + (b - a) * t * t * (3 - 2 * t);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${x * 100}% ${y * 100}%`, filter: s.kilas ? "sepia(.42) saturate(.95) brightness(1.04)" : undefined }}>
        <OffthreadVideo src={staticFile("uji/sandal/dunia.mp4")} muted style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
      {s.kilas && <AbsoluteFill style={{ boxShadow: "inset 0 0 220px 60px rgba(255,240,205,.55)" }} />}
      {s.kilas && f < k0 + 75 && <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: "Lilita", fontSize: 58, color: "#fff6df", opacity: interpolate(f, [k0 + 4, k0 + 14, k0 + 64, k0 + 74], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), WebkitTextStroke: "13px #4a3018", paintOrder: "stroke fill" }}>Beberapa menit sebelumnya</div>}
      <AbsoluteFill style={{ background: "#fffaf0", opacity: putih }} />
      <Teks />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [total - 10, total - 1], [0, 1], { extrapolateLeft: "clamp" }) }} />
      <Audio src={staticFile("uji/sandal/suara.wav")} />
    </AbsoluteFill>
  );
};
