// Tama, kucing belang tiga: digambar 2D bergaris tinta seperti tokoh lain, tetapi berkaki empat.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { bahanTokoh, perbaruiTokoh, useCahaya } from "../LightingSystem";
import type { V3 } from "../AudioSystem";
export type PoseKucing = { pos: V3; s?: number; pose: "duduk" | "tidur"; /** Arah muka -1..1. */ kepala?: [number, number]; mata?: [number, number]; buka?: number; nguap?: number; topi?: boolean; medali?: boolean; ekor?: number; f: number; benih?: number; /** Corak lain untuk kucing penerus. */ corak?: 0 | 1; miring?: number };
type C2 = CanvasRenderingContext2D;
const PX = 768, LUAS = 1.8, S = PX / LUAS, TINTA = "#17110f", PUTIH = "#fffdf6", ORANYE = "#e8923a", HITAM = "#3a3034";
const lukis = (c: C2, p: PoseKucing, terang: boolean) => {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, PX, PX); c.setTransform(S, 0, 0, -S, PX / 2, PX - 0.12 * S); c.lineCap = c.lineJoin = "round";
  const f = p.f, b = p.benih ?? 0, r = (f + b * 13) % 97, kedip = r < 4 ? 0.08 : 1, napas = Math.sin((f + b * 9) / (p.pose === "tidur" ? 19 : 12)), [kx, ky] = p.kepala ?? [0, 0], [mx, my] = p.mata ?? [kx, ky], g = p.nguap ?? 0, A = p.corak ? HITAM : ORANYE, B = p.corak ? ORANYE : HITAM, sisi = terang ? 1 : -1;
  const isi = (w: string, t = 0.024) => { c.fillStyle = w; c.fill(); if (t) { c.lineWidth = t; c.strokeStyle = TINTA; c.stroke(); } };
  const bulat = (x: number, y: number, rx: number, ry: number, q = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, q, 0, 7); };
  const garis = (t: number, w: string, ...q: number[][]) => { c.beginPath(); c.moveTo(q[0][0], q[0][1]); if (q.length === 3) c.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); else if (q.length === 4) c.bezierCurveTo(q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]); else c.lineTo(q[1][0], q[1][1]); c.lineWidth = t; c.strokeStyle = w; c.stroke(); };
  const e = Math.sin(f / 11 + b) * 0.09 * (p.ekor ?? 1);
  const bayang = (jalur: () => void, x: number, y: number, rx: number, ry: number) => { c.save(); jalur(); c.clip(); c.fillStyle = "rgba(112,92,168,.32)"; bulat(x, y, rx, ry); c.fill(); c.restore(); };
  const kepala = (hx: number, hy: number, putar: number) => {
    c.save(); c.translate(hx, hy); c.rotate(putar - kx * 0.06 + (p.miring ?? 0)); const R1 = 0.27, R2 = 0.225, ek = 0.02 * Math.max(0, Math.sin(f / 7 + b) - 0.8) * 5;
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 0.24, 0.07); c.quadraticCurveTo(d * (0.27 + ek), 0.27, d * (0.215 + ek), 0.335); c.quadraticCurveTo(d * 0.12, 0.28, d * 0.06, 0.205); c.closePath(); isi(d > 0 ? A : B, 0.026); c.beginPath(); c.moveTo(d * 0.2, 0.15); c.lineTo(d * 0.2, 0.27); c.lineTo(d * 0.12, 0.215); c.closePath(); c.fillStyle = "#f0a8a0"; c.fill(); }
    const muka = () => { c.beginPath(); c.moveTo(-R1, 0); c.bezierCurveTo(-R1, R2 * 1.25, R1, R2 * 1.25, R1, 0); c.bezierCurveTo(R1 + 0.02, -R2 * 1.15, -R1 - 0.02, -R2 * 1.15, -R1, 0); c.closePath(); };
    muka(); isi(PUTIH, 0.028); c.save(); muka(); c.clip(); c.fillStyle = A; bulat(0.23, 0.17, 0.2, 0.17, -0.4); c.fill(); c.fillStyle = B; bulat(-0.23, 0.18, 0.17, 0.15, 0.4); c.fill(); c.fillStyle = "rgba(112,92,168,.28)"; c.beginPath(); c.rect(-1, -1, 2, 2); c.moveTo(sisi * 0.05 + 0.3, 0.05); c.ellipse(sisi * 0.05, 0.05, 0.3, 0.25, 0, 0, 7, true); c.fill("evenodd"); c.restore(); muka(); c.lineWidth = 0.028; c.strokeStyle = TINTA; c.stroke();
    const fx = kx * 0.085, fy = ky * 0.04, bk = Math.min(p.buka ?? 1, 1.2) * kedip * (1 - g);
    for (const d of [-1, 1]) { const ex = fx + d * 0.105, ey = fy + 0.02; if (bk < 0.2) garis(0.02, TINTA, [ex - 0.045, ey + (p.pose === "tidur" ? 0.008 : 0)], [ex, ey - 0.025], [ex + 0.045, ey + (p.pose === "tidur" ? 0.008 : 0)]); else { bulat(ex, ey, 0.056, 0.064 * bk); isi("#c9d86a", 0.016); c.save(); c.clip(); bulat(ex + mx * 0.02, ey + my * 0.02, 0.026, 0.05); c.fillStyle = TINTA; c.fill(); bulat(ex + mx * 0.02 + 0.014 * sisi, ey + my * 0.02 + 0.02, 0.01, 0.01); c.fillStyle = "#fff"; c.fill(); c.restore(); } }
    c.beginPath(); c.moveTo(fx - 0.022, fy - 0.052); c.lineTo(fx + 0.022, fy - 0.052); c.lineTo(fx, fy - 0.077); c.closePath(); isi("#e88a88", 0.012);
    if (g > 0.08) { bulat(fx, fy - 0.1 - 0.035 * g, 0.045 + 0.02 * g, 0.075 * g); isi("#7d1f26", 0.018); c.save(); c.clip(); bulat(fx, fy - 0.15 - 0.05 * g, 0.04, 0.05 * g); c.fillStyle = "#e4736f"; c.fill(); c.restore(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(fx + d * 0.035, fy - 0.075); c.lineTo(fx + d * 0.022, fy - 0.075); c.lineTo(fx + d * 0.028, fy - 0.105); c.closePath(); c.fillStyle = "#fff"; c.fill(); } }
    else for (const d of [-1, 1]) garis(0.015, TINTA, [fx, fy - 0.078], [fx + d * 0.012, fy - 0.112], [fx + d * 0.052, fy - 0.1]);
    for (const d of [-1, 1]) for (const q of [-0.02, 0.012]) garis(0.008, "rgba(23,17,15,.7)", [fx + d * 0.13, fy - 0.075 + q], [fx + d * 0.3, fy - 0.08 + q * 3]);
    if (p.topi) { const tx = kx * 0.02; c.beginPath(); c.moveTo(-0.16 + tx, 0.17); c.quadraticCurveTo(-0.2 + tx, 0.36, tx, 0.375); c.quadraticCurveTo(0.2 + tx, 0.36, 0.16 + tx, 0.17); c.quadraticCurveTo(tx, 0.215, -0.16 + tx, 0.17); c.closePath(); isi("#26304e", 0.024); garis(0.035, "#d8a93c", [-0.155 + tx, 0.2], [tx, 0.245], [0.155 + tx, 0.2]); c.beginPath(); c.moveTo(-0.15 + tx, 0.175); c.quadraticCurveTo(tx + kx * 0.05, 0.225, 0.15 + tx, 0.175); c.quadraticCurveTo(tx + kx * 0.08, 0.115, -0.15 + tx, 0.175); isi("#161b2c", 0.018); bulat(tx, 0.295, 0.032, 0.034); isi("#f3cf5a", 0.012); garis(0.014, "rgba(255,255,255,.45)", [sisi * 0.05 + tx, 0.35], [sisi * 0.13 + tx, 0.3]); }
    c.restore();
  };
  if (p.pose === "duduk") {
    garis(0.115, TINTA, [0.2, 0.08], [0.55, 0.02], [0.42 + e, 0.28], [0.56 + e, 0.46]); garis(0.07, B, [0.2, 0.08], [0.55, 0.02], [0.42 + e, 0.28], [0.56 + e, 0.46]);
    const badan = () => { c.beginPath(); c.moveTo(-0.13, 0.66); c.bezierCurveTo(-0.24, 0.5, -0.33 - 0.01 * napas, 0.2, -0.26, 0.03); c.quadraticCurveTo(0, -0.035, 0.28, 0.03); c.bezierCurveTo(0.35 + 0.01 * napas, 0.22, 0.24, 0.5, 0.13, 0.66); c.closePath(); };
    badan(); isi(PUTIH, 0.028); c.save(); badan(); c.clip(); c.fillStyle = A; bulat(0.29, 0.36, 0.17, 0.2, 0.2); c.fill(); c.fillStyle = B; bulat(-0.31, 0.2, 0.13, 0.17); c.fill(); c.restore(); bayang(badan, -sisi * 0.24, 0.28, 0.13, 0.42); badan(); c.lineWidth = 0.028; c.strokeStyle = TINTA; c.stroke();
    for (const d of [-1, 1]) { garis(0.016, TINTA, [d * 0.05, 0.3], [d * 0.07, 0.15], [d * 0.055, 0.06]); bulat(d * 0.085, 0.03, 0.08, 0.043); isi(PUTIH, 0.022); for (const q of [-0.02, 0.02]) garis(0.01, TINTA, [d * 0.085 + q, 0.0], [d * 0.085 + q, 0.028]); }
    if (p.medali) { garis(0.035, "#c8453c", [-0.14, 0.58], [0, 0.44], [0.14, 0.58]); bulat(0, 0.45, 0.062, 0.062); isi("#f3cf5a", 0.018); bulat(0, 0.45, 0.034, 0.034); c.lineWidth = 0.01; c.strokeStyle = "#a87a1f"; c.stroke(); }
    kepala(kx * 0.04, 0.79 + 0.008 * napas + 0.02 * g, 0);
  } else {
    const badan = () => { c.beginPath(); c.moveTo(-0.46, 0.03); c.bezierCurveTo(-0.55, 0.3, -0.25, 0.43 + 0.018 * napas, 0.08, 0.42 + 0.02 * napas); c.bezierCurveTo(0.45, 0.42, 0.6, 0.2, 0.52, 0.03); c.quadraticCurveTo(0, -0.03, -0.46, 0.03); c.closePath(); };
    badan(); isi(PUTIH, 0.028); c.save(); badan(); c.clip(); c.fillStyle = A; bulat(0.34, 0.3, 0.22, 0.19); c.fill(); c.fillStyle = B; bulat(-0.02, 0.4, 0.15, 0.11); c.fill(); c.restore(); bayang(badan, 0.05, -0.02, 0.6, 0.15); badan(); c.lineWidth = 0.028; c.strokeStyle = TINTA; c.stroke();
    garis(0.115, TINTA, [0.48, 0.07], [0.35, -0.03], [0.05, 0.0], [-0.02 + e * 0.5, 0.06]); garis(0.07, B, [0.48, 0.07], [0.35, -0.03], [0.05, 0.0], [-0.02 + e * 0.5, 0.06]);
    kepala(-0.33, 0.2 + 0.012 * napas, 0.12);
  }
};
export const Kucing: React.FC<PoseKucing & { arah?: number }> = ({ arah = 0, ...p }) => {
  const k = useCahaya(), s = p.s ?? 0.62;
  const a = useMemo(() => { const e = document.createElement("canvas"); e.width = e.height = PX; const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c: e.getContext("2d")!, t, b: bahanTokoh(t, 1) }; }, []), m = k.utama.arah;
  useLayoutEffect(() => { lukis(a.c, p, m[0] * Math.cos(arah) - m[2] * Math.sin(arah) > 0); a.t.needsUpdate = true; });
  perbaruiTokoh(a.b, a.t, m, k);
  return <mesh position={[p.pos[0], p.pos[1] + (LUAS / 2 - 0.12) * s, p.pos[2]]} rotation={[0, arah, 0]} scale={s} material={a.b} castShadow receiveShadow><planeGeometry args={[LUAS, LUAS]} /></mesh>;
};
