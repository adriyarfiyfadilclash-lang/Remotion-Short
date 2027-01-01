// "Sebelas Sendok Hilang, Semua Dituduh": dapur di x = 0, lorong depan kamar Caca di x = 20, kamar Kak Rendi di x = 40, kebun kecil di x = 60. Semua menghadap +z.
import { Adegan, buatPanggung, campurPose, diam, gayaBiasa, jln, JONGKOK, kamera, naikTurun, Orang3, Peran, susunAdegan, TEGAK, halus } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { bukaMuka, dudukkan, pembidik } from "./stik3d/bidik";
import { BUNDA, CACA, RENDI } from "./stik3d/pemeran5";
import bicara from "./sendokBicara.json";
import kata from "./sendokKata.json";
import naskah from "./sendokNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["c1", 4], ["n1", 14], ["i1", 12], ["c2", 18], ["k1", 10], ["c3", 10], ["k2", 14], ["c4", 16], ["n2", 26], ["c5", 24], ["n3", 30], ["c6", 16], ["n4", 26], ["i2", 18], ["k3", 18], ["n5", 54], ["c7", 34], ["n6", 28], ["c8", 30], ["n7", 22], ["c9", 26], ["c10", 44], ["k4", 24], ["c11", 20], ["n8", 30], ["i3", 34], ["c12", 18]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 78, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const LR = 20, KR = 40, KN = 60;
export const TURUN = A0("c3"), TEPUNG = A0("n2"), PAGI = A0("n3"), LORONG = K("n3", 4) - 3, GELEDAH = A0("n4"), HADIAH = A0("n5"), KEBUN = A0("n6"), DULU = A0("n7"), KINI = K("n7", 8) - 3, NGAKU = A0("c10") - 20, AKHIR = A0("i3") - 14;
export const tempat = (f: number): "dapur" | "lorong" | "kamar" | "kebun" => (f < LORONG ? "dapur" : f < GELEDAH ? "lorong" : f < HADIAH ? "kamar" : f < KEBUN ? "dapur" : f < NGAKU ? "kebun" : f < AKHIR ? "dapur" : "kebun");
export const waktu = (f: number): "malam" | "pagi" | "sore" => (f < PAGI ? "malam" : f < GELEDAH ? "pagi" : f < HADIAH ? "malam" : f < KEBUN ? "pagi" : f < DULU ? "sore" : f < KINI ? "pagi" : f < NGAKU ? "sore" : f < AKHIR ? "malam" : "pagi");
export const dulu = (f: number) => f >= DULU && f < KINI;
export const TEH: V3 = [0.56, 0.5, 0.98], MEJA: V3 = [0, 0, 0.88], KURSI_CACA: V3 = [-0.98, 0, 0.86], TAS: V3 = [KR - 0.2, 0.36, 2.02];
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3;
const KAK: V3 = [0, 1.12, 0.34], L = { caca: (f: number) => A.mata("caca", f), bunda: (f: number) => A.mata("bunda", f), kakD: v(...KAK), rendi: (f: number) => A.mata("rendi", f), cacaK: v(-0.98, 1.35, 0.86) };
const aduk = (f: number): V3 => [TEH[0] + 0.022 * Math.cos(f / 2.4), TEH[1] + 0.3, TEH[2] + 0.022 * Math.sin(f / 2.4)];
/** Ibu mengaduk teh: frame mulai dan selesai. */
export const ADUK: T2[] = [[0, A0("i1") + 2], [K("i1", 2), E("i1") + 10]], ngaduk = (f: number) => ADUK.some(([a, b]) => f >= a && f < b);
const C1: T2 = [-0.42, 2.0], SIRAM: T2 = [KN - 1.15, 1.95], DEPAN: T2 = [KN - 0.1, 2.35];
const PERAN: Record<string, Peran> = {
  caca: { rupa: CACA, benih: 7, jalan: [diam([-0.98, 0.86]), diam([-0.95, 1.02], TURUN), jln([1.75, 2.0], [-1.2, 2.0], TEPUNG + 4, TEPUNG, 15), diam([LR + 0.5, 1.7], LORONG), diam([KR - 0.2, 1.52], GELEDAH), diam(C1, HADIAH), diam(SIRAM, KEBUN), diam([KN - 0.45, 1.9], DULU), diam([KN - 1.0, 1.95], KINI), jln([-2.2, 1.9], [-0.95, 1.5], NGAKU + 2, NGAKU, 13), diam(DEPAN, AKHIR)],
    hadap: [[0, [0, 0.55]], [TURUN, [0, 0.6]], [K("c4", 0) - 12, [-0.5, 5]], [TEPUNG, [-3, 2.0]], [E("n2") + 2, [-1.0, 5]], [LORONG, [LR + 0.1, 2.4]], [K("n3", 9), [LR, 0.2]], [A0("c6") - 4, [LR + 0.4, 5]], [GELEDAH, [KR - 0.2, 4]], [M["i2"], [KR - 0.7, 3]], [HADIAH, [0.6, 2.05]], [M["c7"] - 8, [-0.3, 5]], [KEBUN, [KN + 0.5, 1.75]], [E("c8") - 30, [KN - 0.9, 5]], [DULU, [KN + 0.9, 2.35]], [KINI, [KN - 0.7, 5]], [NGAKU, [0.5, 2.35]], [AKHIR, [KN + 0.2, 6]]],
    lihat: [[0, L.kakD], [M["n1"] + 20, v(-0.2, 1.2, 4)], [M["i1"], v(0.9, 1.3, 0.8)], [M["c2"], L.kakD], [TURUN, L.kakD], [K("c4", 1) - 6, v(-0.6, 1.05, 5)], [TEPUNG, v(-2.5, 0.2, 2.3)], [E("n2") + 2, v(-1.0, 1.2, 5)], [LORONG, v(LR + 0.15, 0, 2.6)], [K("n3", 6), v(LR, 0, 0.8)], [K("n3", 8), v(LR, 1.5, 0)], [A0("c6") - 4, v(LR + 0.3, 1.1, 5)], [GELEDAH, v(KR - 0.2, 0.55, 2.05)], [K("n4", 7), v(KR + 0.05, 1.05, 2.1)], [M["i2"], L.rendi], [K("k3", 4), v(KR + 0.5, 0.8, 1.6)], [HADIAH, L.bunda], [K("n5", 3), v(0, 0.95, 2.1)], [M["c7"] + 6, v(-0.15, 0.95, 2.6)], [E("c7") + 4, L.kakD], [KEBUN, v(KN - 0.4, 0.4, 0.9)], [K("n6", 5), v(KN - 0.05, 0.5, 0.8)], [K("c8", 3), v(KN + 0.5, 0.5, 0.9)], [K("c8", 6), v(KN - 0.7, 1.0, 5)], [DULU, v(KN + 0.1, 0.1, 1.9)], [KINI, v(KN - 0.7, 1.0, 5)], [M["c9"], v(KN - 1.0, 0.2, 2.5)], [K("c9", 3), v(KN - 0.6, 1.2, 5)], [NGAKU, v(0.9, 1.2, 1.1)], [K("c10", 3), v(-0.7, 0.6, 2.0)], [M["k4"], L.kakD], [K("c11", 3), v(-0.6, 0.8, 1.6)], [E("c11"), L.kakD], [M["n8"] + 20, L.bunda], [AKHIR, v(KN + 0.1, 1.1, 6)], [M["i3"], L.bunda], [M["c12"] + 10, L.bunda], [K("c12", 2), v(KN, 1.0, 6)], [E("c12") + 16, v(KN + 0.5, 0.6, 0.6)], [E("c12") + 40, v(KN, 1.1, 6)]],
    gaya: (f, b) => { const G = gayaBiasa(DLG, "caca", CACA, f, b, [[-20, E("n1"), [0.06, 1.0, 0.34], null], [M["c2"] - 4, E("c2") + 6, [0.06, 1.0, 0.34], null], [K("c2", 2) - 4, E("c2"), null, [0.24, 0.96, 0.44]], [TURUN, K("c4", 1) - 6, null, [0.24, 0.72, 0.36]], [K("c4", 0) - 12, TEPUNG, null, [0.09, 0.78, 0.44]], [TEPUNG, E("n2") + 2, [-0.12, 0.6, 0.3], [0.2 + 0.16 * Math.sin(f / 3.2), 0.78 + 0.1 * Math.cos(f / 3.2), 0.36]], [A0("c5"), PAGI, [-0.16, 0.5, 0.3], [0.16, 0.5, 0.3]], [LORONG, GELEDAH, null, [0.1, 0.7, 0.42]], [GELEDAH, K("n4", 6), [-0.1 + 0.05 * Math.sin(f / 2.3), 0.72, 0.5], [0.1 - 0.05 * Math.sin(f / 2.3 + 1), 0.72 + 0.03 * Math.cos(f / 2.3), 0.5]], [K("n4", 7) - 6, HADIAH, null, [0.46, 0.98, 0.16]], [K("n5", 5), KEBUN, null, [0.22, 0.68, 0.36]], [KEBUN, K("n6", 5) + 4, [0.1, 0.78, 0.34], [0.2, 0.84, 0.38]], [M["c8"], K("c8", 6), null, [0.34, 0.8, 0.34]], [M["c9"], K("c9", 2), [-0.08, 0.62, 0.32], [0.08, 0.62, 0.32]], [NGAKU, AKHIR, [-0.055, 0.7, 0.36], [0.055, 0.7, 0.36], 0.008], [AKHIR, E("c12") + 14, [-0.5, 0.78, -0.02], [0.5, 0.78, -0.02]], [E("c12") + 24, TOTAL + 60, [-0.16, 0.6, -0.2], [0.16, 0.6, -0.2]]], [[0, -0.9, -0.3], [M["n1"], -0.5, 0.4], [M["i1"], 0.1, 0.4], [M["c2"], -0.9, -0.3], [TURUN, -0.5, 0], [M["k2"], 0.3, 0], [K("c4", 1), -0.9, -0.2], [TEPUNG, -0.3, 0.8], [M["c5"], -0.5, 0.9], [LORONG, -0.4, 0.2], [K("n3", 9), 0.9, -0.4], [M["c6"], -0.9, -0.5], [GELEDAH, -0.6, 0.4], [K("n4", 7), 0.6, 1], [K("k3", 4), 0.8, -0.1], [E("k3"), 0.9, -0.6], [HADIAH, 0.5, 0.9], [M["c7"], 0.8, -0.4], [KEBUN, 0.4, 0.3], [K("n6", 7), 0.9, 0], [K("c8", 6), 1, -0.7], [DULU, 0.3, 1], [KINI, 1, -0.8], [M["c9"], 1, -0.7], [NGAKU, 0.9, -0.5], [M["c11"], 0.8, -0.2], [E("c11"), 0.9, 0.5], [AKHIR, 0.6, 0.2], [M["c12"], 0.9, 0.5], [E("c12") + 10, 0.9, 1]]);
      if (f < TURUN) return { ...G, y: 0.34, condong: [0.08 * naikTurun(f, M["c1"], E("c1"), 6, 12), 0, 0] };
      if (dulu(f)) { const t = 0.94 + 0.06 * Math.sin(f / 9), tancap = 0.09 * Math.sin(f / 5); return { ...campurPose(TEGAK(CACA), JONGKOK(CACA), t), tangan: [[-0.12, 0.3, 0.42], [0.1, 0.36 + tancap, 0.46]], alis: G.alis, senyum: G.senyum }; }
      if (f >= K("c4", 0) - 6 && f < TEPUNG) return { ...G, condong: [0.2 * halus((f - K("c4", 0)) / 16), 0, 0] };
      if (f >= GELEDAH && f < K("n4", 7)) return { ...G, condong: [0.22, 0, 0.03 * Math.sin(f / 3)] };
      if (f >= M["c9"] && f < NGAKU) return { ...G, condong: [0.08, 0, 0] };
      return G; } },
  bunda: { rupa: BUNDA, benih: 19, jalan: [diam([1.08, 0.98]), diam([KR - 1.0, 1.15], GELEDAH), diam([0.52, 2.1], HADIAH), diam([1.1, 1.05], M["c7"] - 8), diam([1.08, 1.05], NGAKU), diam([KN + 1.05, 2.0], AKHIR)],
    hadap: [[0, [0, 0.95]], [K("i1", 2), [-0.4, 1.8]], [M["c2"], [0, 0.9]], [GELEDAH, [KR + 0.9, 1.5]], [HADIAH, [-0.5, 2.05]], [M["c7"] - 8, [0, 0.9]], [NGAKU, [-0.9, 1.75]], [AKHIR, [KN - 0.1, 2.5]], [E("c12") + 20, [KN + 0.1, 2.0]]],
    lihat: [[0, v(...TEH)], [M["i1"], L.cacaK], [K("i1", 5), v(...TEH)], [M["c2"], L.cacaK], [M["k1"], L.kakD], [M["c3"], L.caca], [M["k2"], L.kakD], [M["c4"], L.caca], [GELEDAH, L.rendi], [K("i2", 6), L.rendi], [K("k3", 4), v(KR + 0.2, 0.9, 1.6)], [HADIAH, L.caca], [M["c7"] - 8, v(...TEH)], [NGAKU, L.caca], [K("c10", 3), v(-0.8, 0.6, 1.9)], [M["k4"], L.kakD], [M["c11"], L.caca], [M["n8"] + 20, v(...TEH)], [AKHIR, L.caca], [E("c12") + 20, v(KN + 0.4, 0.5, 0.7)]],
    gaya: (f, b) => { const G = gayaBiasa(DLG, "bunda", BUNDA, f, b, [[K("i1", 0), K("i1", 2), null, [0.4, 1.06, 0.3]], [GELEDAH, E("i2") + 8, [-0.42, 0.72, 0.02], [0.32, 1.05, 0.42], 0.02], [K("k3", 5), HADIAH, null, [0.2, 0.84, 0.42]], [HADIAH, K("n5", 6), null, [0.16, 0.86, 0.46]], [K("c10", 3), E("c10") + 16, [-0.14, 1.0, 0.3], [0.14, 1.0, 0.3]], [M["i3"], E("i3") + 10, [-0.4, 0.72, 0.05], [0.4, 0.72, 0.05]], [E("c12") + 24, TOTAL + 60, [-0.14, 1.02, 0.3], [0.14, 1.02, 0.3]]], [[0, 0.1, -0.1], [M["i1"], 0.5, -0.5], [M["c2"], 0.5, 0], [M["k2"], 0.2, 0.3], [GELEDAH, -1, -0.8], [K("k3", 4), 0.4, -0.3], [HADIAH, 0.3, 0.9], [M["c7"] - 8, 0.2, 0], [NGAKU, 0.3, 0.1], [K("c10", 3), 1, -0.1], [M["k4"], 0.5, 0.8], [K("c11", 4), 0.7, 0.9], [AKHIR, -0.3, -0.3], [E("c12") + 22, 1, -0.3]]), w = aduk(f); return ngaduk(f) || (f >= E("n8") - 60 && f < AKHIR) || (f >= M["c7"] - 8 && f < KEBUN) ? { ...G, pegang: [null, w] } : G; } },
  rendi: { rupa: RENDI, benih: 31, jalan: [diam([KR + 0.72, 1.25])], hadap: [[0, [KR - 0.6, 1.7]]], lihat: [[0, L.caca], [M["i2"], L.bunda], [K("k3", 4), v(KR + 0.3, 0.9, 1.6)], [K("k3", 8), L.bunda], [E("k3") + 10, v(KR + 0.4, 0.2, 2.2)]],
    gaya: (f, b) => gayaBiasa(DLG, "rendi", RENDI, f, b, [[M["i2"], K("k3", 2), [-0.3, 1.0, 0.34], [0.3, 1.0, 0.34]], [K("k3", 4) - 4, E("k3") + 24, null, [0.06, 0.98, 0.5]]], [[0, 0.9, -0.3], [M["k3"], 0.8, -0.3], [K("k3", 4), 0.7, -0.6], [E("k3") + 8, 0.9, -0.8]]) },
};
const A = P.buatOrang(PERAN, true), DD = dudukkan(P, KB), BD = pembidik(A, (x, z) => { const u = x - Math.round(x / 20) * 20; return Math.abs(u) < 2.45 && z > -1.3; });
/** Kak Rendi di meja makan; `merunduk` = sedih. */
const rendiD = (f: number): Orang3 => { const o = { arah: 0, alas: 0.34 }, kx = (a: number, b: number) => naikTurun(f, a, b, 7, 8);
  if (f < TEPUNG) { const s2 = kx(M["k1"] - 2, E("k1") + 6), s3 = kx(M["k2"], E("k2") + 30), ke = f < M["k1"] ? -0.5 : f < E("k1") ? -0.5 : f < M["c4"] ? -0.5 : -0.5 + 0.8 * halus((f - K("c4", 1)) / 16); return DD("rendi", RENDI, [0, 0.33], f, { ...o, rasa: f < M["k1"] ? [1, -0.2] : f < M["c4"] ? [0.4, 0] : [0.9, -0.3], toleh: ke, tunduk: 0.02, tangan: [[-0.24, 0.62 + 0.3 * s3, 0.44], [0.2, 0.66 + 0.34 * s2 + 0.3 * s3 + (f < M["k1"] ? 0.06 * Math.sin(f / 8) : 0), 0.46]] }); }
  if (f < KEBUN) return DD("rendi", RENDI, [0, 0.33], f, { ...o, rasa: [0.9, -0.7], tunduk: 0.3, condong: 0.1, tangan: [[-0.22, 0.56, 0.36], [0.22, 0.56, 0.36]] });
  return DD("rendi", RENDI, [0, 0.33], f, { ...o, rasa: f < K("c10", 3) ? [0.3, 0] : f < M["k4"] ? [1, 0] : [0.1, 0.9], toleh: -0.55, tunduk: 0.02, tangan: [[-0.22, 0.58, 0.4], f >= M["k4"] ? [0.24, 0.78, 0.42] : [0.22, 0.58, 0.4]] }); };
