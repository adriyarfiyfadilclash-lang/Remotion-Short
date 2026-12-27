// Klip uji 5 detik "menunggu mangga jatuh". Semua gerak dihitung di sini dan dibaca oleh gambar (KlipMangga) dan suara (manggaSuara).
// Koordinat setempat: x ke kanan layar, y ke atas, z ke arah kamera, titik asal di antara kedua telapak kaki.
import type { V3 } from "../AudioSystem";

export const TOTAL_MANGGA = 150;
const DASAR: V3 = [-1.1, 0.012, -13.1], N: V3 = [0.75, 0, 0.6614], R: V3 = [0.6614, 0, -0.75];
export const ARAH = Math.atan2(N[0], N[2]);
export const keDunia = ([x, y, z]: V3): V3 => [DASAR[0] + R[0] * x + N[0] * z, DASAR[1] + y, DASAR[2] + R[2] * x + N[2] * z];
const jepit = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const halus = (a: number, b: number, x: number) => { const t = jepit((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const campur = (a: number, b: number, p: number) => a + (b - a) * p;
/** Ayunan pegas teredam sejak frame `f0`. */
const pegas = (f: number, f0: number, hz: number, redam: number) => { const t = (f - f0) / 30; return t < 0 ? 0 : Math.exp(-redam * t) * Math.sin(2 * Math.PI * hz * t); };

const G = 9.8, TINGGI = 3.55, JARI = 0.085, KEPALA_ATAS = 1.69;
type Jatuh = { lepas: number; x: number; z: number; arah: number };
const LUPUT: Jatuh[] = [{ lepas: 20, x: -0.66, z: 0.25, arah: -0.16 }, { lepas: 52, x: 0.64, z: 0.35, arah: 0.14 }];
const lamaJatuh = (tinggi: number) => Math.sqrt((2 * tinggi) / G) * 30;
export const TANAH = LUPUT.map((j) => j.lepas + lamaJatuh(TINGGI - JARI));
const LEPAS3 = 90;
export const KENA = LEPAS3 + lamaJatuh(TINGGI - KEPALA_ATAS - JARI);
const VY = 1.75, DASAR_KERANJANG = 0.8;
export const MASUK = KENA + ((VY + Math.sqrt(VY * VY + 2 * G * (KEPALA_ATAS + JARI - DASAR_KERANJANG - JARI))) / G) * 30;

/** Pantulan di tanah: makin rendah, lalu menggelinding sampai berhenti. */
const pantul = (j: Jatuh, f: number): { p: V3; putar: number } => {
  let t = (f - j.lepas) / 30;
  if (t < 0) return { p: [j.x, TINGGI + 0.012 * Math.sin(f * 0.5 + j.x * 9), j.z], putar: 0 };
  const t1 = lamaJatuh(TINGGI - JARI) / 30;
  if (t < t1) return { p: [j.x, TINGGI - (G * t * t) / 2, j.z], putar: t * 1.2 };
  t -= t1;
  const x = j.x + j.arah * (1 - Math.exp(-1.9 * t)) / 1.0, putar = 1.2 * t1 - (x - j.x) / JARI;
  let v = G * t1 * 0.3, s = t;
  for (let i = 0; i < 3; i++) { const T = (2 * v) / G; if (s < T) return { p: [x, JARI + v * s - (G * s * s) / 2, j.z], putar }; s -= T; v *= 0.3; }
  return { p: [x, JARI, j.z], putar };
};

/** Keranjang dipegang di depan perut; digeser terlambat ke arah mangga yang sudah telanjur jatuh. */
export const keranjang = (f: number): { p: V3; miring: number } => {
  const kiri = halus(TANAH[0] - 9, TANAH[0] + 3, f) * (1 - halus(70, 78, f)), kanan = halus(TANAH[1] - 8, TANAH[1] + 4, f) * (1 - halus(92, 102, f));
  const x = -0.2 * kiri + 0.2 * kanan, angkat = 0.05 * halus(4, 16, f) * (1 - halus(88, 100, f));
  return { p: [x, DASAR_KERANJANG - 0.045 + angkat - 0.05 * pegas(f, MASUK, 3.2, 6) + 0.006 * Math.sin(f / 9), 0.24], miring: -0.16 * kiri + 0.16 * kanan };
};

export const mangga = (f: number): { p: V3; putar: number }[] => {
  const t3 = (f - LEPAS3) / 30;
  let tiga: { p: V3; putar: number };
  if (f < KENA) tiga = { p: [0.02, t3 < 0 ? TINGGI : TINGGI - (G * t3 * t3) / 2, 0.1], putar: Math.max(0, t3) };
  else if (f < MASUK) { const t = (f - KENA) / 30, q = (f - KENA) / (MASUK - KENA); tiga = { p: [0.02 * (1 - q), KEPALA_ATAS + JARI + VY * t - (G * t * t) / 2, campur(0.1, 0.24, q)], putar: 0.6 + q * 5 }; }
  else { const k = keranjang(f).p; tiga = { p: [0, k[1] + 0.045 + JARI + 0.035 * Math.abs(pegas(f, MASUK, 3, 9)), k[2]], putar: 5.6 + 0.5 * pegas(f, MASUK, 2.4, 6) }; }
  return [...LUPUT.map((j) => pantul(j, f)), tiga];
};

export type Sikap = {
  condong: number; naik: number; gepeng: number; /** Arah pandang -1..1. */ mata: [number, number]; kepala: [number, number]; buka: number; alis: number; alisMiring: number;
  /** Mulut: senyum -1..1, menganga 0..1. */ senyum: number; menganga: number; peot: number; kaget: number;
};

/** Titik yang sedang dilihat, dalam arah layar dari kepala. */
const sasaran = (f: number): [number, number] => {
  const m = mangga(f), ke = (p: V3): [number, number] => { const x = p[0], y = p[1] - 1.36, n = Math.max(0.55, Math.hypot(x, y)); return [x / n, y / n]; };
  if (f < 25) return [0.12 * Math.sin(f / 6), 0.95];
  if (f < 66) return ke(m[0].p);
  if (f < 74) return [0.1, 0.9];
  if (f < 92) return ke(m[1].p);
  if (f < KENA + 4) return [0, -0.05];
  if (f < MASUK + 9) return ke(m[2].p);
  return [0, 0.02];
};
const rata = (f: number, tunda: number, lebar: number): [number, number] => {
  let x = 0, y = 0;
  for (let i = 0; i < lebar; i++) { const s = sasaran(f - tunda - i); x += s[0]; y += s[1]; }
  return [x / lebar, y / lebar];
};

export const sikap = (f: number): Sikap => {
  const napas = Math.sin(f / 8.5), pukul = halus(KENA - 0.5, KENA + 1, f), sadar = halus(MASUK + 2, MASUK + 8, f), pasrah = halus(84, 94, f) * (1 - pukul);
  const kecewa = Math.max(halus(50, 56, f) * (1 - halus(66, 71, f)), halus(80, 86, f) * (1 - pukul)), kejut = Math.max(halus(33, 40, f) * (1 - halus(51, 57, f)), halus(63, 69, f) * (1 - halus(80, 86, f)));
  const pening = pukul * (1 - halus(MASUK - 7, MASUK + 1, f)), kedip = [11, 59, 88].some((k) => f >= k && f < k + 4) ? 1 : 0;
  return {
    condong: 0.6 * keranjang(f).p[0] + 0.012 * napas, naik: 0.007 * napas - 0.035 * pasrah + 0.03 * halus(4, 14, f) * (1 - halus(84, 92, f)) - 0.085 * Math.max(0, pegas(f, KENA, 2.6, 5)) + 0.05 * Math.max(0, pegas(f, MASUK + 6, 2.2, 5)),
    gepeng: 0.3 * pegas(f, KENA - 1, 4.2, 8), mata: rata(f, 0, 3), kepala: rata(f, 4, 7),
    buka: kedip ? 0.08 : campur(campur(1, 1.18, Math.max(kejut, sadar)), 0.5, pasrah), alis: 0.5 * kejut + 0.8 * sadar + 0.35 * halus(2, 10, f) * (1 - halus(26, 34, f)) - 0.35 * pasrah,
    alisMiring: kecewa * (1 - sadar) + 0.3 * pasrah, senyum: campur(campur(campur(0.75, -0.75, Math.max(kecewa, pening)), -0.25, kejut), 1, sadar), menganga: Math.max(0.75 * kejut, 0.85 * sadar, 0.5 * pening), peot: pening, kaget: pukul * (1 - halus(KENA + 7, KENA + 12, f)),
  };
};

export const kameraMangga = (f: number) => {
  const dekat = halus(82, 112, f), g = pegas(f, KENA, 7, 9) * 0.03, d = campur(4.75, 3.5, dekat);
  return { dari: keDunia([campur(0.12, 0.05, dekat), campur(1.3, 1.42, dekat) + g, d]), ke: keDunia([0, campur(1.42, 1.33, dekat) + g, 0]), fov: 45, fokus: d };
};
/** Titik dunia nyata digeser ke bidang gambar tokoh (z = 0) menurut pandangan kamera, supaya tangan tepat menutup gagang keranjang. */
export const keBidang = (f: number, p: V3): [number, number] => {
  const k = kameraMangga(f).dari.map((v, i) => v - DASAR[i]) as V3, c: V3 = [k[0] * R[0] + k[2] * R[2], k[1], k[0] * N[0] + k[2] * N[2]], t = c[2] / (c[2] - p[2]);
  return [c[0] + (p[0] - c[0]) * t, c[1] + (p[1] - c[1]) * t];
};
export const GAGANG = 0.235, TINGGI_GAGANG = 0.19;
export const LEPASAN = [...LUPUT.map((j) => ({ f: j.lepas, x: j.x, z: j.z })), { f: LEPAS3, x: 0.02, z: 0.1 }];
