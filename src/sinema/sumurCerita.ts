// "Kakek Ini Mencabut Tangga dari Sumur": waktu, gerak tokoh, tangga, tali, dan kamera. Semuanya fungsi murni frame.
// Dua tempat: halaman (sumur di titik nol) dan penampang sumur (di X0) untuk melihat ke dalam tanah.
import { buatPanggung, Adegan, BARING, campur, campurV, DUDUK, Gaya, halus, jepit, kamera, kejut, kunciA, kunciV, naikTurun, Orang3, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { DAMKAR, DARMO, JAKA, UDIN, WATI } from "./stik3d/pemeran";
import bicara from "./sumurBicara.json";
import kata from "./sumurKata.json";
import naskah from "./sumurNaskah.json";

export const X0 = 60, DALAM = -3.6, BIBIR = 0.5, JARI = 0.72;
const P = buatPanggung(naskah, bicara, kata, [["n1", 6], ["j1", 5], ["k1", 4], ["w1", 6], ["n2", 9], ["j2", 9], ["k2", 7], ["n3", 8], ["k3", 2], ["n4", 9], ["n5", 7], ["k4", 14], ["n6", 12], ["w2", 9], ["k5", 7], ["n7", 9], ["k6", 7], ["n8", 26], ["u1", 7], ["k7", 9], ["n9", 12]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 26;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K, TURUN: 0 };

/** Tangga bambu: titik bawah dan arah; ditarik keluar, dipindah ke samping Mbah Darmo, lalu ditegakkan di tanah. */
const CABUT = K("n1", 11), ANGKAT = E("n1") + 3, PINDAH = E("n1") + 24;
export const PJ = 2.9;
export const tangga = (f: number): { p: V3; miring: number } => {
  const naik = campur(-1.75, 0.62, 0.5 * jepit((f + 8) / (CABUT + 8)) + 0.5 * halus((f + 8) / (CABUT + 8))), q = halus((f - ANGKAT) / (PINDAH - ANGKAT)), turun = halus((f - PINDAH + 3) / 8);
  const tarik = naikTurun(f, K("j2", 4), E("k2"), 9, 14);
  return { p: [campur(0.45, 1.5, q) + 0.1 * tarik, campur(naik, 0, turun), -0.6 * Math.sin(q * Math.PI)], miring: 0.05 * Math.sin(q * Math.PI) + 0.04 * tarik };
};
const relTangga = (f: number, y: number, z: number): V3 => { const t = tangga(f); return [t.p[0] + Math.sin(-t.miring) * (y - t.p[1]), y, t.p[2] + z]; };

// ---- Babak menarik tali
const TARIK = M["k6"] - 6, SENTAK = [K("k6", 0), K("k6", 1), K("k6", 2)], NAIK = E("k6") + 22;
export const babakTali = (f: number) => f >= K("n7", 16) && f < NAIK + 4;
/** Tali bergeser (meter) keluar sumur; tiap sentakan maju lalu ditahan. */
export const tarikan = (f: number) => { let s = 0.35 * jepit((f - K("n7", 16)) / 60); for (const a of SENTAK) s += 0.42 * halus((f - a) / 9); return s + 0.9 * halus((f - E("k6")) / 20); };
const G_TALI = (x: number): number => 0.66 + 0.02 * Math.abs(x + 1.5);
const gaya = { menarik: (r: number, s: number, f: number): Gaya => { const a = SENTAK.reduce((v, t) => v + kejut(f, t), 0); return { condong: [-0.16 - 0.16 * a, 0, 0], pinggul: [0, -0.05 - 0.05 * a, -0.04 * a], alis: -0.3, senyum: -0.35, kaki: [[-0.13, 0, 0.17], [0.13, 0, -0.17]], genggam: [[0, 0, 1], [0, 0, 1]], siku: [[-0.8, -0.5, 0], [0.8, -0.5, 0]] }; void r; void s; } };

const L = { darmo: () => [1, 1.35, 0.2] as V3, jaka: () => [-1.1, 1.35, 0.5] as V3, wati: () => [-0.7, 1.2, -1.0] as V3, lubang: () => [0, 0.1, 0] as V3, kamera: () => [0.3, 1.5, 6] as V3, udin: () => [0.6, 0.5, 2] as V3 };
const N3 = K("n3", 2);
const PERAN: Record<string, Peran> = {
  mbah: { rupa: DARMO, benih: 9, jalan: [{ dari: [1.0, 0.1], ke: [1.02, 0.28], mulai: PINDAH, selesai: PINDAH + 10, langkah: 1 }],
    hadap: [[0, [-1, 0.1]], [ANGKAT + 8, [0.1, 1.75]], [M["k4"] - 4, [0.7, 6]], [E("k4") + 6, [0.1, 1.75]]],
    lihat: [[0, () => [0.45, 0.9, 0]], [M["j1"] + 6, L.jaka], [K("w1", 2), L.wati], [M["j2"], L.jaka], [K("k3", 0), L.lubang], [K("k3", 2), L.jaka], [M["k4"] - 6, () => [0.4, 0.4, 3.5]], [K("k4", 6), L.lubang], [M["w2"], L.wati], [K("k5", 2), L.lubang], [K("k5", 5), L.wati]],
    gaya: (f, { bahu }) => {
      if (f < PINDAH - 2) { const naik = (tangga(f).p[1] + 1.75) / 0.9, h = (i: number): V3 => { const u = (((naik + i / 2) % 1) + 1) % 1, y = u < 0.5 ? 0.82 + u * 0.72 : 1.18 - (u - 0.5) * 0.72; const q = relTangga(f, y, i ? 0.18 : -0.18); return [q[0] + (u >= 0.5 ? 0.05 * Math.sin((u - 0.5) * 2 * Math.PI) : 0), q[1], q[2]]; }; const pd = halus((f - ANGKAT) / (PINDAH - ANGKAT)); return { pegang: [pd > 0.4 ? null : h(0), h(1)], genggam: [pd > 0.4 ? null : [0, 1, 0], [0, 1, 0]], alis: -0.6, senyum: -0.4, condong: [-0.05 + 0.05 * Math.sin(naik * Math.PI * 2), 0, 0], siku: [[-0.7, -0.6, 0], [0.7, -0.6, 0]] }; }
      const larang = naikTurun(f, K("k1", 2), E("k1") + 4, 6, 10) + naikTurun(f, K("j2", 4), E("k2"), 6, 10), tunjuk = naikTurun(f, K("k3", 0), E("k3") + 6, 5, 10) + naikTurun(f, K("k5", 0), K("k5", 4), 7, 8), sedih = naikTurun(f, M["k4"] - 4, E("k4") + 6, 10, 10), tarik = naikTurun(f, K("k5", 4), E("k5") + 5, 5, 8);
      const diam: V3 = [-0.42, 0.62, 0.12], b = bahu(0); let t: V3 = diam; t = campurV(t, [b[0] - 0.16, 0.98, 0.52], jepit(larang)); t = campurV(t, [b[0] - 0.58, 0.8, 0.2], jepit(tunjuk)); t = campurV(t, [b[0] - 0.1, 1.05, 0.2 + 0.12 * Math.sin((f - K("k5", 4)) / 3)], jepit(tarik));
      return { pegang: [null, relTangga(f, 1.12, 0.18)], tangan: [t, [0, 0, 0]], genggam: [tarik > 0.5 ? [0, 0, 1] : null, [0, 1, 0]], siku: [[-0.8, -0.5, -0.2], [0.8, -0.5, 0]], alis: campur(-0.75, 0.9, jepit(sedih)), senyum: campur(-0.45, -0.7, sedih), angguk: [0.12 * sedih, 0, 0], condong: [0.1 * jepit(larang + tunjuk) , 0, 0] };
    } },
  jaka: { rupa: JAKA, benih: 23, jalan: [{ dari: [-2.7, 1.5], ke: [-1.1, 0.75], mulai: K("n1", 8), selesai: M["j1"] + 8, langkah: 4 }, { dari: [-1.1, 0.75], ke: [-0.12, 1.3], mulai: M["j2"] - 34, selesai: K("j2", 1), langkah: 3 }, { dari: [-1.35, 0.55], ke: [-0.98, 0.3], mulai: M["n3"] - 4, selesai: N3 + 2, langkah: 1, sejak: M["n3"] - 4 }, { dari: [-1.02, 0.55], ke: [-1.35, 0.75], mulai: E("k3") + 30, selesai: E("k3") + 44, langkah: 1 }],
    hadap: [[0, [0.6, 0.2]], [M["w1"] + 4, [1.0, 0.3]], [M["n3"] - 20, [0, 0]], [E("k3") + 12, [1, 0.3]]],
    lihat: [[0, L.darmo], [K("n3", 1), L.lubang], [K("k3", 1), L.darmo], [K("k3", 2) + 4, L.lubang], [M["k4"], L.darmo], [M["w2"], L.wati], [M["k5"], L.darmo]],
    gaya: (f, { bahu, g }) => {
      const minta = naikTurun(f, K("j1", 1), E("j1") + 6, 6, 9) + naikTurun(f, M["w1"] + 4, E("w1"), 6, 6) * 0.6, rebut = naikTurun(f, K("j2", 1), E("k2") - 8, 8, 12), naik = halus((f - N3) / 12) * (1 - halus((f - K("k3", 2)) / 10)), sadar = halus((f - M["k4"]) / 12);
      const b = bahu(1), d: V3 = [0.5, 0.62, 0.12], k: V3 = [-0.5, 0.62, 0.12];
      const kanan = campurV(campurV(campurV(d, [0.44, 1.0, 0.5], jepit(minta)), [b[0] + 0.02, 1.12, 0.66], rebut), [0.36, 0.82, 0.42], naik), kiri = campurV(campurV(campurV(k, [-0.4, 0.95, 0.45], jepit(minta)), [-0.3, 1.0, 0.6], rebut), [-0.36, 0.82, 0.42], naik);
      const kaki = naik > 0.01 ? { kaki: [[g.kaki[0].p[0], 0, g.kaki[0].p[2]], [0.1, campur(0, BIBIR + 0.005, halus(naik * 1.25)), campur(g.kaki[1].p[2], 0.36, halus(naik * 1.4 - 0.4))]] as [V3, V3], tekukKaki: [0, 0] as [number, number], pinggul: [-0.06 * naik, 0, 0.06 * naik] as V3 } : {};
      return { ...kaki, tangan: [kiri, kanan], alis: campur(-0.55, 0.8, jepit(sadar + (f > K("k3", 0) ? 0.7 : 0))), senyum: campur(-0.3, -0.6, sadar), condong: [0.1 * jepit(minta) + 0.12 * rebut + 0.2 * naik, 0, 0], siku: [[-0.8, -0.5, -0.2], [0.8, -0.5, -0.2]] };
    } },
  wati: { rupa: WATI, benih: 41, jalan: [{ dari: [-2.6, -1.75], ke: [-0.72, -1.05], mulai: K("n1", 9), selesai: M["w1"] - 8, langkah: 6 }], hadap: [[0, [0, 0]], [M["w1"] - 4, [1, 0.6]]],
    lihat: [[0, L.lubang], [M["j1"], L.jaka], [M["w1"], L.darmo], [K("w1", 4), L.lubang], [M["j2"], L.jaka], [M["k2"], L.darmo], [M["w2"], L.darmo], [K("k5", 4), L.lubang]],
    gaya: (f, { bahu }) => { const cemas = naikTurun(f, M["w1"], E("w1") + 6, 6, 8), pipi = 0.4 + 0.6 * naikTurun(f, M["k4"] - 10, E("w2"), 8, 10), b = bahu(1); return { tangan: [campurV([-0.2, 0.62, 0.42], [-0.24, 0.98, 0.36], pipi), campurV([0.2, 0.62, 0.42], [b[0] + 0.02, 0.86, 0.52], cemas)], alis: 0.95, senyum: -0.5, siku: [[-1, -0.3, 0], [1, -0.3, 0]] }; } },
};
const A = P.buatOrang(PERAN);

// ---- Pak Udin di dalam sumur (penampang)
const TURUN0 = M["n2"] - 40, TIBA = K("n2", 9), LEMAS = K("n2", 13), JATUH = K("n2", 15);
export const uUdin = (f: number) => campur(-0.9, DALAM + 0.06, jepit((f - TURUN0) / (TIBA - TURUN0)));
const panjat = (f: number): Gaya => { const y = uUdin(f), c = -y / 0.6, tahap = (o: number) => { const q = c + o, n = Math.floor(q); return -(n - o + halus((q - n - 0.5) * 2)) * 0.6 - y; }; const R = UDIN, r = R.r; return { bebas: true, y, condong: [0.06, 0.05 * Math.sin(c * Math.PI * 2), 0], pinggul: [0, 0, 0], kaki: [[-0.13, tahap(0), 0.1], [0.13, tahap(0.5), 0.1]], tekukKaki: [0, 0], tangan: [[-0.17, 1.12 + tahap(0.5), 0.28], [0.17, 1.12 + tahap(0), 0.28]], genggam: [[1, 0, 0], [1, 0, 0]], siku: [[-1, -0.4, 0], [1, -0.4, 0]], senyum: 0.2 * r }; };
const campurPose = (a: Gaya, b: Gaya, t: number): Gaya => { const o: Record<string, unknown> = { ...a, ...b }; for (const k of ["condong", "pinggul", "kepala"] as const) o[k] = campurV(a[k] ?? [0, 0, 0], b[k] ?? [0, 0, 0], t); for (const k of ["kaki", "tangan"] as const) o[k] = [0, 1].map((i) => campurV(a[k]![i], b[k]![i], t)); o.tekukKaki = [0, 1].map((i) => campur(a.tekukKaki?.[i] ?? 0, b.tekukKaki?.[i] ?? 0, t)); return o as Gaya; };
const BERDIRI: Gaya = { bebas: true, condong: [0, 0, 0], pinggul: [0, 0, 0], kaki: [[-0.15, 0, 0.02], [0.15, 0, 0.02]], tekukKaki: [0, 0], tangan: [[-0.5, 0.52, 0.12], [0.46, 0.72, 0.3]] };
const DASAR = DALAM + 0.06;
/** Tinggi angkat Pak Udin saat ditarik (di penampang). */
export const angkat = (f: number) => (f < K("n7", 16) ? 0 : 0.15 + tarikan(f) * 1.15);
const udinSumur = (f: number): [Gaya, number, number] => { // gaya, arah, mata terpejam
  if (f < TIBA) return [panjat(f), Math.PI, 0];
  if (f < TIBA + 10) { const t = halus((f - TIBA) / 10); return [{ ...campurPose(panjat(TIBA - 1), BERDIRI, t), y: DASAR }, campur(Math.PI, 0.25, halus((f - TIBA) / 14)), 0]; }
  const lunglai: Gaya = { ...DUDUK(UDIN, 0.42), angguk: [0.42, 0.1, 0.26] };
  if (f < K("n7", 16) || f < M["k5"]) { const t = halus((f - JATUH) / 22), goyah = halus((f - LEMAS) / 12) * (1 - t); return [{ ...campurPose({ ...BERDIRI, tangan: [campurV([-0.5, 0.52, 0.12], [-0.16, 1.18, 0.36], goyah), [0.46, 0.7, 0.3]] }, lunglai, t), y: DASAR, condong: campurV([0.04 * Math.sin(f / 5) * goyah, 0, 0.12 * Math.sin(f / 7) * goyah], lunglai.condong!, t), angguk: campurV([0.2 * goyah, 0, 0.12 * Math.sin(f / 6) * goyah], lunglai.angguk!, t), alis: 0.8, senyum: -0.6 }, campur(Math.PI, 0.25, halus((f - TIBA) / 14)), jepit((f - JATUH) / 14)]; }
  return [{ bebas: true, y: DASAR + angkat(f), condong: [0.22, 0, 0.05 * Math.sin(f / 9)], pinggul: [0, 0, 0], kaki: [[-0.16, 0.0, -0.08], [0.14, -0.02, 0.02]], tekukKaki: [0.7, 0.6], tangan: [[-0.44, 0.46, 0.22 + 0.03 * Math.sin(f / 8)], [0.44, 0.44, 0.26 - 0.03 * Math.sin(f / 8)]], angguk: [0.4, 0.1, 0.2], alis: 0.4, senyum: -0.3 }, 0.25, 1];
};
/** Di halaman setelah diangkat: terbaring, membuka mata, lalu duduk setengah. */
const BUKA = K("n8", 6);
const udinHalaman = (f: number): [Gaya, number, number] => { const t = halus((f - M["u1"] + 10) / 20), a = BARING(UDIN), d = DUDUK(UDIN, 0.35); return [{ ...campurPose(a, d, t), alis: 0.7, senyum: f > M["u1"] ? 0.1 : -0.1, angguk: [campur(0.05, -0.05, t), -0.95 * halus((f - M["n9"]) / 12), 0] }, Math.PI / 2 - 0.25, 1 - halus((f - BUKA) / 9)]; };

const jadi = (id: string, rupa: typeof UDIN, G: Gaya, pos: [number, number], arah: number, pejam: number, mata: [number, number], f: number): Orang3 => { const u = P.ucapan(id, f), T = buatPanggung; void T; const y = G.y ?? 0, k = G.angguk ?? [0, 0, 0], m = u ? Math.max(0, bicara[u.id as keyof typeof bicara][f - u.f] ?? 0) : 0; return { id, rupa, arah, pos: [pos[0], y, pos[1]], kaki: [], pose: { ...G, tangan: G.tangan!, kepala: [k[0] - 0.04 * m, k[1], k[2]], kedip: pejam, mata, mulut: 0.75 * m, bibir: 1 } }; };

/** Dari babak tali sampai akhir, semua berpindah tempat; dihitung terpisah dari babak berdebat. */
const PERAN2: Record<string, Peran> = {
  jaka: { rupa: JAKA, benih: 23, jalan: [{ dari: [-1.35, -0.27], ke: [-1.36, -0.27], mulai: 0, selesai: 10, langkah: 1 }], hadap: [[0, [0.4, -0.3]]], lihat: [[0, L.lubang]], gaya: (f) => ({ ...gaya.menarik(JAKA.r, 0, f), pegang: [genggamTali(f, -0.95, 0), genggamTali(f, -0.95, 1)] }) },
  wati: { rupa: WATI, benih: 41, jalan: [{ dari: [-2.15, -0.27], ke: [-2.16, -0.27], mulai: 0, selesai: 10, langkah: 1 }], hadap: [[0, [0.4, -0.3]]], lihat: [[0, L.lubang]], gaya: (f) => ({ ...gaya.menarik(WATI.r, 1, f), pegang: [genggamTali(f, -1.78, 0), genggamTali(f, -1.78, 1)] }) },
  mbah: { rupa: DARMO, benih: 9, jalan: [{ dari: [-2.95, -0.27], ke: [-2.96, -0.27], mulai: 0, selesai: 10, langkah: 1 }], hadap: [[0, [0.4, -0.3]]], lihat: [[0, L.lubang]], gaya: (f) => ({ ...gaya.menarik(DARMO.r, 2, f), alis: -0.8, pegang: [genggamTali(f, -2.52, 0), genggamTali(f, -2.52, 1)] }) },
  damkar: { rupa: DAMKAR, benih: 57, jalan: [{ dari: [1.15, 0.35], ke: [1.16, 0.35], mulai: 0, selesai: 10, langkah: 1 }], hadap: [[0, [0, 0.1]]], lihat: [[0, L.lubang]], gaya: () => ({ tangan: [[-0.16, 0.86, 0.5], [0.16, 0.8, 0.46]], pegang: [[0.72, 0.8, 0.12], [0.76, 0.78, 0.3]], genggam: [[0.6, 0.7, 0], [0.6, 0.7, 0]], alis: -0.2, senyum: 0 }) },
};
/** Titik genggam di tali: tangan maju memegang tali, ikut mundur bersama sentakan, lalu berpindah lagi. */
function genggamTali(f: number, x: number, i: 0 | 1): V3 { const a = SENTAK.reduce((v, t) => v + (f >= t ? halus((f - t) / 9) * (1 - halus((f - t - 12) / 8)) : 0), 0), lepas = halus((f - E("k6")) / 6) * (0.5 + 0.5 * Math.sin((f - E("k6")) / 3 + i * Math.PI)); const X = x + (i ? -0.24 : 0) - 0.12 * a - 0.12 * lepas; return [X, G_TALI(X), 0.06]; }
export const taliHalaman = (f: number): V3[] => { void f; return [[0, -0.2, 0], [-0.1, BIBIR + 0.06, 0], [-JARI, BIBIR + 0.12, 0.0], [-0.95, G_TALI(-0.95), 0.06], [-1.6, G_TALI(-1.6), 0.06], [-2.4, G_TALI(-2.4), 0.06], [-3.0, G_TALI(-3.0) - 0.05, 0.05], [-3.25, 0.25, 0.25], [-3.3, 0.03, 0.6], [-3.6, 0.03, 0.8]]; };
const B2 = P.buatOrang(PERAN2);
const PERAN3: Record<string, Peran> = {
  mbah: { rupa: DARMO, benih: 9, jalan: [{ dari: [1.25, 1.15], ke: [1.24, 1.15], mulai: 0, selesai: 10, langkah: 1 }], hadap: [[0, [0.2, 2.3]], [M["n9"], [0.9, 6]]], lihat: [[0, L.udin], [M["n9"] + 4, L.kamera]], gaya: (f, { bahu }) => ({ pegang: [null, [1.62, 1.1, 1.02]], tangan: [campurV([-0.42, 0.62, 0.12], [bahu(0)[0] + 0.05, 0.92, 0.4], naikTurun(f, M["k7"], E("k7"), 6, 10)), [0, 0, 0]], genggam: [null, [0, 1, 0]], alis: f > M["k7"] ? 0.1 : 0.5, senyum: f > M["k7"] ? 0.55 : 0 }) },
  jaka: { rupa: JAKA, benih: 23, jalan: [{ dari: [-0.95, 0.9], ke: [-0.94, 0.9], mulai: 0, selesai: 10, langkah: 1 }], hadap: [[0, [0.1, 2.2]], [M["n9"], [-0.3, 6]]], lihat: [[0, L.udin], [K("k7", 0), () => [1.2, 1.4, 1.1]], [M["n9"] + 8, L.kamera]], gaya: (f) => ({ tangan: [[-0.4, 0.78, 0.3], [0.4, 0.78, 0.3]], alis: 0.7, senyum: f > BUKA + 8 ? 0.7 : -0.3, condong: [0.16 * (1 - halus((f - M["n9"]) / 10)), 0, 0] }) },
  wati: { rupa: WATI, benih: 41, jalan: [{ dari: [0.12, 0.98], ke: [0.13, 0.98], mulai: 0, selesai: 10, langkah: 1 }], hadap: [[0, [0.1, 2.4]], [M["n9"], [0.2, 6]]], lihat: [[0, L.udin], [K("k7", 0) + 3, () => [1.2, 1.4, 1.1]], [M["n9"] + 2, L.kamera]], gaya: (f) => ({ tangan: [[-0.13, 0.84, 0.42], [0.13, 0.84, 0.42]], alis: 0.8, senyum: f > BUKA + 10 ? 0.8 : -0.4, siku: [[-1, -0.4, 0], [1, -0.4, 0]] }) },
};
const B3 = P.buatOrang(PERAN3);
export const tanggaAkhir = { p: [1.62, 0, 0.84] as V3, miring: 0 };

export const tempat = (f: number): "halaman" | "sumur" => (shotDi(f).id.startsWith("s-") ? "sumur" : "halaman");
export const babak = (f: number): 1 | 2 | 3 => (f < TUTUP1 ? 1 : f < NAIK ? 2 : 3);
const TUTUP1 = K("n7", 0);
export const menelepon = (f: number) => f >= M["n7"] - 4 && f < K("n7", 2) + 2;
/** Wati menelepon pemadam (awal n7) masih di tempat babak pertama. */
const telepon = (f: number): Orang3 => { const o = A.orang("wati", f), G = o.pose; return { ...o, pose: { ...G, tangan: [G.tangan[0], [0.45, 1.08, 0.2]], genggam: [null, [0, 1, 0]], siku: [[-1, -0.3, 0], [1, -0.4, 0.2]], mulut: 0.3 + 0.3 * Math.sin(f / 2.3), alis: 0.9 } }; };
export const orang = (f: number): Orang3[] => {
  if (tempat(f) === "sumur") { const [g, a, p] = udinSumur(f); return [jadi("udin", UDIN, g, [X0 + (f < TIBA ? 0 : 0.06), f < TIBA ? -0.18 : campur(-0.18, f >= M["k5"] ? -0.1 : -0.3, halus((f - TIBA) / 20))], a, p, [0, -0.4], f)]; }
  if (babak(f) === 1 || f < K("n7", 2) + 2) return [A.orang("mbah", f), A.orang("jaka", f), f >= M["n7"] - 4 ? telepon(f) : A.orang("wati", f)];
  if (babak(f) === 2) return ["jaka", "wati", "mbah", "damkar"].map((s) => B2.orang(s, f));
  const [g, a, p] = udinHalaman(f); return [...["mbah", "jaka", "wati"].map((s) => B3.orang(s, f)), jadi("udin", UDIN, g, [0.35, 2.05], a, p, [halus((f - M["u1"] + 14) / 6) * 0.5, 0.2], f)];
};
/** Kadar gas (0-1) dan nyala lampu di dasar sumur. */
export const gas = (f: number) => halus((f - K("n5", 3)) / 60) - 0.85 * halus((f - K("n7", 3)) / 60);
export const nyala = (f: number) => 1 - halus((f - LEMAS + 10) / 12);
export const tiup = (f: number) => halus((f - K("n7", 2)) / 14);
export const adaTangga = (f: number) => f < M["j2"];

const C: Adegan[] = (() => { const Z = X0, k = kamera; return susunAdegan(TOTAL, [
  ["buka", 0, (n) => k([-0.5, 1.75, 5.6], [-0.2, 1.7, 4.9], [0.35, 1.25, 0], [0.45, 1.45, 0], 40, n, { goyang: (g) => 0.012 * Math.sin(g / 4) * (1 - halus((g - CABUT) / 10)) })],
  ["protes", M["j1"] - 2, (n) => k([1.55, 1.55, 3.6], [1.4, 1.5, 3.3], [-0.75, 1.15, 0.5], [-0.8, 1.2, 0.5], 40, n, { kabur: 45 })],
  ["larang", M["k1"] - 2, (n) => k([-0.4, 1.4, 3.0], [-0.25, 1.36, 2.7], [0.95, 1.18, 0.2], [0.95, 1.2, 0.2], 40, n, { kabur: 45 })],
  ["tega", M["w1"] - 2, (n) => k([-0.05, 1.55, 2.5], [-0.15, 1.5, 2.15], [-0.7, 0.98, -1.05], [-0.72, 1.0, -1.05], 38, n, { kabur: 45 })],
  ["s-turun", M["n2"] - 4, (n) => k([Z + 0.9, 0.4, 6.6], [Z + 0.3, -2.3, 5.0], [Z, -0.7, 0], [Z, -2.4, 0], 42, n)],
  ["s-lemas", K("n2", 11), (n) => k([Z + 0.6, -2.35, 3.0], [Z + 0.25, -2.6, 2.7], [Z, -2.55, -0.2], [Z + 0.03, -2.95, -0.2], 42, n)],
  ["rebut", M["j2"] - 6, (n) => k([3.7, 1.7, 4.0], [3.4, 1.62, 3.7], [0.38, 1.05, 0.78], [0.4, 1.06, 0.78], 41, n, { kabur: 25 })],
  ["kuat", M["k2"] - 3, (n) => k([0.2, 1.45, 2.8], [0.28, 1.42, 2.5], [1.0, 1.28, 0.2], [1.0, 1.3, 0.2], 36, n, { kabur: 50 })],
  ["nekat", M["n3"] - 4, (n) => k([0.75, 0.95, 3.6], [0.4, 0.9, 3.2], [-0.7, 0.85, 0.2], [-0.66, 0.85, 0.2], 40, n, { kabur: 30 })],
  ["lampu", M["k3"] - 1, (n) => k([-0.35, 1.5, 2.7], [-0.25, 1.46, 2.45], [0.85, 1.12, 0.25], [0.85, 1.14, 0.25], 40, n, { kabur: 40, goyang: (g) => 0.02 * kejut(g, 3) })],
  ["s-lampu", M["n4"] - 4, (n) => k([Z - 0.75, -2.9, 1.7], [Z - 0.6, -3.05, 1.35], [Z - 0.36, -3.3, -0.05], [Z - 0.36, -3.34, -0.05], 38, n, { kabur: 45 })],
  ["s-gas", M["n5"] - 3, (n) => k([Z - 0.2, -1.2, 6.2], [Z + 0.2, -2.0, 5.2], [Z, -1.9, 0], [Z, -2.3, 0], 42, n)],
  ["s-pingsan", K("n5", 14), (n) => k([Z + 0.75, -2.75, 2.2], [Z + 0.5, -2.85, 1.9], [Z + 0.05, -2.95, -0.2], [Z + 0.05, -2.98, -0.2], 38, n, { kabur: 45 })],
  ["adik", M["k4"] - 8, (n) => k([0.55, 1.42, 2.5], [0.65, 1.42, 2.05], [1.02, 1.34, 0.25], [1.02, 1.36, 0.25], 32, n, { kabur: 55 })],
  ["penolong", M["n6"] - 6, (n) => k([0.4, 4.2, 2.6], [0.1, 3.6, 1.7], [0, 0.35, 0], [0, 0.3, 0], 46, n, { kabur: 20 })],
  ["bagaimana", M["w2"] - 4, (n) => k([0.05, 1.5, 2.0], [-0.1, 1.46, 1.8], [-0.7, 1.02, -1.05], [-0.7, 1.04, -1.05], 36, n, { kabur: 50 })],
  ["talinya", M["k5"] - 3, (n) => k([-1.2, 1.7, 3.6], [-0.95, 1.6, 3.2], [0.55, 0.95, 0.2], [0.5, 0.9, 0.3], 40, n, { kabur: 25 })],
  ["telepon", M["n7"] - 4, (n) => k([-0.2, 1.45, 1.7], [-0.3, 1.42, 1.6], [-0.7, 1.06, -1.05], [-0.7, 1.06, -1.05], 36, n, { kabur: 50 })],
  ["s-udara", K("n7", 2) + 2, (n) => k([Z + 0.4, -0.6, 5.8], [Z + 0.15, -1.9, 5.0], [Z, -1.0, 0], [Z, -2.2, 0], 42, n)],
  ["tarik", K("n7", 8), (n) => k([-0.3, 1.8, 7.0], [-0.6, 1.7, 6.5], [-1.3, 1.0, 0], [-1.4, 1.0, 0], 44, n)],
  ["hitung", M["k6"] - 3, (n) => k([-1.25, 1.25, 2.9], [-1.4, 1.2, 2.6], [-2.6, 1.05, 0], [-2.55, 1.05, 0], 40, n, { kabur: 30, goyang: (g) => 0.012 * SENTAK.reduce((v, t) => v + kejut(g + M["k6"] - 3, t), 0) })],
  ["s-naik", E("k6") - 4, (n) => k([Z + 0.6, -1.9, 4.2], [Z + 0.3, 0.1, 4.2], [Z, -1.8, 0], [Z, -0.1, 0], 42, n)],
  ["sadar", NAIK, (n) => k([-0.7, 1.75, 5.9], [-0.45, 1.6, 5.3], [0.1, 0.72, 1.6], [0.1, 0.7, 1.7], 40, n, { kabur: 20 })],
  ["tanggaku", M["u1"] - 5, (n) => k([1.5, 0.95, 4.0], [1.4, 0.92, 3.8], [0.15, 0.62, 1.95], [0.15, 0.64, 1.95], 36, n, { kabur: 40 })],
  ["sita", M["k7"] - 4, (n) => k([0.5, 1.4, 3.6], [0.6, 1.4, 3.4], [1.3, 1.3, 1.1], [1.3, 1.3, 1.1], 34, n, { kabur: 45 })],
  ["akhir", M["n9"] - 5, (n) => k([0.2, 1.75, 7.0], [0.2, 1.65, 6.5], [0.22, 0.95, 1.2], [0.22, 0.95, 1.2], 42, n)],
]); })();
export const cerita = () => C;
export function shotDi(f: number): Adegan { return C.reduce((a, s) => (s.mulai <= f ? s : a), C[0]); }
