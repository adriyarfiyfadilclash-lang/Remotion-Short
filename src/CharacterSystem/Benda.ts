// Fungsi benda: titik sentuh, bentuk tabrakan, dan cara pakai yang benar. Ukurannya mengikuti anatomi tokoh.
import { jarak, kiri, depan, kurang, tambah, titikKali, Ukuran, V3 } from "./Anatomi";

export type Kotak = { id: string; pusat: V3; setengah: V3; /** Boleh disentuh tangan yang memegangnya. */ pegangan?: boolean; /** Empuk: boleh tertekan sedalam ini (meter). */ lunak?: number };
export type JenisBenda = {
  jenis: string; aksi: string[]; massa: number; tanganWajib: number; kotak: Kotak[]; jangkar: Record<string, V3>;
  /** Arah hadap pemakai terhadap arah benda (radian). */ hadap: number;
  /** Pemakai tidak boleh berada di sini. */ terlarang?: Kotak;
  /** Benda yang diangkat: jarak titik pegang ke alasnya. */ alas?: number;
};
export type BendaDunia = { id: string; jenis: JenisBenda; pos: V3; arah: number };

export const keDunia = (b: BendaDunia, p: V3): V3 => tambah(tambah(tambah(b.pos, kiri(b.arah), p[0]), [0, p[1], 0]), depan(b.arah), p[2]);
export const keLokal = (b: BendaDunia, p: V3): V3 => { const d = kurang(p, b.pos); return [titikKali(d, kiri(b.arah)), d[1], titikKali(d, depan(b.arah))]; };
export const jangkar = (b: BendaDunia, nama: string): V3 => {
  const j = b.jenis.jangkar[nama];
  if (!j) throw new Error(`${b.jenis.jenis} tidak punya titik "${nama}"`);
  return keDunia(b, j);
};
/** Jarak titik ke permukaan kotak; negatif berarti di dalam. */
export const jarakKotak = (b: BendaDunia, k: Kotak, p: V3) => {
  const l = keLokal(b, p), q = l.map((x, i) => Math.abs(x - k.pusat[i]) - k.setengah[i]) as V3;
  return Math.hypot(...q.map((x) => Math.max(0, x))) + Math.min(0, Math.max(...q));
};
export const dekat = (b: BendaDunia, nama: string, p: V3) => jarak(jangkar(b, nama), p);

