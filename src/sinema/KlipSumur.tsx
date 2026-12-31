// Gambar dan lapisan akhir "Kakek Ini Mencabut Tangga dari Sumur".
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { Klip3D } from "./stik3d/Klip3D";
import { dialog, orang, shotDi, tempat, W, X0 } from "./sumurCerita";
import { SumurDunia } from "./SumurDunia";
import kata from "./sumurKata.json";

export const DuniaSumur: React.FC = () => <Klip3D shotDi={shotDi} orang={orang} suasana={(f) => (tempat(f) === "sumur" ? { jam: 9.2, hadap: 1.0, pusat: [X0, -1.5, 0], luas: 6, lantai: "#8a6546" } : { jam: 9.2, hadap: 1.0, pusat: [-0.6, 0, -1.5], luas: 9, lantai: "#b3926b" })} isi={(f) => <SumurDunia f={f} />} />;
/** Sepuluh orang kecil; enam di antaranya calon penolong. */
const Hitung: React.FC<{ f: number }> = ({ f }) => { const a = W.K("n6", 11), z = W.E("n6") + 4; if (f < a || f > z) return null; return <div style={{ position: "absolute", top: 330, left: 110, right: 110, padding: "34px 20px 26px", background: "rgba(23,17,15,.82)", borderRadius: 40, border: "7px solid #fff6e4", transform: `scale(${interpolate(f - a, [0, 5, 9], [0.6, 1.06, 1], { extrapolateRight: "clamp" })})`, opacity: interpolate(f, [z - 5, z], [1, 0], { extrapolateLeft: "clamp" }) }}>
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "18px 26px" }}>{Array.from({ length: 10 }, (_, i) => { const m = i < 6 && f >= a + 14 + i * 5; return <svg key={i} width={118} height={170} viewBox="0 0 118 170" style={{ transform: `scale(${m ? 1 + 0.16 * Math.max(0, 1 - (f - a - 14 - i * 5) / 8) : 1})` }}><g stroke="#17110f" strokeWidth={7}><ellipse cx={59} cy={118} rx={32} ry={44} fill={m ? "#ff5b45" : "#b9b2c4"} /><circle cx={59} cy={44} r={36} fill="#fff" /></g><g stroke="#17110f" strokeWidth={6} strokeLinecap="round">{m ? <path d="M40 38l12 12M52 38L40 50M66 38l12 12M78 38L66 50" /> : <path d="M47 40v10M71 40v10" />}<path d="M48 64h22" /></g></svg>; })}</div>
  <div style={{ textAlign: "center", fontFamily: "Lilita", fontSize: 62, color: "#ff7d66", marginTop: 12, WebkitTextStroke: "10px #17110f", paintOrder: "stroke fill" }}>CALON PENOLONG</div></div>; };
export const SumurAkhir: React.FC = () => { const f = useCurrentFrame(); return <AkhirStik nama="sumur" dialog={dialog()} kata={kata} warna={{ narator: "#ffd84d", mbah: "#ffb27a", jaka: "#ff9350", wati: "#7fe0b8", udin: "#a8d8f0" }}>
  <Hitung f={f} />{f >= W.K("n4", 11) && f < W.E("n4") + 4 && <Letup f={f} dari={W.K("n4", 11)} atas={420} uk={104} warna="#e2402c">OKSIGEN HABIS</Letup>}{f >= W.K("n5", 10) && f < W.K("n5", 14) && <Letup f={f} dari={W.K("n5", 10)} atas={360} uk={92} warna="#6a45b5">TIDAK KELIHATAN</Letup>}
</AkhirStik>; };
