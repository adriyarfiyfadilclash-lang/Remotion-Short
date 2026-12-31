// Panggung bersama cerita stickman 3D: waktu disusun dari panjang ucapan, lalu setiap tokoh dihitung dari nomor frame global.
// Keadaan tokoh menetap antaradegan (skill bagian 23), jadi kamera boleh berpindah kapan saja tanpa merusak kesinambungan.
import { bibirDi, Kata } from "./bibir";
import { Gerak, gerakJalan, Jalan, poseJalan } from "./jalan";
import type { Pose, Rupa } from "./Tokoh3D";
import type { V3 } from "./tinta";

export const jepit = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const halus = (x: number) => { const t = jepit(x); return t * t * (3 - 2 * t); };
export const campur = (a: number, b: number, t: number) => a + (b - a) * t;
export const campurV = (a: V3, b: V3, t: number): V3 => [campur(a[0], b[0], t), campur(a[1], b[1], t), campur(a[2], b[2], t)];
export const naikTurun = (f: number, a: number, b: number, m = 8, k = m) => halus((f - a + m) / m) * (1 - halus((f - b) / k));
/** Kunci gerak: [frame tiba, nilai, lama berpindah]. */
export const kunciA = (f: number, k: [number, number, number?][]) => k.reduce((v, [t, x, l = 8]) => campur(v, x, halus((f - t + l) / l)), k[0][1]);
export const kunciV = (f: number, k: [number, V3, number?][]) => k.reduce<V3>((v, [t, x, l = 8]) => campurV(v, x, halus((f - t + l) / l)), k[0][1]);
export const kejut = (f: number, dari: number) => { const x = f - dari; return x < 0 ? 0 : Math.exp(-x / 7) * Math.sin(Math.min(Math.PI, x / 2.4)); };
const beda = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export type Gaya = Partial<Pose> & { /** Tangan ke titik dunia (memegang benda). null = biarkan. */ pegang?: [V3 | null, V3 | null]; /** Kaki dan pinggul ditentukan pose, bukan langkah. */ bebas?: boolean; /** Geser kepala dari arah pandang. */ angguk?: V3; y?: number };
export type Peran = { rupa: Rupa; jalan: (Jalan & { /** Berjalan mundur: badan tetap menghadap arah semula. */ mundur?: boolean; /** Lama berbelok (frame) di awal dan akhir jalan; tanpa ini badan ikut hentakan langkah pertama. */ belok?: number; /** Mulai berlaku tepat di frame ini (pergantian gambar), untuk berpindah tempat di luar layar. */ sejak?: number })[]; /** Arah hadap saat berdiri: [frame, titik dunia yang dihadapi]. */ hadap: [number, [number, number]][]; /** Yang dilihat: [frame, titik dunia]. */ lihat: [number, (f: number) => V3][]; gaya?: (f: number, bantu: { g: Gerak; r: number; bahu: (i: 0 | 1) => V3; lepas: [V3, V3] }) => Gaya; benih?: number };
export type Orang3 = { id: string; rupa: Rupa; pose: Pose; pos: V3; arah: number; kaki: { p: V3; menapak: boolean }[] };
type Naskah = { baris: { id: string; siapa: string; teks: string; detik: number }[] };
export type Kam = { dari: V3; ke: V3; fov: number; kabur?: number; fokus?: V3 };
export type Adegan = { id: string; mulai: number; n: number; kamera: (g: number) => Kam };

