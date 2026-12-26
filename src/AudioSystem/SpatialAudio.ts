import type { Kamera, V3 } from "./tipe";
const kurang = (a: V3, b: V3) => a.map((v, i) => v - b[i]) as V3;
export const jarakKe = (k: Kamera, p: V3) => Math.hypot(...kurang(p, k.pos));

/** -1 kiri, 1 kanan. Dibatasi 0,7 supaya tetap terdengar di dua sisi dan aman untuk satu speaker HP. */
export const panKe = (k: Kamera, p: V3) => {
  const a = kurang(k.ke, k.pos), b = kurang(p, k.pos);
  const n = Math.hypot(a[0], a[2]) || 1;
  const kanan = (b[0] * -a[2] + b[2] * a[0]) / n;
  return Math.max(-0.7, Math.min(0.7, (kanan / (Math.hypot(...b) || 1)) * 1.6));
};
/** Redam 6 dB tiap jarak berlipat dua, dihitung dari 4 meter (jarak kamera biasa). */
export const redamJarak = (m: number) => -20 * Math.log10(Math.max(1, m) / 4);

/** Perubahan nada benda yang bergerak cepat: naik saat mendekat, turun saat menjauh. */
export const doppler = (kamera: (f: number) => Kamera, pos: (f: number) => V3, f: number) => {
  const mendekat = (jarakKe(kamera(f - 1), pos(f - 1)) - jarakKe(kamera(f), pos(f))) * 30;
  return 343 / (343 - Math.max(-80, Math.min(80, mendekat)));
};
