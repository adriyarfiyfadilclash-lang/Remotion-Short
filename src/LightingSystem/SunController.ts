import type { Arah } from "./tipe";

export const TERBIT = 5.75;
export const TERBENAM = 17.9;
// Matahari terbit di belakang-kanan kamera utama dan terbenam di depannya, di balik bukit.
const TIMUR: Arah = [0.2, 0, 0.98];
const SAMPING: Arah = [0.98, 0, -0.2];

/** Arah menuju matahari. y negatif berarti di bawah ufuk. */
export const arahMatahari = (jam: number): Arah => {
  const a = ((jam - TERBIT) / (TERBENAM - TERBIT)) * Math.PI;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const v = [0, 1, 2].map((i) => TIMUR[i] * c + SAMPING[i] * 0.42 * s + (i === 1 ? s : 0));
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
};
