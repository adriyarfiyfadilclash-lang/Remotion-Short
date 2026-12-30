// Klip 10 detik "Angin Mana Berani": Lala berjalan menegur, Bang Rawi menyepelekan angin, ember terguling. Gambar dan suara membaca berkas ini.
import { bibirDi, Kata } from "../tokoh3d/bibir";
import { gerakJalan, Jalan, poseJalan } from "../tokoh3d/jalan";
import { LALA, POSE_LALA, POSE_RAWI, RAWI } from "../tokoh3d/rupa";
import type { Pose, Rupa } from "../tokoh3d/Tokoh3D";
import type { V3 } from "../tokoh3d/tinta";
import { buatDermaga, EMBER } from "./dermaga/dermagaCerita";
import naskah from "./anginNaskah.json";
import bicara from "./anginBicara.json";
import kataJ from "./anginKata.json";

export const LANTAI = 0.62;
const halus = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); }, campur = (a: number, b: number, t: number) => a + (b - a) * t;
type Siapa = "rawi" | "lala";
const B = Object.fromEntries((naskah.baris as { id: string; siapa: string; teks: string; detik: number }[]).map((b) => [b.id, b])), n = (id: string) => Math.ceil(B[id].detik * 30);
const KATA = kataJ as unknown as Record<string, Kata>, KERAS = bicara as Record<string, number[]>;

// Waktu: ucapan menentukan segalanya. Angin berembus tepat di ujung "mana berani?"
export const TOTAL = 300;
const L1 = 5, R1 = L1 + n("l1") + 5, HEMBUS = R1 + n("r1") - 9, W = buatDermaga(HEMBUS), GULING = HEMBUS + 12, BASAH = GULING + 9, L2 = BASAH + 12, R2 = Math.max(L2 + n("l2") + 26, TOTAL - n("r2") - 22);
export const WAKTU = { L1, R1, HEMBUS, GULING, BASAH, L2, R2 };
export const totalCerita = () => TOTAL;
export const dialog = () => [["l1", L1], ["r1", R1], ["l2", L2], ["r2", R2]].map(([id, f]) => ({ id: id as string, siapa: B[id as string].siapa, f: f as number, n: n(id as string) }));
export const keadaan = W.keadaan;

const JALAN: Record<Siapa, Jalan> = {
  lala: { dari: [0.38, -3.35], ke: [0.62, 0.12], mulai: -14, selesai: R1 + 4, langkah: 11 },
  rawi: { dari: [-0.52, 0], ke: [-0.45, 0.46], mulai: L2 + n("l2") - 2, selesai: L2 + n("l2") + 32, langkah: 2 },
};
const RUPA: Record<Siapa, Rupa> = { rawi: RAWI, lala: LALA };
export const gerak = (s: Siapa, f: number) => gerakJalan(RUPA[s], JALAN[s], f);
const mata = (s: Siapa, f: number): V3 => { const g = gerak(s, f); return [g.pos[0], LANTAI + (s === "rawi" ? 1.38 : 1.05), g.pos[1]]; };
const ember: V3 = [EMBER.x + 0.15, LANTAI + 0.1, EMBER.z];

/** Yang dilihat tokoh sejak frame tertentu. Mata sampai lebih dulu, kepala menyusul. */
const LIHAT: Record<Siapa, [number, (f: number) => V3][]> = {
  lala: [[-20, (f) => mata("rawi", f)], [GULING + 3, () => ember], [L2 - 4, (f) => mata("rawi", f)]],
  rawi: [[-20, () => [-2.5, 1.2, 3]], [L1 + 20, (f) => mata("lala", f)], [GULING + 5, () => ember], [L2 + 6, (f) => mata("lala", f)], [L2 + n("l2") + 4, () => ember], [R2 + 8, (f) => mata("lala", f)]],
};
const sudut = (s: Siapa, ke: V3, f: number): [number, number] => { const g = gerak(s, f), a = mata(s, f), dx = ke[0] - a[0], dz = ke[2] - a[2]; let y = Math.atan2(dx, dz) - g.arah; y = Math.atan2(Math.sin(y), Math.cos(y)); return [Math.max(-1.35, Math.min(1.35, y)), Math.atan2(a[1] - ke[1], Math.hypot(dx, dz))]; };
const arahLihat = (s: Siapa, f: number, lama: number, tunda: number): [number, number] => { const L = LIHAT[s]; let i = L.length - 1; while (i > 0 && L[i][0] + tunda > f) i--; const b = sudut(s, L[i][1](f), f); if (!i) return b; const a = sudut(s, L[i - 1][1](f), f), t = halus((f - L[i][0] - tunda) / lama); return [campur(a[0], b[0], t), campur(a[1], b[1], t)]; };
/** Titik kunci tangan: berpindah halus dan sampai di frame yang ditulis. */
const kunci = (K: [number, V3][], f: number): V3 => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= f) i++; if (i === K.length - 1 || f <= K[0][0]) return K[f <= K[0][0] ? 0 : i][1]; const t = halus((f - K[i][0]) / (K[i + 1][0] - K[i][0])); return K[i][1].map((v, j) => campur(v, K[i + 1][1][j], t)) as V3; };
const kedip = (s: Siapa, f: number) => { const d = [...LIHAT[s].slice(1).map((x) => x[0] + 3), ...(s === "lala" ? [30, 62, 118, 205, 262] : [44, 108, 150, 222, 284])].map((x) => Math.abs(f - x)); return Math.max(0, 1 - Math.min(...d) / 2.6); };
const kejut = (f: number, dari: number) => { const x = f - dari; return x < 0 ? 0 : Math.exp(-x / 7) * Math.sin(Math.min(Math.PI, x / 2.4)); };

