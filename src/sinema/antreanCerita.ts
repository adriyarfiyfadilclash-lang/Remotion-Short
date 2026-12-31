// "Bapak Ini Pindah Antrean Tujuh Kali": tiga jalur kasir di x = -2, 0, 2; pembeli menghadap -z, slot terdepan di z = -1,2.
// Tiap jalur maju pada waktu yang ditulis di MAJU: selalu saat Pak Toni tidak ada di situ.
import { Adegan, buatPanggung, campur, diam, DUDUK, DUDUK_KURSI, gayaBiasa, halus, jln, kamera, kejut, KunciTangan, naikTurun, Orang3, orangPose, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { CACA, KASIR, OMA, ORANG, TONI } from "./stik3d/pemeran2";
import bicara from "./antreanBicara.json";
import kata from "./antreanKata.json";
import naskah from "./antreanNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 14], ["t1", 9], ["c1", 7], ["t2", 7], ["o1", 14], ["n2", 9], ["k1", 12], ["t3", 9], ["c2", 26], ["n3", 10], ["t4", 7], ["n4", 9], ["t5", 11], ["c3", 24], ["n5", 10], ["c4", 9], ["t6", 10], ["n6", 11], ["t7", 13], ["c5", 12], ["n7", 9], ["k2", 58], ["n8", 12], ["t8", 13], ["c6", 9], ["t9", 24], ["c7", 26], ["k3", 13], ["o2", 20], ["n9", 11], ["t10", 10], ["o3", 9], ["n10", 14], ["n11", 11], ["t11", 13], ["n12", 10], ["k4", 14], ["t12", 14], ["c8", 16], ["n13", 18]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 34, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const JALUR = [-2, 0, 2], Z = (s: number) => -1.2 + 0.85 * s;
/** Babak: awal, menyusun kaleng, siasat berdua, dan bertahan. */
export const B2 = A0("n8"), B3 = A0("t8"), B4 = A0("t11"), babak = (f: number) => (f < B2 ? 0 : f < B3 ? 1 : f < B4 ? 2 : 3);
const PINDAH1 = K("t3", 2) + 6, PINDAH2 = K("t5", 0) + 4, PINDAH3 = A0("n5") + 12, PINDAH4 = K("n5", 9), LARI = K("t7", 3), PINDAH7 = K("t9", 4), KABUR = E("c8") + 6;
export const MULAI_TARIK = A0("n7"), TABRAK = E("n7") + 9;
/** Pindah jalur: belok bertahap; langkah pendek untuk kaki pendek. */
const geser = (a: T2, b: T2, t: number, sejak: number, c: number) => ({ ...jln(a, b, t, sejak, c), belok: 13 });
const pendek = (a: T2, b: T2, t: number, sejak: number, c: number, panjang = 0.22) => { const langkah = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / panjang)); return { dari: a, ke: b, mulai: t, selesai: t + langkah * c, langkah, sejak, belok: 10 }; };
const teratur = (a: number, b: number, jarak: number, geser: number) => Array.from({ length: Math.max(0, Math.floor((b - a - geser) / jarak)) }, (_, i) => a + geser + i * jarak);
/** [babak][jalur] = frame tiap kali barisan maju satu orang. */
export const MAJU: number[][][] = [
  [[M["c3"] - 14, A0("n5") + 40, LARI + 24, LARI + 60, LARI + 100], [K("n3", 6), M["t4"] + 12, PINDAH3 + 26, PINDAH4 + 10, A0("n6") + 50, A0("n6") + 120, LARI + 20, LARI + 70], [M["k1"] + 20, M["n3"] + 30, PINDAH4 + 26, M["t6"] + 14, A0("n6") + 30, A0("n6") + 80, A0("n6") + 130]],
  [teratur(B2, B3, 44, 8), teratur(B2, B3, 44, 22), teratur(B2, B3, 44, 36)],
  [[M["c7"] + 6, M["o2"], M["n9"] + 30, M["t10"] + 10, M["n10"] + 20], [M["c6"] + 10, M["c7"] + 20, M["n9"] + 50, M["n10"] + 60], [M["t9"] - 34, M["t9"] - 2, M["o2"] + 12]],
  [teratur(B4, A0("n13"), 50, 20), [K("n12", 5) + 4, K("n12", 7) + 4], teratur(B4, A0("n13"), 46, 40)],
];
const BATAS = [B2, B3, B4, TOTAL + 100], AWAL = [-30, B2, B3, B4], ISI = [[9, 11, 5], [9, 9, 9], [9, 9, 3], [13, 2, 0]];
const PERAN: Record<string, Peran> = {}, SIAPA: { id: string; b: number; ada: number; habis: number }[] = [];
const waktuMaju = (b: number, l: number) => MAJU[b][l].filter((t) => t < BATAS[b]);
/** Slot orang ke-j; Oma menempati slot 3 di jalur tengah babak pertama. */
for (let b = 0; b < 4; b++) for (let l = 0; l < 3; l++) for (let j = 0; j < ISI[b][l]; j++) { const geser = b === 0 && l === 1 && j >= 3 ? 1 : 0, s0 = j + geser, R = ORANG[(l * 4 + ((j + b) % 4)) % 12], x = JALUR[l], jalan: Peran["jalan"] = [diam(s0 === 3 ? [x + 0.5, 4.4] : [x, Z(s0)], AWAL[b])]; const id = `a${b}${l}${j}`;
  let ada = s0 <= 3 ? -99 : Infinity, habis = Infinity;
  waktuMaju(b, l).forEach((t, k) => { const q = s0 - k; if (q > 4 || q < 0 || (b === 0 && q >= 3 && t > LARI - 40)) return; const di = (n: number): T2 => (n === 4 ? [x + 0.9, 8.2] : n === 3 ? [x + 0.5, 4.4] : n < 0 ? [x - 0.25, -12] : [x, Z(n)]), J = jln(di(q), di(q - 1), t, t - 5, q === 4 ? 3 : q === 3 ? 4 : q === 0 ? 6 : 9); if (q === 4) ada = t - 5; if (q === 0) habis = J.selesai; jalan.push(J); });
  SIAPA.push({ id, b, ada, habis });
  PERAN[id] = { rupa: R, benih: (l * 13 + j * 7 + b * 5) % 50, jalan, hadap: [[0, [x, -90]]], lihat: [[0, () => [x + 6 * Math.sin(j * 2.3), 1.2, -60]]], gaya: (f, { lepas }) => ({ tangan: j % 3 ? lepas : [lepas[0], [0.2, 0.72, 0.36]], alis: 0.25, senyum: 0.3 }) }; }
