// Cerita "Kenapa Bocah Ini Mengempiskan Ban Truk": satu sumber untuk gerak, kamera, truk, dialog, dan suara. Panjang adegan mengikuti ucapan.
import type { V3 } from "../AudioSystem";
import naskah from "./trukNaskah.json";
import bicara from "./trukBicara.json";
import kata from "./trukKata.json";
import { buatAlat, campur, halus, jalan, jepit, kunci, Orang, pegas, Shot, Ubah } from "./stikAlat";
import type { Titik } from "./TokohKampung";

export type Benda = {
  truk: { x: number; kempis: number; guncang?: number };
  bola?: { pos: V3; putar?: number; kempis?: number; r?: number }; bangku?: V3; /** x kendaraan yang antre. */ antre?: [number, string][];
  tali?: number; desis?: { pos: V3; kuat: number }; panah?: { pos: V3; s: number; warna: string; naik?: number }[]; kereta?: number; gergaji?: boolean; pompa?: number;
};
const { orang, susun } = buatAlat(naskah, bicara as Record<string, number[]>, kata as unknown as Record<string, [string, number][]>);
export const JEPIT = -1.66, RODA_BELAKANG = JEPIT - 3.2;
const uJ = 1.05, uK = 0.93, uT = 0.66;
const ANTRE: [number, string][] = [[-11.6, "#c9803a"], [-15.6, "#5f8f86"], [-19.7, "#d9c79a"], [-23.6, "#b5523f"]];
const macet = (kempis = 0, guncang = 0): Benda => ({ truk: { x: JEPIT, kempis, guncang }, antre: ANTRE });
const jongkok: Ubah = { naik: -0.29, condong: -0.04, kaki: [[-0.17, 0], [0.17, 0]] };
/** Tangan yang ikut menegaskan ucapan. */
const isyarat = (g: number, f: number, x: number, y: number): Titik => { const q = halus(f, f + 8, g); return [campur(Math.sign(x) * 0.3, x, q), campur(0.68, y + 0.05 * Math.sin((g - f) / 4.6), q)]; };
/** Sopir di kabin, melongok dari jendela. */
const sopir = (g: number, x: number, o: Ubah): Orang => orang("jupri", g, x + 0.56, 1.0, o, 0, 0.62);
const jalanMasuk = (g: number, a: number, b: number, dari: Titik, ke: Titik, u: number, l = 0.45, lari = 0) => { const j = jalan(g, a, b, dari, ke, u, l, [1, 0], lari); return { j, u: { kaki: j.kaki, naik: j.naik, condong: 0.04 * j.arah * j.bergerak, tangan: [[-0.3 + 0.15 * j.ayun, 0.68], [0.3 + 0.15 * j.ayun, 0.68]] as [Titik, Titik] } }; };
const pentil: V3 = [RODA_BELAKANG + 0.22, 0.42, 1.06];
const titoJongkok = (g: number, o: Ubah = {}, x = RODA_BELAKANG + 0.78) => orang("tito", g, x, 1.32, { ...jongkok, kepala: [-0.75, -0.15], mata: [-0.9, -0.3], senyum: 0.5, tangan: [[-0.62, 0.62], [-0.2, 0.5]], jari: ["tunjuk", "genggam"], ...o });
/** Orang-orang yang berdebat di pinggir jalan. */
const ramai = (g: number, f0 = 0): Orang[] => {
  const q = (k: number) => Math.sin((g + f0 + k) / 9), h = (k: number) => kunci((g + f0 + k * 17) % 90, [[0, -0.7], [30, 0.7], [62, -0.2], [88, -0.7]]);
  return [
    orang("jupri", g, -6.2, 1.9, { kepala: [h(0), -0.1], tangan: [[-0.5, 1.02 + 0.1 * q(0)], [0.5, 1.02 - 0.1 * q(0)]], jari: ["buka", "buka"], senyum: -0.6, alis: 0.7, alisMiring: 0.4, keringat: 0.8, mulut: 0.3 + 0.3 * q(3) }),
    orang("karso", g, -4.95, 2.05, { kepala: [h(1), 0.1], tangan: [[-0.3, 0.7], [0.42, 1.25 + 0.12 * q(9)]], jari: ["genggam", "tunjuk"], senyum: 0, alisMiring: 0.6, mulut: 0.35 + 0.35 * q(20) }),
    orang("ojek", g, -7.35, 1.75, { kepala: [0.6, 0], tangan: [[-0.3, 0.7], [0.5, 1.1 + 0.08 * q(30)]], jari: ["genggam", "tunjuk"], mulut: 0.3 + 0.3 * q(41), alis: 0.4 }),
    orang("pasar", g, -3.75, 1.95, { kepala: [-0.6, 0], tangan: [[-0.46, 1.0 + 0.1 * q(50)], [0.18, 0.9]], jari: ["buka", "genggam"], mulut: 0.3 + 0.3 * q(63), alis: 0.5 }),
  ];
};
const sorak = (g: number, k: number, f: number) => Math.max(0, Math.sin((g + k) / 3.6)) * 0.13 * halus(f, f + 6, g);

