// Suara video smong, dibaca dari adegan yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=smong).
import { Kontak, susunJalur } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { AYUN_X, cerita, dialog, shotDi, totalCerita } from "./smongCerita";
const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!, B = (f: number) => { const s = shotDi(f); return s.benda(f - s.mulai)!; };
const kontak: Kontak[] = langkahTokoh(C, (s) => { const b = s.benda(0)!; return b.tempat === "kamar" ? "kayu" : b.tempat === "bukit" ? "rumput" : (s.orang(0)[0]?.pos[2] ?? 0) < -5 ? "pasir" : "tanah"; });
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
// Tali ayunan berderit pelan di balok setiap kali simpangannya paling jauh
for (const s of C) for (let g = 1; g < s.n - 1; g++) { const a = (x: number) => Math.abs(s.benda(x)?.ayun ?? 0); if (a(g) > 0.1 && a(g) >= a(g - 1) && a(g) > a(g + 1)) tambah(s.id, g, { benda: `tali-${s.id}-${g}`, jenis: "gesek", pos: [AYUN_X, 2.6, 0], bahan: "kayu", massa: 0.18, kecepatan: 0.8 }); }
// Perabot dan ember berderak selama gempa
for (const id of ["gempa", "guncang"]) for (let i = 0, g = 6; g < shot(id).n - 3; g += [5, 8, 4, 7][i++ % 4]) tambah(id, g, { benda: `derak-${id}-${i}`, jenis: "getar", pos: [[-1.6, 1, 4][i % 3], 1.5, -2.5], bahan: ["kayu", "plastik", "kayu"][i % 3], sasaran: "kayu", massa: 0.7, kecepatan: 1.5 });
tambah("guncang", 5, { benda: "ember", jenis: "jatuh", pos: [3.1, 0, 1.1], bahan: "plastik", sasaran: "tanah", massa: 0.8, kecepatan: 1.8 });
// Ikan menggelepar
for (const id of ["ikan", "goda"]) for (let i = 0, g = 3; g < shot(id).n - 3; g += [6, 4, 9, 5][i++ % 4]) tambah(id, g, { benda: `ikan-${id}-${i}`, jenis: "gelepar", pos: [i % 2 ? -1 : 1.4, 0, -9.5], bahan: "air", massa: 2, kecepatan: 1.4, aset: "plop", durasi: 7 });
const Bising: Record<string, number> = { dulu: 0.7, hilang: 0.25, ombak: 0.55, tinggi: 1, rusak: 0.3, selamat: 0.12 };

export default susunJalur({
  nama: "smong", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "bumi", aset: "gempa", pos: (f) => shotDi(f).kamera(0).ke, kuat: (f) => { const s = shotDi(f), g = f - s.mulai; return s.id === "gempa" ? Math.min(1, g / 8) : s.id === "guncang" ? 1 : s.id === "surut" ? Math.max(0, 1 - g / 14) : 0; }, lapis: "foley", volumeDb: 3 },
    { benda: "gelombang", aset: "gelombang", pos: (f) => { const s = shotDi(f), k = s.kamera(0); return [k.ke[0], k.ke[1], (k.dari[2] + k.ke[2]) / 2]; }, kuat: (f) => { const s = shotDi(f); return (Bising[s.id] ?? 0) * (["dulu", "ombak"].includes(s.id) ? 0.3 + 0.7 * (f - s.mulai) / s.n : 1); }, lapis: "foley", volumeDb: 2 },
    { benda: "laut", aset: "ombak", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0], 0, k.dari[2] - 7]; }, kuat: (f) => { const b = B(f), s = shotDi(f); if (b.tempat === "kamar") return 0.14; if (Bising[s.id]) return 0.2; if (s.id === "surut") return 0.6 * Math.max(0, 1 - 1.4 * (f - s.mulai) / s.n); return (b.laut ?? 0) < -0.9 ? 0.03 : 0.6; }, lapis: "suasana", volumeDb: 0 },
    { benda: "camar", aset: "camar", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0] + 2, 5, k.dari[2] - 8]; }, kuat: (f) => ({ pulau: 0.8, minggu: 0.8, cari: 0.6, jangan: 0.6, pulang: 0.5 })[shotDi(f).id] ?? 0, lapis: "suasana", volumeDb: -3 },
    { benda: "jangkrik", aset: "jangkrik", pos: () => [2.2, 1.8, -4], kuat: (f) => (B(f).tempat === "kamar" ? 0.6 : 0), lapis: "suasana", volumeDb: -4 },
    { benda: "warga", aset: "gumam", pos: (f) => shotDi(f).kamera(0).ke, kuat: (f) => ({ goda: 0.4, bukit: 1, selamat: 0.3 })[shotDi(f).id] ?? 0, lapis: "suasana", volumeDb: 0 },
    { benda: "udara", aset: "angin", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => { const b = B(f); return b.tempat === "kamar" ? 0.08 : (b.tempat === "bukit" ? 0.75 : 0.45) + 0.15 * Math.sin(f / 31); }, lapis: "suasana", volumeDb: -1 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
