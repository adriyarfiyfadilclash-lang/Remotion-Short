// Tubuh 3D tak terlihat: kerangka lengkap yang selalu punya semua anggota badan dengan panjang tetap.
import { campur, depan, jarak, kiri, kurang, panjang, Sisi, SISI, tambah, tinggiBerdiri, titikKali, Ukuran, V3 } from "./Anatomi";

export type Kaki = { p: V3; tapak: boolean };
export type Sasaran = {
  /** condong: 0 tegak, + ke depan, -1,5 telentang. miring: ke kiri. tunduk: kepala terhadap badan. */
  pinggul: V3; arah: number; condong?: number; miring?: number; tunduk?: number; putarBahu?: number; putarPinggul?: number;
  /** Bahu terangkat (meter), misalnya saat menarik napas, kedinginan, atau kaget. */ bahuNaik?: number;
  /** b: 0 = tangan santai, 1 = telapak tepat di `ke`. */
  tangan?: Partial<Record<Sisi, { ke: V3; b: number }>>;
  kaki: Record<Sisi, Kaki>;
};
type Anggota = Record<Sisi, V3>;
export type Rangka = {
  arah: number; condong: number; pinggul: V3; dada: V3; leher: V3; kepala: V3;
  bahu: Anggota; siku: Anggota; tangan: Anggota; pangkalPaha: Anggota; lutut: Anggota; pergelangan: Anggota; telapak: Record<Sisi, Kaki>;
  /** Kekurangan jangkauan (meter); lebih dari 0 berarti tokoh harus mendekat atau membungkuk. */
  kurang: Record<`${"tangan" | "kaki"}-${Sisi}`, number>;
  /** Sasaran pembentuknya, supaya lapisan kondisi bisa menumpang di atas gerak apa pun. */
  asal: Sasaran;
};

/** IK dua ruas. Panjang ruas tidak pernah berubah; bila sasaran terlalu jauh, kekurangannya dilaporkan. */
export const ik = (a: V3, ke: V3, l1: number, l2: number, tekuk: V3) => {
  const v = kurang(ke, a), n = panjang(v) || 1e-6;
  const d = Math.max(Math.abs(l1 - l2) + 1e-3, Math.min((l1 + l2) * 0.9995, n));
  const u = v.map((x) => x / n) as V3;
  const p = tambah(tekuk, u, -titikKali(tekuk, u)), np = panjang(p) || 1e-6;
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return { tengah: tambah(tambah(a, u, x), p, h / np), ujung: tambah(a, u, d), kurang: Math.max(0, n - d) };
};

export const susunRangka = (u: Ukuran, s: Sasaran): Rangka => {
  const c = s.condong ?? 0, maju = depan(s.arah), kr = kiri(s.arah), mi = s.miring ?? 0;
  const sumbu = (a: number): V3 => tambah(tambah([0, Math.cos(a) * Math.cos(mi), 0], maju, Math.sin(a) * Math.cos(mi)), kr, Math.sin(mi));
  const tegak = sumbu(c), krBahu = kiri(s.arah + (s.putarBahu ?? 0)), krPinggul = kiri(s.arah + (s.putarPinggul ?? 0));
  // Makin rebah, makin lengan mengikuti badan dan siku membuka ke samping, bukan ke bawah
  const rebah = Math.max(0, Math.min(1, (Math.abs(c) - 0.8) / 0.6));
  const dada = tambah(s.pinggul, tegak, u.badan);
  const leher = tambah(dada, tegak, u.leher);
  const r = { arah: s.arah, condong: c, pinggul: s.pinggul, dada, leher, kepala: tambah(leher, sumbu(c + (s.tunduk ?? 0)), u.rKepala * 1.36), telapak: s.kaki, asal: s } as Rangka;
  for (const k of ["bahu", "siku", "tangan", "pangkalPaha", "lutut", "pergelangan"] as const) r[k] = {} as Anggota;
  r.kurang = {} as Rangka["kurang"];
  for (const sisi of SISI) {
    const m = sisi === "kiri" ? 1 : -1;
    const bahu = tambah(tambah(dada, krBahu, m * u.bahu), tegak, s.bahuNaik ?? 0);
    const santai = tambah(tambah(tambah(bahu, [0, -(u.lenganAtas + u.lenganBawah) * 0.93, 0]), maju, 0.05), kr, m * 0.05);
    const t = s.tangan?.[sisi];
    const ke = t ? campur(santai, t.ke, t.b) : santai;
    // Siku ke belakang saat lengan tergantung, ke bawah dan samping saat tangan naik ke wajah
    const naik = Math.max(0, Math.min(1, ((ke[1] - bahu[1]) / (u.lenganAtas + u.lenganBawah) + 0.6) / 0.7));
    const l = ik(bahu, ke, u.lenganAtas, u.lenganBawah, campur(campur(tambah(tambah([0, -0.5, 0], maju, -1), kr, m * 0.5), tambah([0, -1, 0], kr, m * 0.7), naik), tambah([0, 0.1, 0], kr, m), rebah));
    const paha = tambah(s.pinggul, krPinggul, m * u.pinggul);
    const mataKaki = tambah(s.kaki[sisi].p, [0, u.pergelangan, 0]);
    const k = ik(paha, mataKaki, u.paha, u.betis, tambah(arahLutut(paha, mataKaki, s.arah), kr, m * 0.15));
    r.bahu[sisi] = bahu; r.siku[sisi] = l.tengah; r.tangan[sisi] = l.ujung;
    r.pangkalPaha[sisi] = paha; r.lutut[sisi] = k.tengah; r.pergelangan[sisi] = k.ujung;
    r.kurang[`tangan-${sisi}`] = l.kurang; r.kurang[`kaki-${sisi}`] = k.kurang;
  }
  return r;
};

