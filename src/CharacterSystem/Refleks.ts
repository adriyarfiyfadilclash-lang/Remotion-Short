// Gerak spontan: persiapan, puncak, pemulihan. Bunyinya berada di frame kontraksi tubuh, bukan ditempel terpisah.
import type { Sisi } from "./Anatomi";
import { acakBenih, BIASA, Keadaan, Kepribadian, KondisiAdegan } from "./Kondisi";
import type { TitikTubuh } from "./Tubuh";
import type { Wajah } from "./Wajah";

export type Pose = { condong: number; tunduk: number; bahuNaik: number; turun: number; mundur: number; miring: number };
type Bagian = Partial<Pose> & { wajah?: Partial<Wajah> };
type Resep = {
  /** Frame: [persiapan, jarak antarpuncak, tahan setelah puncak terakhir, pulih]. */ waktu: [number, number, number, number]; ulang?: number;
  /** Tarikan napas, hentakan otot, dan pose yang ditahan. */ tarik?: Bagian; hentak?: Bagian; tahan?: Bagian;
  tangan?: TitikTubuh; duaTangan?: boolean; /** Ayunan kecil tangan di tempatnya (meter) dan periodenya. */ gosok?: [number, number];
  bunyi?: string; /** Menghentikan aktivitas utama (0-1). */ jeda?: number; /** Menyela dialog. */ sela?: boolean; prioritas: number;
};
const TUTUP = { mataBuka: -1 }, BATUK: Resep = {
  waktu: [12, 15, 10, 14], tarik: { condong: -0.05, bahuNaik: 0.03, tunduk: -0.06, wajah: { mulutBuka: 0.35, alisDalam: 0.3 } }, hentak: { condong: 0.17, tunduk: 0.2, bahuNaik: 0.035, wajah: { ...TUTUP, mulutBuka: 0.6, pipi: 0.4 } },
  tahan: { condong: 0.07, wajah: { mataBuka: -0.35 } }, tangan: "mulut", bunyi: "batuk", jeda: 1, sela: true, prioritas: 8,
};
const besar = (b: Bagian | undefined, k: number): Bagian | undefined => b && (Object.fromEntries(Object.entries(b).map(([n, v]) => [n, typeof v === "number" ? v * k : v])) as Bagian);
const batuk = (ulang: number, kuat: number, o: Partial<Resep> = {}): Resep => ({ ...BATUK, ulang, tarik: besar(BATUK.tarik, kuat), hentak: besar(BATUK.hentak, kuat), tahan: besar(BATUK.tahan, kuat), ...o });
const BERSIN: Resep = {
  waktu: [22, 26, 10, 16], tarik: { condong: -0.1, tunduk: -0.22, bahuNaik: 0.045, wajah: { mataBuka: -0.75, mulutBuka: 0.4, alisNaik: 0.6, hidungKerut: 1 } }, hentak: { condong: 0.2, tunduk: 0.24, bahuNaik: 0.02, wajah: { ...TUTUP, mulutBuka: 0.8, hidungKerut: 1 } },
  tangan: "mulut", bunyi: "bersin", jeda: 1, sela: true, prioritas: 9,
};
const KAGET: Resep = { waktu: [2, 0, 14, 18], hentak: { bahuNaik: 0.03 }, tahan: { condong: -0.12, bahuNaik: 0.045, mundur: 0.03, tunduk: -0.08, wajah: { mataBuka: 0.35, alisNaik: 1, mulutBuka: 0.35 } }, bunyi: "terkesiap", jeda: 0.9, sela: true, prioritas: 10 };

