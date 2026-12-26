// Benturan: tingkat bunyi dari energi (massa dan kecepatan), aset dari pasangan bahan.
import { LAPIS } from "./AudioMixer";
import { jarakKe, panKe, redamJarak } from "./SpatialAudio";
import type { Akustik, Kamera, Lapis, SuaraSesaat, Tingkat, V3 } from "./tipe";

export type Kontak = {
  benda: string; jenis?: string; f: number; pos: V3; bahan: string; sasaran?: string; massa: number; kecepatan: number;
  pecah?: boolean; lanjutan?: boolean; lapis?: Lapis; halangan?: number; aset?: string; durasi?: number;
};
export const energi = (massa: number, v: number) => 0.5 * massa * v * v;
export const tingkat = (e: number): Tingkat => (e < 0.05 ? "ringan" : e < 3 ? "sedang" : "berat");

export const bunyiKontak = (k: Kontak, kamera: (f: number) => Kamera, akustik: Akustik): Omit<SuaraSesaat, "id" | "variasi" | "pitch"> => {
  const e = energi(k.massa, k.kecepatan);
  const t: Tingkat = k.pecah ? "pecah" : k.lanjutan ? "lanjutan" : tingkat(e);
  const lapis = k.lapis ?? (t === "berat" || t === "pecah" ? "sfx-penting" : "foley");
  const d = jarakKe(kamera(k.f), k.pos);
  // Bunyi penting cerita tidak ikut meredup penuh karena jarak.
  // Volume hanya bergeser sedikit; perbedaan kuat-lemah terutama ada pada karakter bunyinya
  const geser = Math.max(-14, Math.min(0, 5 * Math.log10(Math.max(1e-6, e / 3))));
  return {
    benda: k.benda, jenis: k.jenis ?? "benturan", f: k.f, durasi: k.durasi ?? (t === "pecah" ? 45 : t === "berat" ? 30 : 15), pos: k.pos,
    bahan: k.bahan, sasaran: k.sasaran, tingkat: t, kecepatan: k.kecepatan, energi: e,
    volumeDb: LAPIS[lapis].db + geser + redamJarak(d) * (lapis === "sfx-penting" ? 0.4 : 1), pan: panKe(kamera(k.f), k.pos), jarak: d, halangan: k.halangan ?? 0,
    akustik, lapis, prioritas: LAPIS[lapis].prioritas, aset: k.aset ?? (t === "pecah" ? `pecah:${k.bahan}` : `bentur:${k.bahan}+${k.sasaran ?? k.bahan}`),
  };
};
