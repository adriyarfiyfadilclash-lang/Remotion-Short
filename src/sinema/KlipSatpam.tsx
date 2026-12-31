// Gambar dan lapisan akhir "Satpam Ini Memecahkan Kaca Mobil Tamu".
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { Klip3D } from "./stik3d/Klip3D";
import { dialog, orang, shotDi, suhu, W } from "./satpamCerita";
import { ParkirDunia } from "./ParkirDunia";
import kata from "./satpamKata.json";

export const DuniaSatpam: React.FC = () => <Klip3D shotDi={shotDi} orang={orang} suasana={(f) => ({ jam: 13, hadap: 0.75, pusat: [0.6, 0, 0], luas: 9, lantai: "#9a93a0", pantul: 0.6 })} isi={(f) => <ParkirDunia f={f} panas={shotDi(f).id === "suhu"} />} />;
const T: React.CSSProperties = { fontFamily: "Lilita", color: "#fff", WebkitTextStroke: "13px #17110f", paintOrder: "stroke fill" };
/** Termometer: angka dan air raksa mengikuti suhu yang sama dengan cahaya di kabin. */
const Termometer: React.FC<{ f: number }> = ({ f }) => { const a = W.M["n7"] + 4, z = W.K("n7", 17); if (f < a || f > z) return null; const s = suhu(f), k = (s - 28) / 18; return <div style={{ position: "absolute", left: 90, top: 270, display: "flex", alignItems: "center", gap: 40, transform: `scale(${interpolate(f - a, [0, 5, 9], [0.6, 1.06, 1], { extrapolateRight: "clamp" })})`, transformOrigin: "left center" }}>
  <svg width={150} height={440} viewBox="0 0 150 440"><rect x={45} y={12} width={60} height={330} rx={30} fill="#fff" stroke="#17110f" strokeWidth={10} /><circle cx={75} cy={368} r={56} fill="#e2402c" stroke="#17110f" strokeWidth={10} /><rect x={62} y={330 - 296 * k} width={26} height={296 * k + 20} rx={13} fill="#e2402c" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M108 ${60 + i * 60}h22`} stroke="#17110f" strokeWidth={8} strokeLinecap="round" />)}</svg>
  <div><div style={{ ...T, fontSize: 150, lineHeight: "150px", color: s > 38 ? "#ff7d66" : "#fff" }}>{Math.round(s)}°</div>{s > 42.5 && <div style={{ ...T, fontSize: 66, color: "#ffd84d" }}>naik 11° dalam 10 menit</div>}</div></div>; };
const Jam: React.FC<{ f: number }> = ({ f }) => { const m = f >= W.M["n2"] + 4 && f < W.E("n2") ? "13.00" : f >= W.M["n4"] && f < W.M["b2"] - 8 ? "13.05" : f >= W.M["n5"] && f < W.M["b3"] - 8 ? "13.08" : null; return m && <div style={{ ...T, position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontSize: 130, color: "#ffd84d" }}>{m}</div>; };
export const SatpamAkhir: React.FC = () => { const f = useCurrentFrame(), { K, M, E } = W; return <AkhirStik nama="satpam" dialog={dialog()} kata={kata} warna={{ narator: "#ffd84d", bima: "#8fd0ff", sinta: "#ffb0c8", bos: "#ffb27a", anak: "#c8f08a" }}>
  <Jam f={f} /><Termometer f={f} />{f >= K("n7", 20) && f < E("n7") + 3 && <Letup f={f} dari={K("n7", 20)} atas={360} uk={104} warna="#e2402c">3-5 KALI LEBIH CEPAT</Letup>}
  {f >= K("n8", 4) && f < K("n8", 10) && <Letup f={f} dari={K("n8", 4)} atas={340} uk={96} warna="#c9483c">TERIAK + TELEPON AMBULANS</Letup>}{f >= K("n8", 16) && f < E("n8") + 4 && <Letup f={f} dari={K("n8", 16)} atas={340} uk={96} warna="#2f6f63">KACA TERJAUH DARI ANAK</Letup>}{void M}
</AkhirStik>; };