export const REFLEKS: Record<string, Resep> = {
  "batuk/ringan": batuk(1, 0.7), "batuk/kering": batuk(2, 0.85), "batuk/berulang": batuk(4, 1), "batuk/debu": batuk(3, 1), "batuk/asap": batuk(4, 1.15), "batuk/tersedak": batuk(5, 1.35, { waktu: [7, 13, 14, 20] }),
  "batuk/sengaja": batuk(2, 0.6, { waktu: [9, 18, 8, 12], tahan: { wajah: { pupilX: 0.7 } }, jeda: 0.3 }), "batuk/menyela": batuk(1, 0.45, { jeda: 0 }),
  "bersin/kecil": { ...BERSIN, tarik: besar(BERSIN.tarik, 0.6), hentak: besar(BERSIN.hentak, 0.55) }, "bersin/keras": BERSIN, "bersin/tertahan": { ...BERSIN, tangan: "hidung", hentak: { condong: 0.08, tunduk: 0.12, bahuNaik: 0.05, wajah: { ...TUTUP, pipi: 1 } } }, "bersin/berulang": { ...BERSIN, ulang: 3 },
  "tawa/kecil": { waktu: [6, 7, 4, 10], ulang: 3, hentak: { bahuNaik: 0.018, tunduk: 0.04 }, tahan: { wajah: { mataBuka: -0.35, senyum: 0.8, mulutBuka: 0.25 } }, bunyi: "tawa", sela: true, prioritas: 6 },
  "tawa/ditahan": { waktu: [8, 6, 6, 12], ulang: 5, hentak: { bahuNaik: 0.02, condong: 0.02 }, tahan: { condong: 0.08, wajah: { mataBuka: -0.4, senyum: 0.5, mulutBuka: -1, pipi: 1, pupilX: 0.7 } }, tangan: "mulut", sela: true, prioritas: 6 },
  menguap: { waktu: [34, 0, 24, 26], tahan: { condong: -0.07, tunduk: -0.16, bahuNaik: 0.04, wajah: { mataBuka: -0.95, mulutBuka: 1, alisNaik: 0.5, airMata: 0.15 } }, tangan: "mulut", bunyi: "menguap", jeda: 0.6, sela: true, prioritas: 4 },
  "menghela-napas": { waktu: [16, 0, 4, 24], tahan: { bahuNaik: 0.04, condong: -0.05, wajah: { mulutBuka: 0.15 } }, hentak: { tunduk: 0.08, bahuNaik: -0.02 }, bunyi: "hela", sela: true, prioritas: 3 },
  "mengusap-keringat": { waktu: [12, 0, 12, 12], tahan: { condong: 0.05, tunduk: 0.08, bahuNaik: 0.012, wajah: { mataBuka: -0.4 } }, tangan: "pelipis", gosok: [0.03, 10], prioritas: 3 },
  "mengusap-mata": { waktu: [12, 0, 20, 12], tahan: { wajah: { mataBuka: -0.9 } }, tangan: "mata", gosok: [0.02, 9], prioritas: 3 },
  "mengusap-hidung": { waktu: [11, 0, 10, 12], tangan: "hidung", gosok: [0.015, 8], prioritas: 2 },
  "menggaruk-kepala": { waktu: [12, 0, 22, 13], tahan: { miring: 0.04, wajah: { alisDalam: -0.4, pupilY: 0.5 } }, tangan: "ubun", gosok: [0.03, 6], bunyi: "garuk", prioritas: 3 },
  "menggaruk-lengan": { waktu: [11, 0, 24, 12], tahan: { tunduk: 0.1, wajah: { pupilX: -0.6, pupilY: -0.6, alisDalam: -0.5 } }, tangan: "lengan-lawan", gosok: [0.03, 6], bunyi: "garuk", prioritas: 3 },
  "menggaruk-perut": { waktu: [11, 0, 24, 12], tahan: { tunduk: 0.12, wajah: { pupilY: -0.8 } }, tangan: "perut", gosok: [0.03, 6], bunyi: "garuk", prioritas: 3 },
  "mengusap-tengkuk": { waktu: [18, 0, 22, 14], tahan: { tunduk: 0.12, wajah: { pupilX: 0.6 } }, tangan: "tengkuk", gosok: [0.02, 12], prioritas: 3 },
  mengipas: { waktu: [12, 0, 46, 12], tahan: { tunduk: -0.05, wajah: { mataBuka: -0.35, mulutBuka: 0.2 } }, tangan: "depan-wajah", gosok: [0.06, 9], prioritas: 3 },
  "meregangkan-pinggang": { waktu: [26, 0, 24, 24], tahan: { condong: -0.2, bahuNaik: 0.03, tunduk: -0.1, wajah: { mataBuka: -0.8 } }, tangan: "pinggang", duaTangan: true, jeda: 1, prioritas: 3 },
  menelan: { waktu: [6, 0, 2, 8], hentak: { tunduk: 0.07, bahuNaik: 0.012 }, tahan: { wajah: { mulutBuka: -1 } }, bunyi: "telan", sela: true, prioritas: 2 },
  berdeham: { waktu: [6, 9, 2, 8], ulang: 2, hentak: { tunduk: 0.06, condong: 0.03, bahuNaik: 0.01 }, tahan: { wajah: { mulutBuka: -1 } }, bunyi: "deham", sela: true, prioritas: 4 },
  cegukan: { waktu: [3, 0, 2, 9], hentak: { bahuNaik: 0.045, tunduk: -0.09, condong: -0.03, wajah: { mataBuka: 0.25, mulutBuka: 0.3 } }, bunyi: "cegukan", sela: true, prioritas: 5 },
  mengendus: { waktu: [5, 7, 2, 7], ulang: 2, hentak: { bahuNaik: 0.018, tunduk: -0.05, wajah: { hidungKerut: 0.8 } }, bunyi: "endus", sela: true, prioritas: 2 },
  menggigil: { waktu: [4, 4, 2, 8], ulang: 7, hentak: { bahuNaik: 0.014, tunduk: 0.025, condong: 0.012 }, tahan: { bahuNaik: 0.03, wajah: { bibirGetar: 1 } }, prioritas: 3 },
  terangguk: { waktu: [52, 0, 3, 16], tahan: { tunduk: 0.5, condong: 0.1, bahuNaik: -0.02, wajah: { mataBuka: -1 } }, prioritas: 4, jeda: 0.7 },
  "menutup-hidung": { waktu: [10, 0, 34, 12], tahan: { condong: -0.06, wajah: { hidungKerut: 1, alisDalam: -0.7, mataBuka: -0.4 } }, tangan: "hidung", prioritas: 5 },
  "menutup-telinga": { waktu: [9, 0, 34, 13], tahan: { condong: 0.1, bahuNaik: 0.03, wajah: { ...TUTUP, alisDalam: -0.8 } }, tangan: "telinga", duaTangan: true, jeda: 1, prioritas: 7 },
  silau: { waktu: [10, 0, 30, 12], tahan: { tunduk: 0.12, wajah: { mataBuka: -0.75, alisDalam: -0.6 } }, tangan: "depan-wajah", prioritas: 5 },
  "kaget/suara": KAGET, "kaget/sentuhan": { ...KAGET, tahan: { ...KAGET.tahan, miring: 0.08 } }, "kaget/benda": { ...KAGET, waktu: [2, 0, 16, 20], tahan: { ...KAGET.tahan, condong: -0.2 }, tangan: "depan-wajah", duaTangan: true },
  "kaget/orang": { ...KAGET, tahan: { ...KAGET.tahan, condong: -0.15 } }, "kaget/kabar": { ...KAGET, waktu: [8, 0, 34, 24], tahan: { condong: -0.04, bahuNaik: 0.02, wajah: { mataBuka: 0.35, alisNaik: 1, mulutBuka: 0.5 } }, tangan: "mulut" },
};
export type Refleks = { jenis: string; f: number; /** Penyebab; refleks tanpa sebab ditolak. */ sebab: string; kuat?: number; sisi?: Sisi };

