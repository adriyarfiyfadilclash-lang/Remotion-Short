// "Sandal Satu Masjid Hilang Saat Salat": semua adegan sebagai angka. Gambar, pemeriksa tubuh, dan suara membaca berkas ini.
import { berjalan, campur, depan, Emosi, kiri, Kunci, mulus, Rangka, Sisi, SISI, susunRangka, tambah, V3 } from "../CharacterSystem";
import { acak, Air, simulasi } from "../WorldSystem";
import { JUMLAH_SANDAL, KARUNG_KOSONG, letakAman, letakMasjid, LetakSandal, pijakan, SELOKAN, SisiSandal, SUMBATAN, TERAS_AMAN } from "./sandalTempat";
import { NamaPemeran, PEMERAN } from "./sandalTokoh";
import type { Mimik, Tangan } from "./TokohBersendi";
import bicara from "./sandalBicara.json";
import naskah from "./sandalNaskah.json";

export type Sudut = { dari: V3; ke: V3; fov: number; fokus?: number };
export type Letak3 = { pos: V3; rot: V3 };
export type Pelaku = { siapa: NamaPemeran; r: (f: number) => Rangka; mimik?: (f: number) => Partial<Mimik>; tangan?: (f: number) => Tangan; tanah?: (x: number, z: number) => number; dinamis?: boolean };
export type Shot = {
  id: string; n: number; /** 1 = 30 gambar per detik (kamera bergerak), 2 = 15 gambar per detik. */ tiap: 1 | 2;
  kamera: (f: number) => Sudut; /** Dorongan kamera halus di pascaproduksi: [awal, akhir, titik x, titik y]. */ zum: [number, number, number, number]; kilas?: boolean;
  air: (f: number) => Air; sampah: (f: number) => number; basah?: number;
  sandal: (i: number, s: SisiSandal, f: number) => Letak3 | null; sandalUjo?: (s: SisiSandal, f: number) => Letak3 | null;
  karung?: (f: number) => { pos: V3; isi: number; rot?: V3; skala?: number };
  orang: Pelaku[]; baris: { id: string; f: number }[];
};

const N = (...k: [number, number][]) => mulus<number>(k as Kunci<number>);
const W = (...k: [number, V3][]) => mulus<V3>(k as Kunci<V3>);
const tetap = <T,>(x: T) => () => x;
export const panjangBaris = (id: string) => Math.ceil(((naskah.baris as { id: string; detik?: number }[]).find((b) => b.id === id)!.detik ?? 3) * 30);
/** Bukaan mulut 0-1 menurut kerasnya rekaman. */
const ucap = (id: string, mulai: number) => (f: number) => (bicara as Record<string, number[]>)[id]?.[Math.floor(f - mulai)] ?? 0;

type Olah = {
  /** Panggul turun dan mundur (meter), badan condong tambahan. */ turun?: (f: number) => number; mundur?: (f: number) => number; condong?: (f: number) => number; tunduk?: (f: number) => number; miring?: (f: number) => number; bahuNaik?: (f: number) => number;
  /** Sasaran tangan di dunia dan kuatnya (0 = tetap santai). */ tangan?: Partial<Record<Sisi, (f: number) => { ke?: V3; /** Dari bahu: [keluar, atas, depan]. */ rel?: V3; b: number } | null>>;
};
/** Langkah kaki yang sungguhan, ditumpuk dengan gerak badan dan tangan. */
export const pelaku = (siapa: NamaPemeran, n: number, jalur: (f: number) => { x: number; z: number; arah: number }, o: Olah = {}, opsi: { emosi?: Emosi; tanah?: (x: number, z: number) => number } = {}) => {
  const u = PEMERAN[siapa].u, k = u.tinggi / 1.7, dasar = berjalan({ u, total: n, akar: jalur, tanah: opsi.tanah ?? pijakan, emosi: opsi.emosi ?? "netral" }), fase = acak(siapa.length * 7 + siapa.charCodeAt(0));
  return (f: number): Rangka => {
    const r = dasar(f), a = r.asal, napas = Math.sin(f / 11 + fase * 6);
    const s = {
      ...a, pinggul: tambah(tambah(a.pinggul, [0, -(o.turun?.(f) ?? 0) * k, 0]), depan(a.arah), -(o.mundur?.(f) ?? 0) * k),
      condong: (a.condong ?? 0) + (o.condong?.(f) ?? 0) + 0.008 * napas, tunduk: (a.tunduk ?? 0) + (o.tunduk?.(f) ?? 0), miring: o.miring?.(f), bahuNaik: 0.006 * napas + (o.bahuNaik?.(f) ?? 0),
    };
    const polos = susunRangka(u, { ...s, tangan: undefined });
    return susunRangka(u, { ...s, tangan: Object.fromEntries(SISI.map((q) => {
      const santai = tambah(polos.bahu[q], tambah(a.tangan![q]!.ke, r.bahu[q], -1), k * 0.97), t = o.tangan?.[q]?.(f), m = q === "kiri" ? 1 : -1;
      const ke = t?.rel ? tambah(tambah(tambah(polos.bahu[q], kiri(a.arah), m * t.rel[0] * k), [0, t.rel[1] * k, 0]), depan(a.arah), t.rel[2] * k) : t?.ke;
      return [q, { ke: ke ? campur(santai, ke, t!.b) : santai, b: 1 }];
    })) });
  };
};
const jalur = (...k: [f: number, x: number, z: number, arah: number][]) => { const x = N(...k.map((q) => [q[0], q[1]] as [number, number])), z = N(...k.map((q) => [q[0], q[2]] as [number, number])), a = N(...k.map((q) => [q[0], q[3]] as [number, number])); return (f: number) => ({ x: x(f), z: z(f), arah: a(f) }); };
const diam = (x: number, z: number, arah: number) => tetap({ x, z, arah });

