// Suara video salju, dibaca dari adegan yang sama dengan gambarnya. Karet, es, palang, dan teh ada di saljuCerita.ts (`bunyi`), dicampur oleh scripts/campur-sandal.py (CERITA=salju).
import { Kontak, susunJalur, V3 } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./saljuCerita";
const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!, mikro = (f: number) => { const s = shotDi(f); return !!s.benda(f - s.mulai)?.mikro; };
const kontak: Kontak[] = langkahTokoh(C, () => "tanah");
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
for (const g of [4, 20]) tambah("nempel", g, { benda: `ting${g}`, jenis: "klik", pos: [-1, 1.1, 0.3], bahan: "besi", massa: 1.2, kecepatan: 1.8 });
tambah("lebihkuat", 62, { benda: "ting", jenis: "klik", pos: [-0.5, 1.1, 0.3], bahan: "besi", massa: 1, kecepatan: 1.4 });
tambah("sarungkayu", 24, { benda: "sarung", jenis: "plop", pos: [-2.9, 0.1, 0.4], bahan: "air", massa: 2, kecepatan: 1.2, aset: "plop", durasi: 8 });
tambah("mendidih", 14, { benda: "tutup", jenis: "klik", pos: [0.4, 1.3, 0.4], bahan: "besi", massa: 0.6, kecepatan: 1.1 });
export default susunJalur({
  nama: "salju", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "udara", aset: "angin", pos: (f): V3 => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => (mikro(f) ? 0 : 0.35 + 0.15 * Math.sin(f / 31)), lapis: "suasana", volumeDb: -1 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
