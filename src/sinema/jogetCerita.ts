// "Lampunya Mati Kalau Dia Berhenti Joget": kantor di x = 0, kamar Raka di x = 20, aula di x = 40 (panggung z < 1, penonton menghadap -z).
import { Adegan, buatPanggung, diam, DUDUK_KURSI, Gaya, gayaBiasa, halus, jln, kamera, naikTurun, Orang3, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { Rupa } from "../tokoh3d/Tokoh3D";
import type { V3 } from "../tokoh3d/tinta";
import { bingkai as B, bukaMuka, dudukkan, pembidik } from "./stik3d/bidik";
import { DIPO, HARIS, LILIS, NARA } from "./stik3d/pemeran4";
import { DIREKTUR, RAKA, SINTA, YON } from "./stik3d/pemeran5";
import bicara from "./jogetBicara.json";
import kata from "./jogetKata.json";
import naskah from "./jogetNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 6], ["y1", 10], ["r1", 8], ["n2", 14], ["r2", 14], ["y2", 18], ["r3", 10], ["n3", 14], ["n4", 30], ["s1", 22], ["r4", 12], ["s2", 12], ["n5", 20], ["r5", 22], ["n6", 40], ["r6", 20], ["y3", 80], ["r7", 22], ["y4", 18], ["n7", 50], ["r8", 30], ["s3", 30], ["n8", 16], ["n9", 24], ["d1", 34], ["d2", 64]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 100, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const KR = 20, AU = 40, PANGGUNG = 0.3;
export const CCTV = A0("n4"), SIANG = A0("s1") - 8, LATIH = K("n5", 3) - 4, MALAM2 = A0("n6"), AULA = A0("n7"), STOP = K("n7", 8) + 4, BICARA = A0("r8") - 14, TOILET = A0("s3") - 12, PIDATO = A0("d1"), PADAM2 = E("d1") + 14, JOGET2 = E("d2") + 16;
export const tempat = (f: number): "kantor" | "kamar" | "aula" => (f < LATIH ? "kantor" : f < MALAM2 ? "kamar" : f < AULA ? "kantor" : "aula");
export const siang = (f: number) => (f >= SIANG && f < LATIH) || f >= AULA;
/** Kapan Raka diam (lampu padam sesudahnya) di kantor malam. */
const DIAM: T2[] = [[K("n2", 6) - 4, K("r2", 0) - 2], [K("r2", 0) + 2, K("r2", 2) - 2], [K("r2", 3) - 2, K("r2", 5) - 2], [K("n3", 7), E("n3") + 12], [K("r6", 2), E("y4") + 16]];
/** Lampu: [padam, nyala lagi]. */
export const PADAM: T2[] = [[K("n2", 9) - 1, K("r2", 0) - 6], [K("r2", 1) + 8, K("r2", 2) + 2], [K("r2", 4) + 8, K("r2", 5) + 2], [K("n3", 8), E("n3") + 15], [E("r6") + 12, E("y4") + 20], [PADAM2, JOGET2 + 8]];
/** 1 = terang, 0 = padam; berkedip sebentar sebelum padam dan saat menyala. */
export const lampu = (f: number) => { for (const [a, b] of PADAM) { if (f >= a && f < b) return 0; if ((f >= a - 7 && f < a - 5) || (f >= a - 3 && f < a - 1) || (f >= b + 2 && f < b + 4)) return 0; } return (f >= 12 && f < 14) || (f >= 17 && f < 19) ? 0 : 1; };
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3;
const LT: V3 = [0, 0.66, 0.92], ms = (s: string, naik = 0) => (f: number): V3 => { const q = A.mata(s, f); return [q[0], q[1] + naik, q[2]]; };
const L = { layar: v(0, 0.75, 1.0), raka: ms("raka"), yon: ms("yon"), sinta: ms("sinta"), kam: v(0.2, 1.35, 6), dir: ms("direktur", PANGGUNG), penonton: v(AU, 0.9, 4) };
/** Goyangan: pinggul, badan, dan langkah kecil di tempat. */
const goyang = (R: Rupa, f: number, k: number, laju = 4.3): Gaya => { const s = Math.sin(f / laju), x = 0.42 * R.badan[0] * R.r, r = R.r; return { pinggul: [0.22 * r * s * k, -0.07 * r * k * (0.5 + 0.5 * Math.cos(2 * f / laju)), 0], condong: [0, 0, -0.15 * s * k], angguk: [0.05 * k * Math.cos(2 * f / laju), 0, 0.13 * s * k], kaki: [[-x, 0.24 * r * Math.max(0, s) * k, 0.02], [x, 0.24 * r * Math.max(0, -s) * k, 0.02]], tekukKaki: [0.3 * Math.max(0, s) * k, 0.3 * Math.max(0, -s) * k] }; };
/** Seberapa kuat Raka bergoyang. */
const KUAT = (f: number) => { if (siang(f) && f < AULA) return 0; if (f >= AULA) return halus((f - JOGET2) / 10); if (f >= LATIH && f < MALAM2) return f < K("r5", 3) ? 1 : 0; return DIAM.reduce((a, [s, e]) => a * (1 - naikTurun(f, s, e, 5, 5)), 1); };
const J0: T2 = [0, 0.38], Y1: T2 = [1.2, 1.2];
const PERAN: Record<string, Peran> = {
  raka: { rupa: RAKA, benih: 5, jalan: [diam(J0), diam([-0.1, 1.45], SIANG), diam([KR, 1.15], LATIH), diam(J0, MALAM2), jln([AU - 2.2, -0.2], [AU + 0.25, -0.1], K("n7", 5) - 2, AULA, 8), diam([AU, 0.1], BICARA), diam([AU - 0.85, 0.15], PIDATO)],
    hadap: [[0, [0, 5]], [M["y1"] + 12, [0.5, 3]], [K("r1", 2), [0.1, 5]], [M["y2"], [0.7, 2]], [M["n3"], [0.1, 5]], [CCTV, [0, 5]], [SIANG, [1.0, 1.75]], [A0("n5"), [0.1, 5]], [LATIH, [KR, 5]], [MALAM2, [0, 5]], [M["y3"] + 8, [0.7, 1.9]], [AULA, [AU + 2, 0]], [K("n7", 6) + 18, [AU + 0.9, 0.2]], [BICARA, [AU, 5]], [PIDATO, [AU + 0.4, 3]], [JOGET2, [AU - 0.6, 5]]],
    lihat: [[0, L.layar], [20, v(0.3, 1.9, 2.4)], [44, L.layar], [M["y1"] + 8, L.yon], [K("r1", 2), L.layar], [K("n2", 4), v(0, 2.9, 0.9)], [K("n2", 6), v(0, 2.9, 0.9)], [M["r2"], L.layar], [K("r2", 2), L.kam], [K("r2", 3), L.layar], [K("r2", 5), L.kam], [M["y2"], L.yon], [K("n3", 2), L.kam], [K("n3", 8) + 3, v(0.6, 2.2, 3)], [CCTV, L.layar], [SIANG, L.sinta], [K("r4", 1) - 14, v(-0.8, 1.9, 3)], [K("r4", 2), L.sinta], [A0("n5"), L.sinta], [K("n5", 1), L.kam], [LATIH, v(KR, 0.5, 2.7)], [K("r5", 3), v(KR + 0.3, 1.2, 5)], [MALAM2, L.layar], [K("n6", 2), v(0.18, 0.95, 0.9)], [E("r6") + 30, v(0.3, 1.0, 5)], [M["y3"] + 8, L.yon], [K("r7", 3), v(0.3, 0.5, 2)], [K("r7", 4), L.yon], [K("y4", 2), v(1.0, 0.7, 1.4)], [E("y4") + 12, L.yon], [AULA, v(AU + 1.1, 1.2, 0.2)], [BICARA, L.penonton], [K("r8", 3), v(AU, 0.4, 1.4)], [K("r8", 6), L.penonton], [TOILET, v(AU - 0.45, 1.3, 3.6)], [M["n8"], L.penonton], [PIDATO, L.dir], [K("d1", 5), v(AU - 0.6, 0.3, 1.2)], [PADAM2 + 8, v(AU, 2.6, 2)], [E("d2") + 2, v(AU - 0.4, 1.2, 5)]],
    gaya: (f, b) => { const k = KUAT(f), g = goyang(RAKA, f, k), s = Math.sin(f / 4.3), kt = f < SIANG || (f >= MALAM2 && f < AULA), ng = 0.03 * Math.sin(f / 1.7) * (kt ? 1 : 0), up: V3 = [0.46 + 0.1 * s, 1.34 + 0.16 * Math.cos(f / 4.3), 0.2];
      const G = gayaBiasa(DLG, "raka", RAKA, f, b, [[-20, M["y1"] + 8, [-0.1, 0.74 + ng, 0.5], up], [M["y1"] + 8, K("r1", 2), [-0.44, 1.12, 0.2], [0.44, 1.12, 0.2]], [K("r1", 2), K("n2", 6) - 4, [-0.1, 0.74 + ng, 0.5], up], [K("n2", 6) - 4, E("n2") + 6, [-0.1, 0.74, 0.5], [0.1, 0.74, 0.5]], ...[0, 3].flatMap((i): [number, number, V3, V3][] => [[K("r2", i) - 2, K("r2", i + 2) - 3, [-0.1, 0.74 + ng, 0.5], [0.1, 0.74 - ng, 0.5]], [K("r2", i + 2) - 3, K("r2", i + 2) + 24, [-0.48, 1.3 + 0.16 * s, 0.16], [0.48, 1.3 - 0.16 * s, 0.16]]]), [M["y2"], K("n3", 7), [-0.1, 0.74 + ng, 0.5], up], [K("n3", 7), E("n3") + 12, [-0.16, 1.1, 0.34], [0.16, 1.1, 0.34], 0.012], [CCTV, SIANG, [-0.5, 1.36 + 0.18 * s, 0.1], [0.5, 1.36 - 0.18 * s, 0.1]], [K("r4", 0), K("r4", 1), null, [0.24, 1.3, -0.1]], [LATIH, K("r5", 3), [-0.52, 1.08 + 0.3 * s, 0.22], [0.52, 1.08 - 0.3 * s, 0.22]], [K("r5", 3) + 2, MALAM2, [-0.32, 0.78, 0.2], [0.2, 0.74, -0.24]], [MALAM2, M["y3"] + 4, [-0.1, 0.74, 0.5], [0.16, 0.98, 0.42]], [M["r7"], E("r7"), [-0.1, 0.9, 0.34], [0.1, 0.9, 0.34]], [E("y4") + 16, AULA, [-0.44, 1.26 + 0.14 * s, 0.16], [0.44, 1.26 - 0.14 * s, 0.16]], [BICARA, A0("n9") + 300, null, [0.1, 1.06, 0.3]], [PIDATO, E("d2") + 4, [-0.12, 0.72, 0.3], [0.12, 0.72, 0.3]], [JOGET2, TOTAL + 60, [-0.5, 1.3 + 0.2 * s, 0.16], [0.5, 1.3 - 0.2 * s, 0.16]]], [[0, 0.4, 0.2], [M["y1"] + 6, 1, -0.5], [K("r1", 2), 0.7, 0.5], [K("n2", 6), 0.9, -0.5], [K("r2", 2), 0.4, 1], [K("r2", 3), 0.1, 0], [K("r2", 5), 0.4, 1], [M["y2"], 0.5, 0], [M["r3"], 0.8, -0.3], [K("n3", 7), 1, -0.9], [CCTV, 0.3, 0.9], [SIANG, 0.9, -0.2], [K("r4", 1), 0.9, 0.9], [A0("n5"), 1, -0.6], [LATIH, -0.3, 0.5], [K("r5", 3), 1, -0.9], [MALAM2, 0.6, 0.1], [K("r6", 2), 0.9, -0.8], [M["r7"], 0.9, -0.6], [E("y4"), 0.6, 0.9], [AULA, 0.8, -0.2], [BICARA, 0.9, -0.4], [K("r8", 6), 0.7, -0.1], [M["s3"], 0.9, 0.2], [K("n8", 3), 0.7, 1], [PIDATO, 0.3, 0.3], [PADAM2, 1, -0.6], [E("d2") + 4, 0.8, 0.2], [JOGET2, 0.5, 1]]);
      if (f >= K("r5", 3) && f < MALAM2) { const t = halus((f - K("r5", 3)) / 6); return { ...G, condong: [0.42 * t, 0, 0.06 * t], angguk: [-0.3 * t, 0, 0] }; }
      if (f >= AULA && f < BICARA) return { ...G, y: PANGGUNG, pegang: [null, f >= STOP - 12 ? [AU + 0.72, PANGGUNG + 0.93, 0.13] : null] };
      const q = k > 0.02 ? { ...G, ...g } : G; return f >= AULA ? { ...q, y: PANGGUNG } : q; } },
  yon: { rupa: YON, benih: 23, jalan: [jln([2.6, 1.9], Y1, 4), diam([1.1, 1.25], M["y3"] - 30), diam([AU + 1.5, 5.6], AULA)], hadap: [[0, [0, 0.55]], [AULA, [AU, 0]]], lihat: [[0, L.raka], [K("n2", 4), v(0.2, 2.9, 0.9)], [M["r2"], L.raka], [K("y4", 2), v(0.7, 0.6, 2)], [K("y4", 4), L.raka], [AULA, v(AU, 1.5, 0)]],
    gaya: (f, b) => { const s = Math.sin(f / 4.3), ikut = halus((f - E("y4") - 18) / 8), G = gayaBiasa(DLG, "yon", YON, f, b, [[-20, E("r3") + 20, null, [0.16, 0.98, 0.4]], [M["y3"] - 30, K("y4", 2), null, [0.16, 0.98, 0.4]], [K("y4", 2), E("y4") + 12, [-0.42, 0.72, 0.18], [0.42, 0.72, 0.18]], [E("y4") + 16, AULA, [-0.44, 1.12 - 0.14 * s, 0.2], [0.44, 1.12 + 0.14 * s, 0.2]], [K("n8", 1), TOTAL + 90, null, [0.42, 1.52, 0.1]]], [[0, 0.3, -0.2], [M["y1"], 0.6, 0], [M["r2"], 1, -0.2], [M["y2"], 0.4, 0], [M["y3"], 0.5, -0.1], [M["r7"], 0.7, -0.1], [M["y4"], 0.5, 0.6], [E("y4"), 0.4, 1]]); return ikut > 0.02 && f < AULA ? { ...G, ...goyang(YON, f, 0.85 * ikut) } : G; } },
  sinta: { rupa: SINTA, benih: 41, jalan: [diam([1.05, 1.5], SIANG), diam([AU - 0.46, 3.22], AULA)], hadap: [[0, [0, 1.5]], [AULA, [AU, 0]]], lihat: [[0, L.raka], [K("s2", 5), v(0.4, 1.6, 4)], [A0("n5"), L.raka], [AULA, ms("raka", PANGGUNG)], [K("s3", 5), v(AU + 0.4, 1.1, 2)]],
    gaya: (f, b) => gayaBiasa(DLG, "sinta", SINTA, f, b, [[SIANG, LATIH, [-0.14, 0.94, 0.38], null], [M["s1"] + 30, E("s1"), null, [0.4, 1.2 + 0.1 * Math.sin(f / 3), 0.24]], [K("s2", 1), E("s2") + 4, null, [0.42, 1.24, 0.3]], [A0("s3") - 20, A0("n8"), null, [0.42, 1.5 + 0.03 * Math.sin(f / 5), 0.06]]], [[0, 0.7, 1], [M["r4"], 0.5, 0.8], [M["s2"], 0.9, 1], [A0("s3") - 20, 0.9, -0.2], [K("s3", 5), 0.8, 0.1]]) },
  direktur: { rupa: DIREKTUR, benih: 53, jalan: [diam([AU + 0.3, 0.05])], hadap: [[0, [AU + 0.15, 5]], [M["d2"] + 4, [AU - 0.4, 3]]], lihat: [[0, L.penonton], [K("d1", 1), ms("raka", PANGGUNG)], [K("d1", 3), L.penonton], [K("d1", 5), v(AU + 0.25, 0.4, 1.6)], [PADAM2 + 6, v(AU + 0.3, 2.6, 2)], [M["d2"] - 16, ms("raka", PANGGUNG)]],
    gaya: (f, b) => ({ ...gayaBiasa(DLG, "direktur", DIREKTUR, f, b, [[PIDATO, K("d1", 5) - 4, null, [0.08, 0.98, 0.34]], [K("d1", 5) - 4, M["d2"] - 10, [-0.1, 0.7, 0.34], [0.1, 0.7, 0.34]], [M["d2"] - 10, TOTAL + 90, null, [0.08, 0.98, 0.34]]], [[0, 0.1, 0.4], [K("d1", 5), 0, 0], [PADAM2 + 4, 0.9, -0.3], [M["d2"], 0.2, -0.3], [JOGET2 + 8, 0.6, 0.8]]), y: PANGGUNG, angguk: [0.3 * naikTurun(f, K("d1", 5) + 6, PADAM2 + 2, 10, 6), 0, 0] }) },
};
const A = P.buatOrang(PERAN, true), DD = dudukkan(P, KB), BD = pembidik(A, (x, z) => { const u = x - Math.round(x / 20) * 20; return Math.abs(u) < 2.5 && z > -1.2; });
/** Penonton aula: [id, rupa, x, z, alas, angkat tangan pada kata ke-]. Direktur mengangkat paling akhir. */
const DUDUKI: [string, Rupa, number, number, number, number][] = [["nara", NARA, AU - 1.42, 3.6, 0.34, 0], ["sinta", SINTA, AU - 0.46, 3.6, 0.34, -1], ["direktur", DIREKTUR, AU + 0.52, 3.6, 0.34, 5], ["dipo", DIPO, AU + 1.48, 3.6, 0.34, 1], ["haris", HARIS, AU - 0.95, 4.7, 0.34, 2], ["lilis", LILIS, AU + 0.05, 4.7, 0.34, 3]];
export const KURSI = DUDUKI.map(([, , x, z, t]) => [x, z, t] as [number, number, number]);
const penonton = (f: number): Orang3[] => DUDUKI.filter(([id]) => !(id === "sinta" && f >= TOILET && f < A0("n8")) && !(id === "direktur" && f >= PIDATO)).map(([id, R, x, z, alas, i], n) => { const a = i < 0 ? M["n8"] : K("n8", i) + 2, k = f < PIDATO ? halus((f - a) / 9) : 0, musik = f < STOP ? 1 : 0, tunduk = naikTurun(f, K("d1", 5) + 6 + n * 2, PADAM2 + 3, 10, 6), D = DUDUK_KURSI(R, alas), h = (alas + R.badan[1] * 0.74 * R.r), s = Math.sin(f / 4.3 + n), bw = R.badan[0] * R.r, tepuk = f >= JOGET2 + 4 ? 1 : 0, kiri: V3 = [-bw - 0.12, h + 0.46, 0.06], t0 = D.tangan![0], t1 = D.tangan![1]; void kiri;
  const naik: V3 = [bw + 0.1, h + 0.5, 0.05]; return DD(id, R, [x, z], f, { alas, rasa: f < STOP ? [0.3, 0.9] : f < M["r8"] ? [0.9, -0.2] : f < TOILET ? [0.8, -0.1] : f < PIDATO ? [0.6, 0.3 + 0.7 * k] : f < PADAM2 ? [0.1, 0.1] : f < JOGET2 ? [1, -0.4] : [0.5, 1], tunduk: 0.3 * tunduk + 0.06 * musik * s, toleh: f >= TOILET && f < A0("n8") ? (x < AU - 0.46 ? -0.4 : 0.4) : 0.08 * s * musik, tangan: tepuk || (musik && f < K("n7", 6) + 20) ? [[-0.05 - 0.05 * (1 + s), h + 0.02, 0.34], [0.05 + 0.05 * (1 + s), h + 0.02, 0.34]] : [t0, [t1[0] + (naik[0] - t1[0]) * k, t1[1] + (naik[1] - t1[1]) * k + 0.02 * k * s, t1[2] + (naik[2] - t1[2]) * k]] }); });
const orang0 = (f: number): Orang3[] => { const o = (s: string) => A.orang(s, f), T = tempat(f);
  if (T === "kamar") return [o("raka")];
  if (T === "kantor") return [o("raka"), ...(f < A0("n3") || (f >= A0("y3") && f < AULA) ? [o("yon")] : []), ...(f >= SIANG && f < LATIH ? [o("sinta")] : [])];
  return [...(f >= TOILET && f < A0("n9") ? [] : [o("raka")]), o("yon"), ...(f >= TOILET && f < A0("n8") ? [o("sinta")] : []), ...(f >= PIDATO ? [o("direktur")] : []), ...penonton(f)]; };
export const orang = (f: number): Orang3[] => { const s = shotDi(f); return bukaMuka(orang0(f), s.kamera(f - s.mulai)); };
/** Senter Pak Yon di sabuk yang menyala satu per satu. */
export const empat = (f: number) => (f >= K("y4", 2) && f < E("y4") + 14 ? Math.min(4, 1 + Math.floor((f - K("y4", 3)) / 8)) : 0);
export const pegang = (f: number) => ({ senter: f < E("r3") + 20 || (f >= A0("y3") && f < E("y4") + 16), hp: f >= K("n6", 2) - 6 && f < M["y3"] + 4, kopi: f >= SIANG && f < LATIH, mik: f >= BICARA && f < PIDATO ? "raka" : f >= PIDATO && f < TOTAL ? "direktur" : null });
export const LAPTOP = LT;

const C: Adegan[] = susunAdegan(TOTAL, [
  ["joget-ketik", 0, B(0.45, 2.3, 0.7, { fov: 52, y: 0.98, yk: 1.45, geser: 0.15, maju: 0.14, kabur: 2 })],
  ["sudah-tutup", A0("y1"), BD.muka("yon", A0("y1") + 20, 0.35, 1.9, { lain: ["raka"], turun: 0.2 })],
  ["sebentar", A0("r1") + 4, B(0.05, 1.25, 0.5, { fov: 46, y: 1.12, yk: 1.42, geser: 0.2, kabur: 7 })],
  ["sensor", A0("n2") + 4, (n) => kamera([0.5, 1.0, 3.7], [0.35, 1.05, 3.2], [0.05, 1.95, 0.6], [0.05, 1.7, 0.5], 56, n, { kabur: 2 })],
  ["mati", K("n2", 6) - 6, B(0.3, 1.9, 0.6, { fov: 50, y: 1.02, geser: 0.1, kabur: 4 })],
  ["goyang", A0("r2"), B(0, 1.5, 0.5, { fov: 48, y: 1.06, yk: 1.4, geser: -0.12, kabur: 5 })],
  ["lampu-belajar", A0("y2"), B(0.55, 2.2, 0.8, { fov: 50, y: 0.95, geser: 0.1, kabur: 4 })],
  ["kenapa", A0("r3"), BD.muka("raka", A0("r3"), 0.15, 2.15, { lain: ["yon"], dorong: 0.25 })],
  ["takut-gelap", A0("n3"), B(0, 1.35, 0.5, { fov: 46, y: 1.1, yk: 1.4, geser: 0.1, maju: 0.3, kabur: 6 })],
  ["cctv", CCTV, (n) => kamera([-2.1, 2.75, 3.9], [-2.1, 2.75, 3.9], [0.15, 0.75, 0.3], [0.15, 0.75, 0.3], 50, n)],
  ["lincah", SIANG, B(0.5, 2.1, 1.5, { fov: 50, y: 0.98, geser: 0.1, kabur: 5 })],
  ["lomba", A0("r4"), BD.muka("raka", A0("r4"), -0.35, 1.8, { lain: ["sinta"] })],
  ["direktur", A0("s2"), BD.muka("sinta", A0("s2"), 0.35, 1.85, { lain: ["raka"], turun: 0.2 })],
  ["mengaku", A0("n5"), BD.muka("raka", A0("n5"), 0.05, 1.75, { lain: ["sinta"], dorong: 0.3 })],
  ["tutorial", LATIH, B(KR, 1.8, 1.15, { fov: 50, y: 0.92, yk: 1.25, geser: 0.35, kabur: 3 })],
  ["pinggang", K("r5", 3) - 2, B(KR, 1.3, 1.15, { fov: 46, y: 1.02, yk: 1.3, geser: -0.3, kabur: 7, maju: 0.16 })],
  ["grup", MALAM2, B(0.05, 1.5, 0.5, { fov: 48, y: 1.05, geser: 0.25, kabur: 5 })],
  ["kesurupan", A0("r6"), BD.muka("raka", A0("r6"), 0.15, 1.75, { dorong: 0.15 })],
  ["gelap", E("r6") + 5, B(0.2, 2.4, 0.5, { fov: 50, y: 1.0, yk: 1.5, maju: -0.14, kabur: 2 })],
  ["kok-tidak", A0("y3"), B(0.55, 2.2, 0.8, { fov: 50, y: 0.98, geser: 0.05, kabur: 4 })],
  ["dari-kecil", A0("r7"), BD.muka("raka", A0("r7") + 10, 0.1, 1.75, { lain: ["yon"], dorong: 0.3 })],
  ["saya-juga", A0("y4"), BD.muka("yon", A0("y4"), 0.35, 1.85, { lain: ["raka"] })],
  ["empat", K("y4", 2) - 4, B(0.95, 1.5, 1.2, { fov: 46, y: 0.86, yk: 1.15, geser: -0.5, kabur: 6 })],
  ["berdua", E("y4") + 8, B(0.55, 2.3, 0.8, { fov: 50, y: 0.95, geser: 0.1, kabur: 3 })],
  ["aula", AULA, (n) => kamera([AU + 0.3, 2.75, 8.2], [AU + 0.2, 2.65, 7.5], [AU, 1.02, 0.6], [AU, 1.02, 0.6], 48, n, { kabur: 2 })],
  ["matikan", K("n7", 5) - 3, B(AU + 0.1, 1.75, 0, { fov: 56, y: 1.15, yk: 1.5, geser: 0.1, kabur: 4, x2: AU + 0.42 })],
  ["bukan-penari", BICARA, B(AU, 1.2, 0.1, { fov: 50, y: 1.38, yk: 1.6, geser: 0.18, kabur: 7, maju: 0.25 })],
  ["kalau-diam", K("r8", 6) - 4, B(AU, 1.7, 0.1, { fov: 56, y: 1.15, yk: 1.5, geser: -0.2, kabur: 4, maju: -0.12 })],
  ["toilet", TOILET, B(AU - 0.42, 1.8, 3.6, { arah: -1, fov: 50, y: 1.08, yk: 1.5, geser: 0.3, kabur: 5 })],
  ["angkat-tangan", A0("n8"), B(AU, 3.4, 3.8, { arah: -1, fov: 56, y: 1.0, yk: 1.85, geser: 0.1, kabur: 2, maju: -0.1 })],
  ["dianggap-tidak-ada", A0("n9"), (n) => kamera([AU + 0.3, 2.75, 8.2], [AU + 0.2, 2.65, 7.5], [AU, 1.02, 0.6], [AU, 1.02, 0.6], 48, n, { kabur: 2 })],
  ["hening", PIDATO, B(AU - 0.25, 1.85, 0.1, { fov: 58, y: 1.2, yk: 1.5, geser: 0.1, kabur: 4, maju: 0.05 })],
  ["sejenak", E("d1") + 2, (n) => kamera([AU + 0.3, 2.75, 8.2], [AU + 0.2, 2.65, 7.5], [AU, 1.02, 0.6], [AU, 1.02, 0.6], 48, n, { kabur: 2 })],
  ["tolong-joget", M["d2"] - 14, B(AU - 0.25, 1.75, 0.1, { fov: 56, y: 1.28, yk: 1.5, geser: 0.05, kabur: 4 })],
  ["penutup", JOGET2, (n) => kamera([AU - 0.1, 2.2, 5.9], [AU - 0.1, 2.75, 8.2], [AU - 0.2, 1.15, 0.6], [AU - 0.1, 1.02, 0.6], 48, n, { kabur: 2 })],
]);
export const cerita = () => C;
export const shotDi = (f: number): Adegan => { let s = C[0]; for (const x of C) if (f >= x.mulai) s = x; return s; };
/** Waktu kejadian untuk SFX tambahan di campuran akhir. */
export const bunyi = () => ({ padam: PADAM.map(([a]) => a), nyala: PADAM.map(([, b]) => b), ketik: [[0, M["y1"] + 8], [K("r1", 2), K("n2", 6) - 4], [K("r2", 0) - 2, K("r2", 1) + 8], [K("r2", 3) - 2, K("r2", 4) + 8], [M["y2"], E("r3")]], dangdut: [[K("n5", 5), K("r5", 3)], [K("n7", 3), STOP], [JOGET2 + 4, TOTAL]], tawa: [K("s3", 7) + 8] });
