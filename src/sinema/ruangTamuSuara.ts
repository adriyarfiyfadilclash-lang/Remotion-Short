// Suara ruang tamu: seluruhnya dibaca dari simulasi di ruangTamuCerita.ts. Tidak ada nomor frame yang ditulis di sini.
import { Kontak, periksaJalur, susunJalur, V3 } from "../AudioSystem";
import { anginLuar, kondisi, saat } from "../WorldSystem";
import { bukaan, KEJADIAN, kertas, kipas, lukisan, MEJA, pintu, serpihan, TOTAL_RUANG, vas } from "./ruangTamuCerita";

export const KAMERA_RUANG = () => ({ pos: [0.1, 1.5, 6] as V3, ke: [0.1, 1.3, -2.5] as V3 });
const PINTU: V3 = [1.2, 1.05, -2.5];
const LUKISAN: V3 = [-0.2, 1.95, -2.45];
const fr = Array.from({ length: TOTAL_RUANG }, (_, i) => i + 1);
const kontak: Kontak[] = [];

const buka = saat(KEJADIAN, "terbuka", "pintu");
if (buka < Infinity) kontak.push({ benda: "pintu", jenis: "selot-lepas", f: buka, pos: [0.8, 1, -2.5], bahan: "besi", sasaran: "besi", massa: 0.2, kecepatan: 1.2 });
let pernah = false;
for (const f of fr) {
  const b = pintu(f).bentur;
  if (b > 0.12) { kontak.push({ benda: "pintu", f, pos: [1.65, 1.05, -1.7], bahan: "kayu", sasaran: "tembok", massa: 14, kecepatan: b * 0.85, lanjutan: pernah }); pernah = true; }
  // Lukisan mengetuk dinding setiap kali ayunannya berbalik arah
  const [a, c, d] = [lukisan(f - 2), lukisan(f - 1), lukisan(f)];
  if ((c - a) * (d - c) < 0 && Math.abs(c) > 0.035) kontak.push({ benda: "lukisan", jenis: "ketuk", f: f - 1, pos: LUKISAN, bahan: "kayu", sasaran: "tembok", massa: 0.8, kecepatan: Math.abs(c) * 4 });
  if (vas(f).miring >= Math.PI / 2 && vas(f - 1).miring < Math.PI / 2) kontak.push({ benda: "vas", jenis: "rebah", f, pos: [MEJA.x, MEJA.y, vas(f).z], bahan: "kaca", sasaran: "kayu", massa: 0.4, kecepatan: 1.4 });
  if (vas(f).bentur && !vas(f - 1).bentur) kontak.push({ benda: "vas", jenis: "jatuh", f, pos: [MEJA.x, 0, vas(f).z], bahan: "kaca", sasaran: "keramik", massa: 0.4, kecepatan: vas(f).bentur, pecah: kondisi(KEJADIAN, "vas", f).pecah });
  serpihan(f).forEach((s, i) => { if (s.p[1] <= 0.012 && serpihan(f - 1)[i].p[1] > 0.012 && i % 2 === 0) kontak.push({ benda: `serpih-${i}`, jenis: "serpih", f, pos: s.p, bahan: "kaca", sasaran: "keramik", massa: 0.006, kecepatan: Math.abs(serpihan(f - 1)[i].v[1]) }); });
  if (f % 30 === 0) kontak.push({ benda: "jam", jenis: f % 60 ? "tik" : "tok", f, pos: [-0.2, 2.5, -2.45], bahan: "plastik", sasaran: "plastik", massa: 0.01, kecepatan: 1, lapis: "detail", aset: "detik-jam", durasi: 4 });
}
// Air di dalam vas ikut tumpah ketika vasnya pecah
const pecah = saat(KEJADIAN, "pecah", "vas");
if (pecah < Infinity) kontak.push({ benda: "air-vas", jenis: "tumpah", f: pecah, pos: [MEJA.x, 0, vas(pecah).z], bahan: "air", sasaran: "keramik", massa: 0.3, kecepatan: vas(pecah).bentur, lapis: "foley", aset: "tumpah:air", durasi: 24 });

const tertutup = (f: number) => 1 - bukaan(f);
const terbang = (f: number) => (f < 1 ? 0 : kertas(f).reduce((v, k, i) => v + (k.p[1] > 0.02 ? Math.hypot(...k.p.map((x, n) => x - kertas(f - 1)[i].p[n])) * 30 : 0), 0) / 4);
const guling = (f: number) => { const v = vas(f); return v.miring >= Math.PI / 2 && !v.bentur && v.y >= MEJA.y ? Math.min(1, v.vz) : 0; };

export default susunJalur({
  nama: "ruang-tamu", total: TOTAL_RUANG, akustik: "ruang-tamu", kamera: KAMERA_RUANG, kontak,
  mesin: [
    { benda: "pintu", aset: "engsel", pos: () => PINTU, kuat: (f) => Math.min(1, Math.abs(pintu(f).v) / 4), nada: (f) => 0.85 + Math.min(0.5, Math.abs(pintu(f).v) * 0.1), lapis: "foley", volumeDb: -5 },
    { benda: "udara", aset: "angin", pos: () => PINTU, kuat: (f) => anginLuar(KEJADIAN, f), nada: (f) => 0.8 + anginLuar(KEJADIAN, f) * 0.45, halangan: tertutup, lapis: "foley", volumeDb: -1 },
    { benda: "halaman", aset: "burung-sore", pos: () => [1.2, 2, -9], kuat: (f) => 1 - 0.7 * Math.min(1, anginLuar(KEJADIAN, f)), halangan: tertutup, lapis: "suasana", volumeDb: 6 },
    { benda: "kipas", aset: "kipas", pos: () => [0, 2.75, 0], kuat: (f) => Math.pow(kipas(f).v / 13, 1.5), nada: (f) => Math.max(0.05, kipas(f).v / 13), lapis: "suasana", volumeDb: 3 },
    { benda: "tv", aset: "dengung-listrik", pos: () => [-0.2, 1.1, -2.2], kuat: (f) => (kondisi(KEJADIAN, "tv", f).padam ? 0 : 1), lapis: "detail" },
    { benda: "vas", aset: "gulir-kaca", pos: (f) => [MEJA.x, MEJA.y, vas(f).z], kuat: guling, nada: (f) => 0.7 + guling(f) * 0.5, lapis: "foley" },
    { benda: "kertas", aset: "kertas", pos: (f) => kertas(f)[1].p, kuat: (f) => Math.min(1, terbang(f)), lapis: "foley", volumeDb: -4 },
  ],
});
export { periksaJalur };
