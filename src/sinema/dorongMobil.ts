// Mang Ujo mendorong mobil mogok (5 detik). Gambar, pemeriksa kontak, dan suara semuanya membaca berkas ini.
import { Akar, BendaDunia, condongAgarSampai, jangkar, JenisBenda, kurva, langkah, Rangka, susunRangka, tambah, tinggiPinggul, ukuran, V3 } from "../CharacterSystem";
import { simulasi } from "../WorldSystem";

export const TOTAL_DORONG = 150;
export const u = ukuran(1.7);
export const MOBIL = { panjang: 3.2, lebar: 1.42, roda: 0.27, sumbu: 1.02, x: -0.05, z0: -4.25, massa: 720 };
/** Tinggi titik putar bodi saat mengangguk. */
export const POROS = 0.35;
const HADAP = Math.PI; // menuju -z, masuk ke dalam gang

/** Tangan menempel di bak belakang; bodi hanya boleh disentuh telapak. */
export const mobil = (angguk = 0): JenisBenda => {
  // Bodi mengangguk di atas pegasnya, jadi titik pegangnya ikut naik
  const b = -MOBIL.panjang / 2 + angguk * (0.83 - POROS), y = 0.83 + angguk * MOBIL.panjang / 2;
  return {
    jenis: "mobil", aksi: ["dorong", "kendarai", "parkir"], massa: MOBIL.massa, tanganWajib: 2, hadap: 0,
    kotak: [{ id: "bodi", pusat: [0, 0.62, 0], setengah: [MOBIL.lebar / 2, 0.34, MOBIL.panjang / 2] }, { id: "kabin", pusat: [0, 1.2, 0.05], setengah: [0.62, 0.26, 1.35] }],
    jangkar: { "tangan-kiri": [0.25, y, b - u.rTangan], "tangan-kanan": [-0.02, y - 0.03, b - u.rTangan], operator: [0, 0, -MOBIL.panjang / 2 - 0.67], "roda-depan": [0, 0, MOBIL.sumbu], "roda-belakang": [0, 0, -MOBIL.sumbu] },
  };
};

/** Gaya dorong (newton): hentakan pertama belum cukup, hentakan kedua melewati gesekan diam. */
export const gaya = kurva([[8, 0], [17, 300], [33, 325], [40, 40], [47, 30], [58, 560], [72, 560], [95, 420], [150, 400]]);
const DIAM = 400, GULIR = 95;
/** Tambalan aspal yang dilewati ban (z dan setengah panjangnya), sama dengan yang digambar di GangDunia. */
const TAMBALAN = [{ z: -7.5, r: 0.78 }];
const gundukan = (z: number) => TAMBALAN.reduce((h, t) => h + 0.014 * Math.max(0, Math.min(1, (t.r - Math.abs(z - t.z)) / 0.05)), 0);

export const gerak = simulasi(TOTAL_DORONG + 30, { s: 0, v: 0, lepas: false, angguk: 0, va: 0, naik: 0, vn: 0 }, (x, f, dt) => {
  const F = gaya(f), lepas = x.lepas || F > DIAM;
  let { s, v } = x;
  if (lepas) { v = Math.max(0, v + ((F - GULIR - v * 60) / MOBIL.massa) * dt); s += v * dt; }
  else { const n = (F / DIAM) * 0.022; v = (n - s) / dt; s = n; } // ban melentur, belum menggelinding
  // Suspensi: bodi mengangguk oleh dorongan dan memantul saat ban naik tambalan
  const z = MOBIL.z0 - s, tanah = (gundukan(z - MOBIL.sumbu) + gundukan(z + MOBIL.sumbu)) / 2;
  const va = x.va + ((F / 560) * 0.028 * 130 - x.angguk * 130 - x.va * 5) * dt, vn = x.vn + ((tanah - x.naik) * 420 - x.vn * 7) * dt;
  return { s, v, lepas, angguk: x.angguk + va * dt, va, naik: x.naik + vn * dt, vn };
});
export const posMobil = (f: number): V3 => [MOBIL.x, 0, MOBIL.z0 - gerak(f).s];
export const benda = (f: number): BendaDunia => ({ id: "mobil", jenis: mobil(gerak(f).angguk), pos: posMobil(f), arah: HADAP });
export const putaranRoda = (f: number) => gerak(f).s / MOBIL.roda;
export const tanahRoda = (f: number, sumbu: "depan" | "belakang") => gundukan(posMobil(f)[2] - (sumbu === "depan" ? 1 : -1) * MOBIL.sumbu);

const akar = (f: number): Akar => { const o = jangkar(benda(f), "operator"); return { x: o[0], z: o[2], arah: HADAP }; };
/** Telapak menapak di bawah titik berat, sedikit di belakang panggul. */
const kaki = langkah({ u, total: TOTAL_DORONG + 30, akar: (f) => { const a = akar(f); return { ...a, z: a.z + 0.02 }; }, ayun: 7 });
/** 0 = tangan masih di depan dada, 1 = telapak menempel. */
export const PEGANG = kurva([[0, 0.55], [8, 1]]);
export const FRAME_PEGANG = 8;
const condong = kurva([[0, 0.24], [8, 0.34], [18, 0.56], [33, 0.58], [41, 0.4], [47, 0.4], [58, 0.62], [74, 0.6], [100, 0.5], [150, 0.48]]);
/** Seberapa keras ia mengejan (0-1): untuk wajah, getaran badan, dan keringat. */
export const kerja = (f: number) => Math.min(1, gaya(f) / 480);

export const rangka = (f: number): Rangka => {
  const a = akar(f), k = kaki(f), b = benda(f), e = kerja(f);
  const getar = Math.sin(f * 2.1) * 0.004 * e;
  const y = tinggiPinggul(u, a.x, a.z, a.arah, k) - 0.03 * e - Math.abs(getar);
  const t = (s: "kiri" | "kanan") => ({ ke: tambah(jangkar(b, `tangan-${s}`), [0, 0, 0]), b: PEGANG(f) });
  const s = { pinggul: [a.x, y, a.z] as V3, arah: a.arah, tunduk: -0.42 + 0.12 * e + getar * 4, bahuNaik: 0.02 * e, kaki: k, tangan: { kiri: t("kiri"), kanan: t("kanan") } };
  return susunRangka(u, { ...s, condong: condongAgarSampai(u, s, condong(f)).condong });
};

/** Kamera di samping-belakang, ikut berjalan sedikit tertinggal supaya mobilnya terasa bergerak. */
export const kameraDorong = (f: number): { dari: V3; ke: V3; fov: number; fokus: number } => {
  const s = gerak(f).s;
  return { dari: [-1.98, 1.25, -0.45 - s * 0.84], ke: [0.0, 1.0, -2.95 - s * 0.97], fov: 70, fokus: 3 };
};
