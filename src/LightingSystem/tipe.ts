export type Arah = [number, number, number];
export type Warna = [number, number, number]; // sRGB 0-1
export type Cuaca = "cerah" | "berawan" | "mendung";

export type Keadaan = {
  jam: number;
  zenit: Warna;
  tengah: Warna;
  ufuk: Warna;
  awan: Warna;
  matahari: Arah;
  bulan: Arah;
  /** Cahaya utama yang membuat bayangan: matahari di siang hari, bulan di malam hari. */
  utama: { arah: Arah; warna: Warna; kuat: number };
  langit: { warna: Warna; tanah: Warna; kuat: number };
  kabut: { warna: Warna; dekat: number; jauh: number };
  bintang: number;
  /** Jam: berapa lama lampu menyala lebih awal (dan mati lebih lambat) karena cuaca gelap. */
  lampuMaju: number;
  eksposur: number;
  tutupan: number;
};
