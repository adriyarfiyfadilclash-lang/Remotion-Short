// Tokoh stickman 2D (docs/ATURAN-VIDEO.md bagian 0): kepala putih besar, badan kacang tanpa leher, tangan-kaki garis hitam berkilau, tanpa hidung.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { bahanTokoh, perbaruiTokoh, useCahaya } from "../LightingSystem";
import type { V3 } from "../AudioSystem";
import type { Sikap } from "./mangga";

const PX = 1536, LUAS = 2.4, BAWAH = -0.15, S = PX / LUAS, TINTA = "#17110f", UNGU = "rgba(112,92,168,.42)", J = 0.3;
type Titik = [number, number];

const sendi = (a: Titik, b: Titik, l1: number, l2: number, sisi: number): Titik => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1e-4), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), n = Math.hypot(dx, dy);
  return [a[0] + (dx / n) * k - (dy / n) * h * sisi, a[1] + (dy / n) * k + (dx / n) * h * sisi];
};

const lukis = (c: CanvasRenderingContext2D, s: Sikap, tangan: [Titik, Titik], terangKanan: boolean) => {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, PX, PX);
  c.setTransform(S, 0, 0, -S, PX / 2, PX + BAWAH * S); c.lineCap = c.lineJoin = "round";
  const sisi = terangKanan ? 1 : -1;
  const anggota = (t: Titik[]) => {
    for (const [w, x, g] of [[0.05, TINTA, 0], [0.011, "rgba(255,255,255,.75)", 0.011 * sisi]] as [number, string, number][]) { c.beginPath(); c.moveTo(t[0][0] + g, t[0][1]); c.quadraticCurveTo(t[1][0] + g, t[1][1], t[2][0] + g, t[2][1]); c.lineWidth = w; c.strokeStyle = x; c.stroke(); }
  };
  const isi = (warna: string, garis = 0.032) => { c.fillStyle = warna; c.fill(); if (garis) { c.lineWidth = garis; c.strokeStyle = TINTA; c.stroke(); } };
  const y = s.naik, x = s.condong;
  // Kaki: telapak diam di tanah, lutut menekuk saat badan turun
  for (const d of [-1, 1]) {
    const pinggul: Titik = [x * 0.55 + d * 0.09, 0.56 + y], tapak: Titik = [d * 0.15, 0.06];
    anggota([pinggul, sendi(pinggul, tapak, 0.27, 0.27, d > 0 ? 1 : -1), tapak]);
    c.beginPath(); c.ellipse(tapak[0] + d * 0.04, 0.045, 0.085, 0.038, 0, 0, 7); isi("#8a4b2a", 0.024);
    c.beginPath(); c.moveTo(tapak[0] - 0.005, 0.08); c.lineTo(tapak[0] + d * 0.05, 0.052); c.lineWidth = 0.016; c.strokeStyle = "#e2b04a"; c.stroke();
  }
  // Badan kacang: kaus bergaris dan celana pendek
  const kacang = () => { c.beginPath(); c.moveTo(x - 0.14, 1.16 + y); c.bezierCurveTo(x - 0.25, 1.05 + y, x * 0.8 - 0.17, 0.88 + y, x * 0.6 - 0.24, 0.7 + y); c.bezierCurveTo(x * 0.5 - 0.27, 0.5 + y, x * 0.5 + 0.27, 0.5 + y, x * 0.6 + 0.24, 0.7 + y); c.bezierCurveTo(x * 0.8 + 0.17, 0.88 + y, x + 0.25, 1.05 + y, x + 0.14, 1.16 + y); c.closePath(); };
  kacang(); c.save(); c.clip(); c.fillStyle = "#e9e2d0"; c.fillRect(-1, 0, 2, 2);
  c.fillStyle = "#d9603a"; for (let i = 0; i < 6; i++) c.fillRect(-1, 0.7 + i * 0.1 + y, 2, 0.052);
  c.fillStyle = "#3d5476"; c.fillRect(-1, 0, 2, 0.665 + y); c.fillStyle = TINTA; c.fillRect(-1, 0.655 + y, 2, 0.016);
  c.fillStyle = UNGU; c.beginPath(); c.ellipse(x * 0.7 - sisi * 0.23, 0.82 + y, 0.17, 0.42, 0, 0, 7); c.fill();
  c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 0.016; c.beginPath(); c.moveTo(x + sisi * 0.165, 1.02 + y); c.quadraticCurveTo(x + sisi * 0.13, 0.9 + y, x + sisi * 0.165, 0.79 + y); c.stroke(); c.restore();
  kacang(); c.lineWidth = 0.032; c.strokeStyle = TINTA; c.stroke();
  // Lengan ke gagang keranjang
  tangan.forEach((t, i) => {
    const d = i ? 1 : -1, bahu: Titik = [x + d * 0.17, 1.02 + y]; anggota([bahu, sendi(bahu, t, 0.21, 0.21, d > 0 ? 1 : -1), t]);
    c.beginPath(); c.ellipse(t[0], t[1], 0.033, 0.036, 0, 0, 7); c.fillStyle = TINTA; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 0.019;
    for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(t[0], t[1] + k * 0.019); c.lineTo(t[0] - d * 0.052, t[1] - 0.012 + k * 0.021); c.stroke(); }
  });
  // Kepala: bagian wajah bergeser mengikuti arah toleh, jadi terasa bulat
  c.save(); c.translate(x * 1.25, 1.08 + y); c.rotate(-s.kepala[0] * 0.1 - x * 0.4); c.scale(1 + s.gepeng * 0.55, 1 - s.gepeng); c.translate(0, J - 0.01);
  c.beginPath(); c.ellipse(0, 0, J * 1.03, J, 0, 0, 7); isi("#fffdf8", 0.034);
  c.save(); c.beginPath(); c.ellipse(0, 0, J * 1.03 - 0.016, J - 0.016, 0, 0, 7); c.clip();
  c.fillStyle = "rgba(142,122,196,.36)"; c.beginPath(); c.rect(-1, -1, 2, 2); c.ellipse(sisi * 0.075, 0.055, J * 1.02, J * 0.99, 0, 0, 7, true); c.fill("evenodd"); c.restore();
  // Rambut ikal di puncak
  const kx = s.kepala[0], ky = s.kepala[1];
  c.save(); c.translate(-kx * 0.03, -ky * 0.03);
  c.beginPath(); c.moveTo(-0.265, 0.12); for (let i = 0; i <= 7; i++) { const a = Math.PI * (0.87 - (i / 7) * 0.74), b = a - 0.16; c.quadraticCurveTo(Math.cos(a + 0.05) * (J + 0.1), Math.sin(a + 0.05) * (J + 0.1), Math.cos(b) * (J + 0.015), Math.sin(b) * (J + 0.015)); }
  c.quadraticCurveTo(0.21, 0.19, 0.12, 0.215); c.quadraticCurveTo(0, 0.17, -0.1, 0.215); c.quadraticCurveTo(-0.2, 0.19, -0.265, 0.12); c.closePath(); isi("#2a201d", 0.022);
  c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 0.014; c.beginPath(); c.arc(0, 0, J + 0.012, sisi > 0 ? 0.95 : 1.85, sisi > 0 ? 1.3 : 2.2); c.stroke(); c.restore();
  const fx = kx * 0.085, fy = ky * 0.06 - 0.02;
  for (const d of [-1, 1]) {
    const ex = fx + d * 0.098 * (1 - Math.abs(kx) * 0.12), ey = fy + 0.035;
    if (s.peot > 0.4) { c.lineWidth = 0.022; c.strokeStyle = TINTA; c.beginPath(); c.moveTo(ex + d * 0.045, ey + 0.045); c.lineTo(ex - d * 0.035, ey); c.lineTo(ex + d * 0.045, ey - 0.045); c.stroke(); }
    else {
      const t = 0.078 * Math.min(1.2, s.buka);
      c.beginPath(); c.ellipse(ex, ey, 0.062, Math.max(0.007, t), 0, 0, 7); isi("#ffffff", 0.017);
      if (s.buka > 0.2) { c.save(); c.clip(); c.beginPath(); c.arc(ex + s.mata[0] * 0.03, ey + s.mata[1] * 0.038, 0.029, 0, 7); c.fillStyle = TINTA; c.fill(); c.beginPath(); c.arc(ex + s.mata[0] * 0.03 + 0.009 * sisi, ey + s.mata[1] * 0.038 + 0.01, 0.008, 0, 7); c.fillStyle = "#fff"; c.fill(); c.restore(); }
    }
    const ay = ey + 0.108 + s.alis * 0.04, m = 0.024 * s.alisMiring;
    c.lineWidth = 0.03; c.strokeStyle = "#2a201d"; c.beginPath(); c.moveTo(ex - d * 0.045, ay + m); c.quadraticCurveTo(ex, ay + 0.02, ex + d * 0.05, ay - 0.008 - m); c.stroke();
  }
  const my = fy - 0.125, w = 0.075 + 0.02 * Math.max(0, s.senyum), l = s.senyum * 0.045;
  c.lineWidth = 0.021; c.strokeStyle = TINTA;
  if (s.menganga > 0.12) { c.beginPath(); c.moveTo(fx - w * 0.9, my + l * 0.5); c.quadraticCurveTo(fx, my + 0.02 - l * 0.2, fx + w * 0.9, my + l * 0.5); c.bezierCurveTo(fx + w * 0.8, my - 0.13 * s.menganga, fx - w * 0.8, my - 0.13 * s.menganga, fx - w * 0.9, my + l * 0.5); c.closePath(); isi("#7d1f26", 0.02); c.save(); c.clip(); c.fillStyle = "#e4736f"; c.beginPath(); c.ellipse(fx, my - 0.1 * s.menganga, 0.045, 0.03, 0, 0, 7); c.fill(); c.restore(); }
  else { c.beginPath(); c.moveTo(fx - w, my + l * 0.6); c.quadraticCurveTo(fx, my - l, fx + w, my + l * 0.6); c.stroke(); }
  c.restore();
  // Garis kaget di atas kepala
  if (s.kaget > 0.05) for (let i = 0; i < 7; i++) { const a = 0.35 + (i / 6) * 2.44, r1 = 0.42 + 0.1 * (1 - s.kaget), r2 = r1 + 0.12 * s.kaget; if (i === 3) continue; c.lineWidth = 0.026; c.strokeStyle = TINTA; c.beginPath(); c.moveTo(x + Math.cos(a) * r1, 1.36 + Math.sin(a) * r1); c.lineTo(x + Math.cos(a) * r2, 1.36 + Math.sin(a) * r2); c.stroke(); }
};

/** `pos` dan `arah` milik bidang gambarnya; `tangan` dalam koordinat bidang itu (meter). */
export const Stickman: React.FC<{ pos: V3; arah: number; s: Sikap; tangan: [Titik, Titik] }> = ({ pos, arah, s, tangan }) => {
  const k = useCahaya();
  const a = useMemo(() => { const e = document.createElement("canvas"); e.width = e.height = PX; const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c: e.getContext("2d")!, t, b: bahanTokoh(t, 1) }; }, []);
  const m = k.utama.arah, kanan = m[0] * Math.cos(arah) - m[2] * Math.sin(arah) > 0;
  useLayoutEffect(() => { lukis(a.c, s, tangan, kanan); a.t.needsUpdate = true; });
  perbaruiTokoh(a.b, a.t, m, k);
  return <mesh position={[pos[0], pos[1] + BAWAH + LUAS / 2, pos[2]]} rotation={[0, arah, 0]} material={a.b} castShadow receiveShadow><planeGeometry args={[LUAS, LUAS]} /></mesh>;
};