const pengantre = (f: number) => SIAPA.filter((q) => q.b === babak(f) && f >= q.ada && f < q.habis).map((q) => q.id);

const v = (x: number, y: number, z: number) => () => [x, y, z] as V3;
const TG: T2 = [0, 2.05], KI: T2 = [-2, 2.05], KA: T2 = [2, 2.05], DUDUK_OMA: T2 = [3.55, 1.35];
const tepuk = (f: number) => naikTurun(f, K("t12", 1), E("t12") + 20, 6, 8);
export const PIRAMIDA: V3 = [0.95, 0, 3.0];
PERAN.toni = { rupa: TONI, benih: 13,
  jalan: [jln([0.05, 4.5], TG, -40, -30, 12), geser(TG, KI, PINDAH1, PINDAH1 - 5, 8), geser(KI, TG, PINDAH2, PINDAH2 - 5, 8), geser(TG, KA, PINDAH3, PINDAH3 - 5, 7), geser(KA, KI, PINDAH4, PINDAH4 - 5, 6), geser(KI, [-0.9, 2.45], LARI, LARI - 5, 6), jln([-1.5, 2.6], [-0.75, 2.75], A0("c5") + 6, A0("c5"), 13), { dari: [-0.75, 2.75], ke: [0.02, 2.98], mulai: MULAI_TARIK + 6, selesai: TABRAK + 2, langkah: 6, sejak: MULAI_TARIK }, diam([0.15, 2.95], A0("k2")), diam([0.2, 2.75], B2), diam(KI, B3), geser(KI, KA, PINDAH7, PINDAH7 - 5, 6), diam([0, Z(3)], B4), jln([0, Z(3)], [0, Z(2)], K("n12", 5) + 12, K("n12", 5) + 6, 10), jln([0, Z(2)], [0, Z(1)], K("n12", 7) + 12, K("n12", 7) + 6, 10), jln([0, Z(1)], [0, -0.72], K("n12", 10), K("n12", 10) - 5, 12), geser([0, -0.72], [0, 2.4], KABUR, KABUR - 5, 5), geser([0, 2.4], [-3.1, 2.2], KABUR + 42, KABUR + 40, 5), geser([-3.1, 2.2], [-3.1, -12], KABUR + 84, KABUR + 82, 5)],
  hadap: [[0, [0, -9]], [PINDAH1 + 60, [-2, -9]], [PINDAH2 + 50, [0, -9]], [PINDAH3 + 45, [2, -9]], [PINDAH4 + 70, [-2, -9]], [A0("c5"), [3, 2.9]], [A0("k2"), [1.0, 0.2]], [B2, [0.95, 3.0]], [B3, [-2, -9]], [PINDAH7 + 70, [2, -9]], [A0("o2") + 12, [3.55, 1.35]], [B4, [0, -90]], [KABUR, [-30, 2.3]]],
  lihat: [[0, v(0.4, 1.2, -3)], [M["t1"] + 2, v(0, 0.9, 0.9)], [M["t2"], v(0, 0.95, 0.95)], [M["o1"], v(0.4, 1.2, 3)], [A0("k1"), v(1.1, 1.3, -1.6)], [K("t3", 2) - 4, v(-2, 1, 0)], [M["n3"] + 40, v(0, 1.1, 0)], [A0("n4"), v(-1.9, 1.2, -1.2)], [M["t5"], v(0, 1, 0.5)], [A0("n5"), v(2, 1, 0)], [PINDAH4 - 4, v(-2, 1, 0)], [M["t6"], v(-0.4, 1.4, -4)], [K("t6", 4), v(-2, 0.95, 0.95)], [M["t7"] - 6, v(2, 1.1, 0)], [A0("c5"), v(0.6, 0.8, 2.9)], [A0("k2"), v(1.0, 1.3, -1.5)], [B2, v(0.95, 0.6, 3.0)], [B3, v(1.6, 1.0, 1.2)], [K("t8", 7), v(-2, 1.1, -1)], [M["t9"] - 8, v(2, 0.9, -1)], [A0("k3"), v(3.1, 1.3, -1.5)], [A0("o2") + 8, v(3.55, 1.1, 1.35)], [B4, v(0.4, 1.3, -4)], [M["n12"] + 40, v(-2, 1.1, 0)], [K("n12", 6), v(0, 1.2, -2)], [K("n12", 8), v(2, 1.1, 0)], [K("n12", 10), v(1.0, 1.3, -1.6)], [K("t12", 1), v(0.1, 0.3, -1.0)], [K("t12", 3), v(1.0, 1.3, -1.6)], [KABUR - 8, v(-3, 1.3, 0.2)], [KABUR + 14, v(-3.2, 1.2, 2.4)], [KABUR + 74, v(-3.2, 1.2, -9)]],
  gaya: (f, b) => { const tr = troli(f), lepasTroli = f >= TABRAK && f < B3, pr = f >= B2 && f < B3, susun = (Math.sin(f / 5) + 1) / 2, tp = tepuk(f), G = gayaBiasa(DLG, "toni", TONI, f, b, KT, [[0, 0.3, 0.6], [M["t2"], 0.2, 0.9], [M["k1"] + 10, 0.5, -0.4], [K("t3", 2), 0.1, 0.6], [M["t4"] - 6, 0.95, -0.6], [M["n4"] + 30, -0.4, -0.6], [M["n5"], 0.5, -0.3], [M["t6"] - 4, -0.7, -0.6], [M["t7"] - 4, 0.6, 0.9], [A0("c5"), 0.9, -0.5], [TABRAK, 0.98, -0.8], [B2, 0.7, -0.7], [B3, 0.1, 0.8], [M["t9"] - 6, 0.7, 0.9], [A0("k3") + 20, 0.95, -0.8], [M["n9"], 0.8, -0.7], [B4, 0.4, -0.3], [K("n12", 9), 0.4, 0.8], [M["t12"], 0.9, -0.2]]);
    const pg = (i: number): V3 => { const C = Math.cos(tr.arah), S = Math.sin(tr.arah), x = i ? 0.2 : -0.2, z = -0.4; return [tr.p[0] + x * C + z * S, 0.8, tr.p[2] - x * S + z * C]; };
    if (pr) return { ...G, condong: [0.28 + 0.1 * susun, 0, 0], tangan: [[-0.22, 0.6 + 0.25 * susun, 0.45], [0.22, 0.95 - 0.35 * susun, 0.5]] };
    const tarik = f >= MULAI_TARIK && f < TABRAK + 4 ? halus((f - MULAI_TARIK) / 20) : 0, jauh = kejut(f, TABRAK);
    if (lepasTroli) return { ...G, tangan: f < A0("k2") ? [[-0.6, 1.25, 0.2], [0.6, 1.25, 0.2]] : G.tangan, condong: [-0.12 * jauh, 0, 0] };
    const kunci = KT.reduce((a, [x, y, , N]) => Math.max(a, N ? naikTurun(f, x, y, 7, 8) : 0), 0), bebasKanan = Math.max(kunci, tp);
    return { ...G, pegang: [tp > 0.02 || f >= KABUR - 6 ? null : pg(0), bebasKanan > 0.02 || f >= KABUR - 6 ? null : pg(1)], tangan: tp > 0.02 ? [[-0.34, 0.62 + 0.06 * Math.sin(f / 2), 0.2], [0.34, 0.62 - 0.06 * Math.sin(f / 2), 0.2]] : G.tangan, condong: [0.05 + 0.1 * tarik, 0, 0.16 * tarik * Math.sin(f / 5)] }; } };
