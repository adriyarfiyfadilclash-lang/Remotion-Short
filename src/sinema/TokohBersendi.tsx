// Tokoh kartun 2D yang digambar per bagian tubuh di atas kerangka 3D, dari sudut pandang kamera yang sebenarnya.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { campur, depan, jarak, kiri, kurang, Rangka, Sisi, SISI, tambah, titikKali, Ukuran, V3, volume } from "../CharacterSystem";
import { arahDominan, bahanTokoh, perbaruiTokoh, useCahaya } from "../LightingSystem";
import type { Rupa } from "./tokoh";

const TINTA = "#241a1c";
const BIDANG = 2.3; // lebar bidang gambar (meter)
const PX = 1536;
/** Mimik (0-1). `lirik` -1 ke depan, 1 ke belakang. */
export type Mimik = { ngotot: number; engah: number; senang: number; kedip: boolean; merah: number;
  /** Bukaan mulut saat berdialog. */ bicara?: number; marah?: number; kaget?: number; bingung?: number; malu?: number };
export type BentukTangan = "telapak" | "santai" | "genggam" | "tunjuk";
export type Tangan = Partial<Record<Sisi, BentukTangan>>;
export type Tetes = { p: V3; r: number };
type P2 = [number, number];

const lukis = (c: CanvasRenderingContext2D, u: Ukuran, r: Rangka, rupa: Rupa, m: Mimik, tetes: Tetes[], ke2D: (p: V3) => P2, kamera: V3, f: number, tangan: Tangan = {}) => {
  const K = u.tinggi / 1.7; // semua tebal dan jarak pada tubuh ikut ukuran tokoh
  const L = 0.023; // tebal garis tepi
  const muka = Math.sign(ke2D(tambah(r.pinggul, depan(r.arah)))[0] - ke2D(r.pinggul)[0]) || 1;
  const dekat: Sisi = jarak(r.bahu.kiri, kamera) < jarak(r.bahu.kanan, kamera) ? "kiri" : "kanan"; // lengan yang lebih dekat kamera
  const jauh: Sisi = dekat === "kiri" ? "kanan" : "kiri";
  const isi = (warna: string, tebal = L) => { c.fillStyle = warna; c.fill(); c.lineWidth = tebal; c.strokeStyle = TINTA; c.stroke(); };
  const ruas = (t: V3[], warna: string, lebar: number, gelap = 0, tepi = L) => {
    const q = t.map(ke2D);
    const jalur = () => { c.beginPath(); c.moveTo(...q[0]); if (q.length === 3) { const a: P2 = [q[0][0] + (q[1][0] - q[0][0]) * 0.72, q[0][1] + (q[1][1] - q[0][1]) * 0.72], b: P2 = [q[1][0] + (q[2][0] - q[1][0]) * 0.28, q[1][1] + (q[2][1] - q[1][1]) * 0.28]; c.lineTo(...a); c.quadraticCurveTo(...q[1], ...b); } c.lineTo(...q[q.length - 1]); };
    jalur(); c.lineWidth = lebar * K + tepi * 2; c.strokeStyle = TINTA; c.stroke();
    jalur(); c.lineWidth = lebar * K; c.strokeStyle = warna; c.stroke();
    if (gelap) { jalur(); c.strokeStyle = `rgba(30,10,50,${gelap})`; c.stroke(); }
  };
  const kaki = (s: Sisi) => {
    const g = s === jauh ? 0.2 : 0, fw = depan(r.arah), t = r.telapak[s], angkat = t.tapak ? 0 : Math.max(0, t.p[1]);
    const mata = r.pergelangan[s], tengah = campur(r.lutut[s], mata, 0.45);
    ruas([tengah, mata], rupa.kulit, 0.06, g);
    // Telapak dan sandal: tumit terangkat saat melangkah
    const tumit = tambah(tambah(t.p, fw, -0.06 * K), [0, 0.012 + angkat * 0.7, 0]), ujung = tambah(tambah(t.p, fw, 0.13 * K), [0, 0.012 - angkat * 0.25, 0]);
    ruas([tambah(tumit, [0, 0.032, 0]), tambah(ujung, [0, 0.026, 0])], rupa.kulit, 0.05, g);
    if (rupa.alas !== "telanjang") ruas([tumit, ujung], rupa.warnaAlas ?? "#4b3a35", 0.016, g);
    else {
      // Jari kaki terlihat karena tidak beralas
      const [x, y] = ke2D(tambah(ujung, [0, 0.03, 0])); c.lineWidth = 0.007; c.strokeStyle = TINTA;
      for (const d of [0, 0.016, 0.031]) { c.beginPath(); c.moveTo(x + muka * (0.012 - d) * K, y + 0.012 * K); c.lineTo(x + muka * (0.02 - d) * K, y - 0.012 * K); c.stroke(); }
    }
    ruas([r.pangkalPaha[s], r.lutut[s], tengah], rupa.celana, 0.115, g);
  };
  const lengan = (s: Sisi) => {
    const g = s === jauh ? 0.2 : 0, h = r.tangan[s], kr = kiri(r.arah), w = (s === "kiri" ? 1 : -1);
    ruas([r.bahu[s], r.siku[s], h], rupa.kulit, 0.066, g);
    if (rupa.lenganPanjang) ruas([r.bahu[s], r.siku[s], campur(r.siku[s], h, 0.8)], rupa.baju, 0.096, g);
    else ruas([r.bahu[s], campur(r.bahu[s], r.siku[s], 0.72)], rupa.baju, 0.1, g);
    const bentuk = tangan[s] ?? "telapak";
    const bulat = (p: V3, x: number, y: number) => {
      const q = ke2D(p);
      c.beginPath(); c.ellipse(q[0], q[1], (x + 0.013) * K, (y + 0.013) * K, 0, 0, 7); c.fillStyle = TINTA; c.fill();
      return () => { c.beginPath(); c.ellipse(q[0], q[1], x * K, y * K, 0, 0, 7); c.fillStyle = rupa.kulit; c.fill(); if (g) { c.fillStyle = `rgba(30,10,50,${g})`; c.fill(); } };
    };
    if (bentuk === "telapak") {
      // Telapak menekan: jari terbuka ke atas mengikuti permukaan benda
      const muka3 = tambah(h, depan(r.arah), 0.035 * K), isiTelapak = bulat(muka3, 0.05, 0.05);
      for (const [x, y] of [[-0.05, 0.078], [-0.016, 0.1], [0.02, 0.094], [0.07, 0.028]] as P2[]) ruas([tambah(muka3, kr, w * x * -0.3 * K), tambah(tambah(muka3, kr, -w * x * K), [0, y * K, 0])], rupa.kulit, 0.024, g, 0.011);
      isiTelapak();
      return;
    }
    // Arah tangan melanjutkan lengan bawah
    const v = kurang(h, r.siku[s]), n = Math.hypot(...v) || 1, t: V3 = [v[0] / n, v[1] / n, v[2] / n], pusat = tambah(h, t, 0.035 * K), isiTelapak = bulat(pusat, 0.047, 0.047);
    if (bentuk === "santai") for (const d of [-0.026, 0, 0.026]) ruas([pusat, tambah(tambah(pusat, t, 0.085 * K), depan(r.arah), d * K)], rupa.kulit, 0.023, g, 0.011);
    if (bentuk === "tunjuk") ruas([pusat, tambah(pusat, t, 0.14 * K)], rupa.kulit, 0.026, g, 0.012);
    isiTelapak();
    if (bentuk !== "santai") {
      // Jari terlipat: tiga garis lekuk di kepalan
      const [x, y] = ke2D(pusat); c.lineWidth = 0.007; c.strokeStyle = TINTA;
      for (const d of [-0.018, 0, 0.018]) { c.beginPath(); c.moveTo(x + muka * 0.012 * K, y + d * K); c.lineTo(x + muka * 0.04 * K, y + d * K); c.stroke(); }
    }
  };

  c.lineCap = "round"; c.lineJoin = "round";
  lengan(jauh); kaki(jauh); kaki(dekat);

  // Sarung: kain dari pinggang sampai atas mata kaki, melebar mengikuti langkah
  if (rupa.sarung) {
    const a = ke2D(r.pinggul), kk = SISI.map((s) => ke2D(campur(r.lutut[s], r.pergelangan[s], 0.72))), lt = SISI.map((s) => ke2D(r.lutut[s]));
    const bk = Math.min(...kk.map((q) => q[0])) - 0.085 * K, bn = Math.max(...kk.map((q) => q[0])) + 0.085 * K, lk = Math.min(...lt.map((q) => q[0])) - 0.095 * K, ln = Math.max(...lt.map((q) => q[0])) + 0.095 * K, yb = Math.min(...kk.map((q) => q[1])), yl = (lt[0][1] + lt[1][1]) / 2, w = 0.15 * K;
    const kain = () => { c.beginPath(); c.moveTo(a[0] - w, a[1] + 0.06 * K); c.quadraticCurveTo(lk, (a[1] + yl) / 2, Math.min(lk, bk + 0.03), yl); c.lineTo(bk, yb); c.quadraticCurveTo((bk + bn) / 2, yb - 0.04 * K, bn, yb); c.lineTo(Math.max(ln, bn - 0.03), yl); c.quadraticCurveTo(ln, (a[1] + yl) / 2, a[0] + w, a[1] + 0.06 * K); c.closePath(); };
    kain(); isi(rupa.sarung);
    c.save(); kain(); c.clip();
    c.strokeStyle = rupa.garisSarung ?? "#d9b45a"; c.lineWidth = 0.009 * K; c.globalAlpha = 0.75;
    for (let i = 1; i < 8; i++) { const y = a[1] + 0.06 * K + ((yb - a[1]) * i) / 7.4; c.beginPath(); c.moveTo(bk - 0.1, y); c.quadraticCurveTo((bk + bn) / 2, y - 0.03 * K, bn + 0.1, y); c.stroke(); }
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(a[0] + i * 0.05 * K, a[1] + 0.1); c.lineTo((bk + bn) / 2 + (i * (bn - bk)) / 6.4, yb - 0.05); c.stroke(); }
    c.globalAlpha = 1; c.fillStyle = "rgba(30,10,50,.14)"; c.beginPath(); c.rect(muka > 0 ? bk - 0.2 : (bk + bn) / 2 + 0.04, yb - 0.1, (bn - bk) / 2 + 0.16, a[1] - yb + 0.3); c.fill();
    c.strokeStyle = TINTA; c.lineWidth = 0.011; c.beginPath(); c.moveTo(a[0] + muka * 0.03 * K, a[1]); c.quadraticCurveTo(a[0] + muka * 0.07 * K, yl, (bk + bn) / 2 + muka * 0.05 * K, yb); c.stroke(); // lipatan depan
    c.restore();
    kain(); c.lineWidth = L; c.strokeStyle = TINTA; c.stroke();
  }

  // Badan: punggung melengkung, perut sedikit maju
  {
    const a = ke2D(r.pinggul), b = ke2D(tambah(r.dada, kurang(r.dada, r.pinggul), 0.06));
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x: P2 = [(b[0] - a[0]) / n, (b[1] - a[1]) / n], y: P2 = [-x[1] * -muka, x[0] * -muka]; // y = arah perut
    const t = (s: number, d0: number): P2 => { const d = (d0 + (d0 > 0.05 ? (rupa.perut ?? 0) * Math.max(0, 1 - Math.abs(s - 0.3) * 1.4) : 0)) * K; return [a[0] + x[0] * s * n + y[0] * d, a[1] + x[1] * s * n + y[1] * d]; };
    const bentuk = () => {
      c.beginPath(); c.moveTo(...t(-0.14, 0.13)); c.bezierCurveTo(...t(0.25, 0.2), ...t(0.7, 0.18), ...t(0.98, 0.1));
      c.quadraticCurveTo(...t(1.12, 0), ...t(0.98, -0.12)); c.bezierCurveTo(...t(0.75, -0.2), ...t(0.25, -0.19), ...t(-0.14, -0.14)); c.quadraticCurveTo(...t(-0.24, 0), ...t(-0.14, 0.13)); c.closePath();
    };
    bentuk(); isi(rupa.baju, L * 1.15);
    c.save(); bentuk(); c.clip();
    c.beginPath(); c.moveTo(...t(-0.3, -0.3)); c.lineTo(...t(1.3, -0.3)); c.lineTo(...t(1.1, -0.08)); c.quadraticCurveTo(...t(0.5, -0.12), ...t(-0.3, -0.05)); c.closePath(); c.fillStyle = "rgba(30,10,50,.15)"; c.fill();
    c.beginPath(); c.moveTo(...t(-0.4, 0.3)); c.lineTo(...t(0.02, 0.3)); c.lineTo(...t(0.02, -0.3)); c.lineTo(...t(-0.4, -0.3)); c.closePath(); isi(rupa.sarung ?? rupa.celana, L * 0.8);
    if (rupa.lenganPanjang) {
      // Baju koko: belahan depan dan kancing
      c.strokeStyle = "rgba(36,26,28,.6)"; c.lineWidth = 0.009; c.beginPath(); c.moveTo(...t(1.0, 0.075)); c.quadraticCurveTo(...t(0.7, 0.12), ...t(0.42, 0.115)); c.stroke();
      c.fillStyle = TINTA; for (const q of [0.86, 0.68, 0.5]) { c.beginPath(); c.arc(...t(q, 0.095), 0.008 * K, 0, 7); c.fill(); }
    }
    // Lipatan baju saat badan menekan
    c.strokeStyle = "rgba(36,26,28,.55)"; c.lineWidth = 0.011;
    for (const s of [0.2, 0.32]) { c.beginPath(); c.moveTo(...t(s, 0.15)); c.quadraticCurveTo(...t(s + 0.03, 0.08), ...t(s - 0.02, 0.02)); c.stroke(); }
    c.restore();
    bentuk(); c.lineWidth = L * 1.15; c.strokeStyle = TINTA; c.stroke();
  }

  const { bicara = 0, marah = 0, kaget = 0, bingung = 0, malu = 0 } = m;
  // Kepala: digambar menghadap ke kiri, lalu dicermin bila tokoh bergerak ke kanan
  {
    const h = ke2D(r.kepala), l = ke2D(r.leher), s = u.tinggi / 1100, putar = Math.atan2(h[0] - l[0], h[1] - l[1]);
    c.save();
    c.translate(...h); c.rotate(-putar); c.scale(muka < 0 ? s : -s, -s); // satuan gambar lama: 1100 = tinggi badan, y ke bawah
    const g = (w: string, t = 15) => { c.fillStyle = w; c.fill(); c.lineWidth = t; c.strokeStyle = TINTA; c.stroke(); };
    c.beginPath(); c.ellipse(0, 0, 180, 184, 0, 0, 7); g(rupa.kulit, 17);
    c.save(); c.beginPath(); c.ellipse(0, 0, 172, 176, 0, 0, 7); c.clip();
    c.beginPath(); c.ellipse(-40, -30, 190, 190, 0, 0, 7); c.rect(400, -400, -800, 800); c.fillStyle = "rgba(60,20,40,.13)"; c.fill("evenodd");
    // Pipi memerah saat mengejan
    c.fillStyle = `rgba(214,62,40,${0.12 + 0.34 * Math.max(m.merah, 0.8 * malu)})`;
    c.beginPath(); c.ellipse(-134, 62, 34, 24, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(40, 66, 42, 27, 0, 0, 7); c.fill();
    c.restore();
    // Rambut belakang dan telinga
    c.beginPath(); c.moveTo(60, -186); c.quadraticCurveTo(206, -150, 184, 30); c.quadraticCurveTo(160, 104, 128, 118); c.quadraticCurveTo(136, 40, 108, 6); c.quadraticCurveTo(92, -60, 40, -110); c.closePath(); g(rupa.rambut);
    if (rupa.topi !== "caping") {
      // Rambut atas: di bawah peci hanya terlihat pinggirnya
      c.beginPath(); c.moveTo(-150, -92); c.quadraticCurveTo(-128, -214, 10, -212); c.quadraticCurveTo(176, -200, 186, -20); c.quadraticCurveTo(150, -60, 108, -56); c.quadraticCurveTo(70, -112, 10, -104); c.quadraticCurveTo(-30, -84, -62, -112); c.quadraticCurveTo(-104, -84, -150, -92); c.closePath(); g(rupa.rambut);
    }
    if (rupa.jenggot) { c.beginPath(); c.moveTo(110, 58); c.quadraticCurveTo(104, 150, 10, 186); c.quadraticCurveTo(-60, 236, -108, 160); c.quadraticCurveTo(-60, 164, -16, 146); c.quadraticCurveTo(58, 128, 84, 58); c.closePath(); g(rupa.jenggot, 11); }
    c.beginPath(); c.ellipse(112, 34, 27, 35, 0.1, 0, 7); g(rupa.kulit, 13);
    c.beginPath(); c.arc(112, 36, 12, 2.4, 5.4); c.lineWidth = 7; c.stroke();
    // Mata
    const tutup = m.ngotot > 0.6;
    for (const [x, k] of [[-118, 0.86], [4, 1]] as P2[]) {
      const y = 6;
      c.strokeStyle = TINTA; c.lineWidth = 13;
      if (tutup) { const q = x < -60 ? 1 : -1; c.beginPath(); c.moveTo(x - 24 * k * q, y - 19); c.lineTo(x + 20 * k * q, y + 2); c.lineTo(x - 24 * k * q, y + 21); c.stroke(); }
      else if (m.kedip) { c.beginPath(); c.moveTo(x - 24 * k, y); c.lineTo(x + 24 * k, y); c.stroke(); }
      else if (m.senang > 0.5) { c.beginPath(); c.arc(x, y + 14, 25 * k, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else if (kaget > 0.4) { c.beginPath(); c.ellipse(x - 2, y - 2, 30 * k, 38, 0, 0, 7); g("#fffaf0", 9); c.beginPath(); c.arc(x - 6, y, 11, 0, 7); c.fillStyle = TINTA; c.fill(); }
      else if (malu > 0.5) { c.beginPath(); c.ellipse(x - 2, y + 9, 16 * k, 15, 0, 0, 7); c.fillStyle = TINTA; c.fill(); c.lineWidth = 11; c.beginPath(); c.moveTo(x - 26 * k, y - 4); c.quadraticCurveTo(x, y - 14, x + 26 * k, y - 4); c.stroke(); }
      else { c.beginPath(); c.ellipse(x - 4, y, 17 * k, 25, 0, 0, 7); c.fillStyle = TINTA; c.fill(); c.beginPath(); c.arc(x - 9, y - 9, 6, 0, 7); c.fillStyle = "#fff"; c.fill(); }
      // Alis: turun ke tengah saat mengejan
      const q = x < -60 ? 1 : -1, t = 20 * m.ngotot - 6 * m.engah + 22 * marah - 14 * malu - 6 * kaget, naik = 54 - 14 * m.ngotot + 8 * m.senang - 10 * marah + 26 * kaget + (x > -60 ? 22 : -6) * bingung;
      c.beginPath(); c.moveTo(x - 34 * k, y - naik - t * q); c.lineTo(x + 34 * k, y - naik + t * q); c.lineWidth = 18; c.strokeStyle = rupa.warnaKumis === "#efebe4" ? "#b9b3aa" : rupa.warnaKumis ?? (rupa.kumis ? "#5d5654" : TINTA); c.stroke();
    }
    if (rupa.kacamata) { c.lineWidth = 9; c.strokeStyle = TINTA; for (const [x, q] of [[-120, 34], [2, 42]]) { c.beginPath(); c.ellipse(x, 8, q, 40, 0, 0, 7); c.fillStyle = "rgba(235,248,255,.25)"; c.fill(); c.stroke(); } c.beginPath(); c.moveTo(-86, 4); c.lineTo(-40, 4); c.moveTo(44, 4); c.lineTo(100, 12); c.stroke(); }
    // Hidung menonjol ke arah pandang
    c.beginPath(); c.moveTo(-72, 14); c.quadraticCurveTo(-112, 44, -92, 58); c.quadraticCurveTo(-74, 66, -58, 54); c.fillStyle = rupa.kulit; c.fill(); c.lineWidth = 10; c.strokeStyle = TINTA; c.stroke();
    // Mulut
    const my = 112;
    if (m.ngotot > 0.45) {
      // Gigi terkatup
      c.beginPath(); c.roundRect(-116, my - 24, 104, 46, 20); g("#fffaf0", 10);
      c.lineWidth = 5; c.beginPath(); c.moveTo(-112, my); c.lineTo(-16, my); for (const x of [-90, -64, -38]) { c.moveTo(x, my - 22); c.lineTo(x, my + 20); } c.stroke();
    } else if (bicara > 0.08) {
      // Bibir bergerak mengikuti kerasnya suara; marah membuat mulut lebih lebar
      const b = 8 + 34 * Math.min(1, bicara), l = 34 + 14 * marah - 8 * bicara;
      c.beginPath(); c.ellipse(-64, my + b * 0.3, l, b, 0, 0, 7); g("#7a1f26", 9);
      if (bicara > 0.45) { c.save(); c.beginPath(); c.ellipse(-64, my + b * 0.3, l - 4, b - 4, 0, 0, 7); c.clip(); c.fillStyle = "#fffaf0"; c.fillRect(-64 - l, my + b * 0.3 - b, l * 2, b * 0.5); c.fillStyle = "#e8737a"; c.beginPath(); c.ellipse(-58, my + b * 1.25, l * 0.7, b * 0.5, 0, 0, 7); c.fill(); c.restore(); }
    } else if (kaget > 0.4) {
      c.beginPath(); c.ellipse(-64, my + 6, 20, 30, 0, 0, 7); g("#7a1f26", 9);
    } else if (marah > 0.4 || malu > 0.4 || bingung > 0.4) {
      // Bibir terkatup: melengkung turun, atau miring saat bingung
      const q = bingung > 0.4 ? 12 : 0; c.lineWidth = 12; c.strokeStyle = TINTA;
      c.beginPath(); c.moveTo(-102, my + 12 - q); c.quadraticCurveTo(-64, my - 14, -26, my + 12 + q); c.stroke();
    } else if (m.senang > 0.5) {
      c.beginPath(); c.moveTo(-122, my - 18); c.quadraticCurveTo(-60, my - 6, 0, my - 20); c.quadraticCurveTo(-14, my + 44, -64, my + 42); c.quadraticCurveTo(-112, my + 38, -122, my - 18); g("#7a1f26", 10);
      c.beginPath(); c.ellipse(-62, my + 27, 26, 11, 0, 0, 7); c.fillStyle = "#e8737a"; c.fill();
    } else {
      const b = 10 + 18 * m.engah * (0.75 + 0.25 * Math.sin(f * 0.75));
      c.beginPath(); c.ellipse(-64, my, 25, b, 0, 0, 7); g("#7a1f26", 9);
    }
    if (rupa.kumis) { c.beginPath(); c.moveTo(-142, 92); c.quadraticCurveTo(-112, 58, -74, 74); c.quadraticCurveTo(-30, 56, 10, 90); c.quadraticCurveTo(-32, 98, -72, 90); c.quadraticCurveTo(-112, 100, -142, 92); g(rupa.warnaKumis ?? "#6d6664", 9); }
    if (rupa.topi === "peci") {
      const w = rupa.warnaTopi ?? "#26222a";
      c.beginPath(); c.moveTo(-164, -88); c.lineTo(-138, -232); c.quadraticCurveTo(10, -276, 146, -226); c.lineTo(176, -74); c.quadraticCurveTo(10, -128, -164, -88); c.closePath(); g(w, 16);
      c.lineWidth = 6; c.strokeStyle = "rgba(120,110,110,.55)"; c.beginPath(); c.moveTo(-134, -214); c.quadraticCurveTo(10, -252, 144, -208); c.stroke();
    }
    if (rupa.topi === "caping") {
      c.beginPath(); c.moveTo(-276, -66); c.quadraticCurveTo(-120, -152, 0, -282); c.quadraticCurveTo(120, -152, 276, -66); c.quadraticCurveTo(0, -20, -276, -66); g(rupa.warnaTopi ?? "#e8c36a", 17);
      c.lineWidth = 5; c.strokeStyle = "rgba(90,55,10,.55)";
      for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(0, -270); c.quadraticCurveTo(i * 26, -154, i * 56, -54 - Math.abs(i) * 3); c.stroke(); }
    }
    c.restore();
  }
  lengan(dekat);
  for (const t of tetes) {
    const [x, y] = ke2D(t.p);
    c.beginPath(); c.moveTo(x, y + t.r * 2); c.quadraticCurveTo(x + t.r * 1.3, y, x, y - t.r); c.quadraticCurveTo(x - t.r * 1.3, y, x, y + t.r * 2); c.closePath(); isi("#a9e0f2", 0.009);
  }
};

export const TokohBersendi: React.FC<{ u: Ukuran; r: Rangka; rupa: Rupa; mimik: Mimik; tetes?: Tetes[]; /** Bentuk tangan; tanpa ini telapak terbuka menekan. */ tangan?: Tangan }> = ({ u, r, rupa, mimik, tetes = [], tangan }) => {
  const f = useCurrentFrame();
  const cahaya = useCahaya();
  const kamera = useThree((s) => s.camera);
  const a = useMemo(() => {
    const k = document.createElement("canvas"); k.width = k.height = PX;
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return { c: k.getContext("2d")!, t, bahan: bahanTokoh(t, 1), gelap: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), bola: new THREE.SphereGeometry(1, 14, 10) };
  }, []);
  // Bidang gambar lewat badan dan tegak lurus arah pandang mendatar
  const C = kamera.position.toArray() as V3, pusat = tambah(campur(r.pinggul, r.dada, 0.5), [0, 0.12, 0]);
  const d = kurang(pusat, C), n = Math.hypot(d[0], d[2]), maju: V3 = [d[0] / n, 0, d[2] / n], kanan: V3 = [-maju[2], 0, maju[0]];
  const ke2D = (p: V3): P2 => { const v = kurang(p, C), s = n / titikKali(v, maju), q = kurang(tambah(C, v, s), pusat); return [titikKali(q, kanan), q[1]]; };
  a.c.setTransform(1, 0, 0, 1, 0, 0); a.c.clearRect(0, 0, PX, PX);
  a.c.setTransform(PX / BIDANG, 0, 0, -PX / BIDANG, PX / 2, PX / 2);
  lukis(a.c, u, r, rupa, mimik, tetes, ke2D, C, f, tangan);
  a.t.needsUpdate = true;
  perbaruiTokoh(a.bahan, a.t, arahDominan(cahaya, pusat), cahaya);
  return (
    <>
      <mesh position={pusat} rotation={[0, Math.atan2(-maju[0], -maju[2]), 0]} material={a.bahan} receiveShadow><planeGeometry args={[BIDANG, BIDANG]} /></mesh>
      {/* Bayangan jatuh dari badan 3D-nya, bukan dari lembaran gambar */}
      {volume(u, r).map((v, i) => <mesh key={i} geometry={a.bola} material={a.gelap} position={v.p} scale={v.r} castShadow />)}
      {rupa.topi === "caping" && <mesh position={tambah(r.kepala, [0, 0.21, 0])} material={a.gelap} castShadow><coneGeometry args={[0.42, 0.32, 24]} /></mesh>}
      {rupa.topi === "peci" && <mesh position={tambah(r.kepala, [0, 0.25 * (u.tinggi / 1.7), 0])} material={a.gelap} castShadow><cylinderGeometry args={[0.21 * (u.tinggi / 1.7), 0.24 * (u.tinggi / 1.7), 0.2, 20]} /></mesh>}
    </>
  );
};

