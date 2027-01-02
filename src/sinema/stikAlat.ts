// Alat bersama cerita stickman (truk, hajat): gerak tubuh, langkah, bukaan mulut, dan penyusun waktu adegan dari panjang ucapan.
// Gerakannya sama dengan pantaiCerita.ts.
import type { V3 } from "../AudioSystem";
import type { Jari, Pose, Siapa, Titik } from "./TokohKampung";

export type Orang = { siapa: Siapa; pos: V3; s: Pose; /** Tinggi tanah di bawah kaki kiri dan kanan (stikGerak.ts). Bila diisi, `pos[1]` boleh naik turun mengikuti tanah. */ /** Berdiri di atas benda tetapi tetap menghadap kamera (bukan di balik pintu). */ putar?: boolean; alas?: [number, number] };
export type KameraP = { dari: V3; ke: V3; fov: number; fokus: number; /** Kuat kabur di luar titik fokus; kosong = bawaan KlipStik. */ kabur?: number };
/** Kamera yang ikut bercerita (docs/ATURAN-VIDEO.md 26.11). */
export type Lensa = { /** Mendekat pelan saat tegang: [mulai, sampai, 0..1 dari jaraknya]. */ dorong?: [number, number, number]; /** Frame kejadian yang mengagetkan: kamera tersentak lalu reda. */ kaget?: number[]; /** Fokus berpindah: [frame, titik dunia, lama]. */ pindah?: [number, V3, number?][]; /** Kamera dipegang tangan, 0..1. */ genggam?: number; kabur?: number };
/** `t(id)` = frame ucapan itu mulai, dihitung dari awal adegan (negatif bila sudah mulai di adegan sebelumnya). */
export type T = (id: string, kata?: number) => number;
export type Shot<E> = { id: string; /** [id ucapan, jeda sebelumnya]. */ ucap?: [string, number][]; sisa?: number; /** 0 = lanjutan kalimat adegan sebelumnya. */ min?: number; /** Berakhir tepat saat kata ke-n ucapan itu mulai; sisanya terdengar di adegan berikutnya. */ potong?: [string, number];
  kamera: [V3, V3, V3, V3, number]; /** Pengali jarak kamera dari titik yang dilihat. */ jauh?: number; orang?: (g: number, n: number, t: T) => Orang[]; benda?: (g: number, n: number, t: T) => E; guncang?: (g: number) => number; lensa?: Lensa | ((t: T, n: number) => Lensa) };
