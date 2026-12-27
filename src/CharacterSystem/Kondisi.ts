// Kondisi fisik dan emosi yang tersimpan per tokoh. Selalu punya pemicu, naik dan pulih bertahap,
// dan bisa diteruskan ke adegan berikutnya lewat `akhir`.
import type { Sisi } from "./Anatomi";

/** [detik untuk naik, detik untuk pulih]. Angka artistik, bukan ukuran medis. */
const TEMPO = {
  lelah: [5, 14], napas: [1.5, 5], kantuk: [6, 10], lapar: [4, 4], haus: [4, 3], panas: [3, 6], dingin: [1.5, 5], pusing: [0.8, 4], mual: [1, 4],
  nyeri: [0.15, 9], gatal: [0.6, 1.8], cemas: [1, 4], takut: [0.25, 3], senang: [0.6, 4], sedih: [1.5, 8], marah: [0.5, 6], tawa: [0.4, 1.8], tangis: [1.2, 5],
  keringat: [4, 12], airMata: [2.5, 14], basah: [0.5, 60],
};
export type NamaKondisi = keyof typeof TEMPO;
export const NAMA_KONDISI = Object.keys(TEMPO) as NamaKondisi[];
export type LokasiNyeri = "kepala" | "perut" | "kaki-kiri" | "kaki-kanan" | "tangan-kiri" | "tangan-kanan";
export type Keadaan = Record<NamaKondisi, number> & {
  lokasi: LokasiNyeri | null;
  // Turunan
  energi: number; stamina: number; fokus: number; waspada: number; takNyaman: number; stres: number; kuatEmosi: number;
};
/** Penyebab wajib disebut. `sampai` kosong berarti hanya sesaat. */
export type Pemicu = { sebab: string; dari: number; sampai?: number; akibat: Partial<Record<NamaKondisi, number>>; lokasi?: LokasiNyeri };

export type Kepribadian = {
  nama: string; tanganUtama: Sisi;
  /** 1 = biasa. Kecil = lama pulih, misalnya orang tua. */ pulih: number;
  /** Besar kecilnya gerak saat kondisi muncul. */ ekspresif: number;
  kebiasaanGugup: "tengkuk" | "remas-tangan" | "kaki";
};
export const BIASA: Kepribadian = { nama: "tokoh", tanganUtama: "kanan", pulih: 1, ekspresif: 1, kebiasaanGugup: "tengkuk" };

export const acakBenih = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
/** Derau halus -1..1 yang selalu sama untuk benih dan frame yang sama. */
export const derau = (benih: string, f: number, periode: number) => {
  const x = f / periode, i = Math.floor(x), t = x - i, a = acakBenih(`${benih}${i}`), b = acakBenih(`${benih}${i + 1}`);
  return (a + (b - a) * t * t * (3 - 2 * t)) * 2 - 1;
};

const turunan = (v: Record<NamaKondisi, number>, lokasi: LokasiNyeri | null): Keadaan => {
  const m = Math.max;
  return {
    ...v, lokasi, energi: 1 - m(v.lelah, v.kantuk * 0.8, v.lapar * 0.4), stamina: 1 - m(v.lelah, v.napas * 0.6), fokus: 1 - m(v.kantuk, v.pusing, v.nyeri * 0.6, v.lapar * 0.3),
    waspada: Math.min(1, m(0, 0.6 - v.kantuk * 0.6) + v.takut * 0.4), takNyaman: m(v.nyeri, v.mual, v.gatal, v.panas, v.dingin), stres: m(v.cemas, v.takut, v.marah * 0.7), kuatEmosi: m(v.senang, v.sedih, v.marah, v.takut, v.tawa, v.tangis),
  };
};
export const NORMAL = turunan(Object.fromEntries(NAMA_KONDISI.map((n) => [n, 0])) as Record<NamaKondisi, number>, null);

/** Simulasi kondisi sepanjang adegan. `awal` = kondisi `akhir` dari adegan sebelumnya. */
export const kondisiTokoh = (o: { total: number; pemicu: Pemicu[]; awal?: Keadaan; tokoh?: Kepribadian }) => {
  for (const p of o.pemicu) if (!p.sebab.trim() || !Object.keys(p.akibat).length) throw new Error("Setiap kondisi harus punya sebab dan akibat");
  const pulih = (o.tokoh ?? BIASA).pulih, isi: Keadaan[] = [o.awal ?? NORMAL];
  for (let f = 1; f <= o.total; f++) {
    const x = isi[f - 1], t = Object.fromEntries(NAMA_KONDISI.map((n) => [n, 0])) as Record<NamaKondisi, number>;
    let lokasi = x.nyeri > 0.02 ? x.lokasi : null;
    for (const p of o.pemicu) if (f >= p.dari && f <= (p.sampai ?? p.dari + 12)) {
      for (const n of Object.keys(p.akibat) as NamaKondisi[]) t[n] = Math.max(t[n], p.akibat[n]!);
      if (p.lokasi) lokasi = p.lokasi;
    }
    // Akibat berantai: tubuh saling memengaruhi
    t.napas = Math.max(t.napas, x.lelah * 0.7, x.takut * 0.6, x.tangis * 0.5);
    t.keringat = Math.max(t.keringat, x.panas, x.lelah > 0.35 ? x.lelah * 0.9 : 0, x.cemas * 0.35);
    t.haus = Math.max(t.haus, x.keringat * 0.6); t.airMata = Math.max(t.airMata, x.tangis, x.tawa > 0.8 ? 0.4 : 0); t.sedih = Math.max(t.sedih, x.tangis * 0.8);
    const v = Object.fromEntries(NAMA_KONDISI.map((n) => { const [a, b] = TEMPO[n], naik = t[n] > x[n], d = (naik ? a : b / pulih) * 30 / 3; return [n, x[n] + (t[n] - x[n]) / (d + 1)]; })) as Record<NamaKondisi, number>;
    isi.push(turunan(v, lokasi));
  }
  return { di: (f: number) => isi[Math.max(0, Math.min(o.total, Math.floor(f)))], akhir: isi[o.total], total: o.total, pemicu: o.pemicu };
};
export type KondisiAdegan = ReturnType<typeof kondisiTokoh>;

/** Kecepatan aktivitas dibanding tubuh yang sehat. */
export const faktorLaju = (k: Keadaan) => {
  const kaki = k.lokasi?.startsWith("kaki") ? k.nyeri * 0.5 : k.nyeri * 0.3;
  return Math.max(0.2, (1 - 0.55 * k.lelah) * (1 - 0.45 * k.kantuk) * (1 - 0.2 * k.panas) * (1 - 0.5 * k.pusing) * (1 - 0.4 * k.mual) * (1 - 0.35 * k.sedih) * (1 - kaki) * (1 + 0.2 * k.marah + 0.12 * k.senang));
};
/** Lama satu ayunan kaki. Kaki sehat mengayun cepat supaya kaki yang sakit tidak lama menahan berat. */
export const ayunKondisi = (kondisi: KondisiAdegan) => (s: Sisi, f: number) => {
  const k = kondisi.di(f), n = 7 * (1 + 0.6 * k.lelah + 0.5 * k.kantuk + 0.3 * k.sedih - 0.2 * k.marah);
  if (!k.lokasi?.startsWith("kaki")) return n;
  return k.lokasi === `kaki-${s}` ? n * (1 + 0.6 * k.nyeri) : n * (1 - 0.35 * k.nyeri);
};
