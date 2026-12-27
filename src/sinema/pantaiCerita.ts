// "Kenapa Pantai Paling Tenang Malah Ditutup": semua waktu, gerak, kamera, bebek, dan tali. Dibaca gambar (KlipPantai), suara (pantaiSuara), dan teks (PantaiAkhir).
// Fakta arus balik: NOAA/NWS, Surf Life Saving, UGM, BMKG lewat Antara (lihat docs/naskah/pantai.md).
import type { V3 } from "../AudioSystem";
import naskah from "./pantaiNaskah.json";
import bicara from "./pantaiBicara.json";
import kata from "./pantaiKata.json";
import { mukaLaut, tinggiPasir } from "./pantaiTempat";
import type { Jari, Pose, Siapa, Titik } from "./TokohPantai";

export type Orang = { siapa: Siapa; pos: V3; s: Pose };
export type KameraP = { dari: V3; ke: V3; fov: number; fokus: number };
export type Panah = { titik: [number, number][]; warna: string; lebar: number; maju: number };
export type Shot = {
  id: string; /** [id ucapan, jeda sebelum ucapan]. */ ucap: [string, number][]; /** Frame setelah ucapan terakhir; negatif berarti ucapannya berlanjut ke gambar berikutnya. */ sisa: number; min?: number;
  kamera: [V3, V3, V3, V3, number]; orang: (g: number, n: number, t: (id: string) => number) => Orang[];
  bebek?: (g: number, n: number) => { pos: V3; rot: V3 } | null; tali?: (g: number) => number; tembus?: (g: number) => number; panah?: (g: number, n: number) => Panah[];
};
const FPS = 30, jepit = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const halus = (a: number, b: number, x: number) => { const t = jepit((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const campur = (a: number, b: number, p: number) => a + (b - a) * p;
const pegas = (g: number, g0: number, hz: number, redam: number) => { const t = (g - g0) / FPS; return t < 0 ? 0 : Math.exp(-redam * t) * Math.sin(2 * Math.PI * hz * t); };
/** Kunci gerak: [frame tiba, nilai, lama berpindah]. */
const kunci = (g: number, k: [number, number, number?][]) => k.reduce((v, [f, x, l = 7]) => campur(v, x, halus(f - l, f, g)), k[0][1]);
const UCAP = Object.fromEntries(naskah.baris.map((b) => [b.id, { siapa: b.siapa as Siapa | "narator", n: Math.ceil(b.detik * FPS) }]));

/** Bukaan mulut: keras suaranya, lalu menutup di huruf M, B, P. */
const mulut = (id: string, g: number) => {
  const m = (bicara as Record<string, number[]>)[id], w = (kata as unknown as Record<string, [string, number][]>)[id], t = g / FPS;
  if (g < 0 || g >= m.length) return 0;
  let v = 0.18 + 0.72 * m[Math.floor(g)]; if (m[Math.floor(g)] === 0) v = 0.05;
  const i = w.reduce((a, x, k) => (x[1] <= t ? k : a), 0), akhir = i < w.length - 1 ? w[i + 1][1] : m.length / FPS, h = w[i][0].toLowerCase().replace(/[^a-z]/g, "");
  const lama = Math.min(akhir - w[i][1], h.length * 0.09), c = h[Math.min(h.length - 1, Math.floor(((t - w[i][1]) / lama) * h.length))];
  if (t - w[i][1] <= lama) { if ("mbp".includes(c)) v = 0; else if (c === "a") v = Math.min(1, v * 1.2); else if ("iuo".includes(c)) v *= 0.75; }
  return v;
};
export const u01 = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

type Ubah = Partial<Omit<Pose, "kaki" | "tangan" | "jari">> & { kaki?: [Titik, Titik]; tangan?: [Titik, Titik]; jari?: [Jari, Jari]; ucap?: [string, number][] };
const DIAM: [Titik, Titik] = [[-0.3, 0.66], [0.3, 0.66]];
const BENIH: Record<Siapa, number> = { mila: 3, lala: 17, damar: 41, perenang: 77 };
/** Tubuh yang selalu hidup: napas, kedip, angin, dan gerak kecil saat bicara; `o` menimpa sisanya. */
const pose = (siapa: Siapa, g: number, o: Ubah): Pose => {
  const b = BENIH[siapa], napas = Math.sin((g + b * 5) / (siapa === "lala" ? 7 : 10)), jeda = 74 + b, r = (g + b * 7) % jeda, kedip = r < 4 ? [0.55, 0.05, 0.05, 0.6][Math.floor(r)] : 1;
  let m = o.mulut ?? 0, tekan = 0;
  for (const [id, f] of o.ucap ?? []) if (UCAP[id].siapa === siapa && g >= f && g < f + UCAP[id].n) { m = Math.max(m * 0.4, mulut(id, g - f)); const e = (bicara as Record<string, number[]>)[id]; for (let i = 0; i < 6; i++) tekan += (e[Math.floor(g - f) - i] ?? 0) / 6; }
  const T = o.tangan ?? DIAM, goyang = 0.012 * napas;
  return {
    condong: (o.condong ?? 0) + 0.008 * napas, naik: (o.naik ?? 0) + 0.006 * napas + 0.012 * tekan, kaki: o.kaki ?? [[-0.13, 0], [0.13, 0]],
    tangan: T.map(([x, y], i) => [x + (i ? 1 : -1) * goyang * 0.5, y + goyang + 0.03 * tekan]) as [Titik, Titik], jari: o.jari ?? ["genggam", "genggam"],
    kepala: [(o.kepala ?? [0, 0])[0], (o.kepala ?? [0, 0])[1] + 0.22 * tekan - 0.05], mata: o.mata ?? o.kepala ?? [0, 0], belakang: o.belakang ?? 0, miring: (o.miring ?? 0) + 0.02 * Math.sin(g / 19 + b) + 0.03 * tekan * Math.sin(g / 6),
    buka: (o.buka ?? 1) * kedip, alis: (o.alis ?? 0) + 0.35 * tekan, alisMiring: o.alisMiring ?? 0, senyum: o.senyum ?? 0.25, mulut: m, kaget: o.kaget ?? 0, keringat: o.keringat ?? 0, angin: 0.035 * Math.sin(g / 8 + b) + 0.02 * Math.sin(g / 3.7 + b * 2) + (o.angin ?? 0.03),
  };
};
/** Berjalan dari a ke b: telapak yang menapak diam di tanah, badan yang melewatinya. `layar` = arah kanan layar di dunia. */
const jalan = (g: number, g0: number, g1: number, a: Titik, b: Titik, u: number, langkah: number, layar: Titik = [1, 0], lari = 0) => {
  const t = jepit((g - g0) / (g1 - g0)), r = 0.16, p = t < r ? (t * t) / (2 * r * (1 - r)) : t > 1 - r ? 1 - ((1 - t) ** 2) / (2 * r * (1 - r)) : (t - r / 2) / (1 - r);
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / (2 * langkah))), P = L / (2 * n), sx = (dx * layar[0] + dz * layar[1]) / L;
  const jarak = t > 0 && t < 1 ? 1 : 0, kaki = [0, 0.5].map((q, i) => { const h = (0.25 + p * n + q) % 1, tapak = h < 0.5, s = tapak ? 0.5 - h * 2 : -0.5 + (1 - Math.cos((h - 0.5) * 2 * Math.PI)) / 2, ang = tapak ? 0 : Math.sin((h - 0.5) * 2 * Math.PI) * (0.11 + 0.1 * lari) * jarak; return [(i ? 0.13 : -0.13) * (1 - 0.55 * Math.abs(sx) * jarak * Math.min(1, 6 * t * (1 - t) * 4)) + (jarak ? (s * P * sx) / u : 0), ang] as Titik; }) as [Titik, Titik];
  const ayun = Math.sin((0.25 + p * n) * 2 * Math.PI) * jarak;
  return { x: a[0] + dx * p, z: a[1] + dz * p, kaki, naik: -0.02 * jarak * (1 + lari) * Math.abs(Math.cos((0.25 + p * n) * 2 * Math.PI)), ayun: ayun * sx, bergerak: jarak * Math.min(1, 6 * t * (1 - t)), arah: Math.sign(sx) };
};
const di = (x: number, z: number, y = 0): V3 => [x, tinggiPasir(x, z) + y, z];
const orang = (siapa: Siapa, g: number, x: number, z: number, o: Ubah): Orang => ({ siapa, pos: di(x, z), s: pose(siapa, g, o) });

const uM = 0.96, uL = 0.64, uD = 1.04;
// Bebek hanyut: makin cepat, mengikuti arus celah
export const zBebek = (t: number) => (t < 0 ? -0.45 : -0.45 - 0.12 * t - 0.17 * t * t);
const apung = (x: number, z: number, t: number, putar = 0): { pos: V3; rot: V3 } => ({ pos: [x, mukaLaut(x, z, t) + 0.05, z], rot: [(mukaLaut(x, z - 0.2, t) - mukaLaut(x, z + 0.2, t)) * 1.6, putar, 0.08 * Math.sin(t * 2.3)] });
const PANAH_OMBAK: [number, number][][] = [[[-4.0, -13], [-3.9, -8], [-3.7, -3.4]], [[4.0, -13], [3.9, -8], [3.7, -3.4]]];
const PANAH_SAMPING: [number, number][][] = [[[-5.2, -1.7], [-3, -1.5], [-0.9, -2.1]], [[5.2, -1.7], [3, -1.5], [0.9, -2.1]]];
const PANAH_BALIK: [number, number][] = [[0, -2.6], [0.3, -7], [-0.2, -12], [0, -18]];
const perenang = (g: number, x: number, z: number, t: number, o: Ubah): Orang => ({ siapa: "perenang", pos: [x, mukaLaut(x, z, t) - 0.92, z], s: pose("perenang", g, { kaki: [[-0.1, 0.1], [0.1, 0.05]], ...o }) });

const NASKAH: Shot[] = [
  { id: "buka", ucap: [["n1", 8]], sisa: 6, kamera: [[2.6, 8.2, 15.5], [1.5, 6.4, 12.4], [0.2, -0.6, -8], [0.1, -0.6, -8.5], 46], orang: (g) => [orang("damar", g, 4.6, 2.7, { belakang: 1, tangan: [[-0.27, 0.72], [0.27, 0.72]] })] },
  { id: "papan", ucap: [["n2", 2]], sisa: 9, kamera: [[-1.25, 1.55, 6.9], [-1.15, 1.45, 6.0], [-1.0, 0.62, -3], [-0.95, 0.66, -3], 46], orang: () => [] },
  {
    id: "datang", ucap: [["l1", 26], ["m1", 10]], sisa: 10, kamera: [[0.45, 1.5, 8.1], [0.3, 1.42, 7.3], [0.32, 0.92, 0], [0.24, 0.9, 0], 45],
    orang: (g, n, t) => {
      const a = jalan(g, 0, 30, [2.9, 2.9], [-0.45, 2.7], uL, 0.4, [1, 0], 1), b = jalan(g, 6, 62, [3.5, 3.0], [0.55, 2.8], uM, 0.5), l = t("l1"), m = t("m1"), tunjuk = halus(l + 8, l + 16, g) * (1 - halus(m + 8, m + 16, g)), loncat = Math.max(0, Math.sin((g - l - 14) / 4.2)) * halus(l + 12, l + 18, g) * (1 - halus(l + 52, l + 60, g)) * 0.09;
      const L = orang("lala", g, a.x, a.z, { kaki: a.kaki.map(([x, y]) => [x, y + loncat]) as [Titik, Titik], naik: a.naik + loncat, condong: 0.06 * a.arah * a.bergerak, ucap: [["l1", l]], kepala: [kunci(g, [[0, -0.7], [l + 26, 0.75], [m + 4, 0.8]]), kunci(g, [[0, 0], [l + 26, 0.55]])], mata: [kunci(g + 4, [[0, -0.8], [l + 26, 0.9]]), kunci(g + 4, [[0, 0.1], [l + 26, 0.6]])], senyum: 1, mulut: 0.45 * (1 - halus(l - 6, l, g)), alis: 0.6, tangan: [[campur(-0.32 + 0.2 * a.ayun, -0.62, tunjuk), campur(0.72, 1.3, tunjuk)], [0.32 + 0.2 * a.ayun, 0.72 + 0.35 * tunjuk]], jari: [tunjuk > 0.5 ? "tunjuk" : "genggam", "buka"] });
      const lihat = halus(l + 20, l + 30, g), M = orang("mila", g, b.x, b.z, { kaki: b.kaki, naik: b.naik, condong: 0.03 * b.arah * b.bergerak, ucap: [["m1", m]], kepala: [kunci(g, [[0, -0.6], [l + 30, -0.55], [m + 8, -0.35]]), 0.15 * lihat], mata: [kunci(g + 4, [[0, -0.7], [m, -0.9], [m + 12, 0]]), 0.2 * lihat], senyum: 0.8, alis: 0.4 * lihat, tangan: [[-0.3 + 0.12 * b.ayun, campur(0.68, 0.84, halus(m, m + 8, g))], [0.3, 0.7]], jari: ["buka", "genggam"] });
      return [M, L];
    },
    bebek: (g) => { const b = jalan(g, 6, 62, [3.5, 3.0], [0.55, 2.8], uM, 0.5); return { pos: [b.x + 0.36, tinggiPasir(b.x, b.z) + 0.52 + 0.02 * Math.sin(g / 5) * b.bergerak, b.z + 0.12], rot: [0.25, -0.75, 0.12] }; },
  },
  {
    id: "tutup", ucap: [["p1", 25]], sisa: 6, kamera: [[0.0, 1.55, 8.7], [-0.08, 1.5, 8.3], [-0.08, 0.98, 1], [-0.1, 0.98, 1], 44],
    orang: (g, n, t) => {
      const d = jalan(g, 0, 22, [2.9, 2.0], [0.62, 2.1], uD, 0.55, [1, 0], 0.4), p = t("p1"), palang = halus(p - 8, p, g), kejut = halus(12, 18, g) * (1 - halus(p + 24, p + 34, g));
      return [orang("damar", g, d.x, d.z, { kaki: d.kaki, naik: d.naik, condong: -0.05 * d.bergerak, ucap: [["p1", p]], kepala: [-0.75, 0], senyum: 0.2, alis: 0.2, tangan: [[campur(-0.3 + 0.2 * d.ayun, -0.58, palang), campur(0.68, 1.12 + 0.05 * pegas(g, p, 3, 6), palang)], [0.3 + 0.2 * d.ayun, 0.68]], jari: ["buka", "genggam"] }),
        orang("mila", g, -0.42 - 0.08 * kejut, 2.75, { kepala: [0.65, 0.05], buka: 1 + 0.2 * kejut, alis: kejut, senyum: kunci(g, [[0, 0.7], [18, -0.3]]), condong: -0.05 * kejut, tangan: [[-0.3, 0.7], [0.29, 0.74]] }),
        orang("lala", g, -1.02, 2.95, { kepala: [0.7, 0.35], buka: 1 + 0.2 * kejut, alis: kejut, senyum: kunci(g, [[0, 0.9], [22, -0.4]]), tangan: [[-0.3, 0.68], [0.3, 0.68]] })];
    },
    bebek: (g) => ({ pos: [-0.16, tinggiPasir(0, 2.75) + 0.66 + 0.006 * Math.sin(g / 10), 2.98], rot: [0.35, 0.5, 0] }),
  },
  {
    id: "arah", ucap: [["p2", 5]], sisa: 6, kamera: [[0.0, 1.45, 6.0], [0.35, 1.42, 5.8], [0.75, 1.0, 1.5], [1.1, 1.02, 1.5], 44],
    orang: (g, n, t) => { const p = t("p2"), q = halus(p + 14, p + 26, g), w = 0.03 * Math.sin((g - p) / 5); return [orang("damar", g, 0.75, 2.1, { ucap: [["p2", p]], condong: 0.05 * q, kepala: [kunci(g, [[0, -0.7], [p + 24, 0.8, 9], [n - 4, -0.4, 10]]), 0.05], mata: [kunci(g + 5, [[0, -0.8], [p + 24, 0.95, 7], [n - 4, -0.8, 8]]), 0], senyum: 0.5, alis: 0.3, tangan: [[-0.28, 0.72], [campur(0.3, 0.66, q), campur(0.68, 1.13 + w, q)]], jari: ["genggam", "tunjuk"] })]; },
  },
  {
    id: "heran", ucap: [["m2", 5]], sisa: 8, kamera: [[-0.05, 1.42, 5.7], [-0.15, 1.4, 5.4], [-0.32, 1.08, 2.7], [-0.36, 1.1, 2.7], 41],
    orang: (g, n, t) => { const m = t("m2"), k = halus(m + 34, m + 44, g); return [orang("mila", g, -0.3, 2.75, { ucap: [["m2", m]], kepala: [kunci(g, [[0, 0.85], [m + 34, 0.3, 9], [m + 46, 0.6]]), 0.05], mata: [kunci(g + 5, [[0, 0.95], [m + 34, 0.2, 7], [m + 46, 0.7]]), 0.05], alis: 0.7, alisMiring: -0.3 * k, senyum: -0.45, buka: 1.1, miring: -0.12 * k, tangan: [[campur(-0.3, -0.5, k), campur(0.75, 1.02, k)], [campur(0.5, 0.34, k), campur(1.0, 0.76, k)]], jari: ["buka", "buka"] }),
      orang("lala", g, -1.0, 3.0, { kepala: [0.7, 0.55], mata: [kunci(g, [[0, 0.8], [m + 40, 0.5]]), 0.7], senyum: -0.2, alis: 0.3 })]; },
  },
  { id: "jawab", ucap: [["p3", 14]], sisa: 15, kamera: [[0.72, 1.5, 4.9], [0.72, 1.5, 4.65], [0.72, 1.28, 2.1], [0.72, 1.3, 2.1], 38], orang: (g, n, t) => [orang("damar", g, 0.72, 2.1, { ucap: [["p3", t("p3")]], kepala: [-0.4, 0], mata: [-0.6, 0.05], buka: 0.62, senyum: -0.05, alis: -0.1, tangan: [[-0.2, 0.86], [0.2, 0.86]] })] },
  {
    id: "curiga", ucap: [["n3", 4]], sisa: 4, kamera: [[3.7, 1.75, -1.6], [3.3, 1.6, -1.0], [-2.6, 1.15, 4.4], [-2.6, 1.1, 4.4], 46],
    orang: (g) => { const k = halus(16, 28, g), c = halus(40, 54, g); return [orang("mila", g, -0.6, 2.7, { kepala: [kunci(g, [[0, -0.8], [30, 0.85, 12], [62, -0.75, 12]]), 0], mata: [kunci(g + 6, [[0, -0.9], [30, 1, 8], [62, -0.95, 9]]), 0], buka: 1 - 0.48 * k, alis: -0.2 * k, alisMiring: -0.9 * k, senyum: campur(-0.4, 0.35, c), tangan: [[campur(-0.3, -0.13, k), campur(0.7, 1.14, k)], [0.3, 0.72]], jari: ["genggam", "genggam"] }),
      orang("damar", g, 1.15, 2.1, { kepala: [0.7, 0], senyum: 0.1 })]; },
  },
  {
    id: "tuduh", ucap: [["m3", 4]], sisa: 34, kamera: [[3.2, 1.5, -1.5], [2.9, 1.45, -1.0], [0.32, 1.05, 2.45], [0.34, 1.08, 2.45], 42],
    orang: (g, n, t) => { const m = t("m3"), q = halus(m + 26, m + 36, g), e = m + UCAP.m3.n; return [
      orang("mila", g, -0.55, 2.7, { ucap: [["m3", m]], kepala: [-0.75, 0], mata: [-0.9, 0], buka: campur(0.7, 1, q), alis: 0.4, alisMiring: -0.7, senyum: 0.7, condong: -0.05 * q, tangan: [[campur(-0.3, -0.55, q), campur(0.75, 1.08, q) + 0.03 * Math.sin(g / 3) * q * (1 - halus(e, e + 6, g))], [0.3, 0.78]], jari: ["tunjuk", "genggam"] }),
      orang("damar", g, 1.05, 2.1, { kepala: [kunci(g, [[0, 0.8], [e + 20, 0.55]]), 0], mata: [kunci(g, [[0, 0.9], [e + 8, 0.95, 4], [e + 24, -0.1, 4]]), kunci(g, [[0, 0], [e + 8, 0.35, 4], [e + 24, 0, 4]])], buka: 1 - 0.1 * q, alis: kunci(g, [[0, 0.1], [e + 6, 0.7]]), senyum: -0.25, keringat: halus(e + 2, e + 26, g), tangan: [[-0.29, 0.7], [0.29, 0.7]] })]; },
  },
  {
    id: "turun", ucap: [["m4", 10]], sisa: 26, kamera: [[1.9, 0.62, -3.6], [1.65, 0.55, -3.1], [1.35, 0.72, 1.4], [1.35, 0.62, 1.0], 43],
    orang: (g, n, t) => { const m = t("m4"), j = jalan(g, 8, 50, [1.55, 2.3], [1.5, 0.62], uM, 0.42), b = halus(54, 68, g) * (1 - halus(78, 92, g)), a = jalan(g, 40, 74, [0.85, 2.4], [0.85, 0.95], uL, 0.36, [-1, 0], 1); return [
      orang("lala", g, a.x, a.z, { kaki: a.kaki, naik: a.naik + 0.05 * Math.max(0, Math.sin(g / 4)) * (g < 40 ? 1 : 0), kepala: [-0.55, -0.1], senyum: 1, mulut: 0.4, alis: 0.6, tangan: [[-0.36, 0.98], [0.36, 0.98]], jari: ["buka", "buka"] }),
      orang("mila", g, j.x, j.z, { ucap: [["m4", m]], kaki: j.kaki, naik: j.naik - 0.17 * b, condong: -0.05 * b, kepala: [kunci(g, [[0, -0.6], [44, 0.1], [92, 0.4]]), -0.35 * b - 0.1], senyum: 0.8, alis: 0.35, tangan: [[campur(-0.27, -0.2, b), campur(0.72, 0.34, b)], [campur(campur(0.34, 0.4, halus(8, 16, g)), 0.2, halus(44, 56, g)), campur(campur(0.8, 1.16, halus(4, 14, g) * (1 - halus(40, 50, g))), 0.34, b)]], jari: ["genggam", "genggam"] })]; },
    tali: (g) => 0.85 * halus(4, 14, g) * (1 - halus(38, 48, g)),
    bebek: (g) => { const j = jalan(g, 8, 50, [1.55, 2.3], [1.5, 0.62], uM, 0.42), b = halus(54, 68, g), y = tinggiPasir(j.x, j.z) + campur(0.62, 0.32, b), lepas = halus(66, 74, g), z = campur(j.z - 0.26, -0.45, halus(58, 72, g)); return { pos: [j.x + campur(0.2, -0.1, b), campur(y, mukaLaut(1.4, z, 10 + g / FPS) + 0.05, lepas), z], rot: [0.3 * (1 - lepas), Math.PI - 0.4, 0] }; },
  },
  {
    id: "awas", ucap: [["p4", 30]], sisa: 12, kamera: [[1.45, 1.45, 7.0], [1.35, 1.4, 6.3], [1.15, 0.75, 0], [1.1, 0.75, 0], 43],
    orang: (g, n, t) => { const p = t("p4"), d = jalan(g, 10, p + 4, [4.4, 1.0], [2.05, 0.55], uD, 0.66, [1, 0], 1), a = jalan(g, 0, 26, [0.95, 0.95], [1.0, 0.42], uL, 0.27), tiup = 1 - halus(16, 22, g), cegah = halus(p - 6, p + 2, g), kejut = halus(p, p + 5, g); return [
      orang("mila", g, 0.2, 0.85, { belakang: g < p + 4 ? 1 : 0, kepala: [0.8, 0], buka: 1.2, alis: 0.8 * kejut, senyum: -0.4, mulut: 0.4 * kejut, kaget: kejut * (1 - halus(p + 14, p + 20, g)), tangan: [[-0.33, 0.8], [0.33, 0.8]], jari: ["buka", "buka"] }),
      orang("lala", g, a.x, a.z, { kaki: a.kaki, naik: a.naik, belakang: g < p + 1 ? 1 : 0, kepala: [0.8, 0.35], buka: 1.25, alis: 0.9, senyum: -0.3, mulut: 0.35 * kejut, kaget: kejut * (1 - halus(p + 14, p + 20, g)), tangan: [[-0.42, campur(0.95, 1.1, kejut)], [0.42, campur(0.95, 1.1, kejut)]], jari: ["buka", "buka"] }),
      orang("damar", g, d.x, d.z, { ucap: [["p4", p]], kaki: d.kaki, naik: d.naik * 1.4, condong: -0.1 * d.bergerak, kepala: [-0.85, -0.1], buka: 1.2, alis: 0.5, alisMiring: 0.5, senyum: -0.5, tangan: [[campur(campur(-0.5, -0.05, tiup), -0.62, cegah), campur(campur(0.85, 1.24, tiup), 1.0, cegah)], [0.34 + 0.2 * d.ayun, 0.8]], jari: [tiup > 0.5 ? "genggam" : "buka", "genggam"] })]; },
    bebek: (g) => apung(1.35, zBebek(0.6 + g / FPS), 14 + g / FPS, 0.6 + g / 80),
  },
  {
    id: "hanyut", ucap: [["l2", 12], ["m5", 10]], sisa: 7, kamera: [[1.3, 2.15, 5.7], [1.25, 2.1, 5.2], [1.15, 0.5, -3], [1.1, 0.4, -4], 45],
    orang: (g, n, t) => { const l = t("l2"), m = t("m5"), a = halus(l + 26, l + 36, g); return [
      orang("mila", g, 1.95, 1.05, { ucap: [["m5", m]], belakang: g > m - 5 && g < m + UCAP.m5.n + 3 ? 0 : 1, kepala: [-0.85, -0.25], senyum: 0.6, buka: 0.85, alis: 0.1, tangan: [[campur(-0.3, -0.46, halus(m, m + 8, g)), campur(0.7, 1.0, halus(m, m + 8, g)) + 0.05 * Math.sin(g / 3) * halus(m, m + 8, g)], [0.28, 0.74]], jari: ["buka", "genggam"] }),
      orang("lala", g, 0.5, 1.1, { ucap: [["l2", l]], belakang: g > l - 4 && g < l + UCAP.l2.n + 4 ? 0 : 1, kepala: [0.88, 0.45], senyum: -0.3, alis: 0.7, buka: 1.15, alisMiring: 0.5, tangan: [[-0.3, 0.7], [campur(0.3, 0.48, a), campur(0.7, 1.24, a)]], jari: ["genggam", "tunjuk"] })]; },
    bebek: (g) => apung(1.2 - 0.25 * halus(0, 160, g), zBebek(2.0 + g / FPS), 17 + g / FPS, 0.9 + g / 60),
  },
  { id: "bendera", ucap: [["l3", 18]], sisa: -14, kamera: [[5.0, 1.75, 5.2], [4.8, 1.85, 4.8], [3.45, 1.95, 1.5], [3.4, 2.0, 1.5], 42], orang: () => [] },
  {
    id: "sadar", ucap: [], sisa: 0, min: 62, kamera: [[1.75, 1.2, -3.4], [1.65, 1.15, -2.8], [1.17, 0.86, 1.1], [1.17, 0.9, 1.1], 40],
    orang: (g) => { const k = halus(24, 34, g); return [
      orang("mila", g, 1.62, 1.05, { kepala: [kunci(g, [[0, -0.5], [20, 0.7, 9], [40, 0]]), kunci(g, [[0, 0], [20, 0.3], [40, -0.05]])], mata: [kunci(g + 5, [[0, 0.7], [20, 0.9, 7], [40, 0]]), 0.05], senyum: campur(0.5, -0.8, k), buka: campur(0.9, 1.3, k), alis: k, alisMiring: 0.6 * k, mulut: 0.45 * halus(34, 42, g), keringat: halus(36, 58, g), tangan: [[campur(-0.3, -0.12, halus(38, 48, g)), campur(0.7, 1.12, halus(38, 48, g))], [0.29, 0.72]], jari: ["buka", "genggam"] }),
      orang("lala", g, 0.55, 1.1, { ucap: [["l3", -BOCOR.sadar]], kepala: [kunci(g, [[0, 0.75], [30, 0.6]]), 0.45], buka: 1.05, senyum: -0.3, alis: 0.5, tangan: [[-0.52, 1.05], [0.3, 0.7]], jari: ["tunjuk", "genggam"] })]; },
  },
  { id: "tarik", ucap: [["n4", 3]], sisa: 6, kamera: [[2.7, 1.5, -3.2], [2.2, 1.3, -9.6], [0.75, 0.2, -6.9], [0.3, 0.15, -14.8], 46], orang: () => [], bebek: (g, n) => apung(0.6 - 0.5 * (g / n), campur(-6.4, -14.2, (g / n) ** 1.15), 22 + g / FPS, 1.6 + g / 40) },
  {
    id: "atas", ucap: [["n5", 6]], sisa: 5, kamera: [[0, 25.5, 2.6], [0, 23.5, 1.2], [0, 0, -6.6], [0, 0, -7], 46], orang: () => [], tembus: (g) => halus(8, 34, g), bebek: (g) => apung(0, -16 - g / 60, 30 + g / FPS, g / 40),
    panah: (g, n) => [...PANAH_OMBAK.map((titik, i) => ({ titik, warna: "#ffffff", lebar: 0.5, maju: halus(8 + i * 3, 32 + i * 3, g) })), ...PANAH_SAMPING.map((titik) => ({ titik, warna: "#ffd84a", lebar: 0.45, maju: halus(n * 0.42, n * 0.62, g) })), { titik: PANAH_BALIK, warna: "#ff5a3c", lebar: 0.85, maju: halus(n * 0.66, n * 0.96, g) }],
  },
  {
    id: "dalam", ucap: [["n6", 3]], sisa: 10, kamera: [[6.6, 9.5, 5.6], [4.6, 7.4, 4.4], [0.2, -0.6, -6.5], [0, -0.6, -7.5], 45], orang: () => [], tembus: (g) => 1 - 0.65 * halus(70, 110, g),
    panah: (g) => [{ titik: PANAH_BALIK, warna: "#ff5a3c", lebar: 0.85, maju: 1 - 0 * g }],
  },
  {
    id: "atlet", ucap: [["n7", 6]], sisa: 14, kamera: [[0.7, 1.55, -3.4], [0.6, 1.5, -3.7], [0.1, 0.35, -8.6], [0.05, 0.4, -9.2], 42],
    orang: (g) => { const a = g / 2.7, c = halus(44, 58, g); return [perenang(g, -0.35, -7.0 - 0.024 * g, 36 + g / FPS, { condong: -0.1, kepala: [kunci(g, [[0, 0], [58, 0.75, 9], [84, 0]]), 0.1], mata: [kunci(g + 4, [[0, 0], [58, 0.95, 7], [84, 0]]), 0], alisMiring: campur(-0.8, 0.5, c), alis: 0.5 * c, buka: 1 + 0.2 * c, senyum: -0.5, mulut: 0.35, keringat: 1, tangan: [[-0.2 + Math.cos(a) * 0.42, 1.08 + Math.sin(a) * 0.4], [0.05 - Math.cos(a) * 0.42, 1.08 - Math.sin(a) * 0.4]], jari: ["buka", "buka"] })]; },
    bebek: (g) => apung(0.55 - 0.002 * g, -5.4 - 0.062 * g, 36 + g / FPS, 0.5 + 0.3 * Math.sin(g / 14)),
  },
  {
    id: "peluk", ucap: [["m6", 12]], sisa: 10, kamera: [[2.0, 1.2, -1.9], [1.8, 1.15, -1.5], [1.18, 0.9, 1.7], [1.18, 0.92, 1.7], 40],
    orang: (g, n, t) => { const m = t("m6"); return [
      orang("mila", g, 1.42, 1.85, { ucap: [["m6", m]], kepala: [kunci(g, [[0, 0.1], [m + 26, 0.45, 9]]), kunci(g, [[0, 0], [m + 26, -0.5, 9]])], mata: [kunci(g + 5, [[0, 0], [m + 26, 0.6]]), kunci(g + 5, [[0, 0], [m + 26, -0.7]])], alis: 0.8, alisMiring: 0.9, senyum: -0.75, buka: 1.15, naik: -0.03, condong: 0.05, tangan: [[-0.18, 0.84], [0.42, 0.62]], jari: ["genggam", "buka"] }),
      orang("lala", g, 0.93, 1.75, { kepala: [-0.6, 0.5], senyum: -0.35, alis: 0.4, alisMiring: 0.5, buka: 1.1, condong: -0.05, tangan: [[-0.42, 0.95], [0.22, 0.8]], jari: ["genggam", "genggam"] })]; },
  },
  { id: "karena", ucap: [["p5", 5]], sisa: 9, kamera: [[0.9, 1.3, 5.5], [1.05, 1.32, 5.2], [1.5, 1.12, 1.8], [1.5, 1.14, 1.8], 41], orang: (g, n, t) => [orang("damar", g, 1.5, 2.05, { ucap: [["p5", t("p5")]], kepala: [kunci(g, [[0, 0.5], [16, -0.6, 10]]), kunci(g, [[0, 0.1], [t("p5") + 14, -0.12]])], mata: [kunci(g + 5, [[0, 0.8], [16, -0.7, 8]]), 0], senyum: 0.35, alis: 0.35, alisMiring: 0.35, buka: 0.95, tangan: [[-0.36, campur(0.72, 0.9, halus(6, 16, g))], [0.3, 0.72]], jari: ["buka", "genggam"] })] },
  { id: "tanya", ucap: [["l4", 5]], sisa: 7, kamera: [[0.45, 0.78, 4.7], [0.5, 0.8, 4.5], [0.62, 0.8, 2.1], [0.62, 0.82, 2.1], 38], orang: (g, n, t) => { const l = t("l4"); return [orang("lala", g, 0.6, 2.3, { ucap: [["l4", l]], kepala: [0.55, 0.7], mata: [0.6, 0.8], alis: 0.7, alisMiring: 0.5, senyum: -0.2, buka: 1.1, miring: 0.1 * halus(l + 10, l + 24, g), tangan: [[campur(-0.3, -0.2, halus(l, l + 10, g)), campur(0.7, 0.95, halus(l, l + 10, g))], [0.2, 0.93]], jari: ["genggam", "genggam"] })]; } },
  {
    id: "apung", ucap: [["p6", 5]], sisa: 9, kamera: [[1.5, 1.7, -4.2], [1.1, 1.45, -5.6], [0, 0.35, -10.6], [0, 0.35, -11.3], 41],
    orang: (g, n, t) => { const p = t("p6"), w = (kata as unknown as Record<string, [string, number][]>).p6, f = (i: number) => p + w[i][1] * FPS, tenang = halus(f(1) - 4, f(1) + 8, g), lambai = halus(f(3) - 3, f(3) + 7, g), a = g / 2.4; return [perenang(g, 0, -10.6 - 0.006 * g, 46 + g / FPS, { kepala: [0.1 * Math.sin(g / 4) * (1 - tenang), campur(0.1, 0.45, tenang * (1 - lambai))], senyum: campur(-0.8, 0.5, tenang), mulut: campur(0.6, 0.12, tenang) + 0.4 * halus(f(5), f(5) + 6, g), alisMiring: campur(0.9, 0.1, tenang), alis: 0.4, buka: campur(1.25, 0.95, tenang), naik: 0.06 * tenang,
      tangan: [[campur(-0.4 + 0.12 * Math.cos(a), -0.6, tenang), campur(1.05 + 0.3 * Math.sin(a), 0.98, tenang)], [campur(campur(0.4 - 0.12 * Math.cos(a), 0.6, tenang), 0.3 + 0.16 * Math.sin(g / 4), lambai), campur(campur(1.05 - 0.3 * Math.sin(a), 0.98, tenang), 1.46, lambai)]], jari: ["buka", "buka"] })]; },
  },
  {
    id: "samping", ucap: [["p7", 5]], sisa: 8, kamera: [[2.0, 9.4, 1.6], [2.3, 8.6, 1.2], [2.0, 0, -7.6], [2.4, 0, -7.0], 46], tembus: () => 0.45,
    orang: (g, n) => { const p = halus(20, n * 0.62, g), q = halus(n * 0.6, n - 2, g), a = g / 3.4; return [perenang(g, campur(0.1, 4.3, p), campur(campur(-10.6, -11.2, p), -5.2, q), 52 + g / FPS, { condong: 0.08 * (1 - q), kepala: [campur(0.8, 0.1, q), 0.35], senyum: 0.6, buka: 1, tangan: [[-0.1 + Math.cos(a) * 0.45, 1.1 + Math.sin(a) * 0.42], [0.1 - Math.cos(a) * 0.45, 1.1 - Math.sin(a) * 0.42]], jari: ["buka", "buka"] })]; },
    panah: (g, n) => [{ titik: PANAH_BALIK, warna: "#ff5a3c", lebar: 0.7, maju: 1 }, { titik: [[0.5, -11.9], [2.4, -12.3], [4.2, -11.9]], warna: "#63d66b", lebar: 0.6, maju: halus(14, n * 0.5, g) }, { titik: [[4.9, -10.9], [5.1, -7.5], [4.8, -4]], warna: "#63d66b", lebar: 0.6, maju: halus(n * 0.52, n * 0.85, g) }],
  },
  {
    id: "maaf", ucap: [["m7", 5]], sisa: 5, kamera: [[0.3, 1.5, 8.2], [0.28, 1.45, 7.8], [0.22, 1.0, 1.5], [0.22, 1.0, 1.5], 43],
    orang: (g, n, t) => { const m = t("m7"), tunduk = halus(m, m + 8, g) * (1 - halus(m + 24, m + 34, g)); return [
      orang("damar", g, 1.05, 2.2, { kepala: [-0.75, 0], senyum: 0.45, alis: 0.2, tangan: [[-0.28, 0.7], [0.28, 0.7]] }),
      orang("mila", g, -0.1, 2.6, { ucap: [["m7", m]], kepala: [0.7, -0.6 * tunduk], mata: [0.7, -0.4 * tunduk], condong: 0.1 * tunduk, naik: -0.03 * tunduk, senyum: 0.35, alis: 0.5, alisMiring: 0.8, tangan: [[campur(-0.3, -0.05, halus(2, 10, g)), campur(0.7, 0.98, halus(2, 10, g))], [campur(0.3, 0.06, halus(2, 10, g)), campur(0.7, 0.98, halus(2, 10, g))]], jari: ["genggam", "genggam"] }),
      orang("lala", g, -0.78, 2.9, { kepala: [0.65, 0.5], senyum: 0.5, tangan: [[-0.3, 0.7], [0.3, 0.7]] })]; },
  },
  {
    id: "payung", ucap: [["p8", 18]], sisa: 30, kamera: [[3.2, 1.6, -1.4], [2.95, 1.55, -1.0], [-0.62, 1.1, 3.2], [-0.62, 1.1, 3.2], 47],
    orang: (g, n, t) => { const p = t("p8"), e = p + UCAP.p8.n, b = halus(p + 4, p + 14, g) * (1 - halus(e + 4, e + 14, g)); return [
      orang("mila", g, -0.75, 2.8, { kepala: [kunci(g, [[0, -0.75], [e + 8, 0, 6]]), 0], mata: [kunci(g + 4, [[0, -0.9], [e + 8, 0, 5]]), 0], senyum: kunci(g, [[0, 0.5], [e, -0.15]]), buka: kunci(g, [[0, 1], [e - 6, 1.25, 4], [e + 14, 0.55, 6]]), alis: kunci(g, [[0, 0.3], [e - 6, 1, 4], [e + 14, -0.2, 6]]), tangan: [[-0.29, 0.7], [0.29, 0.7]] }),
      orang("damar", g, 0.95, 2.15, { ucap: [["p8", p]], kepala: [kunci(g, [[0, 0.7], [12, 0.9], [p + 2, 0.5]]), kunci(g, [[0, 0], [12, 0.15]])], mata: [kunci(g + 3, [[0, 0.7], [12, 1, 5], [p, 0.6]]), 0.1], senyum: 0.9, alis: kunci(g, [[0, 0], [p, 0.8]]), naik: 0.02 * b, tangan: [[campur(-0.29, -0.5, b), campur(0.7, 0.98, b)], [campur(0.29, 0.5, b), campur(0.7, 0.98, b)]], jari: ["buka", "buka"] })]; },
  },
  { id: "pilih", ucap: [["n8", 8]], sisa: 26, kamera: [[1.2, 5.6, 11.4], [2.6, 8.2, 15.5], [0.1, -0.6, -8.5], [0.2, -0.6, -8], 46], orang: (g) => [orang("damar", g, 4.6, 2.7, { belakang: 1, tangan: [[-0.27, 0.72], [0.27, 0.72]] })], bebek: (g) => apung(-0.4, -21 - g / 90, 70 + g / FPS, g / 60) },
];
/** Bagian ucapan yang sudah terdengar sebelum gambar ini mulai. */
const BOCOR: Record<string, number> = { sadar: 0 };
type Jadi = Omit<Shot, "kamera" | "orang" | "bebek" | "panah"> & { mulai: number; n: number; mulaiUcap: Record<string, number>; kamera: (g: number) => KameraP; orang: (g: number) => Orang[]; bebek?: (g: number) => { pos: V3; rot: V3 } | null; panah?: (g: number) => Panah[] };
const JADI: Jadi[] = (() => {
  let mulai = 0;
  return NASKAH.map((s) => {
    let g = 0; const di: Record<string, number> = {};
    for (const [id, jeda] of s.ucap) { di[id] = g + jeda; g = di[id] + UCAP[id].n; }
    const n = Math.max(s.min ?? 0, g + s.sisa), awal = mulai; mulai += n;
    if (s.id === "bendera") BOCOR.sadar = n - di.l3;
    const [a, b, c, d, fov] = s.kamera, lerp = (p: V3, q: V3, t: number) => p.map((v, i) => campur(v, q[i], t)) as V3;
    return { ...s, mulai: awal, n, mulaiUcap: di, orang: (x: number) => s.orang(x, n, (id) => di[id]), bebek: s.bebek && ((x: number) => s.bebek!(x, n)), panah: s.panah && ((x: number) => s.panah!(x, n)),
      kamera: (x: number) => { const t = campur(x / n, halus(0, n, x), 0.6), dari = lerp(a, b, t), ke = lerp(c, d, t); return { dari: [dari[0] + 0.01 * Math.sin((awal + x) / 23), dari[1] + 0.008 * Math.sin((awal + x) / 17), dari[2]] as V3, ke, fov, fokus: Math.hypot(...dari.map((v, i) => v - ke[i])) }; } };
  });
})();
export const cerita = () => JADI;
export const totalCerita = () => JADI[JADI.length - 1].mulai + JADI[JADI.length - 1].n;
export const shotDi = (f: number) => JADI.reduce((a, s) => (s.mulai <= f ? s : a), JADI[0]);
export const dialog = () => JADI.flatMap((s) => Object.entries(s.mulaiUcap).map(([id, g]) => ({ id, siapa: UCAP[id].siapa as string, f: s.mulai + g, n: UCAP[id].n })));
