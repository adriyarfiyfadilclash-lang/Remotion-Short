// Klip uji bagian 26.12 (gerak kaki dan tubuh): tanpa ucapan. Tangga depan kantor: berlari lalu melompati pot, menaiki tangga dan menekan bel, tersenggol.
import { buatAlat, halus } from "./stikAlat";
import { buatGerak } from "./stikGerak";
import type { Kam } from "./stikGaya";
export { RUPA } from "./TokohKampung";
const { orang, susun } = buatAlat({ baris: [] }, {}, {});
export const POT = 0.55, TANGGA = { x: -0.5, z: 0.1, naik: 0.16, maju: 0.42, n: 3 }, LANDAI = { x0: -2.1, x1: -0.9, y: 0.16 }, BEL: [number, number, number] = [1.93, 1.55, 0.1];
/** Tinggi lantai adegan tangga: jalur landai, trotoar, lalu tiga anak tangga. */
export const tinggi = (x: number, z: number) => { if (z < -1.2) return 0; const landai = LANDAI.y * Math.max(0, Math.min(1, (x - LANDAI.x0) / (LANDAI.x1 - LANDAI.x0))), k = Math.floor((x - TANGGA.x) / TANGGA.maju) + 1; return landai + TANGGA.naik * Math.max(0, Math.min(TANGGA.n, k)); };
const K0: Kam = [[0.2, 0.8, 7.9], [0, 0.8, 7.5], [-0.05, 1.05, 0], [0, 1.05, 0], 42], K1: Kam = [[-0.5, 1.0, 7.2], [1.1, 1.3, 6], [-0.5, 1.15, 0], [1.2, 1.45, 0], 42], K2: Kam = [[0.05, 0.9, 6.6], [0.05, 0.9, 6.3], [0, 1.05, 0], [0, 1.05, 0], 42];
const n0 = 112, n1 = 138, n2 = 106;
const A = buatGerak(orang, { siapa: "jojo", n: n0, awal: [-1.4, 0], kamera: K0, aksi: [{ jenis: "lari", f: 10, lama: 24, ke: [0, 0] }, { jenis: "lompat", f: 45, lama: 18, ke: [1.15, 0], tinggi: 0.46 }], sikap: [[0, { senyum: 0.2, alisMiring: 0.5 }], [6, { senyum: 0.2, alisMiring: 0.6, alis: 0.2 }], [63, { buka: 0.55, senyum: 0.1, alis: -0.2 }], [76, { senyum: 1, alis: 0.7, kepala: [0, 0.1], tangan: [[-0.3, 0.8], [0.3, 0.8]] }]] });
const B = buatGerak(orang, { siapa: "jojo", n: n1, awal: [-2.3, 0.1], kamera: K1, tanah: tinggi, aksi: [{ jenis: "jalan", f: 6, lama: 88, ke: [1.34, 0.1] }, { jenis: "raih", f: 108, lama: 12, titik: BEL, tangan: 1 }], sikap: [[0, { senyum: 0.5 }], [100, { senyum: 0.6, kepala: [0.6, 0.15], alis: 0.3 }], [126, { senyum: 1, kepala: [0.2, 0], alis: 0.5 }]] });
export const TABRAK = 41;
const C = buatGerak(orang, { siapa: "jojo", n: n2, awal: [0.15, 0], kamera: K2, aksi: [{ jenis: "senggol", f: TABRAK, dorong: 0.55 }], sikap: [[0, { senyum: 0.6, kepala: [0.35, 0.1], alis: 0.3 }], [TABRAK, { senyum: -0.4, buka: 1.25, alis: 1, kaget: 1, mulut: 0.7 }], [66, { senyum: -0.9, kepala: [-0.55, 0], alisMiring: -1, tangan: [[-0.27, 0.77], [0.27, 0.77]] }]] });
const E = buatGerak(orang, { siapa: "anton", n: n2, awal: [-3.1, 0.25], kamera: K2, aksi: [{ jenis: "lari", f: 10, lama: 34, ke: [-0.5, 0.25] }, { jenis: "jalan", f: 62, lama: 15, ke: [-0.95, 0.25] }], sikap: [[0, { senyum: 0.3, kepala: [0.2, -0.45] }], [TABRAK, { senyum: -0.5, buka: 1.25, alis: 1, kepala: [0.5, 0], kaget: 1 }], [64, { senyum: 0.5, kepala: [0.5, 0], alis: 0.8, alisMiring: 0.9, tangan: [[-0.1, 0.98], [0.12, 0.98]] }]] });
export const GERAK = [A, B, C, E];
const { cerita, totalCerita, shotDi, dialog } = susun<Record<string, never>>([
  { id: "g0", min: n0, kamera: K0, orang: (g) => [A.orang(g)], benda: () => ({}) },
  { id: "g1", min: n1, kamera: K1, orang: (g) => [B.orang(g)], benda: () => ({}) },
  { id: "g2", min: n2, kamera: K2, lensa: { kaget: [TABRAK] }, orang: (g) => [C.orang(g), E.orang(g)], benda: () => ({}) },
]);
export { cerita, totalCerita, shotDi, dialog, halus };
