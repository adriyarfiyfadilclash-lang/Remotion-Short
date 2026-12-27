// Suara video hajatan, dibaca dari adegan yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=hajat).
import { Kontak, susunJalur, V3 } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./hajatCerita";

const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!, B = (f: number) => { const s = shotDi(f); return s.benda(f - s.mulai); };
const kontak: Kontak[] = langkahTokoh(C, (s) => (["dapur", "siang"].includes(s.benda(0)!.tempat) ? "keramik" : "tanah"));
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
const pertama = (id: string, uji: (g: number) => boolean) => { let g = 0; while (g < shot(id).n - 1 && !uji(g)) g++; return g; };
// Rendang jatuh ke tong selama panci menuang
{ const s = shot("buang"), a = pertama("buang", (g) => s.benda(g)!.panciTangan!.tumpah > 0.3) + 5; for (let i = 0, g = a; g < s.n; g += [4, 7, 5, 9][i++ % 4]) tambah("buang", g, { benda: `rendang-${i}`, jenis: "jatuh", pos: [0.5, 0.6, 1.3], bahan: "kain", massa: 3, kecepatan: 2, aset: "plop", durasi: 7 }); }
tambah("kaget", 3, { benda: "panci", jenis: "senggol", pos: [0.4, 0.8, 1.3], bahan: "besi", sasaran: "plastik", massa: 1.2, kecepatan: 1.2 });
// Tutup panci dipasang
tambah("tutup", pertama("tutup", (g) => !!s0("tutup", g).panci![0].tutup), { benda: "tutup", jenis: "pasang", pos: [0.3, 1.25, 0], bahan: "besi", sasaran: "besi", massa: 1.1, kecepatan: 1.7 });
function s0(id: string, g: number) { return shot(id).benda(g)!; }
// Saklar lampu
tambah("aman", 14, { benda: "saklar", jenis: "tekan", pos: [-1, 1.3, 1], bahan: "plastik", massa: 0.7, kecepatan: 1.6 });
// Detak jam: tiap jarum bergerak satu jam
for (const id of ["putar", "batas", "sembilan"]) { let lalu = Math.floor(s0(id, 0).jarum * 2); for (let g = 1; g < shot(id).n; g++) { const j = Math.floor(s0(id, g).jarum * 2); if (j !== lalu) { tambah(id, g, { benda: `jam-${id}-${g}`, jenis: j % 2 ? "tak" : "tik", pos: [1.5, 2, -5.3], bahan: "plastik", massa: 3, kecepatan: 2, aset: "detik-jam", durasi: 3 }); lalu = j; } } }
for (let g = 6; g < shot("hangat").n; g += 20) tambah("hangat", g, { benda: `jam-malam-${g}`, jenis: g % 40 ? "tak" : "tik", pos: [-0.9, 2.6, -1.9], bahan: "plastik", massa: 1.6, kecepatan: 2, aset: "detik-jam", durasi: 3 });
// Bakteri, racun, dan wadah: satu bunyi tiap yang muncul (yang ramai dibatasi satu per 3 frame)
for (const s of C) { let ada = s.benda(0)?.kuman?.length ?? 0, lalu = -9; for (let g = 1; g < s.n; g++) { const n = s.benda(g)?.kuman?.length ?? 0; if (n > ada && g - lalu >= 3) { lalu = g; tambah(s.id, g, { benda: `kuman-${s.id}-${g}`, jenis: "muncul", pos: [0.4 * Math.sin(g), 0.6, 0], bahan: "air", massa: 2, kecepatan: 1.7, aset: "pletup", durasi: 6 }); } ada = n; }
  const r = new Set<number>(); for (let g = 0; g < s.n; g++) s.benda(g)?.racun?.forEach((x, i) => { if (x.s > 0.15 && !r.has(i)) { r.add(i); tambah(s.id, g, { benda: `racun-${i}`, jenis: "muncul", pos: x.pos, bahan: "air", massa: 4, kecepatan: 1.8, aset: "pletup", durasi: 6 }); } });
  let w = 0; for (let g = 1; g < s.n; g++) { const n = s.benda(Math.max(0, g - 8))?.wadah?.length ?? 0; if (n > w) tambah(s.id, g, { benda: `wadah-${g}`, jenis: "taruh", pos: [0, 0.85, 0], bahan: "plastik", sasaran: "kayu", massa: 0.8, kecepatan: 1.5 }); w = n; }
  let k = 0; for (let g = 1; g < s.n; g++) { const n = Math.floor(s.benda(g)?.kulkas?.[1] ?? 0); if (n > k && n <= 6) tambah(s.id, g, { benda: `rak-${g}`, jenis: "taruh", pos: [-2.6, 1, -1.4], bahan: "plastik", massa: 0.8, kecepatan: 1.4 }); k = n; } }
