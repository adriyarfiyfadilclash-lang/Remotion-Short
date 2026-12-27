// Suara video sandal, dibaca dari adegan yang sama dengan gambarnya. Dialog tidak ikut di sini: berkasnya tidak boleh ada di repo publik,
// jadi yang dicatat hanya waktunya supaya bunyi lain mengalah. Pencampuran akhirnya di scripts/campur-sandal.py.
import { Kontak, langkahKaki, periksaJalur, susunJalur, V3 } from "../AudioSystem";
import { SISI } from "../CharacterSystem";
import { BUNYI_AIR, cerita, dialog, LEPAS_SUMBAT, shotDi, totalCerita } from "./sandalCerita";
import { JUMLAH_SANDAL, MASJID, pijakan, SELOKAN, SUMBATAN, TEPI_TERAS } from "./sandalTempat";

const total = totalCerita() - 1, kontak: Kontak[] = [], C = cerita(), shot = (id: string) => C.find((s) => s.id === id)!;
for (const s of C) {
  for (const p of s.orang) {
    if (p.tanah?.(SELOKAN.x, -19) !== undefined && p.tanah(SELOKAN.x, -19) < -0.1) continue; // berdiri di dalam air
    for (const k of langkahKaki({ benda: `${s.id}-${p.siapa}`, total: s.n - 1, alas: "telanjang", kaki: { kiri: (f) => p.r(f).telapak.kiri.p, kanan: (f) => p.r(f).telapak.kanan.p }, tanah: ([x, , z]) => ({ y: p.tanah?.(x, z) ?? pijakan(x, z), bahan: x < TEPI_TERAS && Math.abs(z - MASJID.z) < 3.2 ? "keramik" : "beton" }) }))
      kontak.push({ ...k, f: k.f + s.mulai, massa: 1.1 });
  }
  // Sandal: bunyi saat dipungut, saat masuk karung, dan saat berpindah tangan
  for (let i = 0; i < JUMLAH_SANDAL; i++) for (let f = 1; f < s.n; f++) {
    const a = s.sandal(i, "kiri", f - 1), b = s.sandal(i, "kiri", f);
    if (a && !b) kontak.push({ benda: `sandal-${s.id}-${i}`, jenis: "masuk-karung", f: s.mulai + f, pos: a.pos, bahan: "karet", sasaran: "kain", massa: 1.6, kecepatan: 2.6 });
    else if (s.id !== "meluap" && a && b && b.pos[1] > a.pos[1] + 0.02 && (!s.sandal(i, "kiri", f - 2) || Math.abs(s.sandal(i, "kiri", f - 2)!.pos[1] - a.pos[1]) < 0.004)) kontak.push({ benda: `sandal-${s.id}-${i}`, jenis: "terangkat", f: s.mulai + f, pos: b.pos, bahan: "karet", sasaran: "beton", massa: 0.5, kecepatan: 1.1 });
  }
}
// Karung: terangkat ke punggung, lalu dikibas kosong di pos ronda
const naik = (id: string, ambang: number) => { const s = shot(id); for (let f = 1; f < s.n; f++) if (s.karung!(f).pos[1] > s.karung!(0).pos[1] + ambang) return { f: s.mulai + f, pos: s.karung!(f).pos as V3 }; return null; };
const angkat = naik("pergi", 0.08), kibas = naik("karung", 0.1);
if (angkat) for (const [d, v] of [[0, 2.4], [7, 1.6]]) kontak.push({ benda: "karung", jenis: `angkat-${d}`, f: angkat.f + d, pos: angkat.pos, bahan: "kain", sasaran: "karet", massa: 5, kecepatan: v });
if (kibas) { const s = shot("karung"); let arah = 0; for (let f = kibas.f - s.mulai + 1; f < s.n; f++) { const v = Math.sign(s.karung!(f).pos[1] - s.karung!(f - 1).pos[1]); if (v < 0 && arah > 0) kontak.push({ benda: "karung", jenis: "kibas", f: s.mulai + f, pos: s.karung!(f).pos, bahan: "kain", massa: 2, kecepatan: 1.8 }); if (v) arah = v; } }
// Mang Ujo menarik sampah: air berkecipak tiap tangannya berbalik naik, lalu sumbatan lepas
{
  const s = shot("selokan"), r = s.orang[0].r, y = (f: number) => r(f).tangan.kanan[1], L = LEPAS_SUMBAT();
  let lalu = 0;
  for (let f = 2; f < L - 2; f++) { const v = y(f) - y(f - 1); if (v > 0.004 && lalu <= 0.004) kontak.push({ benda: "tangan-ujo", jenis: "tarik", f: s.mulai + f, pos: r(f).tangan.kanan, bahan: "air", massa: 1.6, kecepatan: 1.8, aset: "tumpah:air" }); lalu = v; }
  kontak.push({ benda: "sumbatan", jenis: "lepas", f: s.mulai + L + 2, pos: SUMBATAN, bahan: "air", massa: 40, kecepatan: 2.5, aset: "sumbat:lepas", durasi: 66 });
}
const air = (f: number) => {
  const s = shotDi(f), g = f - s.mulai, v = s.air(g).v, jauh = s.id === "menoleh" ? Math.min(1, Math.max(0, (g - BUNYI_AIR + 6) / 10)) * 1.5 : 0;
  // Sebelum rahasianya terbuka air hanya samar; saat semua menoleh barulah ia terdengar jelas
  return Math.min(1.8, (s.id === "karung" || (s.id === "menoleh" && g < BUNYI_AIR - 6) ? 0 : 0.12) + 0.42 * v * (["selokan", "meluap", "memilih"].includes(s.id) ? 1.25 : 0.4) + jauh);
};
const dekatAir = (f: number): V3 => { const k = shotDi(f).kamera(f - shotDi(f).mulai); return [SELOKAN.x, 0, (k.dari[2] + k.ke[2]) / 2]; };
export default susunJalur({
  nama: "sandal", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai),
  kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "selokan", aset: "air-selokan", pos: dekatAir, kuat: air, nada: (f) => 0.92 + 0.06 * Math.min(2, shotDi(f).air(f - shotDi(f).mulai).v), lapis: "foley", volumeDb: -1 },
    { benda: "kampung", aset: "burung-sore", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0] + 1, 4, k.dari[2] - 6]; }, kuat: (f) => (shotDi(f).id === "menoleh" ? 0.25 : 0.9), lapis: "suasana", volumeDb: 2 },
    { benda: "udara", aset: "angin", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => 0.55 + 0.25 * Math.sin(f / 31), lapis: "suasana", volumeDb: -3 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
void SISI;
export { periksaJalur };
