import type { Lapis } from "./tipe";
// Titik awal volume terhadap dialog (docs/SUARA.md poin 15)
export const LAPIS: Record<Lapis, { db: number; prioritas: number }> = {
  "sfx-penting": { db: -4, prioritas: 3 },
  respons: { db: -7, prioritas: 4 },
  foley: { db: -11, prioritas: 5 },
  musik: { db: -16, prioritas: 6 },
  suasana: { db: -21, prioritas: 7 },
  detail: { db: -24, prioritas: 8 },
};