/** Arah tekuk lutut yang benar untuk kaki dari `a` ke `b`: ke depan saat berdiri, ke atas saat kaki terjulur mendatar. */
export const arahLutut = (a: V3, b: V3, arah: number): V3 => {
  const [x, y, z] = kurang(b, a), k = kiri(arah), n = Math.hypot(x, y, z) || 1e-6;
  return [(y * k[2] - z * k[1]) / n, (z * k[0] - x * k[2]) / n, (x * k[1] - y * k[0]) / n];
};

/** Panggul turun secukupnya supaya kedua telapak tetap menyentuh pijakannya. */
export const tinggiPinggul = (u: Ukuran, x: number, z: number, arah: number, kaki: Record<Sisi, Kaki>) => {
  const L = (u.paha + u.betis) * 0.985;
  return Math.min(...SISI.map((s) => {
    const h = tambah([x, 0, z], kiri(arah), (s === "kiri" ? 1 : -1) * u.pinggul), p = kaki[s].p;
    return p[1] + u.pergelangan + Math.sqrt(Math.max(0, L * L - (h[0] - p[0]) ** 2 - (h[2] - p[2]) ** 2));
  }), tinggiBerdiri(u) + Math.max(kaki.kiri.p[1], kaki.kanan.p[1]));
};

/** Condong terkecil agar semua tangan sampai. Bila `sampai` false, tokoh harus mendekat; tangan tidak pernah dipanjangkan. */
export const condongAgarSampai = (u: Ukuran, s: Sasaran, dari = 0, maks = 0.7) => {
  const penuh = { ...s, tangan: Object.fromEntries(Object.entries(s.tangan ?? {}).map(([k, v]) => [k, { ...v!, b: 1 }])) };
  const kurangnya = (c: number) => { const r = susunRangka(u, { ...penuh, condong: c }); return Math.max(r.kurang["tangan-kiri"], r.kurang["tangan-kanan"]); };
  if (kurangnya(dari) === 0) return { condong: dari, sampai: true };
  if (kurangnya(maks) > 0) return { condong: maks, sampai: false };
  let a = dari, b = maks;
  for (let i = 0; i < 24; i++) { const t = (a + b) / 2; if (kurangnya(t) > 0) a = t; else b = t; }
  return { condong: b, sampai: true };
};

/** Titik berat kira-kira (kepala kartun lebih berat daripada kepala sungguhan). */
export const titikBerat = (r: Rangka): V3 => {
  const bagian: [V3, number][] = [[r.kepala, 0.22], [campur(r.pinggul, r.dada, 0.5), 0.42], [r.pinggul, 0.12],
    ...SISI.flatMap((s): [V3, number][] => [[r.siku[s], 0.04], [r.lutut[s], 0.08]])];
  return bagian.reduce<V3>((a, [p, m]) => tambah(a, p, m), [0, 0, 0]);
};
export { jarak };
