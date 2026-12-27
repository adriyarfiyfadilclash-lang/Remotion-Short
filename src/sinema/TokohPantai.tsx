// Pemeran video pantai: stickman 2D (docs/ATURAN-VIDEO.md bagian 0) dengan rupa berbeda-beda. Kepala putih, badan kacang, anggota tubuh garis hitam, tanpa hidung.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { bahanTokoh, perbaruiTokoh, useCahaya } from "../LightingSystem";
import type { V3 } from "../AudioSystem";

export type Titik = [number, number];
export type Siapa = "mila" | "lala" | "damar" | "perenang";
export type Jari = "buka" | "genggam" | "tunjuk";
/** Semua ukuran dalam satuan tokoh (kepala berjari-jari 0,3); dikalikan `UKURAN` saat ditaruh di dunia. */
export type Pose = {
  condong: number; naik: number; kaki: [Titik, Titik]; tangan: [Titik, Titik]; jari: [Jari, Jari];
  /** Arah muka -1 kiri .. 1 kanan; y ke atas. */ kepala: Titik; mata: Titik; /** 1 = membelakangi kamera. */ belakang: number; miring: number;
  buka: number; alis: number; alisMiring: number; senyum: number; mulut: number; kaget: number; keringat: number; angin: number;
};
/** Pakaian selain baju pantai. */
export type Baju = "pantai" | "harian" | "masak" | "sopir" | "hajat" | "tamu";
export const UKURAN: Record<Siapa, number> = { mila: 0.96, lala: 0.64, damar: 1.04, perenang: 1 };

const PX = 1152, LUAS = 2.4, BAWAH = -0.15, S = PX / LUAS, TINTA = "#17110f", UNGU = "rgba(112,92,168,.40)";
const sendi = (a: Titik, b: Titik, l1: number, l2: number, sisi: number): [Titik, Titik] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1e-6, d = Math.min(n, l1 + l2 - 1e-4), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  // Ujungnya tidak pernah melar: bila sasaran terlalu jauh, lengan berhenti di jangkauan terjauhnya
  return [[a[0] + (dx / n) * k - (dy / n) * h * sisi, a[1] + (dy / n) * k + (dx / n) * h * sisi], [a[0] + (dx / n) * d, a[1] + (dy / n) * d]];
};
const J: Record<Siapa, [number, number]> = { mila: [0.3, 0.3], lala: [0.35, 0.32], damar: [0.285, 0.32], perenang: [0.29, 0.31] };
const LEBAR: Record<Siapa, number> = { mila: 1, lala: 0.88, damar: 1.16, perenang: 1.08 };

