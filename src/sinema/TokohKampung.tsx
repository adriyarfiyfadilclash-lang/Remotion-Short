// Pemeran video stickman (truk, hajat; pemeran video berikutnya diterangkan di pemeranBaru.ts): stickman 2D (docs/ATURAN-VIDEO.md bagian 0 dan 10). Tiap orang punya bentuk kepala, badan, alis, rambut, dan pakaian sendiri.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { bahanTokoh, perbaruiTokoh, useCahaya } from "../LightingSystem";
import type { V3 } from "../AudioSystem";
import { Alat, BARU, belakangBadan, busana, depanBadan, kepalaAtas, mulutTambah, rambutBelakang, SiapaBaru, wajahTambah } from "./pemeranBaru";
import { bentukBadan, depanBaju, isiBaju, kakiBaju, lenganBaju } from "./lemari";
import type { Jari as JariP, Pose as PoseP, Titik } from "./TokohPantai";

export type { Titik } from "./TokohPantai";
export type Jari = JariP | "dua";
export type Pose = Omit<PoseP, "jari"> & { jari: [Jari, Jari]; /** 0..1: poni berdiri (menik). */ poni?: number; /** 0..1: pipi bengkak tersengat. */ bengkak?: number; /** Kaki yang sepatunya lepas: [kiri, kanan]. */ nyeker?: [boolean, boolean]; /** 0..1: mata merah karena pedih. */ merah?: number; /** 0..1: basah kuyup (baju menggelap, rambut meneteskan air). */ basah?: number; /** -1..1: baju dan rambut berkibar ke arah layar itu (angin kencang atau berlari). */ kibar?: number; /** Frame adegan, untuk tetes dan kibaran. */ waktu?: number; /** Putaran telapak (rad) mengikuti miring tanah dan ayunan langkah. */ telapak?: [number, number]; /** Arah tekuk lutut dan ujung kaki, -1..1; berubah mulus saat berbalik. */ lutut?: [number, number] };
/** Cahaya lampu terdekat di tepi badan: sisi layar (-1 kiri, 1 kanan). */
export type SinarTokoh = { sisi: number; warna: string; kuat: number };
export type Siapa = "jupri" | "karso" | "tito" | "ojek" | "pasar" | "ratna" | "broto" | "nisa" | "tamuA" | "tamuB" | "tamuC" | SiapaBaru;
type C2 = CanvasRenderingContext2D;
/** u = ukuran di dunia; kepala [setengah lebar, setengah tinggi, kotak 0..1, dagu 0..1]; L = lebar badan. */
type Rupa = { u: number; kepala: [number, number, number, number]; L: number; alas: string; alis: [number, string]; mata: [number, number]; gamis?: boolean };
export const RUPA: Record<Siapa, Rupa> = {
  jupri: { u: 1.05, kepala: [0.32, 0.27, 0.55, 0], L: 1.32, alas: "#7a5232", alis: [0.045, "#231a17"], mata: [0.055, 0.066] },
  karso: { u: 0.93, kepala: [0.25, 0.345, 0, 0.35], L: 0.9, alas: "#8f6b43", alis: [0.042, "#d9d4cb"], mata: [0.05, 0.055] },
  tito: { u: 0.66, kepala: [0.37, 0.3, 0.1, 0], L: 0.9, alas: "#3a72b0", alis: [0.022, "#4a2c1c"], mata: [0.064, 0.082] },
  ojek: { u: 1.0, kepala: [0.29, 0.3, 0.1, 0], L: 1.05, alas: "#3c3c44", alis: [0.03, "#231a17"], mata: [0.054, 0.07] },
  pasar: { u: 0.92, kepala: [0.31, 0.29, 0, 0], L: 1.15, alas: "#b0457a", alis: [0.02, "#33211a"], mata: [0.056, 0.074], gamis: true },
  ratna: { u: 0.98, kepala: [0.315, 0.28, 0, 0], L: 1.2, alas: "#8c4a5c", alis: [0.026, "#33211a"], mata: [0.06, 0.07], gamis: true },
  broto: { u: 1.12, kepala: [0.24, 0.35, 0.15, 0.2], L: 0.88, alas: "#221e22", alis: [0.026, "#2b2320"], mata: [0.054, 0.07] },
  nisa: { u: 0.58, kepala: [0.34, 0.33, 0, 0], L: 0.86, alas: "#f0f0ea", alis: [0.022, "#5a3520"], mata: [0.07, 0.09], gamis: true },
  tamuA: { u: 1.02, kepala: [0.29, 0.31, 0.25, 0], L: 1.12, alas: "#3a2d28", alis: [0.03, "#6d6760"], mata: [0.052, 0.066] },
  tamuB: { u: 0.93, kepala: [0.29, 0.3, 0, 0.15], L: 1.02, alas: "#c98a4a", alis: [0.02, "#33211a"], mata: [0.058, 0.078], gamis: true },
  tamuC: { u: 1.07, kepala: [0.265, 0.32, 0.1, 0.15], L: 0.95, alas: "#4a3428", alis: [0.034, "#1f1a1c"], mata: [0.054, 0.072] },
  ...BARU,
};
const PX = 1152, LUAS = 2.5, BAWAH = -0.15, S = PX / LUAS, TINTA = "#17110f", UNGU = "rgba(112,92,168,.40)";
const sendi = (a: Titik, b: Titik, l: number, sisi: number): [Titik, Titik] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1e-6, d = Math.min(n, 2 * l - 1e-4), h = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
  return [[a[0] + (dx / n) * (d / 2) - (dy / n) * h * sisi, a[1] + (dy / n) * (d / 2) + (dx / n) * h * sisi], [a[0] + (dx / n) * d, a[1] + (dy / n) * d]];
};

