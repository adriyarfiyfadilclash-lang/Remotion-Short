// Gambar dan lapisan akhir "Sebelas Sendok Hilang, Semua Dituduh".
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, dulu, KN, KR, LR, orang, shotDi, tempat, waktu, W } from "./sendokCerita";
import { SendokDunia } from "./SendokDunia";
import { Klip3D } from "./stik3d/Klip3D";
import { masuk } from "./stik3d/lapis";
import kata from "./sendokKata.json";

export const DuniaSendok: React.FC = () => <Klip3D shotDi={shotDi} orang={orang} angin={(f) => (tempat(f) === "kebun" ? 0.4 : 0.05)} suasana={(f) => { const T = tempat(f), w = waktu(f); if (T === "kebun") return w === "sore" ? { jam: 16.6, hadap: 2.4, pusat: [KN, 0, 1.5], luas: 9, lantai: "#c9a878", pantul: 0.5, pendar: 0.3 } : { jam: 8.6, hadap: 0.5, pusat: [KN, 0, 1.5], luas: 9, lantai: "#b9b078", pantul: 0.55, pendar: 0.2 }; const pusat: [number, number, number] = [T === "dapur" ? 0 : T === "lorong" ? LR : KR, 0, 1]; return w === "malam" ? { jam: f >= W.M["n2"] - 5 && f < W.M["n3"] - 5 ? 18.4 : 17.6, hadap: 2.6, pusat, luas: 8, lantai: "#e8c99a", malam: f >= W.M["n2"] - 5 && f < W.M["n3"] - 5 ? 0.25 : 0.06, pantul: 0.4, pendar: 0.4 } : { jam: 16.2, hadap: 2.7, pusat, luas: 8, lantai: "#e8cfa4", pantul: 0.75, pendar: 0.2 }; }} isi={(f) => <SendokDunia f={f} />} />;
const J = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SendokSvg: React.FC<{ x: number; y: number; s?: number; hilang: number; w?: string }> = ({ x, y, s = 1, hilang, w = "#dfe5ea" }) => <g transform={`translate(${x} ${y + 26 * hilang}) scale(${s * (1 - 0.15 * hilang)}) rotate(${10 * hilang})`} opacity={1 - 0.86 * hilang}><path d="M0 -4V52" stroke="#17110f" strokeWidth={15} strokeLinecap="round" /><ellipse cx={0} cy={-26} rx={18} ry={25} fill={w} stroke="#17110f" strokeWidth={6} /><path d="M0 2V52" stroke={w} strokeWidth={6} strokeLinecap="round" /></g>;
/** 70 sendok teh, 56 menghilang. */
const Riset: React.FC<{ f: number; s: (i: number) => number }> = ({ f, s }) => { const n = interpolate(f, [s(4), s(9) + 6], [0, 56], J); return <svg width={960} height={860} viewBox="0 0 960 860"><rect x={6} y={6} width={948} height={848} rx={50} fill="#fff6e4" stroke="#17110f" strokeWidth={12} /><text x={480} y={92} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill="#17110f">70 sendok teh, 5 bulan</text>{Array.from({ length: 70 }, (_, i) => <SendokSvg key={i} x={90 + (i % 14) * 60} y={190 + Math.floor(i / 14) * 108} s={0.82} hilang={Math.min(1, Math.max(0, n - ((i * 37) % 70)))} />)}{f >= s(4) && <text x={480} y={778} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill="#c9403a">{Math.round(n)} hilang</text>}<text x={480} y={826} textAnchor="middle" fontFamily="Lilita" fontSize={32} fill="#5a4a40">Lim dkk., BMJ 2005, Institut Burnet, Melbourne</text></svg>; };
const KartuKasus: React.FC<{ f: number; dari: number; judul: string; isi: string; cap?: [number, string, string] }> = ({ f, dari, judul, isi, cap }) => <div style={{ position: "absolute", left: 180, top: 190, width: 720, transform: `${masuk(f, dari)} rotate(-2deg)`, background: "#f7dca0", border: "12px solid #17110f", borderRadius: 30, textAlign: "center", fontFamily: "Lilita", padding: "24px 10px 30px" }}><div style={{ fontSize: 54, color: "#7a4b2c" }}>{judul}</div><div style={{ fontSize: 84, color: "#17110f", lineHeight: "92px" }}>{isi}</div>{cap && f >= cap[0] && <div style={{ position: "absolute", left: 90, right: 90, top: 60, fontSize: 92, color: cap[2], border: `12px solid ${cap[2]}`, borderRadius: 20, background: "rgba(255,246,228,.94)", transform: `rotate(-9deg) scale(${interpolate(f - cap[0], [0, 5, 8], [2.6, 0.92, 1], J)})` }}>{cap[1]}</div>}</div>;
export const SendokAkhir: React.FC = () => { const f = useCurrentFrame(), { K, M, E } = W, di = (a: number, b: number) => f >= a && f < b, s = (id: string) => (i: number) => K(id, i);
  return <AkhirStik nama="sendok" dialog={dialog()} kata={kata} warna={{ narator: "#ffd84d", caca: "#ffe27a", rendi: "#ff9d8f", bunda: "#9fd0ff" }}>
    {di(M["n1"] - 2, K("n1", 3) - 4) && <Letup f={f} dari={M["n1"] - 2} atas={210} uk={150} warna="#c9403a">11 SENDOK</Letup>}
    {di(K("n1", 3) - 2, E("n1") + 4) && <KartuKasus f={f} dari={K("n1", 3) - 2} judul="Detektif" isi="CACA, 9 tahun" />}
    {di(M["c2"], K("c2", 3) - 4) && <KartuKasus f={f} dari={M["c2"]} judul="Tersangka 1" isi="KAKAK" />}
    {di(K("n3", 9) - 1, E("n3") + 8) && <Letup f={f} dari={K("n3", 9) - 1} atas={220} uk={120} warna="#c9403a">Kamar CACA?!</Letup>}
    {di(M["n5"] - 2, K("n5", 3) + 2) && <KartuKasus f={f} dari={M["n5"] - 2} judul="Kasus sendok" isi="Pelaku: KAKAK" cap={[K("n5", 1), "DITUTUP", "#2f8f5f"]} />}
    {dulu(f) && <><div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 170px 70px rgba(255,246,222,.92)" }} /><Letup f={f} dari={M["n7"]} atas={200} uk={108} warna="#2f6f8c">Sebulan lalu…</Letup>{f >= K("n7", 4) && <Letup f={f} dari={K("n7", 4)} atas={325} uk={74} warna="#c9403a" miring={2}>kejutan ulang tahun Ibu</Letup>}</>}
    {di(K("n7", 9) - 2, E("n7") + 10) && <Letup f={f} dari={K("n7", 9) - 2} atas={230} uk={150} warna="#c9403a">LUPA.</Letup>}
    {di(M["n8"] + 4, K("n8", 13) - 2) && <div style={{ position: "absolute", left: 60, top: 170, transform: masuk(f, M["n8"] + 4) }}><Riset f={f} s={s("n8")} /></div>}
    {di(K("n8", 13), E("n8") + 20) && <Letup f={f} dari={K("n8", 13)} atas={230} uk={112} warna="#c9403a">Siapa tersangka<br />di rumahmu?</Letup>}
  </AkhirStik>; };
