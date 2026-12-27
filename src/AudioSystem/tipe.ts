export type V3 = [number, number, number];
export type Kamera = { pos: V3; ke: V3 };
export type Akustik = "ruang-tamu" | "kamar-mandi" | "lorong" | "ruang-kosong" | "luar";
/** Prioritas kecil = lebih penting (docs/SUARA.md poin 15). */
export type Lapis = "sfx-penting" | "respons" | "foley" | "musik" | "suasana" | "detail";
export type Tingkat = "ringan" | "sedang" | "berat" | "pecah" | "lanjutan";

/** Bunyi sesaat: benturan, langkah, klik. `f` adalah frame kontak yang terlihat. */
export type SuaraSesaat = {
  id: string; benda: string; jenis: string; f: number; durasi: number; pos: V3;
  bahan: string; sasaran?: string; tingkat: Tingkat; kecepatan: number; energi: number;
  volumeDb: number; pitch: number; pan: number; jarak: number; halangan: number;
  akustik: Akustik; lapis: Lapis; prioritas: number; aset: string; variasi: number;
};
/** Bunyi terus-menerus: setiap kurva punya satu nilai per frame, langsung dari simulasi. */
export type SuaraKontinu = {
  id: string; benda: string; aset: string; akustik: Akustik; lapis: Lapis; prioritas: number;
  volumeDb: number; kuat: number[]; nada: number[]; pan: number[]; redamDb: number[]; halangan: number[];
};
export type Dialog = { f: number; durasi: number; berkas: string };
export type JalurSuara = { nama: string; fps: 30; total: number; akustik: Akustik; sesaat: SuaraSesaat[]; kontinu: SuaraKontinu[]; dialog: Dialog[]; /** Penguat seluruh adegan (dB), sebelum pembatas puncak. */ penguatDb?: number };
