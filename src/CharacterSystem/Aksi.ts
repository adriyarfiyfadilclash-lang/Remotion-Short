// Pustaka aksi. Setiap aksi punya mekanisme tubuhnya sendiri; hasilnya dibuktikan oleh BuktiAksi.ts.
import { depan, kiri, Sisi, SISI, tambah, tinggiBerdiri, titikKali, kurang, Ukuran, V3 } from "./Anatomi";
import { Akar, langkah } from "./Langkah";
import { mulus, SANTAI, Trek } from "./Gerak";
import { Rangka, susunRangka, tinggiPinggul } from "./Rangka";

export const G = 9.8;

/** Emosi mengubah seluruh tubuh: laju, ayunan, tegaknya badan, kepala, dan bahu. */
export const EMOSI = {
  netral: { laju: 1, ayun: 1, condong: 0.03, tunduk: 0, langkah: 7, gelisah: 0 },
  senang: { laju: 1.15, ayun: 1.5, condong: 0, tunduk: -0.08, langkah: 6, gelisah: 0 },
  sedih: { laju: 0.6, ayun: 0.35, condong: 0.16, tunduk: 0.32, langkah: 10, gelisah: 0 },
  marah: { laju: 1.3, ayun: 1.25, condong: 0.16, tunduk: 0.08, langkah: 6, gelisah: 0 },
  takut: { laju: 0.55, ayun: 0.25, condong: 0.14, tunduk: 0.14, langkah: 9, gelisah: 0.5 },
  panik: { laju: 1.4, ayun: 1.6, condong: 0.12, tunduk: 0, langkah: 5, gelisah: 1 },
  malu: { laju: 0.75, ayun: 0.4, condong: 0.08, tunduk: 0.35, langkah: 8, gelisah: 0 },
  lelah: { laju: 0.55, ayun: 0.55, condong: 0.24, tunduk: 0.25, langkah: 11, gelisah: 0 },
  bingung: { laju: 0.7, ayun: 0.6, condong: 0, tunduk: 0.05, langkah: 8, gelisah: 0.4 },
  "percaya diri": { laju: 1, ayun: 1.2, condong: -0.04, tunduk: -0.06, langkah: 7, gelisah: 0 },
  gugup: { laju: 0.9, ayun: 0.4, condong: 0.06, tunduk: 0.1, langkah: 6, gelisah: 1 },
  mengantuk: { laju: 0.5, ayun: 0.5, condong: 0.12, tunduk: 0.3, langkah: 11, gelisah: 0 },
};
export type Emosi = keyof typeof EMOSI;

/** Jarak tempuh dengan awalan dan perlambatan. */
export const melaju = (dari: number, sampai: number, laju: number, ramp = 14) => (f: number) => {
  const n = sampai - dari, t = Math.max(0, Math.min(n, f - dari)), v = laju / 30, r = Math.min(ramp, n / 2);
  const s = (x: number) => (x < r ? (v * x * x) / (2 * r) : v * (x - r / 2));
  return t <= n - r ? s(t) : s(n - r) + v * r / 2 - (v * (n - t) ** 2) / (2 * r);
};

/** Lengan mengayun berlawanan dengan kaki; bahu dan pinggul berputar berlawanan. */
const ayunan = (u: Ukuran, pusat: V3, arah: number, kaki: Record<Sisi, V3>) => {
  const m = depan(arah), d = Object.fromEntries(SISI.map((s) => [s, titikKali(kurang(kaki[s], pusat), m)])) as Record<Sisi, number>;
  return Math.max(-1, Math.min(1, (d.kiri - d.kanan) / (0.55 * (u.paha + u.betis))));
};

export const berjalan = (o: { u: Ukuran; total: number; akar: (f: number) => Akar; tanah?: (x: number, z: number) => number; emosi?: Emosi; ayun?: (s: Sisi, f: number) => number }) => {
  const { u, total, akar, tanah } = o, e = EMOSI[o.emosi ?? "netral"], kaki = langkah({ u, total, akar, tanah, ayun: o.ayun ?? e.langkah });
  return (f: number): Rangka => {
    const a = akar(f), k = kaki(f), w = ayunan(u, [a.x, 0, a.z], a.arah, { kiri: k.kiri.p, kanan: k.kanan.p });
    const g = e.gelisah * 0.03 * Math.sin(f * 0.9), y = tinggiPinggul(u, a.x, a.z, a.arah, k);
    const berat = k.kiri.tapak === k.kanan.tapak ? 0 : k.kiri.tapak ? 1 : -1;
    const s = { pinggul: tambah([a.x, y, a.z], kiri(a.arah), 0.008 * berat) as V3, arah: a.arah, condong: e.condong, tunduk: e.tunduk + g, putarBahu: 0.22 * w * Math.min(1.3, e.ayun), putarPinggul: -0.12 * w, kaki: k };
    const r = susunRangka(u, s);
    return susunRangka(u, { ...s, tangan: Object.fromEntries(SISI.map((q) => {
      const m = q === "kiri" ? 1 : -1, maju = -m * w * 0.2 * e.ayun;
      return [q, { ke: tambah(tambah(tambah(r.bahu[q], kiri(a.arah), m * SANTAI[0]), [0, SANTAI[1] + 0.05 * Math.abs(maju) / 0.2 + Math.abs(g), 0]), depan(a.arah), SANTAI[2] + maju + g), b: 1 }];
    })) });
  };
};