export const lukis = (c: C2, siapa: Siapa, s: Pose, kananTerang: boolean) => {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, PX, PX); c.setTransform(S, 0, 0, -S, PX / 2, PX + BAWAH * S); c.lineCap = c.lineJoin = "round";
  const R = RUPA[siapa], N = siapa in BARU ? BARU[siapa as SiapaBaru] : undefined, [jx, jy, kotak, dagu] = R.kepala, L = R.L, sisi = kananTerang ? 1 : -1, y = s.naik, x = s.condong, blk = s.belakang > 0.5, kx = s.kepala[0], ky = s.kepala[1], wk = s.waktu ?? 0, kb = s.kibar ? s.kibar * (0.72 + 0.2 * Math.sin(wk / 2.6) + 0.12 * Math.sin(wk / 1.5 + 1)) : 0, a1 = s.angin + kb * 0.13, bs = s.basah ?? 0;
  const isi = (w: string, garis = 0.03) => { c.fillStyle = w; c.fill(); if (garis) { c.lineWidth = garis; c.strokeStyle = TINTA; c.stroke(); } };
  const coret = (w: string, t: number, ...p: Titik[]) => { c.beginPath(); c.moveTo(...p[0]); if (p.length === 3) c.quadraticCurveTo(...p[1], ...p[2]); else p.slice(1).forEach((q) => c.lineTo(...q)); c.lineWidth = t; c.strokeStyle = w; c.stroke(); };
  const bulat = (a: number, b: number, rx: number, ry: number, r = 0) => { c.beginPath(); c.ellipse(a, b, rx, ry, r, 0, 7); };
  const alur = (p: Titik[]) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); };
  const anggota = (a: Titik, m: Titik, b: Titik) => { coret(TINTA, 0.047, a, m, b); const g = 0.01 * sisi; coret("rgba(255,255,255,.7)", 0.01, [a[0] + g, a[1]], [m[0] + g, m[1]], [b[0] + g, b[1]]); };
  // Kaki
  const PK = N?.pakaian, kakiKe: Titik[][] = [], lengkung = (a: Titik, m: Titik, b: Titik) => Array.from({ length: 13 }, (_, i) => { const t = i / 12, k = 1 - t; return [k * k * a[0] + 2 * k * t * m[0] + t * t * b[0], k * k * a[1] + 2 * k * t * m[1] + t * t * b[1]] as Titik; });
  s.kaki.forEach((t, i) => {
    const d = i ? 1 : -1, pinggul: Titik = [x * 0.55 + d * 0.085 * L, 0.55 + y], [lutut, tapak] = sendi(pinggul, [t[0], t[1] + 0.055], 0.265, s.lutut?.[i] ?? (kx > 0.2 ? 1 : kx < -0.2 ? -1 : d)), arah = s.lutut?.[i] ?? (Math.abs(kx) > 0.35 ? Math.sign(kx) : d), pt = s.telapak?.[i] ?? 0;
    anggota(pinggul, lutut, tapak); kakiKe.push(lengkung(pinggul, lutut, tapak));
    if (PK) { kakiBaju(s.nyeker?.[i] ? { ...PK, sepatu: ["nyeker", ""], bawah: { ...PK.bawah, kaus: undefined } } : PK, { c, tinta: TINTA, isi, coret, bulat, alur, sisi, blk, a1, x, y, L }, pinggul, lutut, tapak, arah, pt); return; }
    if (pt) { c.save(); c.translate(tapak[0], tapak[1] - 0.045); c.rotate(pt); c.translate(-tapak[0], 0.045 - tapak[1]); }
    bulat(tapak[0] + arah * 0.035, tapak[1] - 0.012, 0.082, 0.036); isi(R.alas, 0.022);
    if (siapa === "tito" || siapa === "ojek") coret("#fffaf0", 0.015, [tapak[0] - 0.03, tapak[1] - 0.034], [tapak[0] + arah * 0.1, tapak[1] - 0.034]); else coret("#fff3d8", 0.013, [tapak[0] - 0.01, tapak[1] + 0.02], [tapak[0] + arah * 0.05, tapak[1] - 0.004]);
    if (pt) c.restore();
  });
  const hx = x * 1.2, hy = 1.09 + y, putar = -kx * 0.07 - x * 0.35 + s.miring;
  const kepala = (g: () => void) => { c.save(); c.translate(hx, hy); c.rotate(putar); c.translate(0, jy - 0.015); g(); c.restore(); };
  /** Garis wajah: bulat, agak kotak, atau berdagu. */
  const muka = (r = 0) => { c.beginPath(); for (let i = 0; i <= 72; i++) { const a = (i / 72) * 6.2832, p = 2 + kotak * 2.4, co = Math.cos(a), si = Math.sin(a), k = Math.pow(Math.abs(co) ** p + Math.abs(si) ** p, -1 / p), X = co * k * (jx + r) * (1 - (si < 0 ? dagu * 0.45 * si * si : 0)), Y = si * k * (jy + r); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); };
  // Yang jatuh di belakang badan
  if (siapa === "nisa") kepala(() => { c.beginPath(); c.moveTo(-jx - 0.03, 0.1); c.bezierCurveTo(-jx - 0.12, -0.12, -jx - 0.05 + a1, -0.3, -0.2 + a1, -0.33); c.lineTo(0.2 + a1, -0.33); c.bezierCurveTo(jx + 0.05 + a1, -0.3, jx + 0.12, -0.12, jx + 0.03, 0.1); c.closePath(); isi("#6b3d22"); });
  // Badan
  const badan = () => {
    if (PK) { bentukBadan(PK, { c, tinta: TINTA, isi, coret, bulat, alur, sisi, blk, a1, x, y, L }, kakiKe); return; }
    c.beginPath(); const q = (v: number) => v * L;
    if (R.gamis) { const b = siapa === "nisa" ? 0.42 : N && siapa !== "nenek" ? 0.34 : 0.27; c.moveTo(x - 0.13, 1.16 + y); c.bezierCurveTo(x - q(0.23), 1.05 + y, x * 0.8 - q(0.18), 0.92 + y, x * 0.6 - q(0.21), 0.74 + y); c.quadraticCurveTo(x * 0.5 - q(0.26), 0.52 + y, x * 0.4 - q(0.28) + a1, b + y); c.quadraticCurveTo(x * 0.4 + a1, b - 0.05 + y, x * 0.4 + q(0.28) + a1, b + y); c.quadraticCurveTo(x * 0.5 + q(0.26), 0.52 + y, x * 0.6 + q(0.21), 0.74 + y); c.bezierCurveTo(x * 0.8 + q(0.18), 0.92 + y, x + q(0.23), 1.05 + y, x + 0.13, 1.16 + y); }
    else { const w = siapa === "jupri" ? 0.27 : 0.24; c.moveTo(x - q(0.14), 1.16 + y); c.bezierCurveTo(x - q(0.23), 1.05 + y, x * 0.8 - q(0.17 + (w - 0.24)), 0.88 + y, x * 0.6 - q(w), 0.7 + y); c.bezierCurveTo(x * 0.5 - q(0.27), 0.47 + y, x * 0.5 + q(0.27), 0.47 + y, x * 0.6 + q(w), 0.7 + y); c.bezierCurveTo(x * 0.8 + q(0.17 + (w - 0.24)), 0.88 + y, x + q(0.23), 1.05 + y, x + q(0.14), 1.16 + y); }
    c.closePath();
  };
  const petak = (w: string, b: number, a: number) => { c.fillStyle = w; c.fillRect(-1.2, b + y, 2.4, a - b); }, bx = x * 0.8 + kx * 0.05;
  const motif = (w: string, w2: string, b: number, a: number, p = 0.1) => { for (let i = -5; i < 6; i++) for (let j = 0; b + j * p * 0.75 < a; j++) { c.save(); c.translate(i * p + (j % 2) * p * 0.5 + x * 0.7, b + j * p * 0.75 + y); c.rotate(0.785); c.fillStyle = w; c.fillRect(-0.02, -0.02, 0.04, 0.04); c.fillStyle = w2; c.fillRect(-0.009, -0.009, 0.018, 0.018); c.restore(); } };
  /** Kerudung: membingkai muka dan menutup bahu. */
  const kerudung = (w: string, tua: string) => { c.beginPath(); c.ellipse(0, 0.01, jx + 0.055, jy + 0.05, 0, -0.35, Math.PI + 0.35); c.bezierCurveTo(-jx - 0.1, -0.24, -jx - 0.04 + a1, -jy - 0.17, -0.02 + a1, -jy - 0.2); c.bezierCurveTo(jx + 0.04 + a1, -jy - 0.17, jx + 0.1, -0.24, jx + 0.05, -0.1); c.closePath(); if (!blk) { const mx = kx * 0.045; c.ellipse(mx, -0.015, jx * 0.87, jy * 0.87, 0, 0, 7, true); } c.fillStyle = w; c.fill("evenodd"); c.lineWidth = 0.028; c.strokeStyle = TINTA; c.stroke(); coret(tua, 0.016, [-0.14 + kx * 0.05, -jy * 0.98], [-0.02, -jy - 0.09], [0.16 + a1, -jy - 0.1]); coret(tua, 0.014, [0.16, -jy * 0.95], [0.1, -jy - 0.05], [0.0, -jy - 0.06]); coret("rgba(255,255,255,.4)", 0.015, [sisi * 0.12, jy + 0.015], [sisi * 0.22, jy - 0.02], [sisi * (jx - 0.01), jy * 0.62]); };
  const alat: Alat = { c, tinta: TINTA, isi, coret, bulat, alur, petak, kerudung, x, y, bx, a1, blk, kx, jx, jy, sisi, fx: kx * jx * 0.46, fy: ky * 0.06 - 0.02 + (R.u < 0.72 ? -0.03 : 0), L, poni: s.poni };
  const lepas = !!N && !N.topi && N.rambut[0] !== "kerudung" && N.rambut[0] !== "botak";
  if (N) { if (!blk) belakangBadan(N, alat); kepala(() => { if (kb && lepas) c.transform(1, 0, -kb * 0.5, 1, kb * 0.05, 0); rambutBelakang(N, alat); }); }
  // Ujung baju yang berkibar di sisi bawah angin
  if (kb && N && !R.gamis && !PK) { const d = Math.sign(kb), K = Math.abs(kb), e = 0.05 * Math.sin(wk / 2.1), X = x * 0.6 + d * 0.15 * L, Y = 0.63 + y; c.beginPath(); c.moveTo(X, Y + 0.2); c.bezierCurveTo(X + d * 0.16 * K, Y + 0.17 + e, X + d * 0.24 * K, Y + 0.05 - e, X + d * (0.14 + 0.3 * K), Y + 0.04 + e * 1.6); c.lineTo(X + d * (0.1 + 0.26 * K), Y - 0.07 + e); c.bezierCurveTo(X + d * 0.2 * K, Y - 0.05 - e, X + d * 0.1 * K, Y - 0.02 + e, X, Y - 0.05); c.closePath(); isi(N.baju[0], 0.026); coret("rgba(20,14,30,.35)", 0.012, [X + d * 0.06, Y + 0.08], [X + d * 0.18 * K, Y + 0.06 + e], [X + d * 0.3 * K, Y + 0.0 + e]); }
  badan(); c.save(); c.clip();
  if (PK) isiBaju(PK, alat); else if (N) busana(N, alat);
  switch (siapa) {
    case "jupri": petak("#efe9da", 0, 2); petak("#5b4a3a", 0, 0.64); petak(TINTA, 0.63, 0.645); for (const d of [-1, 1]) { alur([[bx + d * 0.07, 2], [bx + d * 0.13, 0.62 + y], [d * 1, 0.62 + y], [d * 1, 2]]); isi("#c1662f", 0.022); c.save(); c.clip(); c.fillStyle = "rgba(70,28,14,.4)"; for (let i = 0; i < 8; i++) { c.fillRect(-0.42 + i * 0.11 + x * 0.7, 0, 0.03, 2); c.fillRect(-1, 0.66 + i * 0.09 + y, 2, 0.026); } c.restore(); } break;
    case "karso": petak("#6d4a36", 0, 2); c.fillStyle = "rgba(235,205,150,.55)"; for (let i = 0; i < 16; i++) c.fillRect(-0.4 + i * 0.053 + x * 0.7, 0, 0.012, 2); petak("#7a2f35", 0, 0.7); c.fillStyle = "rgba(240,220,180,.55)"; for (let i = 0; i < 7; i++) { c.fillRect(-0.35 + i * 0.11, 0, 0.022, 0.7 + y); c.fillRect(-1, 0.47 + i * 0.07 + y, 2, 0.014); } petak(TINTA, 0.69, 0.705); break;
    case "tito": petak("#3f8f5f", 0, 2); petak("#f2c84b", 0.8, 0.86); petak("#2f4f86", 0, 0.66); petak(TINTA, 0.65, 0.665); if (!blk) { c.save(); c.translate(bx, 0.97 + y); c.scale(1, -1); c.font = "900 0.17px Lilita, Arial Black, sans-serif"; c.textAlign = "center"; c.fillStyle = "#fffaf0"; c.fillText("7", 0, 0.055); c.restore(); } break;
    case "ojek": petak("#3f6fa0", 0, 2); petak("#e8e2d0", 0.86, 0.93); petak("#34343c", 0, 0.64); petak(TINTA, 0.63, 0.645); if (!blk) coret(TINTA, 0.016, [bx, 1.2 + y], [bx, 0.64 + y]); break;
    case "pasar": petak("#c25a8c", 0, 2); motif("#f6d9a0", "#8c2f5c", 0.3, 1.1, 0.13); break;
    case "ratna": petak("#4c7f86", 0, 2); c.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 24; i++) { bulat(-0.36 + ((i * 0.137) % 0.74) + x * 0.6, 0.3 + ((i * 0.0931) % 0.8) + y, 0.013, 0.013); c.fill(); } if (!blk) { alur([[bx - 0.12, 0.98 + y], [bx + 0.12, 0.98 + y], [bx + 0.15, 0.78 + y], [bx + 0.23, 0.36 + y], [bx - 0.23, 0.36 + y], [bx - 0.15, 0.78 + y]]); isi("#f3dca2", 0.02); c.beginPath(); c.roundRect(bx - 0.12, 0.5 + y, 0.24, 0.14, 0.03); isi("#e6c57c", 0.015); for (let i = 0; i < 5; i++) { bulat(bx - 0.16 + i * 0.08, 0.41 + y, 0.02, 0.02); c.fillStyle = "#b8443a"; c.fill(); } } coret("#b8443a", 0.035, [-1, 0.78 + y], [1, 0.78 + y]); break;
    case "broto": petak("#2c2730", 0, 2); petak("#7c5230", 0, 0.72); motif("#e6c07a", "#3a2214", 0.44, 0.7, 0.1); petak("#d8a93c", 0.715, 0.76); petak(TINTA, 0.705, 0.717); if (!blk) { coret("#d8a93c", 0.018, [bx - 0.1, 1.17 + y], [bx, 0.98 + y], [bx, 0.76 + y]); coret("#d8a93c", 0.018, [bx + 0.1, 1.17 + y], [bx, 0.98 + y], [bx, 0.76 + y]); for (let i = 0; i < 3; i++) { bulat(bx + 0.035, 0.82 + i * 0.065 + y, 0.013, 0.013); c.fillStyle = "#f3d27a"; c.fill(); } } break;
    case "nisa": petak("#f0a13c", 0, 2); c.fillStyle = "#fff6e0"; for (let i = 0; i < 24; i++) { bulat(-0.34 + ((i * 0.151) % 0.7) + x * 0.6 + a1 * 0.4, 0.42 + ((i * 0.0831) % 0.7) + y, 0.022, 0.022); c.fill(); } petak("#d8573c", 0.76, 0.805); break;
    case "tamuA": petak("#3f6b5c", 0, 2); motif("#e6c07a", "#20382f", 0.66, 1.15); petak("#3a3338", 0, 0.62); petak(TINTA, 0.612, 0.627); break;
    case "tamuB": petak("#8a5a9c", 0, 2); motif("#f0cfe0", "#5b2f6b", 0.3, 1.1, 0.12); break;
    case "tamuC": petak("#a4502f", 0, 2); motif("#f3d49a", "#5a2412", 0.66, 1.15, 0.115); petak("#4a4550", 0, 0.62); petak(TINTA, 0.612, 0.627); break;
  }
  if (["tamuA", "tamuC"].includes(siapa) && !blk) coret(TINTA, 0.014, [bx, 1.17 + y], [bx, 0.63 + y]);
  c.fillStyle = UNGU; bulat(x * 0.7 - sisi * 0.25 * L, 0.76 + y, 0.17, 0.52); c.fill();
  coret("rgba(255,255,255,.55)", 0.015, [x + sisi * 0.165 * L, 1.02 + y], [x + sisi * 0.13 * L, 0.9 + y], [x + sisi * 0.17 * L, 0.78 + y]); c.restore();
  if (bs) { badan(); c.save(); c.clip(); c.fillStyle = `rgba(16,24,58,${0.36 * bs})`; c.fillRect(-2, -1, 4, 4); for (let i = 0; i < 9; i++) { const X = x * 0.7 + (-0.24 + i * 0.06) * L, p = (wk / 34 + i * 0.37) % 1; coret(`rgba(225,240,255,${0.5 * bs})`, 0.011, [X, 1.08 - p * 0.55 + y], [X + 0.006, 1.02 - p * 0.55 + y]); } coret(`rgba(235,245,255,${0.55 * bs})`, 0.02, [x + sisi * 0.13 * L, 1.06 + y], [x + sisi * 0.09 * L, 0.9 + y], [x + sisi * 0.14 * L, 0.72 + y]); c.restore(); }
  badan(); c.lineWidth = 0.03; c.strokeStyle = TINTA; c.stroke();
  if (siapa === "jupri") { coret(TINTA, 0.085, [x - 0.16, 1.1 + y], [x, 1.0 + y], [x + 0.16, 1.1 + y]); coret("#7fb0c0", 0.06, [x - 0.16, 1.1 + y], [x, 1.0 + y], [x + 0.16, 1.1 + y]); }
  if (PK) depanBaju(PK, alat); if (N) depanBadan(N, alat);
  const lengan = () => s.tangan.forEach((t0, i) => {
    const d = i ? 1 : -1, bahu: Titik = [x + d * (PK ? (PK.sosok === "pria" ? 0.185 : 0.15) * Math.max(0.9, Math.min(1.25, L)) : 0.17 * Math.min(1.15, L)), 1.02 + y], [siku, t] = sendi(bahu, t0, 0.225, d); anggota(bahu, siku, t); if (PK) lenganBaju(PK, alat, bahu, siku, t, d);
    if (siapa === "karso" && i === 0) for (const q of [0.12, 0.2]) { bulat(t[0] + (siku[0] - t[0]) * q, t[1] + (siku[1] - t[1]) * q, 0.022, 0.022); isi("#9c6a35", 0.01); }
    if (siapa === "ratna" && i === 1) { bulat(t[0] + (siku[0] - t[0]) * 0.2, t[1] + (siku[1] - t[1]) * 0.2, 0.028, 0.028); isi("#e6b83c", 0.012); }
    const rx = Math.atan2(t[1] - siku[1], t[0] - siku[0]); bulat(t[0], t[1], 0.034, 0.034); c.fillStyle = TINTA; c.fill();
    const jr = s.jari[i], sudut = jr === "buka" ? [-0.75, -0.25, 0.25, 0.75] : jr === "dua" ? [-0.22, 0.22] : jr === "tunjuk" ? [0] : [-0.5, 0.5], pj = jr === "buka" ? 0.085 : jr === "tunjuk" || jr === "dua" ? 0.12 : 0.045;
    sudut.forEach((q) => coret(TINTA, 0.019, t, [t[0] + Math.cos(rx + q) * pj, t[1] + Math.sin(rx + q) * pj]));
    if (jr === "buka") coret(TINTA, 0.019, t, [t[0] + Math.cos(rx + d * 1.5) * 0.06, t[1] + Math.sin(rx + d * 1.5) * 0.06]);
  });
  if (blk) lengan();
  // Kepala
  const kilau = (r: number) => { c.beginPath(); c.ellipse(0, 0, jx + r, jy + r, 0, sisi > 0 ? 0.95 : 1.8, sisi > 0 ? 1.32 : 2.18); c.lineWidth = 0.014; c.strokeStyle = "rgba(255,255,255,.4)"; c.stroke(); };
  kepala(() => {
    if (s.bengkak) { bulat(jx * 0.72, -0.09, 0.15 * s.bengkak, 0.14 * s.bengkak); isi("#fff0ee", 0.033); }
    muka(); isi("#fffdf8", 0.033);
    if (s.bengkak) { bulat(jx * 0.68, -0.09, 0.145 * s.bengkak, 0.13 * s.bengkak); c.fillStyle = "#fbd6d2"; c.fill(); bulat(jx * 0.74, -0.07, 0.03, 0.03); c.fillStyle = "#e0685c"; c.fill(); }
    c.save(); muka(-0.016); c.clip(); c.fillStyle = "rgba(142,122,196,.34)"; c.beginPath(); c.rect(-1, -1, 2, 2); c.moveTo(sisi * 0.07 + jx * 1.04, 0.055); c.ellipse(sisi * 0.07, 0.055, jx * 1.04, jy * 1.02, 0, 0, 7, true); c.fill("evenodd"); c.restore();
    const kecil = R.u < 0.72, fx = kx * jx * 0.46, fy = ky * 0.06 - 0.02 + (kecil ? -0.03 : siapa === "broto" ? 0.005 : 0), jauh = 1 - Math.abs(kx) * 0.24;
    if (!blk) {
      const jarak = jx * 0.34;
      for (const d of [-1, 1]) {
        const dekat = d * kx > 0 ? jauh * 0.86 : 1, ex = fx + d * jarak * jauh, ey = fy + 0.03, t = R.mata[1] * Math.min(1.25, s.buka), lb = R.mata[0] * dekat;
        bulat(ex, ey, lb, Math.max(0.006, t)); isi(s.merah ? "#ffb3a6" : "#fff", 0.016); if (s.merah && s.buka > 0.22) for (let v = 0; v < 5; v++) { const q = v * 1.257 + 0.5; coret("#d8342c", 0.009 * s.merah, [ex + Math.cos(q) * lb * 0.95, ey + Math.sin(q) * t * 0.95], [ex + Math.cos(q + 0.25) * lb * 0.78, ey + Math.sin(q + 0.25) * t * 0.78], [ex + Math.cos(q - 0.1) * lb * 0.56, ey + Math.sin(q - 0.1) * t * 0.56]); }
        if (s.buka > 0.22) { c.save(); c.clip(); const px = ex + s.mata[0] * lb * 0.5, py = ey + s.mata[1] * 0.036; bulat(px, py, lb * 0.52, lb * 0.54); c.fillStyle = TINTA; c.fill(); bulat(px + 0.01 * sisi, py + 0.011, 0.009, 0.009); c.fillStyle = "#fff"; c.fill(); c.restore(); }
        if (R.gamis || PK?.sosok === "wanita") for (const q of [0, 1]) coret(TINTA, 0.013, [ex + d * lb * (0.8 - q * 0.3), ey + t * (0.6 + q * 0.3)], [ex + d * (lb + 0.024 - q * 0.02), ey + t + 0.022 + q * 0.006]);
        if (siapa === "karso") { coret("rgba(60,45,40,.55)", 0.01, [ex - 0.04, ey - t - 0.022], [ex, ey - t - 0.034], [ex + 0.04, ey - t - 0.02]); coret("rgba(60,45,40,.5)", 0.009, [ex + d * 0.07, ey + 0.02], [ex + d * 0.105, ey + 0.035]); }
        const ay = ey + R.mata[1] + 0.03 + s.alis * 0.045, m = 0.028 * s.alisMiring, w = R.alis[0];
        if (siapa === "karso") { coret(TINTA, w + 0.018, [ex - d * 0.045 * dekat, ay + m], [ex, ay + 0.02], [ex + d * 0.075 * dekat, ay - 0.02 - m]); }
        coret(R.alis[1], w, [ex - d * 0.045 * dekat, ay + m], [ex, ay + 0.018], [ex + d * (siapa === "karso" ? 0.075 : 0.055) * dekat, ay - (siapa === "karso" ? 0.02 : 0.008) - m]);
        if (siapa === "tito" || siapa === "broto") { bulat(ex, ey, siapa === "tito" ? 0.098 * dekat : 0.075 * dekat, siapa === "tito" ? 0.1 : 0.06); c.fillStyle = "rgba(190,225,235,.25)"; c.fill(); c.lineWidth = siapa === "tito" ? 0.02 : 0.013; c.strokeStyle = siapa === "tito" ? "#c23a2c" : "#a8842c"; c.stroke(); coret(c.strokeStyle as string, c.lineWidth, [ex + d * 0.09 * dekat, ey + 0.01], [d * jx * 0.96, ey + 0.03]); }
      }
      if (siapa === "tito" || siapa === "broto") coret(siapa === "tito" ? "#c23a2c" : "#a8842c", 0.015, [fx - 0.03, fy + 0.035], [fx, fy + 0.05], [fx + 0.03, fy + 0.035]);
      const kumis = siapa === "broto" || siapa === "karso" || !!N?.tambah?.includes("kumis"), my = fy - jy * (kumis ? 0.5 : 0.44), w = (0.062 + 0.018 * Math.max(0, s.senyum)) * jauh * (1 + 0.55 * Math.max(0, s.mulut - 1)), l = s.senyum * 0.042, b = s.mulut;
      if (siapa === "jupri") { c.fillStyle = "rgba(60,45,45,.28)"; bulat(fx * 0.8, my - 0.005, 0.15 * jauh, 0.075); c.fill(); }
      if (siapa === "karso") { c.beginPath(); c.moveTo(fx * 0.7 - 0.11, my - 0.03); c.bezierCurveTo(fx * 0.7 - 0.12, my - 0.2, fx * 0.7 - 0.04 + a1, my - 0.3, fx * 0.7 + a1 * 1.4, my - 0.33); c.bezierCurveTo(fx * 0.7 + 0.04 + a1, my - 0.3, fx * 0.7 + 0.12, my - 0.2, fx * 0.7 + 0.11, my - 0.03); c.quadraticCurveTo(fx * 0.7, my - 0.09, fx * 0.7 - 0.11, my - 0.03); c.closePath(); isi("#f1eee6", 0.022); for (const q of [-0.03, 0.03]) coret("rgba(90,80,90,.45)", 0.009, [fx * 0.7 + q, my - 0.1], [fx * 0.7 + q * 0.6 + a1 * 0.6, my - 0.22]); }
      if (N) wajahTambah(N, alat, jauh, kx);
      if (b > 0.08) { c.beginPath(); c.moveTo(fx - w * 0.9, my + l * 0.5); c.quadraticCurveTo(fx, my + 0.018 - l * 0.2, fx + w * 0.9, my + l * 0.5); c.bezierCurveTo(fx + w * 0.8, my - 0.12 * b, fx - w * 0.8, my - 0.12 * b, fx - w * 0.9, my + l * 0.5); c.closePath(); isi("#7d1f26", 0.018); c.save(); c.clip(); c.fillStyle = "#e4736f"; bulat(fx, my - 0.1 * b, 0.042, 0.028); c.fill(); if (kecil) { c.fillStyle = "#fff"; c.fillRect(fx - 0.028, my - 0.002, 0.056, 0.026); } c.restore(); }
      else coret(PK?.bibir ?? TINTA, PK?.bibir ? 0.027 : 0.02, [fx - w, my + l * 0.6], [fx, my - l], [fx + w, my + l * 0.6]);
      if (N) mulutTambah(N, alat, my);
      if (siapa === "broto") for (const d of [-1, 1]) { c.beginPath(); c.moveTo(fx, my + 0.05); c.quadraticCurveTo(fx + d * 0.07, my + 0.07, fx + d * 0.115 * jauh, my + 0.035); c.quadraticCurveTo(fx + d * 0.16 * jauh, my + 0.03, fx + d * 0.15 * jauh, my + 0.085); c.quadraticCurveTo(fx + d * 0.13 * jauh, my + 0.01, fx + d * 0.06, my + 0.025); c.closePath(); isi("#2b2320", 0.01); }
      if (siapa === "karso") for (const d of [-1, 1]) { c.beginPath(); c.moveTo(fx, my + 0.065); c.quadraticCurveTo(fx + d * 0.08, my + 0.08, fx + d * 0.14 * jauh, my - 0.02); c.quadraticCurveTo(fx + d * 0.07, my + 0.02, fx, my + 0.03); c.closePath(); isi("#f1eee6", 0.018); }
      if (kecil || siapa === "ratna" || siapa === "pasar") for (const d of [-1, 1]) { bulat(fx + d * jx * 0.56 * jauh, my + 0.035, 0.034, 0.02); c.fillStyle = "rgba(240,120,130,.45)"; c.fill(); }
      if (s.keringat > 0.05) { const kr = jx * 0.8, q = 0.13 - 0.09 * s.keringat; c.beginPath(); c.moveTo(kr, q + 0.075); c.quadraticCurveTo(kr + 0.045, q, kr, q - 0.02); c.quadraticCurveTo(kr - 0.045, q, kr, q + 0.075); isi("#9fd6ec", 0.014); }
    }
    const topRambut = (w: string, p: Titik[], b0 = 0.1) => { c.beginPath(); c.moveTo(-jx - 0.015, b0); p.forEach((q) => c.lineTo(...q)); c.lineTo(jx + 0.015, b0); if (blk) c.quadraticCurveTo(0, -jy * 0.9, -jx - 0.015, b0); else c.quadraticCurveTo(kx * 0.1, jy * 1.12, -jx - 0.015, b0); c.closePath(); isi(w, 0.024); };
    if (N) { c.save(); if (kb && lepas) c.transform(1, 0, kb * 0.34, 1, -kb * 0.045, 0); kepalaAtas(N, alat); c.restore(); }
    if (kb && lepas && N) for (let i = 0; i < 3; i++) { const d = Math.sign(kb), Y = jy * (0.92 - i * 0.26), X = d * jx * (0.5 + i * 0.17), e = 0.03 * Math.sin(wk / 1.9 + i * 1.3), q = Math.abs(kb) * (0.2 + 0.04 * (i % 2)); coret(TINTA, 0.021, [X, Y], [X + d * q * 0.6, Y + 0.05 + e], [X + d * q, Y + 0.01 - e]); coret(N.rambut[1], 0.011, [X, Y], [X + d * q * 0.6, Y + 0.05 + e], [X + d * q, Y + 0.01 - e]); }
    // Basah: helai rambut menempel di dahi, air mengalir di pipi
    if (bs) { if (lepas && N && !blk) for (let i = 0; i < 4; i++) { const X = kx * 0.06 + (-0.5 + i * 0.34) * jx, Y = jy * 0.86; coret(N.rambut[1], 0.026 * bs, [X, Y], [X + 0.02, Y - 0.06], [X - 0.008 + 0.012 * (i % 2), Y - 0.15 - 0.03 * (i % 2)]); }
      for (let i = 0; i < 6; i++) { const q = (wk / (26 + i * 3) + i * 0.29) % 1, d = i % 2 ? 1 : -1, a = 1.15 - q * 2.3, X = d * Math.cos(a) * jx * (0.97 - 0.1 * (i % 3)), Y = Math.sin(a) * jy, r = 0.02 * bs * (q > 0.92 ? (1 - q) * 12 : 1); c.beginPath(); c.moveTo(X, Y + r * 2.4); c.quadraticCurveTo(X + r * 1.3, Y, X, Y - r); c.quadraticCurveTo(X - r * 1.3, Y, X, Y + r * 2.4); c.closePath(); isi("#bfe3f5", 0.009); } }
    switch (siapa) {
      case "jupri": { for (let i = 0; i < 11; i++) { const a = 0.12 + (i / 10) * (Math.PI - 0.24), r = 0.062 + 0.012 * Math.sin(i * 2.7); bulat(Math.cos(a) * (jx + 0.005), Math.sin(a) * (jy + 0.0) + 0.02, r, r); isi("#231a17", 0.02); } c.beginPath(); c.moveTo(-jx - 0.01, 0.07); c.quadraticCurveTo(-jx * 0.9, jy + 0.03, 0, jy + 0.035); c.quadraticCurveTo(jx * 0.9, jy + 0.03, jx + 0.01, 0.07); if (blk) c.quadraticCurveTo(0, -0.3, -jx - 0.01, 0.07); else for (let i = 0; i < 6; i++) { const X = jx - 0.02 - (i + 1) * ((2 * jx - 0.04) / 6); c.quadraticCurveTo(X + jx / 6 + kx * 0.03, 0.095 + 0.02 * (i % 2), X + kx * 0.02, 0.165); } c.closePath(); c.fillStyle = "#231a17"; c.fill(); for (const [a, b] of [[-0.12, 0.23], [0.02, 0.26], [0.14, 0.22]]) { c.beginPath(); c.arc(a, b, 0.03, 0.5, 4); c.lineWidth = 0.01; c.strokeStyle = "rgba(255,255,255,.3)"; c.stroke(); } break; }
      case "karso": { for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * (jx - 0.02), 0.17); c.bezierCurveTo(d * (jx + 0.12), 0.16, d * (jx + 0.13), -0.02, d * (jx + 0.0), -0.08); c.quadraticCurveTo(d * (jx - 0.02), 0.05, d * (jx - 0.02), 0.17); isi("#f1eee6", 0.022); } if (blk) { bulat(0, -0.1, jx * 0.94, jy * 0.42); isi("#f1eee6", 0.022); } coret("rgba(255,255,255,.95)", 0.03, [sisi * 0.06, jy - 0.04], [sisi * 0.14, jy - 0.06], [sisi * 0.18, jy - 0.13]); coret("rgba(60,45,40,.4)", 0.009, [fx - 0.07, 0.19], [fx, 0.2], [fx + 0.07, 0.19]); coret(TINTA, 0.012, [0.0, jy + 0.005], [0.03 + a1, jy + 0.06], [0.07 + a1, jy + 0.05]); break; }
      case "tito": topRambut("#4a2c1c", [[-jx - 0.06, 0.17], [-jx + 0.02, 0.2], [-jx - 0.02, 0.31], [-0.22, 0.3], [-0.2, 0.42], [-0.08, 0.34], [0.0 + a1, 0.46], [0.08, 0.35], [0.2 + a1, 0.42], [0.21, 0.31], [jx + 0.02, 0.31], [jx - 0.02, 0.2], [jx + 0.06, 0.16]], 0.08); coret("rgba(255,255,255,.35)", 0.013, [sisi * 0.06, 0.31], [sisi * 0.14, 0.31], [sisi * 0.21, 0.25]); break;
      case "ojek": c.beginPath(); c.moveTo(-jx - 0.05, 0.0); c.bezierCurveTo(-jx - 0.1, 0.52, jx + 0.1, 0.52, jx + 0.05, 0.0); if (blk) c.quadraticCurveTo(0, -0.24, -jx - 0.05, 0); else c.quadraticCurveTo(kx * 0.1, 0.27, -jx - 0.05, 0.0); c.closePath(); isi("#e08a2c", 0.03); if (!blk) { c.beginPath(); c.moveTo(-0.27 + kx * 0.1, 0.15); c.quadraticCurveTo(kx * 0.15, 0.27, 0.27 + kx * 0.1, 0.15); c.quadraticCurveTo(kx * 0.18, 0.4, -0.27 + kx * 0.1, 0.15); isi("rgba(60,90,105,.85)", 0.02); } coret("#fff3d8", 0.03, [-0.04, 0.395], [0, 0.35], [0.0, 0.3]); coret(TINTA, 0.014, [-jx - 0.02, -0.02], [-0.16, -jy * 0.95], [0, -jy - 0.02]); kilau(0.03); break;
      case "pasar": kerudung("#e8b84a", "#a87a1f"); break;
      case "ratna": kerudung("#9c3a4c", "#6b2030"); break;
      case "tamuB": kerudung("#e6a3b4", "#a85c74"); break;
      case "broto": { const blangkon = () => { c.beginPath(); c.moveTo(-jx - 0.025, 0.1); c.bezierCurveTo(-jx - 0.03, 0.44, jx + 0.03, 0.44, jx + 0.025, 0.1); if (blk) c.quadraticCurveTo(0, -0.02, -jx - 0.025, 0.1); else c.quadraticCurveTo(kx * 0.08, 0.27, -jx - 0.025, 0.1); c.closePath(); }; blangkon(); c.fillStyle = "#5a3620"; c.fill(); c.save(); c.clip(); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { bulat(-0.24 + i * 0.1 + (j % 2) * 0.05, 0.1 + j * 0.07, 0.018, 0.024, 0.6); c.fillStyle = "#e6c07a"; c.fill(); } c.restore(); blangkon(); c.lineWidth = 0.028; c.strokeStyle = TINTA; c.stroke(); if (!blk) coret("#e6c07a", 0.012, [-jx + 0.01, 0.135], [kx * 0.08, 0.295], [jx - 0.01, 0.135]); else { bulat(0, 0.08, 0.06, 0.05); isi("#5a3620", 0.022); } kilau(-0.005); break; }
      case "nisa": { c.beginPath(); c.ellipse(0, 0, jx + 0.03, jy + 0.02, 0, -0.28, Math.PI + 0.28); if (blk) c.quadraticCurveTo(0, -jy - 0.12, jx, -0.08); else { c.lineTo(-jx + 0.05, -0.09); c.quadraticCurveTo(-jx + 0.05, 0.08, -jx + 0.09, 0.13); c.lineTo(jx - 0.09, 0.13); c.quadraticCurveTo(jx - 0.05, 0.08, jx - 0.05, -0.09); } c.closePath(); isi("#6b3d22", 0.024); if (!blk) for (const q of [-0.12, 0, 0.12]) coret("rgba(30,12,6,.45)", 0.01, [q + kx * 0.03, 0.14], [q + kx * 0.03, 0.23]); c.beginPath(); c.ellipse(0, 0.0, jx + 0.02, jy + 0.012, 0, 0.62, Math.PI - 0.62); c.lineWidth = 0.075; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 0.05; c.strokeStyle = "#f2d13c"; c.stroke(); for (let i = 0; i < 5; i++) { const a = i * 1.257; bulat(-0.19 + Math.cos(a) * 0.035, 0.29 + Math.sin(a) * 0.035, 0.027, 0.027); isi("#fffdf8", 0.01); } bulat(-0.19, 0.29, 0.02, 0.02); isi("#e8743c", 0.008); break; }
      case "tamuA": topRambut("#5e5953", [[-jx - 0.01, 0.2], [-0.2, 0.29], [0, jy + 0.03], [0.2, 0.29], [jx + 0.01, 0.2]], 0.06); c.beginPath(); c.moveTo(-jx + 0.0, 0.16); c.lineTo(-jx + 0.05, 0.38); c.quadraticCurveTo(0, 0.43, jx - 0.05, 0.38); c.lineTo(jx, 0.16); c.quadraticCurveTo(0, 0.24, -jx, 0.16); isi("#3f3b44", 0.026); break;
      case "tamuC": topRambut("#1f1a1c", [[-jx - 0.02, 0.24], [-0.2, 0.33], [-0.05, 0.42], [0.14, 0.43], [0.27, 0.36], [jx + 0.02, 0.22]], 0.05); coret("rgba(255,255,255,.4)", 0.015, [-0.03, 0.38], [0.08, 0.4], [0.17, 0.36]); break;
    }
  });
  if (!blk) lengan();
  if (bs) { const jatuh: Titik[] = [[hx - jx * 0.9, hy + jy * 0.3], [hx + jx * 0.9, hy + jy * 0.3], [x - 0.22 * L, 0.6 + y], [x + 0.2 * L, 0.58 + y], [x * 0.6, 0.5 + y], [s.tangan[0][0], s.tangan[0][1]], [s.tangan[1][0], s.tangan[1][1]]]; jatuh.forEach(([X, Y], i) => { const u = (wk / 21 + i * 0.381) % 1, t = u * 0.7, yy = Y - 0.04 - 4.2 * t * t; if (yy < 0.02) return; bulat(X, yy, 0.011, 0.022); isi("#cfeaf7", 0.007); }); }
  if (s.kaget > 0.05) for (const a of [0.45, 0.85, 2.3, 2.7]) { const r1 = 0.53, r2 = r1 + 0.13 * s.kaget; coret(TINTA, 0.024, [hx + Math.cos(a) * r1, 1.4 + y + Math.sin(a) * r1], [hx + Math.cos(a) * r2, 1.4 + y + Math.sin(a) * r2]); }
};
/** Cahaya lampu di tepi badan: sisi yang menghadap lampu menghangat, sisi seberangnya mendingin. Garis tinta tetap hitam karena dikalikan. */
let pulas: [C2, C2] | undefined;
const sinari = (c: C2, q: SinarTokoh) => { pulas ??= [0, 1].map(() => { const e = document.createElement("canvas"); e.width = e.height = PX; return e.getContext("2d")!; }) as [C2, C2]; const asli = c.canvas, tepi = (d: C2, w: string, sisi: number, lebar: number) => { d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = "source-over"; d.filter = "none"; d.clearRect(0, 0, PX, PX); d.drawImage(asli, 0, 0); d.globalCompositeOperation = "source-in"; d.fillStyle = w; d.fillRect(0, 0, PX, PX); d.globalCompositeOperation = "destination-out"; d.filter = "blur(7px)"; d.drawImage(asli, -sisi * lebar, lebar * 0.35); d.filter = "none"; d.globalCompositeOperation = "destination-in"; d.drawImage(asli, 0, 0); return d.canvas; };
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const d = q.sisi < 0 ? -1 : 1, k = Math.min(1, q.kuat), a = tepi(pulas[0], q.warna, d, 46), b = tepi(pulas[1], "#8f97cf", -d, 34); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.9 * k; c.drawImage(a, 0, 0); c.globalAlpha = 0.5 * k; c.drawImage(b, 0, 0); c.globalCompositeOperation = "color-dodge"; c.globalAlpha = 0.34 * k; c.drawImage(a, 0, 0); c.restore(); };
/** `pos` = titik di antara kedua telapak kaki; `arah` = putaran bidang gambar menghadap kamera. */
export const TokohKampung: React.FC<{ siapa: Siapa; pos: V3; arah: number; s: Pose; sinar?: SinarTokoh }> = ({ siapa, pos, arah, s, sinar }) => {
  const k = useCahaya(), u = RUPA[siapa].u;
  const a = useMemo(() => { const e = document.createElement("canvas"); e.width = e.height = PX; const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c: e.getContext("2d", (BARU as Record<string, { pakaian?: unknown }>)[siapa]?.pakaian ? { willReadFrequently: true } : undefined)!, t, b: bahanTokoh(t, 1) }; }, []);
  const m = k.utama.arah, kanan = m[0] * Math.cos(arah) - m[2] * Math.sin(arah) > 0;
  useLayoutEffect(() => { lukis(a.c, siapa, s, kanan); if (sinar && sinar.kuat > 0.03) sinari(a.c, sinar); a.t.needsUpdate = true; });
  perbaruiTokoh(a.b, a.t, m, k);
  return <mesh position={[pos[0], pos[1] + (BAWAH + LUAS / 2) * u, pos[2]]} rotation={[0, arah, 0]} scale={u} material={a.b} castShadow receiveShadow><planeGeometry args={[LUAS, LUAS]} /></mesh>;
};
