// Ekspresi sebagai angka untuk gambar wajah: selalu lahir dari kondisi, refleks, dan napas.
import { acakBenih, derau, Keadaan, Kepribadian, KondisiAdegan } from "./Kondisi";

export type Wajah = {
  /** 1 terbuka biasa, 0 terpejam, 1,35 terbelalak. */ mataBuka: number; pupilX: number; pupilY: number; /** 1 menatap tajam, 0 kosong. */ fokus: number;
  /** + ujung dalam naik (sedih), - mengerut. */ alisDalam: number; alisNaik: number;
  mulutBuka: number; /** + senyum, - melengkung turun. */ senyum: number; bibirGetar: number; pipi: number; hidungKerut: number; keringat: number; airMata: number; jejakAirMata: number; basah: number; pucat: number;
};
/** Kedipan berbenih. Makin mengantuk makin sering dan lama. */
export const kedipan = (kondisi: KondisiAdegan, t: Kepribadian) => {
  const k: { f: number; n: number }[] = [];
  for (let f = 20 + Math.round(40 * acakBenih(t.nama)); f < kondisi.total;) {
    const s = kondisi.di(f), n = Math.round(4 + 2 * acakBenih(`${t.nama}n${f}`) + 14 * s.kantuk);
    k.push({ f, n });
    f += n + Math.round((55 + 85 * acakBenih(`${t.nama}k${f}`)) * (1 - 0.4 * Math.max(s.kantuk, s.airMata, s.cemas)));
  }
  return (f: number) => { const x = k.find((y) => f >= y.f && f <= y.f + y.n); return x ? 1 - Math.sin((Math.PI * (f - x.f)) / x.n) ** 0.6 : 1; };
};
const batas = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const wajahKondisi = (k: Keadaan, o: { f: number; benih: string; kedip: number; hirup: number; bicara: number; refleks: Partial<Wajah> }): Wajah => {
  const { f, benih, refleks: r } = o, n = (x: keyof Wajah) => r[x] ?? 0;
  const gelisah = k.cemas * 0.7 * derau(`${benih}mata`, f, 11), buka = 1 - 0.5 * k.kantuk - 0.28 * k.lelah - 0.35 * k.nyeri - 0.3 * k.tawa - 0.25 * k.tangis - 0.2 * k.panas - 0.2 * k.mual + 0.35 * k.takut;
  return {
    mataBuka: batas((buka + n("mataBuka")) * o.kedip, 0, 1.4), pupilX: batas(gelisah + 0.35 * k.pusing * derau(`${benih}px`, f, 17) + n("pupilX"), -1, 1), pupilY: batas(-0.4 * Math.max(k.sedih, k.lelah * 0.6) + n("pupilY"), -1, 1), fokus: k.fokus,
    alisDalam: batas(0.9 * k.sedih + 0.5 * k.takut + 0.4 * k.cemas + 0.3 * k.lelah - 0.9 * k.marah - 0.7 * k.nyeri - 0.5 * k.mual + n("alisDalam"), -1, 1), alisNaik: batas(0.7 * k.takut + 0.2 * k.senang - 0.3 * k.kantuk + n("alisNaik"), -1, 1),
    // Mulut ikut menarik napas saat terengah; dialog tertutup oleh refleks yang menyela
    mulutBuka: batas((k.napas > 0.3 ? (k.napas - 0.3) * (0.35 + 0.3 * o.hirup) : 0) + 0.8 * k.tawa + 0.12 * k.haus + o.bicara - 0.4 * k.mual + n("mulutBuka"), 0, 1),
    senyum: batas(0.9 * Math.max(k.senang, k.tawa) - 0.8 * k.sedih - 0.5 * k.marah - 0.6 * k.nyeri - 0.4 * k.mual - 0.25 * k.lelah + n("senyum"), -1, 1),
    bibirGetar: batas(Math.max(k.dingin * 0.7, k.tangis) + n("bibirGetar"), 0, 1) * derau(`${benih}b`, f, 2), pipi: batas(0.6 * k.tawa + 0.4 * k.senang + n("pipi"), 0, 1), hidungKerut: batas(0.5 * k.mual + n("hidungKerut"), 0, 1),
    keringat: k.keringat, airMata: batas(k.airMata + n("airMata"), 0, 1), jejakAirMata: Math.max(0, k.airMata - 0.15), basah: k.basah, pucat: Math.max(k.mual, k.pusing * 0.6),
  };
};