const KT: KunciTangan[] = [[K("t1", 1), E("t1") + 6, null, [0.42, 1.22, 0.5]], [K("t2", 1), E("t2") + 4, null, [0.12, 1.02, 0.36]], [M["t6"], E("t6") - 4, null, [0.42, 1.32, 0.42], 0.02], [K("t7", 0), K("t7", 3) - 4, null, [0.56, 1.2, 0.44]], [K("t8", 4), K("t8", 7), null, [0.6, 1.14, 0.42]], [M["t9"] - 6, PINDAH7 - 6, null, [0.56, 1.2, 0.44], 0.02]];
export const troli = (f: number): { p: V3; arah: number } => { if (f >= TABRAK + 2 && f < B3) return f < B2 ? { p: [0.62, 0, 3.02], arah: 1.35 } : { p: [-0.75, 0, 3.05], arah: 2.6 }; const g = f >= KABUR - 5 ? KABUR - 6 : f, d = A.dasar("toni", g), t = f >= MULAI_TARIK && f < TABRAK + 2 ? -0.42 * halus((f - MULAI_TARIK) / 16) * (1 - halus((f - TABRAK + 14) / 14)) + 0.1 * Math.sin(f / 4) : f >= A0("c5") && f < MULAI_TARIK ? 0.12 * Math.sin(f / 4) : 0, a = d.arah - t; return { p: [d.pos[0] + 0.76 * Math.sin(a), 0, d.pos[1] + 0.76 * Math.cos(a)], arah: a }; };
PERAN.oma = { rupa: OMA, benih: 31,
  jalan: [jln([0.4, 5.6], [0, 3.2], M["o1"] - 58, -30, 14), pendek([0, 3.2], [0, Z(3)], PINDAH1 + 22, PINDAH1 + 10, 11, 0.3), ...waktuMaju(0, 1).slice(0, 4).map((t, k) => pendek([0, Z(3 - k)], k === 3 ? [-0.25, -12] : [0, Z(2 - k)], t + 3, t - 2, 9, 0.3)), diam([2.6, 4.2], B4)],
  hadap: [[0, [0, -90]]], lihat: [[0, v(0, 1.3, 1.75)], [M["n2"] + 30, v(0.2, 0.75, 2.2)], [K("n2", 8), v(-0.8, 1.35, -3)], [A0("k1"), v(0.3, 1.2, -3)], [PINDAH1, v(-2, 1.2, 1.7)], [M["n3"] + 20, v(0, 1.2, -4)]],
  gaya: (f, b) => gayaBiasa(DLG, "oma", OMA, f, b, [[-20, B2, null, [0.18, 0.72, 0.36]], [M["o1"], E("o1") + 4, [-0.44, 0.86, 0.36], null]], [[0, 0.4, 0.9]]) };
