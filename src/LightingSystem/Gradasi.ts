import type { Cuaca } from "./tipe";
/** Penyelarasan warna menurut jam dan cuaca: tempat dan waktu yang sama selalu mendapat warna yang sama. */
export type Gradasi = { bayang: [number, number, number]; terang: [number, number, number]; jenuh: number; kontras: number };
const KUNCI: [number, Gradasi][] = [
  [0, { bayang: [0.9, 1, 1.22], terang: [1, 1, 1.04], jenuh: 1.02, kontras: 0.18 }], [5, { bayang: [0.93, 0.99, 1.16], terang: [1.04, 1, 0.99], jenuh: 1, kontras: 0.1 }],
  [7, { bayang: [0.98, 1, 1.07], terang: [1.05, 1.01, 0.95], jenuh: 1.04, kontras: 0.08 }], [12, { bayang: [1, 1, 1.03], terang: [1.01, 1, 0.99], jenuh: 1.05, kontras: 0.08 }],
  [16, { bayang: [0.98, 0.99, 1.06], terang: [1.05, 1.01, 0.94], jenuh: 1.05, kontras: 0.1 }], [18, { bayang: [0.96, 0.97, 1.16], terang: [1.08, 1, 0.92], jenuh: 1.06, kontras: 0.14 }],
  [19.5, { bayang: [0.9, 1, 1.22], terang: [1.02, 1, 1], jenuh: 1.03, kontras: 0.18 }], [24, { bayang: [0.9, 1, 1.22], terang: [1, 1, 1.04], jenuh: 1.02, kontras: 0.18 }]];
export const gradasiWaktu = (jam: number, cuaca: Cuaca): Gradasi => {
  const i = Math.max(0, KUNCI.findIndex(([j], n) => jam >= j && jam <= (KUNCI[n + 1]?.[0] ?? 25))), [a, A] = KUNCI[i], [b, B] = KUNCI[Math.min(i + 1, KUNCI.length - 1)], t = b > a ? (jam - a) / (b - a) : 0, c = (x: number, y: number) => x + (y - x) * t;
  const g: Gradasi = { bayang: A.bayang.map((v, n) => c(v, B.bayang[n])) as Gradasi["bayang"], terang: A.terang.map((v, n) => c(v, B.terang[n])) as Gradasi["terang"], jenuh: c(A.jenuh, B.jenuh), kontras: c(A.kontras, B.kontras) };
  return cuaca === "mendung" ? { ...g, jenuh: g.jenuh * 0.9, kontras: g.kontras * 0.8 } : g;
};