export const kursi = (u: Ukuran): JenisBenda => {
  const t = u.pergelangan + u.betis - u.rPinggul; // dudukan setinggi lutut
  return {
    jenis: "kursi", aksi: ["duduk", "berdiri"], massa: 4, tanganWajib: 0, hadap: 0,
    kotak: [
      { id: "dudukan", pusat: [0, t - 0.02, 0], setengah: [0.2, 0.02, 0.17] },
      { id: "sandaran", pusat: [0, t + 0.18, -0.19], setengah: [0.2, 0.18, 0.02] },
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => ({ id: `kaki-${i}`, pusat: [x * 0.18, (t - 0.04) / 2, z * 0.15] as V3, setengah: [0.018, (t - 0.04) / 2, 0.018] as V3 })),
    ],
    jangkar: { duduk: [0, t + u.rPinggul, 0], sandaran: [0, t + 0.3, -0.17], berdiri: [0, 0, 0.27] },
  };
};
export const gerobak = (u: Ukuran): JenisBenda => {
  const y = tinggiTangan(u);
  const muatan: Kotak = { id: "muatan", pusat: [0, 0.5, 0], setengah: [0.36, 0.22, 0.5] };
  return {
    jenis: "gerobak", aksi: ["dorong", "tarik", "muat", "bongkar", "parkir"], massa: 45, tanganWajib: 2, hadap: 0, terlarang: muatan,
    kotak: [muatan, { id: "pegangan", pusat: [0, y, -0.68], setengah: [0.26, 0.015, 0.015], pegangan: true },
      { id: "tangkai-kiri", pusat: [0.26, y - 0.02, -0.59], setengah: [0.015, 0.015, 0.09], pegangan: true }, { id: "tangkai-kanan", pusat: [-0.26, y - 0.02, -0.59], setengah: [0.015, 0.015, 0.09], pegangan: true }],
    jangkar: { "tangan-kiri": [0.19, y, -0.68], "tangan-kanan": [-0.19, y, -0.68], operator: [0, 0, -1.03], roda: [0, 0.2, 0], tanah: [0, 0, 0] },
  };
};
export const RODA_GEROBAK = 0.2;
export const meja = (u: Ukuran): JenisBenda => {
  const y = tinggiTangan(u) - 0.1;
  return {
    jenis: "meja", aksi: ["taruh", "ambil", "bersandar"], massa: 20, tanganWajib: 0, hadap: Math.PI,
    kotak: [{ id: "papan", pusat: [0, y - 0.02, 0], setengah: [0.55, 0.02, 0.28] },
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => ({ id: `kaki-${i}`, pusat: [x * 0.5, (y - 0.04) / 2, z * 0.24] as V3, setengah: [0.025, (y - 0.04) / 2, 0.025] as V3 }))],
    jangkar: { permukaan: [0, y, 0], berdiri: [0, 0, 0.43], "gelas-kanan": [0.14, y, 0.17] },
  };
};
export const gelas = (): JenisBenda => ({
  jenis: "gelas", aksi: ["pegang", "minum", "taruh"], massa: 0.3, tanganWajib: 1, hadap: 0, alas: 0.05,
  kotak: [{ id: "badan", pusat: [0, 0, 0], setengah: [0.032, 0.05, 0.032], pegangan: true }], jangkar: { pegang: [0, 0, 0.032] },
});
/** Engsel di titik asal, daun pintu ke arah kiri lokal (+x). Pemakai di sisi +z, pintu terbuka menjauh darinya. */
export const pintu = (u: Ukuran): JenisBenda => {
  const y = tinggiTangan(u) + 0.08, L = 1.15;
  return {
    jenis: "pintu", aksi: ["buka", "tutup"], massa: 14, tanganWajib: 1, hadap: Math.PI,
    kotak: [{ id: "daun", pusat: [L / 2, 1, 0], setengah: [L / 2, 1, 0.02] }, { id: "gagang", pusat: [L - 0.12, y, 0.05], setengah: [0.05, 0.012, 0.03], pegangan: true }],
    jangkar: { gagang: [L - 0.12, y, 0.07], engsel: [0, 0, 0], operator: [L - 0.44, 0, 0.42] },
  };
};
export const kusen = (): JenisBenda => ({
  jenis: "dinding", aksi: [], massa: 1e4, tanganWajib: 0, hadap: 0, jangkar: {},
  kotak: [{ id: "kiri", pusat: [-0.55, 1.2, 0], setengah: [0.52, 1.2, 0.05] }, { id: "kanan", pusat: [1.7, 1.2, 0], setengah: [0.52, 1.2, 0.05] }],
});
export const motor = (u: Ukuran): JenisBenda => {
  const t = 0.42;
  return {
    jenis: "motor", aksi: ["naik", "kendarai", "turun", "parkir"], massa: 100, tanganWajib: 2, hadap: 0,
    kotak: [{ id: "jok", pusat: [0, t - 0.05, -0.08], setengah: [0.07, 0.05, 0.26] }, { id: "mesin", pusat: [0, 0.24, 0], setengah: [0.05, 0.1, 0.2] },
      { id: "kemudi", pusat: [0, 0.5, 0.42], setengah: [0.04, 0.24, 0.03] }, { id: "stang", pusat: [0, 0.74, 0.38], setengah: [0.27, 0.014, 0.014], pegangan: true }],
    jangkar: { duduk: [0, t + u.rPinggul, 0], penumpang: [0, t + u.rPinggul, -0.24], "tangan-kiri": [0.21, 0.74, 0.38], "tangan-kanan": [-0.21, 0.74, 0.38], "kaki-kiri": [0.15, 0.17, 0.1], "kaki-kanan": [-0.15, 0.17, 0.1] },
  };
};
/** Kepala kasur di sisi -x, tokoh duduk di tepi +z. */
export const kasur = (u: Ukuran): JenisBenda => {
  const t = u.pergelangan + u.betis - u.rPinggul + 0.02;
  return {
    jenis: "kasur", aksi: ["duduk", "berbaring", "tidur"], massa: 60, tanganWajib: 0, hadap: 0,
    kotak: [{ id: "matras", pusat: [0, t - 0.08, 0], setengah: [0.95, 0.08, 0.45], lunak: 0.05 }, { id: "bantal", pusat: [-0.72, t + 0.04, 0], setengah: [0.2, 0.04, 0.3], lunak: 0.06 }],
    jangkar: { duduk: [0.1, t + u.rPinggul - 0.02, 0.32], berdiri: [0.1, 0, 0.62], permukaan: [0, t, 0], bantal: [-0.72, t + 0.08, 0] },
  };
};
/** Tinggi nyaman untuk tangan: siku sedikit menekuk. */
export const tinggiTangan = (u: Ukuran) => u.pergelangan + u.betis + u.paha + u.badan - (u.lenganAtas + u.lenganBawah) * 0.66;