PERAN.caca = { rupa: CACA, benih: 7, jalan: [diam([2, Z(3)], B3), ...waktuMaju(2, 2).map((t, k) => pendek([2, Z(3 - k)], [2, Z(2 - k)], t + 2, t - 3, 6))],
  hadap: [[0, [2, -9]], [M["c6"] - 6, [-1, -0.6]], [M["c6"] + 34, [2, -9]], [M["t9"], [0.6, 1.4]], [M["c7"] - 12, [1.0, -1.6]], [A0("k3"), [3.1, -1.5]], [A0("c8"), [2, -9]]], lihat: [[0, v(2, 0.9, -3)], [M["c6"] - 8, v(-2, 1.4, 1.7)], [M["c6"] + 36, v(2, 0.9, -3)], [M["t9"], v(0.4, 1.3, 1.7)], [M["c7"] - 8, v(1.0, 1.35, -1.15)], [A0("k3"), v(3.1, 1.3, -1.5)], [A0("o2"), v(3.55, 1.0, 1.35)], [A0("c8"), v(0, 1.4, -0.8)], [M["c8"] - 2, v(-0.45, 1.05, -2.6)]],
  gaya: (f, b) => gayaBiasa(DLG, "caca", CACA, f, b, [[M["c6"], E("c6") + 4, null, [0.3, 0.95, 0.28]], [M["c7"], E("c7") + 8, [-0.3, 0.92, 0.28], [0.3, 0.92, 0.28]], [M["c8"] - 4, E("c8") + 40, [-0.26, 0.9, 0.28], [0.26, 0.9, 0.28]]], [[0, 0.3, 0.7], [A0("k3") + 14, 0.8, -0.3], [A0("c8"), -0.1, 0.1]]) };
