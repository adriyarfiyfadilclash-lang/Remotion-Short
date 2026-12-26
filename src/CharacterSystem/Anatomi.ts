// Ukuran tubuh nyata (1 satuan = 1 meter), diukur dari gambar kartunnya supaya identitasnya tidak berubah.
export type V3 = [number, number, number];
export type Sisi = "kiri" | "kanan";
export const SISI: Sisi[] = ["kiri", "kanan"];

export const tambah = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const kurang = (a: V3, b: V3): V3 => tambah(a, b, -1);
export const titikKali = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const panjang = (a: V3) => Math.hypot(...a);
export const jarak = (a: V3, b: V3) => panjang(kurang(a, b));
export const campur = (a: V3, b: V3, t: number): V3 => tambah(a, kurang(b, a), t);
export const depan = (arah: number): V3 => [Math.sin(arah), 0, Math.cos(arah)];
/** Sisi kiri menurut tokohnya sendiri. */
export const kiri = (arah: number): V3 => [Math.cos(arah), 0, -Math.sin(arah)];

/** Nilai berhalus di antara titik kunci [frame, nilai]. */
export const kurva = (k: [number, number][]) => (f: number) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++)
    if (f <= k[i][0]) { const t = (f - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * t * t * (3 - 2 * t); }
  return k[k.length - 1][1];
};

export type Ukuran = ReturnType<typeof ukuran>;
/** `tinggi` dari telapak kaki sampai ubun-ubun. Perbandingannya diambil dari src/sinema/tokoh.ts. */
export const ukuran = (tinggi = 1.7) => {
  const s = tinggi / 1.7;
  return {
    tinggi, pergelangan: 0.05 * s, betis: 0.23 * s, paha: 0.23 * s, pinggul: 0.068 * s, badan: 0.47 * s, bahu: 0.17 * s, leher: 0.05 * s,
    lenganAtas: 0.21 * s, lenganBawah: 0.21 * s,
    // Ketebalan (jari-jari) untuk tabrakan
    rPinggul: 0.06 * s, rBadan: 0.12 * s, rKaki: 0.045 * s, rLengan: 0.035 * s, rTangan: 0.05 * s, rKepala: 0.22 * s, lebarKepala: 0.1 * s,
  };
};
export const tinggiBerdiri = (u: Ukuran) => u.pergelangan + (u.betis + u.paha) * 0.985;
