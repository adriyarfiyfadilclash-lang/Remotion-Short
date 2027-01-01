// "Jangan Blokir Nomor Anak Ini": bengkel tambal ban Bang Jali di x = 0, rumah Tari (dapur dan meja belajar) di x = 20. Menghadap +z.
import { Adegan, buatPanggung, diam, gayaBiasa, halus, jln, kamera, naikTurun, Orang3, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { bingkai as B, bukaMuka, dudukkan, pembidik } from "./stik3d/bidik";
import { JALI, LANGGAN, TARI, UJANG } from "./stik3d/pemeran6";
import bicara from "./nomorBicara.json";
import kata from "./nomorKata.json";
import naskah from "./nomorNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 6], ["j1", 12], ["n2", 18], ["t1", 26], ["j2", 16], ["u1", 22], ["j3", 12], ["t2", 24], ["j4", 12], ["n3", 22], ["j5", 14], ["t3", 44], ["t4", 46], ["j6", 76], ["n4", 34], ["n5", 30], ["j7", 52], ["j8", 22], ["t5", 46], ["j9", 20], ["n6", 30], ["t6", 32], ["j10", 20]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 118, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const RT = 20;
export const MINGGU = A0("n2"), TARI1 = A0("t1") - 6, BALIK1 = A0("j2"), TARI2 = A0("t2") - 6, BALIK2 = A0("j4"), TINGGAL = A0("n3"), TARI3 = A0("t3") - 26, DUDUK = E("t4") + 26, JUAL = A0("n4"), DIAM = A0("n5"), TARI5 = A0("t5") - 8, BALIK5 = A0("j9"), KERAN = A0("n6"), SIANG = A0("t6") - 14;
export const tempat = (f: number): "bengkel" | "rumah" => ((f >= TARI1 && f < BALIK1) || (f >= TARI2 && f < BALIK2) || (f >= TARI3 && f < DUDUK) || (f >= TARI5 && f < BALIK5) || (f >= KERAN && f < SIANG) ? "rumah" : "bengkel");
export const waktu = (f: number): "malam" | "sendu" | "siang" => (f >= KERAN ? "siang" : f >= TARI3 && f < DUDUK ? "sendu" : "malam");
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3, BW = 0.66, P0: T2 = [-0.3, 1.0], PM: T2 = [0.42, 1.55], PU: T2 = [-1.15, 1.05], PL: T2 = [1.5, 1.75];
export const FOTO: V3 = [RT - 0.42, 1.72, -1.42], KRAN: V3 = [RT + 0.55, 0.98, -0.82], BAN0: V3 = [0.72, 0.26, 2.0];
const L = { jali: (f: number) => A.mata("jali", f), ujang: (f: number) => A.mata("ujang", f), tari: (f: number) => A.mata("tari", f), langgan: (f: number) => A.mata("langgan", f), kam: v(0, 1.35, 7), hp: (f: number): V3 => { const q = A.dasar("jali", f); return [q.pos[0] + 0.5 * Math.sin(q.arah), 1.0, q.pos[1] + 0.5 * Math.cos(q.arah)]; }, hpT: (f: number): V3 => { const q = A.dasar("tari", f); return [q.pos[0] + 0.5 * Math.sin(q.arah), 0.9, q.pos[1] + 0.5 * Math.cos(q.arah)]; }, ban: v(...BAN0), kran: v(...KRAN) };
const HJ: V3 = [0.24, 0.96, 0.44], HT: V3 = [0.17, 0.84, 0.42], lonjak = (f: number, k = 0) => 0.07 * Math.abs(Math.sin(f / 4.2 + k));
const PERAN: Record<string, Peran> = {
  jali: { rupa: JALI, benih: 11, jalan: [diam(P0), diam(PM, MINGGU), diam(P0, BALIK1), jln(PM, P0, M["n3"] + 62, TINGGAL, 11), diam([RT + 0.4, -0.2], KERAN), diam([0.2, 1.45], SIANG)],
    hadap: [[0, [-0.1, 5]], [MINGGU, [1.0, 2.4]], [K("n2", 11), [0.2, 5]], [BALIK1, [-0.2, 5]], [M["j3"] - 6, [-0.9, 2.6]], [BALIK2, [0.0, 5]], [TINGGAL, [1.1, 2.4]], [M["n3"] + 54, [-0.3, 3]], [M["j5"] - 8, [1.1, 2.2]], [E("j5") - 2, [-0.3, 5]], [KERAN, [RT + 0.55, -1.4]], [K("n6", 7), [RT + 0.2, 2]], [SIANG, [-0.5, 2.9]], [M["j10"] - 4, [0.1, 6]]],
    lihat: [[0, L.hp], [M["j1"], L.kam], [K("j1", 2), L.hp], [MINGGU, L.ban], [K("n2", 9), L.hp], [BALIK1, L.hp], [K("j2", 2), L.kam], [M["u1"] + 6, L.ujang], [M["j3"], L.ujang], [BALIK2, L.hp], [TINGGAL, L.ban], [M["n3"] + 50, v(-0.3, 1.0, 1.6)], [M["j5"] - 6, L.langgan], [E("j5"), L.hp], [KERAN, L.kran], [K("n6", 7), L.tari], [SIANG, L.tari], [K("t6", 1), v(-0.5, 1.1, 2.2)], [M["j10"] - 4, v(0.2, 1.75, 2.2)], [K("j10", 4), L.ujang], [E("j10") + 24, v(0.1, 1.7, 3)]],
    gaya: (f, b) => ({ ...gayaBiasa(DLG, "jali", JALI, f, b, [[-20, MINGGU, null, HJ], [20, E("n1") + 4, [-0.02, 1.08, 0.47], null], [M["j1"], E("j1") + 6, [-0.5, 1.25, 0.3], null, 0.05], [MINGGU, K("n2", 9), [-0.1, 0.86, 0.44], [0.24, 0.92, 0.42], 0.04], [K("n2", 11), TARI1, null, HJ], [BALIK1, M["j3"] - 6, null, HJ], [M["j2"] + 14, M["u1"], [-0.48, 1.32, 0.28], null, 0.06], [M["j3"], E("j3") + 6, [-0.46, 1.06, 0.38], [0.48, 1.1, 0.38], 0.05], [BALIK2, E("j4") + 12, [-0.5, 1.2, 0.3], HJ, 0.07], [TINGGAL, M["n3"] + 50, [-0.2, 0.84, 0.44], [0.26, 0.84, 0.42]], [M["n3"] + 66, M["j5"] - 6, null, HJ], [M["j5"] - 2, E("j5") + 4, [-0.1, 1.42, 0.5], HJ], [E("j5") + 4, TARI3, null, HJ], [KERAN, K("n6", 7), [-0.1, 1.04, 0.5], [0.24, 1.0, 0.52], 0.05], [K("n6", 7), SIANG, [-0.3, 1.3, 0.34], [0.34, 1.24, 0.36], 0.05], [K("t6", 2), M["j10"] - 4, [-0.34, 0.98, 0.34], [0.34, 0.98, 0.34]], [M["j10"] - 4, TOTAL + 60, [-0.26, 1.74 + lonjak(f), 0.22], [0.26, 1.74 + lonjak(f), 0.22]]],
      [[0, -0.6, -0.5], [M["j1"], -1, -0.6], [MINGGU, 0, 0.1], [K("n2", 9), 0.5, 0], [BALIK1, -0.9, -0.6], [M["u1"] + 8, 0.8, -0.2], [M["j3"], -0.9, -0.5], [BALIK2, 0.9, -0.5], [TINGGAL, -0.2, 0.2], [M["n3"] + 50, 0.8, 0.5], [M["j5"], -0.2, 0], [E("j5"), 0.6, 0.6], [KERAN, -0.5, -0.2], [K("n6", 7), 0.9, -0.3], [SIANG, 0.5, 0.5], [K("t6", 1), 1, 0.4], [M["j10"] - 4, 0.9, 1]]), ...(f >= M["j10"] - 4 ? { y: lonjak(f) * 0.9 } : {}) }) },
  ujang: { rupa: UJANG, benih: 23, jalan: [diam(PU), diam([-0.95, 1.5], BALIK2), diam([-0.9, 1.15], TINGGAL), diam([RT + 1.12, -0.05], KERAN), diam([-1.3, 1.0], SIANG)],
    hadap: [[0, [-0.2, 2.6]], [MINGGU, [0.4, 3]], [BALIK1, [-0.3, 2.6]], [BALIK2, [-0.2, 2.8]], [KERAN, [RT + 0.6, 1.6]], [SIANG, [-0.4, 2.8]], [M["j10"], [0.2, 4]]],
    lihat: [[0, L.jali], [MINGGU, v(-0.6, 0.6, 2.2)], [K("n2", 9), L.jali], [E("u1") + 6, L.kam], [M["j3"], L.jali], [K("j5", 4), L.kam], [KERAN, L.kran], [K("n6", 5), L.jali], [SIANG, L.tari], [M["j10"] - 2, L.jali]],
    gaya: (f, b) => gayaBiasa(DLG, "ujang", UJANG, f, b, [[MINGGU, TARI1, [-0.16, 0.8, 0.36], [0.2, 0.84, 0.36], 0.05], [M["u1"], E("u1") + 6, null, [0.34, 0.98, 0.36]], [KERAN, SIANG, [-0.34, 1.02, 0.28], [0.34, 1.06, 0.28], 0.03], [M["j10"] + 4, TOTAL + 60, [-0.07 - 0.08 * Math.abs(Math.sin(f / 3)), 1.12, 0.36], [0.07 + 0.08 * Math.abs(Math.sin(f / 3)), 1.12, 0.36]]], [[0, 0.5, 0], [M["j1"], 0.7, -0.2], [MINGGU, 0.3, 0.3], [BALIK1, 0.4, 0], [M["j3"], 0.8, -0.3], [BALIK2, 0.9, -0.2], [K("j5", 2), 1, -0.3], [KERAN, 0.9, -0.3], [SIANG, 0.5, 0.5], [M["j10"], 0.9, 1]]) },
  tari: { rupa: TARI, benih: 31, jalan: [diam([RT + 0.12, -0.3]), diam([RT + 0.1, -0.35], TARI3), diam([RT - 0.45, 0.35], KERAN), jln([-1.5, 2.6], [-0.62, 1.75], SIANG - 4, SIANG, 7)],
    hadap: [[0, [RT - 0.1, 3]], [TARI2, [RT + 0.1, 3]], [TARI3, [RT - 0.25, 3]], [KERAN, [RT + 0.3, 3]], [SIANG, [-0.1, 4.2]], [M["j10"] - 4, [0.5, 3.4]]],
    lihat: [[0, L.hpT], [TARI2, L.kran], [M["t2"] + 6, L.hpT], [K("t2", 6), L.kran], [K("t2", 11), L.hpT], [TARI3, v(...FOTO)], [M["t3"] - 6, L.hpT], [K("t3", 7), v(RT - 0.1, 0.5, 1.2)], [M["t4"] - 2, L.hpT], [K("t4", 5), v(...FOTO)], [K("t4", 10), L.hpT], [E("t4") + 4, v(RT - 0.1, 0.3, 1.0)], [KERAN, L.kran], [K("n6", 8), v(RT + 0.1, 1.2, 4)], [SIANG, L.jali], [M["j10"] - 2, v(0.15, 1.6, 1.8)]],
    gaya: (f, b) => gayaBiasa([], "tari", TARI, f, b, [[TARI2, TARI3, [-0.36, 1.14, 0.2], HT, 0.03], [TARI3, KERAN, [-0.06, 0.94, 0.42], HT], [KERAN, SIANG, [-0.14, 1.06, 0.34], [0.14, 1.06, 0.34]], [SIANG, M["j10"] - 8, [-0.19, 0.78 + lonjak(f) * 0.7, 0.38], [0.19, 0.78 + lonjak(f) * 0.7, 0.38]], [M["j10"] - 8, TOTAL + 60, [-0.12, 1.0, 0.34], [0.12, 1.0, 0.34]]], [[0, 0.6, 0], [TARI2, 0.8, 0.2], [K("t2", 6), 0.9, -0.4], [TARI3, 0.9, -0.3], [M["t3"], 0.8, -0.1], [K("t3", 7), 0.9, -0.6], [M["t4"], 0.9, 0.1], [K("t4", 9), 1, 0.3], [K("t4", 13), 1, -0.5], [KERAN, 0.7, 0.9], [SIANG, 0.9, 1]]) },
  langgan: { rupa: LANGGAN, benih: 41, jalan: [diam(PL), diam([1.25, 1.6], SIANG)], hadap: [[0, [0.3, 2.0]], [SIANG, [0.2, 3.4]]], lihat: [[0, L.jali], [TINGGAL, L.ban], [M["n3"] + 70, L.jali], [E("n3") + 2, L.kam], [M["j5"], L.jali], [SIANG, L.jali], [E("j10") + 26, v(0.9, 0.2, 2.6)], [E("j10") + 50, L.jali]], gaya: (f, b) => gayaBiasa([], "langgan", LANGGAN, f, b, [[0, TOTAL + 60, [-0.12, 0.86, 0.34], [0.14, 0.88, 0.34]], [E("j10") + 28, TOTAL + 60, null, [0.38, 1.0, 0.36]]], [[0, 0.4, 0], [M["n3"] + 64, 0.9, -0.5], [M["j5"], 1, -0.2], [SIANG, 0.2, -0.3], [E("j10") + 26, 0.9, -0.5]]) },
};
const A = P.buatOrang(PERAN, true), DD = dudukkan(P, KB), BD = pembidik(A, (x, z) => (x < 10 ? z > 1.6 : z > 0.2));
/** Jali di bangku, sendirian atau bersama Ujang. */
const AMBIL = E("n5") + 16;
const bangku = (f: number): Orang3[] => { const sadar = f < JUAL, lapor = f >= AMBIL, sen = f >= M["j8"] - 6, j9 = f >= BALIK5, angkat = halus((f - AMBIL) / 12), tahan = naikTurun(f, AMBIL + 16, M["j7"] - 14, 10, 8);
  const hp: V3 = [0.15, 0.94, 0.42], j = DD("jali", JALI, [-0.72, BW], f, { arah: 0.06, alas: 0.34, rasa: sadar ? [0.95, -0.7] : !lapor ? [0.7, -0.4] : j9 ? [f < E("j9") + 4 ? -0.7 : 0.9, f < E("j9") + 4 ? -0.1 : 0.7] : sen ? [0.8, 0.4] : [0.9, -0.3],
    toleh: f >= AMBIL && f < AMBIL + 14 ? 0.5 * (1 - angkat) : sadar ? 0.55 * naikTurun(f, M["j6"] - 4, K("j6", 1) + 6, 10, 14) : !lapor ? 0.5 * (1 - angkat) * (f >= DIAM ? 1 : 0.2) : 0, tunduk: sadar ? 0.22 * (1 - naikTurun(f, M["j6"] - 2, E("j6"), 10, 12)) : !lapor ? 0.18 : 0.06 + 0.1 * tahan,
    tangan: sadar ? [[-0.24, 0.62, 0.36], [0.2, 0.66, 0.42]] : !lapor && f < DIAM ? [[-0.24, 0.6, 0.38], [0.22, 0.6, 0.4]] : [[-0.24 + 0.1 * (sen && !j9 ? 1 : 0), 0.6 + 0.26 * (sen && !j9 ? halus((f - M["j8"] + 6) / 12) : 0), 0.38], [0.3 - 0.15 * angkat, 0.5 + (hp[1] - 0.5) * angkat, 0.16 + (hp[2] - 0.16) * angkat]] });
  if (f >= DIAM) return [j]; return [j, DD("ujang", UJANG, [-0.02, BW], f, { arah: -0.1, alas: 0.34, rasa: [0.8, -0.6], toleh: f < JUAL ? -0.5 : 0, tunduk: f < JUAL ? 0 : 0.22, tangan: [[-0.2, 0.6, 0.36], [0.2, 0.6, 0.38]] })]; };
/** Tari di meja belajar. */
const belajar = (f: number): Orang3[] => { const t5 = f >= TARI5, hp: V3 = [0.13, 0.86, 0.38], isak = t5 ? 0.02 * Math.sin(f / 2.2) * naikTurun(f, TARI5, M["t5"] + 10, 6, 12) : 0; return [DD("tari", TARI, [RT + 0.95, 0.35], f, { arah: -0.12, alas: 0.36, rasa: t5 ? (f < M["t5"] - 2 ? [1, -0.7] : f < K("t5", 1) ? [1, 0.2] : [0.9, 0.9]) : f < K("t1", 4) ? [0.8, 0.1] : [0.7, -0.4], tunduk: (t5 ? 0.12 : 0.08) + isak, toleh: t5 ? 0 : 0.12 * Math.sin(f / 18), tangan: [t5 ? [-0.1, 0.9 + isak, 0.34] : [-0.2, 0.62, 0.42], hp] })]; };
const orang0 = (f: number): Orang3[] => { const o = (s: string) => A.orang(s, f);
  if (tempat(f) === "rumah") return f < BALIK1 || (f >= TARI5 && f < BALIK5) ? belajar(f) : f >= KERAN ? [o("jali"), o("ujang"), o("tari")] : [o("tari")];
  if (f < MINGGU) return [o("jali"), o("ujang")]; if (f < TARI1) return [o("jali"), o("ujang")]; if (f < TINGGAL) return [o("jali"), o("ujang")]; if (f < TARI3) return [o("jali"), o("ujang"), o("langgan")]; if (f < KERAN) return bangku(f); return [o("jali"), o("ujang"), o("tari"), o("langgan")]; };
export const orang = (f: number): Orang3[] => { const s = shotDi(f); return bukaMuka(orang0(f), s.kamera(f - s.mulai)); };
/** Letak HP Jali: di tangan kanan, di bangku, atau tidak tampak. */
export const hpJali = (f: number): "tangan" | "bangku" | null => { if (tempat(f) === "rumah" || f >= KERAN) return null; if (f >= MINGGU && f < K("n2", 11) - 2) return "bangku"; if (f >= TINGGAL && f < M["n3"] + 84) return "bangku"; if (f >= JUAL && f < AMBIL + 3) return "bangku"; return "tangan"; };
export const KERTAS = M["j10"] - 8, kertas = (f: number): "tari" | "jali" | null => (f < SIANG ? null : f < KERTAS ? "tari" : "jali");
/** Ban yang ditinggal menggelinding sendiri lalu rebah di kaki pelanggan. */
export const GULIR = M["n3"] + 72;
export const ban = (f: number): { p: V3; putar: number; rebah: number } => { if (f < TINGGAL || f >= TARI3) return { p: [0.9, 0.05, 2.35], putar: 0, rebah: 1 }; const t = halus((f - GULIR) / 34), x = BAN0[0] + 0.62 * t, rb = halus((f - GULIR - 34) / 11); return { p: [x, 0.26 - 0.2 * rb, 2.15 + 0.14 * t], putar: -t * 0.62 / 0.26, rebah: rb }; };
export const air = (f: number): number => (f >= TARI2 && f < BALIK2 ? 1 : f >= KERAN && f < SIANG ? 1.25 * halus((f - K("n6", 5)) / 5) : 0);

const C: Adegan[] = susunAdegan(TOTAL, [
  ["jempol", 0, B(-0.28, 1.05, 1.1, { fov: 42, y: 1.52, yk: 1.5, geser: 0.24, maju: 0.14, kabur: 9 })],
  ["siapa-sih", A0("j1"), BD.muka("jali", A0("j1") + 8, -0.35, 2.0, { lain: ["ujang"], dorong: 0.3, turun: 0.2 })],
  ["seminggu", MINGGU, B(0.0, 2.5, 1.5, { fov: 50, y: 0.95, yk: 1.45, geser: 0.3, kabur: 3 })],
  ["pesan-masuk", K("n2", 9) - 3, B(0.1, 1.6, 1.5, { fov: 46, y: 1.08, yk: 1.4, geser: -0.3, kabur: 6 })],
  ["empat-puluh", TARI1, B(RT + 0.86, 1.45, 0.5, { fov: 46, y: 0.84, yk: 1.3, geser: -0.3, maju: 0.16, kabur: 5 })],
  ["ya-marah", BALIK1, BD.muka("jali", BALIK1 + 8, 0.3, 1.95, { lain: ["ujang"], dorong: 0.3, turun: 0.16 })],
  ["bukan-anak", A0("u1") - 4, BD.muka("ujang", A0("u1") + 6, -0.5, 1.9, { lain: ["jali"], turun: 0.16 })],
  ["bapaknya", A0("j3"), B(-0.72, 1.75, 1.0, { fov: 48, y: 1.1, yk: 1.42, geser: 0.25, kabur: 5 })],
  ["keran", TARI2, B(RT + 0.3, 1.55, -0.3, { fov: 48, y: 1.0, yk: 1.35, geser: -0.3, kabur: 3 })],
  ["yang-bawah", BALIK2, BD.muka("jali", BALIK2 + 8, -0.25, 1.9, { lain: ["ujang"], dorong: 0.35, turun: 0.12 })],
  ["ban-orang", TINGGAL, B(0.65, 2.2, 1.9, { fov: 50, y: 0.85, yk: 1.4, geser: -0.2, kabur: 3, x2: 0.42 })],
  ["rebah", GULIR + 14, (n) => kamera([0.5, 1.0, 5.2], [0.62, 0.98, 4.95], [1.18, 0.72, 2.1], [1.28, 0.72, 2.1], 42, n, { kabur: 5 })],
  ["mau-lapor", A0("j5") - 2, B(-0.42, 1.55, 1.1, { fov: 48, y: 1.12, yk: 1.42, geser: 0.35, kabur: 6 })],
  ["foto", TARI3, (n) => kamera([RT + 0.35, 1.5, 2.1], [RT + 0.22, 1.48, 1.75], [RT - 0.16, 1.36, -0.9], [RT - 0.14, 1.34, -0.9], 46, n, { kabur: 2 })],
  ["setahun", K("t3", 7) - 4, BD.muka("tari", K("t3", 7), -0.3, 1.7, { dorong: 0.22, turun: 0.16 })],
  ["terakhir", A0("t4") - 20, (n) => kamera([RT + 0.5, 1.42, 1.75], [RT + 0.32, 1.38, 1.35], [RT - 0.06, 1.22, -0.5], [RT - 0.02, 1.2, -0.4], 42, n, { kabur: 4 })],
  ["pamit", K("t4", 11) - 3, BD.muka("tari", K("t4", 12), 0.3, 1.6, { dorong: 0.3, turun: 0.12 })],
  ["hening", DUDUK, B(-0.38, 2.1, 0.7, { fov: 48, y: 0.92, yk: 1.3, geser: 0.1, maju: 0.14, kabur: 4 })],
  ["bukan-nggak-mau", A0("j6") - 3, (n) => kamera([-0.3, 1.3, 2.65], [-0.4, 1.27, 2.3], [-0.68, 1.06, BW], [-0.7, 1.06, BW], 44, n, { kabur: 8 })],
  ["dijual-lagi", JUAL, B(-0.2, 3.0, 0.8, { fov: 50, y: 0.86, yk: 1.7, geser: 0.2, maju: 0.02, kabur: 3 })],
  ["diam", DIAM, (n) => kamera([-0.1, 1.3, 3.0], [-0.14, 1.26, 2.75], [-0.52, 0.88, BW], [-0.52, 0.88, BW], 48, n, { kabur: 5 })],
  ["bukan-bapak", AMBIL - 2, (n) => kamera([-0.5, 1.3, 2.75], [-0.6, 1.24, 2.15], [-0.68, 1.02, BW], [-0.68, 1.04, BW], 44, n, { kabur: 8 })],
  ["sampai", A0("j8") - 2, (n) => kamera([-1.25, 1.26, 2.35], [-1.15, 1.24, 2.1], [-0.68, 1.04, BW], [-0.68, 1.05, BW], 42, n, { kabur: 9 })],
  ["semuanya", TARI5, B(RT + 0.9, 1.2, 0.45, { fov: 44, y: 0.94, yk: 1.25, geser: -0.2, maju: 0.24, kabur: 6 })],
  ["tetap-marah", BALIK5, (n) => kamera([-0.45, 1.28, 2.5], [-0.55, 1.25, 2.2], [-0.68, 1.04, BW], [-0.68, 1.05, BW], 42, n, { kabur: 8 })],
  ["betulkan", KERAN, B(RT + 0.28, 2.45, -0.2, { fov: 50, y: 0.95, yk: 1.45, geser: -0.2, kabur: 3 })],
  ["satu-pesan", K("n6", 8) - 3, B(RT - 0.2, 1.9, -0.1, { fov: 48, y: 1.02, yk: 1.4, geser: 0.2, kabur: 4 })],
  ["empat-satu", SIANG, B(-0.35, 2.1, 1.7, { fov: 50, y: 0.98, yk: 1.4, geser: -0.1, kabur: 4 })],
  ["naik-satu", KERTAS, B(0.0, 2.35, 1.7, { fov: 50, y: 1.12, yk: 1.4, geser: 0.1, maju: 0.06, kabur: 3 })],
  ["ban-saya", E("j10") + 18, B(0.3, 2.9, 1.8, { fov: 50, y: 0.98, yk: 1.45, geser: 0.1, maju: 0.03, kabur: 2 })],
]);
export const cerita = () => C;
export const shotDi = (f: number): Adegan => { let s = C[0]; for (const x of C) if (f >= x.mulai) s = x; return s; };
/** Waktu kejadian untuk SFX tambahan di campuran akhir. */
export const bunyi = () => ({ pesan: [K("n2", 9) - 2, TARI1 - 3, M["n3"] + 46, AMBIL + 6, E("t5") + 4], air: [[TARI2, BALIK2], [K("n6", 5), SIANG]], kunci: [M["n3"] + 48], ban: [MINGGU + 6], rebah: [GULIR + 42] });