/** Lari: tolakan bergantian dengan saat kedua kaki di udara. `s(f)` jarak tempuh lurus menurut `arah`. */
export const berlari = (o: { u: Ukuran; asal: V3; arah: number; dari: number; sampai: number; laju?: number; periode?: number; tapak?: number }) => {
  const { u, asal, arah, dari, sampai, laju = 1.8, periode = 14, tapak = 4 } = o, s = melaju(dari, sampai - 10, laju), paruh = periode / 2, m = depan(arah);
  const sisiPos = (q: Sisi, jarak: number): V3 => tambah(tambah([asal[0], 0, asal[2]], m, jarak), kiri(arah), (q === "kiri" ? 1 : -1) * u.pinggul);
  const pijak = (q: Sisi) => {
    const k: { a: number; b: number; p: V3 }[] = [{ a: -1e6, b: dari + (q === "kiri" ? 0 : paruh), p: sisiPos(q, 0) }];
    for (let t = k[0].b + periode - tapak; t < sampai - 4; t += periode) k.push({ a: t, b: t + tapak, p: sisiPos(q, s(t + tapak / 2)) });
    k[k.length - 1].b = 1e6; k[k.length - 1].p = sisiPos(q, s(sampai));
    return (f: number): V3 => {
      const i = k.findIndex((x) => f <= x.b);
      if (f >= k[i].a) return k[i].p;
      const A = k[i - 1], t = (f - A.b) / (k[i].a - A.b), kuat = Math.min(1, (k[i].p[0] - A.p[0]) ** 2 + (k[i].p[2] - A.p[2]) ** 2 + 0.3);
      const p = tambah(A.p, kurang(k[i].p, A.p), t * t * (3 - 2 * t));
      return [p[0], 0.2 * kuat * Math.sin(Math.PI * t) ** 0.8, p[2]];
    };
  };
  const kaki = { kiri: pijak("kiri"), kanan: pijak("kanan") }, giat = mulus<number>([[dari - 6, 0], [dari + 10, 1], [sampai - 16, 1], [sampai + 4, 0]]);
  return (f: number): Rangka => {
    const g = giat(f), p = tambah([asal[0], 0, asal[2]], m, s(f)), k = { kiri: { p: kaki.kiri(f), tapak: false }, kanan: { p: kaki.kanan(f), tapak: false } };
    for (const q of SISI) k[q].tapak = k[q].p[1] < 0.003;
    const w = ayunan(u, p, arah, { kiri: k.kiri.p, kanan: k.kanan.p });
    const fase = ((f - dari) % paruh) / paruh, y = Math.min(tinggiBerdiri(u) * (1 - 0.05 * g) + 0.018 * g * Math.cos(2 * Math.PI * (fase - 0.21)), ...SISI.filter((q) => k[q].tapak).map((q) => { const h = tambah(p, kiri(arah), (q === "kiri" ? 1 : -1) * u.pinggul), d = Math.hypot(h[0] - k[q].p[0], h[2] - k[q].p[2]); return u.pergelangan + Math.sqrt(Math.max(0, ((u.paha + u.betis) * 0.99) ** 2 - d * d)); }));
    const badan = { pinggul: [p[0], y, p[2]] as V3, arah, condong: 0.03 + 0.24 * g, tunduk: -0.12 * g, putarBahu: 0.35 * w * g, putarPinggul: -0.15 * w * g, kaki: k }, r = susunRangka(u, badan);
    return susunRangka(u, { ...badan, tangan: Object.fromEntries(SISI.map((q) => {
      const n = q === "kiri" ? 1 : -1, d = -n * w;
      // Siku menekuk; tangan depan naik ke dada, tangan belakang di samping pinggang
      return [q, { ke: tambah(tambah(tambah(r.bahu[q], kiri(arah), n * 0.05), [0, SANTAI[1] + g * (0.18 + 0.1 * d), 0]), depan(arah), SANTAI[2] + g * (0.05 + 0.2 * d)), b: 1 }];
    })) });
  };
};

