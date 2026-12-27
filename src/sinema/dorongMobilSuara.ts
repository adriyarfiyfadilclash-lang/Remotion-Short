// Suara mendorong mobil: seluruhnya dibaca dari simulasi di dorongMobil.ts. Tidak ada nomor frame yang ditulis di sini.
import { Kontak, langkahKaki, periksaJalur, susunJalur, V3 } from "../AudioSystem";
import { jangkar } from "../CharacterSystem";
import { benda, gaya, gerak, kameraDorong, kerja, MOBIL, PEGANG, posMobil, rangka, tanahRoda, TOTAL_DORONG } from "./dorongMobil";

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
// Suara mulut mengikuti tenaga yang sama dengan mimiknya: mengejan saat menekan, terengah saat lepas, lega saat mobil lancar
const mulut = (f: number, aset: string, durasi: number, lembut = 0) => kontak.push({ benda: "mulut", jenis: aset, f, pos: rangka(f).kepala, bahan: "mulut", massa: 1, kecepatan: 1.2 * 10 ** -lembut, lapis: "respons", aset: `mulut:${aset}`, durasi });
const ngotot = (f: number) => kerja(f) > 0.4 && gerak(f).v < 0.95;
const lancar = Array.from({ length: TOTAL_DORONG }, (_, f) => f).find((f) => gerak(f).v >= 0.95) ?? TOTAL_DORONG;
for (let f = 1, ke = 0, mulai = 0; f <= TOTAL_DORONG; f++) {
  if (ngotot(f) && !ngotot(f - 1)) mulai = f;
  if (!ngotot(f) && ngotot(f - 1)) { mulut(mulai, `ngotot-${++ke}`, f - mulai); if (f < lancar) mulut(f + 3, "napas-1", 16, 0.4); }
}
mulut(lancar + 2, "lega", 20, 0.3);
// Sesudah itu napasnya seirama langkah kaki kiri
kontak.filter((k) => k.jenis === "langkah-kiri" && k.f > lancar + 20).slice(0, 2).forEach((k, i) => mulut(k.f, `napas-${i + 2}`, 12, 0.25));
const v = (f: number) => (gerak(f).lepas ? gerak(f).v : 0);
export default susunJalur({
  nama: "dorong-mobil", total: TOTAL_DORONG, akustik: "luar", penguatDb: 9, kamera: (f) => { const k = kameraDorong(f); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "ban", aset: "ban-gulir", pos: belakang, kuat: (f) => Math.min(1, v(f) / 0.8), nada: (f) => 0.65 + 0.5 * v(f), lapis: "foley", volumeDb: -3 },
    { benda: "suspensi", aset: "derit-pegas", pos: posMobil, kuat: (f) => Math.min(1, Math.abs(gerak(f).va) * 9 + (gerak(f).lepas ? 0 : gaya(f) / 1300)), nada: (f) => 0.85 + gerak(f).angguk * 12, lapis: "foley", volumeDb: -3 },
    { benda: "bodi", aset: "getar-pelat", pos: posMobil, kuat: (f) => Math.min(1, v(f) * 0.7 + Math.abs(gerak(f).vn) * 3), nada: (f) => 0.8 + 0.3 * v(f), lapis: "foley", volumeDb: -7 },
    { benda: "kampung", aset: "burung-sore", pos: () => [3, 4, -9], kuat: () => 1, lapis: "suasana", volumeDb: 4 },
    { benda: "udara", aset: "angin", pos: () => [MOBIL.x, 3, -3], kuat: (f) => 0.6 + 0.3 * Math.sin(f / 31), lapis: "suasana", volumeDb: -2 },
  ],
});
export { periksaJalur };