const h = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
export const lamaRefleks = (jenis: string) => { const r = REFLEKS[jenis]; if (!r) throw new Error(`Refleks "${jenis}" belum ada; buat gerakannya, jangan hanya memutar bunyinya`); const [a, j, t, p] = r.waktu; return a + j * ((r.ulang ?? 1) - 1) + t + p; };
export const puncakRefleks = (x: Refleks) => { lamaRefleks(x.jenis); const r = REFLEKS[x.jenis]; return Array.from({ length: r.ulang ?? 1 }, (_, i) => x.f + r.waktu[0] + i * r.waktu[1]); };

/** Keadaan satu refleks di frame f. */
export const bacaRefleks = (x: Refleks, f: number, gaya = 1) => {
  const r = REFLEKS[x.jenis], total = lamaRefleks(x.jenis), t = f - x.f;
  if (t <= 0 || t >= total) return null;
  const [siap, jarakUlang, , pulih] = r.waktu, k = (x.kuat ?? 1) * gaya, tahan = Math.min(h(t / siap), h((total - t) / pulih));
  let hentak = 0, tarik = 0;
  for (let i = 0; i < (r.ulang ?? 1); i++) {
    const p = siap + i * jarakUlang, d = t - p, ke = i ? jarakUlang * 0.45 : siap;
    // Kontraksi mulai tepat di frame bunyi, memuncak 3 frame kemudian; ulangan berikutnya sedikit melemah
    hentak = Math.max(hentak, (1 - 0.1 * i) * (d < -1 ? 0 : d < 3 ? h((d + 1) / 4) : h(1 - (d - 3) / 10)));
    if (d < 3 && d > -ke) tarik = Math.max(tarik, (i ? 0.6 : 1) * (d < -1 ? h((d + ke) / (ke - 1)) : h((3 - d) / 4)));
  }
  const pose: Pose = { condong: 0, tunduk: 0, bahuNaik: 0, turun: 0, mundur: 0, miring: 0 }, wajah: Partial<Wajah> = {};
  for (const [b, w] of [[r.tarik, tarik], [r.hentak, hentak], [r.tahan, tahan]] as [Bagian | undefined, number][]) if (b && w) {
    for (const n of Object.keys(pose) as (keyof Pose)[]) pose[n] += (b[n] ?? 0) * w * k;
    for (const [n, v] of Object.entries(b.wajah ?? {}) as [keyof Wajah, number][]) wajah[n] = (wajah[n] ?? 0) + v * w;
  }
  const naik = Math.max(8, siap - 2), genggam = r.tangan ? Math.min(h(t / naik), h((total - t) / Math.max(12, pulih))) : 0;
  return { resep: r, pose, wajah, hentak, tarik, genggam, gosok: r.gosok ? r.gosok[0] * genggam * Math.sin((2 * Math.PI * t) / r.gosok[1]) : 0, jeda: (r.jeda ?? 0) * Math.min(h(t / Math.max(8, siap)), h((total - t) / Math.max(12, pulih))) };
};

