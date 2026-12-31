// "Rumah Kosong Itu Mengetuk Jam Dua": rumah Bu Ratna (x -5..1), pagar, kandang ayam (x 4), dan rumah Pak Gatot (x 7..12) berjajar menghadap +z; bagian dalam rumah kosong di x = 40.
import { Adegan, buatPanggung, diam, gayaBiasa, jln, kamera, naikTurun, Orang3, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { bukaMuka, pembidik } from "./stik3d/bidik";
import { ERNI, GATOT, RATNA, UCOK } from "./stik3d/pemeran3";
import bicara from "./ketukanBicara.json";
import kata from "./ketukanKata.json";
import naskah from "./ketukanNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 44], ["u1", 14], ["g1", 10], ["n2", 16], ["n3", 16], ["u2", 12], ["g2", 8], ["n4", 16], ["g3", 14], ["u3", 52], ["g4", 14], ["n5", 20], ["t1", 14], ["g5", 12], ["t2", 16], ["u4", 46], ["g6", 11], ["n6", 16], ["u5", 54], ["n7", 16], ["u6", 14], ["g7", 11], ["n8", 14], ["u7", 26], ["e1", 34], ["n9", 18], ["e2", 14], ["g8", 34], ["g9", 26], ["t3", 18], ["n10", 18], ["u8", 58], ["e3", 48]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 56, A0 = (id: string) => M[id] - 5, DLG = P.dialog();
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const PINTU: V3 = [-2.2, 0.18, 0], RUMAH2 = 9.6, KRAN: V3 = [9.0, 0.5, 1.35], MESIN: V3 = [8.05, 0.03, 0.75], DALAM = 40;
/** Tiap angka = satu ketukan. Bunyi dan getar pintu membaca daftar ini. */
const tiga = (f: number) => [f, f + 13, f + 26];
export const KETUK = [...tiga(6), ...tiga(E("n2") - 88), ...tiga(E("g3") + 10), ...tiga(E("n6") + 8), K("n7", 14) + 2, K("n7", 17) + 4, ...tiga(E("n10") + 14)];
export const getar = (f: number) => KETUK.reduce((a, k) => a + (f < k || f > k + 16 ? 0 : Math.exp(-(f - k) / 4) * Math.sin((f - k) * 2.1 + 1.2)), 0);
export const SIANG = A0("n5"), MALAM3 = A0("u4"), MASUK = A0("n6"), KELUAR = A0("u6"), PIPA = A0("n8"), RATNA2 = A0("g9"), PENUTUP = A0("n10");
export const siang = (f: number) => (f >= SIANG && f < MALAM3) || (f >= RATNA2 && f < PENUTUP), diDalam = (f: number) => f >= MASUK && f < KELUAR, cuciHidup = (f: number) => f >= PIPA && f < E("g8") + 6;
export const LARI = E("u8") + 10;
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3;
const L = { pintu: v(-2.2, 1.2, 0.2), gatot: (f: number) => A.mata("gatot", f), ucok: (f: number) => A.mata("ucok", f), ratna: (f: number) => A.mata("ratna", f), erni: (f: number) => A.mata("erni", f), kam: v(-1.5, 1.4, 6), mesin: v(MESIN[0], 0.7, MESIN[2]), kran: v(...KRAN) };
/** Berpelukan ketakutan: Ucok memeluk lengan Pak Gatot. */
const PELUK = (f: number) => (f < A0("n3") || (f >= E("g3") + 12 && f < A0("n5")) || (f >= E("n10") + 14 && f < LARI) ? 1 : 0);
const G1: T2 = [-1.75, 1.95], U1: T2 = [-2.42, 2.1], GP: T2 = [7.05, 1.95], UP: T2 = [6.35, 2.35], EP: T2 = [8.85, 1.35];
const PERAN: Record<string, Peran> = {
  gatot: { rupa: GATOT, benih: 11, jalan: [diam(G1), diam([-1.2, 2.7], A0("n3")), jln([-0.6, 3.4], [-1.75, 1.75], A0("n4") + 2, A0("n4"), 13), diam([-0.35, 2.6], SIANG), diam([-1.35, 2.35], MALAM3), diam([-1.5, 1.9], MASUK), jln([-1.35, 3.2], [0.8, 3.5], E("g7") - 26, KELUAR), jln([2.6, 2.45], [6.3, 2.35], PIPA, PIPA, 10), jln([6.3, 2.35], GP, E("n8") - 24), diam(GP, A0("u7")), diam([-0.35, 2.6], RATNA2), diam(G1, PENUTUP), jln(G1, [2.4, 5.4], LARI, undefined, 5)],
    hadap: [[0, [-2.2, 0]], [A0("n3"), [-1.4, 7]], [A0("n4"), [-2.2, 0]], [M["u3"], [-2.0, 3]], [SIANG, [-1.6, 3.5]], [M["t1"] - 4, [-0.9, 4.0]], [MALAM3, [-2.0, 3.6]], [KELUAR, [-0.7, 4.3]], [E("g7") - 28, [2, 3.6]], [PIPA, [9, 2.3]], [A0("u7"), [7.6, 1.9]], [RATNA2, [-0.9, 4.2]], [PENUTUP, [-1.9, 6]], [E("n10") + 12, [-2.2, 0]], [M["u8"] + 4, [-2.5, 2.6]], [LARI, [2.4, 5.5]]],
    lihat: [[0, L.pintu], [M["u1"] + 10, L.ucok], [M["g1"], L.kam], [K("g1", 2), L.pintu], [A0("n3"), v(-1.2, 1.3, 7)], [M["u2"] + 4, L.ucok], [A0("n4"), L.pintu], [M["u3"], L.ucok], [K("g4", 1), v(-1.5, 0.8, 2.6)], [SIANG, L.ratna], [M["g5"], v(-0.9, 1.4, 5)], [M["t2"], L.ratna], [E("t2") - 20, v(-0.6, 0.2, 3.6)], [MALAM3, L.ucok], [KELUAR, L.ucok], [K("g7", 3), v(4, 1, 2.2)], [PIPA, v(9, 0.7, 1.4)], [A0("u7"), L.ucok], [E("u7") + 6, v(8, 1.2, 0.2)], [M["e1"], L.erni], [M["n9"], L.mesin], [M["e2"], L.erni], [E("e2") + 10, v(7.6, 1.3, 4.5)], [RATNA2, L.ratna], [M["t3"], L.ratna], [PENUTUP, L.kam], [E("n10") + 10, L.pintu], [M["u8"] + 4, L.ucok], [LARI, v(4, 1, 7)]],
    gaya: (f, b) => { const G = gayaBiasa(DLG, "gatot", GATOT, f, b, [[-20, A0("n3"), null, [0.18, 0.86, 0.46]], [A0("n3"), A0("n4"), null, [0.34, 1.24, 0.34], 0.02], [A0("n4"), E("g4") + 6, [-0.16, 0.86, 0.4], naikTurun(f, M["g3"] - 4, E("g3") + 6, 6, 8) ? [0.26, 1.16 + 0.14 * Math.sin(f / 2.6), 0.5] : [0.16, 0.9, 0.42]], [M["g5"], E("g5"), [-0.44, 0.94, 0.3], [0.44, 0.94, 0.3]], [MALAM3, E("g6"), null, [0.2, 0.9, 0.46]], [K("g7", 1), E("g7") + 10, null, [0.5, 1.1, 0.4]], [PIPA, E("n8"), null, [0.18, 0.88, 0.46]], [M["g8"] - 6, E("g8") + 8, [-0.12, 0.92, 0.32], [0.12, 0.92, 0.32]], [RATNA2, E("g9") + 4, [-0.1, 0.8, 0.38], [0.1, 0.8, 0.38]], [PENUTUP, LARI, null, [0.18, 0.86, 0.46]], [LARI, TOTAL + 60, [-0.5, 1.35 + 0.1 * Math.sin(f / 1.6), 0.1], [0.5, 1.35 - 0.1 * Math.sin(f / 1.6), 0.1]]], [[0, 0.95, -0.4], [M["g1"], 0.2, 0.7], [K("g1", 3), 0.95, -0.2], [M["n2"], 0.95, -0.5], [A0("n3"), 0.0, 0.8], [M["u2"], 0.8, -0.1], [M["g2"], 0.1, 0.4], [A0("n4"), 0.0, 0.4], [M["g3"], -0.9, -0.5], [E("g3") + 12, 1, -0.8], [M["g4"], 0.2, 0.1], [SIANG, 0.3, 0.2], [M["g5"], 0.0, 0.6], [M["t2"], 0.7, -0.2], [E("t2") - 20, 0.9, -0.6], [MALAM3, 0.9, -0.4], [KELUAR, 0.6, 0], [M["g7"], -0.7, 0.2], [PIPA, -0.4, 0.2], [A0("u7"), 0.6, -0.1], [E("u7") + 8, 1, -0.5], [M["n9"], 0.9, -0.3], [E("e2") + 10, 1, -0.6], [RATNA2, 0.95, -0.5], [M["t3"], 0.8, 0.1], [K("t3", 6), 0.5, 0.9], [PENUTUP, 0.2, 0.7], [E("n10") + 14, 1, -0.7], [LARI, 1, -0.9]]), p = PELUK(f); return { ...G, condong: [f >= LARI ? 0.25 : -0.05 * p, 0, p ? 0.02 * Math.sin(f / 1.4) : 0] }; } },
  ucok: { rupa: UCOK, benih: 29, jalan: [diam(U1), diam([-2.0, 2.6], A0("n3")), jln([-1.5, 3.6], [-2.4, 2.1], A0("n4") + 5, A0("n4"), 13), diam([-2.2, 2.35], MALAM3), jln([DALAM - 1.4, 2.6], [DALAM - 0.35, 0.5], MASUK + 8, MASUK, 15), diam([-0.45, 3.2], KELUAR), jln([1.9, 2.75], [5.7, 2.65], PIPA + 4, PIPA, 10), jln([5.7, 2.65], UP, E("n8") - 24), diam(UP, A0("u7")), diam(U1, PENUTUP), jln(U1, [1.8, 5.9], LARI + 6, undefined, 5)],
    hadap: [[0, [-2.2, 0]], [A0("n3"), [-1.4, 7]], [A0("n4"), [-2.2, 0]], [M["u3"] - 4, [-1.8, 1.9]], [MALAM3, [-1.5, 3.8]], [E("g6") - 6, [-2.2, 0]], [MASUK, [DALAM, 0]], [E("n6") + 6, [DALAM + 0.6, -1]], [M["u5"] - 4, [DALAM + 0.3, 4]], [KELUAR, [-1.1, 4.4]], [E("g7") - 20, [2, 3.8]], [PIPA, [9, 2.4]], [A0("u7"), [7.2, 2.2]], [PENUTUP, [-2.1, 6]], [E("n10") + 12, [-2.2, 0]], [M["u8"] - 6, [-1.8, 2.4]], [LARI + 6, [1.8, 6]]],
    lihat: [[0, L.pintu], [M["u1"], L.gatot], [M["g1"] + 14, L.pintu], [A0("n3"), L.gatot], [M["g2"] + 14, v(-1.8, 1.3, 7)], [A0("n4"), L.pintu], [M["u3"] - 4, L.gatot], [MALAM3, L.gatot], [K("u4", 3), L.pintu], [M["g6"], L.gatot], [E("g6") - 6, L.pintu], [MASUK, v(DALAM + 1.5, 1, 0)], [K("n6", 7), v(DALAM - 1.4, 1.4, -0.6)], [K("n6", 9), v(DALAM + 0.6, 1.0, -0.8)], [M["u5"], v(DALAM, 1.4, 5)], [K("u5", 2), v(DALAM + 0.6, 1.0, -0.8)], [KELUAR, L.gatot], [K("g7", 3), v(4, 1, 2.4)], [PIPA, v(9, 0.7, 1.6)], [A0("u7"), L.gatot], [K("u7", 3), v(8, 1.2, 0.2)], [M["e1"], L.erni], [E("e2") - 30, L.gatot], [PENUTUP, L.kam], [E("n10") + 10, L.pintu], [M["u8"] - 6, L.gatot], [LARI, L.gatot], [LARI + 14, v(3, 1, 8)]],
    gaya: (f, b) => { const p = PELUK(f), G = gayaBiasa(DLG, "ucok", UCOK, f, b, [[-20, A0("n3"), [0.1, 0.94, 0.3], [0.5, 1.0, 0.16]], [M["u1"], K("u1", 2), null, [0.3, 1.1, 0.4]], [E("g3") + 12, A0("n5"), [0.1, 0.94, 0.3], [0.5, 1.0, 0.16]], [K("u4", 3), E("u4") + 5, null, [0.34, 1.1, 0.4]], [A0("n4"), A0("n5") - 1, null, [0.2, 0.92, 0.46]], [MASUK, KELUAR, null, [0.2, 0.92, 0.46]], [M["u5"] - 6, KELUAR, [-0.5, 1.1, 0.12], null, 0.03], [K("u6", 1), E("u6"), [-0.2, 1.0, 0.42], [0.2, 1.0, 0.42], 0.02], [K("u7", 2), E("u7") + 8, [-0.34, 1.12, 0.42], null], [E("n10") + 14, LARI + 6, [0.1, 0.94, 0.3], [0.5, 1.0, 0.16]], [LARI + 6, TOTAL + 60, [-0.5, 1.4 - 0.1 * Math.sin(f / 1.6), 0.1], [0.5, 1.4 + 0.1 * Math.sin(f / 1.6), 0.1]]], [[0, 0.95, -0.5], [A0("n3"), 0.4, 0.1], [M["u2"], 0.4, 0.8], [A0("n4"), 0.5, 0], [M["u3"] - 20, 0.95, -0.5], [M["g4"] + 20, 0.2, -0.3], [MALAM3, 0.1, 0.1], [MASUK, 0.85, -0.2], [E("n6") + 8, 1, -0.5], [M["u5"], 0.7, 1], [KELUAR, -0.2, 0.2], [A0("u7"), 0.8, 0], [M["n9"], 0.6, 0.4], [E("e2") + 8, 0.6, 0.9], [PENUTUP, 0.3, 0.6], [E("n10") + 14, 1, -0.7], [LARI, 1, -0.9]]); return { ...G, condong: [f >= LARI + 6 ? 0.25 : 0, 0, p ? -0.09 + 0.02 * Math.sin(f / 1.5 + 1) : 0] }; } },
  ratna: { rupa: RATNA, benih: 37, jalan: [jln([-3.6, 4.2], [-1.45, 3.15], SIANG + 4, SIANG, 14), diam([-1.45, 3.15], RATNA2)], hadap: [[0, [-0.3, 2.7]], [M["t1"] - 4, [-0.7, 3.9]], [M["t2"] + 6, [-1.6, 4.6]], [E("t2") - 6, [-0.3, 3.2]], [RATNA2, [-0.8, 4.2]], [M["t3"], [-1.3, 5]]],
    lihat: [[0, L.gatot], [M["t2"], v(-2.4, 1.9, 0.5)], [K("t2", 6), v(-1.6, 1.3, 6)], [E("t2") - 4, L.gatot], [RATNA2, L.gatot], [M["t3"], v(-2.4, 2.0, 0.6)], [K("t3", 5), L.gatot]], gaya: (f, b) => gayaBiasa(DLG, "ratna", RATNA, f, b, [[M["t1"], E("t1"), [-0.12, 0.84, 0.36], [0.12, 0.84, 0.36], 0.015], [M["t2"], K("t2", 4), null, [0.4, 1.12, 0.1]], [K("t2", 5), MALAM3, [-0.1, 0.8, 0.32], [0.1, 0.8, 0.32]], [K("t3", 5), E("t3") + 20, null, [0.16, 0.82, 0.32]]], [[0, 0.8, -0.3], [M["t2"], 0.9, -0.1], [K("t2", 6), 0.8, 0.3], [RATNA2, 0.6, 0], [M["t3"], 0.8, 0.5], [K("t3", 5), 0.6, 1]]) },
  erni: { rupa: ERNI, benih: 47, jalan: [diam(EP, A0("u7")), diam([8.6, 1.9], LARI)], hadap: [[0, [8.0, 0.9]], [E("u7") + 14, [7.0, 2.4]], [LARI, [7.2, 3.6]]], lihat: [[0, L.mesin], [E("u7") + 14, L.gatot], [M["n9"], L.mesin], [M["e2"], L.gatot], [LARI, v(6.4, 0.9, 3.4)]], gaya: (f, b) => gayaBiasa(DLG, "erni", ERNI, f, b, [[M["n9"], E("n9"), null, [0.44, 0.94, 0.3]], [M["e2"], E("e2") + 4, null, [0.42, 1.0, 0.4]], [LARI, TOTAL + 60, null, [0.34, 1.32 + 0.05 * Math.sin(f / 3), 0.4]]], [[0, 0.3, 0.3], [M["e1"], 0.8, 0], [M["e2"], 0.1, 0.5], [M["g8"], 0.6, 0.7], [LARI, 0.7, -0.1]]) },
};
/** Pak Gatot setelah sandalnya lepas. */
const TELANJANG = { ...GATOT, alas: "#fffaf5" };
const A = P.buatOrang(PERAN, true), BD = pembidik(A, (x, z) => (x > 30 ? Math.abs(x - DALAM) < 2.5 && z > -0.6 && z < 5 : z > 1.0));
/** Tamu tetap: siapa saja yang ada di gambar pada frame ini. */
const orang0 = (f: number): Orang3[] => {
  const o = (s: string) => A.orang(s, f), id = shotDi(f).id;
  if (f >= RATNA2 && f < PENUTUP) return [o("gatot"), o("ratna")];
  if (id === "sandal") return [o("erni")];
  if (id === "ketuk1" || id === "satu-jalur") return [];
  if (f >= PENUTUP) return [o("gatot"), o("ucok")];
  if (siang(f)) return [o("gatot"), o("ratna")];
  if (diDalam(f)) return [o("ucok")];
  return [o("gatot"), o("ucok"), ...(f >= A0("u7") ? [o("erni")] : [])];
};
export const orang = (f: number): Orang3[] => { const s = shotDi(f), O = bukaMuka(orang0(f), s.kamera(f - s.mulai)); return f < LARI + 16 ? O : O.map((o) => (o.id === "gatot" ? { ...o, rupa: TELANJANG } : o)); };
export const senter = (f: number) => !siang(f) && shotDi(f).id !== "sandal" && f < LARI, garam = (f: number) => f >= A0("n4") && f < SIANG, pegangSenter = (f: number) => (garam(f) || diDalam(f) ? "ucok" : "gatot");
export const TABUR = [K("g3", 0), K("g3", 1) + 2, K("g3", 2) + 6, K("g3", 3) + 6], SANDAL: V3[] = [[6.75, 0.03, 3.75], [6.35, 0.03, 3.5]];

const C: Adegan[] = (() => { const k = kamera, X = DALAM; return susunAdegan(TOTAL, [
  ["ketuk1", 0, (n) => k([-2.1, 1.4, 3.7], [-2.15, 1.3, 2.7], [-2.2, 1.25, 0], [-2.2, 1.22, 0], 46, n, { goyang: (g) => getar(g) * 0.006 })],
  ["peluk1", 38, (n) => k([-3.72, 1.38, 0.5], [-3.62, 1.36, 0.56], [-2.14, 1.03, 2.0], [-2.12, 1.05, 2.0], 57, n, { kabur: 4 })],
  ["tiga-kali", A0("u1"), BD.muka("ucok", A0("u1"), 0.1, 1.75, { pada: 45, lain: ["gatot"] })],
  ["tak-takut", A0("g1"), BD.muka("gatot", A0("g1"), 0.1, 1.8, { pada: 30, lain: ["ucok"] })],
  ["seminggu", A0("n2"), (n) => k([-0.6, 2.0, 8.6], [-0.9, 1.8, 7.2], [-1.6, 1.4, 0.5], [-1.9, 1.3, 0.5], 54, n)],
  ["ini-gatot", A0("n3"), (n) => k([-1.9, 1.2, 5.6], [-1.7, 1.2, 5.0], [-1.4, 1.0, 2.7], [-1.35, 1.05, 2.7], 48, n, { kabur: 6 })],
  ["lari-duluan", A0("u2"), BD.berdua("ucok", "gatot", A0("u2"), -1, 1.7, 0.1, { fov: 50 })],
  ["pemanasan", A0("g2"), BD.muka("gatot", A0("g2"), 0.2, 1.7, { lain: ["ucok"] })],
  ["garam", A0("n4"), (n) => k([-4.1, 1.45, 0.55], [-3.9, 1.42, 0.6], [-2.27, 1.0, 1.95], [-2.24, 1.02, 1.95], 56, n, { kabur: 4 })],
  ["pergi", A0("g3"), (n) => k([-3.05, 1.45, 0.55], [-2.95, 1.42, 0.65], [-1.85, 1.0, 1.8], [-1.85, 1.02, 1.8], 56, n, { kabur: 6 })],
  ["jawab", E("g3") + 7, (n) => k([-1.5, 1.6, 4.3], [-1.75, 1.45, 3.5], [-2.15, 1.15, 0.6], [-2.15, 1.15, 0.4], 52, n, { goyang: (g) => getar(E("g3") + 7 + g) * 0.006 })],
  ["menjawab", A0("u3"), BD.berdua("ucok", "gatot", A0("u3"), 1, 1.7, 0.6, { fov: 52, pada: 30, boleh: (x, z) => z > 0.4 })],
  ["asin", A0("g4"), BD.muka("gatot", A0("g4"), 0.3, 1.75, { pada: 30, lain: ["ucok"] })],
  ["satu-kampung", SIANG, (n) => k([-2.6, 1.9, 8.2], [-2.2, 1.75, 7.0], [-1.2, 1.25, 1.5], [-1.0, 1.2, 1.5], 54, n)],
  ["angker", A0("t1"), BD.berdua("ratna", "gatot", A0("t1"), -1, 1.8, 0.3, { fov: 48, kabur: 6, pada: 30, boleh: (x, z) => z > 2.6 })],
  ["kenyataan", A0("g5"), BD.muka("gatot", A0("g5"), 0.25, 1.75, { lain: ["ratna"] })],
  ["suami", A0("t2"), (n) => k([-0.9, 1.55, 5.6], [-1.0, 1.5, 5.1], [-1.8, 1.3, 2.2], [-1.8, 1.3, 2.2], 46, n, { kabur: 3 })],
  ["semasa", K("t2", 5) - 4, BD.muka("ratna", K("t2", 5) - 4, 0.2, 1.7, { pada: 20, dorong: 0.35, lain: ["gatot"] })],
  ["diam", E("t2") + 5, BD.muka("gatot", E("t2") + 5, 0.35, 1.85, { naik: 0.1, lain: ["ratna"] })],
  ["mau-masuk", A0("u4"), BD.berdua("ucok", "gatot", A0("u4") + 14, -1, 1.8, 0.3, { fov: 50 })],
  ["jangan", A0("g6"), BD.muka("gatot", A0("g6"), 0.35, 1.75, { pada: 30, lain: ["ucok"] })],
  ["sendirian", MASUK, (n) => k([X + 1.9, 1.7, 0.2], [X + 1.7, 1.6, 0.0], [X - 0.9, 1.0, 1.6], [X - 0.5, 1.0, 0.9], 58, n)],
  ["tembok-debu", K("n6", 6) - 3, (n) => k([X - 1.5, 1.5, 3.0], [X - 1.2, 1.4, 2.6], [X + 0.0, 0.95, 0.0], [X + 0.4, 0.95, -0.4], 54, n, { kabur: 2 })],
  ["pipa-ketuk", E("n6") + 4, (n) => k([X + 0.1, 1.2, 1.1], [X + 0.25, 1.15, 0.85], [X + 0.85, 0.98, -0.75], [X + 0.85, 0.98, -0.75], 48, n, { goyang: (g) => getar(E("n6") + 4 + g) * 0.008 })],
  ["pipanya", A0("u5") - 8, BD.muka("ucok", A0("u5"), -0.25, 1.85, { lain: [] })],
  ["pukulan-air", A0("n7"), (n) => k([X - 0.3, 1.3, 1.9], [X + 0.0, 1.25, 1.6], [X + 0.85, 1.0, -0.75], [X + 0.85, 1.0, -0.75], 46, n, { kabur: 4, goyang: (g) => getar(A0("n7") + g) * 0.006 })],
  ["ada-yang", A0("u6"), BD.berdua("ucok", "gatot", A0("u6"), 1, 1.8, 0.2, { fov: 50 })],
  ["ayo", A0("g7"), (n) => k([1.0, 1.5, 5.2], [1.3, 1.45, 5.1], [-1.15, 1.1, 3.25], [-0.75, 1.08, 3.3], 48, n, { kabur: 8 })],
  ["lewat-pagar", PIPA, (n) => k([2.6, 1.55, 6.0], [4.6, 1.55, 6.0], [3.2, 0.8, 1.8], [5.0, 0.8, 1.8], 52, n)],
  ["lewat-ayam", K("n8", 3) - 3, (n) => k([3.0, 0.85, 3.7], [4.2, 0.85, 3.7], [4.4, 0.55, 1.2], [5.0, 0.6, 1.2], 50, n, { kabur: 3 })],
  ["ke-rumah", K("n8", 6) - 3, (n) => k([5.9, 1.9, 6.9], [6.3, 1.8, 6.1], [8.0, 1.3, 1.0], [8.0, 1.2, 1.0], 56, n)],
  ["rumah-bapak", A0("u7"), BD.berdua("ucok", "gatot", A0("u7"), -1, 1.7, 0.2, { fov: 50, lain: ["erni"] })],
  ["erni", A0("e1"), (n) => k([7.6, 1.45, 4.3], [7.75, 1.42, 3.9], [8.4, 0.95, 1.1], [8.4, 0.97, 1.1], 52, n, { kabur: 5 })],
  ["mesin", A0("n9"), (n) => k([7.75, 1.2, 2.75], [7.85, 1.1, 2.4], [8.05, 0.62, 0.75], [8.05, 0.6, 0.75], 48, n, { kabur: 3 })],
  ["satu-jalur", K("n9", 9) - 6, (n) => k([3.0, 7.0, 14.0], [3.2, 6.2, 12.4], [3.2, 0.9, 0.5], [3.2, 0.9, 0.5], 62, n)],
  ["menyetel", A0("e2"), BD.berdua("erni", "gatot", A0("e2"), 1, 1.8, 0.4, { fov: 50, lain: ["ucok"] })],
  ["hantunya", A0("g8") - 18, BD.muka("gatot", A0("g8"), 0.1, 1.95, { dorong: 0.4, lain: ["erni", "ucok"] })],
  ["maaf", RATNA2, BD.muka("gatot", RATNA2, 0.3, 1.9, { pada: 30, lain: ["ratna"] })],
  ["tertawa", A0("t3"), (n) => k([-0.9, 1.5, 5.3], [-1.0, 1.48, 4.9], [-1.5, 1.12, 2.6], [-1.5, 1.12, 2.7], 46, n, { kabur: 3 })],
  ["cek-pipa", PENUTUP, (n) => k([-2.0, 1.5, 5.3], [-2.0, 1.45, 4.7], [-2.05, 1.0, 2.0], [-2.05, 1.02, 2.0], 48, n, { kabur: 3 })],
  ["ketuk-lagi", E("n10") + 8, (n) => k([-2.0, 1.55, 4.4], [-2.05, 1.45, 3.6], [-2.15, 1.15, 0.6], [-2.15, 1.15, 0.4], 52, n, { goyang: (g) => getar(E("n10") + 8 + g) * 0.006 })],
  ["sudah-mati", A0("u8") - 6, (n) => k([-2.92, 1.38, 0.48], [-2.9, 1.36, 0.52], [-2.1, 1.03, 2.0], [-2.1, 1.05, 2.0], 69, n, { kabur: 4 })],
  ["lari", LARI - 2, (n) => k([-3.4, 1.7, 5.8], [-3.2, 1.65, 6.0], [-1.6, 0.9, 2.2], [0.3, 0.8, 3.8], 58, n)],
  ["sandal", M["e3"] - 16, (n) => k([6.0, 1.05, 5.9], [6.1, 0.95, 5.5], [7.35, 0.42, 2.6], [7.4, 0.45, 2.5], 58, n)],
]); })();
export const cerita = () => C;
export function shotDi(f: number): Adegan { return C.reduce((a, s) => (s.mulai <= f ? s : a), C[0]); }
/** Frame kejadian untuk SFX tambahan di campuran akhir. */
export const bunyi = () => ({ ketuk: KETUK });
