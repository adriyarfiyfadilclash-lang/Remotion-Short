// Bibir mengikuti huruf: menutup di M, B, P; membulat di O dan U; melebar di I dan E. Kerasnya mengikuti rekaman.
const BUKA: Record<string, [number, number]> = { a: [1, 1.05], e: [0.62, 1.12], i: [0.36, 1.25], o: [0.8, 0.72], u: [0.45, 0.55], m: [0, 1], b: [0, 1], p: [0, 1], f: [0.1, 1], v: [0.1, 1], w: [0.25, 0.6] };
export type Kata = [string, number][];
/** `d` = detik sejak ucapan mulai; `keras` = amplop rekaman per frame. */
export const bibirDi = (kata: Kata, keras: number[], detik: number, d: number): { mulut: number; bibir: number } => {
  if (d < 0 || d > detik) return { mulut: 0, bibir: 1 };
  const bentuk = (t: number): [number, number] => {
    let i = kata.length - 1; while (i > 0 && kata[i][1] > t) i--;
    const huruf = kata[i][0].toLowerCase().replace(/[^a-z]/g, "").replace(/ng|ny/g, "n"), sampai = Math.min(i < kata.length - 1 ? kata[i + 1][1] : detik, kata[i][1] + 0.09 * huruf.length + 0.1), u = (t - kata[i][1]) / Math.max(0.08, sampai - kata[i][1]);
    return u < 0 || u >= 1 ? [0, 1] : BUKA[huruf[Math.floor(u * huruf.length)]] ?? [0.3, 1];
  };
  // Rata-rata pendek supaya bibir berpindah halus, tetapi M/B/P tetap terlihat menutup
  const c = bentuk(d), n = [-0.025, 0, 0.025].map((x) => bentuk(d + x)), k = keras[Math.min(keras.length - 1, Math.max(0, Math.round(d * 30)))] ?? 0;
  const buka = c[0] === 0 ? 0 : n.reduce((a, x) => a + x[0], 0) / 3;
  return { mulut: buka * (0.35 + 0.75 * Math.min(1, k)) * (k > 0 ? 1 : 0.2), bibir: n.reduce((a, x) => a + x[1], 0) / 3 };
};
