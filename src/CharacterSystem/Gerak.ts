// Gerak dari pose kunci: setiap bagian tubuh punya jalurnya sendiri, tidak ada gambar utuh yang digeser.
import { depan, kiri, Sisi, SISI, tambah, campur, Ukuran, V3 } from "./Anatomi";
import { Rangka, Sasaran, susunRangka } from "./Rangka";

export type Kunci<T> = [f: number, nilai: T][];

/** Halus tanpa melewati nilai kunci, jadi telapak yang terkunci tetap diam. */
const mulus1 = (k: Kunci<number>) => {
  const n = k.length, h = k.slice(1).map((x, i) => x[0] - k[i][0]), d = h.map((x, i) => (k[i + 1][1] - k[i][1]) / x);
  if (h.some((x) => !(x > 0))) throw new Error("Pose kunci harus berurutan menurut frame");
  const m = k.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (f: number) => {
    if (f <= k[0][0]) return k[0][1];
    if (f >= k[n - 1][0]) return k[n - 1][1];
    const i = k.findIndex((x) => x[0] > f) - 1, t = (f - k[i][0]) / h[i], a = t * t, b = a * t;
    return (2 * b - 3 * a + 1) * k[i][1] + (b - 2 * a + t) * h[i] * m[i] + (3 * a - 2 * b) * k[i + 1][1] + (b - a) * h[i] * m[i + 1];
  };
};
export const mulus = <T extends number | V3>(k: Kunci<T>): ((f: number) => T) => {
  if (typeof k[0][1] === "number") return mulus1(k as Kunci<number>) as (f: number) => T;
  const s = [0, 1, 2].map((i) => mulus1((k as Kunci<V3>).map(([f, v]) => [f, v[i]])));
  return (f) => s.map((g) => g(f)) as unknown as T;
};

export type Trek = {
  pinggul: (f: number) => V3; arah?: (f: number) => number;
  condong?: (f: number) => number; miring?: (f: number) => number; tunduk?: (f: number) => number; putarBahu?: (f: number) => number; putarPinggul?: (f: number) => number;
  /** Letak telapak tangan dari bahu: [keluar, atas, depan]. */ tangan: Record<Sisi, (f: number) => V3>;
  /** Tangan menopang di titik dunia; b 0-1. */ topang?: Partial<Record<Sisi, { p: (f: number) => V3; b: (f: number) => number }>>;
  kaki: Record<Sisi, (f: number) => V3>;
};
export const SANTAI: V3 = [0.05, -0.39, 0.05];

export const rangkaDariTrek = (u: Ukuran, t: Trek, tanah: (x: number, z: number) => number = () => 0) => (f: number): Rangka => {
  const kaki = Object.fromEntries(SISI.map((s) => { const p = t.kaki[s](f); return [s, { p, tapak: Math.abs(p[1] - tanah(p[0], p[2])) < 0.003 }]; })) as Sasaran["kaki"];
  const dasar: Sasaran = { pinggul: t.pinggul(f), arah: t.arah?.(f) ?? 0, condong: t.condong?.(f), miring: t.miring?.(f), tunduk: t.tunduk?.(f), putarBahu: t.putarBahu?.(f), putarPinggul: t.putarPinggul?.(f), kaki };
  const r = susunRangka(u, dasar), a = dasar.arah;
  return susunRangka(u, { ...dasar, tangan: Object.fromEntries(SISI.map((s) => {
    const [k, y, d] = t.tangan[s](f), bebas = tambah(tambah(tambah(r.bahu[s], kiri(a), (s === "kiri" ? 1 : -1) * k), [0, y, 0]), depan(a), d), o = t.topang?.[s];
    return [s, { ke: o ? campur(bebas, o.p(f), o.b(f)) : bebas, b: 1 }];
  })) });
};