/** Kasir utama di jalur tengah; saat jalur kanan ditutup dia ada di sana. */
const kKasir = (l: number): T2 => [JALUR[l] + 1.12, -1.55];
PERAN.kasir = { rupa: KASIR, benih: 47, jalan: [diam(kKasir(1)), diam(kKasir(2), A0("k3")), diam(kKasir(1), A0("o2"))], hadap: [[0, [0, -1.3]], [M["k1"] - 6, [0.9, 1.0]], [A0("t3"), [0, -1.3]], [M["k2"] - 5, [0.5, 1.2]], [B2, [0, -1.3]], [A0("k3"), [2.5, 0.6]], [A0("o2"), [0, -1.3]], [A0("k4"), [0, -0.9]]], lihat: [[0, v(0.6, 0.7, -1.4)], [K("k1", 0), v(0.7, 1.4, 1)], [A0("t3"), v(0.6, 0.7, -1.4)], [M["k2"] - 8, v(0.15, 1.4, 2.95)], [B2, v(0.6, 0.7, -1.4)], [A0("k3"), v(2, 1.4, 1.7)], [A0("o2"), v(0.6, 0.7, -1.4)], [M["k4"] - 6, v(0, 1.35, -0.7)]],
  gaya: (f, b) => { const pindai = Math.sin(f / 7); return gayaBiasa(DLG, "kasir", KASIR, f, b, [[-20, M["k1"] - 6, [-0.14 + 0.1 * pindai, 0.78, 0.42], [0.18, 0.78, 0.42]], [M["k1"] - 4, E("k1") + 10, null, [0.34, 1.34, 0.26], 0.02], [M["k2"] - 4, E("k2") + 8, [-0.14, 0.72, 0.3], [0.14, 0.72, 0.3]], [A0("k3"), E("k3") + 60, null, [0.14, 0.86, 0.46]], [K("k4", 0) - 6, K("k4", 2), null, [0.2, 1.02, 0.44]]], [[0, 0.2, 0.5], [M["k1"], 0.5, 0.2], [M["k2"] - 10, -0.1, 0.05], [B2, 0.2, 0.4], [A0("k3"), 0.5, 0.9], [A0("o2"), 0.2, 0.5], [M["t12"] + 20, 0.6, 0]]); } };