export const buatPanggung = (naskah: Naskah, bicara: Record<string, number[]>, kataJ: unknown, urut: [string, number][], LANTAI: number) => {
  const KATA = kataJ as Record<string, Kata>, B = Object.fromEntries(naskah.baris.map((b) => [b.id, b])), n = (id: string) => Math.ceil(B[id].detik * 30);
  const M: Record<string, number> = {}; let t = 0;
  for (const [id, jeda] of urut) { t += jeda; M[id] = t; t += n(id); }
  /** Frame ucapan selesai, dan frame kata ke-i dimulai. */
  const E = (id: string) => M[id] + n(id), K = (id: string, i: number) => M[id] + Math.round(KATA[id][Math.min(KATA[id].length - 1, i)][1] * 30);
  const dialog = () => urut.map(([id]) => ({ id, siapa: B[id].siapa, f: M[id], n: n(id) }));
  const D = dialog(), ucapan = (s: string, f: number) => D.find((d) => d.siapa === s && f >= d.f && f < d.f + d.n);

  /** `luwes`: berbalik badan memakai waktu sesuai besar sudutnya, dan berganti arah seketika hanya tepat saat tokoh pindah tempat di pergantian gambar. */
  const buatOrang = (PERAN: Record<string, Peran>, luwes = false) => {
    const pindah = (P: Peran, t0: number) => (luwes ? P.jalan.find((j) => j.sejak !== undefined && Math.abs(j.sejak - t0) <= 3)?.sejak : undefined);
    const ruas = (P: Peran, f: number): Peran["jalan"][number] => { let j = P.jalan[0]; for (const q of P.jalan) if (f >= (q.sejak ?? q.mulai - 5)) j = q; return j; };
    const dasar = (s: string, f: number) => {
      const P = PERAN[s], J = ruas(P, f), g = J.mundur ? gerakJalan(P.rupa, { ...J, dari: J.ke, ke: J.dari }, J.mulai + J.selesai - f) : gerakJalan(P.rupa, J, f), p = g.pos;
      const ke = (q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
      let h = ke(P.hadap[0][1]); for (const [t0, q] of P.hadap.slice(1)) { const b = beda(h, ke(q)), s0 = pindah(P, t0); h += b * (s0 !== undefined ? (f >= s0 ? 1 : 0) : halus((f - t0 + 5) / (luwes ? Math.max(10, Math.abs(b) * 9) : 10))); }
      return { g, pos: p, arah: h + beda(h, g.arah) * (J.belok ? halus((f - J.mulai + 6) / J.belok) * (1 - halus((f - J.selesai + J.belok * 0.6) / J.belok)) : luwes ? (J.sejak !== undefined && J.mulai - J.sejak <= 9 ? 1 : halus((f - J.mulai + 7) / 14)) * (1 - halus((f - J.selesai + 9) / 16)) * (J.selesai < J.mulai || J.mulai < 0 && J.selesai < 0 ? 0 : 1) : halus(g.jalan * 1.4)) };
    };
    const mata = (s: string, f: number): V3 => { const { pos, arah } = dasar(s, f), R = PERAN[s].rupa, y = PERAN[s].gaya ? 0 : 0; void arah; void y; return [pos[0], LANTAI + (R.kaki + R.badan[1] + 0.75) * R.r, pos[1]]; };
    const sudut = (s: string, q: V3, f: number, arah: number, a: V3): [number, number] => { void s; void f; const dx = q[0] - a[0], dz = q[2] - a[2]; return [jepit(beda(arah, Math.atan2(dx, dz)), -1.35, 1.35), Math.atan2(a[1] - q[1], Math.max(0.35, Math.hypot(dx, dz)))]; };
    const mentah = (s: string, f: number): Orang3 => {
      const P = PERAN[s], R = P.rupa, { r } = R, { g, pos, arah } = dasar(s, f), a = mata(s, f), b = P.benih ?? [...s].reduce((x, c) => x * 7 + c.charCodeAt(0), 3) % 61;
      const pandang = (lama: number, tunda: number) => P.lihat.slice(1).reduce<[number, number]>((v, [t0, q]) => { const s0 = pindah(P, t0), u = s0 !== undefined ? (f >= s0 ? 1 : 0) : halus((f - t0 - tunda) / lama), z = sudut(s, q(f), f, arah, a); return [campur(v[0], z[0], u), campur(v[1], z[1], u)]; }, sudut(s, P.lihat[0][1](f), f, arah, a));
      const KP = pandang(12, 3), MT = pandang(4, 0), u = ucapan(s, f), keras = u ? bicara[u.id][f - u.f] ?? 0 : 0, m = u ? bibirDi(KATA[u.id], bicara[u.id], B[u.id].detik, (f - u.f) / 30) : { mulut: 0, bibir: 1 };
      const kep = jepit(KP[0] * 0.62, -0.7, 0.7), bdn = jepit(KP[0] * 0.18, -0.2, 0.2), napas = Math.sin(f / 13 + b), jeda = 70 + b, kd = Math.min(...P.lihat.slice(1).map((x) => Math.abs(f - x[0] - 2)), Math.abs(((f + b * 7) % jeda) - 3));
      const bahuY = (R.kaki + R.badan[1] * 0.74) * r, bx = R.badan[0] * 0.86 * r, ayun = g.ayun * 0.2 * (r / 0.3);
      const lepas: [V3, V3] = [[-bx - 0.24 * r, bahuY - R.lengan * r * 0.93, 0.12 * r + ayun], [bx + 0.24 * r, bahuY - R.lengan * r * 0.93, 0.12 * r - ayun]];
      const G = P.gaya?.(f, { g, r, bahu: (i) => [i ? bx : -bx, bahuY, 0], lepas }) ?? {}, y = G.y ?? LANTAI;
      const C = Math.cos(arah), S = Math.sin(arah), lokal = (q: V3): V3 => { const x = q[0] - pos[0], z = q[2] - pos[1]; return [x * C - z * S, q[1] - y, x * S + z * C]; };
      const T = (G.tangan ?? lepas).map((q, i) => { const w = G.pegang?.[i]; if (w) return lokal(w); return [q[0], q[1] + 0.012 * napas + 0.03 * keras * (G.tangan ? 1 : 0), q[2]] as V3; }) as [V3, V3];
      const k0 = G.angguk ?? [0, 0, 0], c0 = G.condong ?? [0, 0, 0];
      const pose: Pose = { ...G, tangan: T, mulut: Math.max(m.mulut, u ? 0 : G.mulut ?? 0), bibir: u ? m.bibir : G.bibir ?? 1, kedip: Math.max(G.kedip ?? 0, Math.max(0, 1 - kd / 2.6)), senyum: G.senyum ?? 0.3, alis: (G.alis ?? 0.2) + 0.25 * keras,
        mata: G.mata ?? [jepit((MT[0] - kep - bdn) * 1.6, -1, 1), jepit(-(MT[1] - KP[1] * 0.5) * 1.3, -0.9, 0.6)],
        kepala: G.kepala ?? [jepit(KP[1] * 0.5, -0.5, 0.6) - keras * 0.06 + k0[0], kep + k0[1], 0.035 * Math.sin(f / 21 + b) + 0.05 * keras * Math.sin(f / 6) + k0[2]],
        condong: [c0[0] + 0.012 * napas + 0.03 * keras, c0[1] + (G.bebas ? 0 : bdn), c0[2]] };
      const jadi = G.bebas ? pose : (() => { const q = poseJalan(pose, g), h = G.pinggul; return h ? { ...q, pinggul: q.pinggul!.map((v, i) => v + h[i]) as V3, ...(G.kaki ? { kaki: G.kaki, tekukKaki: G.tekukKaki ?? [0, 0] } : {}) } : G.kaki ? { ...q, kaki: G.kaki, tekukKaki: G.tekukKaki ?? [0, 0] } : q; })();
      const kaki = (jadi.kaki ?? []).map((q, i) => ({ p: [pos[0] + q[0] * C + q[2] * S, y + q[1], pos[1] - q[0] * S + q[2] * C] as V3, menapak: G.bebas ? false : g.kaki[i].menapak && q[1] < 0.06 }));
      return { id: s, rupa: R, pose: jadi, pos: [pos[0], y, pos[1]], arah, kaki };
    };
    /** Tangan diratakan beberapa frame supaya tidak menyentak saat berganti pegangan. */
    const orang = (s: string, f: number): Orang3 => { const o = mentah(s, f), n = [-3, -2, -1, 1, 2, 3].map((d) => mentah(s, f + d)).filter((q) => Math.hypot(q.pos[0] - o.pos[0], q.pos[2] - o.pos[2]) < 0.4), T = [0, 1].map((i) => [0, 1, 2].map((k) => (o.pose.tangan[i][k] + n.reduce((a, q) => a + q.pose.tangan[i][k], 0)) / (n.length + 1)) as V3) as [V3, V3]; return { ...o, pose: { ...o.pose, tangan: T } }; };
    /** Tokoh yang posenya ditentukan utuh (berbaring, duduk, memanjat); mulutnya tetap mengikuti ucapan. */
    return { orang, mata, dasar };
  };
  return { M, E, K, n, dialog, ucapan, akhir: t, buatOrang };
};

/** Kamera tangan yang bergerak pelan; `goyang` untuk getaran benturan. */
export const kamera = (a: V3, b: V3, ka: V3, kb: V3, fov: number, n: number, o: { kabur?: number; fokus?: V3; goyang?: (g: number) => number } = {}) => (g: number): Kam => { const t = campur(g / n, halus(g / n), 0.6), d = campurV(a, b, t), q = o.goyang?.(g) ?? 0; return { dari: [d[0] + Math.sin(g / 17) * 0.01, d[1] + Math.sin(g / 23 + 1) * 0.008 + q, d[2]], ke: campurV(ka, kb, t), fov, kabur: o.kabur, fokus: o.fokus }; };
export const susunAdegan = (total: number, A: [string, number, (n: number) => (g: number) => Kam][]): Adegan[] => A.map(([id, mulai, k], i) => { const n = (A[i + 1]?.[1] ?? total) - mulai; if (n < 10) throw new Error(`Adegan ${id} terlalu pendek: ${n}`); return { id, mulai, n, kamera: k(n) }; });
/** Telentang: kepala ke arah belakang tokoh, muka ke atas. `naik` = tinggi alas di atas lantai. */
export const BARING = (R: Rupa, naik = 0): Gaya => { const { r } = R, h = R.badan[0] * r * 0.92 + naik; return { bebas: true, condong: [-Math.PI / 2, 0, 0], pinggul: [0, h - R.kaki * r, 0], kaki: [[-0.3 * r, naik + 0.28 * r, (R.kaki + 0.05) * r], [0.36 * r, naik + 0.28 * r, (R.kaki + 0.02) * r]], tekukKaki: [-1.35, -1.3], tangan: [[-(R.badan[0] + 0.75) * r, naik + 0.1 * r, -R.badan[1] * 0.35 * r], [(R.badan[0] + 0.75) * r, naik + 0.1 * r, -R.badan[1] * 0.3 * r]], kepala: [0.05, 0, 0] }; };
/** Duduk di lantai, kaki berselonjor. `rebah` = punggung bersandar ke belakang. */
export const DUDUK = (R: Rupa, rebah = 0.2): Gaya => { const { r } = R; return { bebas: true, condong: [-rebah, 0, 0], pinggul: [0, 0.12 * r - R.kaki * r, 0], kaki: [[-0.42 * r, 0.1 * r, (R.kaki - 0.05) * r], [0.5 * r, 0.1 * r, (R.kaki - 0.12) * r]], tekukKaki: [-1.0, -0.95], tangan: [[-(R.badan[0] + 0.4) * r, 0.15 * r, 0.3 * r], [(R.badan[0] + 0.4) * r, 0.15 * r, 0.3 * r]] }; };

export const campurPose = (a: Gaya, b: Gaya, t: number): Gaya => { const o: Record<string, unknown> = { ...a, ...b }; for (const k of ["condong", "pinggul", "kepala"] as const) o[k] = campurV(a[k] ?? [0, 0, 0], b[k] ?? [0, 0, 0], t); for (const k of ["kaki", "tangan"] as const) o[k] = [0, 1].map((i) => campurV(a[k]![i], b[k]![i], t)); o.tekukKaki = [0, 1].map((i) => campur(a.tekukKaki?.[i] ?? 0, b.tekukKaki?.[i] ?? 0, t)); return o as Gaya; };
export const TEGAK = (R: Rupa): Gaya => { const { r } = R, x = 0.42 * R.badan[0] * r, X = (R.badan[0] * 0.86 + 0.24) * r, y = (R.kaki + R.badan[1] * 0.74 - R.lengan * 0.93) * r; return { bebas: true, condong: [0, 0, 0], pinggul: [0, 0, 0], kaki: [[-x, 0, 0.02], [x, 0, 0.02]], tekukKaki: [0, 0], tangan: [[-X, y, 0.12 * r], [X, y, 0.12 * r]] }; };
/** Jongkok dengan tumit terangkat. */
export const JONGKOK = (R: Rupa, turun = 0.62): Gaya => { const T = TEGAK(R), { r } = R; return { ...T, condong: [0.22, 0, 0], pinggul: [0, -turun * R.kaki * r, -0.18 * r], kaki: [[-0.5 * R.badan[0] * r, 0.08 * r, 0.1 * r], [0.5 * R.badan[0] * r, 0.08 * r, 0.24 * r]], tekukKaki: [0.45, 0.3] }; };
/** Orang dengan pose utuh; `pandang` = arah mata, `pejam` = 1 mata tertutup. */
export const orangPose = (P: { ucapan: (s: string, f: number) => { id: string; f: number } | undefined }, bicara: Record<string, number[]>, id: string, rupa: Rupa, G: Gaya, pos: [number, number], arah: number, f: number, o: { pejam?: number; mata?: [number, number] } = {}): Orang3 => { const u = P.ucapan(id, f), k = G.angguk ?? [0, 0, 0], m = u ? bicara[u.id][f - u.f] ?? 0 : 0, kd = Math.max(0, 1 - Math.abs(((f + id.length * 13) % 83) - 3) / 2.6); return { id, rupa, arah, pos: [pos[0], G.y ?? 0, pos[1]], kaki: [], pose: { ...G, tangan: G.tangan!, kepala: [k[0] - 0.05 * m, k[1], k[2]], kedip: Math.max(o.pejam ?? 0, kd), mata: o.mata ?? [0, 0], mulut: 0.75 * m, bibir: 1 } }; };
/** Duduk di bangku setinggi `alas`; telapak di lantai. */
export const DUDUK_KURSI = (R: Rupa, alas = 0.3, condong = 0.06): Gaya => { const { r } = R, L = (R.kaki + 0.12) * r, h = alas + 0.1 * r, z = 0.86 * Math.sqrt(Math.max(0.01, L * L - h * h * 0.7)); return { bebas: true, condong: [condong, 0, 0], pinggul: [0, alas - R.kaki * r, 0], kaki: [[-0.4 * R.badan[0] * r, 0, z], [0.44 * R.badan[0] * r, 0, z - 0.03]], tekukKaki: [0, 0], tangan: [[-(R.badan[0] + 0.1) * r, alas + 0.55 * r, 0.95 * r], [(R.badan[0] + 0.1) * r, alas + 0.55 * r, 0.95 * r]] }; };
/** Berjalan dengan langkah wajar; `c` = frame per langkah. */
export const jln = (dari: [number, number], ke: [number, number], mulai: number, sejak?: number, c = 11): Jalan & { sejak?: number } => { const langkah = Math.max(2, Math.round(Math.hypot(ke[0] - dari[0], ke[1] - dari[1]) / 0.4)); return { dari, ke, mulai, selesai: Math.round(mulai + langkah * c), langkah, ...(sejak === undefined ? {} : { sejak }) }; };
/** Berdiri di satu titik sejak frame tertentu (pindah di pergantian gambar). */
export const diam = (p: [number, number], sejak = -30): Jalan & { sejak: number } => ({ dari: p, ke: [p[0], p[1] - 0.01], mulai: -20, selesai: -10, langkah: 1, sejak });
/** Kunci tangan: [dari, sampai, kiri, kanan, goyang]. null = biarkan. */
export type KunciTangan = [number, number, V3 | null, V3 | null, number?];
/** Gaya baku: tangan ikut berbicara, lalu ditimpa kunci cerita; `rasa` = [frame, alis, senyum]. */
export const gayaBiasa = (dialog: { siapa: string; f: number; n: number }[], s: string, R: Rupa, f: number, b: { bahu: (i: 0 | 1) => V3; lepas: [V3, V3] }, kunci: KunciTangan[], rasa: [number, number, number][], lain: Gaya = {}): Gaya => {
  let [kr, kn] = b.lepas; const [bx, sh] = b.bahu(1), r = R.r;
  dialog.filter((d) => d.siapa === s).forEach((d, i) => { const e = 0.92 * naikTurun(f, d.f + 3, d.f + d.n - 5, 8, 9), w = 0.13 * r * Math.sin(f / 4.6 + i), q: V3 = [bx + 0.42 * r, sh - 0.28 * r + w, 1.25 * r]; if (e <= 0) return; if (i % 3 !== 1) kn = campurV(kn, q, e); if (i % 3 !== 0) kr = campurV(kr, [-q[0], q[1] - 2 * w, q[2]], e); });
  for (const [a, z, L, N, g = 0] of kunci) { const e = naikTurun(f, a, z, 7, 8), w = g * Math.sin(f / 2.6); if (e <= 0) continue; if (L) kr = campurV(kr, [L[0], L[1] + w, L[2]], e); if (N) kn = campurV(kn, [N[0], N[1] + w, N[2]], e); }
  return { tangan: [kr, kn], alis: kunciA(f, rasa.map(([t, a]) => [t, a, 7])), senyum: kunciA(f, rasa.map(([t, , y]) => [t, y, 7])), ...lain };
};
