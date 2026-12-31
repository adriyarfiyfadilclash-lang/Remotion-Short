// "Satpam Ini Memecahkan Kaca Mobil Tamu": satu siang di parkiran. Mobil di titik nol, moncong ke +x, sisi yang menghadap kamera +z.
import { Adegan, BARING, buatPanggung, campur, campurPose, campurV, DUDUK, Gaya, halus, jepit, JONGKOK, kamera, kejut, naikTurun, Orang3, orangPose, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { BIMA, BOS, SINTA, TIKA } from "./stik3d/pemeran";
import bicara from "./satpamBicara.json";
import kata from "./satpamKata.json";
import naskah from "./satpamNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 16], ["s1", 6], ["n2", 10], ["s2", 10], ["b1", 5], ["s3", 4], ["n3", 9], ["n4", 14], ["b2", 14], ["o1", 7], ["n5", 12], ["b3", 14], ["n6", 26], ["s4", 9], ["n7", 9], ["n8", 9], ["a1", 16], ["s5", 9], ["o2", 12], ["b4", 1], ["o3", 9], ["n9", 11]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 26;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
/** Pukulan pertama membuka video; yang kedua kejadian yang sama, sampai di babaknya. */
export const PECAH = [12, E("b3") + 9] as const;
const MUNDUR = M["n2"] - 5;
export const pecah = (f: number) => (f < MUNDUR ? (f - PECAH[0]) / 30 : f >= PECAH[1] ? (f - PECAH[1]) / 30 : -1);
/** Tika mengetuk kaca dari dalam sampai kehabisan tenaga. */
export const KETUK = (() => { const h: number[] = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) h.push(M["n4"] + 26 + i * 44 + k * 9); for (let k = 0; k < 3; k++) h.push(M["b2"] + 14 + k * 13); return h.filter((f) => f < M["n5"] + 6); })();
const KELUAR = M["s4"] - 5, TEDUH: [number, number] = [3.1, 2.0], SADAR = M["a1"] - 26;
export const TUTUP = { KELUAR, MUNDUR, SADAR };

