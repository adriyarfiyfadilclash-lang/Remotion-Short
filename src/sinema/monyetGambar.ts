// Gambar monyet 2D bergaris tinta, satu gaya dengan tokoh stickman. Satuan meter, kaki di (0, 0), y ke atas.
import type { Titik } from "./TokohKampung";
type C2 = CanvasRenderingContext2D;
export type RupaMonyet = { bulu: string; perut: string; muka: string; u: number; jambul: number; alis: string; pipi: string };
export const MONYET = {
  bos: { bulu: "#8f7b68", perut: "#d8c6ac", muka: "#eeb9a2", u: 0.86, jambul: 1, alis: "#3a2c24", pipi: "#f4ecdf" },
  muda: { bulu: "#a88c6c", perut: "#e4d3b6", muka: "#f4c6ae", u: 0.66, jambul: 0.7, alis: "#4a382c", pipi: "#f8f0e2" },
  ibu: { bulu: "#7c6e66", perut: "#cbbcae", muka: "#e6ab98", u: 0.76, jambul: 0.5, alis: "#33282a", pipi: "#ece6e0" },
  tua: { bulu: "#a39a92", perut: "#dcd5ca", muka: "#dd9f90", u: 0.8, jambul: 0.3, alis: "#efe9df", pipi: "#fbf8f2" },
} satisfies Record<string, RupaMonyet>;
export type SiapaMonyet = keyof typeof MONYET;
/** Letak tangan dalam satuan monyet (kali `u` = meter). Bahu di (±0.2, 0.6). */
export type GayaMonyet = { tangan: [Titik, Titik]; kepala?: Titik; mata?: Titik; buka?: number; alis?: number; alisMiring?: number; senyum?: number; mulut?: number; miring?: number; naik?: number; sepatu?: [Titik, number]; topi?: boolean; kaget?: number; waktu: number };
export const LUAS_M = 1.9, BAWAH_M = -0.16, TINTA_M = "#17110f";
export const lukisMonyet = (c: C2, px: number, siapa: SiapaMonyet, s: GayaMonyet) => {
  const R = MONYET[siapa], S = px / LUAS_M; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, px, px); c.setTransform(S, 0, 0, -S, px / 2, px + BAWAH_M * S); c.lineCap = c.lineJoin = "round";
  const [kx, ky] = s.kepala ?? [0, 0], y = s.naik ?? 0, T = TINTA_M, napas = 0.008 * Math.sin(s.waktu / 11);
  const isi = (w: string, g = 0.03) => { c.fillStyle = w; c.fill(); if (g) { c.lineWidth = g; c.strokeStyle = T; c.stroke(); } }, bulat = (a: number, b: number, rx: number, ry: number, r = 0) => { c.beginPath(); c.ellipse(a, b, rx, ry, r, 0, 7); };
  const lengkung = (w: string, t: number, a: Titik, m: Titik, b: Titik) => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...b); c.lineWidth = t; c.strokeStyle = w; c.stroke(); };
  const gelap = (k: number) => { c.save(); c.globalAlpha = k; }, terang = () => c.restore();
  // Ekor
  const e = 0.07 * Math.sin(s.waktu / 13); for (const [w, t] of [[T, 0.1], [R.bulu, 0.05]] as [string, number][]) { c.beginPath(); c.moveTo(-0.16, 0.12); c.bezierCurveTo(-0.5, 0.0, -0.66, 0.24 + e, -0.58, 0.46 + e); c.bezierCurveTo(-0.53, 0.62 + e, -0.72 + e, 0.7 + e, -0.76 + e, 0.58 + e); c.lineWidth = t; c.strokeStyle = w; c.stroke(); }
  c.save(); c.rotate(s.miring ?? 0);
  // Badan
  c.beginPath(); c.moveTo(-0.2, 0.68 + y); c.bezierCurveTo(-0.34, 0.5 + y, -0.36, 0.14, -0.24, 0.05); c.lineTo(0.24, 0.05); c.bezierCurveTo(0.36, 0.14, 0.34, 0.5 + y, 0.2, 0.68 + y); c.closePath(); isi(R.bulu, 0.034);
  bulat(0.02 + kx * 0.03, 0.34 + y * 0.6, 0.19, 0.27 + napas); isi(R.perut, 0); gelap(0.2); c.fillStyle = "#3b2350"; c.beginPath(); c.moveTo(-0.2, 0.68 + y); c.bezierCurveTo(-0.34, 0.5 + y, -0.36, 0.14, -0.24, 0.05); c.lineTo(-0.1, 0.05); c.bezierCurveTo(-0.24, 0.2, -0.22, 0.5, -0.1, 0.68 + y); c.closePath(); c.fill(); terang();
  for (let i = 0; i < 5; i++) lengkung("rgba(40,26,20,.45)", 0.012, [-0.07 + i * 0.045, 0.5 + 0.03 * (i % 2) + y], [-0.06 + i * 0.045, 0.46 + y], [-0.055 + i * 0.045, 0.44 + 0.03 * (i % 2) + y]);
  // Kaki duduk bersila
  for (const d of [-1, 1]) { bulat(d * 0.22, 0.15, 0.17, 0.12, d * 0.5); isi(R.bulu, 0.03); bulat(d * 0.33, 0.045, 0.1, 0.045); isi(R.muka, 0.024); for (const q of [0.05, 0.075]) lengkung(T, 0.01, [d * (0.33 + q), 0.07], [d * (0.34 + q), 0.05], [d * (0.34 + q), 0.03]); }
  if (s.sepatu) { const [[sx, sy], r] = s.sepatu; c.save(); c.translate(sx, sy); c.rotate(r); bulat(0, 0.02, 0.17, 0.085); isi("#3fa58c", 0.028); bulat(0, -0.035, 0.18, 0.033); isi("#fffdf6", 0.018); for (const q of [0.0, 0.05]) lengkung("#fffdf6", 0.018, [q, 0.09], [q + 0.03, 0.08], [q + 0.06, 0.045]); terang(); }
  // Kepala
  const hx = kx * 0.07, hy = 0.9 + y + ky * 0.05; for (const d of [-1, 1]) { bulat(hx + d * (0.31 - 0.05 * Math.abs(kx)) - kx * 0.03, hy + 0.0, 0.085, 0.1); isi(R.bulu, 0.028); bulat(hx + d * (0.31 - 0.05 * Math.abs(kx)) - kx * 0.03, hy, 0.045, 0.06); isi(R.muka, 0); }
  c.beginPath(); const J = R.jambul; c.moveTo(hx - 0.3, hy); c.bezierCurveTo(hx - 0.31, hy + 0.22, hx - 0.16, hy + 0.27, hx - 0.1, hy + 0.265); c.lineTo(hx - 0.085, hy + 0.265 + 0.07 * J); c.lineTo(hx - 0.03, hy + 0.28); c.lineTo(hx + 0.005, hy + 0.28 + 0.13 * J); c.lineTo(hx + 0.045, hy + 0.28); c.lineTo(hx + 0.1, hy + 0.265 + 0.06 * J); c.lineTo(hx + 0.11, hy + 0.262); c.bezierCurveTo(hx + 0.18, hy + 0.25, hx + 0.31, hy + 0.2, hx + 0.3, hy); c.bezierCurveTo(hx + 0.29, hy - 0.2, hx + 0.13, hy - 0.26, hx, hy - 0.26); c.bezierCurveTo(hx - 0.13, hy - 0.26, hx - 0.29, hy - 0.2, hx - 0.3, hy); c.closePath(); isi(R.bulu, 0.036);
  const mx = hx + kx * 0.075, my = hy - 0.02 + ky * 0.05; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(mx + d * 0.12, my - 0.02); for (const [a, b] of [[0.27, 0.01], [0.23, -0.05], [0.27, -0.09], [0.2, -0.13], [0.2, -0.18], [0.1, -0.17]]) c.lineTo(mx + d * a, my + b); c.closePath(); isi(R.pipi, 0.014); }
  c.beginPath(); c.moveTo(mx, my + 0.11); c.bezierCurveTo(mx + 0.07, my + 0.2, mx + 0.23, my + 0.15, mx + 0.205, my + 0.02); c.bezierCurveTo(mx + 0.19, my - 0.05, mx + 0.16, my - 0.19, mx, my - 0.2); c.bezierCurveTo(mx - 0.16, my - 0.19, mx - 0.19, my - 0.05, mx - 0.205, my + 0.02); c.bezierCurveTo(mx - 0.23, my + 0.15, mx - 0.07, my + 0.2, mx, my + 0.11); c.closePath(); isi(R.muka, 0.024);
  const buka = (s.buka ?? 1) * (Math.floor(s.waktu + 37) % 88 < 4 && (s.buka ?? 1) > 0.3 ? 0.15 : 1), [ax, ay] = s.mata ?? [0, 0]; for (const d of [-1, 1]) { const ex = mx + d * 0.1, ey = my + 0.055, t = 0.072 * buka; if (buka < 0.22) { lengkung(T, 0.026, [ex - 0.055, ey + 0.005], [ex, ey - 0.035], [ex + 0.055, ey + 0.005]); } else { bulat(ex, ey, 0.062, t); isi("#fffdf8", 0.02); c.save(); bulat(ex, ey, 0.062, t); c.clip(); bulat(ex + ax * 0.03, ey + ay * 0.03, 0.033, 0.036); isi("#17110f", 0); bulat(ex + ax * 0.03 + 0.011, ey + ay * 0.03 + 0.014, 0.01, 0.01); isi("#fff", 0); terang(); }
    const q = 0.145 + 0.045 * (s.alis ?? 0), m = (s.alisMiring ?? 0) * 0.05; lengkung(R.alis, 0.03, [ex - d * 0.06, my + q - m], [ex, my + q + 0.014], [ex + d * 0.062, my + q + m]); }
  for (const d of [-1, 1]) { bulat(mx + d * 0.018, my - 0.045, 0.008, 0.012, d * 0.4); isi(T, 0); }
  const sn = s.senyum ?? 0, ml = s.mulut ?? 0; if (ml > 0.1) { bulat(mx, my - 0.118, 0.05 + 0.02 * ml, 0.055 * ml); isi("#7a2030", 0.02); bulat(mx, my - 0.118 - 0.025 * ml, 0.03, 0.018 * ml); isi("#f08a8a", 0); } else lengkung(T, 0.022, [mx - 0.07, my - 0.115 + 0.02 * sn], [mx, my - 0.115 - 0.045 * sn], [mx + 0.07, my - 0.115 + 0.02 * sn]);
  if (s.topi) { bulat(hx, hy + 0.19, 0.4, 0.075); isi("#e8cf8a", 0.028); c.beginPath(); c.moveTo(hx - 0.22, hy + 0.2); c.bezierCurveTo(hx - 0.22, hy + 0.45, hx + 0.22, hy + 0.45, hx + 0.22, hy + 0.2); c.closePath(); isi("#e8cf8a", 0.028); lengkung("#d8503f", 0.045, [hx - 0.205, hy + 0.235], [hx, hy + 0.2], [hx + 0.205, hy + 0.235]); }
  if (s.kaget) for (const a of [0.5, 0.95, 2.2, 2.65]) lengkung(T, 0.022, [hx + Math.cos(a) * 0.43, hy + Math.sin(a) * 0.43], [hx + Math.cos(a) * 0.48, hy + Math.sin(a) * 0.48], [hx + Math.cos(a) * 0.53, hy + Math.sin(a) * 0.53]);
  // Lengan di depan
  s.tangan.forEach(([tx, ty], i) => { const d = i ? 1 : -1, b: Titik = [d * 0.2, 0.59 + y], j = Math.hypot(tx - b[0], ty - b[1]), m: Titik = [(b[0] + tx) / 2 + d * 0.3 * Math.max(0.08, 0.62 - j), (b[1] + ty) / 2 - 0.34 * Math.max(0.06, 0.6 - j)]; lengkung(T, 0.15, b, m, [tx, ty]); lengkung(R.bulu, 0.096, b, m, [tx, ty]); bulat(tx, ty, 0.062, 0.056); isi(R.muka, 0.026); for (const q of [-0.5, 0, 0.5]) { const a = Math.atan2(ty - m[1], tx - m[0]) + q; lengkung(T, 0.016, [tx + Math.cos(a) * 0.03, ty + Math.sin(a) * 0.03], [tx + Math.cos(a) * 0.05, ty + Math.sin(a) * 0.05], [tx + Math.cos(a) * 0.07, ty + Math.sin(a) * 0.07]); } });
  c.restore();
};
