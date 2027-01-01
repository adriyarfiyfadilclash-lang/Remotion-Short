// Suara video pesawat, dibaca dari adegan yang sama dengan gambarnya. Dengung kabin, tangis, menguap, dan pendaratan ada di pesawatCerita.ts (`bunyi`), dicampur oleh scripts/campur-sandal.py (CERITA=pesawat).
import { Kontak, susunJalur } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./pesawatCerita";
const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!;
const kontak: Kontak[] = langkahTokoh(C, () => "tanah");
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
for (const g of [16, 28, 40]) tambah("volume", g, { benda: `tombol${g}`, jenis: "klik", pos: [-1.2, 0.8, 0.1], bahan: "besi", massa: 0.4, kecepatan: 1 });
for (const g of [19, 27, 34, 41]) tambah("permen", g, { benda: `permen${g}`, jenis: "klik", pos: [-0.2, 0.1, 1], bahan: "besi", massa: 0.3, kecepatan: 1.1 });
tambah("plop", 13, { benda: "gendang", jenis: "plop", pos: [0, 0, 0], bahan: "air", massa: 6, kecepatan: 3, aset: "plop", durasi: 8 });
tambah("hubungan", 34, { benda: "anting", jenis: "plop", pos: [-1.2, 1.3, 0], bahan: "air", massa: 1.5, kecepatan: 1.2, aset: "plop", durasi: 8 });
export default susunJalur({
  nama: "pesawat", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [], dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