/** Lompat: jongkok, tolakan, lintasan gravitasi, kaki menekuk di udara, lalu lutut meredam. */
export const melompat = (o: { u: Ukuran; dari: V3; ke: V3; arah: number; mulai: number; udara?: number; siap?: number; tekuk?: number }) => {
  const { u, dari, ke, arah, mulai, udara = 15, siap = 14, tekuk = 0.16 } = o, D = 5, d = udara / 30, td = D / 30;
  const lepas = mulai + siap + D, darat = lepas + udara, naik = ke[1] - dari[1], berdiri = tinggiBerdiri(u);
  const vh = kurang([ke[0], 0, ke[2]], [dari[0], 0, dari[2]]).map((x) => x / (d + td)) as V3, geser = (Math.hypot(...vh) * td) / 2;
  const y0 = Math.min(berdiri, u.pergelangan + Math.sqrt(((u.paha + u.betis) * 0.985) ** 2 - geser ** 2));
  const v0 = naik / d + (G * d) / 2, v1 = v0 - G * d, dalam = [(v0 * td) / 2, Math.min(0.24, (-v1 * td) / 2)];
  const pinggul = (f: number): V3 => {
    const datar = (t: number): V3 => tambah([dari[0], 0, dari[2]], vh, t);
    if (f <= mulai) return [dari[0], dari[1] + berdiri, dari[2]];
    if (f <= mulai + siap) return [dari[0], dari[1] + mulus<number>([[mulai, berdiri], [mulai + siap, y0 - dalam[0]]])(f), dari[2]];
    if (f <= lepas) { const t = (f - mulai - siap) / D, p = datar((td / 2) * t * t); return [p[0], dari[1] + y0 - dalam[0] * (1 - t * t), p[2]]; }
    if (f <= darat) { const t = (f - lepas) / 30, p = datar(td / 2 + t); return [p[0], dari[1] + y0 + v0 * t - (G * t * t) / 2, p[2]]; }
    const t = Math.min(1, (f - darat) / D), p = datar(td / 2 + d + (td / 2) * (1 - (1 - t) ** 2));
    return [p[0], ke[1] + (f <= darat + D ? y0 - dalam[1] * (1 - (1 - t) ** 2) : mulus<number>([[darat + D, y0 - dalam[1]], [darat + D + 5, y0 - dalam[1] * 0.75], [darat + D + 18, berdiri]])(f)), p[2]];
  };
  const kaki = (q: Sisi) => (f: number): V3 => {
    const n = (q === "kiri" ? 1 : -1) * u.pinggul, A = tambah(dari, kiri(arah), n), B = tambah(ke, kiri(arah), n);
    if (f <= lepas) return A;
    if (f >= darat) return B;
    const t = (f - lepas) / udara, h = pinggul(f), a = kurang(A, pinggul(lepas)), b = kurang(B, pinggul(darat)), l = tambah(a, kurang(b, a), t * t * (3 - 2 * t));
    return tambah(tambah(h, l), [0, tekuk * Math.sin(Math.PI * t), 0]);
  };
  const K = (a: V3, b: V3, c: V3, e: V3, g: V3) => mulus<V3>([[mulai, SANTAI], [mulai + siap, a], [lepas, b], [lepas + udara * 0.45, c], [darat, e], [darat + D, g], [darat + D + 20, SANTAI]]);
  const tangan = K([0.08, -0.26, -0.28], [0.1, 0.1, 0.36], [0.16, 0.32, 0.16], [0.24, -0.02, 0.3], [0.2, -0.26, 0.2]);
  const trek: Trek = {
    pinggul, arah: () => arah, tangan: { kiri: tangan, kanan: tangan }, kaki: { kiri: kaki("kiri"), kanan: kaki("kanan") },
    condong: mulus<number>([[mulai, 0.02], [mulai + siap, 0.5], [lepas, 0.08], [lepas + udara * 0.5, 0.05], [darat, 0.14], [darat + D, 0.42], [darat + D + 20, 0.02]]),
    tunduk: mulus<number>([[mulai - 8, 0], [mulai + siap, -0.3], [lepas, -0.2], [darat - 4, 0.15], [darat + D, -0.1], [darat + D + 20, 0]]),
  };
  return { trek, lepas, darat, selesai: darat + D + 20 };
};
