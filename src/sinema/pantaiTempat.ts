// Denah pantai: laut di -z (selatan), darat di +z (utara), timur di -x. Celah arus balik di x = 0. Satuan meter.
/** Arah kain bendera: angin laut bertiup ke darat (+z), sedikit ke timur. */
export const ANGIN = -Math.PI / 2 - 0.35;
const halus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Harus sama dengan `pasir` di PantaiDunia.tsx. Dua gundukan pasir diapit satu alur yang lebih dalam. */
export const tinggiPasir = (x: number, z: number) => {
  const bar = z > 0 ? 0.055 * Math.min(z, 14) : z > -14 ? Math.max(0.1 * z, -0.95) : -0.95 - 0.12 * (-14 - z), alur = z > 0 ? 0.055 * Math.min(z, 14) : z > -20 ? Math.max(0.3 * z, -2.3) : -2.3 - 0.12 * (-20 - z);
  const m = halus(1.0, 2.7, Math.abs(x + 0.5 * Math.sin(z * 0.35)));
  return alur + (bar - alur) * m;
};
/** Tinggi muka laut (sama dengan `tinggi` di PantaiDunia.tsx), dipakai benda yang mengapung. `t` dalam detik. */
export const mukaLaut = (x: number, z: number, t: number) => {
  const s = halus(1.3, 3, Math.abs(x + 0.5 * Math.sin(z * 0.35))), k = 0.1 + 0.9 * s, b = halus(-34, -12, z) * (1 - halus(-7, -0.2, z)), fasa = (z - t * 2.4 + 0.9 * Math.sin(x * 0.13 + 1) + 0.45 * Math.sin(x * 0.37 + t * 0.13)) / 7.5;
  const c = (0.5 + 0.5 * Math.cos(2 * Math.PI * fasa)) ** (1.5 + 2.5 * b), besar = (0.22 + 0.63 * b) * (1 - halus(-3, 0.3, z));
  return besar * k * (c - 0.2) + 0.035 * Math.sin(x * 1.1 + t * 1.7 + z * 0.6) * (1 - halus(-4, 1, z)) + (0.045 * Math.sin(t * 1.15 + x * 0.16) + 0.03 * Math.sin(t * 0.7 + x * 0.41)) * halus(-5, 0, z);
};
