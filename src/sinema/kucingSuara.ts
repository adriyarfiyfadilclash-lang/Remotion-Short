// Suara video kucing, dibaca dari adegan yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=kucing).
import { Kontak, susunJalur, V3 } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./kucingCerita";
const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!, B = (f: number) => { const s = shotDi(f); return s.benda(f - s.mulai)!; };
const kontak: Kontak[] = langkahTokoh(C, () => "beton");
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
const pertama = (id: string, uji: (g: number) => boolean) => { let g = 0; while (g < shot(id).n - 1 && !uji(g)) g++; return g; };
const meong = (id: string, g: number, massa = 5) => tambah(id, g, { benda: `tama-${id}`, jenis: "meong", pos: (shot(id).benda(Math.min(shot(id).n - 1, Math.round(g)))!.kucing[0]?.pos ?? [0, 0, 0]) as V3, bahan: "kain", massa, kecepatan: 2, aset: "meong", durasi: 20 });
meong("makan", 8); meong("tatap", shot("tatap").n - 26); meong("kantor", shot("kantor").n - 24, 3.5); meong("penerus", shot("penerus").n - 24);
// Mulut yang menguap paling lebar mengeluarkan bunyi
for (const id of ["bagus", "lowongan"]) meong(id, pertama(id, (g) => (shot(id).benda(g)!.kucing[0].nguap ?? 0) > 0.5), 2.5);
tambah("makan", 3, { benda: "mangkuk", jenis: "taruh", pos: [-2.6, 1, -0.9], bahan: "keramik", sasaran: "kayu", massa: 0.6, kecepatan: 1.4 });
tambah("lantik", pertama("lantik", (g) => !shot("lantik").benda(g)!.topiTangan), { benda: "topi", jenis: "pasang", pos: [-3.1, 1.6, -1], bahan: "kain", massa: 3, kecepatan: 2, aset: "pletup", durasi: 6 });
tambah("bangun", pertama("bangun", (g) => !!shot("bangun").benda(g)!.baru), { benda: "atap", jenis: "jadi", pos: [-3.6, 3, -2], bahan: "kayu", sasaran: "kayu", massa: 3, kecepatan: 2.4 });
for (const id of ["ramai", "masih"]) for (const d of [4, 22]) tambah(id, d, { benda: `lonceng-${d}`, jenis: "bunyi", pos: [1.5, 2.6, -4], bahan: "besi", massa: 3, kecepatan: 2, aset: "lonceng", durasi: 30 });
// Kamera ponsel: satu jepretan tiap beberapa saat selama ponsel terangkat
for (const id of ["naik", "foto", "hitung"]) for (let i = 0, g = id === "foto" ? shot("foto").n - 14 : 14; g < shot(id).n - 3; g += [21, 13, 28][i++ % 3]) tambah(id, g, { benda: `ponsel-${id}-${i}`, jenis: "tekan", pos: [-2, 1.3, 0.2], bahan: "plastik", massa: 0.4, kecepatan: 1.6 });
const laju = (f: number) => { const s = shotDi(f), g = f - s.mulai, a = s.benda(g)!.kereta, b = s.benda(Math.min(s.n - 1, g + 1))!.kereta; return a && b ? Math.min(1, Math.abs(b.x - a.x) * 4) : 0; };

export default susunJalur({
  nama: "kucing", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "kereta", aset: "kereta", pos: (f) => [Math.max(-8, Math.min(8, B(f).kereta?.x ?? 0)), 0.5, -6], kuat: laju, lapis: "foley", volumeDb: 2 },
    { benda: "dengkur", aset: "dengkur", pos: () => [-3.1, 1.1, -1], kuat: (f) => (B(f).kucing.some((k) => k.pose === "tidur" && k.pos[1] > 0.5) ? (shotDi(f).id === "itu" ? 1 : 0.6) : 0), lapis: "foley", volumeDb: 2 },
    { benda: "warga", aset: "gumam", pos: () => [-2.5, 1.4, 0], kuat: (f) => ({ lantik: 0.6, naik: 1, foto: 0.5, hitung: 0.6, warga: 0.9, ramai: 0.3 })[shotDi(f).id] ?? 0, lapis: "suasana", volumeDb: 0 },
    { benda: "burung", aset: "burung-sore", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0] + 3, 4, k.dari[2] - 6]; }, kuat: (f) => (["pamit", "tatap"].includes(shotDi(f).id) ? 0.15 : 0.6), lapis: "suasana", volumeDb: -2 },
    { benda: "udara", aset: "angin", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => (["sepi", "tutup", "gusur", "pamit"].includes(shotDi(f).id) ? 0.85 : 0.35) + 0.12 * Math.sin(f / 31), lapis: "suasana", volumeDb: -1 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
