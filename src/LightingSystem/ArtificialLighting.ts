import { halus } from "./WorldClock";
import type { Keadaan } from "./tipe";

const acak = (n: number) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };

/** Lampu menyala satu per satu, tidak serentak. `begadang` = tetap menyala lewat tengah malam. */
export const lampu = (k: Keadaan, benih: number, begadang = true) => {
  const geser = acak(benih) * 0.4;
  const j = k.jam;
  const nyala = j > 12 ? halus(17.65 + geser, 17.72 + geser, j + k.lampuMaju) : 1 - halus(5.55 + geser, 5.62 + geser, j - k.lampuMaju);
  const tidur = begadang ? 0 : j > 12 ? halus(21.6 + geser * 3, 21.7 + geser * 3, j) : j < 4.2 + geser * 2 ? 1 : 0;
  return Math.max(0, nyala - tidur);
};
