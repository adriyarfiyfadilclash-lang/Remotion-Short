import data from "../data.json";
import narasi from "../narasi.json";

export type Sfx = { detik: number; jenis: string };
export type Adegan = {
  id: string;
  detik: number;
  narasi?: string;
  bagian: number;
  suasana: string;
  mode: string;
  overlay: string;
  judul: string;
  sub: string;
  maskot?: string;
  detak?: boolean;
  poin?: string[];
  ajakan?: string;
  ikuti?: string;
  sfx: Sfx[];
};

export const FPS: number = data.fps;
export const ADEGAN: Adegan[] = data.adegan as Adegan[];

// Panjang suara narasi per adegan (detik), dibuat oleh scripts/buat-narasi.py
const DETIK_NARASI = narasi.adegan as Record<string, { detik: number } | undefined>;
export const narasiAdegan = (a: Adegan): number => (a.narasi?.trim() ? DETIK_NARASI[a.id]?.detik ?? 0 : 0);

// Panjang tiap adegan dalam frame. Adegan memanjang otomatis kalau narasinya lebih lama dari "detik".
// Rumus ini harus sama dengan scripts/cek-durasi.mjs.
export const PANJANG: number[] = ADEGAN.map((a) => {
  const n = narasiAdegan(a);
  const { jedaAwal, jedaAkhir } = data.narator;
  return Math.round(Math.max(a.detik, n ? jedaAwal + n + jedaAkhir : 0) * FPS);
});

// Frame awal tiap adegan
export const AWAL: number[] = PANJANG.reduce<number[]>((arr, p, i) => {
  arr.push(i === 0 ? 0 : arr[i - 1] + PANJANG[i - 1]);
  return arr;
}, []);

export const TOTAL: number = PANJANG.reduce((a, b) => a + b, 0);

// Cari adegan yang sedang tampil pada frame global
export const adeganPada = (frame: number): { index: number; lokal: number } => {
  for (let i = ADEGAN.length - 1; i >= 0; i--) {
    if (frame >= AWAL[i]) return { index: i, lokal: frame - AWAL[i] };
  }
  return { index: 0, lokal: frame };
};
