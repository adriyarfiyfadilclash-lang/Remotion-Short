// Membuktikan bahwa tubuh benar-benar melakukan aksi di naskah, tanpa membaca narasi.
import { depan, jarak, kurang, Sisi, SISI, tinggiBerdiri, titikKali, V3 } from "./Anatomi";
import { G } from "./Aksi";
import { AdeganKontak, volume } from "./Pemeriksa";
import type { Rangka } from "./Rangka";

const sudut = (a: V3, b: V3, c: V3) => { const x = kurang(a, b), y = kurang(c, b); return Math.acos(Math.max(-1, Math.min(1, titikKali(x, y) / (Math.hypot(...x) * Math.hypot(...y))))); };
export const lutut = (r: Rangka) => Math.min(...SISI.map((s) => sudut(r.pangkalPaha[s], r.lutut[s], r.pergelangan[s])));
const siku = (r: Rangka, s: Sisi) => sudut(r.bahu[s], r.siku[s], r.tangan[s]);
const maju = (r: Rangka, p: V3) => titikKali(kurang(p, r.pinggul), depan(r.arah));
const tegaknya = (r: Rangka) => (r.dada[1] - r.pinggul[1]) / jarak(r.dada, r.pinggul);
const sendi = (r: Rangka) => SISI.flatMap((s) => [sudut(r.pangkalPaha[s], r.lutut[s], r.pergelangan[s]), siku(r, s), sudut(r.dada, r.pinggul, r.lutut[s]), sudut(r.pinggul, r.bahu[s], r.siku[s])]);
type Syarat = [boolean, string];

const BUKTI: Record<string, (r: Rangka[], a: AdeganKontak) => Syarat[]> = {
  berjalan: (r, a) => [
    [r.every((x) => SISI.some((s) => x.telapak[s].tapak)), "satu kaki selalu menapak"],
    [new Set(r.flatMap((x) => SISI.filter((s) => !x.telapak[s].tapak))).size === 2, "kedua kaki melangkah bergantian"],
    [silang(r) < -0.3, "tangan dan kaki berayun berlawanan"],
    [jarak(r[0].pinggul, r[r.length - 1].pinggul) > a.u.badan, "berpindah tempat"],
  ],
  berlari: (r) => [
    [r.filter((x) => SISI.every((s) => !x.telapak[s].tapak)).length >= 6, "ada saat kedua kaki di udara"],
    [Math.max(...r.map((x) => x.condong)) > 0.15, "tubuh condong ke depan"],
    [r.filter((x) => siku(x, "kiri") < 2.4).length > r.length / 3, "siku menekuk"],
    [Math.min(...r.map(lutut)) < 2.1, "lutut terangkat"],
    [silang(r) < -0.3, "tangan dan kaki berayun berlawanan"],
  ],
  melompat: (r, a) => {
    const udara = r.map((x, i) => (SISI.every((s) => !x.telapak[s].tapak) ? i : -1)).filter((i) => i >= 0);
    if (udara.length < 6) return [[false, "kedua kaki meninggalkan tanah"]];
    const [p, q] = [udara[0], udara[udara.length - 1]], y = r.map((x) => x.pinggul[1]);
    const g = udara.slice(1, -1).map((i) => (2 * y[i] - y[i + 1] - y[i - 1]) * 900);
    return [
      [Math.min(...r.slice(Math.max(0, p - 14), p).map(lutut)) < 2.1, "lutut menekuk sebelum tolakan"],
      [r.slice(Math.max(0, p - 14), p).some((x) => maju(x, x.tangan.kiri) < maju(x, x.bahu.kiri) - 0.15), "tangan berayun ke belakang dulu"],
      [r.slice(p, q).some((x) => x.tangan.kiri[1] > x.bahu.kiri[1]), "tangan mengayun ke atas"],
      [g.every((v) => Math.abs(v - G) < 1), "melayang mengikuti gravitasi"],
      [Math.min(...r.slice(p + 2, q - 1).map(lutut)) < lutut(r[p]) - 0.25, "kaki berubah pose di udara"],
      [Math.min(...r.slice(q, q + 10).map(lutut)) < 2.3, "lutut meredam pendaratan"],
      [lutut(r[r.length - 1]) > 2.6 && a.kontak(a.total) !== undefined, "tubuh kembali tegak"],
    ];
  },
  berbaring: (r, a) => {
    const v = volume(a.u, r[r.length - 1]), akhir = r[r.length - 1], rebah = r.findIndex((x) => Math.abs(tegaknya(x)) < 0.35), duduk = r.findIndex((x) => tegaknya(x) > 0.7 && x.pinggul[1] < tinggiBerdiri(a.u) * 0.72);
    return [
      [Math.abs(tegaknya(akhir)) < 0.35 && v.length > 0, "badan rebah di akhir"],
      [duduk >= 0 && duduk < rebah, "duduk dulu sebelum rebah, bukan diputar 90 derajat"],
      [rebah - duduk >= 15, "tubuh diturunkan bertahap"],
      [SISI.every((s) => akhir.pergelangan[s][1] < akhir.pinggul[1] + 0.3), "kaki ikut naik dan rebah"],
      [beda(r[0], akhir) > 0.3, "susunan sendi berubah dari berdiri"],
    ];
  },
  tidur: (r) => {
    const y = r.map((x) => x.dada[1]);
    return [[r.every((x) => Math.abs(tegaknya(x)) < 0.4), "tetap berbaring"], [Math.max(...y) - Math.min(...y) > 0.004 && Math.max(...y) - Math.min(...y) < 0.03, "dada naik turun karena bernapas"]];
  },
  terjatuh: (r, a) => {
    const tegak = r.map(tegaknya), akhir = tegak.findIndex((x) => x < 0.4), awal = tegak.slice(0, akhir).reduce((n, x, i) => (x > 0.95 ? i : n), 0);
    return [
      [akhir > 0 && akhir - awal >= 5, "jatuh melewati proses, bukan satu frame"],
      [Math.max(...r.map((x) => Math.max(x.tangan.kiri[1] - x.bahu.kiri[1], x.tangan.kanan[1] - x.bahu.kanan[1]))) > 0, "tangan refleks mencari pegangan"],
      [r[r.length - 1].pinggul[1] < tinggiBerdiri(a.u) * 0.45, "badan sampai di bawah"],
      [r.some((x) => x.telapak.kiri.p[1] > 0.1), "kaki terlempar karena momentum"],
    ];
  },
  bangkit: (r, a) => [
    [Math.abs(tegaknya(r[0])) < 0.5, "mulai dari posisi rebah"],
    [r.some((x, i) => i < r.length * 0.7 && SISI.some((s) => x.tangan[s][1] < a.u.rTangan + 0.03)), "tangan menopang di tanah"],
    [r.some((x) => lutut(x) < 1.6), "lutut ditekuk untuk mendorong"],
    [r[r.length - 1].pinggul[1] > tinggiBerdiri(a.u) * 0.95 && tegaknya(r[r.length - 1]) > 0.95, "berdiri tegak di akhir"],
  ],
  jongkok: (r, a) => [[r.some((x) => x.pinggul[1] < tinggiBerdiri(a.u) * 0.62 && lutut(x) < 1.5 && tegaknya(x) > 0.75), "pinggul turun dengan lutut menekuk penuh"], [r.every((x) => SISI.every((s) => x.telapak[s].tapak)), "kedua telapak tetap menapak"]],
  membungkuk: (r, a) => [[r.some((x) => tegaknya(x) < 0.5 && x.pinggul[1] > tinggiBerdiri(a.u) * 0.78), "badan menekuk dari pinggul, bukan jongkok"]],
  berlutut: (r, a) => [[r.some((x) => SISI.some((s) => x.lutut[s][1] < a.u.rKaki + 0.03) && tegaknya(x) > 0.85), "lutut menyentuh permukaan dengan badan tegak"]],
  merangkak: (r, a) => [
    [r.filter((x) => tegaknya(x) < 0.5 && SISI.some((s) => x.tangan[s][1] < a.u.rTangan + 0.02) && SISI.some((s) => x.lutut[s][1] < a.u.rKaki + 0.025)).length > r.length * 0.5, "bertumpu pada tangan dan lutut"],
    [jarak(r[0].pinggul, r[r.length - 1].pinggul) > 0.3, "berpindah karena rangkakan"],
    [new Set(r.flatMap((x) => SISI.filter((s) => x.tangan[s][1] > a.u.rTangan + 0.02))).size === 2, "tangan bergantian"],
  ],
};
export const AKSI_ADA = Object.keys(BUKTI);