/** Refleks yang lahir dari kondisi, dengan jeda berbenih. Tidak ada kondisi, tidak ada refleks. */
const DARI: [jenis: string, syarat: (k: Keadaan, t: Kepribadian) => number, detik: number][] = [
  ["terangguk", (k) => k.kantuk - 0.6, 5], ["menguap", (k) => k.kantuk - 0.3, 6], ["mengusap-mata", (k) => k.kantuk - 0.4, 7],
  ["menggigil", (k) => k.dingin - 0.4, 2.5], ["mengipas", (k) => k.panas - 0.45, 6], ["mengusap-keringat", (k) => k.keringat - 0.35, 5],
  ["mengusap-tengkuk", (k, t) => (t.kebiasaanGugup === "tengkuk" ? k.cemas - 0.35 : -1), 5], ["menelan", (k) => Math.max(k.cemas, k.lapar, k.haus, k.mual) - 0.4, 4],
  ["menghela-napas", (k) => Math.max(k.lelah, k.sedih) - 0.3, 6], ["mengusap-mata", (k) => k.airMata - 0.4, 5],
];
export const refleksKondisi = (kondisi: KondisiAdegan, o: { tokoh?: Kepribadian; tambahan?: Refleks[]; tenang?: (f: number) => boolean } = {}): Refleks[] => {
  const t = o.tokoh ?? BIASA, isi = [...(o.tambahan ?? [])], jeda = 18;
  const bebas = (a: number, b: number) => isi.every((x) => b + jeda < x.f || a > x.f + lamaRefleks(x.jenis) + jeda);
  DARI.forEach(([jenis, syarat, detik], n) => {
    let berikut = 0;
    for (let f = 0; f <= kondisi.total; f++) {
      const s = syarat(kondisi.di(f), t);
      if (s <= 0) { berikut = Math.max(berikut, f + 10); continue; }
      const akhir = f + lamaRefleks(jenis);
      if (f < berikut || akhir > kondisi.total || !bebas(f, akhir) || o.tenang?.(f) === false || o.tenang?.(akhir) === false) continue;
      isi.push({ jenis, f, sebab: `kondisi: ${jenis}`, kuat: Math.min(1, 0.75 + s) });
      berikut = akhir + Math.round(detik * 30 * (0.7 + 0.8 * acakBenih(`${t.nama}${jenis}${n}${f}`)));
    }
  });
  return isi.sort((a, b) => a.f - b.f);
};

/** Dialog berhenti selama refleks yang menyela, lalu kalimatnya dilanjutkan dari kata yang terputus. */
export const potongDialog = (d: { f: number; durasi: number }, refleks: Refleks[]) => {
  const hasil: { f: number; durasi: number; dari: number }[] = [];
  let f = d.f, dari = 0;
  for (const x of refleks.filter((r) => REFLEKS[r.jenis].sela).sort((a, b) => a.f - b.f)) {
    const akhir = x.f + lamaRefleks(x.jenis) - Math.round(REFLEKS[x.jenis].waktu[3] / 2);
    if (akhir <= f || x.f >= f + d.durasi - dari) continue;
    const n = Math.max(0, x.f - f);
    if (n) hasil.push({ f, durasi: n, dari });
    dari += n; f = akhir;
  }
  hasil.push({ f, durasi: d.durasi - dari, dari });
  return hasil;
};
