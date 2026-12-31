// Gambar dan lapisan akhir "Ibu Kos Ini Menjebol Jendela Kamar".
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { Klip3D } from "./stik3d/Klip3D";
import { dialog, orang, shotDi, tempat, W } from "./kosCerita";
import { KosDunia } from "./KosDunia";
import kata from "./kosKata.json";

export const DuniaKos: React.FC = () => <Klip3D shotDi={shotDi} orang={orang} angin={() => 0.2} suasana={(f) => ({ jam: 20.4, hadap: 0.6, pusat: [0, 0, 1], luas: 8, lantai: tempat(f) === "dalam" ? "#e8dcc6" : "#8b6a5a", malam: tempat(f) === "dalam" ? 0.12 : 0.3, pantul: 0.35, pendar: 0.45 })} isi={(f) => <KosDunia f={f} />} />;
/** Bingkai rekaman HP: titik merah berkedip dan penghitung. */
const Rekam: React.FC<{ f: number; dari: number }> = ({ f, dari }) => { const s = Math.floor((f - dari) / 30); return <><div style={{ position: "absolute", inset: 34, border: "7px solid rgba(255,255,255,.85)", borderRadius: 54 }} /><div style={{ position: "absolute", top: 210, left: 86, display: "flex", alignItems: "center", gap: 18, fontFamily: "Lilita", fontSize: 54, color: "#fff", WebkitTextStroke: "9px #17110f", paintOrder: "stroke fill" }}><span style={{ width: 40, height: 40, borderRadius: 40, background: "#ff3b30", border: "6px solid #17110f", opacity: Math.floor((f - dari) / 12) % 2 ? 0.35 : 1 }} />00:{String(s + 7).padStart(2, "0")}</div></>; };
const Komentar: React.FC<{ f: number }> = ({ f }) => { const a = W.M["n1"] + 14, z = W.E("n1") + 4; if (f < a || f > z) return null; return <>{["GALAK BANGET", "Pindah kos aja!", "Laporin!", "Kasihan anaknya"].map((t, i) => { const g = f - a - i * 13; return g < 0 ? null : <div key={t} style={{ position: "absolute", left: i % 2 ? 330 : 80, top: 300 + i * 118, padding: "16px 34px", background: "#fff", border: "7px solid #17110f", borderRadius: 40, fontFamily: "Lilita", fontSize: 50, color: "#17110f", transform: `scale(${interpolate(g, [0, 4, 7], [0.5, 1.08, 1], { extrapolateRight: "clamp" })}) rotate(${i % 2 ? 2 : -2}deg)` }}>{t}</div>; })}</>; };
const Langkah: React.FC<{ f: number }> = ({ f }) => { const w = [W.K("n8", 7), W.K("n8", 8), W.K("n8", 10)], z = W.K("n8", 13); if (f < w[0] || f > z) return null; return <>{["MATIKAN", "KELUAR", "CARI UDARA SEGAR"].map((t, i) => f < w[i] ? null : <div key={t} style={{ position: "absolute", left: 90, top: 300 + i * 132, display: "flex", alignItems: "center", gap: 22, transform: `scale(${interpolate(f - w[i], [0, 4, 7], [0.5, 1.08, 1], { extrapolateRight: "clamp" })})`, transformOrigin: "left center" }}><span style={{ width: 92, height: 92, borderRadius: 92, background: "#ffd84d", border: "7px solid #17110f", fontFamily: "Lilita", fontSize: 60, lineHeight: "78px", textAlign: "center", color: "#17110f" }}>{i + 1}</span><span style={{ fontFamily: "Lilita", fontSize: 70, color: "#fff", WebkitTextStroke: "13px #17110f", paintOrder: "stroke fill" }}>{t}</span></div>)}</>; };
export const KosAkhir: React.FC = () => { const f = useCurrentFrame(), id = shotDi(f).id; return <AkhirStik nama="kos" dialog={dialog()} kata={kata} warna={{ narator: "#ffd84d", mirna: "#f0a3e0", rina: "#ffe27a", rizki: "#7fe0cf", dimas: "#ffb0a8" }}>
  {id === "rekam" && <Rekam f={f} dari={0} />}{id === "ralat" && <Rekam f={f} dari={shotDi(f).mulai} />}<Komentar f={f} /><Langkah f={f} />
  {f >= W.M["n2"] && f < W.M["n2"] + 50 && <Letup f={f} dari={W.M["n2"]} atas={330} uk={96} warna="#c9483c">VERSI PENGHUNI</Letup>}{f >= W.M["n3"] && f < W.M["n3"] + 55 && <Letup f={f} dari={W.M["n3"]} atas={330} uk={96} warna="#2f6f63">VERSI BU MIRNA</Letup>}
  {f >= W.K("n7", 5) && f < W.K("n7", 11) && <Letup f={f} dari={W.K("n7", 5)} atas={360} uk={92} warna="#6a45b5">TIDAK BERBAU</Letup>}
</AkhirStik>; };
