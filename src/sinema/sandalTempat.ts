// Denah cerita "Sandal Satu Masjid Hilang Saat Salat". Satu sumber angka untuk gambar, pijakan kaki, dan suara.
import { acak } from "../WorldSystem";
import type { V3 } from "../CharacterSystem";

/** Masjid di sisi kiri gang, menghadap jalan (+x). x menurun = makin ke dalam. */
export const MASJID = { x: -4.55, z: -0.6, lebar: 6.4, dalam: 6, teras: 1.55, tinggiTeras: 0.16, undak: 0.6, tinggiUndak: 0.08 };
export const TEPI_TERAS = MASJID.x + MASJID.teras;
export const TEPI_UNDAK = TEPI_TERAS + MASJID.undak;
/** Setengah lebar undakan (arah z). */
export const UNDAK_Z = 1.9;
/** Pelat beton penyeberangan selokan di depan masjid: rentang z. */
export const JEMBATAN = { dari: -1.35, sampai: 1.05, y: 0.125 };
export const SELOKAN = { x: -1.85, lebar: 0.3 };
/** Tempat sampah menyumbat: mulut pelat beton di hilir. */
export const SUMBATAN: V3 = [SELOKAN.x, -0.1, -19.62];
/** Teras rumah di dekat sumbatan, tempat sandal diselamatkan. */
export const TERAS_AMAN = { x0: -4.4, x1: -2.7, z0: -20.9, z1: -13.5, y: 0.16 };
export const KARUNG_KOSONG: V3 = [1.55, 0.575, -16.75];

/** Tinggi pijakan di sekitar masjid; dipakai langkah kaki dan pemeriksa. */
export const pijakan = (x: number, z: number) => {
  const dz = Math.abs(z - MASJID.z);
  if (x < TEPI_TERAS && dz < MASJID.lebar / 2) return MASJID.tinggiTeras;
  if (x < TEPI_UNDAK && dz < UNDAK_Z) return MASJID.tinggiUndak;
  if (x > -2.12 && x < -1.58 && z > JEMBATAN.dari && z < JEMBATAN.sampai) return JEMBATAN.y;
  return 0;
};

export type JenisSandal = "jepit" | "selop" | "gunung";
export type Pasang = { jenis: JenisSandal; warna: string; tali: string; ukuran: number };
const CORAK: [JenisSandal, string, string][] = [
  ["jepit", "#e9e6da", "#3f8f4f"], ["jepit", "#e9e6da", "#2f6fb5"], ["selop", "#5a3a26", "#3c2618"], ["jepit", "#f0c93c", "#d8472f"], ["gunung", "#3b3d42", "#6c7a83"],
  ["jepit", "#2c2a30", "#c9423a"], ["selop", "#2e2623", "#1f1a19"], ["jepit", "#d9688f", "#f3d6df"], ["jepit", "#4aa3a0", "#f0ead8"], ["selop", "#8a5c36", "#6a4326"],
];
export const JUMLAH_SANDAL = 23;
export const PASANG: Pasang[] = Array.from({ length: JUMLAH_SANDAL }, (_, i) => {
  const [jenis, warna, tali] = CORAK[(i * 7 + Math.floor(i / 10)) % CORAK.length];
  return { jenis, warna, tali, ukuran: i % 6 === 4 ? 0.74 : 0.94 + acak(i * 3) * 0.12 };
});
/** Sandal Mang Ujo sendiri: satu-satunya yang hanyut. */
export const SANDAL_UJO: Pasang = { jenis: "jepit", warna: "#8b7a63", tali: "#5f6b74", ukuran: 1 };

export type LetakSandal = { pos: V3; arah: number };
export type SisiSandal = "kiri" | "kanan";
/** Di undakan masjid: dilepas buru-buru, tidak ada yang lurus, tetapi tidak saling menembus. */
export const letakMasjid = (i: number, s: SisiSandal): LetakSandal => {
  const kolom = i % 12, baris = Math.floor(i / 12), m = s === "kiri" ? 1 : -1;
  const x = TEPI_UNDAK - 0.155 - baris * 0.285, z = MASJID.z - 1.72 + kolom * 0.313 + (acak(i * 9) - 0.5) * 0.03;
  return { pos: [x + (acak(i * 13 + m) - 0.5) * 0.02, MASJID.tinggiUndak, z + m * 0.07], arah: -Math.PI / 2 + (acak(i * 5) - 0.5) * 0.2 + (acak(i * 17 + m) - 0.5) * 0.12 };
};
/** Di teras rumah dekat sumbatan: berpasangan rapi, dua baris, menghadap jalan. */
export const letakAman = (i: number, s: SisiSandal): LetakSandal => {
  const kolom = i % 12, baris = Math.floor(i / 12), m = s === "kiri" ? 1 : -1;
  return { pos: [TERAS_AMAN.x1 - 0.22 - baris * 0.34, TERAS_AMAN.y, -18.9 + kolom * 0.34 - m * 0.062], arah: Math.PI / 2 };
};