const KASIR_LAIN = [1, 2, 3].map((i) => ({ ...KASIR, r: 0.285, kepala: [1.0 + 0.04 * i, 0.96 + 0.04 * i, 0.1 * i] as V3, hias: ORANG[[2, 3, 8][i - 1]].hias }));
for (const l of [0, 1, 2]) PERAN[`petugas${l}`] = { rupa: KASIR_LAIN[l], benih: 9 + l * 8, jalan: [diam(kKasir(l))], hadap: [[0, [JALUR[l], -1.3]]], lihat: [[0, v(JALUR[l] + 0.6, 0.7, -1.4)]], gaya: (f) => ({ tangan: [[-0.14 + 0.1 * Math.sin(f / 7 + l), 0.78, 0.42], [0.18, 0.78, 0.42 + 0.04 * Math.sin(f / 9 + l)]], alis: 0.2, senyum: 0.4 }) };
const A = P.buatOrang(PERAN);
/** Caca duduk di dalam troli; Oma duduk di bangku sambil makan es krim. */
const cacaTroli = (f: number): Orang3 => { const t = troli(f), D = DUDUK(CACA, -0.05), hit = ["c2", "c3", "c4", "c5", "c8"].reduce((a, id) => Math.max(a, naikTurun(f, M[id] - 2, E(id) + 14, 6, 8)), 0), ke = f >= TABRAK ? 0 : 0.9 * (naikTurun(f, M["c1"] - 6, E("t2") + 4, 8, 8) + naikTurun(f, M["c5"] - 4, E("c5") + 6, 8, 8)); return { ...orangPose(P, KB, "caca", CACA, { ...D, y: 0.33, tangan: [[-0.26, 0.3, 0.24], [campur(0.26, 0.3, hit), campur(0.3, 0.98, hit), 0.26]], alis: f > MULAI_TARIK && f < B2 ? 0.95 : 0.3, senyum: f > MULAI_TARIK && f < B2 ? -0.4 : hit > 0.3 ? 0.2 : 0.7, angguk: [-0.08, Math.min(1, ke), 0], condong: [0.02, 0, 0] }, [t.p[0], t.p[2]], t.arah, f, { mata: [ke ? 0.6 : 0, 0.1] }) }; };
const omaDuduk = (f: number): Orang3 => { const D = DUDUK_KURSI(OMA, 0.3), s = Math.sin(((f % 70) / 70) * Math.PI) ** 2 * (1 - Math.max(0, ...DLG.filter((d) => d.siapa === "oma").map((d) => naikTurun(f, d.f - 12, d.f + d.n + 14, 12, 14)))), taw = naikTurun(f, M["o2"] - 4, E("o2") + 8, 8, 9), tg = f < B4 ? 0.15 : 0; return orangPose(P, KB, "oma", OMA, { ...D, tangan: [[-0.14, 0.66, 0.36 + 0.14 * taw], [campur(0.2, 0.06, s), campur(0.7, 0.98, s), 0.4]], alis: 0.4, senyum: 0.95, angguk: [0.05 - 0.05 * s, tg, 0] }, DUDUK_OMA, -Math.PI / 2 + 0.15, f, { mata: [tg ? 0.3 : 0, 0.15] }); };
export const orang = (f: number): Orang3[] => {
  const o = (s: string) => A.orang(s, f), b = babak(f), diKanan = f >= A0("k3") && f < A0("o2"), id = shotDi(f).id;
  const petugas = [0, 1, 2].filter((l) => l === 0 || (l === 1 ? diKanan : !diKanan && !(f >= A0("o2")))).map((l) => o(`petugas${l}`));
  if (["oma-dekat", "tawar", "setengah", "diam"].includes(id)) return [...(id === "oma-dekat" ? [o("oma"), o("toni"), cacaTroli(f)] : [omaDuduk(f), o("toni"), o("caca")])];
  return [o("toni"), o("kasir"), ...petugas, ...pengantre(f).map(o), b === 2 ? o("caca") : cacaTroli(f), ...(b === 0 && f < waktuMaju(0, 1)[3] + 330 ? [o("oma")] : b >= 2 ? [omaDuduk(f)] : [])];
};
export const pegang = (f: number) => ({ esOma: true, sabun: f >= A0("k4") - 0, kasirSabun: f >= K("k4", 0) - 6 && f < K("k4", 2) + 8, tutup: f >= A0("k3"), kaleng: f >= B2 && f < B3, papan: f >= A0("k3") && f < A0("o2") });
/** Lampu jalur: macet (merah) selama Pak Toni ada di situ. */
export const lampu = (l: number, f: number) => (f >= A0("k3") && l === 2 ? "tutup" : (l === 1 && f >= M["k1"] - 6 && f < PINDAH1 + 24) || (l === 0 && ((f > PINDAH1 + 30 && f < PINDAH2) || (f > PINDAH4 + 50 && f < LARI) || (f >= B3 && f < PINDAH7))) || (l === 2 && f > PINDAH3 + 30 && f < PINDAH4) || (l === 1 && f > PINDAH2 + 40 && f < PINDAH3) ? "macet" : "jalan");