// ---------- Air ----------
export const arus = (n: number, y: (f: number) => number, v: (f: number) => number) => simulasi<Air>(n, { y: y(0), v: v(0), jarak: 0 }, (x, f, dt) => ({ y: y(f), v: v(f), jarak: x.jarak + v(f) * dt }));
const airTinggi = (n: number) => arus(n, tetap(0.012), tetap(0.25));
const airSisa = (n: number) => arus(n, tetap(-0.05), tetap(0.6));
const airLancar = (n: number) => arus(n, tetap(-0.13), tetap(1.5));

// ---------- Sandal ----------
const rebah = (l: LetakSandal): Letak3 => ({ pos: l.pos, rot: [0, l.arah, 0] });
const diMasjid = (i: number, s: SisiSandal) => rebah(letakMasjid(i, s));
const diAman = (i: number, s: SisiSandal) => rebah(letakAman(i, s));
const tidakAda = () => null;
const tengah = (i: number) => campur(letakMasjid(i, "kiri").pos, letakMasjid(i, "kanan").pos, 0.5);
export const DASAR_KAKI = -0.23;
const diSelokan = () => DASAR_KAKI;

/** Memungut sandal dari undakan sambil bergeser ke -z; tangan kiri memungut, tangan kanan memegang mulut karung. */
const IRAMA = 19, KE_KARUNG = 9;
const memungut = (kolom: number[], mulai: number, n: number, raih?: (f: number) => number) => {
  const g = kolom.map((k, i) => ({ k, f: mulai + i * IRAMA, p: tengah(k) }));
  const z0 = g[0].p[2] + 0.42, x = -2.275;
  const zk: [number, number][] = [[0, z0], [g[0].f - 1, z0], ...g.slice(1).map((q) => [q.f - 1, q.p[2] + 0.42] as [number, number])];
  const z = N(...zk), mulut = (f: number): V3 => [-1.97, 0.68, z(f) - 0.3];
  const kiriKe = W([0, [x - 0.3, 0.45, z0 - 0.25]], ...g.flatMap((q) => [[q.f, tambah(q.p, [0.02, 0.075, 0])], [q.f + KE_KARUNG, [-2.08, 0.78, z(q.f + KE_KARUNG) - 0.27]], [q.f + KE_KARUNG + 2, [-2.08, 0.72, z(q.f + KE_KARUNG + 2) - 0.27]]] as [number, V3][]));
  const bungkuk = N([0, 0.6], ...g.flatMap((q) => [[q.f, 1.08], [q.f + KE_KARUNG, 0.5]] as [number, number][])), lama = g[g.length - 1].f + KE_KARUNG + 4, b = N([lama, 1], [lama + 12, 0]);
  const turun = N([0, 0.08], ...g.flatMap((q) => [[q.f, 0.17], [q.f + KE_KARUNG, 0.05]] as [number, number][]));
  return {
    ambil: g, z, mulut, lama, x,
    r: pelaku("ujo", n, (f) => ({ x, z: z(f), arah: Math.PI }), {
      condong: (f) => bungkuk(f) * b(f), turun: (f) => turun(f) * b(f), mundur: (f) => 0.15 * bungkuk(f) * b(f), tunduk: (f) => -0.35 * bungkuk(f) * b(f),
      tangan: { kiri: (f) => ({ ke: kiriKe(f), b: b(f) }), kanan: (f) => ({ ke: campur(tambah(mulut(f), [0.03, 0.02, 0.02]), [-1.86, 0.66, z(f) - 0.47], raih?.(f) ?? 0), b: b(f) }) },
    }),
    /** Sepasang sandal ikut tangan sejak dipungut sampai masuk karung. */
    sandal: (r: (f: number) => Rangka) => (i: number, s: SisiSandal, f: number): Letak3 | null => {
      const q = g.find((y) => y.k === i);
      if (!q || f < q.f) return diMasjid(i, s);
      if (f >= q.f + KE_KARUNG + 3) return null;
      const h = r(f).tangan.kiri, t = (f - q.f) / KE_KARUNG;
      return { pos: tambah(h, [0.012 * (s === "kiri" ? 1 : -1), -0.075 - 0.05 * t, s === "kiri" ? 0.02 : -0.02]), rot: [Math.min(1.35, t * 2.2), -Math.PI / 2 + (s === "kiri" ? 0.12 : -0.12), 0] };
    },
  };
};
const kedipDi = (siapa: string) => (f: number) => (f + Math.floor(acak(siapa.charCodeAt(1)) * 70)) % 83 > 79;
const muka = (siapa: NamaPemeran, m: (f: number) => Partial<Mimik>) => { const k = kedipDi(siapa); return (f: number): Partial<Mimik> => ({ kedip: k(f), ...m(f) }); };
const SAN: Tangan = { kiri: "santai", kanan: "santai" }, GEN: Tangan = { kiri: "genggam", kanan: "genggam" };
const J = 26; // jeda sesudah kalimat