const orang0 = (f: number): Orang3[] => { const o = (s: string) => A.orang(s, f), T = tempat(f), id = shotDi(f).id;
  if (id === "jejak-dapur" || id === "sendok-satu" || id === "sendok-dua") return [];
  if (T === "dapur") return f >= TEPUNG && f < LORONG ? [o("caca")] : [o("caca"), o("bunda"), rendiD(f)];
  if (T === "kamar") return [o("caca"), ...(f >= A0("i2") ? [o("bunda"), o("rendi")] : [])];
  return [o("caca"), ...(f >= AKHIR ? [o("bunda")] : [])]; };
export const orang = (f: number): Orang3[] => { const s = shotDi(f); return bukaMuka(orang0(f), s.kamera(f - s.mulai)); };
export const pegang = (f: number) => ({ senter: f < TURUN, kaca: (f >= K("c4", 0) - 14 && f < TEPUNG) || (f >= LORONG && f < GELEDAH), garpu: f < TEPUNG || (f >= M["c7"] - 8 && f < KEBUN) || (f >= E("n8") - 60 && f < AKHIR), tepung: f >= TEPUNG && f < PAGI, sendokTas: f >= K("n4", 7) - 5 && f < HADIAH, amplop: f >= K("k3", 4) - 3 && f < K("k3", 9) ? "rendi" : f >= K("k3", 9) && f < HADIAH ? "bunda" : f >= NGAKU && f < AKHIR ? "caca" : null, es: f >= HADIAH && f < K("n5", 6) ? "bunda" : f >= K("n5", 6) && f < KEBUN ? "caca" : f >= NGAKU && f < AKHIR ? "stik" : null, gembor: f >= KEBUN && f < K("n6", 5) + 6, rafia: f >= NGAKU && f < AKHIR, sendokTanam: dulu(f) });
/** Jejak bot kecil: [x, z, arah, kiri/kanan]. */
export const JEJAK = (() => { const h: [number, number, number, number][] = []; for (let i = 0; i < 11; i++) h.push([1.6 - i * 0.34, 2.05 + 0.08 * Math.sin(i), -Math.PI / 2, i % 2]); for (let i = 0; i < 10; i++) h.push([LR - 0.02 + 0.5 * Math.sin(i * 0.28) * (1 - i / 10), 4.3 - i * 0.4, Math.PI, i % 2]); return h; })();
export const TABUR = (f: number): V3 | null => { if (f < TEPUNG + 4 || f > E("n2") - 2) return null; const p = A.dasar("caca", f).pos; return [p[0] - 0.36, 0.78, p[1] + 0.2]; }, CACAX = (f: number) => A.dasar("caca", f).pos[0];
/** Sebelas sendok di kebun: letak dan nama. Dua yang pertama dibaca Caca. */
export const SENDOK: [number, number][] = [[-0.12, 1.28], [0.52, 1.32], [1.1, 1.22], [-0.62, 0.72], [0.2, 0.66], [0.82, 0.7], [1.42, 0.66], [-0.35, 0.16], [0.45, 0.12], [1.05, 0.16], [1.62, 0.18]];

