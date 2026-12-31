// Gambar datar di atas dunia 3D: layar HP, kartu, dan stiker. Waktunya selalu dari kejadian cerita.
import React from "react";
import { interpolate } from "remotion";
import { acak } from "../kampung/bahan";

export const HURUF: React.CSSProperties = { fontFamily: "Lilita", color: "#fff", WebkitTextStroke: "13px #17110f", paintOrder: "stroke fill" };
export const masuk = (f: number, dari: number) => `scale(${interpolate(f - dari, [0, 5, 9], [0.55, 1.07, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`;
const POLA = Array.from({ length: 25 * 25 }, (_, i) => acak((i % 25) * 31 + Math.floor(i / 25) * 7 + 101) > 0.52);
const mata = (a: number, b: number) => (a < 8 && b < 8) || (a > 16 && b < 8) || (a < 8 && b > 16);
/** Pola kotak acak mirip kode bayar (tidak bisa dipindai). */
export const Kode: React.FC<{ uk: number; warna?: string }> = ({ uk, warna = "#17110f" }) => <svg width={uk} height={uk} viewBox="-1 -1 27 27" style={{ display: "block" }}><rect x={-1} y={-1} width={27} height={27} fill="#fff" />{POLA.map((v, i) => { const a = i % 25, b = Math.floor(i / 25); return v && !mata(a, b) ? <rect key={i} x={a} y={b} width={1.04} height={1.04} fill={warna} /> : null; })}{[[0, 0], [18, 0], [0, 18]].map(([a, b]) => <g key={`${a}${b}`}><rect x={a} y={b} width={7} height={7} fill={warna} /><rect x={a + 1} y={b + 1} width={5} height={5} fill="#fff" /><rect x={a + 2} y={b + 2} width={3} height={3} fill={warna} /></g>)}</svg>;
export const LayarHp: React.FC<{ f: number; dari: number; x: number; y: number; l?: number; t?: number; miring?: number; judul: string; warna: string; pemilik?: string; children: React.ReactNode }> = ({ f, dari, x, y, l = 430, t = 700, miring = 0, judul, warna, pemilik, children }) => f < dari ? null : <div style={{ position: "absolute", left: x, top: y, width: l, transform: `${masuk(f, dari)} rotate(${miring}deg)` }}>
  {pemilik && <div style={{ ...HURUF, fontSize: 56, textAlign: "center", marginBottom: 14 }}>{pemilik}</div>}
  <div style={{ width: l, height: t, boxSizing: "border-box", background: "#17110f", borderRadius: 58, padding: 18, filter: "drop-shadow(0 14px 0 rgba(20,14,12,.4))" }}><div style={{ width: "100%", height: "100%", background: "#fffaf0", borderRadius: 42, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Lilita", color: "#17110f" }}><div style={{ width: "100%", background: warna, color: "#fff", fontSize: 46, textAlign: "center", padding: "26px 0 20px" }}>{judul}</div>{children}</div></div></div>;
export const Bulat: React.FC<{ uk: number; warna: string; jenis: "centang" | "silang" }> = ({ uk, warna, jenis }) => <svg width={uk} height={uk} viewBox="0 0 100 100"><circle cx={50} cy={50} r={46} fill={warna} stroke="#17110f" strokeWidth={6} /><path d={jenis === "centang" ? "M27 52l16 17 31-36" : "M32 32l36 36M68 32L32 68"} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg>;
