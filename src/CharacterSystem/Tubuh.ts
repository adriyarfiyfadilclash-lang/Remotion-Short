// Titik di permukaan tubuh sendiri yang bisa disentuh tangan: mulut, pelipis, perut, lutut, dan lainnya.
import { campur, kiri, kurang, panjang, Sisi, tambah, titikKali, Ukuran, V3 } from "./Anatomi";
import type { Rangka } from "./Rangka";

export type TitikTubuh = "mulut" | "hidung" | "mata" | "pelipis" | "ubun" | "telinga" | "tengkuk" | "depan-wajah" | "perut" | "pinggang" | "lengan-lawan" | "tangan-lawan" | "depan-perut" | "lutut";
const silang = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const satuan = (a: V3) => a.map((x) => x / (panjang(a) || 1)) as V3;

// [geser ke samping di garis kepala, arah samping, arah atas, arah depan, jarak tambahan]
const KEPALA: Partial<Record<TitikTubuh, [number, number, number, number, number]>> = {
  mulut: [0.02, 0.05, -0.5, 0.86, 0], hidung: [0.02, 0.05, -0.2, 0.95, 0], mata: [0.1, 0.25, -0.1, 0.95, 0], pelipis: [0.1, 0.9, -0.05, 0.4, 0], ubun: [0.1, 0.95, 0.25, 0, 0],
  telinga: [0.1, 1, -0.15, 0, 0], tengkuk: [0.1, 0.85, -0.3, -0.42, 0], "depan-wajah": [0.08, 0.3, -0.4, 0.86, 0.05],
};
export const diKepala = (t: TitikTubuh) => t in KEPALA;
export const titikTubuh = (u: Ukuran, r: Rangka, titik: TitikTubuh, sisi: Sisi): V3 => {
  const m = sisi === "kiri" ? 1 : -1, lawan: Sisi = sisi === "kiri" ? "kanan" : "kiri", kr = kiri(r.arah);
  const k = KEPALA[titik];
  if (k) {
    const atas = satuan(kurang(r.kepala, r.leher)), maju = satuan(silang(kr, atas));
    const arah = satuan(tambah(tambah(tambah([0, 0, 0], kr, m * k[1]), atas, k[2]), maju, k[3]));
    return tambah(tambah(r.kepala, kr, m * Math.min(k[0], u.lebarKepala)), arah, u.rKepala + u.rTangan + k[4]);
  }
  const badan = satuan(kurang(r.dada, r.pinggul)), muka = satuan(silang(kr, badan)), di = (t: number) => campur(r.pinggul, r.dada, t);
  switch (titik) {
    case "perut": return tambah(tambah(di(0.38), muka, u.rBadan + u.rTangan * 0.8), kr, m * 0.05);
    case "depan-perut": return tambah(tambah(di(0.4), muka, u.rBadan + u.rTangan + 0.05), kr, m * 0.045);
    case "pinggang": return tambah(tambah(di(0.2), kr, m * (u.rBadan + u.rTangan * 0.7)), muka, -0.01);
    case "lengan-lawan": return tambah(campur(r.bahu[lawan], r.siku[lawan], 0.45), satuan(tambah(tambah(muka, kr, m * 0.5), badan, 0.1)), u.rLengan + u.rTangan * 0.8);
    case "tangan-lawan": return tambah(campur(r.siku[lawan], r.tangan[lawan], 0.75), satuan(tambah(muka, badan, 0.6)), u.rLengan + u.rTangan * 0.8);
    default: { // lutut: telapak di atas lutut
      const paha = satuan(kurang(r.lutut[sisi], r.pangkalPaha[sisi])), atas = satuan(tambah([0, 1, 0], paha, -titikKali([0, 1, 0], paha)));
      return tambah(tambah(r.lutut[sisi], paha, -0.03), satuan(tambah(atas, muka, 0.4)), u.rKaki + u.rTangan * 0.8);
    }
  }
};
