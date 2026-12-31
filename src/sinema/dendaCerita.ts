// "Pak RT Ini Menyesal Memasang Denda": lima malam rapat di balai warga. Meja Pak RT di z = -1,2 menghadap +z; kursi warga menghadap -z.
import { Adegan, buatPanggung, campurV, diam, DUDUK_KURSI, gayaBiasa, halus, jln, kamera, kejut, KunciTangan, kunciA, naikTurun, Orang3, orangPose, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { Rupa } from "../tokoh3d/Tokoh3D";
import type { V3 } from "../tokoh3d/tinta";
import { AYU, JOKO, KARTO, ORANG, PAKRT } from "./stik3d/pemeran2";
import bicara from "./dendaBicara.json";
import kata from "./dendaKata.json";
import naskah from "./dendaNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 14], ["r1", 10], ["m1", 15], ["n2", 16], ["j1", 9], ["r2", 7], ["a1", 9], ["n3", 10], ["r3", 11], ["n4", 13], ["r4", 14], ["n5", 12], ["j2", 14], ["r5", 9], ["j3", 9], ["a2", 11], ["r6", 10], ["n6", 14], ["m2", 11], ["r7", 7], ["m3", 9], ["n7", 13], ["n8", 9], ["n9", 9], ["r8", 11], ["n10", 14], ["m4", 5], ["n11", 15], ["j4", 11], ["r9", 12], ["m5", 14], ["n12", 14], ["a3", 11], ["j5", 8], ["n13", 13], ["r10", 11], ["m6", 12], ["j6", 11], ["n14", 26]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 34, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
/** Awal tiap malam rapat, tepat di pergantian gambar. */
export const MALAM = [0, A0("r4"), A0("n6"), A0("n10"), A0("n12")];
export const minggu = (f: number) => MALAM.reduce((a, m, i) => (f >= m ? i : a), 0);
/** Jarum jam dinding (menit setelah pukul 18.00). */
export const menit = (f: number) => { const m = minggu(f); return m === 0 ? kunciA(f, [[0, 60], [M["n2"] + 26, 91, 30]]) : m === 1 ? kunciA(f, [[MALAM[1], 60], [E("n5") - 4, 91, E("n5") - M["n5"] - 6]]) : m === 2 ? 84 : m === 3 ? kunciA(f, [[MALAM[3], 60], [A0("j4") - 2, 95, 30]]) : kunciA(f, [[MALAM[4], 40], [A0("n13"), 55, 2], [A0("n14"), 61, 2]]); };
export const PASANG = K("n4", 0) + 18, GEBRAK = K("r3", 0) + 2, COPOT = K("r8", 3) + 6;
/** Isi kotak denda 0-1. */
export const isiKotak = (f: number) => (minggu(f) < 2 ? kunciA(f, [[0, 0], [K("j2", 5) + 10, 0.12, 6], [K("a2", 2), 0.3, 6]]) : minggu(f) === 2 ? 1 : 0);
export const poster = (f: number) => (f < PASANG || f >= MALAM[3] ? 0 : 1);
export const robek = (f: number) => (f < COPOT ? 0 : (f - COPOT) / 30);

type T2 = [number, number];
export const KURSI: T2[] = [0.35, 1.35, 2.35].flatMap((z) => [-1.35, -0.45, 0.45, 1.35].map((x) => [x, z] as T2));
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3, RT0: T2 = [0, -1.78], DEPAN: T2 = [1.35, -0.72];
const L = { cam: v(0.2, 1.4, 5), mbah: v(-0.45, 1.05, 0.35), kursi: v(0.4, 0.5, 1.6), depan: v(1.35, 1.3, -0.72), kotak: v(0.55, 0.75, -1.2), rt: v(0, 1.4, -1.78), poster: v(-1.35, 1.6, -3), pintu: v(3, 1.2, 0.9) };
const KR: KunciTangan[] = [[-20, M["r1"], [-0.36, 0.66, 0.36], [0.36, 0.66, 0.36]], [M["r1"], E("r1") + 4, [-0.52, 1.0, 0.4], [0.52, 1.0, 0.4]], [K("r2", 3), E("r2") + 6, null, [0.6, 1.4, 0.3]], [GEBRAK - 1, E("r3") - 20, null, [0.32, 0.66, 0.42]], [PASANG - 12, PASANG + 26, null, [0.36, 0.8, 0.46]], [M["r4"], E("r4") + 20, [-0.36, 0.72, 0.06], [0.36, 0.72, 0.06]], [M["r6"], E("r6") + 4, [-0.5, 1.05, 0.34], [0.5, 1.05, 0.34], 0.03], [MALAM[2], E("m2"), [-0.36, 0.66, 0.36], [0.36, 0.66, 0.36]], [A0("n7"), E("n9") + 4, [-0.1, 1.02, 0.36], null], [COPOT - 14, COPOT + 6, null, [0.1, 1.3, 0.52]], [MALAM[3], M["n11"], [-0.36, 0.72, 0.06], [0.36, 0.72, 0.06]], [M["r10"], K("r10", 4), [-0.5, 1.02, 0.36], [0.5, 1.02, 0.36]], [K("r10", 8), M["m6"] + 6, [-0.24, 0.86, 0.36], [0.24, 0.7, 0.36], 0.06], [M["m6"] + 4, E("j6") + 14, [-0.42, 0.6, 0.12], [0.42, 0.6, 0.12]], [A0("n14") + 8, TOTAL + 40, null, [0.46, 0.92, 0.52]]];
const PERAN: Record<string, Peran> = {
  rt: { rupa: PAKRT, benih: 17, jalan: [diam(RT0), diam([-1.1, -2.35], A0("r8")), diam(RT0, MALAM[3])],
    hadap: [[0, [0, 4]], [A0("j1"), [1.3, -0.4]], [A0("n3"), [0, 4]], [MALAM[1], [0, 4]], [A0("j2"), [1.4, -0.4]], [MALAM[2], [0.6, 2]], [A0("m2"), [-0.4, 0.4]], [A0("r8"), [-1.5, -3]], [COPOT + 14, [0.6, 0.6]], [MALAM[3], [0, 4]], [A0("j4"), [1.4, -0.4]], [MALAM[4], [0, 4]]],
    lihat: [[0, L.kursi], [K("r1", 1), L.cam], [M["m1"], L.mbah], [A0("n2"), L.pintu], [A0("j1"), L.depan], [A0("n3"), L.kursi], [GEBRAK - 12, L.cam], [PASANG - 10, L.kotak], [PASANG + 20, L.cam], [MALAM[1], L.cam], [M["n5"] - 2, L.kursi], [A0("j2"), L.depan], [K("j2", 4), v(0.9, 0.9, -0.95)], [M["r5"] - 4, L.depan], [A0("r6"), L.cam], [MALAM[2], L.kotak], [M["m2"], L.mbah], [A0("n7"), L.mbah], [A0("r8"), L.poster], [COPOT + 6, v(-3.2, 1.4, -1.6)], [COPOT + 22, v(0.6, 1.4, 0.6)], [MALAM[3], L.kursi], [M["m4"] - 6, L.mbah], [A0("j4"), L.depan], [MALAM[4], L.cam], [K("r10", 4), v(0.2, 0.6, -1.1)], [M["m6"] - 2, L.mbah], [M["j6"], v(0.45, 1.1, 0.35)], [A0("n14") + 4, L.kotak], [A0("n14") + 50, L.cam]],
    gaya: (f, b) => { const g = kejut(f, GEBRAK), G = gayaBiasa(DLG, "rt", PAKRT, f, b, KR, [[0, 0.2, 0.3], [E("r1") + 6, 0.7, -0.2], [M["r2"] - 6, -0.8, -0.6], [A0("n3"), -0.2, -0.3], [M["r3"] - 8, -0.95, -0.7], [A0("n4"), 0.3, 0.6], [MALAM[1], 0.4, 0.9], [K("n5", 3), 0.9, -0.5], [A0("j2"), 0.6, -0.2], [M["r6"] - 5, -0.8, -0.6], [MALAM[2], 0.9, -0.6], [A0("r8"), -0.4, 0.4], [MALAM[3], 0.5, 0.6], [K("n10", 7), 0.95, -0.6], [MALAM[4], 0.5, 0.9], [K("r10", 5), 0.95, -0.4], [M["j6"] + 6, 0.98, -0.5], [A0("n14") + 8, 0.5, 0.8]]); return { ...G, condong: [0.05 + 0.16 * g + 0.12 * naikTurun(f, MALAM[2], M["m2"], 1, 20), 0, 0] }; } },
  joko: { rupa: JOKO, benih: 29, jalan: [jln([3.4, 1.0], DEPAN, M["n2"] + 6, 0, 13), jln([3.2, 0.6], DEPAN, M["j2"] - 34, MALAM[1], 10), jln([3.2, 0.6], DEPAN, M["j4"] - 34, MALAM[3], 10), diam([0.55, 5.6], MALAM[4]), jln([-4.6, 6.7], [6.4, 6.7], A0("j5") - 20, A0("a3"), 7)],
    hadap: [[0, [0, -1.8]], [MALAM[4], [0.6, 9]]], lihat: [[0, v(0.8, 0, -1.2)], [M["j1"], L.rt], [K("j1", 2), v(1.8, 1.5, -1)], [M["r2"] + 6, v(0.8, 0, -1.4)], [MALAM[1], L.rt], [K("j2", 4), v(0.7, 0.85, -1.2)], [M["r5"], L.rt], [MALAM[3], L.rt], [MALAM[4], v(0.5, 1.2, 9)], [A0("a3"), v(8, 1.2, 6.6)]],
    gaya: (f, b) => { const lari = f >= A0("a3") && f < A0("n13"); const G = gayaBiasa(DLG, "joko", JOKO, f, b, [[0, M["j1"] - 2, [-0.1, 0.82, 0.36], [0.1, 0.82, 0.36]], [M["j1"], E("j1") + 6, null, [0.2, 1.36, 0.16], 0.012], [M["j2"] - 30, K("j2", 5) + 6, null, [0.42, 0.98, 0.52]], [M["j3"], E("j3") + 10, [-0.4, 0.98, 0.36], [0.4, 0.98, 0.36]], [M["j4"], E("j4") + 12, null, [0.46, 1.3, 0.3], 0.03], [MALAM[4], A0("n13"), [-0.2, 0.92, 0.48], [0.2, 0.92, 0.48], lari ? 0.02 : 0.004]], [[0, 0.9, -0.2], [MALAM[1], 0.4, 0.95], [MALAM[3], 0.4, 1], [MALAM[4], 0.3, 0.7], [A0("a3"), 0.9, 0.1]]); return { ...G, condong: lari ? [0.16, 0, 0] : [f < A0("n3") ? 0.12 : 0, 0, 0] }; } },
  ayu: { rupa: AYU, benih: 41, jalan: [jln([3.9, 1.3], [2.0, 0.0], M["n2"] + 14, 0, 14), diam(DEPAN, A0("a1")), diam(DEPAN, MALAM[1]), diam([-0.5, 5.6], MALAM[4]), jln([-6.6, 6.4], [6.6, 6.4], A0("a3") - 20, A0("a3"), 7)],
    hadap: [[0, [0, -1.8]], [MALAM[4], [-0.5, 9]]], lihat: [[0, v(1, 0, -1.4)], [M["a1"], L.rt], [K("a1", 2), v(0.9, 0.2, -1.4)], [MALAM[1], L.rt], [K("a2", 1), v(0.7, 0.85, -1.2)], [K("a2", 7), L.rt], [MALAM[4], v(-0.4, 1.2, 9)], [A0("a3"), v(8, 1.2, 6.4)]],
    gaya: (f, b) => { const lari = f >= A0("a3") && f < A0("n13"), G = gayaBiasa(DLG, "ayu", AYU, f, b, [[0, A0("a1"), [-0.1, 0.82, 0.34], [0.1, 0.82, 0.34]], [M["a1"], E("a1") + 6, null, [0.14, 1.2, 0.36], 0.02], [A0("a2"), K("a2", 4), null, [0.42, 0.98, 0.52]], [K("a2", 5), E("a2") + 8, [-0.12, 0.98, 0.32], [0.12, 0.98, 0.32]], [MALAM[4], A0("a3"), null, [0.38, 1.12, 0.4]], [A0("a3"), A0("n13"), [-0.44, 0.92, 0.1], [0.42, 1.1, 0.36], 0.06]], [[0, 0.95, -0.4], [MALAM[1], 0.4, 0.9], [MALAM[4], 0.4, 0.7], [A0("a3"), 0.95, -0.3]]); return { ...G, condong: lari ? [0.16, 0, 0] : [f < A0("n3") ? 0.14 : 0, 0, 0] }; } },
};
const A = P.buatOrang(PERAN);
/** Orang yang duduk menghadap Pak RT. `rasa` = [alis, senyum], `toleh` = arah kepala. */
const duduk = (id: string, R: Rupa, k: T2, f: number, o: { rasa: [number, number]; toleh?: number; tunduk?: number; tangan?: [V3 | null, V3 | null]; arah?: number; condong?: number }): Orang3 => { const D = DUDUK_KURSI(R, 0.32, o.condong ?? 0.03), u = P.ucapan(id, f), t = u ? 0.03 * Math.sin(f / 4) : 0; return orangPose(P, KB, id, R, { ...D, tangan: [0, 1].map((i) => { const q = o.tangan?.[i]; return q ? [q[0], q[1] + t, q[2]] : D.tangan![i]; }) as [V3, V3], alis: o.rasa[0], senyum: o.rasa[1], angguk: [(o.tunduk ?? 0) + 0.02 * Math.sin(f / 17 + k[0]), (o.toleh ?? 0) + 0.04 * Math.sin(f / 31 + k[0] * 3), 0] }, k, o.arah ?? Math.PI, f, { mata: [o.toleh ? Math.sign(o.toleh) * 0.5 : 0, o.tunduk ? -0.4 : 0.1] }); };
const mbah = (f: number) => { const bc = P.ucapan("mbah", f), teh: V3 = [0.2, 0.62, 0.36], n = halus((f - M["m4"] + 8) / 9) * (1 - halus((f - E("m4") - 14) / 9)), minum = Math.max(naikTurun(f, 40, M["r1"], 9, 9), naikTurun(f, MALAM[2] + 20, M["m2"] - 12, 9, 9), naikTurun(f, M["n11"] + 30, M["n11"] + 70, 9, 9)), T: V3 = minum > 0.01 ? [0.2 - 0.1 * minum, 0.62 + 0.27 * minum, 0.36] : teh; const D0 = DUDUK_KURSI(KARTO, 0.32).tangan![0], bk = Math.max(0, ...DLG.filter((d) => d.siapa === "mbah" && d.id !== "m4").map((d) => naikTurun(f, d.f + 2, d.f + d.n - 6, 8, 9))); return duduk("mbah", KARTO, KURSI[1], f, { rasa: [bc?.id === "m2" ? -0.1 : 0.35, 0.8], toleh: f >= A0("r9") && f < MALAM[4] ? -0.55 : f >= A0("j4") && f < A0("r9") ? -0.7 : 0, tunduk: 0.06 - 0.1 * minum, tangan: [n > 0.01 ? [-0.34, 0.62 + 0.8 * n, 0.24] : campurV(D0, [-0.36, 0.82, 0.36], bk), T] }); };
const tamu = (i: number, k: number, f: number, rasa: [number, number], tunduk = 0) => duduk(`tamu${i}`, ORANG[i], KURSI[k], f, { rasa, tunduk, toleh: 0.2 * Math.sin(i * 2.4) });
const PENUH: [number, number][] = [[0, 0], [2, 4], [3, 5], [5, 6], [6, 7], [8, 8], [9, 9], [10, 10], [11, 11]];
export const orang = (f: number): Orang3[] => {
  const id = shotDi(f).id, m = minggu(f), o = (s: string) => A.orang(s, f);
  if (id === "lari-ayu" || id === "lari-joko") return [o("ayu"), ...(id === "lari-joko" ? [o("joko")] : [])];
  if (m === 0) return f < A0("n2") ? [o("rt"), mbah(f)] : f < A0("n3") ? [o("rt"), mbah(f), ...(["maaf", "hujan"].includes(id) ? [o("joko")] : id === "ketiduran" ? [o("ayu")] : [o("joko"), o("ayu"), ...[2, 5].map((i, q) => ({ ...A.orang("joko", f - 24 - q * 20), id: `x${i}`, rupa: ORANG[i] }))])] : [o("rt"), mbah(f), duduk("joko", JOKO, KURSI[2], f, { rasa: [0.95, -0.4], tunduk: 0.3 }), duduk("ayu", AYU, KURSI[3], f, { rasa: [0.95, -0.5], tunduk: 0.34 }), tamu(2, 4, f, [0.9, -0.4], 0.3), tamu(5, 6, f, [0.95, -0.5], 0.34), tamu(9, 5, f, [0.9, -0.3], 0.28), tamu(6, 7, f, [0.9, -0.4], 0.3)];
  if (m === 1) return f < A0("j2") ? [o("rt"), mbah(f)] : f < A0("a2") ? [o("rt"), mbah(f), o("joko")] : [o("rt"), mbah(f), ...(id === "sebulan" ? [o("ayu")] : [duduk("ayu", AYU, KURSI[3], f, { rasa: [0.4, 0.9] })]), duduk("joko", JOKO, KURSI[2], f, { rasa: [0.4, 1], toleh: 0.4 }), tamu(5, 6, f, [0.4, 0.9]), tamu(2, 4, f, [0.4, 0.8])];
  if (m === 2) return [o("rt"), mbah(f)];
  if (m === 3) return f < A0("j4") ? [o("rt"), mbah(f)] : f < A0("r9") ? [o("rt"), mbah(f), o("joko")] : [mbah(f), duduk("rt", PAKRT, KURSI[2], f, { rasa: [0.95, -0.7], toleh: f > M["m5"] - 8 ? 0.55 : 0.2, tunduk: f < M["r9"] ? 0.3 : 0.05, condong: 0.12 })];
  if (id === "tugas") return [o("ayu"), o("joko")];
  const J = halus((f - M["j6"] + 14) / 9);
  return [o("rt"), mbah(f), duduk("joko", JOKO, KURSI[2], f, { rasa: [0.4, 1], toleh: f > M["j6"] ? 0 : 0.25, tangan: J > 0.01 ? [[-0.2, 0.62 + 0.1 * J, 0.46], [0.2, 0.62 + 0.1 * J, 0.46]] : undefined }), duduk("ayu", AYU, KURSI[3], f, { rasa: [0.4, 0.9], toleh: 0.3 }), ...PENUH.map(([i, k]) => tamu(i, k, f, [0.4, f > M["j6"] + 8 ? 1 : 0.8]))];
};
export const pegang = (f: number) => ({ uangJ: f >= MALAM[1] && f < K("j2", 5) + 8, uangA: f >= A0("a2") && f < K("a2", 3), kunci: f >= MALAM[4] && f < A0("n13"), gorengan: f >= MALAM[4] && f < A0("n13"), uangRT: f >= A0("n14"), kotakJ: f >= M["j6"] - 14, sobek: f >= COPOT && f < MALAM[3] });

/** Kamera yang berlari di samping tokoh. */
const ikut = (s: string, dari: number, z: number) => (g: number) => { const x = A.dasar(s, dari + g).pos[0]; return { dari: [x + 1.5, 1.35 + 0.012 * Math.sin(g / 3), z + 2.5] as V3, ke: [x + 0.15, 0.98, z] as V3, fov: 46, kabur: 8 }; };
const C: Adegan[] = (() => { const k = kamera; return susunAdegan(TOTAL, [
  ["kosong", 0, (n) => k([0.9, 2.3, 5.6], [0.6, 2.0, 4.8], [0, 1.0, -0.8], [0, 1.05, -1.0], 50, n)],
  ["mulai", A0("r1"), (n) => k([0.7, 1.35, 0.9], [0.6, 1.32, 0.6], [0, 1.15, -1.75], [0, 1.17, -1.75], 42, n, { kabur: 20 })],
  ["berdua", A0("m1"), (n) => k([0.75, 1.35, -1.35], [0.6, 1.3, -1.15], [-0.35, 0.85, 0.5], [-0.38, 0.88, 0.45], 46, n, { kabur: 6 })],
  ["datang", A0("n2"), (n) => k([-1.95, 1.65, -1.0], [-1.7, 1.55, -0.85], [1.7, 0.85, 0.5], [1.5, 0.9, 0.1], 50, n)],
  ["maaf", A0("j1"), (n) => k([0.8, 1.45, -2.15], [0.82, 1.42, -2.0], [1.33, 1.12, -0.7], [1.33, 1.14, -0.7], 44, n, { kabur: 20 })],
  ["hujan", A0("r2"), (n) => k([1.0, 1.35, 0.7], [0.9, 1.33, 0.4], [0.1, 1.15, -1.75], [0.15, 1.18, -1.75], 42, n, { kabur: 20 })],
  ["ketiduran", A0("a1"), (n) => k([0.8, 1.45, -2.15], [0.82, 1.42, -2.05], [1.33, 1.1, -0.7], [1.33, 1.12, -0.7], 42, n, { kabur: 20 })],
  ["malu", A0("n3"), (n) => k([-1.15, 1.5, -1.25], [1.15, 1.45, -1.25], [-0.75, 0.85, 1.1], [0.85, 0.87, 1.0], 52, n, { kabur: 5 })],
  ["cukup", A0("r3"), (n) => k([0.03, 1.72, 0.35], [0.03, 1.68, 0.1], [0, 1.12, -1.75], [0, 1.13, -1.75], 44, n, { kabur: 20, goyang: (g) => 0.03 * kejut(g + A0("r3"), GEBRAK) })],
  ["kotak", A0("n4"), (n) => k([0.3, 1.8, 0.6], [0.2, 1.72, 0.35], [0.12, 1.08, -1.7], [0.08, 1.1, -1.75], 52, n, { kabur: 6 })],
  ["pasti", A0("r4"), (n) => k([-0.03, 1.72, 0.3], [-0.03, 1.68, 0.1], [0, 1.12, -1.75], [0, 1.14, -1.75], 44, n, { kabur: 15 })],
  ["sepi", A0("n5"), (n) => k([0.95, 1.7, -2.5], [1.1, 1.8, -2.8], [-0.3, 0.75, 1.2], [-0.2, 0.75, 1.2], 50, n)],
  ["telat", A0("j2"), (n) => k([0.85, 1.5, -2.3], [0.85, 1.45, -2.15], [1.5, 1.05, -0.4], [1.35, 1.1, -0.7], 48, n, { kabur: 12 })],
  ["senyum", A0("r5"), (n) => k([-0.5, 1.7, 0.3], [-0.42, 1.66, 0.15], [0.15, 1.1, -1.7], [0.12, 1.12, -1.72], 50, n, { kabur: 10 })],
  ["sudah", A0("j3"), (n) => k([0.6, 1.5, -2.25], [0.64, 1.47, -2.15], [1.28, 1.08, -0.7], [1.28, 1.1, -0.7], 46, n, { kabur: 20 })],
  ["sebulan", A0("a2"), (n) => k([0.85, 1.5, -2.35], [0.85, 1.46, -2.2], [1.25, 1.0, -0.6], [1.25, 1.02, -0.6], 48, n, { kabur: 12 })],
  ["parkiran", A0("r6"), (n) => k([0.12, 1.5, -0.12], [0.1, 1.46, -0.26], [0.02, 1.16, -1.75], [0.02, 1.18, -1.75], 58, n, { kabur: 20 })],
  ["penuh-uang", A0("n6"), (n) => k([1.3, 1.25, -0.2], [1.6, 1.6, 0.9], [0.55, 0.85, -1.2], [0.1, 0.9, -1.0], 46, n, { kabur: 6 })],
  ["jualan", A0("m2"), (n) => k([0.5, 1.2, -1.2], [0.35, 1.15, -1.0], [-0.45, 0.9, 0.35], [-0.45, 0.92, 0.35], 40, n, { kabur: 15 })],
  ["apa", A0("r7"), (n) => k([0.8, 1.35, 0.7], [0.7, 1.33, 0.5], [0, 1.12, -1.75], [0, 1.14, -1.75], 40, n, { kabur: 20 })],
  ["izin", A0("m3"), (n) => k([0.35, 1.15, -0.95], [0.25, 1.12, -0.8], [-0.45, 0.92, 0.35], [-0.45, 0.94, 0.35], 38, n, { kabur: 20 })],
  ["penitipan", A0("n7"), (n) => k([-1.5, 1.6, 2.0], [-1.3, 1.55, 1.7], [-0.1, 0.9, -1.0], [-0.1, 0.92, -1.0], 48, n, { kabur: 8 })],
  ["naik", A0("n8"), (n) => k([1.5, 1.6, 1.6], [1.4, 1.55, 1.4], [0, 0.95, -1.3], [0, 0.95, -1.3], 48, n, { kabur: 8 })],
  ["membeli", A0("n9"), (n) => k([-0.9, 1.45, -2.4], [-0.8, 1.42, -2.3], [-0.3, 0.85, 0.5], [-0.3, 0.86, 0.5], 46, n, { kabur: 8 })],
  ["hapus", A0("r8"), (n) => k([0.55, 1.6, -0.3], [0.35, 1.55, -0.5], [-1.35, 1.35, -2.7], [-1.3, 1.32, -2.6], 54, n, { kabur: 8 })],
  ["lagi", A0("n10"), (n) => k([0.9, 2.3, 5.6], [0.75, 2.1, 5.1], [0, 1.0, -0.8], [0, 1.02, -0.9], 50, n)],
  ["saya-lagi", A0("m4"), (n) => k([0.55, 1.25, -1.25], [0.5, 1.22, -1.15], [-0.42, 0.9, 0.4], [-0.42, 0.95, 0.4], 44, n, { kabur: 8 })],
  ["aneh", A0("n11"), (n) => k([1.3, 1.6, 1.9], [1.2, 1.55, 1.7], [0, 0.95, -1.3], [0, 0.95, -1.3], 48, n, { kabur: 8 })],
  ["gratis", A0("j4"), (n) => k([0.85, 1.5, -2.3], [0.85, 1.45, -2.15], [1.4, 1.1, -0.5], [1.35, 1.13, -0.7], 46, n, { kabur: 12 })],
  ["bagaimana", A0("r9"), (n) => k([0.0, 1.5, -1.95], [0.0, 1.42, -1.7], [0.13, 0.88, 0.35], [0.12, 0.9, 0.35], 52, n, { kabur: 6 })],
  ["titipi", A0("m5"), (n) => k([0.65, 1.2, -1.0], [0.5, 1.16, -0.85], [-0.35, 0.92, 0.35], [-0.38, 0.93, 0.35], 42, n, { kabur: 15 })],
  ["tugas", A0("n12"), (n) => k([0.0, 1.4, 9.3], [0.0, 1.36, 8.8], [0, 0.95, 5.6], [0, 0.98, 5.6], 50, n, { kabur: 6 })],
  ["lari-ayu", A0("a3"), () => ikut("ayu", A0("a3"), 6.4)],
  ["lari-joko", A0("j5"), () => ikut("joko", A0("j5"), 6.6)],
  ["terisi", A0("n13"), (n) => k([1.7, 1.75, -2.7], [1.3, 1.7, -2.6], [-0.2, 0.75, 1.2], [0, 0.78, 1.1], 52, n)],
  ["catatan", A0("r10"), (n) => k([0.8, 1.38, 0.0], [0.75, 1.35, -0.1], [0, 1.08, -1.75], [0, 1.08, -1.75], 46, n, { kabur: 15 })],
  ["ketinggalan", A0("m6"), (n) => k([0.4, 1.15, -1.0], [0.3, 1.12, -0.85], [-0.45, 0.92, 0.35], [-0.45, 0.94, 0.35], 38, n, { kabur: 20 })],
  ["denda", A0("j6"), (n) => k([0.95, 1.35, -1.35], [0.9, 1.32, -1.2], [0.4, 0.9, 0.5], [0.4, 0.92, 0.45], 44, n, { kabur: 6 })],
  ["akhir", A0("n14"), (n) => k([0.05, 1.72, 0.6], [0.22, 2.3, 3.55], [0.05, 1.08, -1.7], [0.05, 0.85, -0.8], 50, n)],
]); })();
export const cerita = () => C;
export function shotDi(f: number): Adegan { return C.reduce((a, s) => (s.mulai <= f ? s : a), C[0]); }