const lukis = (c: CanvasRenderingContext2D, siapa: Siapa, s: Pose, kananTerang: boolean, baju: Baju) => {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, PX, PX); c.setTransform(S, 0, 0, -S, PX / 2, PX + BAWAH * S); c.lineCap = c.lineJoin = "round";
  const sisi = kananTerang ? 1 : -1, [jx, jy] = J[siapa], y = s.naik, x = s.condong, L = LEBAR[siapa], blk = s.belakang > 0.5;
  const isi = (w: string, garis = 0.032) => { c.fillStyle = w; c.fill(); if (garis) { c.lineWidth = garis; c.strokeStyle = TINTA; c.stroke(); } };
  const coret = (w: string, t: number, ...p: Titik[]) => { c.beginPath(); c.moveTo(...p[0]); if (p.length === 3) c.quadraticCurveTo(...p[1], ...p[2]); else p.slice(1).forEach((q) => c.lineTo(...q)); c.lineWidth = t; c.strokeStyle = w; c.stroke(); };
  const bulat = (a: number, b: number, rx: number, ry: number, r = 0) => { c.beginPath(); c.ellipse(a, b, rx, ry, r, 0, 7); };
  const anggota = (a: Titik, m: Titik, b: Titik) => { coret(TINTA, 0.047, a, m, b); const g = 0.01 * sisi; coret("rgba(255,255,255,.7)", 0.01, [a[0] + g, a[1]], [m[0] + g, m[1]], [b[0] + g, b[1]]); };

  // Kaki
  s.kaki.forEach((t, i) => {
    const d = i ? 1 : -1, pinggul: Titik = [x * 0.55 + d * 0.085 * L, 0.55 + y], tuju: Titik = [t[0], t[1] + 0.055], [lutut, tapak] = sendi(pinggul, tuju, 0.265, 0.265, s.kepala[0] > 0.2 ? 1 : s.kepala[0] < -0.2 ? -1 : d), arah = Math.abs(s.kepala[0]) > 0.35 ? Math.sign(s.kepala[0]) : d;
    anggota(pinggul, lutut, tapak);
    const alas = { mila: "#d9a05a", lala: "#e2587a", damar: "#2f4f63", perenang: "#fffdf8" }[siapa];
    bulat(tapak[0] + arah * 0.035, tapak[1] - 0.012, 0.08, 0.036); isi(alas, 0.022);
    if (siapa !== "perenang") coret("#fff3d8", 0.013, [tapak[0] - 0.01, tapak[1] + 0.02], [tapak[0] + arah * 0.05, tapak[1] - 0.004]);
  });
  // Rambut belakang
  const hx = x * 1.2, hy = 1.09 + y, putar = -s.kepala[0] * 0.07 - x * 0.35 + s.miring;
  const kepala = (g: () => void) => { c.save(); c.translate(hx, hy); c.rotate(putar); c.translate(0, jy - 0.015); g(); c.restore(); };
  const a1 = s.angin, kx = s.kepala[0], ky = s.kepala[1];
  if (siapa === "mila") kepala(() => { c.beginPath(); c.moveTo(-jx - 0.02, 0.12); c.bezierCurveTo(-jx - 0.13, -0.1, -jx - 0.07 + a1 * 0.5, -0.3, -0.24 + a1, -0.4); c.quadraticCurveTo(0, -0.3, 0.24 + a1, -0.4); c.bezierCurveTo(jx + 0.07 + a1 * 0.5, -0.3, jx + 0.13, -0.1, jx + 0.02, 0.12); c.closePath(); isi("#43271c", 0.028); });
  if (siapa === "lala") kepala(() => { for (const d of [-1, 1]) { c.save(); c.translate(d * (jx + 0.01) - kx * 0.05, 0.1); c.rotate(a1 * 2.2 + d * 0.15); c.beginPath(); c.moveTo(0, 0.05); c.bezierCurveTo(d * 0.2, 0.1, d * 0.25, -0.16, d * 0.1, -0.33); c.bezierCurveTo(d * 0.08, -0.2, d * 0.02, -0.1, 0, -0.04); c.closePath(); isi("#1f1a1c", 0.024); coret("rgba(255,255,255,.3)", 0.013, [d * 0.1, 0.03], [d * 0.17, -0.06], [d * 0.14, -0.18]); c.restore(); } });
  // Badan kacang
  const kacang = () => { const q = (v: number) => v * L; c.beginPath(); c.moveTo(x - q(0.14), 1.16 + y); c.bezierCurveTo(x - q(0.25), 1.05 + y, x * 0.8 - q(0.17), 0.88 + y, x * 0.6 - q(0.24), 0.7 + y); c.bezierCurveTo(x * 0.5 - q(0.27), 0.49 + y, x * 0.5 + q(0.27), 0.49 + y, x * 0.6 + q(0.24), 0.7 + y); c.bezierCurveTo(x * 0.8 + q(0.17), 0.88 + y, x + q(0.25), 1.05 + y, x + q(0.14), 1.16 + y); c.closePath(); };
  const badan = () => {
    if (siapa === "mila") { c.beginPath(); c.moveTo(x - 0.14, 1.16 + y); c.bezierCurveTo(x - 0.24, 1.05 + y, x * 0.8 - 0.16, 0.92 + y, x * 0.6 - 0.21, 0.74 + y); c.quadraticCurveTo(x * 0.5 - 0.27 + a1 * 0.5, 0.58 + y, x * 0.4 - 0.31 + a1, 0.4 + y); for (let i = 0; i < 5; i++) c.quadraticCurveTo(x * 0.4 - 0.25 + i * 0.124 + a1, 0.36 + y + 0.02 * Math.sin(i * 2 + a1 * 20), x * 0.4 - 0.186 + i * 0.124 + a1, 0.4 + y); c.quadraticCurveTo(x * 0.5 + 0.27 + a1 * 0.5, 0.58 + y, x * 0.6 + 0.21, 0.74 + y); c.bezierCurveTo(x * 0.8 + 0.16, 0.92 + y, x + 0.24, 1.05 + y, x + 0.14, 1.16 + y); c.closePath(); } else kacang();
  };
  badan(); c.save(); c.clip();
  const petak = (w: string, b: number, a: number) => { c.fillStyle = w; c.fillRect(-1.2, b + y, 2.4, a - b); };
  if (siapa === "mila") { petak(({ harian: "#b8604a", masak: "#7a5a94", tamu: "#a8864a" } as Record<string, string>)[baju] ?? "#2f8a86", 0, 2); c.fillStyle = "#f4e6c4"; for (let i = 0; i < 26; i++) { const u = -0.32 + ((i * 0.137) % 0.66) + x * 0.6 + a1 * 0.5, v = 0.42 + ((i * 0.0931) % 0.72) + y; for (let k = 0; k < 5; k++) { bulat(u + Math.cos(k * 1.257) * 0.017, v + Math.sin(k * 1.257) * 0.017, 0.011, 0.011); c.fill(); } } if (baju === "masak" && !blk) { const ax = x * 0.8 + kx * 0.05; c.beginPath(); c.moveTo(ax - 0.1, 1.06 + y); c.lineTo(ax + 0.1, 1.06 + y); c.lineTo(ax + 0.13, 0.8 + y); c.quadraticCurveTo(ax + 0.24, 0.62 + y, ax + 0.2, 0.44 + y); c.lineTo(ax - 0.2, 0.44 + y); c.quadraticCurveTo(ax - 0.24, 0.62 + y, ax - 0.13, 0.8 + y); c.closePath(); isi("#f6efdc", 0.018); c.beginPath(); c.roundRect(ax - 0.1, 0.55 + y, 0.2, 0.13, 0.03); isi("#eadfc2", 0.014); coret("#c8553d", 0.02, [ax - 0.19, 0.475 + y], [ax + 0.19, 0.475 + y]); } petak(baju === "masak" ? "#c8553d" : "#e6b24c", 0.765, 0.81); }
  if (siapa === "lala") { petak("#ef7d95", 0, 2); c.fillStyle = "#ffe08a"; for (let i = 0; i < 6; i++) c.fillRect(-1, 0.57 + i * 0.11 + y, 2, 0.045); c.fillStyle = "#fffaf0"; if (!blk) { bulat(x * 0.9 + kx * 0.05, 0.93 + y, 0.065, 0.065); c.fill(); c.fillStyle = "#e2587a"; for (const d of [-1, 1]) { bulat(x * 0.9 + kx * 0.05 + d * 0.018, 0.94 + y, 0.022, 0.022); c.fill(); } c.beginPath(); c.moveTo(x * 0.9 + kx * 0.05 - 0.038, 0.932 + y); c.lineTo(x * 0.9 + kx * 0.05, 0.89 + y); c.lineTo(x * 0.9 + kx * 0.05 + 0.038, 0.932 + y); c.fill(); } }
  if (siapa === "damar" && baju !== "pantai") {
    if (baju === "sopir") { petak("#4f7391", 0, 2); c.fillStyle = "rgba(24,38,58,.5)"; for (let i = 0; i < 9; i++) { c.fillRect(-0.4 + i * 0.1 + x * 0.7, 0, 0.035, 2); c.fillRect(-1, 0.5 + i * 0.09 + y, 2, 0.03); } c.fillStyle = "rgba(240,226,190,.75)"; for (let i = 0; i < 9; i++) c.fillRect(-0.35 + i * 0.1 + x * 0.7, 0, 0.01, 2); petak("#4a4238", 0, 0.665); petak(TINTA, 0.655, 0.67); }
    else { petak(baju === "hajat" ? "#8a3f2b" : "#3f6b5c", 0, 2); for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const u = -0.3 + i * 0.12 + (j % 2) * 0.06 + x * 0.7, v = 0.68 + j * 0.075 + y; c.save(); c.translate(u, v); c.rotate(0.785); c.fillStyle = "#e6c07a"; c.fillRect(-0.022, -0.022, 0.044, 0.044); c.fillStyle = "#4a2016"; c.fillRect(-0.01, -0.01, 0.02, 0.02); c.restore(); } petak("#2b2730", 0, 0.62); petak(TINTA, 0.612, 0.627); }
    if (!blk) { coret(TINTA, 0.014, [x * 0.9 + kx * 0.05, 1.16 + y], [x * 0.7 + kx * 0.05, 0.64 + y]); for (let i = 0; i < 4; i++) { bulat(x * 0.8 + kx * 0.05 + 0.018, 0.72 + i * 0.1 + y, 0.01, 0.01); c.fillStyle = "#f3e6c8"; c.fill(); } }
  } else if (siapa === "damar") {
    petak("#e9b83c", 0.66, 2); petak("#c23a2c", 0, 0.665); petak(TINTA, 0.655, 0.67); petak("#c23a2c", 0.86, 0.915); c.strokeStyle = "#fff6e0"; c.lineWidth = 0.012; coret("#fff6e0", 0.012, [-1, 0.85 + y], [1, 0.85 + y]); coret("#fff6e0", 0.012, [-1, 0.925 + y], [1, 0.925 + y]);
    if (blk) { c.save(); c.translate(x * 0.9, 1.0 + y); c.scale(1, -1); c.font = "900 0.1px Lilita, Arial Black, sans-serif"; c.textAlign = "center"; c.fillStyle = "#c23a2c"; c.fillText("JAGA", 0, 0.02); c.restore(); }
  }
  if (siapa === "perenang") { petak("#2d5fa8", 0, 0.8); petak("#fffdf8", 0.8, 2); }
  c.fillStyle = UNGU; bulat(x * 0.7 - sisi * 0.25 * L, 0.8 + y, 0.17, 0.45); c.fill();
  coret("rgba(255,255,255,.6)", 0.015, [x + sisi * 0.165 * L, 1.02 + y], [x + sisi * 0.13 * L, 0.9 + y], [x + sisi * 0.17 * L, 0.78 + y]); c.restore();
  badan(); c.lineWidth = 0.031; c.strokeStyle = TINTA; c.stroke();
  if (siapa === "damar" && baju === "sopir") { for (const d of [-1, 1]) { c.beginPath(); c.roundRect(x + d * 0.115 - 0.045, 0.82 + y, 0.09, 0.33, 0.03); isi("#efe6d0", 0.02); coret("#c8553d", 0.014, [x + d * 0.115 - 0.04, 0.86 + y], [x + d * 0.115 + 0.04, 0.86 + y]); } }
  if (siapa === "damar" && baju === "pantai" && !blk) { const px = x * 0.9 + kx * 0.05; coret("#1d3f52", 0.017, [x - 0.12, 1.12 + y], [px, 0.98 + y], [px, 0.93 + y]); coret("#1d3f52", 0.017, [x + 0.12, 1.12 + y], [px, 0.98 + y], [px, 0.93 + y]); c.beginPath(); c.roundRect(px - 0.028, 0.885 + y, 0.075, 0.042, 0.018); isi("#f0f0ea", 0.014); }
  // Lengan
  const lengan = () => s.tangan.forEach((t0, i) => {
    const d = i ? 1 : -1, bahu: Titik = [x + d * 0.17 * L, 1.02 + y], [siku, t] = sendi(bahu, t0, 0.225, 0.225, d); anggota(bahu, siku, t);
    if (siapa === "lala" && baju === "pantai") { const mx = (bahu[0] + siku[0]) / 2, my = (bahu[1] + siku[1]) / 2, r = Math.atan2(siku[1] - bahu[1], siku[0] - bahu[0]); bulat(mx, my, 0.07, 0.075, r); isi("#f0903c", 0.022); coret("#ffd9a0", 0.014, [mx - 0.03, my + 0.03], [mx + 0.02, my + 0.04]); }
    if (siapa === "damar" && i === 0) coret("#e9e4d8", 0.03, [t[0] * 0.82 + siku[0] * 0.18 - 0.02, t[1] * 0.82 + siku[1] * 0.18], [t[0] * 0.82 + siku[0] * 0.18 + 0.02, t[1] * 0.82 + siku[1] * 0.18 + 0.005]);
    const rx = Math.atan2(t[1] - siku[1], t[0] - siku[0]); bulat(t[0], t[1], 0.034, 0.034); c.fillStyle = TINTA; c.fill();
    const jr = s.jari[i], sudut = jr === "buka" ? [-0.75, -0.25, 0.25, 0.75] : jr === "tunjuk" ? [0] : [-0.5, 0.5], pj = jr === "buka" ? 0.085 : jr === "tunjuk" ? 0.12 : 0.045;
    sudut.forEach((q) => coret(TINTA, 0.019, t, [t[0] + Math.cos(rx + q) * pj, t[1] + Math.sin(rx + q) * pj]));
    if (jr === "buka") coret(TINTA, 0.019, t, [t[0] + Math.cos(rx + d * 1.5) * 0.06, t[1] + Math.sin(rx + d * 1.5) * 0.06]);
  });
  if (blk) lengan();
  // Kepala
  kepala(() => {
    bulat(0, 0, jx * 1.03, jy); isi("#fffdf8", 0.033);
    c.save(); bulat(0, 0, jx * 1.03 - 0.016, jy - 0.016); c.clip(); c.fillStyle = "rgba(142,122,196,.34)"; c.beginPath(); c.rect(-1, -1, 2, 2); c.ellipse(sisi * 0.07, 0.055, jx * 1.02, jy * 0.99, 0, 0, 7, true); c.fill("evenodd"); c.restore();
    if (!blk) {
      const fx = kx * 0.15, fy = ky * 0.06 - 0.02 + (siapa === "lala" ? -0.025 : 0), jauh = 1 - Math.abs(kx) * 0.24;
      for (const d of [-1, 1]) {
        const dekat = d * kx > 0 ? jauh * 0.86 : 1, ex = fx + d * 0.1 * jauh, ey = fy + 0.03, t = (siapa === "lala" ? 0.085 : 0.074) * Math.min(1.25, s.buka), lb = (siapa === "lala" ? 0.066 : 0.058) * dekat;
        if (siapa === "perenang") { bulat(ex, ey, 0.082 * dekat, 0.066); isi("#9fd3e6", 0.024); }
        bulat(ex, ey, lb, Math.max(0.006, t)); isi("#fff", 0.016);
        if (s.buka > 0.22) { c.save(); c.clip(); const px = ex + s.mata[0] * 0.03, py = ey + s.mata[1] * 0.036; bulat(px, py, 0.03, 0.031); c.fillStyle = TINTA; c.fill(); bulat(px + 0.01 * sisi, py + 0.011, 0.009, 0.009); c.fillStyle = "#fff"; c.fill(); c.restore(); }
        if (siapa === "mila") for (const q of [0, 1]) coret(TINTA, 0.013, [ex + d * lb * (0.8 - q * 0.3), ey + t * (0.6 + q * 0.3)], [ex + d * (lb + 0.024 - q * 0.02), ey + t + 0.022 + q * 0.006]);
        const ay = ey + 0.1 + s.alis * 0.045, m = 0.028 * s.alisMiring, tb = siapa === "damar" ? 0.038 : siapa === "mila" ? 0.022 : 0.026;
        coret(siapa === "damar" ? "#2a2320" : "#33211a", tb, [ex - d * 0.045 * dekat, ay + m], [ex, ay + 0.018], [ex + d * 0.05 * dekat, ay - 0.008 - m]);
      }
      const my = fy - (siapa === "damar" ? 0.15 : 0.125), w = (0.066 + 0.018 * Math.max(0, s.senyum)) * jauh, l = s.senyum * 0.042, b = s.mulut;
      if (b > 0.08) { c.beginPath(); c.moveTo(fx - w * 0.9, my + l * 0.5); c.quadraticCurveTo(fx, my + 0.018 - l * 0.2, fx + w * 0.9, my + l * 0.5); c.bezierCurveTo(fx + w * 0.8, my - 0.12 * b, fx - w * 0.8, my - 0.12 * b, fx - w * 0.9, my + l * 0.5); c.closePath(); isi("#7d1f26", 0.018); c.save(); c.clip(); c.fillStyle = "#e4736f"; bulat(fx, my - 0.1 * b, 0.042, 0.028); c.fill(); if (siapa === "lala") { c.fillStyle = "#fff"; c.fillRect(fx - 0.035, my - 0.002, 0.024, 0.03); c.fillRect(fx + 0.012, my - 0.002, 0.024, 0.03); } c.restore(); }
      else coret(TINTA, 0.02, [fx - w, my + l * 0.6], [fx, my - l], [fx + w, my + l * 0.6]);
      if (siapa === "damar") { c.beginPath(); c.moveTo(fx, my + 0.062); c.bezierCurveTo(fx - 0.05, my + 0.085, fx - 0.1 * jauh, my + 0.05, fx - 0.125 * jauh, my + 0.005 + l * 0.4); c.quadraticCurveTo(fx - 0.05, my + 0.025, fx, my + 0.03); c.quadraticCurveTo(fx + 0.05, my + 0.025, fx + 0.125 * jauh, my + 0.005 + l * 0.4); c.bezierCurveTo(fx + 0.1 * jauh, my + 0.05, fx + 0.05, my + 0.085, fx, my + 0.062); isi("#2a2320", 0.012); }
      if (siapa === "lala") for (const d of [-1, 1]) { bulat(fx + d * 0.17 * jauh, my + 0.035, 0.034, 0.02); c.fillStyle = "rgba(240,120,130,.5)"; c.fill(); }
      if (s.keringat > 0.05) { const kr = jx * 0.8, q = 0.13 - 0.09 * s.keringat; c.beginPath(); c.moveTo(kr, q + 0.075); c.quadraticCurveTo(kr + 0.045, q, kr, q - 0.02); c.quadraticCurveTo(kr - 0.045, q, kr, q + 0.075); isi("#9fd6ec", 0.014); }
    }
    // Rambut depan dan penutup kepala
    const kilau = (r: number, w = "rgba(255,255,255,.35)") => { c.beginPath(); c.ellipse(0, 0, jx + r, jy + r, 0, sisi > 0 ? 0.95 : 1.8, sisi > 0 ? 1.32 : 2.18); c.lineWidth = 0.014; c.strokeStyle = w; c.stroke(); };
    if (siapa === "mila") {
      if (blk) { c.beginPath(); c.ellipse(0, 0, jx + 0.03, jy + 0.015, 0, -0.35, Math.PI + 0.35); c.bezierCurveTo(-0.34, -0.32, -0.2 + a1, -0.42, a1, -0.38); c.bezierCurveTo(0.2 + a1, -0.42, 0.34, -0.32, jx + 0.02, -0.1); c.closePath(); isi("#43271c", 0.026); }
      else { c.beginPath(); c.ellipse(0, 0, jx + 0.02, jy + 0.012, 0, -0.1, Math.PI + 0.1); c.quadraticCurveTo(-0.27 + kx * 0.04, 0.1, -0.08 + kx * 0.1, 0.2); c.quadraticCurveTo(0.14 + kx * 0.08, 0.16, jx + 0.015, -0.02); c.closePath(); isi("#43271c", 0.022); }
      if (baju !== "pantai") { coret("rgba(255,255,255,.28)", 0.014, [sisi * 0.1, 0.26], [sisi * 0.19, 0.22], [sisi * 0.24, 0.13]); if (baju === "masak") { c.beginPath(); c.moveTo(-jx - 0.02, 0.1); c.bezierCurveTo(-jx, 0.42, jx, 0.42, jx + 0.02, 0.1); c.quadraticCurveTo(kx * 0.06, 0.27, -jx - 0.02, 0.1); isi("#f6efdc", 0.026); c.fillStyle = "#c8553d"; for (let i = 0; i < 7; i++) { bulat(-0.24 + i * 0.08, 0.235 + 0.05 * Math.sin((i / 6) * 3.14) + 0.02 * (i % 2), 0.013, 0.013); c.fill(); } } return; }
      c.save(); c.translate(-kx * 0.02, 0.205 + ky * 0.02); c.rotate(0.05 + a1 * 0.3); bulat(0, 0, 0.5, 0.095); isi("#e3bd74", 0.03); c.beginPath(); c.moveTo(-0.27, 0.02); c.bezierCurveTo(-0.27, 0.3, 0.27, 0.3, 0.27, 0.02); c.quadraticCurveTo(0, -0.05, -0.27, 0.02); isi("#ecca86", 0.03); c.beginPath(); c.moveTo(-0.272, 0.02); c.quadraticCurveTo(0, -0.05, 0.272, 0.02); c.lineTo(0.262, 0.085); c.quadraticCurveTo(0, 0.02, -0.262, 0.085); c.closePath(); isi("#d8573c", 0.016);
      for (let i = 0; i < 9; i++) coret("rgba(140,95,35,.5)", 0.008, [-0.42 + i * 0.105, -0.03 - 0.03 * Math.sin((i / 8) * 3.14)], [-0.4 + i * 0.1, -0.052 - 0.03 * Math.sin((i / 8) * 3.14)]); coret("rgba(255,255,255,.55)", 0.015, [sisi * 0.1, 0.205], [sisi * 0.17, 0.18], [sisi * 0.21, 0.13]); c.restore();
    }
    if (siapa === "lala") {
      if (blk) { bulat(0, 0.01, jx * 1.05, jy * 1.02); isi("#1f1a1c", 0.026); coret("#fffdf8", 0.012, [0, 0.31], [0.01, 0], [0, -0.28]); }
      else { c.beginPath(); c.ellipse(0, 0, jx + 0.02, jy + 0.015, 0, 0.12, Math.PI - 0.12); for (let i = 0; i < 5; i++) c.quadraticCurveTo(-jx + 0.07 + i * 0.14 + kx * 0.03, 0.075, -jx + 0.145 + i * 0.138 + kx * 0.03, 0.15 - 0.012 * (i % 2)); c.closePath(); isi("#1f1a1c", 0.022); }
      kilau(-0.03); for (const d of [-1, 1]) { const px = d * (jx + 0.005) - kx * 0.05; for (const q of [-1, 1]) { bulat(px + q * 0.04, 0.13, 0.042, 0.03, q * 0.5); isi("#e23f52", 0.016); } bulat(px, 0.13, 0.018, 0.018); isi("#ff8a94", 0.012); }
    }
    if (siapa === "damar") {
      c.beginPath(); c.ellipse(0, 0, jx + 0.02, jy + 0.01, 0, blk ? -0.5 : -0.05, blk ? Math.PI + 0.5 : Math.PI + 0.05); c.quadraticCurveTo(-0.24, blk ? -0.16 : 0.1, 0, blk ? -0.2 : 0.15); c.quadraticCurveTo(0.24, blk ? -0.16 : 0.1, jx + 0.015, blk ? -0.15 : -0.01); c.closePath(); isi("#2a2320", 0.02);
      if (baju === "hajat" || baju === "tamu") { c.beginPath(); c.moveTo(-jx + 0.005, 0.13); c.lineTo(-jx + 0.05, 0.36); c.quadraticCurveTo(0, 0.41, jx - 0.05, 0.36); c.lineTo(jx - 0.005, 0.13); c.quadraticCurveTo(0, 0.2, -jx + 0.005, 0.13); isi("#25212a", 0.028); coret("rgba(255,255,255,.35)", 0.014, [sisi * 0.13, 0.35], [sisi * 0.19, 0.3], [sisi * 0.21, 0.2]); return; }
      const topi = baju === "sopir" ? "#6b5a3e" : "#c23a2c";
      c.beginPath(); c.moveTo(-jx - 0.02, 0.1); c.bezierCurveTo(-jx - 0.02, 0.47, jx + 0.02, 0.47, jx + 0.02, 0.1); c.quadraticCurveTo(0, 0.17, -jx - 0.02, 0.1); isi(topi, 0.03);
      if (!blk) { c.beginPath(); c.moveTo(-0.24 + kx * 0.13, 0.125); c.quadraticCurveTo(kx * 0.2, 0.2, 0.24 + kx * 0.13, 0.125); c.bezierCurveTo(0.3 + kx * 0.17, 0.05, -0.3 + kx * 0.17, 0.05, -0.24 + kx * 0.13, 0.125); isi(baju === "sopir" ? "#4d3f2a" : "#9c2b20", 0.026); if (baju === "pantai") { bulat(kx * 0.12, 0.25, 0.058, 0.055); isi("#fff6e0", 0.014); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(kx * 0.12, 0.25, 0.04, i * 1.571 + 0.35, i * 1.571 + 1.22); c.lineWidth = 0.028; c.strokeStyle = "#e2643a"; c.stroke(); } bulat(kx * 0.12, 0.25, 0.022, 0.021); isi("#c23a2c", 0.01); } }
      coret("rgba(255,255,255,.5)", 0.015, [sisi * 0.13, 0.355], [sisi * 0.21, 0.32], [sisi * 0.25, 0.23]);
    }
    if (siapa === "perenang") { c.beginPath(); c.ellipse(0, 0, jx + 0.018, jy + 0.012, 0, 0.32, Math.PI - 0.32); c.quadraticCurveTo(0, 0.17, jx - 0.01, 0.1); c.closePath(); isi("#d8573c", 0.026); coret("#fff6e0", 0.022, [-0.12, 0.29], [0, 0.2], [0.03, 0.14]); coret("#1d2a33", 0.024, [-jx, 0.02], [-jx + 0.07 + kx * 0.12, 0.02]); coret("#1d2a33", 0.024, [jx, 0.02], [jx - 0.07 + kx * 0.12, 0.02]); }
  });
  if (!blk) lengan();
  if (s.kaget > 0.05) for (const a of [0.45, 0.85, 2.3, 2.7]) { const r1 = 0.52, r2 = r1 + 0.13 * s.kaget; coret(TINTA, 0.024, [hx + Math.cos(a) * r1, 1.38 + y + Math.sin(a) * r1], [hx + Math.cos(a) * r2, 1.38 + y + Math.sin(a) * r2]); }
};

/** `pos` = titik di antara kedua telapak kaki; `arah` = putaran bidang gambar menghadap kamera. */
export const TokohPantai: React.FC<{ siapa: Siapa; pos: V3; arah: number; s: Pose; baju?: Baju }> = ({ siapa, pos, arah, s, baju = "pantai" }) => {
  const k = useCahaya(), u = UKURAN[siapa];
  const a = useMemo(() => { const e = document.createElement("canvas"); e.width = e.height = PX; const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c: e.getContext("2d")!, t, b: bahanTokoh(t, 1) }; }, []);
  const m = k.utama.arah, kanan = m[0] * Math.cos(arah) - m[2] * Math.sin(arah) > 0;
  useLayoutEffect(() => { lukis(a.c, siapa, s, kanan, baju); a.t.needsUpdate = true; });
  perbaruiTokoh(a.b, a.t, m, k);
  return <mesh position={[pos[0], pos[1] + (BAWAH + LUAS / 2) * u, pos[2]]} rotation={[0, arah, 0]} scale={u} material={a.b} castShadow receiveShadow><planeGeometry args={[LUAS, LUAS]} /></mesh>;
};