// ================= 1. Mengambil sandal =================
const buat1 = (): Shot => {
  const n = 12 + panjangBaris("n1") + J + 6, p = memungut([11, 10, 9, 8, 7, 6, 5, 4, 3], 13, n), ikut = N([0, p.z(0) - 0.05], [n, p.z(n) + 0.15]);
  return {
    id: "ambil", n, tiap: 1, zum: [1, 1.05, 0.5, 0.6], air: airTinggi(n), sampah: tetap(1), basah: 0.7,
    kamera: (f) => ({ dari: [0.55, 1.25, ikut(f) + 0.02], ke: [-2.45, 0.66, ikut(f) - 0.55], fov: 52, fokus: 3 }),
    sandal: p.sandal(p.r), karung: (f) => ({ pos: tambah(p.mulut(f), [0, -0.555, -0.02]), isi: 0.42 + 0.028 * p.ambil.filter((q) => f >= q.f + KE_KARUNG).length, skala: 0.82 }),
    orang: [{ siapa: "ujo", r: p.r, mimik: muka("ujo", (f) => ({ engah: 0.45 + 0.2 * Math.sin(f / 5), ngotot: 0.35, merah: 0.4 })), tangan: tetap(GEN), dinamis: true }],
    baris: [{ id: "n1", f: 10 }],
  };
};
// ================= 2. Karung penuh, pergi, Dimas melihat =================
const buat2 = (): Shot => {
  const n = 8 + panjangBaris("n2") + J + 34, HO = 46, JL = 62, z0 = -0.72;
  const r = pelaku("ujo", n, jalur([0, -1.34, z0, Math.PI], [JL, -1.34, z0, Math.PI], [n, -0.95, z0 - (n - JL) * 0.027, Math.PI]), {
    condong: N([0, 0.5], [16, 0.72], [30, 0.72], [HO - 6, 0.55], [HO + 10, 0.2]), turun: N([0, 0.04], [HO - 8, 0.12], [HO + 8, 0]), mundur: N([0, 0.08], [HO - 6, 0.12], [HO + 10, 0]), tunduk: N([0, -0.1], [16, 0.15], [30, 0.15], [HO, -0.15]),
    tangan: { kanan: (f) => ({ ke: tanganKarung(f), b: 1 }), kiri: (f) => ({ ke: tambah(karungLantai, [-0.08, 0.6, 0.06]), b: N([0, 0.6], [12, 1], [HO - 4, 1], [HO + 8, 0])(f) }) },
  }, { emosi: "lelah" });
  const karungLantai: V3 = [-1.6, 0.125, z0 - 0.26], naik = N([HO - 6, 0], [HO + 12, 1]);
  const bahuKanan = (f: number): V3 => { const a = jalurBadan(f); return tambah(tambah([a.x, 0.98 + pijakan(a.x, a.z), a.z], kiri(a.arah), -0.17), depan(a.arah), 0.1); };
  const jalurBadan = jalur([0, -1.34, z0, Math.PI], [JL, -1.34, z0, Math.PI], [n, -0.95, z0 - (n - JL) * 0.027, Math.PI]);
  const tanganKarung = (f: number): V3 => campur(tambah(karungLantai, [0.03, 0.6, 0.04]), tambah(tambah(bahuKanan(f), [0, 0.02, 0]), depan(jalurBadan(f).arah), 0.2), naik(f));
  return {
    id: "pergi", n, tiap: 2, zum: [1, 1.07, 0.5, 0.45], air: airTinggi(n), sampah: tetap(1), basah: 0.7,
    kamera: tetap({ dari: [1.35, 1.35, -0.2], ke: [-2.6, 0.95, -1.55], fov: 54, fokus: 4 }),
    sandal: tidakAda,
    karung: (f) => {
      const t = naik(f), a = jalurBadan(f), h = r(f).tangan.kanan, pungggung = tambah(tambah(h, depan(a.arah), -0.42), [0, -0.5 + 0.012 * Math.sin(f * 0.8) * t, 0]);
      return { pos: campur(karungLantai, pungggung, t), isi: 0.95, skala: 0.86, rot: [-0.5 * t * Math.cos(a.arah - Math.PI), 0, 0.5 * t * Math.sin(a.arah - Math.PI)] };
    },
    orang: [
      { siapa: "ujo", r, mimik: muka("ujo", (f) => ({ engah: 0.6, ngotot: f > HO - 8 && f < HO + 8 ? 0.8 : 0.1, merah: 0.5 })), tangan: tetap({ kiri: "santai", kanan: "genggam" }), dinamis: true },
      { siapa: "dimas", r: pelaku("dimas", n, diam(-4.98, -2.72, Math.PI / 2 + 0.5), { tunduk: tetap(-0.05) }), mimik: muka("dimas", (f) => (f > 20 ? { kaget: 1 } : {})), tangan: tetap(SAN) },
    ],
    baris: [{ id: "n2", f: 8 }],
  };
};
// ================= 3. Jemaah keluar =================
const buat3 = (): Shot => {
  const D = 62, n = D + panjangBaris("r1") + 46;
  const masuk = (dx: number, x: number, z: number, z0: number, tunda: number, arah: number) => jalur([tunda, x - dx, z0, Math.PI / 2], [tunda + dx * 42, x, z, Math.PI / 2 - 0.05], [tunda + dx * 42 + 12, x, z, arah]);
  const tengok = (f0: number) => N([f0, 0], [f0 + 10, 0.34], [f0 + 34, 0.34], [f0 + 44, 0.05]);
  return {
    id: "bengong", n, tiap: 2, zum: [1, 1.09, 0.42, 0.42], air: airSisa(n), sampah: tetap(0.6), basah: 1, sandal: tidakAda,
    kamera: tetap({ dari: [0.95, 1.4, 1.9], ke: [-2.95, 0.88, -0.52], fov: 54, fokus: 4.4 }),
    orang: [
      { siapa: "rt", r: pelaku("rt", n, masuk(1.45, -2.72, -0.1, -0.35, 0, 1.15), { tunduk: tengok(44), tangan: { kiri: (f) => ({ rel: [0.16, -0.16, 0.26], b: N([D - 6, 0], [D + 6, 1])(f) }), kanan: (f) => ({ rel: [0.16, -0.16, 0.26], b: N([D - 6, 0], [D + 6, 1])(f) }) } }, { emosi: "netral" }), mimik: muka("rt", (f) => ({ kaget: f > 48 && f < D - 4 ? 1 : 0, bingung: f >= D - 4 ? 1 : 0, bicara: ucap("r1", D)(f) })), tangan: tetap(SAN) },
      { siapa: "andi", r: pelaku("andi", n, masuk(1.2, -2.78, -1.2, -0.9, 14, 1.0), { tunduk: tengok(62) }), mimik: muka("andi", (f) => ({ kaget: f > 62 ? 1 : 0 })), tangan: tetap(SAN) },
      { siapa: "haji", r: pelaku("haji", n, masuk(1.0, -3.45, 0.32, -0.3, 24, 1.2), { tunduk: tengok(66) }, { emosi: "lelah" }), mimik: muka("haji", (f) => ({ bingung: f > 66 ? 1 : 0 })), tangan: tetap(SAN) },
    ],
    baris: [{ id: "r1", f: D }],
  };
};
// ================= 4. Dimas menunjuk =================
const buat4 = (): Shot => {
  const n = 14 + panjangBaris("d1") + 36, a = Math.PI - 0.25, x = -1.35, z = -1.35, T = N([10, 0], [20, 1]);
  const arahTunjuk = (f: number): V3 => [-0.03, 0.03 + 0.05 * Math.sin(f * 0.55) * ucap("d1", 14)(f), 0.4];
  return {
    id: "tunjuk", n, tiap: 2, zum: [1, 1.08, 0.5, 0.45], air: airSisa(n), sampah: tetap(0.6), basah: 1, sandal: tidakAda,
    kamera: tetap({ dari: [1.45, 1.0, -0.75], ke: [-1.8, 0.84, -1.02], fov: 56, fokus: 2.9 }),
    orang: [
      { siapa: "dimas", r: pelaku("dimas", n, diam(x, z, a), { condong: (f) => 0.1 * T(f), tangan: { kanan: (f) => ({ rel: arahTunjuk(f), b: T(f) }) } }), mimik: muka("dimas", (f) => ({ bicara: ucap("d1", 14)(f), kaget: f < 14 ? 1 : 0 })), tangan: (f) => ({ kiri: "santai", kanan: f > 12 ? "tunjuk" : "santai" }) },
      { siapa: "rt", r: pelaku("rt", n, jalur([0, -2.72, -0.1, 1.15], [26, -2.72, -0.1, 1.15], [40, -2.72, -0.1, Math.PI - 0.4])), mimik: muka("rt", (f) => (f < 34 ? { bingung: 1 } : { marah: N([34, 0], [46, 1])(f) })), tangan: tetap(SAN) },
      { siapa: "andi", r: pelaku("andi", n, jalur([0, -2.78, -1.35, 1.0], [30, -2.78, -1.35, 1.0], [44, -2.78, -1.35, Math.PI - 0.5])), mimik: muka("andi", (f) => ({ kaget: f < 40 ? 1 : 0, marah: f >= 40 ? 1 : 0 })), tangan: tetap(SAN) },
    ],
    baris: [{ id: "d1", f: 14 }],
  };
};
// ================= 5. Berjalan cepat tanpa alas kaki =================
const LAJU = 1.1;
const rombongan = (n: number, z0: number): Pelaku[] => ([["rt", -0.35, 0, "marah"], ["andi", 0.12, 0.62, "marah"], ["haji", -0.75, 0.95, "marah"], ["wawan", -0.2, 1.4, "gugup"]] as [NamaPemeran, number, number, Emosi][]).map(([siapa, x, dz, emosi], i) => ({
  siapa, dinamis: true, r: pelaku(siapa, n + 20, (f) => ({ x, z: z0 + dz - (LAJU * f) / 30, arah: Math.PI }), { condong: tetap(0.1), tunduk: tetap(-0.1) }, { emosi }), tangan: tetap(GEN),
  mimik: muka(siapa, (f) => (i === 2 ? { bingung: 1 } : i === 3 ? { engah: 1 } : { marah: 1, ...(Math.floor(f / 45) % 2 ? { engah: 0.6 } : {}) })),
}));
const N3 = panjangBaris("n3");
const buat5a = (): Shot => {
  const n = 8 + Math.round(N3 * 0.56), o = rombongan(n, -2.6);
  return {
    id: "kejar", n, tiap: 1, zum: [1, 1, 0.5, 0.5], air: airSisa(n), sampah: tetap(0.6), sandal: tidakAda,
    kamera: (f) => { const z = -2.6 - (LAJU * f) / 30; return { dari: [1.5, 1.15, z - 1.15], ke: [-0.55, 0.9, z + 0.34], fov: 68, fokus: 2.6 }; },
    orang: [...o, { siapa: "dimas", dinamis: true, r: pelaku("dimas", n + 20, (f) => ({ x: 0.02, z: -3.2 - (LAJU * f) / 30, arah: Math.PI }), {}, { emosi: "senang" }), mimik: muka("dimas", tetap({})), tangan: tetap(SAN) }],
    baris: [{ id: "n3", f: 8 }],
  };
};
const buat5b = (): Shot => {
  const n = N3 - Math.round(N3 * 0.56) + J + 4, o = rombongan(n, -8.0);
  return {
    id: "kaki", n, tiap: 1, zum: [1, 1, 0.5, 0.5], air: airSisa(n), sampah: tetap(0.6), sandal: tidakAda, orang: o, baris: [],
    kamera: (f) => { const z = -8.0 - (LAJU * f) / 30; return { dari: [1.2, 0.3, z - 0.55], ke: [-0.4, 0.24, z + 0.5], fov: 42, fokus: 1.9 }; },
  };
};
// ================= 6. Karung kosong; 7. bunyi air =================
const PR: Record<string, [number, number]> = { rt: [1.12, -16.62], andi: [0.2, -17.05], haji: [0.72, -17.75], dimas: [0.02, -16.25] };
const buat6 = (): Shot => {
  const D = 52, n = D + panjangBaris("r2") + 44, a = 1.62, H = N([12, 0], [22, 1], [40, 2]), [x, z] = PR.rt;
  const mulut0 = tambah(KARUNG_KOSONG, [0, 0.17, 0]), angkat: V3 = [x + 0.36, 1.02, z - 0.05];
  const genggam = (f: number): V3 => { const h = H(f); return h <= 1 ? mulut0 : tambah(campur(mulut0, angkat, h - 1), [0, 0.03 * Math.sin(f * 0.9) * (f > D && f < n - 30 ? 1 : 0), 0]); };
  const r = pelaku("rt", n, diam(x, z, a), { condong: N([4, 0.05], [20, 0.62], [40, 0.05]), turun: N([4, 0], [20, 0.05], [40, 0]), mundur: N([4, 0], [20, 0.08], [40, 0]), tangan: { kanan: (f) => ({ ke: genggam(f), b: Math.min(1, H(f)) }) } }, { tanah: tetap(0) });
  return {
    id: "karung", n, tiap: 2, zum: [1, 1.1, 0.55, 0.45], air: airSisa(n), sampah: tetap(0.6), sandal: tidakAda,
    kamera: tetap({ dari: [-0.35, 1.2, -14.35], ke: [1.12, 0.9, -16.8], fov: 50, fokus: 2.9 }),
    karung: (f) => (H(f) <= 1 ? { pos: KARUNG_KOSONG, isi: 0 } : { pos: tambah(r(f).tangan.kanan, [0, -0.5, 0]), isi: 0.3, skala: 0.95 }),
    orang: [
      { siapa: "rt", r, mimik: muka("rt", (f) => ({ marah: 1, bicara: ucap("r2", D)(f) })), tangan: tetap({ kiri: "genggam", kanan: "genggam" }), tanah: tetap(0), dinamis: true },
      { siapa: "andi", r: pelaku("andi", n, diam(...PR.andi, 1.5), { tunduk: N([D + 10, 0], [D + 18, 0.14], [D + 26, -0.02], [D + 34, 0.14]) }, { tanah: tetap(0) }), mimik: muka("andi", tetap({ marah: 1 })), tangan: tetap(GEN), tanah: tetap(0) },
      { siapa: "haji", r: pelaku("haji", n, diam(...PR.haji, 1.3), {}, { tanah: tetap(0) }), mimik: muka("haji", tetap({ bingung: 1 })), tangan: tetap(SAN), tanah: tetap(0) },
      { siapa: "dimas", r: pelaku("dimas", n, diam(...PR.dimas, 1.7), { tunduk: tetap(-0.1) }, { tanah: tetap(0) }), mimik: muka("dimas", tetap({})), tangan: tetap(SAN), tanah: tetap(0) },
    ],
    baris: [{ id: "r2", f: D }],
  };
};
export const BUNYI_AIR = 42;
const buat7 = (): Shot => {
  const n = 132, B = BUNYI_AIR, menoleh = (x: number, z: number, a: number, t: number): Olah & { j: ReturnType<typeof jalur> } => ({ j: jalur([0, x, z, a], [B + t, x, z, a], [B + t + 13, x, z, -Math.PI / 2 - 0.45]), bahuNaik: N([B + t - 2, 0], [B + t + 3, 0.03], [B + t + 22, 0]) });
  const o = ([["rt", 1.62, 2], ["andi", 1.5, 6], ["haji", 1.3, 9], ["dimas", 1.7, 0]] as [NamaPemeran, number, number][]).map(([s, a, t]): Pelaku => { const m = menoleh(...PR[s], a, t); return { siapa: s, r: pelaku(s, n, m.j, m, { tanah: tetap(0) }), tanah: tetap(0), tangan: tetap(SAN), mimik: muka(s, (f) => (f < B + t ? (s === "haji" || s === "dimas" ? {} : { marah: 1 }) : f < B + 42 ? { kaget: 1 } : { bingung: 1 })) }; });
  return {
    id: "menoleh", n, tiap: 2, zum: [1, 1.12, 0.5, 0.4], air: airSisa(n), sampah: tetap(0.6), sandal: tidakAda, orang: o, baris: [],
    kamera: tetap({ dari: [-0.55, 1.2, -14.4], ke: [0.75, 0.95, -16.9], fov: 54, fokus: 2.9 }),
    karung: tetap({ pos: KARUNG_KOSONG, isi: 0 }),
  };
};
// ================= 8. Mang Ujo di selokan =================
const TARIK = 34;
const buat8 = (): Shot => {
  const D = 52, L = D + panjangBaris("u1") + 24, n = L + 84, z0 = SUMBATAN[2] + 0.73, a = Math.PI;
  const t = (f: number) => (f >= L ? 1 : (((f + 8) % TARIK) / TARIK));
  const jauh = (f: number) => (f >= L ? N([L, 0.2], [L + 5, 1], [L + 12, 1])(f) : t(f) < 0.35 ? 0 : t(f) < 0.8 ? Math.sin((t(f) - 0.35) / 0.45 * Math.PI) * 0.45 : 0);
  const pegang = (f: number, m: number): V3 => [SELOKAN.x + m * 0.07, 0.06 + 0.32 * jauh(f), SUMBATAN[2] + 0.34 + 0.24 * jauh(f)];
  const lepas = N([L, 1], [L + 10, 0]);
  const r = pelaku("ujo", n, diam(SELOKAN.x, z0, a), {
    condong: (f) => 0.92 - 0.75 * jauh(f), turun: (f) => 0.1 - 0.06 * jauh(f), mundur: (f) => 0.16 - 0.1 * jauh(f), tunduk: (f) => -0.45 + 0.3 * jauh(f),
    tangan: { kiri: (f) => ({ ke: pegang(f, -1), b: 1 }), kanan: (f) => ({ ke: pegang(f, 1), b: 1 }) },
  }, { tanah: diSelokan });
  return {
    id: "selokan", n, tiap: 2, zum: [1.08, 1, 0.5, 0.5], sampah: (f) => 0.55 * lepas(f), sandal: diAman, baris: [{ id: "u1", f: D }],
    air: arus(n, N([0, 0.05], [L + 4, 0.055], [L + 34, -0.13]), N([0, 0.5], [L + 2, 0.5], [L + 14, 2.4], [n, 1.7])),
    kamera: tetap({ dari: [-0.1, 1.72, -18.2], ke: [-1.88, 0.36, -19.12], fov: 58, fokus: 2.5 }),
    orang: [{ siapa: "ujo", r, tanah: diSelokan, dinamis: true, tangan: tetap(GEN), mimik: muka("ujo", (f) => { const b = ucap("u1", D)(f); return f > L + 16 ? { engah: 0.6, senang: f > L + 34 ? 1 : 0, merah: 0.7 } : { bicara: b, ngotot: f > D - 4 && f < L - 8 ? 0.2 : 0.35 + 0.6 * Math.min(1, jauh(f) * 2.4), engah: 0.3, merah: 0.75 }; }) }],
  };
};
export const LEPAS_SUMBAT = () => { const D = 52; return D + panjangBaris("u1") + 24; };
// ================= 9. Kilas balik =================
const N4 = panjangBaris("n4"), A9 = Math.round(N4 * 0.42);
/** Sandal terapung: naik bersama air, lalu terseret arus. */
const terapung = (l: LetakSandal, y: number, hanyut: V3, f: number, benih: number): Letak3 => {
  const naik = Math.max(0, y - l.pos[1] - 0.004), g = Math.min(1, naik / 0.012);
  return { pos: [l.pos[0] + hanyut[0], l.pos[1] + naik + 0.006 * g * Math.sin(f / 5 + benih), l.pos[2] + hanyut[2]], rot: [0.07 * g * Math.sin(f / 7 + benih * 2), l.arah + g * 0.25 * Math.sin(f / 17 + benih), 0.09 * g * Math.sin(f / 6 + benih)] };
};
const banjir = N([0, 0.0], [A9 * 0.75, 0.112], [A9 + 20, 0.115]);
const letakUjo = (s: SisiSandal): LetakSandal => ({ pos: [-2.2 + (s === "kiri" ? 0.03 : 0), 0.004, 0.18 + (s === "kiri" ? 0.065 : -0.065)], arah: -Math.PI / 2 + 0.1 });
const buat9a = (): Shot => {
  const n = 26 + A9, y = banjir, geser = N([A9 * 0.55, 0], [n, 1]);
  return {
    id: "meluap", n, tiap: 2, kilas: true, zum: [1, 1.1, 0.45, 0.6], air: arus(n, y, N([0, 0.35], [n, 0.8])), sampah: tetap(1), orang: [], baris: [{ id: "n4", f: 26 }],
    kamera: tetap({ dari: [-0.75, 0.72, 0.95], ke: [-2.65, 0.08, -0.45], fov: 52, fokus: 2.2 }),
    sandal: (i, s, f) => terapung(letakMasjid(i, s), y(f), [i < 12 ? 0.12 * geser(f) * acak(i) : 0, 0, i < 12 ? -0.1 * geser(f) * acak(i * 3) : 0], f, i + (s === "kiri" ? 0.4 : 0)),
    sandalUjo: (s, f) => terapung(letakUjo(s), y(f) + 0.024 * geser(f), [0.62 * geser(f), 0, -0.3 * geser(f) ** 1.5], f, s === "kiri" ? 1 : 2.2),
  };
};
const buat9b = (): Shot => {
  const n = N4 - A9 + J + 16, T = 46, lihat = N([T, 0], [T + 9, 1], [T + 27, 1], [T + 36, 0]), p = memungut([9, 8, 7, 6, 5, 4, 3, 2], 9, n, lihat), ikut = N([0, p.z(0) - 0.35], [n, p.z(n) + 0.1]);
  // Ia sempat meraih sandalnya sendiri, lalu memilih melanjutkan menyelamatkan milik orang lain
  const hanyut = (f: number): V3 => [0.72 + 0.05 * Math.sin(f / 9), 0, -0.4 - f * 0.0125];
  const y = tetap(0.112);
  return {
    id: "memilih", n, tiap: 1, kilas: true, zum: [1, 1.08, 0.5, 0.55], air: arus(n, y, tetap(0.8)), sampah: tetap(1), baris: [],
    kamera: (f) => ({ dari: [0.75, 1.25, ikut(f) + 0.02], ke: [-2.1, 0.5, ikut(f) - 0.7], fov: 60, fokus: 2.9 }),
    sandal: (i, s, f) => { const q = p.sandal(p.r)(i, s, f); return !q ? null : f < (p.ambil.find((g) => g.k === i)?.f ?? 1e9) ? terapung(letakMasjid(i, s), 0.112, [0, 0, 0], f + A9, i) : q; },
    sandalUjo: (s, f) => terapung(letakUjo(s), 0.112, hanyut(f), f, s === "kiri" ? 1 : 2.2),
    karung: (f) => ({ pos: tambah(p.mulut(f), [0, -0.555, -0.02]), isi: 0.3 + 0.03 * p.ambil.filter((q) => f >= q.f + KE_KARUNG).length, skala: 0.82 }),
    orang: [{ siapa: "ujo", r: p.r, dinamis: true, tangan: tetap(GEN), mimik: muka("ujo", (f) => (lihat(f) > 0.5 ? { kaget: 1 } : { ngotot: 0.35, engah: 0.6, merah: 0.4 })) }],
  };
};
// ================= 10. Sandal selamat =================
const buat10 = (): Shot => {
  const n = 12 + panjangBaris("n5") + J + 8;
  const malu = (s: NamaPemeran, x: number, z: number, a: number, t: number): Pelaku => ({ siapa: s, r: pelaku(s, n, diam(x, z, a), { tunduk: N([t, 0], [t + 16, 0.3]) }, { tanah: tetap(0) }), tanah: tetap(0), tangan: tetap(SAN), mimik: muka(s, (f) => (f < t ? { kaget: 1 } : { malu: 1 })) });
  const geser = N([0, 0], [n - 10, 1]);
  return {
    id: "selamat", n, tiap: 1, zum: [1, 1, 0.5, 0.5], air: airLancar(n), sampah: tetap(0), sandal: diAman, baris: [{ id: "n5", f: 12 }],
    kamera: (f) => ({ dari: [-1.15, 0.82 + 0.25 * geser(f), campurAngka(-19.4, -17.3, geser(f))], ke: [campurAngka(-3.25, -2.75, geser(f)), campurAngka(0.2, 0.55, geser(f)), campurAngka(-18.2, -15.1, geser(f))], fov: 54, fokus: 2.3 }),
    orang: [malu("andi", -3.75, -15.6, 2.2, 60), malu("wawan", -3.85, -14.9, 2.3, 74)].map((o) => ({ ...o, r: pelaku(o.siapa, n, diam(...(o.siapa === "andi" ? [-2.35, -14.62] : [-2.42, -14.05]) as [number, number], Math.PI + 0.35), { tunduk: N([50, 0.1], [66, 0.34]) }, { tanah: tetap(0) }) })),
  };
};
const campurAngka = (a: number, b: number, t: number) => a + (b - a) * t;
// ================= 11. Kaki telanjang =================
const buat11 = (): Shot => {
  const n = 12 + panjangBaris("n6") + 50, turun = N([10, 0], [58, 1]);
  return {
    id: "telanjang", n, tiap: 1, zum: [1, 1, 0.5, 0.5], air: airLancar(n), sampah: tetap(0), sandal: diAman, baris: [{ id: "n6", f: 12 }],
    kamera: (f) => ({ dari: [1.1, campurAngka(1.15, 0.36, turun(f)), -18.1], ke: [-0.75, campurAngka(1.12, 0.16, turun(f)), -18.72], fov: campurAngka(50, 40, turun(f)), fokus: 1.9 }),
    orang: [{ siapa: "ujo", r: pelaku("ujo", n, diam(-0.75, -18.75, 0.35), { tunduk: N([0, 0], [30, 0.12]) }, { tanah: tetap(0), emosi: "lelah" }), tanah: tetap(0), tangan: tetap(SAN), mimik: muka("ujo", tetap({ engah: 0.35, merah: 0.4 })) }],
  };
};
// ================= 12. Pak RT memberi sandalnya =================
const SERAH = 52, TERIMA = 78;
const PASANG_RT = 2;
const buat12 = (): Shot => {
  const D = 60, n = Math.max(TERIMA + 76, D + panjangBaris("r3") + 58), zr = -17.72, zu = -18.72, x = -0.55, lantai: V3 = [x + 0.02, 0.0, zr - 0.35], tukar: V3 = [x, 0.7, (zr + zu) / 2];
  const pasang = (f: number): V3 => (f <= 27 ? lantai : f < SERAH ? W([27, lantai], [38, [x, 0.42, zr - 0.36]], [SERAH, tukar])(f) : f < TERIMA + 6 ? tukar : W([TERIMA + 6, tukar], [TERIMA + 26, [x + 0.02, 0.74, zu + 0.33]])(f));
  const peg = (m: number, dz: number) => (f: number): V3 => tambah(pasang(f), [m * 0.075, 0.03, dz]);
  const bR = N([14, 0], [26, 1], [TERIMA + 4, 1], [TERIMA + 22, 0]), bU = N([SERAH + 6, 0], [TERIMA, 1]);
  const rt = pelaku("rt", n, diam(x, zr, Math.PI), { condong: N([6, 0], [25, 1.3], [SERAH, 0.22], [TERIMA + 6, 0.22], [TERIMA + 24, 0.05]), turun: N([6, 0], [25, 0.21], [SERAH - 6, 0]), mundur: N([6, 0], [25, 0.1], [SERAH - 6, 0.02]), tunduk: N([6, 0], [25, -0.2], [SERAH, 0.12]), tangan: { kiri: (f) => ({ ke: peg(-1, 0.05)(f), b: bR(f) }), kanan: (f) => ({ ke: peg(1, 0.05)(f), b: bR(f) }) } }, { tanah: tetap(0) });
  const ujo = pelaku("ujo", n, diam(x, zu, 0), { condong: N([SERAH + 6, 0], [TERIMA, 0.2], [TERIMA + 26, 0]), tunduk: N([TERIMA, 0], [TERIMA + 20, 0.16]), tangan: { kiri: (f) => ({ ke: peg(1, -0.05)(f), b: bU(f) }), kanan: (f) => ({ ke: peg(-1, -0.05)(f), b: bU(f) }) } }, { tanah: tetap(0) });
  return {
    id: "beri", n, tiap: 2, zum: [1, 1.12, 0.5, 0.42], air: airLancar(n), sampah: tetap(0), baris: [{ id: "r3", f: D }],
    kamera: tetap({ dari: [1.72, 1.05, -18.23], ke: [-0.9, 0.86, -18.23], fov: 58, fokus: 2 }),
    sandal: (i, s, f) => (i === PASANG_RT ? { pos: tambah(pasang(f), [(s === "kiri" ? 1 : -1) * 0.055, 0, 0]), rot: [0, Math.PI, 0] } : diAman(i, s)),
    orang: [
      { siapa: "rt", r: rt, tanah: tetap(0), dinamis: true, tangan: (f) => (bR(f) > 0.6 ? GEN : SAN), mimik: muka("rt", (f) => (f > TERIMA + 22 ? { senang: 1 } : { malu: 1, bicara: ucap("r3", D)(f) })) },
      { siapa: "ujo", r: ujo, tanah: tetap(0), tangan: (f) => (bU(f) > 0.6 ? GEN : SAN), mimik: muka("ujo", (f) => (f < SERAH ? { engah: 0.2 } : f < TERIMA + 8 ? { kaget: 1 } : { senang: 1, merah: 0.6 })) },
      { siapa: "dimas", r: pelaku("dimas", n, diam(-1.28, -17.35, Math.PI - 0.5), {}, { tanah: tetap(0) }), tanah: tetap(0), tangan: tetap(SAN), mimik: muka("dimas", (f) => (f > TERIMA + 6 ? { senang: 1 } : {})) },
    ],
  };
};
// ================= 13. Penutup =================
const buat13 = (): Shot => {
  const n = 14 + panjangBaris("n7") + 66, z = -18.4, x = -0.35;
  const dekap = (m: number) => (f: number): V3 => [x + 0.24, 0.8 + 0.01 * Math.sin(f / 11), z + m * 0.1];
  const o = (s: NamaPemeran, px: number, pz: number, a: number, t: number): Pelaku => ({ siapa: s, r: pelaku(s, n, diam(px, pz, a), { condong: (f) => 0.03 * Math.sin((f + t) / 9) }, { tanah: tetap(0) }), tanah: tetap(0), tangan: tetap(SAN), mimik: muka(s, tetap({ senang: 1 })) });
  return {
    id: "tutup", n, tiap: 2, zum: [1, 1.1, 0.5, 0.42], air: airLancar(n), sampah: tetap(0), baris: [{ id: "n7", f: 14 }],
    kamera: tetap({ dari: [1.62, 1.12, -18.2], ke: [-1.0, 0.92, -18.45], fov: 62, fokus: 2.1 }),
    sandal: (i, s, f) => (i === PASANG_RT ? { pos: [x + 0.25, 0.8 + 0.01 * Math.sin(f / 11), z - 0.1 + (s === "kiri" ? 0.045 : -0.045)], rot: [-1.35, Math.PI / 2, 0] } : diAman(i, s)),
    orang: [
      { siapa: "ujo", r: pelaku("ujo", n, diam(x, z, Math.PI / 2 - 0.5), { tunduk: N([20, 0], [34, 0.1], [50, 0]), tangan: { kiri: (f) => ({ ke: dekap(-1)(f), b: 1 }), kanan: (f) => ({ ke: dekap(1)(f), b: 1 }) } }, { tanah: tetap(0) }), tanah: tetap(0), tangan: tetap(GEN), mimik: muka("ujo", tetap({ senang: 1, merah: 0.6 })) },
      o("rt", -0.95, -17.62, 2.1, 0), o("dimas", -0.5, -19.12, 0.9, 10), o("haji", -1.25, -19.35, 1.0, 20),
    ],
  };
};

let simpanan: (Shot & { mulai: number })[] | null = null;
export const cerita = () => {
  if (simpanan) return simpanan;
  let mulai = 0;
  return (simpanan = [buat1(), buat2(), buat3(), buat4(), buat5a(), buat5b(), buat6(), buat7(), buat8(), buat9a(), buat9b(), buat10(), buat11(), buat12(), buat13()].map((s) => { const q = { ...s, mulai }; mulai += s.n; return q; }));
};
export const totalCerita = () => { const c = cerita(); return c[c.length - 1].mulai + c[c.length - 1].n; };
export const shotDi = (f: number) => { const c = cerita(); return c.find((s) => f < s.mulai + s.n) ?? c[c.length - 1]; };
/** Semua baris dialog dengan frame mutlaknya. */
export const dialog = () => cerita().flatMap((s) => s.baris.map((b) => ({ ...naskah.baris.find((x) => x.id === b.id)!, f: s.mulai + b.f, n: panjangBaris(b.id) })));
export const jumlahSandal = JUMLAH_SANDAL;
void TERAS_AMAN;