export type Jadi<E> = { id: string; mulai: number; n: number; orang: (g: number) => Orang[]; benda: (g: number) => E | undefined; kamera: (g: number) => KameraP; t: T };
export const FPS = 30;
export const arahKe = (dari: V3, p: V3) => Math.atan2(dari[0] - p[0], dari[2] - p[2]);
export const jepit = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const halus = (a: number, b: number, x: number) => { const t = jepit((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const campur = (a: number, b: number, p: number) => a + (b - a) * p;
export const pegas = (g: number, g0: number, hz: number, redam: number) => { const t = (g - g0) / FPS; return t < 0 ? 0 : Math.exp(-redam * t) * Math.sin(2 * Math.PI * hz * t); };
/** Kunci gerak: [frame tiba, nilai, lama berpindah]. */
export const kunci = (g: number, k: [number, number, number?][]) => k.reduce((v, [f, x, l = 7]) => campur(v, x, halus(f - l, f, g)), k[0][1]);
export type Ubah = Partial<Omit<Pose, "kaki" | "tangan" | "jari">> & { kaki?: [Titik, Titik]; tangan?: [Titik, Titik]; jari?: [Jari, Jari]; ucap?: [string, number][]; /** Napas tidak menggeser pinggul dan tangan; dipakai stikGerak.ts supaya kaki dan pegangan terkunci. */ padat?: boolean };
const DIAM: [Titik, Titik] = [[-0.3, 0.66], [0.3, 0.66]];
/** Berjalan dari a ke b: telapak yang menapak diam di tanah, badan yang melewatinya. `layar` = arah kanan layar di dunia. */
export const jalan = (g: number, g0: number, g1: number, a: Titik, b: Titik, u: number, langkah: number, layar: Titik = [1, 0], lari = 0) => {
  const t = jepit((g - g0) / (g1 - g0)), r = 0.16, p = t < r ? (t * t) / (2 * r * (1 - r)) : t > 1 - r ? 1 - ((1 - t) ** 2) / (2 * r * (1 - r)) : (t - r / 2) / (1 - r);
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / (2 * langkah))), P = L / (2 * n), sx = (dx * layar[0] + dz * layar[1]) / L;
  const jarak = t > 0 && t < 1 ? 1 : 0, kaki = [0, 0.5].map((q, i) => { const h = (0.25 + p * n + q) % 1, tapak = h < 0.5, s = tapak ? 0.5 - h * 2 : -0.5 + (1 - Math.cos((h - 0.5) * 2 * Math.PI)) / 2, ang = tapak ? 0 : Math.sin((h - 0.5) * 2 * Math.PI) * (0.11 + 0.1 * lari) * jarak; return [(i ? 0.13 : -0.13) * (1 - 0.55 * Math.abs(sx) * jarak * Math.min(1, 6 * t * (1 - t) * 4)) + (jarak ? (s * P * sx) / u : 0), ang] as Titik; }) as [Titik, Titik];
  const ayun = Math.sin((0.25 + p * n) * 2 * Math.PI) * jarak;
  return { x: a[0] + dx * p, z: a[1] + dz * p, kaki, naik: -0.02 * jarak * (1 + lari) * Math.abs(Math.cos((0.25 + p * n) * 2 * Math.PI)), ayun: ayun * sx, bergerak: jarak * Math.min(1, 6 * t * (1 - t)), arah: Math.sign(sx) };
};

/** Terapkan gerak kamera bercerita di atas kamera dasar. Murni dari frame adegan. */
export const lensakan = (k: KameraP, L: Lensa, g: number): KameraP => {
  let dari = [...k.dari] as V3, ke = [...k.ke] as V3, fov = k.fov; const jauh = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  if (L.dorong) { const q = halus(L.dorong[0], L.dorong[1], g) * L.dorong[2]; dari = dari.map((v, i) => campur(v, ke[i], q)) as V3; }
  if (L.genggam) { const h = L.genggam; dari = [dari[0] + h * (0.035 * Math.sin(g / 11) + 0.018 * Math.sin(g / 4.7 + 1)), dari[1] + h * (0.03 * Math.sin(g / 8.3 + 2) + 0.014 * Math.sin(g / 3.9)), dari[2]]; }
  for (const f of L.kaget ?? []) { const a = pegas(g, f, 7.5, 6.5), b = pegas(g, f, 5.3, 6), t = (g - f) / FPS; dari = [dari[0] + 0.07 * b, dari[1] + 0.1 * a, dari[2]]; ke = [ke[0] + 0.05 * b, ke[1] + 0.12 * a, ke[2]]; if (t >= 0) fov *= 1 - 0.075 * Math.min(1, t * 9) * Math.exp(-1.6 * t); }
  let fokus = jauh(dari, ke); if (L.pindah?.length) fokus = L.pindah.reduce((v, [f, p, l = 12], i) => i ? campur(v, jauh(dari, p), halus(f, f + l, g)) : jauh(dari, p), fokus);
  return { dari, ke, fov, fokus, kabur: L.kabur ?? (L.pindah ? 34 : undefined) };
};
type Naskah = { baris: { id: string; siapa: string; teks: string; detik: number }[] };
export const buatAlat = (naskah: Naskah, bicara: Record<string, number[]>, kata: Record<string, [string, number][]>) => {
const UCAP = Object.fromEntries(naskah.baris.map((b) => [b.id, { siapa: b.siapa as Siapa | "narator", n: Math.ceil(b.detik * FPS) }]));
/** Bukaan mulut: keras suaranya, lalu menutup di huruf M, B, P. */
const mulut = (id: string, g: number) => {
  const m = bicara[id], w = kata[id], t = g / FPS;
  if (g < 0 || g >= m.length) return 0;
  let v = 0.18 + 0.72 * m[Math.floor(g)]; if (m[Math.floor(g)] === 0) v = 0.05;
  const i = w.reduce((a, x, k) => (x[1] <= t ? k : a), 0), akhir = i < w.length - 1 ? w[i + 1][1] : m.length / FPS, h = w[i][0].toLowerCase().replace(/[^a-z]/g, "");
  const lama = Math.min(akhir - w[i][1], h.length * 0.09), c = h[Math.min(h.length - 1, Math.floor(((t - w[i][1]) / lama) * h.length))];
  if (t - w[i][1] <= lama) { if ("mbp".includes(c)) v = 0; else if (c === "a") v = Math.min(1, v * 1.2); else if ("iuo".includes(c)) v *= 0.75; }
  return v;
};
const BENIH: Partial<Record<Siapa, number>> = { jupri: 5, karso: 23, tito: 13, ojek: 37, pasar: 51, ratna: 7, broto: 44, nisa: 19, tamuA: 61, tamuB: 29, tamuC: 71 };
/** Tubuh yang selalu hidup: napas, kedip, angin, dan gerak kecil saat bicara; `o` menimpa sisanya. */
const pose = (siapa: Siapa, g: number, o: Ubah, benih = 0): Pose => {
    const b = (BENIH[siapa] ?? 11 + ([...siapa].reduce((a, h) => a * 7 + h.charCodeAt(0), 3) % 67)) + benih, napas = Math.sin((g + b * 5) / (siapa === "tito" || siapa === "nisa" ? 7 : siapa === "karso" ? 12 : 10)), jeda = 74 + b, r = (g + b * 7) % jeda, kedip = r < 4 ? [0.55, 0.05, 0.05, 0.6][Math.floor(r)] : 1;
  let m = o.mulut ?? 0, tekan = 0;
  for (const [id, f] of o.ucap ?? []) if (UCAP[id].siapa === siapa && g >= f && g < f + UCAP[id].n) { m = Math.max(m * 0.4, mulut(id, g - f)); const e = bicara[id]; for (let i = 0; i < 6; i++) tekan += (e[Math.floor(g - f) - i] ?? 0) / 6; }
  const T = o.tangan ?? DIAM, hidup = o.padat ? 0 : 1, goyang = 0.012 * napas * hidup;
  return {
    condong: (o.condong ?? 0) + 0.008 * napas * hidup, naik: (o.naik ?? 0) + 0.006 * napas * hidup + 0.012 * tekan * hidup, kaki: o.kaki ?? [[-0.13, 0], [0.13, 0]],
    tangan: T.map(([x, y], i) => [x + (i ? 1 : -1) * goyang * 0.5, y + goyang + 0.03 * tekan * hidup]) as [Titik, Titik], jari: o.jari ?? ["genggam", "genggam"],
    kepala: [(o.kepala ?? [0, 0])[0], (o.kepala ?? [0, 0])[1] + 0.22 * tekan - 0.05], mata: o.mata ?? o.kepala ?? [0, 0], belakang: o.belakang ?? 0, miring: (o.miring ?? 0) + 0.02 * Math.sin(g / 19 + b) + 0.03 * tekan * Math.sin(g / 6),
    buka: (o.buka ?? 1) * kedip, alis: (o.alis ?? 0) + 0.35 * tekan, alisMiring: o.alisMiring ?? 0, senyum: o.senyum ?? 0.25, mulut: m, kaget: o.kaget ?? 0, keringat: o.keringat ?? 0, angin: 0.035 * Math.sin(g / 8 + b) + 0.02 * Math.sin(g / 3.7 + b * 2) + (o.angin ?? 0.03), poni: o.poni, bengkak: o.bengkak, ...(o.nyeker ? { nyeker: o.nyeker } : {}), ...(o.merah ? { merah: o.merah } : {}), ...(o.basah || o.kibar ? { basah: o.basah, kibar: o.kibar, waktu: g } : {}), ...(o.telapak ? { telapak: o.telapak } : {}), ...(o.lutut ? { lutut: o.lutut } : {}),
  };
};

const orang = (siapa: Siapa, g: number, x: number, z: number, o: Ubah, benih = 0, y = 0): Orang => ({ siapa, pos: [x, y, z], s: pose(siapa, g, o, benih) });
const susun = <E,>(NASKAH: Shot<E>[]) => {
  let mulai = 0, akhirUcap = 0; const abs: Record<string, number> = {};
  const JADI: Jadi<E>[] = NASKAH.map((s) => {
    const awal = mulai; let g = Math.max(0, s.ucap?.length || s.min === 0 ? akhirUcap - awal : 0);
    for (const [id, jeda] of s.ucap ?? []) { abs[id] = awal + g + jeda; g += jeda + UCAP[id].n; akhirUcap = awal + g; }
    const kataKe = (id: string, i: number) => Math.round(kata[id][i][1] * FPS);
    const n = s.potong ? abs[s.potong[0]] + kataKe(...s.potong) - 1 - awal : Math.max(s.min ?? 0, (s.ucap ? akhirUcap - awal : 0) + (s.sisa ?? 6));
    if (n < 12) throw new Error(`Adegan ${s.id} terlalu pendek: ${n}`);
    mulai += n;
    const t: T = (id, i = 0) => abs[id] - awal + (i ? kataKe(id, i) : 0), [a0, b0, c, d, fov] = s.kamera, J = s.jauh ?? 1, mundur = (p: V3, q: V3) => p.map((v, i) => q[i] + (v - q[i]) * J) as V3, a = mundur(a0, c), b = mundur(b0, d), lerp = (p: V3, q: V3, x: number) => p.map((v, i) => campur(v, q[i], x)) as V3;
    const lensa = typeof s.lensa === "function" ? s.lensa(t, n) : s.lensa;
    return { id: s.id, mulai: awal, n, t, orang: (x) => s.orang?.(x, n, t) ?? [], benda: (x) => s.benda?.(x, n, t),
      kamera: (x) => { const q = campur(x / n, halus(0, n, x), 0.6), dari = lerp(a, b, q), ke = lerp(c, d, q), k = s.guncang?.(x) ?? 0; const dasar: KameraP = { dari: [dari[0] + 0.01 * Math.sin((awal + x) / 23), dari[1] + 0.008 * Math.sin((awal + x) / 17) + k, dari[2]], ke: [ke[0], ke[1] + k * 0.6, ke[2]], fov, fokus: Math.hypot(...dari.map((v, i) => v - ke[i])) }; return lensa ? lensakan(dasar, lensa, x) : dasar; } };
  });
  const total = mulai;
  return { cerita: () => JADI, totalCerita: () => total, shotDi: (f: number) => JADI.reduce((a, s) => (s.mulai <= f ? s : a), JADI[0]),
    dialog: () => Object.entries(abs).map(([id, f]) => ({ id, siapa: UCAP[id].siapa as string, f, n: UCAP[id].n })) };
};
return { UCAP, orang, susun };
};
