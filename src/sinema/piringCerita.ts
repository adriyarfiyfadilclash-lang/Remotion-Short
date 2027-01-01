// "Piring Tetangga Pulang Bawa Kambing": teras Bu Wida di x = 0, pagar di x = 3, rumah Bu Nining di x = 6; ruang makan Bu Wida di x = 20 dan ruang makan Bu Nining di x = 30. Menghadap +z.
import { Adegan, buatPanggung, campurV, diam, gayaBiasa, halus, jln, kamera, naikTurun, Orang3, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { bingkai as B, bukaMuka, dudukkan, pembidik } from "./stik3d/bidik";
import { AJI, DINA, NINING, WIDA } from "./stik3d/pemeran5";
import bicara from "./piringBicara.json";
import kata from "./piringKata.json";
import naskah from "./piringNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 4], ["w1", 12], ["n2", 24], ["w2", 16], ["n3", 22], ["g1", 18], ["n4", 20], ["a1", 24], ["w3", 14], ["n5", 26], ["a2", 14], ["w4", 14], ["w5", 24], ["a3", 14], ["n6", 34], ["a4", 10], ["w6", 14], ["n7", 34], ["d1", 12], ["w7", 64], ["n8", 30], ["w8", 24], ["g2", 16], ["g3", 20], ["w9", 8], ["n9", 40], ["g4", 30], ["n10", 26], ["a5", 26]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 112, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const RM = 20, RN = 30, PAGAR = 3;
export const DULU = A0("n2"), MASA = A0("w2"), PAGAR1 = A0("n3"), DUA = K("n4", 2) - 3, TIGA = K("n4", 4) - 3, TUMPENG = A0("a1") - 6, KEMBALI = A0("n5"), MALAM = A0("n6"), TETANGGA = A0("d1"), SADAR = A0("w7") - 46, SEBERANG = A0("n8"), PAGI = A0("n10"), KEMBAR = K("a5", 1) - 4;
export const tempat = (f: number): "teras" | "makanW" | "makanN" => (f >= TUMPENG && f < KEMBALI ? "makanW" : f >= MALAM && f < TETANGGA ? "makanW" : f >= TETANGGA && f < SADAR ? "makanN" : f >= SADAR && f < SEBERANG ? "makanW" : "teras");
export const waktu = (f: number): "pagi" | "sore" | "malam" => (f >= MALAM && f < PAGI ? "malam" : (f >= DULU && f < MASA) || (f >= DUA && f < TIGA) || (f >= PAGAR1 && f < A0("n4")) ? "sore" : "pagi");
export type Isi = "bakwan" | "ayam" | "rendang" | "kepiting" | "tumpeng" | "kosong";
/** Piring menyeberangi pagar: [mulai, lama, arah (+1 = Bu Wida ke Bu Nining), isi, tampil mulai, tampil sampai]. */
export const OPER: [number, number, 1 | -1, Isi, number, number][] = [[K("n3", 3) - 4, 34, 1, "ayam", PAGAR1, A0("n4")], [A0("n4") + 7, 15, -1, "rendang", A0("n4"), DUA], [DUA + 6, 14, 1, "kepiting", DUA, TIGA], [TIGA + 6, 20, -1, "tumpeng", TIGA, TUMPENG], [K("n8", 5) - 8, 48, 1, "kosong", SEBERANG, PAGI]];
const XW = PAGAR - 0.54, XN = PAGAR + 0.56, ZP = 3.3;
export const piringDi = (f: number): { p: V3; isi: Isi; t: number; arah: number } | null => { const o = OPER.find(([, , , , a, b]) => f >= a && f < b); if (!o) return null; const t = halus((f - o[0]) / o[1]), x0 = XW + 0.38, x1 = XN - 0.38, u = o[2] > 0 ? t : 1 - t; return { p: [x0 + (x1 - x0) * u, 0.96 + 0.1 * Math.sin(Math.PI * t), ZP + 0.03], isi: o[3], t, arah: o[2] }; };
const TERIMA = OPER[4][0] + OPER[4][1] + 1;
/** Tangan yang memegang piring di pagar. */
const pegangPiring = (f: number, siapa: 1 | -1): [V3 | null, V3 | null] | undefined => { const q = piringDi(f); if (!q) return undefined; const memberi = q.arah === siapa, k = memberi ? q.t < 0.62 : q.t > 0.38; if (!k) return undefined; const s = siapa > 0 ? 1 : -1, a: V3 = [q.p[0] - 0.05 * s, q.p[1] + 0.01, q.p[2] - 0.17], b: V3 = [q.p[0] - 0.05 * s, q.p[1] + 0.01, q.p[2] + 0.17]; return siapa > 0 ? [a, b] : [b, a]; };
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3, L = { wida: (f: number) => A.mata("wida", f), nining: (f: number) => A.mata("nining", f), aji: (f: number) => A.mata("aji", f), kambing: v(0.45, 0.8, 2.5), piring: (f: number): V3 => piringDi(f)?.p ?? [PAGAR, 1, ZP], kam: v(0, 1.3, 7), kamP: v(PAGAR, 1.3, 8) };
const TW: T2 = [-0.62, 2.05], TA: T2 = [-1.25, 2.75], PW: T2 = [XW, ZP], PN: T2 = [XN, ZP];
export const KAMBING: V3 = [0.48, 0.045, 2.5], ANAK: V3[] = [[-0.4, 0.035, 3.15], [0.05, 0.035, 3.48], [0.5, 0.035, 3.18]];
const gembira = (f: number) => 0.05 * Math.sin(f / 3);
const PERAN: Record<string, Peran> = {
  wida: { rupa: WIDA, benih: 13, jalan: [diam(TW), diam([-0.4, 2.1], DULU), diam(TW, MASA), diam(PW, PAGAR1), diam(TW, KEMBALI), jln([1.3, 2.5], PW, SEBERANG + 2, SEBERANG, 13), diam([-0.75, 2.15], PAGI)],
    hadap: [[0, [0.5, 2.9]], [DULU, [0.6, 2.2]], [MASA, [-0.3, 5]], [PAGAR1, [PAGAR, ZP + 0.12]], [KEMBALI, [0.5, 2.9]], [M["w5"] - 8, [-0.2, 5]], [SEBERANG, [PAGAR, ZP + 0.12]], [PAGI, [0.4, 2.8]]],
    lihat: [[0, L.kambing], [K("w1", 0) + 4, v(0.3, 1.2, 6)], [K("w1", 3), L.kambing], [DULU, L.nining], [MASA, v(-0.45, 0.8, 2.6)], [K("w2", 4), v(0.1, 1.2, 6)], [PAGAR1, L.nining], [OPER[0][0], L.piring], [A0("n4"), L.nining], [KEMBALI, L.kambing], [M["w4"], L.aji], [K("w4", 2), L.kambing], [K("w5", 2), v(0, 1.3, 6)], [M["a3"] + 8, L.aji], [SEBERANG, L.piring], [M["w8"], L.nining], [K("w8", 3), L.piring], [E("w8"), L.nining], [M["n9"], L.kamP], [M["g4"], L.nining], [PAGI, L.kambing], [M["n10"] + 20, L.kam], [M["a5"], L.aji], [KEMBAR + 6, v(0, 0.3, 3.3)], [E("a5") + 30, L.nining], [E("a5") + 62, v(0, 0.3, 3.3)]],
    gaya: (f, b) => { const pg = pegangPiring(f, 1), G = gayaBiasa(DLG, "wida", WIDA, f, b, [[-20, K("w1", 3), [-0.2, 1.12, 0.26], [0.2, 1.12, 0.26]], [K("w1", 3), E("w1") + 6, null, [0.34, 1.0, 0.44]], [M["n2"] + 30, MASA, [-0.17, 0.86, 0.42], [0.17, 0.86, 0.42]], [MASA, E("w2") + 20, [-0.17, 0.82, 0.42], [0.17, 0.82, 0.42]], [KEMBALI, M["w4"], [-0.4, 0.78, 0.02], [0.4, 0.78, 0.02]], [K("w4", 2), E("w4"), null, [0.42, 0.98, 0.36]], [M["w5"], E("w5") + 10, [-0.34, 1.3, 0.24], [0.34, 1.42, 0.24], 0.03], [M["a3"] + 6, MALAM, [-0.14, 0.9, 0.34], [0.14, 0.9, 0.34]], [M["w9"] + 4, M["g4"], [-0.24, 1.06, 0.3], [0.24, 1.06, 0.3]], [KEMBAR, TOTAL + 60, [-0.42, 1.0 + gembira(f), 0.14], [0.42, 1.0 - gembira(f), 0.14]]], [[0, 1, -0.5], [K("w1", 3), 0.9, -0.6], [DULU, 0.5, 1], [MASA, 0.8, -0.3], [K("w2", 4), 0.2, 0.3], [PAGAR1, 0.3, 1], [A0("n4"), -0.2, 0.9], [KEMBALI, -0.5, -0.4], [M["w4"], -0.4, -0.3], [M["w5"], -1, -0.5], [M["a3"] + 8, 0.9, -0.3], [SEBERANG, 0.9, -0.6], [M["g2"], 0.9, -0.2], [M["g3"], 0.9, 0], [M["w9"], 1, 0.2], [E("w9"), 0.6, 1], [M["g4"], 0.5, 0.9], [PAGI, 0.5, 0.9], [M["a5"], 0.8, 0.3], [KEMBAR, 1, 0.9], [E("a5") + 34, 0.9, -0.2]]), masaP = f >= M["n2"] + 30 && f < MASA; return { ...G, ...(pg && !masaP ? { pegang: pg } : {}), condong: [f >= M["w9"] + 6 && f < M["g4"] ? 0.05 * Math.sin(f / 2.5) : 0, 0, 0] }; } },
  nining: { rupa: NINING, benih: 29, jalan: [diam([0.62, 2.3]), diam(PN, PAGAR1), jln([PAGAR + 1.9, 2.4], PN, SEBERANG + 16, SEBERANG, 13), diam([1.18, 2.1], PAGI)], hadap: [[0, [-0.4, 2.25]], [PAGAR1, [PAGAR, ZP + 0.12]], [M["g1"] - 8, [PAGAR + 0.5, 6]], [A0("n4"), [PAGAR, ZP + 0.12]], [SEBERANG, [PAGAR, ZP + 0.12]], [PAGI, [0.5, 2.9]]],
    lihat: [[0, L.wida], [PAGAR1, L.wida], [OPER[0][0] + 6, L.piring], [M["g1"] - 6, v(PAGAR + 0.3, 0.9, 3.9)], [K("g1", 2) - 4, v(PAGAR + 0.3, 1.25, 7)], [A0("n4"), L.wida], [SEBERANG, L.piring], [M["w8"] + 10, L.wida], [M["g2"] - 4, v(PAGAR + 0.4, 2.2, 4.5)], [M["g3"], L.wida], [K("g3", 5), L.piring], [K("g3", 8), L.wida], [M["n9"], L.kamP], [M["g4"], L.wida], [PAGI, L.kambing], [M["n10"] + 24, L.kam], [M["a5"], L.aji], [KEMBAR + 9, v(0, 0.3, 3.3)], [E("a5") + 34, L.wida], [E("a5") + 62, v(0, 0.3, 3.3)]],
    gaya: (f, b) => { const pg = pegangPiring(f, -1), G = gayaBiasa(DLG, "nining", NINING, f, b, [[DULU, M["n2"] + 30, [-0.17, 0.86, 0.42], [0.17, 0.86, 0.42]], [M["g1"] - 10, A0("n4"), [-0.17, 0.8, 0.42], [0.17, 0.8, 0.42]], [TERIMA - 8, K("g2", 0) - 6, [-0.17, 0.86, 0.4], [0.17, 0.86, 0.4]], [K("g2", 0) - 6, M["g3"] + 4, [-0.15, 0.95, 0.34], [0.15, 0.95, 0.34]], [M["g3"] + 4, PAGI, [-0.17, 0.82, 0.4], [0.17, 0.82, 0.4]], [KEMBAR, TOTAL + 60, [-0.42, 0.98 - gembira(f), 0.14], [0.42, 0.98 + gembira(f), 0.14]]], [[0, 0.4, 1], [PAGAR1, 0.3, 1], [M["g1"], 0.9, 0], [K("g1", 2) - 4, -1, -0.2], [A0("n4"), -0.3, 0.9], [SEBERANG, 0.8, 0], [M["w8"], 0.9, -0.1], [K("g2", 0) - 4, 0.9, 1], [M["g3"], 0.9, -0.3], [K("g3", 8), 0.8, 0], [K("w9", 1), 1, 0.2], [E("w9") + 4, 0.6, 1], [M["g4"], 0.3, 0.9], [PAGI, 0.4, 0.9], [KEMBAR + 4, 1, 0.9], [E("a5") + 38, 0.9, -0.2]]), g1 = f >= M["g1"] - 10 && f < A0("n4"); return { ...G, ...(pg && !g1 && f < TERIMA ? { pegang: pg } : {}), condong: [f >= M["w9"] + 20 && f < M["g4"] ? 0.05 * Math.sin(f / 2.5 + 1) : 0, 0, 0] }; } },
  aji: { rupa: AJI, benih: 37, jalan: [diam(TA), jln([-2.6, 4.0], [-1.45, 3.15], M["a5"] - 22, PAGI, 8)], hadap: [[0, [0.4, 2.6]], [M["a3"] - 8, [-0.6, 3.8]], [PAGI, [0.3, 2.6]]], lihat: [[0, L.kambing], [M["w1"], L.wida], [KEMBALI, L.kambing], [K("a2", 4), L.wida], [M["w4"], L.wida], [K("w4", 2), L.kambing], [M["w5"], L.wida], [K("a3", 2), v(-0.4, 1.1, 6)], [PAGI, L.wida], [KEMBAR + 4, v(0, 0.3, 3.3)], [K("a5", 3), L.wida]],
    gaya: (f, b) => gayaBiasa(DLG, "aji", AJI, f, b, [[M["a2"], K("a2", 3), null, [0.34, 0.84, 0.3]], [K("a3", 1), E("a3") + 8, [-0.3, 0.84, 0.22], [0.3, 0.84, 0.22]], [K("a5", 1), TOTAL + 60, null, [0.34, 0.96 + gembira(f), 0.26]]], [[0, 0.9, 0.5], [M["a2"], 0.7, 0.2], [M["w5"], 1, -0.3], [K("a3", 2), 0.8, 0], [PAGI, 0.9, 0.9]]) },
  dina: { rupa: DINA, benih: 47, jalan: [diam([1.6, 3.0], PAGI)], hadap: [[0, [0.3, 2.9]]], lihat: [[0, L.kambing], [KEMBAR + 6, v(0.1, 0.3, 3.3)]], gaya: (f, b) => gayaBiasa([], "dina", DINA, f, b, [[KEMBAR, TOTAL + 60, [-0.24, 0.9 + gembira(f + 5), 0.24], [0.24, 0.9 - gembira(f + 5), 0.24]], [PAGI, KEMBAR, null, [0.3, 0.72, 0.34]]], [[0, 0.6, 1]]) },
};
const A = P.buatOrang(PERAN, true), DD = dudukkan(P, KB), BD = pembidik(A, (x, z) => z > 1.0 && Math.abs(x) < 9);
/** Duduk di ruang makan. */
const makan = (f: number): Orang3[] => {
  if (tempat(f) === "makanN") { const s = naikTurun(f, M["d1"], E("d1") + 30, 8, 8); return [DD("nining", NINING, [RN - 0.42, 0.32], f, { arah: 0, alas: 0.34, rasa: [0.9, -0.7], toleh: 0.45, tunduk: 0.08 + 0.16 * halus((f - E("d1")) / 14), tangan: [[-0.24, 0.6, 0.38], [0.24, 0.6, 0.4]] }), DD("dina", DINA, [RN + 0.46, 0.36], f, { arah: 0, alas: 0.4, rasa: [0.9, -0.6], toleh: -0.5 * s, tunduk: 0.12 * (1 - s), tangan: [[-0.18, 0.62, 0.34], [0.18, 0.64 + 0.1 * s, 0.34]] })]; }
  const malam = f >= MALAM, sadar = f >= SADAR, dengar = halus((f - K("n7", 4) + 6) / 14), a = f < M["w3"] ? naikTurun(f, M["a1"], E("a1"), 8, 10) : 0;
  const w = !malam ? DD("wida", WIDA, [RM - 0.42, 0.32], f, { arah: 0, alas: 0.34, rasa: f < M["w3"] - 6 ? [-0.3, 0.2] : [-0.2, -0.3], toleh: f < M["w3"] + 20 ? 0.1 : 0.45, tangan: [[-0.2, 0.9, 0.3], [0.2, 0.9, 0.3]] })
    : DD("wida", WIDA, [RM - 0.42, 0.32], f, { arah: 0, alas: 0.34, rasa: sadar ? (f < M["w7"] - 6 ? [1, -0.7] : [0.7, -0.3]) : f < M["n7"] ? [0.8, -0.6] : [1, -0.3], toleh: sadar ? (f < M["w7"] - 8 ? 0.55 * (1 - halus((f - SADAR - 8) / 18)) : 0.5 * halus((f - M["w7"] + 8) / 10)) : f < M["n7"] ? 0.4 * naikTurun(f, M["a4"], E("w6"), 9, 9) : 0.65 * dengar, tunduk: sadar && f < M["w7"] - 8 ? 0.3 * halus((f - SADAR - 10) / 16) : f < M["a4"] ? 0.2 : 0, mata: f >= K("n7", 4) && !sadar ? [0.9, 0.2] : undefined, tangan: f < M["a4"] - 6 ? [[-0.24, 0.58, 0.36], [0.24 + 0.1 * naikTurun(f, K("n6", 4) - 4, K("n6", 8), 10, 10), 0.58 + 0.06 * naikTurun(f, K("n6", 4) - 8, K("n6", 7), 8, 8), 0.4 + 0.1 * naikTurun(f, K("n6", 4) - 4, K("n6", 8), 10, 10)]] : [[-0.24, 0.58, 0.36], [0.22, 0.62, 0.4]] });
  const j = DD("aji", AJI, [RM + 0.46, 0.36], f, { arah: 0, alas: 0.4, rasa: !malam ? [1, 0.7] : sadar ? [0.9, 0] : [0.8, -0.5], toleh: !malam ? -0.45 * a : -0.5 * Math.max(halus((f - M["w7"] + 8) / 9), naikTurun(f, M["a4"] - 4, E("w6") + 14, 9, 9)), tunduk: malam && !sadar && f > E("w6") + 10 ? 0.2 : 0, tangan: [[-0.2, 0.62, 0.34], [0.2, 0.64 + 0.24 * a, 0.34]] });
  return [w, j]; };
const orang0 = (f: number): Orang3[] => { const o = (s: string) => A.orang(s, f); if (tempat(f) !== "teras") return makan(f);
  if (f < DULU) return [o("wida"), o("aji")]; if (f < MASA) return [o("wida"), o("nining")]; if (f < PAGAR1) return [o("wida")]; if (f < TUMPENG) return [o("wida"), o("nining")]; if (f < MALAM) return [o("wida"), o("aji")]; if (f < PAGI) return [o("wida"), o("nining")]; return [o("wida"), o("nining"), o("aji"), o("dina")]; };
export const orang = (f: number): Orang3[] => { const s = shotDi(f); return bukaMuka(orang0(f), s.kamera(f - s.mulai)); };
/** Piring di luar pagar: siapa yang membawa. */
export const bawa = (f: number): { siapa: string; isi: Isi } | null => (f >= DULU && f < M["n2"] + 32 ? { siapa: "nining", isi: "bakwan" } : f >= M["n2"] + 32 && f < MASA ? { siapa: "wida", isi: "bakwan" } : f >= MASA && f < PAGAR1 ? { siapa: "wida", isi: "kosong" } : f >= M["g1"] - 8 && f < A0("n4") ? { siapa: "nining", isi: "ayam" } : f >= TERIMA && f < PAGI ? { siapa: "nining", isi: "kosong" } : null);
export const MBEK = [26, E("w4") + 4, E("w5") + 6, E("a5") + 20], mbek = (f: number) => Math.max(...MBEK.map((m) => naikTurun(f, m, m + 16, 4, 6)), 0);

const C: Adegan[] = susunAdegan(TOTAL, [
  ["kambing", 0, B(0.05, 1.95, 2.4, { fov: 50, y: 0.74, yk: 1.15, geser: 0.3, maju: 0.16, kabur: 2 })],
  ["cuma-bakwan", A0("w1"), BD.muka("wida", A0("w1"), -0.55, 1.9, { lain: ["aji"], dorong: 0.25, turun: 0.2 })],
  ["dua-minggu", DULU, B(0.1, 1.9, 2.2, { fov: 50, y: 0.95, geser: 0.1, kabur: 4 })],
  ["lima-biji", K("n2", 6) - 4, (n) => kamera([0.15, 1.5, 3.7], [0.05, 1.45, 3.4], [-0.05, 0.9, 2.3], [-0.08, 0.9, 2.3], 42, n, { kabur: 8 })],
  ["malu", MASA, BD.muka("wida", MASA, 0.15, 2.0, { dorong: 0.25, turun: 0.24 })],
  ["ayam", PAGAR1, B(PAGAR, 2.0, ZP, { fov: 50, y: 0.96, geser: 0.1, kabur: 4 })],
  ["menantang", M["g1"] - 9, BD.muka("nining", M["g1"] + 6, -0.1, 1.95, { lain: ["wida"], dorong: 0.35, turun: 0.22 })],
  ["rendang", A0("n4"), B(PAGAR, 1.9, ZP, { fov: 50, y: 0.98, geser: -0.3, kabur: 4 })],
  ["kepiting", DUA, B(PAGAR, 1.75, ZP, { fov: 50, y: 1.0, geser: 0.35, kabur: 4 })],
  ["tumpeng", TIGA, B(PAGAR, 2.0, ZP, { fov: 54, y: 1.0, yk: 1.2, geser: 0, kabur: 4 })],
  ["ulang-tahun", TUMPENG, B(RM, 2.1, 0.5, { fov: 50, y: 0.92, yk: 1.4, geser: 0.1, kabur: 3 })],
  ["piringnya", A0("w3"), (n) => kamera([RM - 0.3, 1.25, 2.6], [RM - 0.32, 1.24, 2.45], [RM - 0.42, 1.05, 0.32], [RM - 0.42, 1.05, 0.32], 44, n, { kabur: 10 })],
  ["pita", KEMBALI, (n) => kamera([1.5, 0.75, 4.3], [0.95, 1.0, 4.5], [0.46, 0.52, 2.5], [0.3, 0.68, 2.5], 46, n, { kabur: 4 })],
  ["gemuk", A0("a2"), B(-0.35, 2.3, 2.5, { fov: 52, y: 0.85, geser: 0.1, kabur: 4 })],
  ["orang-kaya", A0("w4"), B(0.06, 2.15, 2.3, { fov: 50, y: 0.88, geser: 0.3, kabur: 5 })],
  ["sapi", A0("w5") - 4, BD.muka("wida", A0("w5") + 8, 0.05, 1.95, { lain: ["aji"], dorong: 0.35, turun: 0.1 })],
  ["pakai-apa", A0("a3"), BD.muka("aji", A0("a3") + 8, -0.45, 1.75, { lain: ["wida"] })],
  ["kunci", MALAM, B(RM, 2.0, 0.6, { fov: 50, y: 0.9, yk: 1.45, geser: -0.1, maju: 0.16, kabur: 3 })],
  ["dijual", K("n6", 9) - 3, (n) => kamera([RM + 0.1, 1.15, 2.35], [RM + 0.08, 1.1, 2.1], [RM - 0.04, 0.6, 0.95], [RM - 0.05, 0.6, 0.95], 42, n, { kabur: 7 })],
  ["makan-apa", A0("a4") + 2, B(RM, 1.9, 0.4, { fov: 48, y: 0.98, yk: 1.35, geser: 0.15, kabur: 5 })],
  ["dengar", A0("n7"), B(RM - 0.25, 1.5, 0.4, { fov: 46, y: 1.08, yk: 1.35, geser: -0.1, maju: 0.26, kabur: 6, x2: RM - 0.36 })],
  ["kecap-lagi", TETANGGA, B(RN, 1.95, 0.4, { fov: 48, y: 0.96, yk: 1.35, geser: 0.1, kabur: 4 })],
  ["sadar", SADAR, (n) => kamera([RM - 0.3, 1.25, 2.75], [RM - 0.34, 1.22, 2.3], [RM - 0.42, 1.02, 0.32], [RM - 0.42, 1.0, 0.32], 44, n, { kabur: 9 })],
  ["jangan-diisi", A0("w7") + 2, B(RM, 1.85, 0.4, { fov: 48, y: 0.98, yk: 1.35, geser: -0.1, kabur: 5 })],
  ["menyeberang", SEBERANG, B(PAGAR - 0.1, 2.9, ZP, { fov: 52, y: 0.95, yk: 1.4, geser: 0.1, maju: 0.14, kabur: 2, x2: PAGAR })],
  ["kosong", K("n8", 5) - 10, B(PAGAR, 1.55, ZP, { fov: 46, y: 1.02, yk: 1.35, geser: 0, kabur: 6 })],
  ["maaf", A0("w8"), (n) => kamera([PAGAR + 0.5, 1.32, ZP + 1.85], [PAGAR + 0.42, 1.28, ZP + 1.65], [XW + 0.06, 1.0, ZP], [XW + 0.06, 1.02, ZP], 46, n, { kabur: 7 })],
  ["alhamdulillah", A0("g2"), (n) => kamera([PAGAR - 0.5, 1.32, ZP + 1.85], [PAGAR - 0.4, 1.26, ZP + 1.6], [XN - 0.06, 1.0, ZP], [XN - 0.06, 1.04, ZP], 46, n, { kabur: 7 })],
  ["arisan", A0("g3"), B(PAGAR, 1.95, ZP, { fov: 50, y: 1.0, geser: -0.3, kabur: 4 })],
  ["habis", K("g3", 5) - 4, (n) => kamera([PAGAR - 0.35, 1.3, ZP + 1.75], [PAGAR - 0.45, 1.3, ZP + 1.6], [XN - 0.08, 1.02, ZP], [XN - 0.08, 1.03, ZP], 46, n, { kabur: 7 })],
  ["lho", A0("w9") + 2, B(PAGAR, 1.85, ZP, { fov: 50, y: 1.0, geser: 0.3, kabur: 4 })],
  ["kartu", A0("n9") - 12, B(PAGAR, 2.9, ZP, { fov: 52, y: 0.9, yk: 1.5, geser: 0, kabur: 3 })],
  ["rawat", A0("g4"), B(PAGAR - 0.35, 2.3, ZP, { fov: 50, y: 0.9, geser: 0.2, kabur: 4 })],
  ["bersama", PAGI, B(0.1, 3.5, 2.5, { fov: 54, y: 0.86, yk: 1.5, geser: 0.1, kabur: 2, maju: 0.06 })],
  ["kembar", A0("a5"), B(0.0, 3.4, 2.9, { fov: 54, y: 0.72, yk: 1.5, geser: 0.1, kabur: 2, maju: 0.02 })],
  ["tiga", K("a5", 2) - 4, (n) => kamera([0.1, 0.95, 6.1], [0.08, 0.85, 5.85], [0.05, 0.42, 3.25], [0.05, 0.42, 3.25], 48, n, { kabur: 5 })],
  ["piring-tiga", E("a5") + 14, B(0.2, 2.75, 2.7, { fov: 50, y: 0.74, yk: 1.3, geser: 0.1, kabur: 3, maju: 0.05 })],
]);
export const cerita = () => C;
export const shotDi = (f: number): Adegan => { let s = C[0]; for (const x of C) if (f >= x.mulai) s = x; return s; };
/** Waktu kejadian untuk SFX tambahan di campuran akhir. */
export const bunyi = () => ({ mbek: MBEK, kunci: [K("n6", 5) - 2], piring: [OPER[0][0] + 30, OPER[1][0] + 13, OPER[2][0] + 12, OPER[3][0] + 18, OPER[4][0] + 46], anak: [KEMBAR + 6, E("a5") + 60] });
void campurV;
