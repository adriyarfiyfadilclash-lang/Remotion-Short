// "Satu Kelas Botak di Hari Senin": ruang kelas di x = 0 (murid menghadap +z, guru di z 2,7), teras Salma di x = 20, halaman Ucup di x = 30.
import { Adegan, buatPanggung, diam, gayaBiasa, halus, jln, kamera, naikTurun, Orang3, Peran, susunAdegan } from "../tokoh3d/panggung";
import type { Rupa } from "../tokoh3d/Tokoh3D";
import type { V3 } from "../tokoh3d/tinta";
import { bingkai as B, bukaMuka, dudukkan, ratakan, Sikap } from "./stik3d/bidik";
import { KEPSEK, KEPSEKB, KEPSEKM, MIRA, MIRAR, RINI, SALMA, SALMAB, TEMANB, TEMANR, UCUP, UCUPR } from "./stik3d/pemeran6";
import bicara from "./botakBicara.json";
import kata from "./botakKata.json";
import naskah from "./botakNaskah.json";

const P = buatPanggung(naskah, bicara, kata, [["n1", 6], ["g1", 12], ["u1", 16], ["m1", 8], ["k1", 26], ["u2", 30], ["k2", 16], ["n2", 24], ["n3", 30], ["s1", 22], ["u3", 20], ["s2", 24], ["s3", 26], ["n4", 34], ["u4", 32], ["n5", 30], ["m2", 46], ["u5", 22], ["m3", 26], ["n6", 96], ["s4", 46], ["u6", 54], ["g2", 32], ["n7", 190], ["k3", 44]], 0);
const { M, E, K } = P, TOTAL = P.akhir + 158, A0 = (id: string) => M[id] - 5, DLG = P.dialog(), KB = bicara as Record<string, number[]>;
export const { dialog } = P, totalCerita = () => TOTAL, W = { M, E, K };
type T2 = [number, number];
export const RS = 20, RH = 30;
export const LENGKAP = K("n2", 7) - 3, TERAS = A0("n3"), KOSONG = K("n3", 9) - 3, TERAS2 = A0("s1"), HALAMAN = A0("n5"), CUKUR1 = E("n5") + 4, MIRA0 = A0("m2"), CUKUR2 = E("m3") + 8, ANTRE = E("m3") + 46, SENIN = A0("n6"), BUKA = E("g2") + 62, DUDUK = A0("n7") - 8, LEPAS = K("k3", 3) + 6, TAWA = E("k3") + 22;
export const tempat = (f: number): "kelas" | "teras" | "halaman" => ((f >= TERAS && f < KOSONG) || (f >= TERAS2 && f < HALAMAN) ? "teras" : f >= HALAMAN && f < SENIN ? "halaman" : "kelas");
/** Hari Jumat rambut masih lengkap dan cuaca cerah; Senin hujan. */
export const jumat = (f: number) => f >= LENGKAP && f < SENIN;
const v = (x: number, y: number, z: number) => () => [x, y, z] as V3;
export const UC: T2 = [-1.0, 0.3], SL: T2 = [0, 0.3], MI: T2 = [1.0, 0.3], TM: T2[] = [[-1.45, -0.95], [-0.5, -0.95], [0.5, -0.95], [1.45, -0.95]], PINTU: T2 = [-2.45, 2.35];
const PG: T2 = [0.55, 2.75], PK: T2 = [-0.45, 2.7], PS: T2 = [-1.3, 2.3], US: T2 = [RS - 0.46, 0.45], SS: T2 = [RS + 0.42, 0.45], UH: T2 = [RH + 0.72, 0.2], MH: T2 = [RH - 0.12, 0.5];
const L = { kelas: v(0, 0.95, 0.2), ucup: v(-1, 1.0, 0.4), mira: v(1, 1.0, 0.4), guru: (f: number) => A.mata("guru", f), kepsek: (f: number) => A.mata("kepsek", f), salma: (f: number) => A.mata("salma", f), ucupS: (f: number) => A.mata("ucup", f), miraH: v(MH[0], 1.0, MH[1]) };
const melambai = (f: number, a: number, b: number, per: number) => a + b * Math.sin(f / per);
const PERAN: Record<string, Peran> = {
  guru: { rupa: RINI, benih: 11, jalan: [diam(PG)], hadap: [[0, [0, -1]], [A0("k1") - 22, [0.1, -1]], [SENIN, [-0.3, 0]], [TAWA, [0, -1]]],
    lihat: [[0, L.kelas], [M["u1"], L.ucup], [M["m1"], L.mira], [A0("k1") - 22, L.kepsek], [SENIN, L.salma], [M["g2"], L.salma], [BUKA, v(-0.9, 0.3, 1.6)], [DUDUK, v(0, 1, 0.3)], [M["k3"] - 6, L.kepsek]],
    gaya: (f, b) => gayaBiasa(DLG, "guru", RINI, f, b, [[M["g1"] - 4, E("g1") + 8, [-0.42, 1.0, 0.18], [0.3, 1.34, 0.36], 0.05], [M["g2"] - 20, BUKA + 30, [-0.2, 1.0, 0.3], [0.26 + 0.1 * Math.sin(f / 2.4), 1.26, 0.32]], [BUKA + 30, M["k3"] - 8, [-0.08, 1.0, 0.36], [0.08, 1.0, 0.36]], [TAWA, TOTAL + 60, [-0.07, 1.22, 0.34], [0.07, 1.2, 0.34]]], [[0, -0.5, -0.4], [M["g1"] - 4, -0.9, -0.6], [M["u1"], 0.8, -0.3], [M["k1"], 0.7, -0.3], [SENIN, 0.8, 0], [M["g2"] - 14, 1, 0.4], [BUKA, 1, 0.5], [M["k3"], 1, 0.1], [LEPAS + 12, 0.8, 1]]) },
  kepsek: { rupa: KEPSEK, benih: 23, jalan: [jln([-2.2, 2.5], PK, A0("k1") - 22, M["k1"] + 20, 9)], hadap: [[0, [0, -1]], [SENIN, [-0.7, 0.2]], [DUDUK, [0, -1]]],
    lihat: [[0, L.kelas], [M["u2"], L.ucup], [E("u2") + 4, v(0.6, 2.2, 2.0)], [M["k2"], L.ucup], [SENIN, L.salma], [DUDUK, v(0, 1, 0.3)], [LEPAS + 10, v(0.45, 1.0, 1.5)], [TAWA, L.kelas]],
    gaya: (f, b) => gayaBiasa(DLG, "kepsek", KEPSEK, f, b, [[M["k1"], K("k1", 4) - 4, [-0.36, 1.1, 0.26], [0.1, 1.62, 0.3]], [K("k1", 4) - 4, E("k1") + 10, [-0.36, 0.9, 0.2], [0.3, 1.3, 0.4], 0.05], [E("u2") + 4, M["k2"] + 12, [-0.3, 1.58, 0.14], [0.3, 1.58, 0.14]], [M["k2"] + 12, E("k2") + 10, [-0.34, 0.9, 0.24], [0.28, 1.26, 0.42], 0.06], [K("k3", 3) - 12, LEPAS + 12, [-0.29, 1.58, 0.16], [0.29, 1.58, 0.16]], [LEPAS + 12, TAWA, [-0.13, 1.1, 0.44], [0.13, 1.1, 0.44]], [TAWA, TOTAL + 60, [-0.34, 0.86, 0.22], [0.56 + 0.07 * Math.sin(f / 2.6), 1.16 + 0.07 * Math.cos(f / 2.6), 0.22]]], [[0, -0.9, -0.5], [M["u2"] + 10, 0.9, -0.4], [M["k2"], -0.9, -0.5], [SENIN, 0.4, -0.2], [BUKA + 20, 1, -0.3], [DUDUK, 0.9, -0.4], [M["k3"], 0.8, 0], [LEPAS + 10, 0.9, 0.4], [TAWA, 0.7, 1]]) },
  salma: { rupa: SALMA, benih: 31, jalan: [diam(SS), diam(PINTU, SENIN), jln([PINTU[0], PINTU[1]], PS, K("n6", 9) - 4, M["s4"] - 12, 5)], hadap: [[0, [RS - 0.3, 1.6]], [SENIN, [0.1, 0.1]]],
    lihat: [[0, L.ucupS], [M["s1"] + 8, v(RS + 0.2, 0.4, 1.6)], [M["u3"], L.ucupS], [K("s2", 3), v(RS + 0.3, 0.5, 1.7)], [M["s3"] + 4, v(RS, 0.3, 1.6)], [K("s3", 5), L.ucupS], [A0("n4"), v(RS + 0.2, 0.5, 1.5)], [A0("u4"), L.ucupS], [SENIN, v(-1, 0.9, 0.6)], [K("n6", 9) + 26, L.ucup], [K("n6", 9) + 40, v(0.5, 1, -0.5)], [M["s4"] - 4, L.ucup], [M["g2"], L.guru], [E("g2") + 12, v(-0.4, 0.9, 0.3)], [BUKA - 8, v(-1.0, 0.5, 1.2)], [BUKA + 46, L.ucup]],
    gaya: (f, b) => gayaBiasa(DLG, "salma", SALMA, f, b, [[0, M["s3"] - 4, [-0.1, 0.62, 0.3], [0.1, 0.62, 0.3]], [M["s3"] - 4, A0("u4"), [-0.25, 1.06, 0.12], [0.25, 1.06, 0.12]], [A0("u4"), HALAMAN, [-0.1, 0.62, 0.3], [0.1, 0.62, 0.3]], [SENIN, M["s4"] - 12, [-0.2, 0.6, 0.24], [0.2, 0.6, 0.24]], [M["s4"] - 12, M["g2"], [-0.1, 0.72, 0.3], [0.1, 0.72, 0.3]], [BUKA - 40, BUKA + 12, [-0.25, 1.08, 0.12], [0.25, 1.08, 0.12]], [BUKA + 12, DUDUK, [-0.15, 0.52, 0.24], [0.15, 0.52, 0.24]]], [[0, 0.7, 0], [M["s1"] + 6, 0.9, -0.5], [K("s2", 3), 1, -0.6], [M["u4"], 1, -0.2], [SENIN, 0.9, -0.3], [K("n6", 9) + 24, 1, 0], [M["u6"], 1, 0.1], [M["g2"], 1, 0.2], [BUKA - 40, 1, -0.2], [BUKA + 40, 0.9, 0.9]]) },
  ucup: { rupa: UCUP, benih: 41, jalan: [jln([RS - 1.5, 1.3], US, TERAS - 10, TERAS + 42, 5), diam(US, TERAS2), diam([RH + 0.1, 0.4], HALAMAN), diam(UH, MIRA0)], hadap: [[0, [RS + 0.3, 1.5]], [HALAMAN, [RH - 0.1, 3]], [MIRA0, [RH - 0.2, 1.6]], [ANTRE, [RH - 0.4, 2.6]]],
    lihat: [[0, L.salma], [K("u4", 3), L.salma], [HALAMAN, v(RH + 0.35, 0.95, 0.8)], [K("n5", 5), (f) => [RH + 1.2, 0.6, 0.6]], [CUKUR1 - 6, v(RH, 1.3, 3)], [MIRA0, L.miraH], [CUKUR2, v(MH[0], 1.25, MH[1])], [ANTRE, v(RH - 1.2, 1.0, 0.5)]],
    gaya: (f, b) => gayaBiasa(DLG, "ucup", UCUP, f, b, [[TERAS, TERAS2 + 30, [-0.1, 0.68, 0.3], [0.1, 0.68, 0.3]], [M["u4"], E("u4") + 8, null, [0.05, 0.72, 0.3]], [HALAMAN, CUKUR1 - 6, null, [0.32, 0.6, 0.2]], [CUKUR1 - 6, MIRA0, [-0.24, 0.72, 0.14], [0.2 - 0.05 * Math.sin(f / 3), 1.12, 0.16]], [MIRA0, CUKUR2, [-0.16, 0.6, 0.2], [0.27, 0.7, 0.26]], [CUKUR2, ANTRE, [-0.3, 0.9, 0.24], [-0.16 + 0.12 * Math.sin(f / 4), 1.12, 0.32]], [ANTRE, SENIN, [-0.34, 0.9, 0.2], [0.24, 1.08, 0.24]]], [[0, 0.5, 0.7], [M["s1"] + 20, 0.9, -0.2], [M["s2"] + 20, 0.9, -0.4], [M["u4"] - 4, -0.2, 0.4], [HALAMAN, 0.3, 0.3], [CUKUR1 - 6, 0.9, -0.4], [MIRA0, 0.9, -0.1], [CUKUR2, 0.3, 0.2], [ANTRE, 0.7, 1]]) },
};
for (let i = 0; i < 4; i++) PERAN[`a${i}`] = { rupa: TEMANR[i], benih: 51 + i * 7, jalan: [diam([RH - 1.0 - i * 0.42, 0.25 - i * 0.42])], hadap: [[0, [RH + 0.3, 1.9]]], lihat: [[0, L.miraH]], gaya: (f, b) => gayaBiasa([], `a${i}`, TEMANR[i], f, b, [[0, TOTAL, i % 2 ? [-0.2, 1.06, 0.12] : null, null]], [[0, 0.8, i % 2 ? -0.3 : 0.5]]) };
const A = P.buatOrang(PERAN, true), DD = dudukkan(P, KB);
const mejaT: [V3, V3] = [[-0.17, 0.57, 0.34], [0.17, 0.57, 0.34]], angkat = (f: number, a: number, b: number): [V3, V3] => { const t = naikTurun(f, a, b, 8, 10), m = mejaT[1]; return [mejaT[0], [m[0] + 0.21 * t, m[1] + 0.52 * t, m[2] - 0.22 * t]]; };
/** Sikap tiap murid di bangkunya. */
const murid = (s: number) => (f: number): Sikap => { const g = f < SENIN, tawa = f >= TAWA - 4 ? 1 : 0, o: Sikap = { rasa: [0.1, -0.1], toleh: 0, tunduk: 0.04, t: mejaT, pejam: 0 }; // s: 0 Ucup, 1 Mira, 2 Salma, 3.. teman
  if (jumat(f)) return { ...o, rasa: [0.3, 0.8], toleh: s > 2 ? (s % 2 ? 0.45 : -0.45) : 0 };
  if (g) { o.rasa = f < M["g1"] - 4 ? [0, 0.1] : f < M["u2"] ? [0.9, -0.3] : f < M["n2"] ? [0.6, s === 0 ? -0.1 : 0.7] : [0.5, -0.1]; o.toleh = s === 0 ? (f >= M["m1"] + 4 && f < M["k1"] ? 0.5 : f >= M["k1"] ? 0.28 : 0) : s === 1 ? (f >= M["u1"] + 8 && f < M["m1"] ? -0.5 : 0) : f < M["n2"] ? 0 : 0.35 * Math.sin(s * 2.1); o.tunduk = s > 2 && f >= M["g1"] && f < M["u2"] ? 0.18 : 0.03; if (s === 0) o.t = f < M["m1"] + 30 ? angkat(f, M["u1"] - 6, M["m1"] + 26) : f >= M["u2"] - 6 && f < M["n2"] ? angkat(f, M["u2"] - 6, E("u2") + 14) : mejaT; if (s === 1) o.t = angkat(f, M["m1"] - 4, M["k1"] + 6); return o; }
  if (f < DUDUK) { const dr = s === 0 ? -0.1 : s === 1 ? -0.45 : TM[s - 3] ? -0.3 - 0.12 * TM[s - 3][0] : 0; o.toleh = f < K("n6", 9) ? 0 : dr; o.rasa = f < M["s4"] ? [0.7, 0.2] : f < BUKA + 30 ? [0.9, s === 0 && f >= M["u6"] - 4 ? 0.5 : 0.3] : [0.9, 1]; if (s === 0 && f >= M["u6"] - 8 && f < BUKA) o.t = [mejaT[0], [0.2 + 0.06 * Math.sin(f / 2.3), 0.86, 0.26]]; if (s === 1 && f >= M["g2"]) o.t = [[-0.16 + 0.05 * Math.sin(f / 2.7), 0.84, 0.28], mejaT[1]]; return o; }
  const k = f >= M["k3"] - 10; o.rasa = k ? [1, tawa ? 1 : LEPAS < f ? 0.6 : 0] : s === 2 ? [0.8, 0.9] : [0.7, 1]; o.toleh = k ? 0 : s === 2 ? (f < K("n7", 8) ? -0.5 : 0.5) : s === 0 ? 0.5 : s === 1 ? -0.5 : -0.25 * TM[s - 3][0]; if (tawa) { o.tunduk = -0.06 + 0.1 * Math.abs(Math.sin(f / 4.3 + s)); o.pejam = (f + s * 9) % 70 > 30 ? 0.8 : 0; if (s % 3 === 0) o.t = [[-0.07, 0.72, 0.28], [0.08, 0.7, 0.28]]; } return o; };
