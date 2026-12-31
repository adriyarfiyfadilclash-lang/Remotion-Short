// "Ibu Kos Ini Menjebol Jendela Kamar": satu malam di kos tiga kamar. Dinding depan di z = 0; kamar tujuh di belakangnya, bisa dimasuki kamera.
import { Adegan, BARING, buatPanggung, campur, campurPose, campurV, DUDUK, Gaya, halus, jepit, kamera, kejut, kunciA, naikTurun, Orang3, orangPose, Peran, susunAdegan, TEGAK } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import { DIMAS, MIRNA, RINA, RIZKI } from "./stik3d/pemeran";
import bicara from "./kosBicara.json";
import kata from "./kosKata.json";
import naskah from "./kosNaskah.json";

export const JENDELA = { x: 0.45, y: 1.42, l: 1.1, t: 1.0 }, PINTU = -0.8;
const P = buatPanggung(naskah, bicara, kata, [["r1", 8], ["n1", 6], ["n2", 10], ["m1", 8], ["z1", 8], ["n3", 12], ["m2", 8], ["n4", 10], ["m3", 6], ["n5", 20], ["z2", 48], ["n6", 8], ["n7", 9], ["n8", 9], ["d1", 14], ["m4", 9], ["r2", 9], ["m5", 5], ["n9", 10]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 26;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
/** Kaca pecah di sela "Minggir semuanya" dan narasi. */
export const PECAH = E("m3") + 9;
/** Pukulan pada pembuka (rekaman Rina) dan pukulan terakhir. */
export const PUKUL = [M["r1"] + 14, M["r1"] + 38, M["r1"] + 62, M["r1"] + 86, M["n1"] + 10, M["n1"] + 36, PECAH].filter((f) => f < E("n1") - 4 || f === PECAH);
export const retak = (f: number) => (f >= M["n2"] - 4 && f < PECAH ? 0 : PUKUL.filter((p) => p <= f && p < PECAH).length);
export const pecah = (f: number) => f >= PECAH;
/** Waktu cerita: pembuka memperlihatkan kejadian yang sama dengan babak menjebol, lalu mundur ke awal malam. */
export const bukaan = (f: number) => f < M["n2"] - 4;
const SERET = K("n5", 13), TIBA = E("n5") + 36, KEN = M["z2"] - 4, RAIH = K("n5", 5);
export const pintuBuka = (f: number) => halus((f - K("n5", 10)) / 14) * (f > PECAH ? 1 : 0);
export const CEK = [M["n6"], E("n8")] as const, REKA = K("n7", 11);

const L = { cam: () => [0.6, 1.4, 6] as V3, pintu: () => [PINTU, 1.3, 0] as V3, jendela: () => [JENDELA.x, 1.3, 0] as V3, dimas: () => [-0.45, 0.4, 3.0] as V3, mirna: () => [-0.3, 1.45, 1] as V3, lampu: () => [-1.8, 2.5, 1.0] as V3, keran: () => [0.7, 0.75, 1.5] as V3 };
const ayunPukul = (f: number) => { let v = 0; for (const p of PUKUL) { const x = f - p; if (x > -12 && x <= 0) v = Math.max(v, Math.sin(jepit((x + 12) / 8) * Math.PI * 0.5) * (1 - halus((x + 3) / 3))); } return v; };
const kena = (f: number) => PUKUL.reduce((v, p) => Math.max(v, f >= p - 1 && f < p + 7 ? 1 - halus((f - p) / 7) : 0), 0);
const S = 0.62;
/** Mirna di depan jendela atau pintu; tangan kanan memegang ulekan. */
const PERAN: Record<string, Peran> = {
  mirna: { rupa: MIRNA, benih: 17,
    jalan: [{ dari: [1.36, 0.78], ke: [1.35, 0.78], mulai: -20, selesai: -10, langkah: 1 }, { dari: [-3.6, 1.05], ke: [-0.75, 1.05], mulai: M["n2"] + 2, selesai: K("n2", 12), langkah: 7, sejak: M["n2"] - 4 }, { dari: [-1.52, 0.75], ke: [-1.5, 0.75], mulai: -20, selesai: -10, langkah: 1, sejak: M["m1"] - 5 }, { dari: [-1.5, 0.75], ke: [1.36, 0.86], mulai: M["n4"] - 2, selesai: K("n4", 7), langkah: 8 }, { dari: [0.12, 0.5], ke: [0.12, 0.51], mulai: -20, selesai: -10, langkah: 1, sejak: RAIH - 5 }, { dari: [-0.75, 1.3], ke: [-0.62, 3.75], mulai: SERET, selesai: TIBA, langkah: 6, mundur: true, sejak: SERET - 4 }, { dari: [0.5, 2.45], ke: [0.49, 2.45], mulai: -20, selesai: -10, langkah: 1, sejak: KEN }, { dari: [-3.2, 1.3], ke: [-3.2, 1.29], mulai: -20, selesai: -10, langkah: 1, sejak: M["n8"] - 4 }, { dari: [0.55, 2.35], ke: [0.55, 2.36], mulai: -20, selesai: -10, langkah: 1, sejak: M["d1"] - 30 }, { dari: [2.5, 1.6], ke: [1.65, 2.35], mulai: M["r2"], selesai: K("r2", 5), langkah: 3, sejak: M["r2"] - 5 }, { dari: [1.2, 2.7], ke: [1.2, 2.71], mulai: -20, selesai: -10, langkah: 1, sejak: M["n9"] - 5 }],
    hadap: [[0, [0.35, 0]], [M["n2"] - 4, [3, 1.15]], [K("n2", 12) + 4, [0.2, 3.2]], [M["m1"] - 1, [PINTU, 0]], [M["n4"] - 6, [2.6, 0.9]], [K("n4", 7) + 3, [0.35, 0]], [M["m3"] - 2, [0.6, 1.6]], [PECAH - 13, [0.35, 0]], [RAIH - 11, [0.1, -2]], [SERET - 6, [-0.8, -3]], [KEN, [-0.4, 3.1]], [M["n8"] - 22, [-3.1, 6]], [M["d1"] - 16, [-0.4, 3.3]], [M["r2"] - 8, [1.0, 6]], [M["n9"], [0.9, 6]]],
    lihat: [[0, L.jendela], [M["n2"] - 4, () => [2, 1.3, 1.2]], [K("n2", 6), () => [-2.2, 0.95, 1.7]], [K("n2", 8), L.lampu], [K("n2", 10), L.keran], [K("n2", 12) + 6, () => [1.6, 1.3, 3]], [M["m1"] - 5, L.pintu], [M["n4"] + 4, L.jendela], [K("n4", 12), () => [0.4, 0.2, -0.8]], [M["m3"] - 2, () => [1.9, 1.3, 2.6]], [PECAH - 16, L.jendela], [RAIH - 8, () => [-0.4, 0.8, -0.3]], [SERET - 6, () => [-0.7, 0.3, 1.8]], [KEN, L.dimas], [M["n8"] - 20, () => [-2.5, 1.7, 0]], [K("n8", 9), L.cam], [M["d1"] - 16, L.dimas], [M["m4"] + 20, L.cam], [M["r2"], () => [1.1, 1.3, 3.2]], [M["n9"] + 4, L.cam]],
    gaya: (f, { bahu, g }) => {
      const b = bahu(1), a = ayunPukul(f), h = kena(f), buka = bukaan(f) || (f > M["m3"] - 6 && f < RAIH - 2), D: V3 = [0.5, 0.62, 0.14], D0: V3 = [-0.5, 0.62, 0.14];
      const catat = naikTurun(f, M["n2"] + 6, K("n2", 7) + 6, 8, 8), lampu = naikTurun(f, K("n2", 8), K("n2", 9) + 6, 6, 7), keran = naikTurun(f, K("n2", 10), K("n2", 12), 6, 8), pinggang = naikTurun(f, K("n2", 12) + 8, M["m1"] - 7, 6, 6) + naikTurun(f, M["d1"] - 10, M["m4"] - 4, 8, 8) + naikTurun(f, M["m5"] - 6, TOTAL, 8, 8);
      if (buka) { const siap: V3 = [b[0] + 0.06, 1.12, 0.32], atas: V3 = [b[0] + 0.1, 1.62, -0.06], kc: V3 = [b[0] - 0.12, 1.36, 0.58]; let t = campurV(siap, atas, a); t = campurV(t, kc, h); return { tangan: [[-0.34, 1.0, 0.42], t], genggam: [null, [0.2, 1, 0.3]], alis: -1, senyum: -0.6, condong: [-0.08 * a + 0.2 * h, -0.2 * a + 0.12 * h, 0], siku: [[-0.8, -0.5, 0], [0.9, -0.2, -0.3]] }; }
      if (f >= RAIH - 2 && f < SERET - 6) { const m = halus((f - RAIH) / 10) * (1 - halus((f - K("n5", 10)) / 8)); return { pegang: [m > 0.05 ? campurV([-0.5, 0.9, 0.7], [-0.4, 0.98, -0.02], m) : null, null], tangan: [D0, D], alis: -0.3, senyum: -0.4, condong: [0.12 * m, 0.1 * m, 0.16 * m] }; }
      if (f >= SERET - 6 && f < KEN) { const q = 1 - halus((f - TIBA - 6) / 14), z = g.pos[1]; return { pegang: q > 0.5 ? [[g.pos[0] + 0.24, 0.42, z - 0.5], [g.pos[0] - 0.24, 0.42, z - 0.5]] : [null, null], genggam: q > 0.5 ? [[0, 0, 1], [0, 0, 1]] : [null, null], tangan: [[-0.4, 0.7, 0.4], [0.4, 0.7, 0.4]], condong: [0.42 * q, 0, 0], pinggul: [0, -0.07 * q, -0.1 * q], alis: 0.6, senyum: -0.6 }; }
      const ketuk = f > M["m1"] - 8 && f < E("m1") + 6 ? Math.max(0, Math.sin((f - M["m1"]) / 2.4)) : 0, dorPintu = naikTurun(f, M["m1"] - 4, E("m1") + 2, 6, 8), simak = naikTurun(f, M["n3"] + 4, E("m2"), 8, 8), intip = naikTurun(f, K("n4", 9), E("n4"), 8, 8), tunjuk = naikTurun(f, K("n8", 14), E("n8"), 8, 8), tagih = naikTurun(f, M["m4"] - 2, E("m4") + 10, 7, 9);
      let kn: V3 = D, kr: V3 = D0; kr = campurV(kr, [-0.12, 0.98, 0.42], catat); kn = campurV(kn, [0.06 + 0.02 * Math.sin(f / 2), 1.04, 0.46], catat); kn = campurV(kn, [b[0] + 0.15, 1.5, 0.3], lampu); kn = campurV(kn, [b[0] + 0.25, 0.85, 0.42], keran);
      kn = campurV(kn, [b[0] - 0.16, 1.3, 0.38 + 0.14 * ketuk], dorPintu); kn = campurV(kn, [b[0] - 0.02, 1.38, 0.42], simak); kr = campurV(kr, [-0.3, 1.2, 0.42], Math.max(simak, intip)); kn = campurV(kn, [0.3, 1.3, 0.44], intip); kn = campurV(kn, [b[0] + 0.3, 1.35, -0.05], tunjuk); kn = campurV(kn, [b[0] + 0.02, 1.15 + 0.04 * Math.sin(f / 2.5), 0.45], tagih);
      const p = jepit(pinggang); kr = campurV(kr, [-0.4, 0.78, 0.1], p); kn = tagih > 0.1 ? kn : campurV(kn, [0.4, 0.78, 0.1], p);
      const marah = f < M["n3"] || (f > M["m5"] - 6 && f < M["n9"] + 10); return { tangan: [kr, kn], alis: marah ? -0.75 : f > M["d1"] - 16 ? 0.25 : 0.7, senyum: marah ? -0.5 : f > M["m4"] ? 0.35 : -0.35, angguk: [0.06 * simak, 0, 0.2 * simak], condong: [0.12 * simak + 0.16 * intip + 0.08 * dorPintu, 0, 0], siku: [[-1, -0.3, -0.2], [1, -0.3, -0.2]] };
    } },
  rina: { rupa: RINA, benih: 5,
    jalan: [{ dari: [2.05, 3.3], ke: [2.05, 3.31], mulai: -20, selesai: -10, langkah: 1 }, { dari: [1.75, 2.75], ke: [1.74, 2.75], mulai: -20, selesai: -10, langkah: 1, sejak: M["n1"] - 3 }, { dari: [1.75, 2.75], ke: [1.35, 2.95], mulai: -20, selesai: -10, langkah: 1, sejak: KEN }, { dari: [0.95, 3.3], ke: [0.95, 3.31], mulai: -20, selesai: -10, langkah: 1, sejak: M["r2"] - 5 }, { dari: [0.4, 2.95], ke: [0.4, 2.96], mulai: -20, selesai: -10, langkah: 1, sejak: M["n9"] - 5 }],
    hadap: [[0, [1.75, 6]], [M["n1"] - 3, [0.5, 0.4]], [M["z1"] - 8, [2.3, 2.5]], [M["n3"], [0.2, 0.6]], [TIBA + 4, [-0.4, 3.1]], [M["r2"] - 12, [0.9, 7]]],
    lihat: [[0, () => [1.8, 1.4, 5.6]], [K("r1", 4), () => [0.6, 1.4, 0.5]], [K("r1", 6), () => [1.8, 1.4, 5.6]], [M["n1"] - 12, L.mirna], [M["z1"], () => [2.5, 1.5, 2.4]], [M["n3"], L.mirna], [TIBA + 4, L.dimas], [M["r2"] - 12, () => [0.95, 1.4, 6]], [K("m5", 1), () => [1.65, 1.5, 2.35]], [M["n9"] + 10, L.cam]],
    gaya: (f, { bahu }) => { const swa = f < M["n1"] - 3 || (f >= M["r2"] - 5 && f < E("m5")), rekam = !swa && f < KEN && !(f > M["z1"] - 10 && f < M["n3"] - 4), sembunyi = halus((f - K("m5", 1)) / 9), b = bahu(1); return swa ? { tangan: [campurV([-0.34 + 0.05 * Math.sin(f / 5), 0.95, 0.36], [-0.25, 0.7, 0.3], sembunyi), campurV([b[0] + 0.14, 1.12, 0.46], [0.05, 0.62, -0.32], sembunyi)], genggam: [null, [0, 1, 0]], alis: 0.8, senyum: f < M["n1"] ? -0.2 : campur(0.7, -0.1, sembunyi), condong: [0, 0.08, 0] } : rekam ? { tangan: [[-0.12, 1.08, 0.46], [0.12, 1.08, 0.46]], genggam: [[0, 1, 0], [0, 1, 0]], alis: 0.6, senyum: -0.1 } : { tangan: [[-0.14, 0.95, 0.38], [0.14, 0.95, 0.38]], alis: 0.95, senyum: f > M["n9"] ? 0.6 : -0.5 }; } },
  rizki: { rupa: RIZKI, benih: 31,
    jalan: [{ dari: [2.35, 2.15], ke: [2.34, 2.15], mulai: -20, selesai: -10, langkah: 1 }, { dari: [-1.75, 2.75], ke: [-1.35, 3.0], mulai: -20, selesai: -10, langkah: 1, sejak: KEN }],
    hadap: [[0, [0.5, 0.4]], [M["z1"] - 8, [1.7, 3.6]], [M["n3"], [0.2, 0.6]], [M["z2"], [-0.5, 3.3]], [M["n9"], [-0.4, 6]]],
    lihat: [[0, L.mirna], [M["z1"], () => [1.75, 1.35, 2.75]], [M["n3"], L.mirna], [TIBA, L.dimas], [K("z2", 1), () => [0.5, 1.45, 2.45]], [M["d1"], L.dimas], [M["n9"] + 6, L.cam]],
    gaya: (f, { bahu }) => { const bisik = naikTurun(f, M["z1"], E("z1") + 4, 6, 8), tanya = naikTurun(f, M["z2"], E("z2") + 6, 6, 9), b = bahu(0); return { tangan: [campurV(campurV([-0.4, 0.72, 0.12], [-0.1, 1.42, 0.36], bisik), [b[0] - 0.12, 1.1, 0.46], tanya), campurV([0.4, 0.72, 0.12], [0.36, 1.05, 0.44], tanya)], alis: f < M["n3"] ? 0.1 : 0.9, senyum: f < M["n3"] ? 0.6 : f > M["n9"] ? 0.5 : -0.4, condong: [0.12 * bisik, 0, 0] }; } },
};
const A = P.buatOrang(PERAN);

/** Dimas: di kamar (reka ulang dan saat ditemukan), diseret, lalu duduk di halaman. */
const dimas = (f: number): [Gaya, [number, number], number, number, [number, number]] => {
  const B0 = BARING(DIMAS);
  if (f >= CEK[0] - 4 && f < M["n8"]) { const q = halus((f - K("n7", 14)) / 16), j = halus((f - K("n7", 20)) / 24), T = TEGAK(DIMAS), goyah: Gaya = { ...T, tangan: [[-0.14, 1.06, 0.36], T.tangan![1]], condong: [0.1 + 0.05 * Math.sin(f / 6), 0, 0.12 * Math.sin(f / 8)], angguk: [0.24, 0, 0.14 * Math.sin(f / 8)], alis: 0.9, senyum: -0.6 }; return [{ ...campurPose(campurPose(T, goyah, q), { ...B0, angguk: [0.05, 0.1, 0] }, j), alis: 0.6, senyum: campur(0.2, -0.4, q) }, [campur(0.35, 0.8, j), campur(-1.5, -1.55, j)], campur(0.35, -0.9, j), Math.max(0.35 * q, j), [0, -0.3]]; }
  if (f < SERET - 4) return [{ ...B0, angguk: [0.05, 0.25, 0] }, [0.8, -1.55], -0.9, 1, [0, 0]];
  if (f < KEN) { const m = A.orang("mirna", f), z = m.pos[2] - 0.98; return [{ ...B0, tangan: [[-0.62, 0.05, -0.34], [0.62, 0.05, -0.34]], angguk: [0.3, 0, 0.05 * Math.sin(f / 5)] }, [m.pos[0], z], Math.PI + 0.0, 1, [0, 0]]; }
  const bangun = M["d1"] - 34, t = halus((f - bangun) / 26), D = DUDUK(DIMAS, 0.05); return [{ ...campurPose({ ...B0 }, { ...D, tangan: [[-0.2, 0.42, 0.3], [0.2, 0.42, 0.3]] }, t), alis: 0.8, senyum: f > M["r2"] ? 0.5 : -0.2, angguk: [0, 0, 0] }, [-0.45, 3.0], campur(0.9, 0.35, t), 1 - halus((f - bangun + 14) / 10), f < M["m4"] ? [0.5, 0.35] : [0.3, 0.1]];
};
export const tempat = (f: number): "luar" | "dalam" => (shotDi(f).id.startsWith("d-") ? "dalam" : "luar");
export const orang = (f: number): Orang3[] => (shotDi(f).id === "celah" ? semua(f).filter((o) => o.id === "dimas") : semua(f));
const semua = (f: number): Orang3[] => {
  const [g, p, a, tutup, mata] = dimas(f), D = orangPose(P, bicara as Record<string, number[]>, "dimas", DIMAS, g, p, a, f, { pejam: tutup, mata });
  if (tempat(f) === "dalam") return shotDi(f).id === "d-pemanas" ? [] : [D];
  const luar = f > M["n4"] - 4;
  if (f >= M["n8"] - 6 && f < M["d1"] - 30) return [A.orang("mirna", f)];
  return [A.orang("mirna", f), ...(f >= M["n2"] - 4 && f < M["m1"] - 5 ? [] : [A.orang("rina", f), A.orang("rizki", f)]), ...(luar ? [D] : [])];
};
/** Benda di tangan: apa yang dipegang Bu Mirna dan Rina. */
export const bawaan = (f: number) => ({ ulekan: bukaan(f) || (f > M["m3"] - 10 && f < RAIH - 2), buku: f >= M["n2"] - 4 && f < M["m1"] - 5, hp: shotDi(f).id !== "rekam" && shotDi(f).id !== "ralat" && ((f < KEN && !(f > M["z1"] - 10 && f < M["n3"] - 4)) || f >= M["r2"] - 5) });
/** Karbon monoksida memenuhi kamar dari pemanas. */
export const co = (f: number) => (f < M["n6"] - 4 ? 0.7 : 0.25 * halus((f - K("n6", 8)) / 40) + 0.75 * halus((f - M["n7"]) / 90));
export const api = (f: number) => (f < M["n8"] ? 1 : 0);

const C: Adegan[] = (() => { const k = kamera; return susunAdegan(TOTAL, [
  ["rekam", 0, (n) => k([1.7, 1.45, 5.5], [1.65, 1.47, 5.2], [1.72, 1.22, 3.0], [1.7, 1.24, 3.0], 46, n, { kabur: 14, goyang: (g) => 0.02 * Math.sin(g / 3.1) * Math.sin(g / 7) })],
  ["pukul", M["n1"] - 3, (n) => k([-1.0, 1.65, 2.8], [-0.85, 1.6, 2.5], [1.18, 1.18, 0.5], [1.2, 1.2, 0.5], 46, n, { kabur: 25, goyang: (g) => 0.02 * PUKUL.reduce((v, p) => v + kejut(g + M["n1"] - 3, p), 0) })],
  ["ronda", M["n2"] - 4, (n) => k([-0.6, 1.55, 5.6], [0.0, 1.5, 4.9], [-1.9, 1.25, 0.8], [-1.0, 1.25, 0.8], 40, n, { kabur: 12 })],
  ["galak", K("n2", 12) + 2, (n) => k([0.1, 1.35, 3.1], [-0.1, 1.38, 2.75], [-0.72, 1.3, 1.0], [-0.72, 1.32, 1.0], 38, n, { kabur: 40 })],
  ["gedor", M["m1"] - 5, (n) => k([1.35, 1.55, 1.5], [1.1, 1.5, 1.35], [-1.3, 1.28, 0.6], [-1.3, 1.3, 0.6], 40, n, { kabur: 35, goyang: (g) => 0.008 * Math.sin(g / 2.4) })],
  ["gosip", M["z1"] - 4, (n) => k([1.2, 1.5, 5.3], [1.35, 1.48, 4.9], [2.05, 1.2, 2.4], [2.05, 1.22, 2.4], 40, n, { kabur: 30 })],
  ["simak", M["n3"] - 4, (n) => k([1.2, 1.5, 1.6], [0.7, 1.45, 1.35], [-1.25, 1.3, 0.6], [-1.3, 1.34, 0.6], 38, n, { kabur: 40 })],
  ["intip", M["n4"] - 4, (n) => k([-0.1, 1.6, 3.9], [-0.7, 1.55, 3.0], [-1.0, 1.15, 0.7], [1.25, 1.2, 0.7], 42, n, { kabur: 25 })],
  ["celah", K("n4", 11), (n) => k([0.62, 1.52, 1.35], [0.5, 1.5, 0.75], [0.44, 0.95, -0.4], [0.42, 0.45, -1.0], 42, n)],
  ["minggir", M["m3"] - 5, (n) => k([0.75, 1.5, 3.1], [0.8, 1.46, 2.9], [1.3, 1.28, 0.75], [1.3, 1.3, 0.75], 40, n, { kabur: 35 })],
  ["jebol", PECAH - 13, (n) => k([-1.0, 1.6, 2.7], [-0.8, 1.54, 2.4], [1.15, 1.22, 0.45], [1.08, 1.22, 0.4], 46, n, { kabur: 15, goyang: (g) => 0.05 * kejut(g, 13) })],
  ["raih", RAIH - 5, (n) => k([-0.35, 1.5, -1.95], [-0.45, 1.42, -1.7], [0.0, 1.25, 0.2], [-0.1, 1.2, 0.2], 48, n, { kabur: 8 })],
  ["seret", SERET - 4, (n) => k([3.1, 1.7, 4.0], [2.9, 1.6, 5.0], [-0.6, 0.72, 1.7], [-0.45, 0.72, 2.9], 42, n, { kabur: 12 })],
  ["kenapa", M["z2"] - 4, (n) => k([0.4, 1.5, 5.6], [0.25, 1.46, 5.2], [-1.0, 1.05, 3.0], [-1.0, 1.05, 3.0], 40, n, { kabur: 25 })],
  ["d-pemanas", M["n6"] - 4, (n) => k([-0.75, 1.35, -0.45], [0.35, 1.5, -1.5], [0.75, 1.35, -2.8], [0.9, 1.6, -2.8], 52, n, { kabur: 6 })],
  ["d-gas", M["n7"] - 4, (n) => k([-1.0, 1.75, -0.2], [-0.85, 1.6, -0.25], [0.5, 1.2, -2.3], [0.4, 1.0, -2.0], 62, n)],
  ["d-kantuk", REKA, (n) => k([-0.95, 1.5, 0.25], [-0.75, 1.3, 0.2], [0.35, 0.85, -1.6], [0.6, 0.4, -1.6], 50, n)],
  ["saran", M["n8"] - 4, (n) => k([-2.2, 1.6, 5.0], [-2.3, 1.55, 4.6], [-2.6, 1.32, 0.8], [-2.6, 1.36, 0.8], 42, n, { kabur: 10 })],
  ["sadar", M["d1"] - 30, (n) => k([0.3, 1.15, 5.6], [0.25, 1.1, 5.25], [-0.2, 0.78, 2.9], [-0.15, 0.82, 2.9], 45, n, { kabur: 25 })],
  ["tagihan", M["m4"] - 4, (n) => k([-0.2, 1.4, 4.9], [-0.1, 1.42, 4.6], [0.5, 1.3, 2.4], [0.5, 1.32, 2.4], 36, n, { kabur: 40 })],
  ["ralat", M["r2"] - 5, (n) => k([1.05, 1.42, 5.6], [1.05, 1.42, 5.3], [1.15, 1.22, 3.0], [1.2, 1.24, 3.0], 42, n, { kabur: 18, goyang: (g) => 0.012 * Math.sin(g / 3.1) * Math.sin(g / 7) })],
  ["akhir", M["n9"] - 5, (n) => k([0.1, 1.65, 10.9], [0.05, 1.6, 10.2], [-0.1, 1.3, 2.8], [-0.1, 1.3, 2.8], 41, n)],
]); })();
export const cerita = () => C;
export function shotDi(f: number): Adegan { return C.reduce((a, s) => (s.mulai <= f ? s : a), C[0]); }
void kunciA;