export const tokoh = (s: Siapa, f: number): { rupa: Rupa; pose: Pose; pos: V3; arah: number; bawaan: V3; menapak: boolean[] } => {
  const g = gerak(s, f), w = W.keadaan(f), K = arahLihat(s, f, 13, 3), M = arahLihat(s, f, 4, 0), ucap = dialog().find((d) => d.siapa === s && f >= d.f && f < d.f + d.n);
  const m = ucap ? bibirDi(KATA[ucap.id], KERAS[ucap.id], B[ucap.id].detik, (f - ucap.f) / 30) : { mulut: 0, bibir: 1 }, keras = ucap ? KERAS[ucap.id][f - ucap.f] ?? 0 : 0;
  // Kepala mengambil sebagian besar arah pandang, badan sedikit, sisanya mata
  const kep = Math.max(-0.55, Math.min(0.55, K[0] * 0.6)), bdn = Math.max(-0.2, Math.min(0.2, K[0] * 0.2)), dorong = Math.max(0, w.angin - 0.75), J = kejut(f, GULING + 4), napas = Math.sin(f / 13 + (s === "lala" ? 1 : 0));
  const pandang: [number, number] = [Math.max(-1, Math.min(1, (M[0] - kep - bdn) * 1.6)), Math.max(-0.9, Math.min(0.6, -(M[1] - K[1] * 0.45) * 1.3))];
  const umum = { mulut: m.mulut, bibir: m.bibir, kedip: kedip(s, f), mata: pandang, kepala: [K[1] * 0.45 - keras * 0.05 - J * 0.12, kep, 0] as V3, condong: [0.012 * napas - J * 0.10, bdn, -0.10 * dorong] as V3, angin: [w.angin * Math.cos(g.arah), w.angin * Math.sin(g.arah)] as [number, number] };
  let P: Pose, bawaan: V3;
  if (s === "lala") {
    const l = gerak(s, f - 2), kaget = halus((f - GULING - 2) / 5) * (1 - halus((f - L2 + 2) / 8)), puas = halus((f - L2) / 8), goyang: V3 = [l.pinggul[0] * 0.7 + 0.03 * dorong, l.pinggul[1] * 0.9 + J * 0.05 + (ucap?.id === "l2" ? 0.03 * keras : 0), 0.012 * l.ayun];
    bawaan = [goyang[0], 0.345 + goyang[1], 0.47 + goyang[2]];
    P = { ...POSE_LALA, ...umum, tangan: [[-0.17, 0.68, 0.47], [0.17, 0.68, 0.47]].map((t) => t.map((v, i) => v + goyang[i]) as V3) as [V3, V3], senyum: 0.25 + 0.55 * puas - 0.35 * kaget, alis: 0.45 + 0.9 * kaget - 0.1 * puas, kepala: [umum.kepala[0], umum.kepala[1], 0.05 + 0.10 * puas] };
    if (kaget > 0.3 && !ucap) P = { ...P, mulut: 0.5 * kaget, bibir: 0.65 };
  } else {
    const angkat = 0.09 * halus((g.fase + 0.4) / 0.5) * halus((2.4 - g.fase) / 0.5), a = KATA.r1, awal = (i: number) => R1 + Math.round((a[Math.min(a.length - 1, i)]?.[1] ?? 0) * 30);
    const santai: V3 = [0.42, 0.62, 0.12], tepuk: V3 = [0.5, 0.98, 0.42], garuk: V3 = [0.375, 1.47, 0.02], kaget = halus((f - GULING - 3) / 5) * (1 - halus((f - L2 - 10) / 14)), malu = halus((f - R2 + 12) / 12);
    const tg = kunci([[R1 - 9, santai], [R1, tepuk], [R1 + 6, [0.52, 0.88, 0.44]], [R1 + 12, tepuk], [awal(1), [0.5, 0.92, 0.42]], [awal(2) + 3, [0.56, 1.16, 0.30]], [HEMBUS + 6, [0.57, 1.13, 0.30]], [GULING + 4, [0.56, 1.06, 0.30]], [GULING + 10, [0.55, 1.18, 0.36]], [L2 + 8, [0.55, 1.08, 0.34]], [L2 + n("l2") + 6, santai], [R2 - 12, santai], [R2 + 1, garuk]], f);
    const gr = malu * 0.028 * Math.sin((f - R2) * 1.15) * halus((f - R2) / 5);
    bawaan = [-0.52 + g.pinggul[0] * 0.4, angkat, 0.2 + 0.02 * g.ayun];
    P = { ...POSE_RAWI, ...umum, tangan: [[bawaan[0], 0.98 + angkat, bawaan[2]], [tg[0] - g.ayun * 0.02, tg[1] + gr, tg[2] + g.ayun * 0.12 * (1 - malu) + gr * 0.5]], siku: [[-0.9, -0.5, 0.1], [0.9, -0.7 + malu * 0.9, -0.2]], senyum: 0.75 - 1.5 * kaget - 0.25 * malu, alis: 0.35 + 0.95 * kaget + 0.35 * malu, kepala: [umum.kepala[0], umum.kepala[1], -0.04 - 0.10 * malu] };
    if (kaget > 0.3 && !ucap) P = { ...P, mulut: 0.85 * kaget, bibir: 0.7 };
  }
  return { rupa: RUPA[s], pose: poseJalan(P, g), pos: [g.pos[0], LANTAI, g.pos[1]], arah: g.arah, bawaan, menapak: g.kaki.map((k) => k.menapak) };
};