/** Korelasi ayunan tangan kiri dengan kaki kiri; negatif berarti berlawanan. */
const silang = (r: Rangka[]) => {
  const a = r.map((x) => maju(x, x.tangan.kiri) - maju(x, x.tangan.kanan)), b = r.map((x) => maju(x, x.telapak.kiri.p) - maju(x, x.telapak.kanan.p));
  const n = Math.sqrt(a.reduce((s, x) => s + x * x, 0) * b.reduce((s, x) => s + x * x, 0));
  return n ? a.reduce((s, x, i) => s + x * b[i], 0) / n : 0;
};
const beda = (a: Rangka, b: Rangka) => { const [x, y] = [sendi(a), sendi(b)]; return Math.max(...x.map((v, i) => Math.abs(v - y[i]))); };

export const periksaAksi = (a: AdeganKontak): string[] => (a.aksi ?? []).flatMap(({ nama, dari, sampai }) => {
  const bukti = BUKTI[nama];
  if (!bukti) return [`aksi "${nama}" belum ada di pustaka; buat gerakannya, jangan diganti pose berdiri`];
  const r = Array.from({ length: sampai - dari + 1 }, (_, i) => a.rangka(dari + i)), salah = bukti(r, a).filter(([ok]) => !ok).map(([, n]) => `aksi "${nama}" (frame ${dari}-${sampai}) tidak terlihat: ${n}`);
  if (nama !== "tidur" && Math.max(...r.map((x) => beda(r[0], x))) < 0.25) salah.push(`aksi "${nama}" hanya menggeser atau memutar gambar utuh`);
  return salah;
});