const rata = (s: number, id: string, R: Rupa, k: T2, f: number) => { const { t, ...q } = ratakan(murid(s), f, shotDi(f).mulai); return DD(id, R, k, f, { arah: -k[0] * 0.06, alas: 0.34, ...q, tangan: t }); };
const baris1 = (f: number): Orang3[] => [rata(0, "ucup", jumat(f) ? UCUPR : UCUP, UC, f), rata(1, "mira", jumat(f) ? MIRAR : MIRA, MI, f), ...(f >= DUDUK ? [rata(2, "salma", SALMAB, SL, f)] : [])], baris2 = (f: number): Orang3[] => TM.map((k, i) => rata(3 + i, `t${i}`, (jumat(f) ? TEMANR : TEMANB)[i], k, f));
/** Mira di kursi cukur. */
const miraC = (f: number): Orang3 => { const bt = f >= CUKUR2 + 30, { t, ...q } = ratakan((g): Sikap => ({ rasa: g < M["m3"] - 4 ? [0.9, -0.5] : g < CUKUR2 ? [-0.5, -0.4] : g < ANTRE ? [0.9, -0.6] : [0.8, 0.9], toleh: g < M["u5"] - 2 ? 0.35 : g < M["m3"] - 6 ? 0.4 : 0, tunduk: g > CUKUR2 && g < ANTRE ? 0.1 : 0.02, pejam: g > M["m3"] + 24 && g < ANTRE - 4 ? 1 : 0, t: g < M["m3"] - 6 ? [[-0.24, 0.72, 0.2], [0.24, 0.72, 0.2]] : g < ANTRE ? [[-0.18, 0.5, 0.26], [0.18, 0.5, 0.26]] : [[-0.2, 1.02, 0.14], [0.18, 0.5, 0.26]] }), f, shotDi(f).mulai); return DD("mira", bt ? MIRA : MIRAR, MH, f, { arah: 0.1, alas: 0.34, ...q, tangan: t }); };
const ganti = (o: Orang3, rupa: Rupa): Orang3 => ({ ...o, rupa });
/** Bidikan dari sisi papan tulis ke murid: guru tidak ikut; bidikan ke guru: baris belakang tidak ikut. */
export const keGuru = (id: string) => ["siapa-mulai", "mahkota", "dilarang", "alihkan", "bu-guru-gerah", "ya-sudah", "pak-gerah"].includes(id);
const orang0 = (f: number): Orang3[] => { const o = (s: string) => A.orang(s, f), T = tempat(f), id = shotDi(f).id, kp = () => ganti(o("kepsek"), f < M["k2"] + 10 ? KEPSEKM : f < LEPAS ? KEPSEK : KEPSEKB);
  if (T === "teras") return [ganti(o("ucup"), UCUPR), ganti(o("salma"), SALMA)];
  if (T === "halaman") return f < MIRA0 ? [ganti(o("ucup"), f < CUKUR1 + 26 ? UCUPR : UCUP)] : [o("ucup"), miraC(f), ...(f >= ANTRE ? [0, 1, 2, 3].map((i) => o(`a${i}`)) : [])];
  if (f >= KOSONG && f < TERAS2) return [...baris1(f), ...baris2(f)];
  if (keGuru(id)) return [...(id === "siapa-mulai" || f < SENIN ? [] : []), o("guru"), ...(f >= A0("k1") - 22 ? [kp()] : [])];
  const sl = f >= K("n6", 6) - 6 && f < DUDUK ? [ganti(o("salma"), f < BUKA ? SALMA : SALMAB)] : []; if (["pintu", "kenapa", "kupluk", "lihat-teman"].includes(id)) return sl; return [...baris1(f), ...baris2(f)]; };