const L = { cam: () => [0.6, 1.4, 6] as V3, kaca: () => [0.4, 1.15, 0.8] as V3, belakang: () => [-0.7, 1.1, 0.3] as V3, bima: () => [0.6, 1.45, 1.5] as V3, tika: () => [TEDUH[0], 0.5, TEDUH[1]] as V3, sinta: () => [2.4, 1.3, 1.8] as V3 };
const pukul = (f: number) => { let a = 0, h = 0; for (const p of PECAH) { const x = f - p; if (x > -16 && x <= 0) a = Math.max(a, Math.sin(jepit((x + 16) / 11) * Math.PI * 0.5) * (1 - halus((x + 3) / 3))); if (x >= -1 && x < 14) h = Math.max(h, 1 - halus((x - 3) / 11)); } return [a, h]; };
const PERAN: Record<string, Peran> = {
  bima: { rupa: BIMA, benih: 19,
    jalan: [{ dari: [0.42, 1.5], ke: [0.42, 1.49], mulai: -20, selesai: -10, langkah: 1 }, { dari: [1.15, 1.75], ke: [1.15, 1.74], mulai: -20, selesai: -10, langkah: 1, sejak: MUNDUR }, { dari: [1.15, 1.75], ke: [-0.2, 1.42], mulai: K("n4", 3), selesai: K("n4", 6), langkah: 4 }, { dari: [-0.2, 1.42], ke: [0.42, 1.49], mulai: M["n5"] + 6, selesai: M["b3"] - 12, langkah: 3 }, { dari: [2.35, 1.95], ke: [2.35, 1.94], mulai: -20, selesai: -10, langkah: 1, sejak: KELUAR }, { dari: [0.5, 2.5], ke: [0.5, 2.51], mulai: -20, selesai: -10, langkah: 1, sejak: M["o2"] - 5 }],
    hadap: [[0, [0.35, 0]], [PECAH[0] + 34, [1.9, 2.4]], [MUNDUR - 8, [2.8, -0.5]], [M["b1"] - 4, [2.4, 1.0]], [M["n3"] + 4, [1.0, 6]], [K("n4", 6), [-0.7, 0]], [M["o1"] - 2, [-2.0, 2.2]], [M["n5"] + 2, [0.35, 0]], [PECAH[1] + 30, [0.1, 0.4]], [M["o2"] - 12, [-0.6, 3.0]], [M["n9"], [0.7, 7]]],
    lihat: [[0, L.kaca], [PECAH[0] + 34, L.sinta], [MUNDUR - 8, () => [2.6, 1.3, -1.2]], [K("b1", 1), L.kaca], [K("b1", 3), () => [2.6, 1.3, -1.2]], [M["n3"] + 4, L.cam], [K("n4", 3), L.belakang], [K("n4", 6), L.belakang], [M["o1"] - 2, () => [-3.2, 1.6, -3.4]], [M["n5"], L.belakang], [M["b3"] - 14, L.kaca], [PECAH[1] + 30, L.belakang], [KELUAR - 10, L.tika], [M["s4"] + 4, () => [3.9, 1.4, 2.6]], [K("s4", 4), L.tika], [M["o2"] - 12, () => [-0.6, 1.5, 2.8]], [M["n9"] + 8, L.cam]],
    gaya: (f, { bahu }) => {
      const [a, h] = pukul(f), siap = f < PECAH[0] + 30 || (f > M["b3"] - 14 && f < PECAH[1] + 26), b = bahu(1), D: V3 = [0.44, 0.7, 0.12], D0: V3 = [-0.44, 0.7, 0.12];
      if (siap) { let t = campurV([b[0] + 0.05, 1.12, 0.34], [b[0] + 0.1, 1.58, -0.04], a); t = campurV(t, [b[0] - 0.14, 1.16, 0.5], h); return { tangan: [campurV([-0.4, 0.98, 0.3], [-0.3, 1.34, 0.42], a), t], genggam: [null, [0.2, 0.8, 0.6]], alis: f < 60 || f > K("b3", 2) ? -0.7 : 0.7, senyum: -0.5, condong: [-0.1 * a + 0.22 * h, -0.22 * a + 0.16 * h, 0], siku: [[-0.8, -0.5, 0], [0.9, -0.2, -0.3]] }; }
      const bela = f > PECAH[0] + 28 && f < MUNDUR - 4 ? halus((f - PECAH[0] - 30) / 8) : 0, panggil = naikTurun(f, M["b1"] - 3, E("b1") + 8, 6, 9), garuk = naikTurun(f, M["n3"] + 8, K("n4", 2), 8, 8), intip = naikTurun(f, K("n4", 6), M["o1"] - 4, 8, 8) + naikTurun(f, M["n5"] + 2, M["n5"] + 14, 5, 5), ngadep = naikTurun(f, M["o2"] - 8, M["n9"] - 4, 8, 8), kipas = f >= KELUAR && f < M["o2"] - 6 ? 1 : 0;
      let kn = D, kr = D0; kn = campurV(kn, [0.3, 1.24, 0.42], bela); kr = campurV(kr, [-0.3, 1.24, 0.42], bela); kn = campurV(kn, [b[0] + 0.2, 1.22, 0.42], panggil); kn = campurV(kn, [0.36, 1.78 + 0.02 * Math.sin(f / 2), 0.1], garuk); kn = campurV(kn, [0.22, 1.42, 0.42], jepit(intip)); kr = campurV(kr, [-0.22, 1.42, 0.42], jepit(intip)); kn = campurV(kn, [0.12, 1.02, 0.42], ngadep); kr = campurV(kr, [-0.12, 1.02, 0.42], ngadep);
      if (kipas) { const J = JONGKOK(BIMA, 0.7); return { kaki: J.kaki, tekukKaki: J.tekukKaki, pinggul: J.pinggul, condong: [0.3, 0, 0], tangan: [[-0.2, 0.5, 0.45], [0.26, 0.62 + 0.05 * Math.sin(f / 2.2), 0.5]], genggam: [null, [0, 1, 0]], alis: 0.9, senyum: f > SADAR + 14 ? 0.6 : -0.4 }; }
      return { tangan: [kr, kn], alis: bela ? 0.9 : panggil > 0.3 ? 0.8 : jepit(intip) > 0.4 ? 0.5 : ngadep > 0.4 ? (f > K("o3", 2) ? 0.5 : 0.95) : 0.35, senyum: f > K("o3", 3) ? 0.9 : ngadep > 0.4 || f > M["n5"] ? -0.5 : 0.1, condong: [0.2 * jepit(intip) - 0.05 * bela, 0, 0], siku: [[-1, -0.3, -0.1], [1, -0.3, -0.1]] };
    } },
  sinta: { rupa: SINTA, benih: 43,
    jalan: [{ dari: [3.9, 2.6], ke: [1.9, 1.45], mulai: E("n1") - 26, selesai: M["s1"] + 4, langkah: 4 }, { dari: [1.7, 1.0], ke: [3.0, -2.6], mulai: M["n2"] + 30, selesai: M["b1"] + 6, langkah: 8, sejak: MUNDUR }, { dari: [3.3, -3.0], ke: [3.9, -6.4], mulai: M["n3"], selesai: E("n3"), langkah: 7, sejak: M["n3"] - 5 }, { dari: [3.95, 2.45], ke: [3.95, 2.44], mulai: -20, selesai: -10, langkah: 1, sejak: KELUAR }, { dari: [-1.35, 2.75], ke: [-1.35, 2.74], mulai: -20, selesai: -10, langkah: 1, sejak: M["o2"] - 5 }, { dari: [1.25, 2.7], ke: [1.25, 2.71], mulai: -20, selesai: -10, langkah: 1, sejak: M["n9"] - 5 }],
    hadap: [[0, [0.4, 1.9]], [MUNDUR - 8, [3.0, -2.6]], [M["s3"] - 3, [1.6, 2.6]], [M["n3"] - 12, [3.9, -7]], [KELUAR - 12, [3.0, 3.2]], [M["n9"] - 14, [0.8, 7]]],
    lihat: [[0, L.kaca], [K("s1", 1), L.bima], [MUNDUR - 8, () => [2.6, 1.2, -1]], [M["s3"] - 5, () => [1.15, 1.45, 1.75]], [M["n3"] - 12, () => [3.9, 1.3, -6]], [KELUAR - 10, L.tika], [K("s4", 5), () => [2.4, 1.0, 1.9]], [M["n7"], L.tika], [M["n9"] + 3, L.cam]],
    gaya: (f, { bahu }) => { const amuk = f < MUNDUR ? 1 : 0, telp = f >= MUNDUR && f < M["n3"] + 200 && f < KELUAR ? 1 : 0, usir = naikTurun(f, M["s3"], E("s3") + 6, 6, 8), sesal = halus((f - K("s4", 5)) / 14), b = bahu(1); if (f >= KELUAR && f < M["o2"] - 5) { const t = halus((f - M["a1"] + 34) / 22), J = JONGKOK(SINTA, 0.62 * t); return { kaki: J.kaki, tekukKaki: J.tekukKaki!.map((v) => v * t) as [number, number], pinggul: J.pinggul, condong: [0.08 + 0.02 * t, 0, 0], tangan: [campurV([-0.4, 0.72, 0.2], [-0.16, 1.12 - 0.2 * t, 0.4], sesal), campurV([b[0] + 0.02, 1.0, 0.46], [0.16, 1.12 - 0.42 * t, 0.42 + 0.05 * t], sesal)], alis: 0.95, senyum: f > M["s5"] ? 0.35 : -0.6 }; }
      return { tangan: [amuk ? [-0.42, 0.95 + 0.05 * Math.sin(f / 3), 0.32] : [-0.42, 0.72, 0.14], amuk ? [b[0] + 0.24, 1.02 + 0.04 * Math.sin(f / 2.5), 0.4] : telp ? campurV([0.36, 1.26, 0.14], [b[0] + 0.3, 1.2 + 0.05 * Math.sin(f / 2.4), 0.26], usir) : [0.4, 0.78, 0.2]], genggam: [null, telp && usir < 0.5 ? [0, 1, 0] : null], siku: [[-0.9, -0.4, -0.2], [1, -0.5, 0.1]], alis: amuk ? -0.95 : telp ? (usir > 0.3 ? -0.5 : 0.1) : 0.6, senyum: amuk ? -0.7 : telp ? 0.15 : 0.6, condong: [0.12 * amuk, 0, 0] }; } },
  bos: { rupa: BOS, benih: 27,
    jalan: [{ dari: [-3.3, -3.6], ke: [-3.3, -3.59], mulai: -20, selesai: -10, langkah: 1 }, { dari: [-1.35, 2.7], ke: [-0.68, 2.75], mulai: M["o2"] - 24, selesai: M["o2"] + 6, langkah: 3, sejak: M["o2"] - 5 }],
    hadap: [[0, [-0.6, 1.4]], [M["o2"] - 12, [0.6, 3.7]], [M["n9"], [-0.4, 7]]], lihat: [[0, () => [-0.55, 1.45, 1.4]], [M["o2"] - 12, () => [0.5, 1.45, 2.5]], [M["n9"] + 5, L.cam]],
    gaya: (f, { bahu }) => { const tunjuk = naikTurun(f, M["o1"], E("o1") + 8, 6, 8), tepuk = halus((f - K("o3", 2)) / 10) * (1 - halus((f - M["n9"] + 8) / 10)), b = bahu(1); return { tangan: [campurV([-0.44, 0.78, 0.16], [bahu(0)[0] - 0.1, 1.24, 0.4], tunjuk), campurV(campurV([0.44, 0.78, 0.16], [b[0] + 0.06, 1.3 + 0.05 * Math.sin(f / 2.5), 0.44], tunjuk), [b[0] + 0.02, 1.16 + 0.03 * Math.sin(f / 3), 0.55], tepuk)], alis: f < M["n6"] ? -0.9 : f < K("o3", 2) ? -0.45 : 0.4, senyum: f < K("o3", 2) ? -0.5 : 0.7, condong: [0.08 * tunjuk, 0, 0] }; } },
};
const A = P.buatOrang(PERAN);
/** Tika: di kursi belakang sisi jauh, lalu di tempat teduh. Tinggi dudukan jok 1,04 m. */
const tika = (f: number): Orang3 => {
  const D = DUDUK(TIKA, 0.1), r = TIKA.r, KB = bicara as Record<string, number[]>;
  if (f < KELUAR) {
    const lemas = f < MUNDUR ? 1 : halus((f - M["n5"] + 16) / 30), dekat = KETUK.reduce((v, t) => Math.max(v, 1 - halus((Math.abs(f - t) - 7) / 9)), 0) * (1 - lemas), k = KETUK.reduce((v, t) => v + kejut(f, t - 2), 0), z = campur(-0.36, 0.34, dekat);
    const G: Gaya = { ...campurPose({ ...D, tangan: [[-0.3, 0.42, 0.2], [0.3, 0.42, 0.2]] }, { ...DUDUK(TIKA, 0.34), angguk: [0.36, 0, 0.42] }, lemas), y: campur(0.4, 0.7, halus((f - M["n4"] - 6) / 22)), alis: 0.95, senyum: -0.5, angguk: campurV([0, 0, 0], [0.36, 0, 0.42], lemas) };
    if (dekat > 0.01) G.tangan = [campurV(G.tangan![0], [-0.24, 0.6, 0.38], dekat), campurV(G.tangan![1], [0.16, 0.66, 0.36 + 0.09 * k], dekat)];
    return orangPose(P, KB, "anak", TIKA, G, [-0.72, z], campur(campur(1.45, 0.25, dekat), 0.5, lemas), f, { pejam: lemas > 0.6 ? 1 : 0.3 * lemas });
  }
  const s = halus((f - SADAR) / 26), B = { ...BARING(TIKA), angguk: [0.1, 0.35, 0] as V3 };
  return orangPose(P, KB, "anak", TIKA, { ...campurPose(B, { ...DUDUK(TIKA, 0.04), tangan: [[-0.3, 0.1 * r, 0.12], [0.3, 0.1 * r, 0.12]] }, s), alis: 0.7, senyum: f > M["s5"] + 10 ? 0.8 : -0.1, angguk: [0, f >= M["s5"] - 4 ? 0.6 : campur(0.35, -0.6 * halus((f - M["a1"] + 6) / 12), s), 0] }, f < M["o2"] - 5 ? TEDUH : [1.85, 3.05], f < M["o2"] - 5 ? 0.15 : -0.1, f, { pejam: 1 - halus((f - SADAR + 12) / 10), mata: f >= M["s5"] - 4 ? [0.5, 0.3] : [-0.4, 0.3] });
};
export const orang = (f: number): Orang3[] => {
  const id = shotDi(f).id, D = [A.orang("bima", f)], S = A.orang("sinta", f), B = A.orang("bos", f);
  if (id === "sudut-anak") return [tika(f), D[0]];
  if (f < MUNDUR) return [D[0], ...(f > E("n1") - 40 ? [S] : [])];
  if (f < M["n4"] - 5) return [D[0], S];
  if (f < KELUAR) return [D[0], tika(f), ...(f > M["o1"] - 8 ? [B] : [])];
  if (id === "suhu") return [];
  if (f < M["o2"] - 5) return [D[0], S, tika(f)];
  return [D[0], B, ...(f >= M["n9"] - 5 ? [S, tika(f)] : [])];
};
export const tongkat = (f: number) => f < PECAH[0] + 30 || (f > M["b3"] - 14 && f < PECAH[1] + 26);
export const kertas = (f: number) => f >= KELUAR && f < M["o2"] - 5;
export const telepon = (f: number) => f >= MUNDUR && f < M["n4"];
/** Suhu di dalam mobil (derajat C): 32 lalu naik sekitar 11 dalam sepuluh menit. */
export const suhu = (f: number) => 32 + 11 * halus((f - K("n7", 3)) / (K("n7", 15) - K("n7", 3)));

