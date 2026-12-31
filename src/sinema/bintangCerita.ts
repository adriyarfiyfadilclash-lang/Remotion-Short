// "Paling Ramah, Malah Dapat Bintang Satu": rumah Kakek di x = 0 (genangan di depannya), pangkalan ojek di x = 20, jalan panjang mulai x = 40, rumah Bang Jali di x = 100.
import { Adegan, buatPanggung, campurPose, diam, DUDUK_KURSI, Gaya, gayaBiasa, halus, jln, kamera, naikTurun, Orang3, orangPose, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { V3 } from "../tokoh3d/tinta";
import type { Rupa } from "../tokoh3d/Tokoh3D";
import { bukaMuka, dudukkan, pembidik } from "./stik3d/bidik";
import { JOK, SETANG } from "./stik3d/ukuranMotor";
import { ANAK, JALI, JALI_HELM, KAKEK, MAMAT, PENUMPANG } from "./stik3d/pemeran3";
import bicara from "./bintangBicara.json";
import kata from "./bintangKata.json";
import naskah from "./bintangNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 6], ["j1", 8], ["k1", 9], ["n2", 34], ["j2", 26], ["n3", 14], ["m1", 14], ["j3", 9], ["m2", 9], ["n4", 26], ["j4", 12], ["p1", 26], ["n5", 18], ["j5", 26], ["n6", 13], ["k2", 22], ["j6", 24], ["k3", 13], ["j7", 18], ["k4", 14], ["n7", 18], ["k5", 40], ["j8", 38], ["k6", 12], ["j9", 24], ["k7", 12], ["n8", 14], ["k8", 34], ["j10", 24], ["n9", 52], ["k9", 44], ["j11", 34], ["n10", 26], ["j12", 22], ["k10", 40]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 54, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const PK = 20, JL = 40, RJ = 100;
export const PANGKALAN = E("k1") + 14, RAMAH = A0("n4"), SORE = A0("n5"), JEMPUT = A0("k2"), KAKEK2 = A0("n7"), MALAM2 = E("j10") + 26, PAGI = A0("j12");
export const tempat = (f: number): "kakek" | "pangkalan" | "jalan" | "jali" => (f < PANGKALAN ? "kakek" : f < RAMAH ? "pangkalan" : f < SORE ? "jalan" : f < KAKEK2 ? "pangkalan" : f < MALAM2 ? "kakek" : f < PAGI ? "jali" : "kakek");
export const waktu = (f: number): "siang" | "sore" | "malam" => (tempat(f) === "jali" || (f >= PANGKALAN && f < RAMAH) ? "malam" : f >= SORE && f < JEMPUT ? "sore" : "siang");
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3;
/** Bintang kedua dan ketiga: saat Kakek menekan layar. */
export const NOTIF1 = K("n2", 5) - 3, NOTIF2 = K("n5", 1) + 4, TEKAN = E("k5") + 4, TEKAN2 = M["k10"] - 14, KETUKPINTU = K("n9", 7);
/** Motor di jalan panjang: jarak tempuh (m). */
export const LAJU = 0.085, jauh = (f: number) => Math.max(0, f - RAMAH) * LAJU, motorX = (f: number) => JL + jauh(f);
const L = { jali: (f: number) => A.mata("jali", f), kakek: (f: number) => A.mata("kakek", f), mamat: v(PK - 0.75, 0.95, 0.9), hp: v(PK + 0.4, 0.6, 3), kam: v(PK, 1.3, 6) };
const J0: T2 = [0, 6.5], J1: T2 = [0, 2.1], JP: T2 = [PK + 0.45, 1.65], KP: T2 = [PK - 0.5, 2.35], JK: T2 = [0.42, 2.1], KK: T2 = [-0.42, 2.02], KJ: T2 = [RJ - 0.45, 2.2], JJ: T2 = [RJ + 0.3, 1.15];
const PERAN: Record<string, Peran> = {
  jali: { rupa: JALI, benih: 17, jalan: [jln(J0, J1, 0, undefined, 17), diam(JP, PANGKALAN), diam(JK, KAKEK2), diam(JJ, MALAM2), diam(JK, PAGI)],
    hadap: [[0, [0, 0]], [PANGKALAN, [PK + 0.2, 5]], [M["m1"], [PK - 0.2, 4]], [SORE, [PK + 0.5, 5]], [M["j6"] - 8, [PK - 0.3, 3.4]], [KAKEK2, [-0.1, 4.2]], [MALAM2, [RJ - 0.3, 3]], [A0("n10"), [RJ, 6]], [PAGI, [-0.1, 4.2]]],
    lihat: [[0, v(0, 0.7, 0)], [PANGKALAN, v(PK + 1.5, 1.2, 6)], [NOTIF1 + 6, v(PK + 0.7, 0.8, 2.2)], [M["j2"], L.kam], [K("n3", 7), v(PK + 0.4, 1.7, 4)], [K("n3", 16), v(PK + 0.4, 0.6, 2.8)], [M["m1"] + 6, L.mamat], [M["m2"] + 20, L.kam], [SORE, v(PK + 0.7, 0.8, 2.2)], [M["j5"], L.kam], [M["n6"], v(PK + 0.7, 0.7, 2.2)], [M["j6"] - 8, L.kakek], [E("j6"), v(PK + 0.2, 0.3, 2.8)], [M["k3"] + 18, L.kakek], [K("j7", 6), v(PK, 0.2, 3)], [M["k4"] + 6, L.kakek], [KAKEK2, L.kakek], [M["k5"] + 10, v(-0.2, 0.85, 2.5)], [E("k5") + 16, L.kakek], [M["n8"], v(0.4, 1.2, 6)], [M["k8"], L.kakek], [MALAM2, v(RJ - 0.45, 0.9, 2.2)], [K("k9", 3), v(RJ - 0.35, 0.75, 1.9)], [E("k9") + 10, (f) => A.mata("kakek", f)], [A0("n10"), v(RJ, 1.2, 6)], [PAGI, L.kakek], [TEKAN2 + 30, v(-0.2, 0.9, 2.6)], [E("k10") + 6, v(0.3, 1.25, 6)]],
    gaya: (f, b) => { if (f < PANGKALAN) return { alis: 0.5, senyum: 1, tangan: [[-0.36, 0.56, -0.2], [0.36, 0.56, -0.2]], condong: [0.24, 0, 0], angguk: [-0.18, 0, 0] }; return gayaBiasa(DLG, "jali", JALI, f, b, [[NOTIF1 - 6, E("n3"), null, [0.14, 0.9, 0.44]], [SORE, A0("k2"), null, [0.14, 0.9, 0.44]], [A0("k2"), KAKEK2, [-0.3, 0.6, 0.06], [0.3, 0.6, 0.06]], [K("j7", 9), E("j7"), null, [0.34, 0.86, 0.32]], [M["j10"] - 4, E("j10") + 20, [-0.42, 0.98, 0.34], null], [K("k9", 1), E("j11") + 40, [-0.08, 0.72, 0.4], [0.2, 0.74, 0.4]], [M["j12"], E("j12") + 6, null, [0.24, 1.14, 0.4]]], [[PANGKALAN, 0.2, 0.7], [NOTIF1 + 5, 0.95, -0.4], [M["j2"], 0.95, -0.5], [M["n3"], 0.8, -0.4], [K("n3", 7), 0.6, 0.7], [K("n3", 16), 0.95, -0.6], [M["j3"], 0.8, -0.2], [M["m2"] + 20, 0.9, -0.5], [SORE, 0.95, -0.5], [M["j5"], -0.8, -0.6], [M["n6"], 0.9, -0.6], [JEMPUT, 0.9, -0.5], [K("j7", 6), 0.95, -0.8], [KAKEK2, 0.8, -0.2], [E("k5") + 8, 0.95, -0.1], [M["j9"], 0.85, 0], [M["n8"], 0.7, 0.2], [M["k8"], 0.8, 0], [M["j10"], 0.5, 0.8], [MALAM2, 0.6, 0.3], [K("k9", 1), 0.95, 0.2], [E("k9"), 0.95, 0.5], [M["j11"], 0.95, 0.8], [A0("n10"), 0.4, 0.9], [PAGI, 0.4, 1], [TEKAN2 + 34, 0.95, 0.1], [E("k10") + 8, 0.2, -0.3]]); } },
  kakek: { rupa: KAKEK, benih: 43, jalan: [diam(J0), jln([PK - 1.7, 3.1], KP, JEMPUT + 2, JEMPUT, 15), diam(KK, KAKEK2), jln([RJ - 1.2, 3.6], [RJ + 0.02, 0.86], MALAM2 + 4, MALAM2, 11), diam(KJ, E("n9") + 5), diam(KK, PAGI)],
    hadap: [[0, [0, 0]], [JEMPUT, [PK + 0.5, 2.0]], [M["k2"] + 40, [PK + 0.6, 3.6]], [KAKEK2, [0.2, 4.2]], [MALAM2, [RJ + 0.04, 0]], [E("n9") + 5, [RJ + 0.2, 1.0]], [M["k9"] - 10, [RJ + 0.7, 2.2]], [PAGI, [0.2, 4.2]]],
    lihat: [[0, v(0, 1, 0)], [JEMPUT, L.jali], [KAKEK2, L.jali], [M["n7"] + 24, v(-0.2, 0.85, 2.6)], [M["k5"], L.jali], [TEKAN - 8, v(-0.2, 0.85, 2.6)], [TEKAN + 14, L.jali], [M["n8"] + 10, v(-0.5, 1.3, 6)], [M["k8"] - 14, v(-0.2, 0.8, 2.6)], [K("k8", 5), L.jali], [E("k8") + 4, v(-0.3, 0.2, 3.2)], [M["j10"] + 26, L.jali], [MALAM2, v(RJ, 1.2, 0.2)], [M["k9"] - 10, L.jali], [K("k9", 8), v(RJ - 0.1, 0.8, 2.1)], [K("k9", 10), L.jali], [PAGI, L.jali], [E("j12"), v(-0.2, 0.85, 2.6)], [TEKAN2 + 14, v(-0.3, 1.3, 6)], [M["k10"] + 6, L.jali]],
    gaya: (f, b) => gayaBiasa(DLG, "kakek", KAKEK, f, b, [[M["k2"], E("k2"), null, [0.34, 1.16, 0.3], 0.04], [M["k4"], E("k4") + 5, [-0.34, 0.8, 0.38], [0.34, 0.8, 0.38], 0.05], [M["n7"] + 20, TEKAN - 10, [-0.12, 0.8, 0.42], [0.3, 0.68, 0.2]], [TEKAN - 10, TEKAN + 9, [-0.12, 0.8, 0.42], [0.0, 0.88, 0.5]], [TEKAN + 9, M["k6"] - 8, [-0.12, 0.8, 0.42], null], [M["k6"] - 6, E("k6") + 8, [-0.12, 0.8, 0.42], [0.36, 1.3, 0.2], 0.02], [E("k6") + 8, M["k7"] - 4, [-0.12, 0.8, 0.42], null], [M["k7"] - 4, E("k7") + 6, [-0.12, 0.8, 0.42], [0.42, 0.84, 0.3]], [E("k7") + 6, MALAM2 - 1, [-0.12, 0.72, 0.36], [0.12, 0.72, 0.36]], [MALAM2, KETUKPINTU - 14, [-0.06, 0.66, 0.4], [0.2, 0.7, 0.4]], [KETUKPINTU + 32, M["k9"] - 6, [-0.06, 0.66, 0.4], [0.2, 0.7, 0.4]], [KETUKPINTU - 14, KETUKPINTU + 32, [-0.06, 0.66, 0.4], [0.16, 0.95 + 0.03 * Math.sin((f - KETUKPINTU) * 0.52), 0.42]], [M["k9"] - 6, K("k9", 2) + 6, [-0.06, 0.7, 0.5], [0.2, 0.74, 0.5]], [K("k9", 8), E("k9"), null, [0.3, 0.98, 0.3]], [PAGI, TEKAN2 - 8, [-0.12, 0.8, 0.42], null], [TEKAN2 - 8, TEKAN2 + 8, [-0.12, 0.8, 0.42], [0.0, 0.88, 0.5]], [TEKAN2 + 8, TOTAL + 60, [-0.12, 0.8, 0.42], [0.16, 0.92, 0.34]]], [[0, 0.5, 1], [JEMPUT, 0.4, 1], [M["k3"] - 4, 0.8, 0.1], [M["j7"], 0.9, -0.4], [M["k4"], -0.9, -0.6], [KAKEK2, 0.3, 0.9], [TEKAN + 8, 0.4, 1], [M["j9"], 0.7, 0.2], [M["k7"], 0.0, 0.3], [M["n8"], 0.3, 1], [M["n8"] + 120, 0.5, 0.8], [M["k8"] - 14, 0.95, -0.5], [M["j10"] + 26, 0.95, -0.2], [MALAM2, 0.8, 0.2], [M["k9"], 0.6, 0.8], [K("k9", 8), 0.9, 0.2], [K("k9", 10), 0.4, 1], [PAGI, 0.4, 0.9], [TEKAN2 + 4, 0.95, -0.3], [E("k10"), 1, 0.4]]) },
  anak: { rupa: ANAK, benih: 71, jalan: [diam([RJ + 0.95, 1.5])], hadap: [[0, [RJ, 2.6]], [A0("n10"), [RJ + 0.4, 6]]], lihat: [[0, (f) => A.mata("kakek", f)], [E("k9") + 6, v(RJ + 0.1, 0.7, 1.6)], [M["j11"], (f) => A.mata("jali", f)], [A0("n10"), v(RJ + 0.9, 0.1, 2.2)], [M["n10"] + 60, v(RJ, 1.2, 6)]], gaya: (f, b) => ({ alis: 0.6, senyum: f > E("k9") ? 1 : 0.3, tangan: f > E("k9") + 8 && f < A0("n10") ? [[-0.16, 0.66, 0.26], [0.16, 0.66, 0.26]] : b.lepas }) },
};
const A = P.buatOrang(PERAN, true), BD = pembidik(A, (_, z) => z > 1.0), DD = dudukkan(P, KB);
/** Kakek digendong: menempel di punggung Bang Jali, kaki menjepit pinggang, tangan memeluk bahu. */
const gendong = (f: number): Orang3 => { const j = A.orang("jali", f), y = 0.4 + (j.pose.pinggul?.[1] ?? 0), g: Gaya = { bebas: true, alis: 0.4, senyum: 1, condong: [0.2, 0, 0.05], pinggul: [0, 0, 0], kaki: [[-0.36, 0.2, 0.42], [0.36, 0.2, 0.42]], tekukKaki: [0, 0], tangan: [[-0.24, 0.62, 0.56], [0.2, 0.62, 0.56]], angguk: [-0.12, 0.5, 0.04], y }; return orangPose(P, KB, "kakek", KAKEK, g, [j.pos[0] - 0.13, j.pos[2] + 0.36], j.arah, f, { mata: [0.35, 0] }); };
/** Penunggang motor; `ke` = mundur dari titik tengah motor. */
const tunggang = (id: string, R: Rupa, m: [number, number], r: number, ke: number, f: number, o: { stang?: boolean; rasa: [number, number]; toleh?: number; tangan?: [V3 | null, V3 | null]; mata?: [number, number] }): Orang3 => { const y = JOK + 0.02 - R.kaki * R.r + 0.02 * Math.sin(f / 2.7) * (ke ? 1 : 1), T = DUDUK_KURSI(R), g: Gaya = { ...T, condong: [o.stang ? 0.08 : 0.02, 0, 0], pinggul: [0, y, 0], kaki: o.stang ? [[-0.12, 0.29, 0.34], [0.12, 0.29, 0.34]] : [[-0.24, 0.22, 0.3], [0.24, 0.22, 0.3]], tangan: [0, 1].map((i) => o.tangan?.[i] ?? (o.stang ? [(i ? 1 : -1) * SETANG[0], SETANG[1] + 0.03, SETANG[2] - ke] : [(i ? 1 : -1) * 0.3, 0.62, 0.16])) as [V3, V3], alis: o.rasa[0], senyum: o.rasa[1], angguk: [0.02 * Math.sin(f / 9), o.toleh ?? 0, 0] }; return orangPose(P, KB, id, R, g, [m[0] + Math.sin(r) * ke, m[1] + Math.cos(r) * ke], r, f, { mata: o.mata ?? [o.toleh ? Math.sign(o.toleh) * 0.5 : 0, 0] }); };
const JZ = 5.0;
const tM = (f: number) => naikTurun(f, M["m1"] - 4, E("m1") + 6, 9, 10) + naikTurun(f, M["m2"] - 4, E("m2") + 4, 9, 10), sela = (a: V3, b: V3, u: number): V3 => a.map((x, i) => x + (b[i] - x) * u) as V3;
const orang0 = (f: number): Orang3[] => {
  const o = (s: string) => A.orang(s, f), T = tempat(f);
  if (f < PANGKALAN) return [o("jali"), gendong(f)];
  if (T === "pangkalan") return [o("jali"), ...(f >= JEMPUT ? [o("kakek")] : []), ...(f < RAMAH || f >= SORE && f < JEMPUT ? [DD("mamat", MAMAT, [PK - 0.75, 0.85], f, { arah: 0.25, alas: 0.34, rasa: f > E("m2") - 6 && f < RAMAH ? [0, 1] : [0.2, 0.5], toleh: 0.1 + 0.45 * halus((f - NOTIF1 - 10) / 14), tangan: [[-0.2, 0.62, 0.34], [0.2 + 0.14 * tM(f), 0.62 + 0.24 * tM(f), 0.34]] })] : [])];
  if (T === "jalan") { const m: [number, number] = [motorX(f), JZ], q = K("j4", 7), nyanyi = naikTurun(f, q, E("j4") + 12, 9, 10), kasih = naikTurun(f, K("j4", 3) - 6, q + 4, 9, 9), st = (i: number): V3 => [(i ? 1 : -1) * SETANG[0], SETANG[1] + 0.03, SETANG[2] + 0.18]; return [tunggang("jali", JALI_HELM, m, Math.PI / 2, -0.18, f, { stang: true, rasa: [0.4, 1], toleh: -0.75 * naikTurun(f, M["j4"] - 8, E("p1") - 10, 14, 16), tangan: [sela(st(0), [-0.5, 1.02, -0.02], kasih), sela(st(1), [0.3, 1.28 + 0.05 * Math.sin(f / 3), 0.2], nyanyi)] }), tunggang("penumpang", PENUMPANG, m, Math.PI / 2, -0.62, f, { rasa: f < M["j4"] ? [0.3, 0.2] : [0.15, -0.6], toleh: 0.3 - 0.9 * halus((f - M["p1"] + 8) / 12), mata: f > E("j4") && f < M["p1"] - 2 ? [0, 0.6] : [0.2, 0] })]; }
  if (T === "jali") return [...(f >= PINTUBUKA ? [o("jali"), ...(f >= PINTUBUKA + 14 ? [o("anak")] : [])] : []), ...(f < A0("n10") ? [o("kakek")] : [])];
  return [o("jali"), o("kakek")];
};
export const PINTUBUKA = E("n9") + 10;
export const orang = (f: number): Orang3[] => { const s = shotDi(f); return bukaMuka(orang0(f), s.kamera(f - s.mulai)); };
/** Benda yang dibawa. */
export const pegang = (f: number) => ({ hpJ: tempat(f) === "pangkalan" && ((f >= NOTIF1 - 6 && f < E("n3")) || (f >= SORE && f < JEMPUT)), hpK: (f >= M["n7"] + 26 && f < MALAM2) || f >= PAGI, kotak: f >= MALAM2 && f < K("k9", 1), kotakJ: f >= K("k9", 1) && f < A0("n10"), sepatuAnak: f >= A0("n10") && f < PAGI, permen: f > K("j4", 3) - 4 && f < K("j4", 7) });
/** Langkah kaki yang masuk genangan (x 0, z 3.6, jari-jari 1): percikan dan bunyinya. */
export const GENANGAN: V3 = [0, 0.012, 4.75];
let cipak: { f: number; p: V3 }[] | null = null;
export const CIPAK = () => (cipak ??= (() => { const h: { f: number; p: V3 }[] = [], dulu = [true, true]; for (let f = 1; f < PANGKALAN; f++) A.orang("jali", f).kaki.forEach((k, i) => { if (k.menapak && !dulu[i] && Math.hypot(k.p[0] - GENANGAN[0], k.p[2] - GENANGAN[2]) < 1.05) h.push({ f, p: k.p }); dulu[i] = k.menapak; }); return h; })());
void campurPose;

const C: Adegan[] = (() => { const k = kamera, ikut = (d: V3, t: V3, d2: V3, t2: V3, fov: number, mulai: number, o = {}) => (n: number) => { const g0 = k(d, d2, t, t2, fov, n, { kabur: 5, ...o }); return (g: number) => { const q = g0(g), x = motorX(mulai + g); return { ...q, dari: [q.dari[0] + x, q.dari[1], q.dari[2]] as V3, ke: [q.ke[0] + x, q.ke[1], q.ke[2]] as V3 }; }; }; return susunAdegan(TOTAL, [
  ["gendong", 0, (n) => k([-1.0, 0.8, 2.9], [-0.95, 0.95, 2.2], [0, 0.95, 6.0], [0, 1.0, 4.4], 52, n, { kabur: 2 })],
  ["sampai", M["j1"] - 4, (n) => k([-1.25, 1.35, 1.1], [-1.2, 1.35, 0.75], [0, 1.05, 3.6], [0, 1.08, 2.4], 54, n, { kabur: 4 })],
  ["hebat", A0("k1"), (n) => k([-1.2, 1.55, 0.55], [-1.15, 1.55, 0.4], [-0.05, 1.2, 2.45], [-0.05, 1.2, 2.3], 50, n, { kabur: 6 })],
  ["hp-bunyi", PANGKALAN, (n) => k([PK + 0.2, 1.7, 6.3], [PK + 0.15, 1.6, 5.5], [PK - 0.1, 1.15, 1.2], [PK, 1.15, 1.3], 54, n)],
  ["satu", NOTIF1 + 3, BD.muka("jali", NOTIF1 + 3, -0.2, 1.8, { pada: 20, dorong: 0.35 })],
  ["loh", A0("j2"), BD.muka("jali", A0("j2"), 0.25, 1.7)],
  ["dua-tahun", A0("n3"), (n) => k([PK - 1.2, 1.5, 4.5], [PK - 0.9, 1.45, 4.0], [PK + 0.25, 1.1, 1.6], [PK + 0.3, 1.1, 1.6], 48, n, { kabur: 6 })],
  ["marah", A0("m1"), (n) => k([PK + 0.55, 1.35, 3.0], [PK + 0.45, 1.32, 2.8], [PK - 0.7, 0.92, 0.9], [PK - 0.7, 0.93, 0.9], 46, n, { kabur: 8 })],
  ["siapa", A0("j3"), BD.muka("jali", A0("j3"), 0.3, 1.75)],
  ["mukamu", A0("m2"), (n) => k([PK, 1.5, 4.5], [PK, 1.45, 4.2], [PK - 0.05, 1.0, 1.2], [PK - 0.05, 1.0, 1.2], 54, n, { kabur: 4 })],
  ["ramah", RAMAH, ikut([2.6, 1.5, 8.6], [-0.3, 1.0, JZ], [1.4, 1.4, 7.8], [-0.3, 0.98, JZ], 52, RAMAH, { kabur: 2 })],
  ["permen", A0("j4"), ikut([1.35, 1.45, 6.75], [-0.3, 1.02, JZ], [1.0, 1.42, 6.7], [-0.35, 1.02, JZ], 54, A0("j4"))],
  ["ke-pasar", E("j4") + 6, ikut([-0.35, 1.4, 7.05], [-0.72, 1.05, JZ], [-0.45, 1.38, 6.75], [-0.74, 1.07, JZ], 46, E("j4") + 6, { kabur: 9 })],
  ["lagi", SORE, (n) => k([PK + 1.6, 1.6, 5.0], [PK + 1.4, 1.5, 4.4], [PK + 0.1, 1.05, 1.4], [PK + 0.2, 1.05, 1.5], 50, n, { kabur: 4 })],
  ["dendam", A0("j5"), BD.muka("jali", A0("j5"), 0.1, 1.7, { dorong: 0.3 })],
  ["tiga-ratus", A0("n6"), (n) => k([PK - 0.4, 1.6, 5.4], [PK - 0.2, 1.5, 4.6], [PK + 0.4, 0.75, 1.6], [PK + 0.45, 0.72, 1.6], 50, n, { kabur: 5 })],
  ["antar-lagi", JEMPUT, (n) => k([PK + 0.4, 1.5, 6.6], [PK + 0.4, 1.45, 6.0], [PK - 0.6, 1.0, 2.6], [PK - 0.15, 1.0, 2.2], 56, n, { kabur: 3 })],
  ["iya", A0("j6") - 8, BD.muka("jali", A0("j6"), 0.2, 1.75, { lain: ["kakek"] })],
  ["senyumnya", A0("k3"), BD.berdua("kakek", "jali", A0("k3"), 1, 1.8, 0.3, { fov: 50 })],
  ["benci", A0("j7"), BD.muka("jali", A0("j7"), 0.25, 1.8, { dorong: 0.3, lain: ["kakek"] })],
  ["marahi", A0("k4"), BD.muka("kakek", A0("k4"), -0.2, 1.7, { lain: ["jali"] })],
  ["sampai-rumah", KAKEK2, (n) => k([0.3, 1.7, 7.0], [0.15, 1.6, 6.0], [0, 1.1, 2.0], [0, 1.05, 2.0], 52, n, { kabur: 2 })],
  ["nomor-satu", A0("k5"), BD.muka("kakek", A0("k5"), -0.1, 1.7, { lain: ["jali"] })],
  ["tekan", E("k5") - 2, (n) => k([-0.15, 1.55, 4.2], [-0.15, 1.5, 3.9], [-0.05, 1.02, 2.1], [-0.05, 1.02, 2.1], 54, n, { kabur: 4 })],
  ["itu-satu", A0("j8") - 14, BD.muka("jali", A0("j8"), 0.15, 1.7, { lain: ["kakek"] })],
  ["juara", A0("k6"), BD.muka("kakek", A0("k6"), -0.2, 1.8, { lain: ["jali"] })],
  ["itu-lima", A0("j9") - 10, BD.berdua("jali", "kakek", A0("j9"), -1, 1.8, 0.2, { fov: 50 })],
  ["ranking", A0("k7"), BD.muka("kakek", A0("k7"), 0.15, 1.7, { lain: ["jali"] })],
  ["jerman", A0("n8"), (n) => k([0.5, 1.6, 5.2], [0.35, 1.55, 4.7], [0, 0.72, 2.0], [0, 0.72, 2.0], 50, n, { kabur: 4 })],
  ["jadi-kakek", A0("k8") - 16, BD.muka("kakek", A0("k8"), -0.15, 1.8, { dorong: 0.4, lain: ["jali"] })],
  ["tidak-apa", A0("j10"), BD.berdua("jali", "kakek", A0("j10"), -1, 1.8, 0.25, { fov: 50 })],
  ["sepi", E("j10") + 4, (n) => k([-0.2, 1.7, 5.6], [-0.2, 1.8, 6.4], [0, 1.0, 2.0], [0, 1.0, 2.0], 50, n)],
  ["diketuk", MALAM2, (n) => k([RJ + 1.7, 1.7, 5.4], [RJ + 1.5, 1.55, 4.2], [RJ - 0.2, 1.1, 1.6], [RJ + 0.05, 1.05, 0.8], 52, n, { kabur: 2 })],
  ["buka", E("n9") + 5, (n) => k([RJ + 2.4, 1.5, 4.5], [RJ + 2.25, 1.45, 4.2], [RJ + 0.05, 0.95, 1.6], [RJ + 0.05, 0.97, 1.6], 52, n, { kabur: 4 })],
  ["buat-anakmu", A0("k9"), BD.muka("kakek", A0("k9"), -0.4, 2.2, { fov: 46, turun: 0.3, pada: 24, lain: ["jali", "anak"] })],
  ["tiga-satu", K("k9", 8) - 4, BD.muka("kakek", K("k9", 8), 0.25, 1.7, { lain: ["jali", "anak"] })],
  ["pas", E("k9") + 7, (n) => k([RJ - 0.6, 1.4, 3.7], [RJ - 0.35, 1.38, 3.2], [RJ + 0.45, 0.95, 1.25], [RJ + 0.4, 1.0, 1.2], 50, n, { kabur: 6 })],
  ["pilih", A0("n10"), (n) => k([RJ + 0.4, 1.35, 4.9], [RJ + 0.45, 1.25, 4.4], [RJ + 0.6, 0.78, 1.4], [RJ + 0.6, 0.75, 1.4], 48, n, { kabur: 4 })],
  ["lima-ya", PAGI, BD.berdua("jali", "kakek", PAGI, 1, 1.9, 0, { fov: 50 })],
  ["tekan-lagi", E("j12") + 4, (n) => k([-0.15, 1.5, 3.9], [-0.18, 1.45, 3.55], [-0.15, 1.05, 2.05], [-0.2, 1.05, 2.05], 48, n, { kabur: 5 })],
  ["kepencet", A0("k10"), (n) => k([0.0, 1.45, 4.3], [0.0, 1.45, 4.6], [0, 1.02, 2.05], [0, 1.02, 2.05], 46, n, { kabur: 4 })],
]); })();
export const cerita = () => C;
export function shotDi(f: number): Adegan { return C.reduce((a, s) => (s.mulai <= f ? s : a), C[0]); }
/** Frame kejadian untuk SFX tambahan di campuran akhir. */
export const bunyi = () => ({ cipak: CIPAK().map((c) => c.f) });
