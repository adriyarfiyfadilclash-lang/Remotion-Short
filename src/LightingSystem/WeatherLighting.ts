import type { Cuaca, Keadaan, Warna } from "./tipe";

const campur = (a: Warna, b: Warna, p: number) => a.map((v, i) => v + (b[i] - v) * p) as Warna;
const abu = (w: Warna, p: number) => {
  const l = w[0] * 0.3 + w[1] * 0.59 + w[2] * 0.11;
  return campur(w, [l * 0.96, l, l * 1.05], p);
};

/** Cuaca mengubah hasil siklus siang-malam, bukan menggantinya. `detik` untuk awan yang lewat. */
export const terapkanCuaca = (k: Keadaan, cuaca: Cuaca, detik: number): Keadaan => {
  if (cuaca === "cerah") return k;
  if (cuaca === "berawan") {
    const tutup = 0.5 + 0.5 * Math.sin(detik * 0.55) * Math.cos(detik * 0.21 + 1);
    return { ...k, tutupan: 0.4 + tutup * 0.2, utama: { ...k.utama, kuat: k.utama.kuat * (1 - 0.55 * tutup) }, langit: { ...k.langit, kuat: k.langit.kuat * (1 + 0.12 * tutup) } };
  }
  return {
    ...k,
    tutupan: 0.92,
    zenit: abu(k.zenit, 0.75),
    tengah: abu(k.tengah, 0.7),
    ufuk: abu(k.ufuk, 0.6),
    awan: abu(k.awan, 0.7).map((v) => v * 0.82) as Warna,
    utama: { ...k.utama, warna: abu(k.utama.warna, 0.7), kuat: k.utama.kuat * 0.16 },
    langit: { warna: abu(k.langit.warna, 0.5), tanah: abu(k.langit.tanah, 0.4), kuat: k.langit.kuat * 1.12 },
    kabut: { warna: abu(k.kabut.warna, 0.6), dekat: k.kabut.dekat * 0.6, jauh: k.kabut.jauh * 0.7 },
    bintang: 0,
    lampuMaju: 0.7,
  };
};
