// Suara klip mangga: semua waktunya dibaca dari simulasi di mangga.ts.
import { Kontak, periksaJalur, susunJalur } from "../AudioSystem";
import { kameraMangga, keDunia, KENA, keranjang, LEPASAN, mangga, MASUK, TANAH, TOTAL_MANGGA } from "./mangga";

const di = (i: number, f: number) => keDunia(mangga(f)[i].p);
const F = Math.round;
const kontak: Kontak[] = [
  ...LEPASAN.map((l, i): Kontak => ({ benda: `ranting-${i}`, jenis: "lepas", f: l.f, pos: di(i, l.f), bahan: "rumput", massa: 0.3, kecepatan: 1.4, lapis: "foley" })),
  ...TANAH.map((f, i): Kontak => ({ benda: `mangga-${i}`, jenis: "jatuh", f: F(f), pos: di(i, f), bahan: "karet", sasaran: "beton", massa: 0.9, kecepatan: 8 })),
  { benda: "mangga-2", jenis: "kepala", f: F(KENA), pos: di(2, KENA), bahan: "kayu", sasaran: "karet", massa: 1.1, kecepatan: 6 },
  { benda: "mangga-2", jenis: "keranjang", f: F(MASUK), pos: keDunia(keranjang(MASUK).p), bahan: "rumput", sasaran: "kayu", massa: 0.7, kecepatan: 4 },
];
export default susunJalur({
  nama: "mangga", total: TOTAL_MANGGA, akustik: "luar", penguatDb: 8, kamera: (f) => { const k = kameraMangga(f); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "kampung", aset: "burung-sore", pos: () => [3, 4, -9], kuat: () => 1, lapis: "suasana", volumeDb: 4 },
    { benda: "udara", aset: "angin", pos: () => [-3, 4, -13], kuat: (f) => 0.6 + 0.3 * Math.sin(f / 31), lapis: "suasana", volumeDb: -2 },
  ],
});
export { periksaJalur };