export const orang = (f: number): Orang3[] => { const s = shotDi(f); return bukaMuka(orang0(f), s.kamera(f - s.mulai)); };
export const pintuBuka = (f: number) => (f < SENIN ? (f < M["n2"] ? 1 : 0) : halus((f - K("n6", 6)) / 26));
/** Kupluk dan rambut palsu sesudah dilepas: "pakai" = masih di kepala. */
export const kupluk = (f: number) => (f >= BUKA && f < DUDUK ? halus((f - BUKA) / 22) : f >= DUDUK ? 2 : -1), palsu = (f: number) => (f < LEPAS ? -1 : halus((f - LEPAS) / 16));
const D = (k: T2, y: number, sisi: number, jauh: number, o: { turun?: number; dorong?: number; fov?: number; kabur?: number } = {}) => (n: number) => kamera([k[0] + sisi, y + 0.1, k[1] + jauh], [k[0] + sisi * 0.92, y + 0.08, k[1] + jauh - Math.sign(jauh) * (o.dorong ?? 0.22)], [k[0], y - (o.turun ?? 0.14), k[1]], [k[0], y - (o.turun ?? 0.14), k[1]], o.fov ?? 44, n, { kabur: o.kabur ?? 8 });
const KELAS = (lebar: number, maju = 0.1, geser = 0.1) => B(0, lebar, 0.1, { fov: 52, y: 0.82, yk: 1.6, geser, maju, kabur: 2 });
const C: Adegan[] = susunAdegan(TOTAL, [
  ["satu-kelas", 0, KELAS(3.0, 0.2)],
  ["siapa-mulai", A0("g1"), D(PG, 1.5, 0.25, -2.0, { turun: 0.18, dorong: 0.35 })],
  ["saya-bu", A0("u1"), D(UC, 1.02, 0.25, 1.9, { turun: 0.12 })],
  ["bukan-saya", A0("m1") - 2, D(MI, 1.04, -0.25, 1.9, { turun: 0.12 })],
  ["mahkota", A0("k1") - 22, B(0.05, 2.35, 2.7, { fov: 60, y: 1.02, yk: 1.45, geser: 0.15, arah: -1, maju: 0.1, kabur: 3 })],
  ["dilarang", K("k1", 4) - 4, D(PK, 1.56, 0.2, -2.05, { turun: 0.18, dorong: 0.35 })],
  ["mahkota-miring", A0("u2") - 6, D(UC, 1.02, 0.3, 1.75, { turun: 0.1 })],
  ["alihkan", E("u2") + 4, D(PK, 1.56, -0.2, -2.0, { turun: 0.16, dorong: 0.3 })],
  ["tak-bilang", A0("n2"), KELAS(3.1, 0.06, -0.15)],
  ["masih-lengkap", LENGKAP, KELAS(3.1, 0.06, -0.15)],
  ["antar-pr", TERAS, B(RS - 0.15, 2.4, 0.4, { fov: 50, y: 0.86, yk: 1.3, geser: -0.3, maju: 0.12, kabur: 3 })],
  ["bangku-kosong", KOSONG, (n) => kamera([0.5, 1.35, 3.1], [0.3, 1.25, 2.6], [0, 0.55, 0.4], [0, 0.55, 0.4], 46, n, { kabur: 5 })],
  ["nggak-jadi", TERAS2, D(SS, 1.0, -0.35, 1.75, { turun: 0.14 })],
  ["sudah-sembuh", A0("u3"), D(US, 1.04, 1.0, 1.55, { turun: 0.14 })],
  ["rambut-belum", A0("s2"), B(RS + 0.1, 1.75, 0.5, { fov: 46, y: 0.82, yk: 1.2, geser: -0.25, kabur: 5 })],
  ["lihat-kepalaku", A0("s3"), D(SS, 1.0, -0.2, 1.7, { turun: 0.12, dorong: 0.35 })],
  ["tiga-sampai-enam", A0("n4"), B(RS + 0.1, 2.6, 0.45, { fov: 50, y: 0.48, yk: 1.3, geser: 0.1, kabur: 3 })],
  ["aku-jamin", A0("u4"), D(US, 1.04, 0.95, 1.5, { turun: 0.12, dorong: 0.3 })],
  ["cukuran-kambing", HALAMAN, B(RH + 0.7, 2.3, 0.4, { fov: 50, y: 0.76, yk: 1.2, geser: -0.2, maju: 0.1, kabur: 3 })],
  ["cukur-sendiri", CUKUR1, D([RH + 0.1, 0.4], 1.04, -0.2, 1.75, { turun: 0.1 })],
  ["dari-tk", MIRA0, D(MH, 1.02, -0.2, 1.8, { turun: 0.22 })],
  ["nggak-usah", A0("u5"), B(RH + 0.2, 1.8, 0.4, { fov: 48, y: 0.84, yk: 1.25, geser: 0.1, kabur: 4 })],
  ["cukur", A0("m3"), D(MH, 1.02, 0.15, 1.75, { turun: 0.16, dorong: 0.3 })],
  ["antrean", ANTRE, B(RH - 0.45, 3.0, 0.3, { fov: 50, y: 0.72, yk: 1.35, geser: 0.2, maju: 0.06, kabur: 2 })],
  ["senin-pagi", SENIN, KELAS(3.1, 0.1, -0.3)],
  ["pintu", K("n6", 6) - 6, (n) => kamera([-0.1, 1.35, -0.3], [-0.3, 1.28, 0.1], [-2.5, 0.85, 2.35], [-2.2, 0.85, 2.35], 48, n, { kabur: 3 })],
  ["semua-botak", K("n6", 9) + 28, KELAS(2.9, 0.12, -0.4)],
  ["kenapa", A0("s4") - 6, (n) => kamera([-0.66, 1.18, 0.62], [-0.74, 1.14, 0.78], [PS[0], 0.92, PS[1]], [PS[0], 0.92, PS[1]], 44, n, { kabur: 8 })],
  ["gerah", A0("u6") - 30, D(UC, 1.02, -0.3, 1.85, { turun: 0.1, dorong: 0.3 })],
  ["bu-guru-gerah", A0("g2") - 14, D(PG, 1.5, -0.3, -2.0, { turun: 0.18, dorong: 0.3 })],
  ["kupluk", E("g2") + 14, (n) => kamera([-0.52, 1.2, 0.2], [-0.66, 1.14, 0.5], [PS[0], 0.86, PS[1]], [PS[0], 0.86, PS[1]], 44, n, { kabur: 8 })],
  ["duduk-lagi", DUDUK, KELAS(2.7, 0.16, 0.2)],
  ["untukmu", K("n7", 11) - 4, D(SL, 1.0, 0.15, 2.1, { turun: 0.1, dorong: 0.4 })],
  ["ya-sudah", A0("k3") - 16, D(PK, 1.52, -0.15, -2.1, { turun: 0.2, dorong: 0.25 })],
  ["tertawa", TAWA, KELAS(2.9, 0.1, 0.1)],
  ["pak-gerah", TAWA + 62, B(-0.14, 2.45, 2.72, { fov: 60, y: 1.1, yk: 1.45, geser: -0.1, arah: -1, maju: 0.06, kabur: 4 })],
]);
export const cerita = () => C;
export const shotDi = (f: number): Adegan => { let s = C[0]; for (const x of C) if (f >= x.mulai) s = x; return s; };
export const bunyi = () => ({ lonceng: SENIN - 14, cukur: [[CUKUR1, CUKUR1 + 40], [CUKUR2, ANTRE - 2]], mbek: [HALAMAN + 30, ANTRE + 14], pintu: K("n6", 6), hujan: [[0, LENGKAP], [SENIN, TOTAL]], tawa: [TAWA + 2], siang: [[LENGKAP, SENIN]] });
void melambai;