const NASKAH: Shot<Benda>[] = [
  { id: "buka", jauh: 1.2, ucap: [["n1", 6]], sisa: 6, kamera: [[-6.6, 1.5, 6.6], [-6.1, 1.2, 5.0], [-4.6, 1.15, 0.9], [-4.45, 0.82, 1.1], 44],
    orang: (g, n) => [titoJongkok(g, { kepala: [kunci(g, [[0, -0.75], [n - 24, 0.6, 8]]), -0.1], mata: [kunci(g + 4, [[0, -0.9], [n - 24, 0.8, 6]]), 0], senyum: 0.8 }), orang("jupri", g, -5.95, 1.7, { belakang: 1, tangan: [[-0.36, 0.72], [0.36, 0.72]], miring: 0.06 * Math.sin(g / 14) })],
    benda: (g, n) => ({ ...macet(campur(0.1, 0.7, g / n)), desis: { pos: pentil, kuat: 1 }, bola: { pos: [RODA_BELAKANG + 1.45, 0.13, 1.6] } }) },
  { id: "pusing", jauh: 1.08, ucap: [["n2", 2]], sisa: 6, kamera: [[-11.2, 3.4, 9.2], [-9.6, 2.7, 8.3], [-4.6, 1.5, 0], [-4.7, 1.35, 0.2], 46], orang: (g) => ramai(g), benda: () => macet() },
  { id: "datang", ucap: [["n3", 6]], potong: ["n3", 8], kamera: [[-9.8, 1.5, 7.4], [-8.8, 1.7, 7.2], [-12.0, 1.5, 0], [-4.4, 1.8, 0], 46],
    orang: (g, n) => [sopir(g, campur(-13.5, -5.2, g / n), { kepala: [0.7, 0], senyum: 0.8, tangan: [[-0.1, 1.02], [0.34, 0.98]], naik: 0.012 * Math.sin(g / 2.1) })],
    benda: (g, n) => ({ truk: { x: campur(-13.5, -5.2, g / n), kempis: 0, guncang: Math.sin(g / 2.1) }, kereta: undefined }) },
  { id: "rambu", ucap: [], min: 0, kamera: [[-6.6, 2.2, 2.6], [-5.0, 2.7, 1.6], [-1.7, 3.35, 0], [-1.7, 3.45, 0], 40], benda: () => ({ truk: { x: -14, kempis: 0 } }) },
  { id: "yakin", ucap: [["p1", 12]], sisa: 10, kamera: [[-3.0, 2.2, 5.0], [-3.2, 2.15, 4.5], [-4.2, 1.95, 1], [-4.15, 1.97, 1], 42],
    orang: (g, n, t) => { const p = t("p1"), x = -4.7 + 0.004 * g; return [sopir(g, x, { ucap: [["p1", p]], kepala: [kunci(g, [[0, 0.7], [p - 2, 0.05]]), kunci(g, [[0, 0.7], [p - 2, 0]])], mata: [kunci(g + 4, [[0, 0.8], [p - 2, 0]]), kunci(g + 4, [[0, 0.9], [p - 2, 0]])], buka: campur(1, 0.7, halus(p, p + 8, g)), senyum: 0.9, tangan: [[-0.12, 1.0], isyarat(g, p, 0.4, 1.12)], jari: ["genggam", "buka"] })]; },
    benda: (g) => ({ truk: { x: -4.7 + 0.004 * g, kempis: 0, guncang: Math.sin(g / 2) } }) },
  { id: "gagal", ucap: [["n4", 48]], sisa: 14, kamera: [[-6.3, 2.4, 6.4], [-5.8, 2.5, 5.6], [-1.9, 2.25, 0], [-1.45, 2.4, 0.2], 42], guncang: (g) => 0.07 * pegas(g, 26, 7, 5),
    orang: (g) => { const x = xTabrak(g), k = halus(26, 29, g); return [sopir(g, x, { condong: 0.16 * pegas(g, 26, 2.2, 3.5), kepala: [0.5, 0.5 * k], mata: [0.4, 0.8 * k], buka: 1 + 0.25 * k, alis: k, senyum: campur(0.8, -0.7, k), kaget: k * (1 - halus(60, 74, g)), tangan: [[-0.12, 1.0], [0.3, 1.0]] })]; },
    benda: (g) => ({ truk: { x: xTabrak(g), kempis: 0, guncang: 5 * pegas(g, 26, 6, 4) } }) },
  { id: "terjepit", ucap: [["n5", 6]], potong: ["n5", 10], kamera: [[-8.6, 1.7, 6.6], [-8.0, 1.75, 6.2], [-3.9, 1.75, 0], [-3.7, 1.85, 0], 45],
    orang: (g, n, t) => { const a = t("n5", 3), d = Math.sin((g - a) / 1.7) * halus(a, a + 6, g); return [sopir(g, JEPIT + 0.012 * d, { condong: 0.03 * d, kepala: [kunci(g, [[0, 0.6], [a, 0.7], [t("n5", 6), -0.8]]), 0.2], buka: 1.15, alis: 0.6, alisMiring: 0.5, senyum: -0.7, keringat: 0.9, tangan: [[-0.12, 1.0], [0.3, 1.0]] })]; },
    benda: (g, n, t) => { const a = t("n5", 3), d = Math.sin((g - a) / 1.7) * halus(a, a + 6, g); return { truk: { x: JEPIT + 0.012 * d, kempis: 0, guncang: 1.6 * d } }; } },
  { id: "antre", ucap: [], potong: ["n5", 14], kamera: [[-9.5, 3.0, 7.0], [-12.8, 3.6, 8.4], [-9.5, 0.9, 0], [-14.4, 0.7, 0], 48],
    orang: (g) => [orang("ojek", g, -9.0, 1.75, { kepala: [0.7, 0.2], tangan: [[-0.27, 0.74], [0.27, 0.74]], miring: 0.05, senyum: -0.4 }), orang("pasar", g, -13.4, 1.8, { kepala: [0.6, 0.1], tangan: [[-0.14, 1.12], [0.3, 0.7]], jari: ["buka", "genggam"], senyum: -0.4 })],
    benda: (g, n) => ({ truk: { x: JEPIT, kempis: 0 }, antre: ANTRE.map(([x, w], i) => [x - 7 * (1 - halus(-20, 0.55 * n + i * 6, g)) * (i ? 1 : 0), w] as [number, string]) }) },
  { id: "ahli", jauh: 1.35, ucap: [], min: 0, kamera: [[-5.7, 1.7, 7.8], [-5.6, 1.6, 7.0], [-5.45, 1.25, 1.5], [-5.45, 1.2, 1.5], 44], orang: (g) => ramai(g, 40), benda: () => macet() },
  { id: "potong1", jauh: 1.35, ucap: [["m1", 6], ["p2", 12]], sisa: 6, kamera: [[-5.4, 1.55, 6.3], [-5.35, 1.5, 5.9], [-5.3, 1.25, 1.8], [-5.3, 1.25, 1.8], 42],
    orang: (g, n, t) => { const m = t("m1"), p = t("p2"), q = halus(m, m + 8, g) * (1 - halus(p + 4, p + 14, g)); return [
      orang("karso", g, -4.75, 2.0, { ucap: [["m1", m]], kepala: [kunci(g, [[0, -0.6], [m + 4, 0.7], [p, -0.75]]), 0.1], mata: [kunci(g + 4, [[0, -0.7], [m + 4, 0.8], [p, -0.9]]), 0.2], alisMiring: 0.7, senyum: 0.1, tangan: [[-0.3, 0.7], [campur(0.3, 0.52, q), campur(0.7, 1.36, q)]], jari: ["genggam", "tunjuk"] }),
      orang("jupri", g, -5.85, 1.95, { ucap: [["p2", p]], kepala: [0.75, 0], mata: [0.9, kunci(g, [[0, 0], [p - 6, -0.2]])], buka: kunci(g, [[0, 1], [m + 10, 1.2], [p - 4, 0.65]]), senyum: -0.6, alis: 0.3, tangan: [[-0.3, 0.68], isyarat(g, p, 0.45, 0.98)], jari: ["genggam", "buka"], keringat: 0.7 })]; }, benda: () => macet() },
  { id: "potong2", jauh: 1.5, ucap: [["m2", 3], ["p3", 10]], sisa: 10, kamera: [[-5.0, 1.5, 5.6], [-5.1, 1.5, 5.2], [-5.25, 1.27, 1.8], [-5.3, 1.27, 1.8], 42],
    orang: (g, n, t) => { const m = t("m2"), p = t("p3"); return [
      orang("karso", g, -4.75, 2.0, { ucap: [["m2", m]], kepala: [kunci(g, [[0, -0.7], [m + 14, 0.6], [p, -0.6]]), 0.05], alisMiring: 0.5, senyum: 0.3, tangan: [[-0.3, 0.7], isyarat(g, m + 8, 0.5, 1.12)], jari: ["genggam", "buka"] }),
      orang("jupri", g, -5.85, 1.95, { ucap: [["p3", p]], kepala: [0.6, 0.05], mata: [0.7, 0], buka: kunci(g, [[0, 1], [m + 20, 1.3], [p, 1.1]]), alis: 0.8, alisMiring: -0.6, senyum: -0.9, keringat: 1, tangan: [[campur(-0.3, -0.16, halus(p, p + 8, g)), campur(0.68, 1.3, halus(p, p + 8, g))], [campur(0.3, 0.16, halus(p, p + 8, g)), campur(0.68, 1.3, halus(p, p + 8, g))]], jari: ["buka", "buka"] })]; }, benda: () => macet() },
  { id: "tarik", jauh: 1.35, ucap: [["n6", 4]], potong: ["n6", 2], kamera: [[-8.4, 1.6, 8.2], [-8.3, 1.55, 7.6], [-7.4, 1.05, 0.8], [-7.3, 1.05, 0.8], 45],
    orang: (g) => { const h = 0.05 * Math.sin(g / 2.4); return (["karso", "ojek", "jupri"] as const).map((s, i) => orang(s, g + i * 9, -7.35 - i * 0.92, 1.35 + i * 0.1, { condong: -0.26 + h, naik: -0.07, kaki: [[-0.3, 0], [0.16, 0]], kepala: [0.6, 0.2], buka: 0.35, alisMiring: 0.9, senyum: -0.7, mulut: 0.25, keringat: 1, tangan: [[0.12, 0.9], [0.38, 0.92]] })); },
    benda: (g) => ({ truk: { x: JEPIT, kempis: 0, guncang: Math.sin(g / 1.5) }, tali: 1 }) },
  { id: "dorong", jauh: 1.15, ucap: [], min: 0, kamera: [[-8.8, 1.5, 6.6], [-8.6, 1.45, 6.1], [-6.1, 1.2, 0.8], [-6.0, 1.25, 0.8], 44], potong: ["n6", 4],
    orang: (g) => { const h = 0.05 * Math.sin(g / 2.1); return [["jupri", -6.62, 0.9], ["ojek", -6.72, 1.6], ["karso", -7.4, 1.75]].map(([s, x, z], i) => orang(s as "jupri", g + i * 7, x as number, z as number, { condong: 0.24 + h, naik: -0.06, kaki: [[-0.36, 0.0], [0.02, 0]], kepala: [0.6, -0.35], buka: 0.3, alisMiring: 0.9, senyum: -0.6, mulut: 0.3, keringat: 1, tangan: i === 2 ? [[0.42, 1.0], [0.52, 0.86]] : [[0.5, 1.08], [0.55, 0.9]], jari: ["buka", "buka"] })); },
    benda: (g) => ({ truk: { x: JEPIT, kempis: 0, guncang: Math.sin(g / 1.3) } }) },
  { id: "makin", ucap: [], min: 0, kamera: [[-4.1, 2.75, 2.5], [-3.6, 2.85, 2.2], [-1.7, 2.98, 0.6], [-1.7, 3.0, 0.6], 34], guncang: (g) => 0.006 * Math.sin(g * 2.1), benda: (g) => ({ truk: { x: JEPIT + 0.004 * Math.sin(g / 1.2), kempis: 0, guncang: 0.5 * Math.sin(g / 1.1) } }) },
  { id: "jongkok", jauh: 1.25, ucap: [["n7", 6]], potong: ["n7", 7], kamera: [[-5.8, 1.5, 7.6], [-4.9, 1.05, 5.4], [-5.0, 1.2, 1.4], [-4.4, 0.72, 1.3], 44],
    orang: (g, n, t) => { const a = t("n7", 4), { j, u } = jalanMasuk(g, 4, a - 2, [-1.9, 1.95], [RODA_BELAKANG + 0.85, 1.42], uT, 0.34), d = halus(a, a + 14, g); return [...ramai(g, 70).slice(0, 1), ramai(g, 70)[2],
      orang("tito", g, j.x, j.z, { ...u, naik: u.naik - 0.29 * d, kaki: d > 0 ? [[campur(u.kaki[0][0], -0.17, d), u.kaki[0][1]], [campur(u.kaki[1][0], 0.17, d), u.kaki[1][1]]] : u.kaki, kepala: [-0.7, campur(0.1, -0.1, d)], mata: [-0.9, 0], senyum: 0.3, alis: 0.5 * d, tangan: [[-0.26 + 0.1 * j.ayun, campur(0.8, 0.58, d)], [campur(0.24, 0.34, d) + 0.1 * j.ayun, campur(0.82, 0.55, d)]] })]; },
    benda: (g, n, t) => { const a = t("n7", 4), { j } = jalanMasuk(g, 4, a - 2, [-1.9, 1.95], [RODA_BELAKANG + 0.85, 1.42], uT, 0.34), d = halus(a, a + 14, g); return { ...macet(), bola: { pos: [j.x + campur(0.02, 0.42, d), campur(0.6, 0.13, d), j.z + 0.14], putar: -3 * d } }; } },
  { id: "lihat", ucap: [], min: 0, kamera: [[-4.7, 0.95, 4.3], [-4.5, 2.35, 3.3], [-4.3, 0.75, 1.0], [-1.75, 3.0, 0.7], 40], orang: (g, n) => [titoJongkok(g, { kepala: [kunci(g, [[0, -0.6], [0.3 * n, 0.7, 10]]), kunci(g, [[0, -0.2], [0.3 * n, 0.8, 10]])], mata: [kunci(g + 4, [[0, -0.8], [0.3 * n, 0.8, 8]]), kunci(g + 4, [[0, -0.2], [0.3 * n, 1, 8]])], buka: 1.2, alis: 0.7, tangan: [[-0.26, 0.55], [0.28, 0.55]] })], benda: () => ({ ...macet(), bola: { pos: [RODA_BELAKANG + 1.5, 0.13, 1.6] } }) },
  { id: "tanya", jauh: 1.35, ucap: [["l1", 8], ["p4", 12]], sisa: 10, kamera: [[-4.9, 1.45, 5.9], [-4.95, 1.4, 5.4], [-5.0, 1.12, 1.8], [-5.05, 1.12, 1.8], 42],
    orang: (g, n, t) => { const l = t("l1"), p = t("p4"), q = halus(p - 2, p + 7, g); return [
      orang("jupri", g, -5.6, 1.85, { ucap: [["p4", p]], kepala: [kunci(g, [[0, -0.6], [l + 6, 0.7]]), kunci(g, [[0, 0], [l + 6, -0.5]])], mata: [kunci(g + 4, [[0, -0.8], [l + 6, 0.8]]), kunci(g + 4, [[0, 0], [l + 6, -0.8]])], senyum: -0.3, alis: 0.4, keringat: 0.6, tangan: [[-0.3, 0.68], [campur(0.3, 0.4, q), campur(0.68, 1.18, q)]], jari: ["genggam", "dua"] }),
      orang("tito", g, -4.35, 2.05, { ucap: [["l1", l]], kepala: [-0.6, 0.6], mata: [-0.7, 0.9], senyum: 0.4, alis: 0.5, tangan: [isyarat(g, l, -0.36, 1.05), [0.3, 0.66]], jari: ["tunjuk", "genggam"] })]; }, benda: () => macet() },
  { id: "ide", ucap: [["n8", 4]], potong: ["n8", 7], kamera: [[-4.35, 1.1, 4.3], [-4.35, 1.05, 3.6], [-4.35, 0.82, 2.05], [-4.35, 0.84, 2.05], 40],
    orang: (g, n, t) => { const a = t("n8", 2), k = halus(a, a + 5, g); return [orang("tito", g, -4.35, 2.05, { kepala: [kunci(g, [[0, -0.5], [a, 0.1]]), 0.35], mata: [kunci(g, [[0, -0.6], [a, 0.5]]), 0.8], buka: 1 + 0.3 * k, alis: k, senyum: campur(0, 1, k), mulut: 0.4 * k, kaget: k, naik: 0.05 * Math.max(0, pegas(g, a, 1.6, 4)), tangan: [[-0.3, 0.68], [campur(0.3, 0.34, k), campur(0.66, 1.4, k)]], jari: ["genggam", "tunjuk"] })]; }, benda: () => macet() },
  { id: "bangku", ucap: [], potong: ["n8", 15], kamera: [[-9.3, 0.95, 1.2], [-9.2, 0.85, 0.5], [-8.95, 0.5, -3.9], [-8.95, 0.45, -3.9], 40],
    orang: (g, n, t) => { const a = t("n8", 12), d = Math.sin((g - a) / 2.2) * halus(a - 4, a + 4, g); return [orang("tito", g, -8.55, -3.35, { ...jongkok, condong: 0.12 + 0.07 * d, kepala: [-0.7, -0.4], mata: [-0.8, -0.6], buka: 0.6, alisMiring: 0.8, senyum: -0.6, tangan: [[-0.66 + 0.03 * d, 0.5], [-0.5 + 0.03 * d, 0.36]], jari: ["buka", "buka"] })]; },
    benda: (g, n, t) => { const a = t("n8", 12), d = Math.sin((g - a) / 2.2) * halus(a - 4, a + 4, g); return { truk: { x: 30, kempis: 0 }, bangku: [-9.55, 0, -4.05], bola: { pos: [-9.25 + 0.02 * d, 0.2, -3.95], r: 0.2 } }; } },
  { id: "lepasbola", ucap: [], min: 0, kamera: [[-9.1, 0.8, -0.2], [-8.9, 0.75, -0.5], [-8.75, 0.45, -3.8], [-8.65, 0.42, -3.6], 40],
    orang: (g, n) => { const a = 0.52 * n, k = halus(a, a + 8, g); return [orang("tito", g, -8.35, -3.35, { ...jongkok, kepala: [-0.6, -0.3], mata: [-0.8, -0.6], buka: 1 + 0.2 * k, senyum: campur(0.1, 1, k), mulut: 0.5 * k, alis: k, tangan: [[campur(-0.62, -0.42, k), campur(0.5, 0.86, k)], [campur(-0.35, 0.42, k), campur(0.45, 0.9, k)]], jari: [k > 0.5 ? "buka" : "tunjuk", "buka"] })]; },
    benda: (g, n) => { const a = 0.52 * n, k = halus(a, a + 16, g); return { truk: { x: 30, kempis: 0 }, bangku: [-9.55, 0, -4.05], desis: { pos: [-9.12, 0.26, -3.78], kuat: 1 - halus(a - 4, a + 2, g) }, bola: { pos: [campur(-9.25, -8.75, k), 0.2, campur(-3.95, -3.1, k)], r: 0.2, kempis: halus(4, a, g), putar: -2.6 * k } }; } },
  { id: "tekan", jauh: 1.35, ucap: [], min: 52, kamera: [[-4.9, 0.9, 3.7], [-4.8, 0.78, 3.1], [-4.6, 0.5, 1.1], [-4.65, 0.45, 1.1], 40],
    orang: (g) => [titoJongkok(g, { senyum: 0.7 })], benda: (g, n) => ({ ...macet(campur(0, 0.5, halus(8, n, g))), desis: { pos: pentil, kuat: halus(6, 11, g) } }) },
  { id: "hei", jauh: 1.45, ucap: [["p5", 6], ["l2", 10]], sisa: 8, kamera: [[-5.0, 1.5, 6.1], [-5.0, 1.35, 5.5], [-5.1, 1.1, 1.6], [-5.0, 1.0, 1.6], 43],
    orang: (g, n, t) => { const p = t("p5"), l = t("l2"), { j, u } = jalanMasuk(g, 0, 18, [-7.4, 1.9], [-5.8, 1.85], uJ, 0.5, 0.8), k = halus(p - 2, p + 5, g) * (1 - halus(l + 10, l + 24, g)); return [
      orang("jupri", g, j.x, j.z, { ...u, ucap: [["p5", p]], kepala: [0.7, -0.45], mata: [0.8, -0.8], buka: 1 + 0.3 * k, alis: 0.9 * k, alisMiring: 0.5 * k, senyum: -0.7, kaget: k, tangan: [[campur(u.tangan[0][0], -0.42, k), campur(0.68, 1.4, k)], [campur(u.tangan[1][0], 0.42, k), campur(0.68, 1.4, k)]], jari: ["buka", "buka"] }),
      titoJongkok(g, { ucap: [["l2", l]], kepala: [kunci(g, [[0, -0.7], [p + 10, -0.45]]), kunci(g, [[0, -0.1], [p + 10, 0.65]])], mata: [kunci(g, [[0, -0.8], [p + 8, -0.6]]), kunci(g, [[0, 0], [p + 8, 0.9]])], senyum: 0.6, tangan: [[-0.6, 0.62], isyarat(g, l + 20, 0.36, 0.72)], jari: ["tunjuk", "buka"] })]; },
    benda: (g, n) => ({ ...macet(campur(0.5, 0.75, g / n)), desis: { pos: pentil, kuat: 0.9 } }) },
  { id: "diam", jauh: 1.65, ucap: [["n9", 8]], sisa: 8, kamera: [[-5.6, 1.55, 6.2], [-5.6, 1.5, 5.3], [-5.6, 1.33, 1.8], [-5.6, 1.35, 1.8], 42],
    orang: (g, n, t) => { const a = t("n9", 3), q = (i: number) => kunci(g, [[0, 0.6], [a + i * 5, i % 2 ? 0.75 : -0.7], [a + 26 + i * 3, 0.6]]), s = halus(a + 24, a + 34, g); return (["ojek", "jupri", "karso", "pasar"] as const).map((x, i) => orang(x, g, -6.8 + i * 0.83, 1.9 + (i % 2) * 0.1, { kepala: [q(i), -0.15], mata: [q(i), -0.2], buka: i === 2 ? 0.8 : 1.1, alis: campur(0.2, 0.9, s), senyum: campur(-0.4, 0.2, s), tangan: i === 2 ? [[-0.3, 0.7], [0.1, 1.05]] : [[-0.27, 0.72], [0.27, 0.72]] })); }, benda: () => macet(0.6) },
  { id: "udara", ucap: [["n10", 4]], potong: ["n10", 12], kamera: [[-5.6, 0.72, 3.9], [-5.3, 0.62, 3.35], [-4.75, 0.55, 0.9], [-4.75, 0.52, 0.9], 40],
    benda: (g, n, t) => { const a = t("n10", 2), b = t("n10", 7), k = halus(b, b + 34, g), s = halus(a, a + 10, g); return { truk: { x: JEPIT, kempis: k }, desis: { pos: pentil, kuat: halus(b - 4, b + 4, g) }, panah: [-0.28, 0, 0.28].map((x, i) => ({ pos: [RODA_BELAKANG + x, 0.12 - 0.04 * k + 0.02 * Math.sin(g / 5 + i), 1.12] as V3, s: s * campur(1.0, 0.45, k), warna: "#5fd0f0" })) }; } },
  { id: "turun", ucap: [], min: 0, kamera: [[-8.2, 1.7, 5.9], [-7.5, 1.75, 5.5], [-4.4, 1.6, 0], [-4.0, 1.75, 0], 44], benda: (g, n) => { const k = halus(0, n - 4, g); return { truk: { x: JEPIT, kempis: k }, panah: [-5.2, -4, -2.8].map((x, i) => ({ pos: [x, 2.72 - 0.12 * k + 0.03 * Math.sin(g / 5 + i), 1.2] as V3, s: 1.7 * halus(i * 3, 8 + i * 3, g), warna: "#ffd84a", naik: -1 })) }; } },
  { id: "senti", ucap: [["n11", 3]], sisa: 5, kamera: [[-2.7, 2.95, 3.0], [-2.4, 2.965, 2.6], [-1.62, 2.985, 1.0], [-1.62, 2.985, 1.0], 28], benda: (g, n, t) => ({ truk: { x: JEPIT - 0.0, kempis: halus(4, t("n11", 5), g) } }) },
  { id: "rata", jauh: 1.2, ucap: [["n12", 5]], potong: ["n12", 11], kamera: [[-9.0, 1.7, 7.4], [-7.4, 1.5, 7.0], [-5.2, 0.9, 0.6], [-3.6, 0.95, 0.6], 46],
    orang: (g) => [titoJongkok(g, { senyum: 0.8 }), orang("ojek", g, -1.55, 1.55, { ...jongkok, kepala: [0.6, -0.4], mata: [0.8, -0.6], tangan: [[0.3, 0.56], [0.56, 0.6]], jari: ["genggam", "tunjuk"] }), orang("karso", g, -6.75, 1.5, { condong: 0.1, kepala: [0.6, -0.3], mata: [0.8, -0.5], tangan: [[-0.12, 0.7], [0.4, 1.0 + 0.06 * Math.sin(g / 5)]], jari: ["genggam", "tunjuk"], senyum: 0.5 })],
    benda: (g, n) => ({ truk: { x: JEPIT, kempis: campur(0.55, 1, g / n) }, desis: { pos: pentil, kuat: 1 } }) },
  { id: "mundur", jauh: 1.1, ucap: [], min: 74, kamera: [[-6.6, 2.0, 6.8], [-7.6, 2.0, 7.2], [-3.4, 1.8, 0], [-4.6, 1.7, 0], 45],
    orang: (g, n) => { const x = campur(JEPIT, -3.0, halus(0, n * 1.25, g)); return [sopir(g, x, { kepala: [-0.85, 0], mata: [-1, 0], buka: 1.15, senyum: -0.2, alis: 0.6, keringat: 1, tangan: [[-0.12, 1.0], [0.3, 1.0]] }), orang("karso", g, -5.9, 2.3, { kepala: [0.6, 0.1], mata: [0.8, 0.3], tangan: [[-0.44, 1.15 + 0.12 * Math.sin(g / 5)], [0.44, 1.15 + 0.12 * Math.sin(g / 5)]], jari: ["buka", "buka"], senyum: 0.3 })]; },
    benda: (g, n) => ({ truk: { x: campur(JEPIT, -3.0, halus(0, n * 1.25, g)), kempis: 1, guncang: 0.6 * Math.sin(g / 2) } }) },
  { id: "lepas", jauh: 1.45, ucap: [["n13", 8]], sisa: 34, kamera: [[-6.2, 1.5, 8.0], [-6.0, 1.45, 7.0], [-5.7, 1.3, 1.6], [-5.7, 1.25, 1.6], 45],
    orang: (g, n, t) => { const a = t("n13", 2); return (["ojek", "karso", "tito", "jupri", "pasar"] as const).map((x, i) => { const y = sorak(g, i * 5, a), k = halus(a, a + 7, g); return orang(x, g, -7.5 + i * 0.93, 2.0 + (i % 2) * 0.12, { kaki: [[-0.13, y], [0.13, y]], naik: y, kepala: [i < 2 ? 0.4 : i > 2 ? -0.4 : 0, 0.2 * k], buka: 1 + 0.15 * k, senyum: campur(-0.2, 1, k), mulut: 0.75 * k, alis: k, tangan: [[campur(-0.3, -0.42, k), campur(0.68, 1.42, k)], [campur(0.3, 0.42, k), campur(0.68, 1.42, k)]], jari: ["buka", "buka"] }); }); },
    benda: () => ({ truk: { x: -4.4, kempis: 1 } }) },
  { id: "nyata", ucap: [["n14", 4]], sisa: 6, kamera: [[-9.4, 2.3, 7.2], [-8.6, 2.2, 6.8], [-3.6, 2.35, 0], [-3.4, 2.4, 0], 46], benda: (g) => ({ truk: { x: JEPIT, kempis: 0.6 }, desis: { pos: pentil, kuat: 1 }, kereta: undefined, antre: [], tali: undefined, bola: undefined, pompa: g < 0 ? 0 : undefined }) },
  { id: "jangan", jauh: 1.15, ucap: [["n15", 4]], potong: ["n15", 4], kamera: [[-5.0, 1.45, 5.2], [-5.0, 1.4, 4.7], [-5.0, 1.22, 1.8], [-5.0, 1.24, 1.8], 42], orang: (g, n, t) => { const a = t("n15", 1); return [orang("jupri", g, -5.0, 1.85, { kepala: [0.5 * Math.sin((g - a) / 5) * halus(a, a + 6, g), 0], mata: [0, 0], buka: 0.9, senyum: -0.4, alisMiring: 0.5, tangan: [[-0.34, 1.12], [0.34, 1.12]].map(([x, y], i) => [x + 0.09 * Math.sin((g - a) / 3.4) * (i ? -1 : 1), y]) as [Titik, Titik], jari: ["buka", "buka"] })]; }, benda: () => ({ truk: { x: JEPIT, kempis: 0 } }) },
  { id: "tekanan", ucap: [], potong: ["n15", 9], kamera: [[-6.2, 0.7, 3.4], [-5.9, 0.62, 2.9], [-4.86, 0.5, 0.9], [-4.86, 0.48, 0.9], 40], benda: (g) => ({ truk: { x: JEPIT, kempis: 0 }, panah: [-0.29, 0, 0.29].map((x, i) => ({ pos: [RODA_BELAKANG + x, 0.1 + 0.02 * Math.sin(g / 3 + i * 2), 1.12] as V3, s: 1.02 * halus(i * 2, 8 + i * 2, g), warna: "#ff6a4a" })) }) },
  { id: "jembatan", ucap: [], min: 0, kamera: [[-11.5, 1.9, 9.0], [-10.6, 1.8, 8.2], [-1.4, 3.6, -1.0], [-1.2, 3.7, -1.0], 44], orang: (g) => [orang("karso", g, -6.75, 3.1, { kepala: [0.75, 0.6], mata: [0.8, 0.9], senyum: 0, alis: 0.5, tangan: [[-0.3, 0.7], [0.18, 1.32]], jari: ["genggam", "buka"] })], benda: (g) => ({ truk: { x: -14, kempis: 0 }, kereta: -8 + g * 0.45 }) },
  { id: "cucu", jauh: 1.2, ucap: [["m3", 8], ["l3", 12]], sisa: 26, kamera: [[-5.5, 1.4, 5.6], [-5.5, 1.3, 5.0], [-5.5, 1.05, 1.8], [-5.5, 1.02, 1.8], 42],
    orang: (g, n, t) => { const m = t("m3"), l = t("l3"), k = halus(l + 12, l + 20, g); return [
      orang("karso", g, -5.95, 1.95, { ucap: [["m3", m]], kepala: [kunci(g, [[0, 0.7], [m + 34, -0.3], [l, 0.7]]), kunci(g, [[0, -0.5], [m + 34, 0], [l, -0.6]])], mata: [kunci(g, [[0, 0.8], [m + 32, -0.4], [l, 0.9]]), kunci(g, [[0, -0.7], [m + 32, 0], [l, -0.8]])], buka: 1 + 0.35 * k, alis: k, senyum: campur(0.8, -0.1, k), mulut: 0.35 * k, kaget: k, tangan: [[-0.3, 0.7], [campur(0.44, 0.3, k), campur(0.86, 1.2, k)]], jari: ["genggam", "buka"] }),
      orang("tito", g, -5.1, 2.05, { ucap: [["l3", l]], kepala: [-0.55, 0.5], mata: [-0.7, 0.8], buka: campur(1, 0.7, halus(l, l + 6, g)), senyum: 0.3, tangan: [[-0.27, 0.7], [0.27, 0.7]] })]; }, benda: () => ({ truk: { x: -4.4, kempis: 1 } }) },
  { id: "pamit", jauh: 1.2, ucap: [["p6", 14], ["l4", 6]], sisa: 26, kamera: [[-6.6, 1.65, 6.4], [-6.9, 1.6, 6.0], [-5.65, 1.55, 1.2], [-6.05, 1.5, 1.2], 45],
    orang: (g, n, t) => { const p = t("p6"), l = t("l4"), x = xPamit(g, p, l), k = halus(l + 24, l + 32, g); return [
      sopir(g, x, { ucap: [["p6", p]], kepala: [campur(0.1, 0.5, k), campur(0, -0.6, k)], mata: [campur(0, 0.4, k), campur(0, -1, k)], senyum: campur(1, -0.7, k), buka: 1 + 0.25 * k, alis: k, kaget: k, tangan: [[campur(-0.34, -0.16, k), 1.3 - 0.2 * k + 0.09 * (1 - k) * Math.sin(g / 3)], [0.3, 1.0]], jari: ["buka", "genggam"], naik: 0.02 * Math.sin(g / 2.6) * (1 - k) }),
      orang("tito", g, -5.35, 2.35, { ucap: [["l4", l]], kepala: [-0.5, 0.45], mata: [-0.6, 0.7], senyum: 0.2, alis: 0.5, tangan: [isyarat(g, l, -0.46, 0.98), [0.3, 0.68]], jari: ["tunjuk", "genggam"] })]; },
    benda: (g, n, t) => { const x = xPamit(g, t("p6"), t("l4")); return { truk: { x, kempis: 1, guncang: 2.4 * Math.sin(g / 2.6) * (g < t("l4") + 24 ? 1 : 0) } }; } },
  { id: "ajak", jauh: 1.25, ucap: [["n16", 6]], sisa: 24, kamera: [[-5.6, 1.5, 6.6], [-5.6, 1.4, 5.5], [-5.6, 1.15, 1.9], [-5.6, 1.12, 1.9], 42],
    orang: (g, n, t) => { const a = t("n16", 12), b = t("n16", 14), k = halus(a, a + 7, g), l = halus(b, b + 7, g); return [
      orang("karso", g, -6.2, 1.95, { kepala: [kunci(g, [[0, 0], [b + 6, 0.7]]), 0], buka: 1 + 0.15 * k, senyum: 0.9, alis: k, tangan: [[-0.3, 0.7], [campur(0.3, 0.3, k), campur(0.74, 1.12, k)]] }),
      orang("tito", g, -4.95, 2.05, { kepala: [kunci(g, [[0, 0], [a, -0.6], [b, 0]]), 0.1], senyum: 1, alis: l, tangan: [[-0.12, 0.98 - 0.14 * ayunPompa(g, b)], [0.12, 0.98 - 0.14 * ayunPompa(g, b)]] })]; },
    benda: (g, n, t) => ({ ...macet(0.4), gergaji: true, pompa: ayunPompa(g, t("n16", 14)) }) },
];
const ayunPompa = (g: number, b: number) => (g < b ? 0 : (1 - Math.cos((g - b) / 2.6)) / 2);
function xTabrak(g: number) { return g < 26 ? JEPIT - 0.105 * (26 - g) : JEPIT - 0.03 * Math.abs(pegas(g, 26, 3, 6)); }
function xPamit(g: number, p: number, l: number) { return -5.0 - 0.02 * jepit(g - p - 16, 0, l + 24 - p - 16); }
// Adegan tanpa ucapan sendiri tetapi masih di tengah kalimat adegan sebelumnya: panjangnya sampai kalimat itu habis
export const { cerita, totalCerita, shotDi, dialog } = susun<Benda>(NASKAH);