const C: Adegan[] = (() => { const k = kamera; return susunAdegan(TOTAL, [
  ["hantam", 0, (n) => k([-2.3, 1.6, 3.1], [-1.8, 1.55, 2.6], [0.2, 1.2, 1.1], [0.3, 1.22, 1.1], 42, n, { kabur: 10, goyang: (g) => 0.05 * kejut(g, PECAH[0]) })],
  ["amuk", M["s1"] - 4, (n) => k([-0.4, 1.5, 5.0], [-0.25, 1.46, 4.6], [1.2, 1.15, 1.5], [1.25, 1.17, 1.5], 42, n, { kabur: 25 })],
  ["mundur", MUNDUR, (n) => k([-3.6, 2.6, 6.6], [-2.6, 2.3, 6.2], [0.8, 0.95, 0.2], [1.0, 0.95, 0.0], 46, n)],
  ["sebentar", M["s2"] - 5, (n) => k([4.1, 1.5, -5.2], [4.0, 1.5, -5.5], [2.3, 1.15, -0.8], [2.7, 1.2, -1.8], 42, n, { kabur: 18 })],
  ["celah", M["b1"] - 3, (n) => k([3.2, 1.6, -0.5], [3.05, 1.56, -0.3], [1.1, 1.22, 1.75], [1.1, 1.24, 1.75], 42, n, { kabur: 20 })],
  ["sengaja", M["s3"] - 2, (n) => k([2.3, 1.45, 0.4], [2.4, 1.42, 0.1], [3.0, 1.25, -2.6], [3.0, 1.27, -2.6], 40, n, { kabur: 25 })],
  ["cuma", M["n3"] - 5, (n) => k([-1.6, 1.9, 5.8], [-1.0, 1.8, 5.4], [1.0, 1.0, 0.8], [1.05, 1.05, 0.9], 42, n)],
  ["dengar", M["n4"] - 5, (n) => k([-2.6, 1.5, 3.9], [-2.3, 1.4, 3.3], [-0.2, 1.1, 0.9], [-0.55, 1.15, 0.8], 42, n, { kabur: 12 })],
  ["sudut-anak", M["b2"] - 5, (n) => k([-0.3, 1.36, -0.68], [-0.33, 1.34, -0.64], [-0.4, 1.3, 1.0], [-0.38, 1.31, 1.0], 62, n, { kabur: 3 })],
  ["jangan", M["o1"] - 4, (n) => k([-2.3, 1.55, -0.9], [-2.45, 1.52, -1.2], [-3.2, 1.25, -3.6], [-3.2, 1.28, -3.6], 40, n, { kabur: 20 })],
  ["berhenti", M["n5"] - 5, (n) => k([-1.6, 1.4, 2.7], [-1.25, 1.3, 2.1], [-0.7, 1.12, 0.4], [-0.72, 1.14, 0.2], 40, n, { kabur: 8 })],
  ["pecat", M["b3"] - 8, (n) => k([3.0, 1.6, -0.45], [2.8, 1.56, -0.25], [0.45, 1.3, 1.45], [0.45, 1.32, 1.45], 42, n, { kabur: 25 })],
  ["pecahkan", PECAH[1] - 15, (n) => k([-1.0, 1.6, 3.3], [-0.6, 1.5, 2.6], [0.3, 1.18, 0.9], [0.25, 1.15, 0.8], 42, n, { kabur: 10, goyang: (g) => 0.05 * kejut(g, 15) })],
  ["lemas", K("n6", 0) - 3, (n) => k([-1.0, 1.45, 2.3], [-0.85, 1.38, 1.7], [-0.68, 1.16, -0.35], [-0.7, 1.15, -0.36], 40, n, { kabur: 4 })],
  ["sebentar2", KELUAR, (n) => k([2.0, 1.4, 5.6], [2.2, 1.35, 5.2], [3.4, 0.95, 2.1], [3.5, 0.98, 2.1], 42, n, { kabur: 20 })],
  ["suhu", M["n7"] - 5, (n) => k([-2.4, 1.7, 4.6], [-1.6, 1.5, 3.8], [-0.1, 0.8, 0], [-0.2, 0.9, 0], 44, n)],
  ["saran", M["n8"] - 5, (n) => k([3.3, 2.3, 8.0], [3.25, 2.1, 7.5], [3.12, 0.8, 2.1], [3.12, 0.8, 2.1], 40, n, { kabur: 10 })],
  ["nanti-marah", M["a1"] - 22, (n) => k([2.75, 0.95, 4.5], [2.85, 0.9, 4.2], [3.15, 0.62, 2.0], [3.15, 0.64, 2.0], 42, n, { kabur: 25 })],
  ["salah", M["s5"] - 4, (n) => k([2.6, 0.95, 4.7], [2.7, 0.9, 4.4], [3.66, 0.78, 2.2], [3.66, 0.8, 2.2], 42, n, { kabur: 30 })],
  ["mulai-besok", M["o2"] - 5, (n) => k([0.05, 1.5, 7.5], [0.0, 1.45, 6.9], [-0.1, 1.12, 2.6], [-0.1, 1.14, 2.6], 40, n, { kabur: 15 })],
  ["pelatih", M["o3"] - 4, (n) => k([0.9, 1.45, 5.2], [0.8, 1.42, 4.9], [-0.32, 1.22, 2.6], [-0.3, 1.24, 2.6], 44, n, { kabur: 25 })],
  ["akhir", M["n9"] - 5, (n) => k([0.55, 1.8, 11.6], [0.5, 1.7, 11.0], [0.5, 1.25, 2.6], [0.5, 1.25, 2.6], 41, n)],
]); })();
export const cerita = () => C;
export function shotDi(f: number): Adegan { return C.reduce((a, s) => (s.mulai <= f ? s : a), C[0]); }