tambah("kulkas", 2, { benda: "pintu-kulkas", jenis: "buka", pos: [-2.6, 1, -1.2], bahan: "karet", sasaran: "pelat", massa: 2, kecepatan: 1.2 });
tambah("tudung", pertama("tudung", (g) => s0("tudung", g).tudung! > 0.05), { benda: "tudung", jenis: "angkat", pos: [0, 0.9, 0], bahan: "kayu", massa: 0.8, kecepatan: 1.2 });
// Sendok menyentuh piring tamu
{ const s = shot("tamu"); for (let i = 0; i < 6; i++) for (let g = 2; g < s.n - 1; g++) { const y = (x: number) => s.orang(x)[i].s.tangan[1][1]; if (y(g) < 0.93 && y(g) <= y(g - 1) && y(g) < y(g + 1)) tambah("tamu", g, { benda: `sendok-${i}-${g}`, jenis: "denting", pos: s.orang(g)[i].pos.map((v, q) => (q === 1 ? 0.9 : v)) as V3, bahan: "besi", sasaran: "keramik", massa: 0.12, kecepatan: 1.1 }); } }
const di = (f: number) => B(f)?.tempat;

export default susunJalur({
  nama: "hajat", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "tamu", aset: "gumam", pos: () => [2.5, 1.4, -1.5], kuat: (f) => (di(f) !== "halaman" ? 0 : ({ bisik: 1, marah: 0.8, buka: 0.8, tamu: 0.9, putar: 0.1, batas: 0.1, sembilan: 0.1 })[shotDi(f).id] ?? 0.35), lapis: "suasana", volumeDb: 0 },
    { benda: "burung", aset: "burung-sore", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0] + 3, 4, k.dari[2] - 6]; }, kuat: (f) => (di(f) === "halaman" ? 0.6 : di(f) === "siang" ? 0.25 : 0), lapis: "suasana", volumeDb: -2 },
    { benda: "jangkrik", aset: "jangkrik", pos: () => [0.3, 1.8, -4], kuat: (f) => (di(f) === "dapur" ? 0.7 : 0), lapis: "suasana", volumeDb: -3 },
    { benda: "panci", aset: "didih", pos: () => [2, 1.2, -1.5], kuat: (f) => (B(f)?.api ? 0.9 : shotDi(f).id === "matang" ? 0.3 : di(f) === "mikro" ? 0.12 + 0.9 * (B(f)?.panas ?? 0) : 0), lapis: "foley", volumeDb: 2 },
    { benda: "api", aset: "desis-ban", pos: () => [2, 1, -1.5], kuat: (f) => (B(f)?.api ? 0.12 : 0), lapis: "foley", volumeDb: -6 },
    { benda: "kulkas", aset: "dengung-listrik", pos: () => [-2.6, 1, -1.5], kuat: (f) => (["dapur", "siang"].includes(di(f) ?? "") ? 0.25 + 0.5 * (B(f)?.kulkas?.[0] ?? 0) : 0), lapis: "suasana", volumeDb: -6 },
    { benda: "udara", aset: "angin", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => (di(f) === "halaman" ? 0.45 + 0.2 * Math.sin(f / 31) : 0.08), lapis: "suasana", volumeDb: -1 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
