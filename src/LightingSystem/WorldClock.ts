// Satu jam dunia untuk semua modul. Selalu dihitung dari frame, tidak pernah dari jam komputer.
import { interpolate } from "remotion";

/** Titik cerita: pada frame `f`, di dunia sedang pukul `jam` (4.5 = 04.30; boleh lewat 24). */
export type TitikWaktu = { f: number; jam: number };

export const jamDunia = (frame: number, titik: TitikWaktu[]) =>
  titik.length === 1
    ? titik[0].jam
    : interpolate(frame, titik.map((t) => t.f), titik.map((t) => t.jam), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const jam24 = (jam: number) => ((jam % 24) + 24) % 24;

/** 0 sebelum `a`, 1 sesudah `b`, halus di antaranya. */
export const halus = (a: number, b: number, x: number) => {
  const p = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return p * p * (3 - 2 * p);
};
