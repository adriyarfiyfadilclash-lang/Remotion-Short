// "Hadiah Gaji Pertama: Sepuluh Kepala Ayam": ruang makan di x = 0 (dulu dan sekarang), warung ayam goreng di x = 20. Menghadap +z.
import { Adegan, buatPanggung, diam, gayaBiasa, halus, jln, kamera, naikTurun, Orang3, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { bingkai as B, bukaMuka, dudukkan, ratakan, Sikap } from "./stik3d/bidik";
import { BAYU, BAYUK, RATMI, RATMIM, TARNO, YATI } from "./stik3d/pemeran6";
import bicara from "./kepalaBicara.json";
import kata from "./kepalaKata.json";
import naskah from "./kepalaNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["i1", 8], ["k1", 42], ["i2", 16], ["n1", 22], ["k2", 22], ["i3", 16], ["n2", 24], ["b1", 46], ["n3", 24], ["b2", 20], ["m1", 18], ["b3", 30], ["b4", 30], ["i5", 48], ["n4", 26], ["y1", 20], ["y2", 18], ["i6", 20], ["b5", 52], ["i7", 50], ["n5", 54], ["n6", 48], ["n7", 50], ["i8", 24], ["b6", 26], ["i9", 62]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 140, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const RW = 20;
export const BELI0 = A0("n1"), PULANG0 = A0("k2"), KINI = K("n2", 3) - 3, GAJI = A0("n3"), KADO = A0("b4") - 6, YATIM = K("n4", 6) - 4, DATA = A0("n5"), MALAM = A0("n6") - 16, BESOK = A0("n7"), DUDUK = A0("i8"), BELAH = E("i9") + 20, PERUT = [E("i1") + 8, KINI + 34, E("b6") + 10];
export type Waktu = "dulu" | "kini" | "siang" | "malam";
export const waktu = (f: number): Waktu => (f < KINI ? "dulu" : f < GAJI ? "kini" : f >= MALAM && f < BESOK ? "malam" : "siang");
export const tempat = (f: number): "rumah" | "warung" => ((f >= BELI0 && f < PULANG0) || (f >= GAJI && f < KADO) ? "warung" : "rumah");
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3;
export const IB: T2 = [-0.5, 0.3], BY: T2 = [0.5, 0.3], PIR_I: V3 = [-0.42, 0.5, 0.8], PIR_B: V3 = [0.42, 0.5, 0.8];
const PT: T2 = [RW + 0.85, -0.12], PB: T2 = [RW - 0.45, 0.3], MASUK: T2 = [1.35, -1.1];
export const KUCING: V3 = [RW - 1.5, 0, 0.8];
const L = { tarno: (f: number) => A.mata("tarno", f), bayu: (f: number) => A.mata("bayu", f), yati: (f: number) => A.mata("yati", f), ibu: v(-0.5, 1.15, 0.35), anak: v(0.5, 1.2, 0.35), kotak: v(0, 0.6, 0.85), kucing: v(KUCING[0], 0.35, KUCING[2]), kam: v(RW, 1.3, 5) };
const PERAN: Record<string, Peran> = {
  bayu: { rupa: BAYU, benih: 11, jalan: [jln([RW - 2.6, 0.9], [RW - 1.0, 0.62], GAJI - 14, M["n3"] + 34, 7), diam(PB, A0("b2")), diam([0.72, 0.1], KADO), jln(MASUK, [0.62, 0.02], BESOK - 8, M["n7"] + 44, 8)],
    hadap: [[0, [RW + 1, 2.2]], [M["n3"] + 30, [RW - 0.4, 3.4]], [A0("b2"), [RW + 0.6, 1.0]], [KADO, [0.1, 2.4]], [BESOK, [0.1, 1.9]]],
    lihat: [[0, v(RW - 0.6, 0.95, 1.4)], [K("n3", 5), v(RW + 0.8, 1.2, 0.2)], [A0("b2"), L.tarno], [K("m1", 5), L.kucing], [M["b3"] - 2, L.tarno], [KADO, L.kotak], [M["b4"], L.ibu], [BESOK, v(0.5, 0.85, 0.8)], [M["n7"] + 40, L.ibu]],
    gaya: (f, b) => ({ ...gayaBiasa(DLG, "bayu", BAYU, f, b, [[GAJI, K("n3", 5), [-0.12, 1.08, 0.42], [0.12, 1.08, 0.42], 0.03], [K("n3", 5), A0("b2"), [-0.42, 1.5, 0.2], [0.42, 1.5, 0.2], 0.05], [M["b2"] + 10, E("b2") + 8, [-0.4, 1.28, 0.34], [0.4, 1.28, 0.34], 0.05], [M["b3"], E("b3") + 8, [-0.14, 1.06, 0.3], [0.4, 1.3, 0.36], 0.04], [KADO, M["b4"] + 4, null, [0.08, 0.86, 0.44]], [M["b4"] + 4, A0("i5"), [-0.5, 1.34, 0.24], [0.5, 1.34, 0.24], 0.05], [BESOK, DUDUK, [-0.17, 0.86, 0.42], [0.17, 0.86, 0.42]]], [[0, 0.7, 1], [A0("b2"), 0.8, 1], [M["m1"] + 6, 0.9, -0.2], [M["b3"] - 2, -0.7, -0.3], [KADO, 0.9, 1], [BESOK, 0.6, 0.6]]), ...(f >= K("n3", 5) && f < A0("b2") ? { y: 0.09 * Math.abs(Math.sin((f - K("n3", 5)) / 4.4)) } : {}) }) },
  tarno: { rupa: TARNO, benih: 23, jalan: [diam(PT)], hadap: [[0, [RW - 0.4, 1.0]], [GAJI, [RW + 0.3, 1.6]], [A0("b2"), [RW - 0.3, 0.9]]], lihat: [[0, (f) => A.mata("ibuL", f)], [GAJI, v(RW + 1.1, 0.95, 0.5)], [A0("b2") + 8, L.bayu], [K("m1", 5), L.kucing], [E("m1"), L.bayu]],
    gaya: (f, b) => gayaBiasa(DLG, "tarno", TARNO, f, b, [[BELI0, PULANG0, [-0.16, 1.04, 0.46], [0.16, 1.04, 0.46]], [GAJI, A0("b2") + 8, [-0.1, 0.98, 0.36], [0.22, 1.06 + 0.05 * Math.sin(f / 5), 0.42]], [M["m1"], E("m1") + 8, [-0.36, 1.2, 0.34], [0.36, 1.1, 0.36], 0.04], [M["b3"] + 4, KADO, [-0.3, 1.36, 0.28], [0.3, 1.36, 0.28]]], [[0, 0.4, 0.6], [GAJI, 0.2, 0.4], [K("b2", 2), 1, -0.3], [M["b3"], 1, 0]]) },
  ibuL: { rupa: RATMIM, benih: 31, jalan: [diam([RW - 0.35, 0.3])], hadap: [[0, [RW + 0.6, 1.1]]], lihat: [[0, L.tarno], [K("n1", 8), v(RW + 0.2, 1.0, 0.4)], [K("n1", 10), (f) => A.mata("kecilL", f)]], gaya: (f, b) => gayaBiasa([], "ibuL", RATMIM, f, b, [[K("n1", 6), PULANG0, [-0.14, 0.95, 0.42], [0.14, 0.95, 0.42]]], [[0, 0.5, 0.5], [K("n1", 8), 0.7, 0.9]]) },
  kecilL: { rupa: BAYUK, benih: 37, jalan: [diam([RW - 0.98, 0.62])], hadap: [[0, [RW + 0.3, 1.9]]], lihat: [[0, v(RW + 0.6, 1.0, 0.4)], [K("n1", 6), v(RW - 0.2, 0.95, 0.6)]], gaya: (f, b) => ({ ...gayaBiasa([], "kecilL", BAYUK, f, b, [[K("n1", 5), PULANG0, [-0.16, 0.86, 0.26], [0.16, 0.86, 0.26], 0.04]], [[0, 0.7, 0.6], [K("n1", 5), 1, 1]]), ...(f >= K("n1", 5) && f < K("n1", 9) ? { y: 0.06 * Math.abs(Math.sin(f / 4)) } : {}) }) },
  yati: { rupa: YATI, benih: 41, jalan: [jln(MASUK, [1.3, 0.42], YATIM - 14, K("n4", 9) + 6, 8)], hadap: [[0, [0.2, 1.6]]], lihat: [[0, v(0, 0.8, 0.8)], [M["y1"] + 8, L.ibu], [K("y2", 1), L.anak], [K("y2", 5), L.ibu], [M["i6"], L.ibu], [E("i6") + 10, v(0.9, 0.3, 0.8)], [M["b5"], L.anak]],
    gaya: (f, b) => gayaBiasa(DLG, "yati", YATI, f, b, [[YATIM, M["y1"], [-0.34, 1.0, 0.3], [0.34, 1.0, 0.3], 0.03], [M["y1"], E("y1") + 8, null, [0.36, 1.12, 0.42], 0.05], [M["y2"], E("y2") + 4, [-0.42, 1.24, 0.3], [0.42, 1.24, 0.3], 0.07], [M["i6"] + 6, DATA, [-0.05, 1.18, 0.38], [0.05, 1.16, 0.38]]], [[0, 0.5, 1], [M["y1"], 1, 0.3], [M["y2"], 0.6, 1], [M["i6"] + 4, 1, -0.5]]) },
};
const A = P.buatOrang(PERAN, true), DD = dudukkan(P, KB);
/** 0..1 naik turun berkala: suapan. */
const suap = (f: number, a: number, per: number) => { const t = f - a; if (t < 0) return 0; const q = (t % per) / per; return halus((q - 0.1) / 0.22) * (1 - halus((q - 0.55) / 0.22)); };
const maju: V3 = [0.16, 0.66, 0.44], mulut: V3 = [0.07, 0.95, 0.36], antara = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], gigit: V3 = [0.1, 0.83, 0.38], kiri: V3 = [-0.22, 0.61, 0.4];
/** Ibu di kursi yang sama, dulu dan sekarang. */
const sikapIbu = (f: number): Sikap => { const w = waktu(f); let rasa: [number, number] = [0.5, 0.5], toleh = 0.3, tunduk = 0.04, t: (V3 | null)[] = [kiri, maju], pejam = 0;
  if (w === "dulu") { const dorong = naikTurun(f, 4, 44, 12, 12); rasa = f < PERUT[0] + 2 ? [0.5, 0.8] : f < M["i2"] ? [1, 0.1] : [0.6, 0.9]; toleh = f < PERUT[0] + 2 || f >= M["i2"] ? 0.55 : 0.1; t = f < BELI0 ? [kiri, antara(maju, [0.34, 0.64, 0.5], dorong)] : f >= M["i3"] ? [kiri, antara(maju, mulut, suap(f, M["i3"] + 30, 46))] : [kiri, maju]; if (f >= PERUT[0] && f < BELI0) t = [[-0.07, 0.62, 0.27], [0.08, 0.6, 0.27]]; }
  else if (w === "kini") { rasa = f < M["b1"] - 4 ? [1, 0] : [0.6, 0.8]; toleh = f < M["b1"] ? -0.12 : 0.5; t = f >= PERUT[1] - 4 ? [[-0.07, 0.62, 0.27], [0.08, 0.6, 0.27]] : [kiri, antara(maju, mulut, suap(f, KINI, 46))]; }
  else if (w === "malam") { const m = naikTurun(f, M["n6"] - 2, E("n6") + 4, 14, 12); rasa = [0.9, m > 0.5 ? 0 : 0.25]; toleh = f < M["n6"] - 4 ? 0.5 : f > E("n6") + 8 ? 0.55 : 0; tunduk = 0.1 - 0.14 * m; t = [kiri, antara([0.16, 0.66, 0.42], [0.05, 0.96, 0.36], m)]; }
  else if (f < DATA) { const s1 = Math.max(naikTurun(f, K("n4", 2), K("n4", 4) - 2, 7, 7), naikTurun(f, K("n4", 4) + 3, K("n4", 6) + 6, 7, 7)); rasa = f < M["i5"] - 26 ? [1, 0.4] : f < M["i5"] - 4 ? [1, -0.5] : f < M["n4"] ? [0.8, 1] : f < M["y1"] ? [0.7, 0.3] : f < M["i6"] - 2 ? [1, -0.4] : f < E("i6") + 8 ? [-0.3, -0.5] : f < M["i7"] - 2 ? [1, -0.6] : f < K("i7", 4) ? [0.8, 0.2] : [0.9, 0.8]; toleh = f < M["b4"] - 4 ? 0.3 : f < M["i5"] - 28 ? 0.5 : f < M["i5"] - 4 ? 0.05 : f < M["n4"] ? 0.55 : f < M["y1"] ? 0.05 : f < M["b5"] ? 0.6 : f < M["i7"] - 6 ? 0 : 0.5; tunduk = f >= M["b5"] - 6 && f < M["i7"] - 6 ? 0.2 : f >= M["i5"] - 28 && f < M["i5"] - 4 ? 0.14 : 0.04; t = [f >= M["i6"] && f < E("i6") + 10 ? [-0.1, 0.9, 0.44] : kiri, antara(maju, mulut, s1)]; }
  else if (f >= BESOK && f < BELAH) { rasa = f < M["i8"] ? [0.8, 0.3] : f < M["b6"] ? [1, -0.2] : f < PERUT[2] + 4 ? [0.9, -0.1] : f < M["i9"] - 8 ? [1, 0.2] : [0.5, 1]; toleh = 0.52; t = f >= M["i8"] && f < M["b6"] ? [kiri, [0.34, 0.78, 0.42]] : [kiri, [0.2, 0.6, 0.38]]; }
  else if (f >= BELAH) { const r = f >= BELAH + 54 ? suap(f, BELAH + 54, 40) : 0, b = naikTurun(f, BELAH, BELAH + 30, 8, 8); rasa = [0.7, 1]; toleh = f < BELAH + 30 ? 0.1 : 0.55; tunduk = f < BELAH + 30 ? 0.14 : -0.04 + 0.05 * Math.abs(Math.sin(f / 4)) * (1 - r); t = f < BELAH + 30 ? [[0.02 - 0.03 * b, 0.64, 0.46], [0.12 + 0.05 * b, 0.64, 0.46]] : [kiri, antara(maju, gigit, r)]; pejam = f > BELAH + 84 && r < 0.1 ? 1 : 0; }
  return { rasa, toleh, tunduk, t: t as [V3, V3], pejam }; };