const C: Adegan[] = (() => { const k = kamera; return susunAdegan(TOTAL, [
  ["tuduh", 0, (n) => k([-0.3, 1.5, 3.75], [-0.38, 1.45, 3.45], [-0.42, 1.08, 0.7], [-0.42, 1.1, 0.6], 54, n, { kabur: 2 })],
  ["detektif", A0("n1"), (n) => k([-0.15, 1.42, 3.0], [-0.35, 1.4, 2.55], [-0.84, 1.26, 0.86], [-0.9, 1.3, 0.86], 48, n, { kabur: 6 })],
  ["garpu", A0("i1"), (n) => k([0.62, 1.45, 3.5], [0.66, 1.4, 3.15], [0.86, 0.98, 0.95], [0.86, 0.96, 0.95], 46, n, { kabur: 6 })],
  ["tersangka", A0("c2") - 4, (n) => k([-0.45, 1.4, 3.85], [-0.45, 1.38, 3.6], [-0.44, 1.08, 0.6], [-0.44, 1.1, 0.6], 52, n, { kabur: 4 })],
  ["jam-dua-belas", K("c2", 3) - 3, (n) => k([0.28, 1.2, 2.35], [0.2, 1.2, 2.1], [0.0, 1.02, 0.34], [0.0, 1.03, 0.34], 46, n, { kabur: 10 })],
  ["pakai-apa", TURUN, (n) => k([-0.3, 1.38, 3.9], [-0.32, 1.35, 3.6], [-0.48, 0.96, 0.7], [-0.48, 0.96, 0.7], 50, n, { kabur: 5 })],
  ["tangan", A0("k2"), (n) => k([0.18, 1.2, 2.3], [0.12, 1.2, 2.15], [0.0, 1.0, 0.34], [0.0, 1.0, 0.34], 48, n, { kabur: 10 })],
  ["curiga", A0("c4") - 6, (n) => k([-0.7, 1.05, 3.1], [-0.72, 1.04, 2.5], [-0.9, 0.96, 1.0], [-0.9, 0.98, 1.0], 42, n, { kabur: 8 })],
  ["tepung", TEPUNG, (n) => (g) => { const x = CACAX(TEPUNG + g); void n; return { dari: [x + 0.55, 1.42, 5.1 - g * 0.003], ke: [x + 0.3, 0.68, 2.0], fov: 50, kabur: 3 }; }],
  ["pasti-jejak", A0("c5"), BD.muka("caca", A0("c5") + 8, 0.2, 1.75, { dorong: 0.3 })],
  ["jejak-dapur", PAGI, (n) => k([1.5, 1.0, 4.0], [-0.1, 0.9, 3.7], [0.6, 0.05, 2.0], [-0.9, 0.05, 2.0], 48, n, { kabur: 3 })],
  ["lorong", LORONG, (n) => k([LR - 0.3, 1.5, 5.6], [LR - 0.15, 1.5, 4.8], [LR + 0.15, 0.62, 1.5], [LR + 0.2, 0.95, 0.9], 52, n, { kabur: 2 })],
  ["menjebak", A0("c6"), BD.muka("caca", A0("c6"), -0.2, 1.75, { dorong: 0.35, pada: 16 })],
  ["geledah", GELEDAH, (n) => k([KR - 0.75, 1.35, 4.3], [KR - 0.45, 1.25, 3.75], [KR - 0.15, 0.82, 1.6], [KR - 0.12, 0.86, 1.6], 50, n, { kabur: 4 })],
  ["ganti", A0("i2"), (n) => k([KR - 0.1, 1.5, 6.0], [KR - 0.1, 1.45, 5.6], [KR - 0.12, 0.92, 1.3], [KR - 0.12, 0.92, 1.3], 54, n, { kabur: 3 })],
  ["bekal", A0("k3"), BD.muka("rendi", A0("k3"), 0.3, 1.9, { lain: ["caca", "bunda"] })],
  ["studi-tur", K("k3", 4) - 4, (n) => k([KR + 0.2, 1.45, 4.7], [KR + 0.25, 1.4, 4.3], [KR + 0.28, 0.95, 1.3], [KR + 0.3, 0.95, 1.3], 50, n, { kabur: 4 })],
  ["hening", E("k3") + 10, BD.muka("caca", E("k3") + 10, 0.1, 1.8, { dorong: 0.35, lain: ["bunda", "rendi"] })],
  ["es-krim", HADIAH, (n) => k([0.05, 1.35, 5.3], [0.05, 1.3, 4.9], [0.06, 0.92, 2.0], [0.05, 0.92, 2.0], 48, n, { kabur: 4 })],
  ["tidak-enak", M["c7"] - 10, (n) => k([0.25, 1.2, 4.0], [0.25, 1.18, 3.75], [-0.2, 0.9, 2.0], [-0.2, 0.9, 2.0], 48, n, { kabur: 4 })],
  ["siram", KEBUN, (n) => k([KN - 0.1, 1.55, 5.5], [KN - 0.2, 1.45, 5.0], [KN - 0.55, 0.72, 1.5], [KN - 0.55, 0.72, 1.5], 50, n, { kabur: 3 })],
  ["berkilau", K("n6", 5) - 3, (n) => k([KN + 0.35, 0.95, 2.85], [KN + 0.1, 0.78, 2.2], [KN - 0.1, 0.38, 1.25], [KN - 0.12, 0.36, 1.25], 42, n, { kabur: 6 })],
  ["sendok-satu", A0("c8"), (n) => k([KN + 0.02, 0.62, 2.05], [KN - 0.02, 0.58, 1.92], [KN - 0.12, 0.36, 1.28], [KN - 0.12, 0.36, 1.28], 36, n, { kabur: 8 })],
  ["sendok-dua", K("c8", 3) - 4, (n) => k([KN + 0.42, 0.62, 2.1], [KN + 0.45, 0.58, 1.96], [KN + 0.52, 0.36, 1.32], [KN + 0.52, 0.36, 1.32], 36, n, { kabur: 8 })],
  ["tulisanku", K("c8", 6) - 5, BD.muka("caca", K("c8", 6) + 6, 0.35, 1.9, { dorong: 0.3, pada: 20 })],
  ["dulu", DULU, (n) => k([KN + 0.15, 1.2, 4.9], [KN + 0.1, 1.1, 4.5], [KN - 0.05, 0.5, 1.6], [KN - 0.05, 0.5, 1.6], 46, n, { kabur: 4 })],
  ["lupa", KINI, (n) => k([KN - 0.35, 1.55, 5.4], [KN - 0.55, 1.35, 4.5], [KN - 0.6, 0.7, 1.6], [KN - 0.8, 0.85, 1.8], 50, n, { kabur: 3 })],
  ["pasti-marah", A0("c9"), BD.muka("caca", A0("c9"), -0.25, 1.75, { dorong: 0.35 })],
  ["menyerah", NGAKU, (n) => k([-0.35, 1.5, 5.3], [-0.4, 1.42, 4.8], [-0.42, 0.9, 1.1], [-0.42, 0.92, 1.1], 54, n, { kabur: 3 })],
  ["ini-saya", K("c10", 3) - 6, BD.muka("caca", K("c10", 3), 0.35, 1.75, { dorong: 0.25, turun: 0.24 })],
  ["payah", A0("k4"), (n) => k([0.25, 1.25, 2.55], [0.2, 1.24, 2.35], [0.0, 1.02, 0.34], [0.0, 1.03, 0.34], 48, n, { kabur: 8 })],
  ["kembalikan", A0("c11"), (n) => k([-0.05, 1.3, 4.2], [-0.15, 1.25, 3.8], [-0.62, 0.9, 1.4], [-0.66, 0.9, 1.4], 46, n, { kabur: 5 })],
  ["enam-puluh", A0("n8"), (n) => k([0.0, 1.6, 6.6], [0.0, 1.5, 6.1], [0.02, 0.72, 1.0], [0.02, 0.75, 1.0], 54, n, { kabur: 3 })],
  ["garpu-hilang", AKHIR, (n) => k([KN + 0.45, 1.4, 6.3], [KN + 0.45, 1.38, 6.0], [KN + 0.48, 0.95, 2.1], [KN + 0.48, 0.95, 2.1], 48, n, { kabur: 9, fokus: [KN, 1, 2.2] })],
  ["garpu-apa", A0("c12"), BD.muka("caca", A0("c12"), 0.1, 1.8, { dorong: 0.1, kabur: 14, lain: ["bunda"] })],
  ["terong", E("c12") + 8, (n) => k([KN + 0.15, 1.35, 5.3], [KN + 0.35, 1.7, 5.2], [KN + 0.12, 0.8, 2.0], [KN + 0.38, 0.62, 1.6], 52, n, { kabur: 2 })],
]); })();
export const cerita = () => C;
export const shotDi = (f: number): Adegan => { let s = C[0]; for (const x of C) if (f >= x.mulai) s = x; return s; };
/** Waktu kejadian untuk SFX tambahan di campuran akhir. */
export const bunyi = () => ({ aduk: ADUK.map(([a]) => a + 2), aduk2: [E("n8") - 58], tepung: [TEPUNG + 8, TEPUNG + 62], siram: [KEBUN + 2], kunyah: [A0("k1") - 22, E("n5") + 8] });
