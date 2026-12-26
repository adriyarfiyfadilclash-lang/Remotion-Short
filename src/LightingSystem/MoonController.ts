import type { Arah } from "./tipe";

/** Bulan naik setelah senja, paling tinggi sekitar tengah malam. */
export const arahBulan = (jam: number): Arah => {
  const j = jam < 12 ? jam + 24 : jam;
  const p = (j - 18) / 12; // 18.00 -> 06.00
  const tinggi = Math.sin(p * Math.PI) * 0.42;
  const datar = -0.1 + (p - 0.25) * 0.5;
  const n = Math.hypot(datar, tinggi, 0.95);
  return [datar / n, tinggi / n, -0.95 / n];
};
