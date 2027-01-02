// Gelombang rem di jalan tol: satu mobil mengerem, yang di belakangnya telat sedikit dan mengerem lebih dalam.
// Semua mobil menuju -Z. Letak dihitung langsung dari waktu (tanpa simulasi), jadi frame mana pun bisa digambar sendiri-sendiri.
import { acak } from "./kampung/bahan";
export type Arus = { lajur: number[]; /** Letak mobil ke-0 tiap lajur saat t = 0. */ z0: number[]; n: number; v: number; jarak: number; telat: number; /** Detik mobil ke-0 mulai mengerem; 1e9 = tidak ada rem. */ t0: number[]; /** Nomor mobil putih yang menjaga jarak di satu lajur. */ putih?: { lajur: number; k: number; celah: number }; /** Lajur yang mobil ke-0-nya menempel mobil depannya. */ mepet?: number; benih?: number };
export type MobilT = { x: number; z: number; rem: number; jenis: 0 | 1 | 2; warna: string; laju: number; putih?: boolean };
const WARNA = ["#d9473c", "#3f7fc0", "#f0ece2", "#2f3440", "#e8a23a", "#7fa8a4", "#b8b4ae", "#5f8a4a", "#c9c3b4", "#8a4f6e", "#4a5a78", "#e6d2a0"];
const jepit = (x: number) => Math.max(0, Math.min(1, x));
/** Cekungan laju berbentuk punuk halus dan luas di bawahnya. */
const punuk = (u: number) => (u <= 0 || u >= 1 ? 0 : (1 - Math.cos(2 * Math.PI * u)) / 2), luas = (u: number) => { const q = jepit(u); return (q - Math.sin(2 * Math.PI * q) / (2 * Math.PI)) / 2; };
export const dalamRem = (k: number, a: Arus, L: number) => { if (k < 0) return 0; const p = a.putih; if (p && p.lajur === L && k >= p.k) return 0; return Math.min(1, 0.45 + 0.14 * k); };
export const lamaRem = (k: number) => Math.min(4.6, 1.9 + 0.16 * Math.max(0, k));
export const arus = (a: Arus, t: number): MobilT[] => a.lajur.flatMap((x, L) => Array.from({ length: a.n }, (_, i) => { const k = i - 6, b = (a.benih ?? 1) + L * 97 + k * 7, p = a.putih, akhir = p && p.lajur === L, d = dalamRem(k, a, L), w = lamaRem(k), u = (t - a.t0[L] - k * a.telat) / w, hilang = a.v * d * w * luas(u) - (akhir && k >= p.k ? -p.celah : 0), jenis = acak(b) > 0.9 ? 2 : acak(b) > 0.55 ? 1 : 0, putih = !!akhir && k === p.k;
  return { x, z: a.z0[L] + k * a.jarak - a.v * t + hilang + (a.mepet === L && k < 0 ? 3.7 : 0) + 0.5 * (acak(b + 3) - 0.5), rem: d > 0 && u > -0.02 && u < 0.72 ? 1 : 0, jenis: putih ? 0 : (jenis as 0 | 1 | 2), warna: putih ? "#ffffff" : WARNA[Math.floor(acak(b + 11) * WARNA.length)], laju: a.v * (1 - d * punuk(u)), putih }; }));
/** Antrean yang berhenti total: mobil rapat dari z = depan ke belakang. */
export const antre = (lajur: number[], depan: number[], n: number, jarak = 4.5, benih = 1): MobilT[] => lajur.flatMap((x, L) => Array.from({ length: n }, (_, k) => { const b = benih + L * 97 + k * 7; return { x: x + 0.16 * (acak(b + 5) - 0.5), z: depan[L] + k * jarak + 0.5 * (acak(b + 3) - 0.5), rem: 1, jenis: (acak(b) > 0.9 ? 2 : acak(b) > 0.55 ? 1 : 0) as 0 | 1 | 2, warna: WARNA[Math.floor(acak(b + 11) * WARNA.length)], laju: 0 }; }));
