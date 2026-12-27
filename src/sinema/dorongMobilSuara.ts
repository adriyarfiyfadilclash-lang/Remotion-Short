// Suara mendorong mobil: seluruhnya dibaca dari simulasi di dorongMobil.ts. Tidak ada nomor frame yang ditulis di sini.
import { Kontak, langkahKaki, periksaJalur, susunJalur, V3 } from "../AudioSystem";
import { jangkar } from "../CharacterSystem";
import { benda, gaya, gerak, kameraDorong, MOBIL, PEGANG, posMobil, rangka, tanahRoda, TOTAL_DORONG } from "./dorongMobil";

const kontak: Kontak[] = langkahKaki({ benda: "Mang Ujo", total: TOTAL_DORONG, kaki: { kiri: (f) => rangka(f).telapak.kiri.p, kanan: (f) => rangka(f).telapak.kanan.p }, tanah: () => ({ y: 0, bahan: "beton" }), alas: "sandal" }).map((k) => ({ ...k, massa: 1.2 }));
const belakang = (f: number): V3 => jangkar(benda(f), "roda-belakang");
for (let f = 1; f <= TOTAL_DORONG; f++) {
  // Kedua telapak menepuk bak belakang
  if (PEGANG(f) >= 1 && PEGANG(f - 1) < 1) kontak.push({ benda: "telapak", jenis: "tepuk", f, pos: jangkar(benda(f), "tangan-kiri"), bahan: "kain", sasaran: "pelat", massa: 1.6, kecepatan: 1.5 });
  // Ban lepas dari gesekan diam
  if (gerak(f).lepas && !gerak(f - 1).lepas) kontak.push({ benda: "ban", jenis: "lepas", f, pos: belakang(f), bahan: "karet", sasaran: "pelat", massa: 9, kecepatan: 0.8 });
  for (const s of ["depan", "belakang"] as const) if (tanahRoda(f, s) > 0.004 && tanahRoda(f - 1, s) <= 0.004)
    kontak.push({ benda: `roda-${s}`, jenis: "gundukan", f, pos: jangkar(benda(f), `roda-${s}`), bahan: "karet", sasaran: "pelat", massa: 14, kecepatan: Math.max(0.5, gerak(f).v) });
}
const v = (f: number) => (gerak(f).lepas ? gerak(f).v : 0);
export default susunJalur({
  nama: "dorong-mobil", total: TOTAL_DORONG, akustik: "luar", penguatDb: 9, kamera: (f) => { const k = kameraDorong(f); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "ban", aset: "ban-gulir", pos: belakang, kuat: (f) => Math.min(1, v(f) / 0.8), nada: (f) => 0.65 + 0.5 * v(f), lapis: "foley", volumeDb: 1 },
    { benda: "suspensi", aset: "derit-pegas", pos: posMobil, kuat: (f) => Math.min(1, Math.abs(gerak(f).va) * 9 + (gerak(f).lepas ? 0 : gaya(f) / 1300)), nada: (f) => 0.85 + gerak(f).angguk * 12, lapis: "foley", volumeDb: -3 },
    { benda: "bodi", aset: "getar-pelat", pos: posMobil, kuat: (f) => Math.min(1, v(f) * 0.7 + Math.abs(gerak(f).vn) * 3), nada: (f) => 0.8 + 0.3 * v(f), lapis: "foley", volumeDb: -7 },
    { benda: "kampung", aset: "burung-sore", pos: () => [3, 4, -9], kuat: () => 1, lapis: "suasana", volumeDb: 4 },
    { benda: "udara", aset: "angin", pos: () => [MOBIL.x, 3, -3], kuat: (f) => 0.6 + 0.3 * Math.sin(f / 31), lapis: "suasana", volumeDb: -2 },
  ],
});
export { periksaJalur };
