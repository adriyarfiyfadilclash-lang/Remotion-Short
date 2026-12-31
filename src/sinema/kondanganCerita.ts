// "Sudah Kenyang, Baru Sadar Salah Kondangan": Aula A dan Aula B memakai denah yang sama (pelaminan di z = -4,4); halaman depan di z = 60.
import { Adegan, buatPanggung, diam, gayaBiasa, halus, jln, kamera, KunciTangan, naikTurun, Orang3, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { bukaMuka, dudukkan, pembidik } from "./stik3d/bidik";
import { ORANG } from "./stik3d/pemeran2";
import { BURHAN, DEDI, DENI, FOTOGRAFER, IBU_SALIM, NISA, RAHMAT, RANI, RINA_A, SALIM } from "./stik3d/pemeran3";
import bicara from "./kondanganBicara.json";
import kata from "./kondanganKata.json";
import naskah from "./kondanganNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 6], ["s1", 10], ["b1", 8], ["n2", 16], ["b2", 10], ["s2", 10], ["b3", 8], ["n3", 13], ["s3", 13], ["b4", 9], ["l1", 52], ["s4", 24], ["b5", 9], ["f1", 15], ["b6", 8], ["f2", 8], ["n4", 34], ["s5", 16], ["n5", 12], ["b7", 16], ["s6", 34], ["b8", 9], ["l2", 18], ["s7", 24], ["n6", 14], ["l3", 80], ["b9", 14], ["l4", 11], ["b10", 11], ["l5", 18], ["n7", 18], ["s8", 20], ["b11", 13], ["r1", 74], ["b12", 34], ["r2", 16], ["n8", 20], ["n9", 13], ["l6", 15], ["s9", 44]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 52, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const LUAR = A0("n2"), MASUK = M["l1"] - 38, MB = M["r1"] - 68, PULANG = A0("n8"), FOTO = E("l6") + 6, AKHIR = E("s9") + 8;
export const tempat = (f: number): "A" | "B" | "luar" => (f >= LUAR && f < MASUK ? "luar" : f >= MB && f < PULANG ? "B" : "A");
/** Kilat kamera. */
export const KILAT = [22, K("n1", 6), E("f2") + 7, E("f2") + 24], kilat = (f: number) => KILAT.reduce((a, k) => Math.max(a, f < k ? 0 : Math.exp(-(f - k) / 4)), 0);
/** 200 kursi: sepuluh lajur, dua puluh baris. */
export const KURSI: T2[] = Array.from({ length: 20 }, (_, j) => [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => [(i <= 0 ? i - 1 : i) * 0.68 + (i <= 0 ? -0.15 : 0.15), 1.5 + j * 0.82] as T2)).flat();
const kursi = (lajur: number, baris: number) => KURSI[baris * 10 + lajur];
export const KOTAK: V3 = [-2.9, 0.66, -1.55], MASUKTANGAN = E("b7") + 6, LEPAS = A0("n6") + 4;
export const TARIK = (f: number) => (f < MASUKTANGAN + 8 || f >= LEPAS ? 0 : naikTurun(f, M["s6"] + 4, LEPAS, 8, 6) * Math.sin(f / 2.7));
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3, FT: T2 = [0.16, -2.85], KT: T2 = [-2.86, -0.86], DEPAN: T2 = [0.42, 65], BANGKU = kursi(5, 0);
export const AMPLOP = K("n3", 2);
const L = { kam: v(0.1, 1.35, 0.2), pinggan: v(3.6, 0.75, -0.7), burhan: (f: number) => A.mata("burhan", f), nisa: (f: number) => A.mata("nisa", f), salim: (f: number) => A.mata("salim", f), rahmat: (f: number) => A.mata("rahmat", f), kotak: v(-2.9, 0.9, -1.5), papan: v(0, 2.6, -4.3), kursi: v(0, 0.6, 7), aulaA: v(-2.6, 2.6, 60), aulaB: v(2.6, 2.6, 60) };
const PIRING: KunciTangan[] = [[-20, LUAR - 1, [-0.24, 0.84, 0.46], null], [K("b5", 1), E("s5") + 6, [-0.24, 0.84, 0.46], null]];
const PERAN: Record<string, Peran> = {
  burhan: { rupa: BURHAN, benih: 13, jalan: [diam(FT), diam(DEPAN, LUAR), jln(DEPAN, [-2.3, 61.3], K("b4", 2) + 2), jln([-4.75, 0.5], [-3.5, 0.3], MASUK + 3, MASUK), diam([2.86, -0.7], M["s4"] - 18), diam([1.95, -2.75], A0("f1")), jln([1.95, -2.75], FT, M["f2"] + 3, undefined, 9), jln([-1.3, -0.4], KT, A0("b7") + 2, A0("b7"), 13), diam([0.8, 0.4], A0("n7")), jln([-4.75, 0.5], [-3.36, 0.16], MB + 4, MB, 14), diam([0.62, 0.1], PULANG)],
    hadap: [[0, [0.1, 9]], [LUAR, [0.2, 70]], [MASUK, [9, 0]], [M["s4"] - 18, [9, -0.7]], [A0("f1"), [0.4, 9]], [M["s5"] - 6, [0.4, 9]], [A0("b7"), [-2.9, -9]], [M["l2"] - 2, [-2.0, 0.5]], [M["s7"] - 4, [0, 5]], [M["l3"] - 6, [-2.0, 0.5]], [A0("n7"), [0.8, -9]], [MB, [9, 0.2]], [M["b12"] - 10, [-2.5, 1.3]], [PULANG, [1.6, -0.3]]],
    lihat: [[0, L.kam], [K("n1", 4), v(0.4, 0.95, 0.2)], [M["s1"], L.nisa], [LUAR, v(0.4, 0.7, 65.5)], [M["b2"], L.aulaA], [M["s2"] + 4, L.nisa], [M["b3"] + 14, v(2.0, 1.5, 70)], [A0("n3"), v(0.4, 0.75, 65.6)], [M["s3"], L.nisa], [M["b4"], L.aulaA], [MASUK, L.salim], [M["s4"] - 18, L.pinggan], [M["b5"], L.nisa], [K("b5", 1), L.pinggan], [A0("f1"), L.kam], [M["b6"], v(1.9, 0.5, -1.5)], [M["f2"] + 4, L.kam], [K("n4", 4), v(0.2, 0.8, -1)], [M["s5"], L.nisa], [K("s5", 5), L.papan], [A0("b7"), v(0.4, 1.3, -1)], [M["b7"], L.kotak], [M["s6"] + 6, L.nisa], [M["b8"] + 6, L.kotak], [M["l2"], L.salim], [M["s7"], L.kursi], [M["l3"] - 10, L.salim], [K("b9", 6), L.kotak], [M["l4"], L.salim], [K("b10", 2), v(-2.2, 1.2, 1.6)], [M["l5"], L.salim], [MB, L.rahmat], [M["b12"], v(-2.9, 0.8, 0.3)], [M["r2"], L.rahmat], [PULANG, L.salim]],
    gaya: (f, b) => { const G = gayaBiasa(DLG, "burhan", BURHAN, f, b, [...PIRING, [LUAR, A0("n3"), null, [0.16, 0.82, 0.42]], [A0("n3"), M["s3"] - 3, [-0.12, 0.9, 0.46], [0.16, 0.9, 0.46]], [M["s3"] - 2, MASUK - 1, null, [0.16, 0.82, 0.42]], [MASUK, E("l1") + 6, null, [0.18, 0.86, 0.42]], [M["s4"] - 12, M["b5"], [-0.18, 0.8, 0.4], [0.24, 0.92, 0.5], 0.02], [K("b9", 6), E("b9"), null, [0.3, 0.72, 0.42]], [E("b9") + 4, A0("n7"), [-0.12, 0.86, 0.4], [0.16, 0.86, 0.4]], [MB, M["b12"] - 60, null, [0.2, 0.84, 0.34]], [M["b12"] - 6, E("b12") + 4, null, [0.14, 0.8, 0.56]]], [[0, 0.95, 0.1], [LUAR, 0.75, -0.2], [M["b3"], 0.2, 0.3], [A0("n3"), 0.85, -0.25], [M["b4"], 0.3, 0.8], [MASUK, 0.8, 0.5], [M["s4"] - 14, 0.4, 1], [A0("f1"), 0.9, 0.1], [M["f2"] + 20, 0.5, 0.6], [K("n4", 4), 0.95, -0.3], [M["s5"], 0.9, -0.2], [K("s5", 7), 1, -0.7], [M["b7"], 0.5, 0], [M["s6"], 0.95, -0.4], [M["l2"], 0.95, 0.5], [M["s7"], 0.8, -0.2], [M["b9"], 0.95, -0.4], [M["l5"], 0.95, -0.5], [MB, 0.95, -0.3], [M["r1"], 0.95, -0.2], [M["b12"], 0.9, 0.3], [M["r2"] + 8, 0.7, 0.9], [PULANG, 0.5, 1]]), rogoh = naikTurun(f, MASUKTANGAN, LEPAS, 9, 9), t = TARIK(f), pel = naikTurun(f, PELUK, M["b12"] - 12, 12, 12);
      const kiri: V3 | null = pel > 0.5 ? [-2.32, 0.92, 0.12] : null;
      return { ...G, pegang: rogoh > 0.35 ? [t ? [KOTAK[0] - 0.2, 1.0 + 0.03 * t, KOTAK[2] + 0.24] : null, [KOTAK[0] + 0.03, 0.97 + 0.05 * t, KOTAK[2] + 0.1 + 0.02 * t]] : [kiri, pel > 0.5 ? [-2.32, 0.86, 0.6] : null], condong: [0.1 * rogoh + 0.12 * pel - 0.04 * t, 0, 0] }; } },
  nisa: { rupa: NISA, benih: 31, jalan: [diam([1.35, -1.35]), diam([-0.42, 65.25], LUAR), jln([-0.42, 65.25], [-2.6, 62.1], K("b4", 3) + 4), jln([-5.4, 1.1], [-4.0, 0.85], MASUK + 8, MASUK), diam([2.5, 0.05], M["s4"] - 18), diam([1.35, -1.35], A0("f1")), diam([0.98, -2.3], M["s5"] - 12), jln([-1.9, 0.3], [-3.62, -0.62], A0("b7") + 6, A0("b7"), 13), diam([0.28, 0.98], A0("n7")), jln([-5.4, 1.1], [-4.1, 1.1], MB + 14, MB, 14), diam([-0.12, 0.42], PULANG)],
    hadap: [[0, [0.2, -2.9]], [LUAR, [0.6, 66]], [M["s2"] - 4, [0.42, 65]], [A0("n3"), [0.42, 65.2]], [M["s3"] - 4, [0, 60]], [MASUK, [9, 0]], [M["s4"] - 18, [2.9, -0.7]], [A0("f1"), [0.2, -2.9]], [M["s5"] - 12, [0.2, -2.8]], [A0("b7"), [-2.9, -1.4]], [M["s7"] - 6, [0, 6]], [M["l3"] - 6, [-2, -0.6]], [A0("n7"), [0.83, 1.45]], [MB, [-2.9, 0.3]], [PULANG, [1.5, -0.2]], [FOTO, [0.6, 9]]],
    lihat: [[0, L.burhan], [K("s1", 2), v(-0.6, 1.2, -3.3)], [M["b1"], L.burhan], [LUAR, L.aulaB], [M["b2"], L.burhan], [M["s3"] - 2, L.aulaA], [K("s3", 4), L.aulaB], [K("s3", 5), L.burhan], [MASUK, L.salim], [M["s4"] - 18, v(-0.5, 1.2, -3)], [K("s4", 2), L.burhan], [A0("f1"), L.burhan], [M["s5"], L.papan], [K("s5", 1), L.burhan], [K("s5", 5), L.papan], [K("s5", 7), L.burhan], [A0("b7"), v(-1, 1.2, 1)], [M["b7"] + 10, L.kotak], [K("s6", 2), L.burhan], [M["l2"], L.salim], [M["s7"] - 4, L.kursi], [M["l3"] - 8, L.salim], [M["b9"], L.burhan], [M["l5"], L.salim], [A0("n7"), v(0.83, 1.1, 1.45)], [MB, L.burhan], [PULANG, L.salim], [FOTO, v(0.4, 1.3, 9)], [AKHIR + 14, v(0.66, 1.4, 0.7)]],
    gaya: (f, b) => gayaBiasa(DLG, "nisa", NISA, f, b, [[M["s3"], E("s3") + 4, null, [0.42, 1.12, 0.3]], [K("s5", 5), E("s5") + 4, null, [0.36, 1.18, 0.24]], [M["s5"] - 6, K("s5", 4), [-0.2, 0.86, 0.42], null], [M["s7"], E("s7") + 10, null, [0.32, 0.92, 0.36]], [M["s8"] - 8, E("b11") + 14, null, [0.1, 0.84, 0.46]], [FOTO, TOTAL + 40, [-0.1, 0.72, 0.26], [0.1, 0.72, 0.26]]], [[0, 0.7, -0.1], [LUAR, 0.3, 0.2], [M["s3"], 0.6, -0.1], [MASUK, 0.5, 0.4], [M["s4"], 0.7, 0], [A0("f1"), 0.6, 0.4], [M["s5"], 0.95, -0.5], [A0("b7"), 0.7, -0.2], [M["s6"], 0.95, -0.3], [M["s7"], 0.8, -0.5], [A0("n7"), 0.8, -0.1], [MB, 0.8, 0.1], [PELUK + 14, 0.6, 1], [PULANG, 0.4, 0.8], [FOTO, 0.1, 0]]) },
  salim: { rupa: SALIM, benih: 23, jalan: [diam([1.3, -3.2]), diam([-2.45, 0.15], MASUK), diam([1.3, -3.2], M["s4"] - 18), jln([-0.4, 0.1], [-1.86, -0.62], A0("l2") - 24, M["s5"] + 30, 10), diam([1.3, -3.2], A0("n7")), diam([1.62, -0.35], PULANG)],
    hadap: [[0, [0.6, 9]], [MASUK, [-4.4, 1.2]], [M["s4"] - 18, [0.6, 9]], [A0("l2") - 24, [-2.9, -0.9]], [M["s7"] + 6, [0, 6]], [M["l3"] - 6, [-2.6, 0.5]], [K("l5", 5) - 1, [0, 3]], [A0("n7"), [0.6, 9]], [PULANG, [0.5, 0.2]]],
    lihat: [[0, L.kam], [M["s1"], v(0.16, 1.2, -2.8)], [MASUK, L.burhan], [K("l1", 4), v(2.9, 0.9, -0.7)], [M["s4"] - 18, L.kam], [A0("l2") - 24, L.burhan], [K("l2", 1), L.kotak], [M["s7"] + 8, L.kursi], [M["l3"], v(-1.2, 0.6, 1.6)], [K("l3", 6), v(-2.7, 1.2, 0.3)], [K("b9", 5), L.kotak], [M["l4"], L.burhan], [K("l5", 5), v(-0.8, 0.6, 1.5)], [A0("n7"), L.kam], [PULANG, L.burhan]],
    gaya: (f, b) => gayaBiasa(DLG, "salim", SALIM, f, b, [[MASUK, E("l1") - 24, [-0.62, 1.05, 0.3], [0.62, 1.05, 0.3], 0.02], [K("l1", 4), E("l1") + 8, null, [0.66, 0.98, 0.2]], [M["l3"], K("l3", 5), [-0.14, 0.74, 0.32], [0.14, 0.74, 0.32]], [K("l5", 5), E("l5") + 6, [-0.5, 0.92, 0.3], null], [M["l6"] - 8, FOTO + 200, [-0.3, 0.86, 0.36], [0.3, 0.86, 0.36]]], [[0, 0.3, 0.7], [MASUK, 0.7, 1], [M["s4"] - 18, 0.4, 0.9], [A0("l2") - 24, 0.7, 0], [M["s7"], 0.7, -0.4], [M["l3"], 0.95, -0.4], [M["l4"], 0.7, 0.2], [M["l5"], 0.95, -0.5], [A0("n7"), 0.4, 0.5], [PULANG, 0.6, 1]]) },
  ibu: { rupa: IBU_SALIM, benih: 41, jalan: [diam([-1.35, -3.2])], hadap: [[0, [-0.4, 9]]], lihat: [[0, L.kam], [M["s1"], v(0.16, 1.2, -2.8)], [LUAR, L.kam]], gaya: () => ({ alis: 0.4, senyum: 0.7, tangan: [[-0.12, 0.72, 0.3], [0.12, 0.72, 0.3]] }) },
  rina: { rupa: RINA_A, benih: 53, jalan: [diam([-0.6, -3.3])], hadap: [[0, [-0.2, 9]]], lihat: [[0, L.kam], [K("n1", 4), v(0.16, 1.25, -2.8)], [LUAR, L.kam], [M["f2"], v(0.6, 1.2, -2.8)], [E("f2"), L.kam], [K("n4", 6), v(0.16, 1.25, -2.8)], [PULANG, v(0, 1, 4)]], gaya: (f) => ({ alis: f < LUAR || (f > M["n4"] && f < PULANG) ? 0.8 : 0.4, senyum: f < LUAR ? 0.1 : f >= PULANG ? 1 : 0.5, tangan: [[-0.1, 0.78, 0.36], [0.1, 0.78, 0.36]] }) },
  deni: { rupa: DENI, benih: 61, jalan: [diam([0.24, -3.55]), diam([0.66, 0.55], FOTO)], hadap: [[0, [0.3, 9]], [FOTO, [0.4, 9]]], lihat: [[0, v(0.1, 1.5, -1)], [K("n1", 5), v(0.5, 1.3, -2)], [LUAR, L.kam], [FOTO, v(0.9, 1.25, 4)]], gaya: (f, b) => ({ alis: f < LUAR ? 0.95 : f >= FOTO ? 0.12 : 0.6, senyum: f >= PULANG && f < FOTO ? 0.8 : -0.1, tangan: f >= FOTO ? b.lepas : [[-0.3, 0.7, 0.1], [0.3, 0.7, 0.1]] }) },
  fotografer: { rupa: FOTOGRAFER, benih: 71, jalan: [diam([0.1, -0.35])], hadap: [[0, [0.1, -9]]], lihat: [[0, v(0.16, 1.2, -2.9)]], gaya: (f, b) => gayaBiasa(DLG, "fotografer", FOTOGRAFER, f, b, [[-20, M["f1"], [-0.13, 1.18, 0.4], [0.15, 1.18, 0.4]], [M["f1"], E("f1") + 4, null, [0.13, 1.1, 0.4]], [K("f1", 5), E("f1") + 6, [-0.56, 1.15, 0.36], null, 0.03], [K("f2", 1), K("f2", 4), [-0.5, 1.2, 0.36], null, 0.04], [K("f2", 3), E("n4"), [-0.13, 1.18, 0.4], [0.15, 1.18, 0.4]]], [[0, 0.4, 0.8]]) },
  rahmat: { rupa: RAHMAT, benih: 83, jalan: [diam([-2.05, 0.35], MB), jln([-2.05, 0.35], [-2.5, 0.5], MB + 40)], hadap: [[0, [-1.4, 9]], [MB + 26, [-9, 0.35]], [M["b12"] - 10, [-3.4, 1.7]]],
    lihat: [[0, v(2, 1.2, 1)], [MB + 22, L.burhan], [M["b12"] + 14, v(-3.1, 1.0, 0.35)], [K("r2", 3), L.burhan]],
    gaya: (f, b) => { const G = gayaBiasa(DLG, "rahmat", RAHMAT, f, b, [[E("b12") - 6, PULANG, [-0.12, 0.88, 0.42], [0.12, 0.88, 0.42]]], [[0, 0.3, 0.5], [MB + 24, 0.95, -0.3], [M["r1"], 0.95, -0.4], [M["r2"], 0.95, 0.5], [K("r2", 3), 0.7, 0.95]]), pel = naikTurun(f, PELUK, M["b12"] - 12, 12, 12); return { ...G, pegang: pel > 0.5 ? [[-3.45, 0.9, 0.62], [-3.45, 0.98, 0.1]] : undefined, condong: [0.12 * pel, 0, 0] }; } },
};
/** Pelukan Aula B: dari sesaat sebelum Rahmat bicara. */
const PELUK = M["r1"] - 6;
const A = P.buatOrang(PERAN, true), DD: ReturnType<typeof dudukkan> = (id, R, k, f, o) => dudukkan(P, KB)(id, R, k, f, { alas: 0.24, ...o }), BD = pembidik(A, (x, z) => z > 30 || (Math.abs(x) < 4.7 && z > -4 && Math.hypot(x + 2.9, z + 1.55) > 0.7 && x < 3.2));
const bunga2 = (f: number, id: string) => A.orang(id, f);
const tamu = (i: number, k: T2, f: number, rasa: [number, number] = [0.3, 0.4], toleh = 0) => DD(`tamu${k[0].toFixed(1)}${k[1].toFixed(1)}`, ORANG[i % 12], k, f, { rasa, toleh: toleh + 0.25 * Math.sin(i * 2.3) });
const SEPI: [number, number, number][] = [[2, 8, 3], [4, 1, 5], [6, 6, 6], [8, 3, 9], [9, 8, 11], [11, 2, 14], [1, 7, 8], [3, 4, 12], [7, 9, 6]];
const RAMAI: [number, number, number][] = [0, 1, 2, 3, 4].flatMap((b) => [2, 3, 4, 5, 6, 7].map((a) => [(a * 5 + b * 7) % 12, a, b] as [number, number, number])).filter(([, a, b]) => !(b === 0 && a < 5));
const orang0 = (f: number): Orang3[] => {
  const id = shotDi(f).id, o = (s: string) => bunga2(f, s), T = tempat(f);
  if (T === "luar") return [o("burhan"), o("nisa")];
  const PH = ["rina", "ibu", "salim", "deni"], sepi = () => SEPI.map(([i, a, b]) => tamu(i, kursi(a, b), f));
  if (T === "B") return [o("burhan"), o("nisa"), o("rahmat"), ...(id === "lihat-b" ? RAMAI.slice(0, 14).map(([i, a, b]) => tamu(i, kursi(a, b), f, [0.4, 0.8])) : []), ...(["masuk-b", "tiga-tahun"].includes(id) ? [{ ...o("rina"), id: "rani", rupa: RANI }, { ...o("deni"), id: "dedi", rupa: DEDI }] : [])];
  if (f < LUAR) return [...PH.map(o), o("burhan"), ...(id === "beda" ? [o("nisa")] : [])];
  if (f < M["s4"] - 18) return [o("burhan"), o("nisa"), o("salim")];
  if (f < A0("f1")) return [o("burhan"), o("nisa"), ...(id === "pengantin-mana" ? [] : [])];
  if (f < M["s5"] - 6) return [...PH.map(o), o("burhan"), ...(["foto-heboh"].includes(id) ? [o("fotografer")] : []), ...(id === "geser" ? [o("fotografer")] : [])];
  if (f < A0("b7")) return [o("burhan"), o("nisa"), ...(id === "salah" ? sepi() : [o("rina"), o("deni")])];
  if (id === "kursi" || id === "hening") return sepi();
  if (f < A0("n7")) return [o("burhan"), o("nisa"), ...(f >= A0("l2") - 6 ? [o("salim")] : [])];
  if (f < MB) { return [DD("burhan", BURHAN, BANGKU, f, { rasa: [0.95, -0.4], tunduk: 0.34 - 0.27 * halus((f - M["s8"] - 2) / 14), toleh: 0.5 * naikTurun(f, M["s8"] + 2, K("b11", 0) + 30, 12, 14), tangan: [[-0.12, 0.74, 0.42], [0.12, 0.74, 0.42]] }), ...(f >= A0("s8") ? [o("nisa")] : []), ...(id === "kira" ? [tamu(4, kursi(1, 5), f), tamu(8, kursi(3, 9), f)] : [])]; }
  if (id === "foto") { const g = E("f2") + 24; return PH.concat("burhan").map((s) => { const q = A.orang(s, g); return s === "burhan" ? { ...q, pose: { ...q.pose, senyum: 1, alis: 0.55, mata: [0, 0], kedip: 0, kepala: [0, 0, 0.05] } } : { ...q, pose: { ...q.pose, kedip: 0, ...(s === "deni" ? { tangan: [q.pose.tangan[0], [0.62, 1.36, 0.12]] as [V3, V3] } : { senyum: 0.9 }) } }; }) as Orang3[]; }
  if (id === "penuh") return [...["rina", "deni", "ibu", "salim"].map(o), ...RAMAI.map(([i, a, b]) => tamu(i, kursi(a, b), f, [0.4, 0.9]))];
  if (id === "kosong-siapa") return [DD("burhan", BURHAN, kursi(3, 0), f, { rasa: [0.4, 1], toleh: 0.4 }), DD("rahmat", RAHMAT, kursi(2, 0), f, { rasa: [0.4, 1], toleh: -0.4 }), ...RAMAI.filter(([, a, b]) => b > 0 && b < 4 && a < 5).map(([i, a, b]) => tamu(i, kursi(a, b), f, [0.4, 0.8]))];
  if (id === "akhir") return [o("deni"), o("nisa")];
  return [o("burhan"), o("nisa"), o("salim")];
};
export const orang = (f: number): Orang3[] => { const s = shotDi(f); return bukaMuka(orang0(f), s.kamera(f - s.mulai)); };
/** Benda bawaan dan air mata menurut waktu. */
export const pegang = (f: number) => ({ piring: f < LUAR || (f >= K("b5", 1) && f < A0("b7")) || shotDi(f).id === "foto", amplop: (f >= LUAR && f < M["s4"] - 18), surat: (f >= AMPLOP - 4 && f < M["s3"] - 2) || (f >= E("b9") && f < E("b12") - 2), suratR: f >= E("b12") - 2 && f < PULANG, bingkai: f >= PULANG && !["foto", "penuh", "kosong-siapa"].includes(shotDi(f).id), nyangkut: f >= MASUKTANGAN && f < LEPAS });
export const nangis = (f: number, id: string) => (id === "burhan" ? (f < LUAR ? 1 : naikTurun(f, K("n4", 6), M["s5"] + 4, 10, 20) || naikTurun(f, M["r1"], PULANG, 14, 10)) : id === "rahmat" ? naikTurun(f, M["r1"], PULANG, 14, 10) : 0);

const C: Adegan[] = (() => { const k = kamera, kd = DEPAN; return susunAdegan(TOTAL, [
  ["foto-tangis", 0, (n) => k([0.7, 1.5, 0.75], [0.4, 1.46, -0.35], [0.05, 1.2, -3.1], [0.1, 1.16, -3.0], 50, n, { kabur: 5 })],
  ["beda", A0("s1"), (n) => k([-3.2, 1.6, 1.0], [-3.0, 1.55, 0.8], [0.72, 0.98, -2.0], [0.74, 1.0, -1.95], 58, n, { kabur: 4 })],
  ["pangling", A0("b1"), BD.muka("burhan", A0("b1"), 0.25, 1.75)],
  ["parkiran", LUAR, (n) => k([0.4, 1.9, 73.6], [0.3, 1.8, 71.6], [0, 1.9, 61], [0, 1.8, 61], 62, n)],
  ["salaman", A0("b2"), BD.berdua("burhan", "nisa", A0("b2"), 1, 1.8, 0.2, { fov: 46, kabur: 8 })],
  ["takut-om", A0("s2"), BD.muka("nisa", A0("s2"), -0.5, 1.7, { kabur: 14, lain: ["burhan"] })],
  ["belum-lapar", A0("b3"), BD.muka("burhan", A0("b3"), 0.3, 2.0, { kabur: 14, lain: ["nisa"] })],
  ["amplop", A0("n3"), (n) => k([kd[0] + 0.55, 1.7, kd[1] + 2.0], [kd[0] + 0.4, 1.6, kd[1] + 1.7], [kd[0], 0.96, kd[1] + 0.2], [kd[0], 0.92, kd[1] + 0.25], 44, n, { kabur: 10 })],
  ["a-atau-b", A0("s3"), (n) => k([0.4, 1.75, 73], [0.3, 1.75, 72.2], [-0.1, 1.95, 62], [-0.1, 2.0, 62], 62, n, { kabur: 3 })],
  ["bau-rendang", A0("b4"), (n) => k([1.7, 1.5, 66.9], [1.0, 1.5, 66.0], [-0.1, 1.1, 64.6], [-1.6, 1.15, 62.4], 50, n, { kabur: 4 })],
  ["disambut", MASUK, BD.berdua("salim", "burhan", MASUK + 30, -1, 1.9, 0.75, { fov: 52, lain: ["nisa"] })],
  ["pengantin-mana", M["s4"] - 18, (n) => k([4.45, 1.55, 0.95], [4.4, 1.5, 0.75], [2.8, 0.98, -0.45], [2.8, 1.0, -0.45], 54, n, { kabur: 8 })],
  ["foto-heboh", A0("f1"), (n) => k([-1.75, 1.95, 1.9], [-1.55, 1.9, 1.6], [0.25, 1.0, -1.9], [0.3, 1.02, -1.9], 58, n, { kabur: 3 })],
  ["pinggir", A0("b6"), BD.muka("burhan", A0("b6"), -0.2, 1.9)],
  ["geser", A0("f2"), (n) => k([1.9, 1.95, 2.1], [1.7, 1.9, 1.9], [0.3, 1.0, -1.7], [0.3, 1.02, -1.7], 58, n, { kabur: 3 })],
  ["haru", E("f2") + 3, (n) => k([0.13, 1.42, 0.1], [0.14, 1.4, -1.15], [0.12, 1.05, -3], [0.15, 1.16, -2.9], 44, n, { kabur: 8 })],
  ["rina", M["s5"] - 6, (n) => k([1.05, 1.15, 0.0], [0.95, 1.12, -0.35], [0.5, 1.5, -3.2], [0.42, 1.55, -3.2], 58, n)],
  ["salah", A0("n5"), (n) => k([0.2, 3.3, 9.5], [0.1, 3.1, 8.2], [0, 1.1, -2], [0, 1.1, -2], 52, n)],
  ["mengendap", A0("b7"), (n) => k([-0.9, 1.6, 2.3], [-1.35, 1.5, 1.6], [-2.1, 0.95, -0.4], [-2.95, 0.98, -0.95], 52, n, { kabur: 4 })],
  ["nyangkut", M["s6"] - 26, (n) => k([-4.45, 1.7, -2.45], [-4.4, 1.65, -2.35], [-3.15, 0.95, -0.9], [-3.15, 0.97, -0.92], 58, n, { kabur: 6 })],
  ["salaman-kotak", A0("b8"), BD.muka("burhan", A0("b8"), -0.45, 2.2, { lain: ["nisa"], kabur: 8 })],
  ["sedang-apa", A0("l2") - 6, BD.berdua("salim", "burhan", A0("l2") + 14, 1, 1.9, 0.8, { fov: 52, lain: ["nisa"] })],
  ["lihat-kursi", A0("s7"), (n) => k([-3.2, 1.55, 1.95], [-3.2, 1.5, 1.7], [-3.2, 1.0, -0.75], [-3.2, 1.02, -0.75], 56, n, { kabur: 8 })],
  ["kursi", A0("n6"), (n) => k([-0.2, 2.5, -2.4], [0.1, 2.0, -1.0], [0, 0.35, 6], [0, 0.35, 6.4], 58, n)],
  ["hening", E("n6") + 5, (n) => k([-0.05, 1.15, -0.6], [0.35, 0.95, -0.1], [-0.5, 0.42, 1.7], [-0.75, 0.42, 1.7], 48, n, { kabur: 5 })],
  ["tamu-pertama", A0("l3"), BD.muka("salim", A0("l3"), 0.1, 1.8, { pada: 45, dorong: 0.3, lain: ["burhan", "nisa"] })],
  ["maaf", A0("b9"), BD.muka("burhan", A0("b9"), -0.5, 1.8, { dorong: 0.2, lain: ["salim", "nisa"] })],
  ["surat-siapa", A0("l4"), BD.berdua("salim", "burhan", A0("l4"), 1, 1.9, 0.8, { lain: ["nisa"] })],
  ["adik", A0("b10"), BD.muka("burhan", A0("b10"), -0.5, 1.7, { dorong: 0.25, lain: ["salim", "nisa"] })],
  ["kakak", A0("l5"), BD.muka("salim", A0("l5"), 0.35, 1.8, { lain: ["burhan", "nisa"] })],
  ["kursi-kakak", K("l5", 5) - 3, (n) => k([-0.75, 1.0, -0.2], [-0.95, 0.9, 0.15], [-1.45, 0.4, 1.5], [-1.5, 0.4, 1.5], 46, n, { kabur: 8 })],
  ["kira", A0("n7"), (n) => k([1.9, 1.55, -1.6], [1.6, 1.4, -1.1], [0.7, 0.2, 1.6], [0.75, 0.25, 1.5], 56, n, { kabur: 4 })],
  ["takut", A0("s8"), (n) => k([1.75, 1.35, -1.1], [1.6, 1.32, -0.9], [0.55, 0.9, 1.25], [0.55, 0.92, 1.25], 50, n, { kabur: 6 })],
  ["masuk-b", MB, BD.berdua("burhan", "rahmat", MB + 44, 1, 2.1, 0.55, { fov: 54, dorong: 0.4 })],
  ["tiga-tahun", PELUK, BD.berdua("burhan", "rahmat", PELUK + 30, -1, 1.9, 0.2, { fov: 50 })],
  ["ini-surat", M["b12"] - 10, BD.berdua("burhan", "rahmat", M["b12"], -1, 1.8, 0.3, { fov: 50 })],
  ["jelek", A0("r2"), BD.muka("rahmat", A0("r2"), 0.3, 1.8, { naik: -0.25, pada: 30, lain: ["burhan", "nisa"] })],
  ["penuh", PULANG, (n) => k([-0.2, 1.8, -2.5], [0.25, 1.85, -1.9], [0, 0.75, 3], [0, 0.7, 3.2], 56, n)],
  ["kosong-siapa", A0("n9"), (n) => k([-0.4, 1.5, -2.5], [-0.95, 1.3, -1.9], [-1.6, 0.8, 1.5], [-1.5, 0.68, 1.5], 54, n, { kabur: 4 })],
  ["foto-jadi", A0("l6"), BD.berdua("salim", "burhan", A0("l6"), -1, 2.0, 0.85, { fov: 52, lain: ["nisa"] })],
  ["foto", FOTO, (n) => k([0.13, 1.5, -0.2], [0.13, 1.52, -0.6], [0.13, 1.14, -3.1], [0.16, 1.22, -3.0], 46, n)],
  ["akhir", AKHIR, (n) => k([0.28, 1.45, 4.1], [0.3, 1.42, 3.8], [0.28, 1.08, 0.5], [0.3, 1.1, 0.5], 42, n, { kabur: 8 })],
]); })();
export const cerita = () => C;
export function shotDi(f: number): Adegan { return C.reduce((a, s) => (s.mulai <= f ? s : a), C[0]); }
void halus;
/** Frame kejadian untuk SFX tambahan di campuran akhir. */
export const bunyi = () => ({ blitz: KILAT });