const ibu = (f: number): Orang3 => { const w = waktu(f), { t, ...s } = ratakan(sikapIbu, f, shotDi(f).mulai); return DD("ibu", w === "dulu" || w === "malam" ? RATMIM : RATMI, IB, f, { arah: 0.16, alas: 0.34, ...s, tangan: t }); };
/** Bayu di kursi yang sama: kecil dulu, dewasa sekarang. */
const sikapBayu = (f: number): Sikap => { const w = waktu(f); let toleh = -0.5, tunduk = 0.04, rasa: [number, number] = [0.5, 0.5], t: [V3, V3] = [kiri, maju], pejam = 0;
  if (w === "dulu") { const ky: V3 = [-0.18, 0.6, 0.36], m0: V3 = [0.14, 0.62, 0.4]; rasa = f < PERUT[0] ? [0.8, 1] : f < M["i2"] + 10 ? [1, -0.1] : [0.6, 0.9]; toleh = f < 40 || (f >= PERUT[0] && f < BELI0) || f >= PULANG0 ? -0.55 : -0.1; tunduk = f >= 40 && f < PERUT[0] ? 0.12 : 0; t = f >= PULANG0 && f < M["i3"] ? [ky, [0.02, 0.72, 0.46]] : [ky, antara(m0, [0.08, 0.68, 0.36], f > M["n2"] - 20 ? suap(f, M["n2"] - 20, 40) : 0)]; return { rasa, toleh, tunduk, t, pejam }; }
  if (w === "kini") { rasa = f < PERUT[1] + 4 ? [0.5, 0.7] : [0.9, -0.1]; toleh = f < PERUT[1] + 4 ? -0.05 : -0.5; t = [kiri, antara(maju, gigit, 0.8 * suap(f, KINI + 8, 44) * (f < PERUT[1] ? 1 : 0))]; }
  else if (f < DATA) { rasa = f < YATIM ? [0.9, 1] : f < M["i6"] ? [0.9, -0.1] : f < M["i7"] ? [1, -0.8] : f < E("i7") - 6 ? [1, -0.7] : [1, -0.4]; toleh = f < YATIM ? -0.5 : f < M["i6"] ? 0.55 : -0.5; tunduk = f > E("i7") + 8 ? 0.2 : 0.02; t = f < YATIM ? [[-0.1, 0.76, 0.36], [0.1, 0.76, 0.36]] : [[-0.2, 0.6, 0.38], [0.2, 0.6, 0.38]]; }
  else if (f < BELAH) { rasa = f < M["b6"] - 2 ? [0.5, 0.3] : f < PERUT[2] ? [0.6, 0.9] : f < M["i9"] ? [1, -0.3] : [0.9, 0.5]; toleh = f >= PERUT[2] + 6 && f < M["i9"] - 6 ? 0.15 : -0.5; t = f >= PERUT[2] + 4 ? [[-0.07, 0.64, 0.28], [0.08, 0.62, 0.28]] : [[-0.2, 0.6, 0.38], [0.28, 0.72, 0.4]]; }
  else { const r = f >= BELAH + 62 ? suap(f, BELAH + 62, 40) : 0; rasa = [0.8, 1]; toleh = -0.5; tunduk = f > BELAH + 30 ? -0.04 + 0.05 * Math.abs(Math.sin(f / 4 + 1)) * (1 - r) : 0.05; t = [kiri, antara(maju, gigit, r)]; pejam = f > BELAH + 92 && r < 0.1 ? 1 : 0; }
  return { rasa, toleh, tunduk, t, pejam }; };