type Kam = { dari: V3; ke: V3; fov: number; kabur: number; fokus: V3 };
const S = (id: string, mulai: number, akhir: number, kamera: (g: number) => Kam) => ({ id, mulai, n: akhir - mulai, kamera });
const tangan = (g: number, k: number): V3 => [Math.sin(g / 17) * k, Math.sin(g / 23 + 1) * k * 0.7, 0];
const tambah = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const cerita = () => [
  // Mengiringi Lala dari samping depan, telapaknya terlihat
  S("jalan", 0, 34, (g) => { const p = gerak("lala", g).pos; return { dari: tambah([p[0] - 1.15, LANTAI + 0.9, Math.min(p[1] + 2.0, -0.75 + g * 0.004)], tangan(g, 0.012)), ke: [p[0] + 0.12, LANTAI + 0.68, p[1] + 0.1], fov: 52, kabur: 5, fokus: [p[0], 1.6, p[1]] }; }),
  S("datang", 34, R1 - 3, (g) => ({ dari: tambah([0.1, LANTAI + 0.95 - g * 0.001, 4.75 - g * 0.006], tangan(g, 0.01)), ke: [0.1, LANTAI + 0.95, 0], fov: 43, kabur: 0, fokus: [0, 1.6, 0.4] })),
  S("tenang", R1 - 3, GULING - 1, (g) => ({ dari: tambah([0.42 - g * 0.001, LANTAI + 1.36, 2.72 - g * 0.004], tangan(g, 0.008)), ke: [-0.27, LANTAI + 1.14, 0], fov: 41, kabur: 8, fokus: [-0.5, 1.95, 0] })),
  S("guling", GULING - 1, L2 - 3, (g) => ({ dari: tambah([2.15, LANTAI + 3.0 - g * 0.002, 3.95], tangan(g, 0.01)), ke: [0.14, LANTAI + 0.5, 0.5], fov: 43, kabur: 0, fokus: [0, 1, 0.6] })),
  S("tuh", L2 - 3, L2 + n("l2") + 5, (g) => ({ dari: tambah([0.02, LANTAI + 1.0, 2.6 - g * 0.004], tangan(g, 0.008)), ke: [0.64, LANTAI + 0.93, 0.1], fov: 38, kabur: 10, fokus: [0.6, 1.65, 0.3] })),
  S("akhir", L2 + n("l2") + 5, TOTAL, (g) => ({ dari: tambah([0.5 - g * 0.001, LANTAI + 0.85, 4.75 - g * 0.007], tangan(g, 0.01)), ke: [0.13, LANTAI + 0.86, 0.35], fov: 44, kabur: 0, fokus: [-0.3, 1.6, 0.6] })),
];
export const shotDi = (f: number) => { const C = cerita(); return C.find((s) => f < s.mulai + s.n) ?? C[C.length - 1]; };