const C: Adegan[] = (() => { const k = kamera; return susunAdegan(TOTAL, [
  ["toko", 0, (n) => k([0.6, 2.75, 5.6], [0.4, 2.4, 4.9], [0, 0.9, 0], [0, 0.95, 0.2], 56, n)],
  ["pilih", A0("t1"), (n) => k([0.35, 2.35, -0.9], [0.3, 2.3, -0.6], [0, 0.95, 1.9], [0, 0.98, 1.9], 44, n, { kabur: 6 })],
  ["yakin", A0("c1"), (n) => k([-0.95, 1.4, 0.25], [-0.88, 1.36, 0.35], [0, 0.85, 1.5], [0, 0.87, 1.5], 50, n, { kabur: 12 })],
  ["ahli", A0("t2"), (n) => k([0.98, 1.62, 0.8], [0.92, 1.6, 0.9], [0, 1.1, 2.05], [0, 1.12, 2.05], 56, n, { kabur: 14 })],
  ["silakan", A0("o1"), (n) => k([1.3, 1.55, 1.2], [1.25, 1.5, 1.3], [0.05, 1.0, 3.0], [0, 1.0, 2.95], 54, n, { kabur: 8 })],
  ["oma-dekat", A0("n2"), (n) => k([1.35, 1.4, 1.9], [1.15, 1.3, 2.05], [0.1, 0.92, 3.15], [0.12, 0.88, 3.15], 46, n, { kabur: 14 })],
  ["harga", A0("k1"), (n) => k([1.15, 1.6, 0.55], [1.13, 1.56, 0.3], [1.0, 1.1, -1.5], [1.02, 1.12, -1.5], 50, n, { kabur: 12 })],
  ["macet", A0("t3"), (n) => k([0.3, 2.4, -1.1], [-0.3, 2.4, -1.1], [0, 1.0, 1.8], [-1.1, 0.95, 1.9], 48, n, { kabur: 6 })],
  ["satu", M["c2"] - 12, (n) => k([-1.05, 1.45, 0.2], [-1.1, 1.4, 0.35], [-1.98, 0.88, 1.6], [-1.98, 0.9, 1.6], 52, n, { kabur: 10 })],
  ["jalan-lagi", A0("n3"), (n) => k([-0.9, 2.5, -4.4], [-0.7, 2.4, -4.0], [-0.6, 0.7, 0.6], [-0.3, 0.7, 0.6], 56, n)],
  ["kok", A0("t4"), (n) => k([-1.02, 1.62, 0.8], [-1.08, 1.6, 0.9], [-2, 1.1, 2.05], [-2, 1.12, 2.05], 56, n, { kabur: 14 })],
  ["koin", A0("n4"), (n) => k([-2.9, 1.5, -2.8], [-2.6, 1.4, -2.5], [-1.6, 0.9, -1.2], [-1.6, 0.86, -1.2], 44, n, { kabur: 8 })],
  ["balik", A0("t5"), (n) => k([-1.3, 2.55, -0.3], [-0.4, 2.55, -0.3], [-1.8, 1.0, 2.0], [-0.3, 1.0, 2.0], 56, n, { kabur: 6 })],
  ["dua", M["c3"] - 12, (n) => k([0.95, 1.45, 0.2], [0.9, 1.4, 0.35], [0, 0.88, 1.6], [0, 0.9, 1.6], 52, n, { kabur: 10 })],
  ["bolak", A0("n5"), (n) => k([0.0, 3.1, -4.9], [0.0, 2.9, -4.5], [0, 0.6, 0.8], [0, 0.6, 0.8], 60, n)],
  ["empat", A0("c4"), (n) => k([-1.05, 1.35, 0.3], [-1.1, 1.32, 0.42], [-1.98, 0.86, 1.4], [-1.98, 0.88, 1.4], 48, n, { kabur: 12 })],
  ["mengatur", A0("t6"), (n) => k([-2.98, 1.6, 0.8], [-2.92, 1.58, 0.9], [-2, 1.12, 2.05], [-2, 1.14, 2.05], 56, n, { kabur: 15 })],
  ["peluang", A0("n6"), (n) => k([1.6, 2.6, 5.9], [1.2, 2.4, 5.5], [0, 0.8, -0.2], [0, 0.8, -0.2], 52, n, { kabur: 4 })],
  ["kanan-kosong", A0("t7"), (n) => k([-1.0, 2.4, -0.6], [-0.5, 2.4, -0.4], [-1.95, 1.0, 1.9], [-1.2, 1.0, 2.2], 50, n, { kabur: 6 })],
  ["lima", A0("c5"), (n) => k([0.75, 1.65, 1.3], [0.8, 1.6, 1.4], [-0.3, 0.88, 2.75], [-0.15, 0.86, 2.78], 60, n, { kabur: 8 })],
  ["roda", A0("n7"), (n) => k([0.6, 2.3, 0.35], [0.95, 2.2, 0.45], [0.0, 0.75, 2.8], [0.5, 0.72, 2.95], 54, n)],
  ["susun", A0("k2"), (n) => k([1.12, 1.55, 0.6], [1.12, 1.52, 0.35], [1.05, 1.12, -1.5], [1.05, 1.14, -1.5], 48, n, { kabur: 12 })],
  ["kaleng", B2, (n) => k([2.3, 2.1, 5.3], [2.0, 1.9, 4.95], [0.4, 0.75, 1.9], [0.4, 0.8, 2.0], 54, n)],
  ["siasat", B3, (n) => k([-1.0, 1.65, 0.7], [-1.05, 1.62, 0.8], [-2, 1.02, 1.95], [-2, 1.04, 1.95], 58, n, { kabur: 10 })],
  ["enam", A0("c6"), (n) => k([1.0, 1.3, 0.45], [1.06, 1.28, 0.55], [2.0, 0.78, 1.4], [2.0, 0.8, 1.4], 50, n, { kabur: 10 })],
  ["situ", M["t9"] - 16, () => (g) => { const x = A.dasar("toni", M["t9"] - 16 + g).pos[0]; return { dari: [x * 0.8 + 0.5, 2.5, -0.25] as V3, ke: [x, 1.0, 2.0] as V3, fov: 56, kabur: 6 }; }],
  ["tujuh", M["c7"] - 12, (n) => k([1.0, 1.35, -1.15], [1.05, 1.3, -1.05], [1.95, 0.88, 0.1], [1.95, 0.88, 0.0], 54, n, { kabur: 10 })],
  ["tutup", A0("k3"), (n) => k([3.35, 1.6, 0.9], [3.4, 1.55, 0.7], [3.0, 1.15, -1.5], [3.02, 1.13, -1.5], 54, n, { kabur: 10 })],
  ["tawar", A0("o2"), (n) => k([2.4, 1.45, 0.2], [2.5, 1.4, 0.35], [3.45, 0.92, 1.35], [3.45, 0.92, 1.35], 56, n, { kabur: 8 })],
  ["setengah", A0("n9"), (n) => k([2.4, 1.2, 0.45], [2.5, 1.12, 0.55], [3.22, 0.9, 1.4], [3.2, 0.87, 1.4], 54, n, { kabur: 12 })],
  ["cepat", A0("t10"), (n) => k([2.98, 1.62, 0.8], [2.92, 1.6, 0.9], [2.02, 1.1, 2.05], [2.02, 1.12, 2.05], 56, n, { kabur: 15 })],
  ["diam", A0("o3"), (n) => k([2.35, 1.25, 0.5], [2.45, 1.2, 0.6], [3.3, 0.95, 1.4], [3.3, 0.96, 1.4], 54, n, { kabur: 15 })],
  ["harvard", A0("n10"), (n) => k([-1.4, 2.5, 5.8], [-1.0, 2.3, 5.4], [0.2, 0.8, -0.2], [0.2, 0.8, -0.2], 52, n, { kabur: 4 })],
  ["senekat", A0("n11"), (n) => k([3.0, 1.55, 1.0], [2.88, 1.5, 1.15], [2.02, 1.1, 2.05], [2.02, 1.12, 2.05], 52, n, { kabur: 15 })],
  ["di-sini", B4, (n) => k([0.95, 1.62, 0.1], [0.9, 1.6, 0.2], [0, 1.05, 1.35], [0, 1.07, 1.35], 56, n, { kabur: 10 })],
  ["bertahan", A0("n12"), (n) => k([-1.0, 1.9, -3.9], [-0.7, 1.7, -3.3], [0, 0.85, 0.5], [0, 0.9, -0.2], 50, n)],
  ["lima-ribu", A0("k4"), (n) => k([-0.75, 1.95, -1.9], [-0.68, 1.9, -1.85], [0.95, 1.05, -1.5], [0.95, 1.06, -1.5], 52, n, { kabur: 10 })],
  ["dompet", A0("t12"), (n) => k([0.95, 1.45, -2.9], [0.85, 1.42, -2.7], [0.0, 1.05, -0.8], [0, 1.07, -0.8], 42, n, { kabur: 15 })],
  ["delapan", A0("c8"), (n) => k([-0.45, 1.3, -3.05], [-0.35, 1.25, -2.85], [0.0, 0.92, -1.3], [0, 0.94, -1.3], 46, n, { kabur: 12 })],
  ["akhir", A0("n13"), (n) => k([-0.3, 1.8, -4.9], [-0.9, 2.1, -6.2], [-0.6, 0.75, 0.0], [-1.2, 0.62, -0.5], 58, n)],
]); })();
export const cerita = () => C;
export function shotDi(f: number): Adegan { return C.reduce((a, s) => (s.mulai <= f ? s : a), C[0]); }
/** Kaleng: letak susunan, hamburan saat tertabrak, lalu disusun lagi satu per satu. */
export const KALENG = [5, 4, 3, 2, 1].flatMap((n, y) => Array.from({ length: n * 2 }, (_, i) => [PIRAMIDA[0] + ((i % n) - (n - 1) / 2) * 0.2, 0.1 + y * 0.2, PIRAMIDA[2] + (i < n ? -0.1 : 0.1)] as V3));
export const tersusun = (f: number) => (f < TABRAK ? KALENG.length : f < B2 ? 0 : Math.floor(((f - B2) / (B3 - B2 - 10)) * KALENG.length));