const bayu = (f: number): Orang3 => { const kecil = waktu(f) === "dulu", { t, ...s } = ratakan(sikapBayu, f, shotDi(f).mulai); return DD(kecil ? "kecil" : "bayu", kecil ? BAYUK : BAYU, BY, f, { arah: -0.16, alas: 0.36, ...s, tangan: t }); };
const orang0 = (f: number): Orang3[] => { const o = (s: string) => A.orang(s, f); if (f >= BELI0 && f < PULANG0) return [o("ibuL"), o("kecilL"), o("tarno")]; if (tempat(f) === "warung") return [o("bayu"), o("tarno")]; if (waktu(f) === "malam") return [ibu(f)]; if (f >= KADO && f < A0("i5")) return [ibu(f), o("bayu")]; if (f >= BESOK && f < DUDUK) return [ibu(f), o("bayu")]; if (f >= YATIM && f < DATA) return [ibu(f), bayu(f), o("yati")]; return [ibu(f), bayu(f)]; };
export const orang = (f: number): Orang3[] => { const s = shotDi(f); return bukaMuka(orang0(f), s.kamera(f - s.mulai)); };
/** Isi meja menurut waktu. */
export const meja = (f: number) => { const w = waktu(f), geser = halus((f - 8) / 30); return { paha: w === "dulu" && f < BELI0 ? geser : null, kotak: f >= KADO && f < MALAM, tutup: halus((f - M["b4"] + 6) / 12), sisa: f < K("n4", 2) + 4 ? 10 : f < K("n4", 4) + 8 ? 9 : 8, satu: f >= DUDUK && f < BELAH + 14, belah: f >= BELAH + 14 }; };
/** Yang dipegang tangan kanan. */
export const pegang = (f: number, s: string): "kepala" | "paha" | "gelas" | "separuh" | null => { const w = waktu(f); if (tempat(f) === "warung") return null; if (s === "ibu") { if (w === "dulu") return f >= M["i3"] + 20 ? "kepala" : null; if (w === "kini") return f < PERUT[1] - 4 ? "kepala" : null; if (w === "malam") return "gelas"; if (f >= K("n4", 2) + 4 && f < M["i6"]) return "kepala"; return f >= BELAH + 30 ? "separuh" : null; } if (w === "dulu") return f >= M["n2"] - 24 ? "paha" : null; if (w === "kini") return "paha"; return f >= BELAH + 34 ? "separuh" : null; };
const D = (k: T2, y: number, sisi: number, jauh: number, o: { turun?: number; dorong?: number; fov?: number; kabur?: number } = {}) => (n: number) => kamera([k[0] + sisi, y + 0.1, k[1] + jauh], [k[0] + sisi * 0.92, y + 0.08, k[1] + jauh - (o.dorong ?? 0.25)], [k[0], y - (o.turun ?? 0.14), k[1]], [k[0], y - (o.turun ?? 0.14), k[1]], o.fov ?? 44, n, { kabur: o.kabur ?? 8 });
const DUA = (lebar: number, maju0 = 0.1) => B(0, lebar, 0.45, { fov: 48, y: 0.8, yk: 1.32, geser: 0.05, maju: maju0, kabur: 3 });
const C: Adegan[] = susunAdegan(TOTAL, [
  ["sukanya-kepala", 0, B(-0.05, 1.72, 0.5, { fov: 46, y: 0.86, yk: 1.24, geser: 0.1, maju: 0.16, kabur: 4 })],
  ["bunyi-perut", PERUT[0] - 3, D(IB, 1.12, 0.25, 1.95, { turun: 0.24, dorong: 0.3 })],
  ["bunyi-apa", A0("k1"), D(BY, 0.98, -0.45, 1.8, { turun: 0.12 })],
  ["geser-lemari", A0("i2"), D(IB, 1.14, 0.5, 1.8, { turun: 0.16 })],
  ["sebulan-sekali", BELI0, B(RW + 0.05, 2.75, 0.3, { fov: 50, y: 0.9, yk: 1.4, geser: -0.3, kabur: 3 })],
  ["kepala-gratis", K("n1", 8) - 3, D([RW - 0.22, 0.35], 1.28, 0.25, 2.0, { turun: 0.24 })],
  ["nggak-ada-daging", PULANG0, D(BY, 0.98, -0.3, 1.9, { turun: 0.18 })],
  ["jadi-lama", A0("i3"), D(IB, 1.12, 0.35, 1.95, { turun: 0.2, dorong: 0.35 })],
  ["percaya", A0("n2"), DUA(1.95)],
  ["dua-belas-tahun", KINI, DUA(1.95)],
  ["belum-pas", A0("b1"), D(BY, 1.24, -0.45, 1.9, { turun: 0.16 })],
  ["gaji", GAJI, B(RW - 1.5, 2.3, 0.6, { fov: 50, y: 0.98, yk: 1.4, geser: 0.3, kabur: 3, x2: RW - 1.12 })],
  ["sepuluh", A0("b2"), B(RW + 0.16, 2.35, 0.25, { fov: 48, y: 1.0, yk: 1.42, geser: -0.35, kabur: 3 })],
  ["kasih-kucing", A0("m1"), D(PT, 1.42, -0.55, 2.2, { turun: 0.14, dorong: 0.3 })],
  ["kucing", K("m1", 6) - 4, (n) => kamera([KUCING[0] + 0.5, 0.75, KUCING[2] + 2.0], [KUCING[0] + 0.4, 0.7, KUCING[2] + 1.75], [KUCING[0] + 0.1, 0.42, KUCING[2]], [KUCING[0] + 0.08, 0.42, KUCING[2]], 44, n, { kabur: 6 })],
  ["enak-saja", A0("b3") - 3, D(PB, 1.46, 0.8, 1.8, { turun: 0.16 })],
  ["kado", KADO, B(0.08, 2.15, 0.45, { fov: 50, y: 0.92, yk: 1.5, geser: 0.1, maju: 0.14, kabur: 3 })],
  ["wah", A0("i5") - 30, D(IB, 1.14, 0.3, 1.75, { turun: 0.18, dorong: 0.35 })],
  ["satu-dua", A0("n4"), B(-0.28, 1.6, 0.5, { fov: 46, y: 0.86, yk: 1.3, geser: 0.3, kabur: 5 })],
  ["yati-datang", YATIM, B(0.52, 2.5, 0.4, { fov: 50, y: 0.95, yk: 1.42, geser: -0.2, kabur: 3 })],
  ["sejak-kapan", A0("y1"), D([1.3, 0.42], 1.34, -0.1, 1.95, { turun: 0.18 })],
  ["rebutan-paha", A0("y2"), B(0.48, 2.45, 0.4, { fov: 50, y: 0.98, yk: 1.42, geser: -0.2, kabur: 3 })],
  ["sudah", A0("i6") - 3, D(IB, 1.14, 0.4, 1.75, { turun: 0.18 })],
  ["bohong", A0("b5") - 30, D(BY, 1.24, -0.35, 1.9, { turun: 0.16, dorong: 0.5 })],
  ["lihat-kamu-makan", A0("i7") - 26, D(IB, 1.14, 0.35, 1.9, { turun: 0.16, dorong: 0.55 })],
  ["diam-berdua", E("i7") + 12, DUA(1.9, 0.06)],
  ["tiga-dari-sepuluh", DATA, B(0, 2.9, 0.4, { fov: 50, y: 0.55, yk: 1.7, maju: 0.02, kabur: 3 })],
  ["piring-kosong", MALAM, B(-0.25, 1.9, 0.5, { fov: 48, y: 0.84, yk: 1.3, geser: 0.3, maju: 0.16, kabur: 3 })],
  ["satu-potong", BESOK, B(0.3, 2.3, 0.3, { fov: 50, y: 0.92, yk: 1.45, geser: -0.3, kabur: 3 })],
  ["punyamu-mana", DUDUK, B(-0.18, 1.6, 0.5, { fov: 46, y: 0.86, yk: 1.3, geser: 0.25, kabur: 5 })],
  ["bayu-sukanya", A0("b6"), D(BY, 1.24, -0.35, 1.95, { turun: 0.2, dorong: 0.4 })],
  ["lemari-lagi", A0("i9") - 34, D(IB, 1.14, 0.4, 1.85, { turun: 0.16 })],
  ["dibelah", BELAH - 8, B(0, 1.8, 0.5, { fov: 48, y: 0.82, yk: 1.4, geser: 0.05, maju: 0.02, kabur: 3 })],
  ["tertawa", BELAH + 50, B(0, 2.0, 0.45, { fov: 48, y: 0.84, yk: 1.3, geser: -0.1, maju: -0.06, kabur: 3 })],
]);
export const cerita = () => C;
export const shotDi = (f: number): Adegan => { let s = C[0]; for (const x of C) if (f >= x.mulai) s = x; return s; };
export const bunyi = () => ({ perut: PERUT, goreng: [[BELI0, PULANG0], [GAJI, KADO]], piring: [34, KADO + 3, DUDUK + 2, BELAH + 30], rumah: [[0, BELI0], [PULANG0, GAJI], [MALAM, BESOK]] });
