// Suara video lebah, dibaca dari adegan yang sama dengan gambarnya. Dengung, cebur, dan pintu ada di lebahCerita.ts (`bunyi`), dicampur oleh scripts/campur-sandal.py (CERITA=lebah).
import { Kontak, susunJalur, V3 } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./lebahCerita";
const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!;
const kontak: Kontak[] = langkahTokoh(C, () => "tanah");
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
tambah("sengat", 24, { benda: "sengat", jenis: "plop", pos: [-4.8, 1.1, -0.6], bahan: "kain", massa: 3, kecepatan: 2.4, aset: "plop", durasi: 8 });
tambah("sengat", 33, { benda: "tepuk", jenis: "tepuk", pos: [-4.8, 1.1, -0.6], bahan: "kain", massa: 3, kecepatan: 2.4, aset: "desir", durasi: 10 });
for (const g of [8, 26, 44]) tambah("napas", g, { benda: `gelembung-${g}`, jenis: "plop", pos: [7.9, 0.4, -0.2], bahan: "air", massa: 2, kecepatan: 1.6, aset: "plop", durasi: 8 });
tambah("intip", 10, { benda: "muncul", jenis: "percik", pos: [7.9, 0.4, -0.2], bahan: "air", massa: 3, kecepatan: 1.6, aset: "tumpah:air", durasi: 20 });
for (const g of [0, 14, 28, 42, 56, 70]) tambah("kerok", 6 + g, { benda: `kerok-${g}`, jenis: "gesek", pos: [17.1, 1.1, 0], bahan: "plastik", massa: 1.6, kecepatan: 1.4, aset: "desir", durasi: 9 });
export default susunJalur({
  nama: "lebah", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "burung", aset: "burung-sore", pos: (f): V3 => { const k = shotDi(f).kamera(0); return [k.dari[0] + 3, 4, k.dari[2] - 6]; }, kuat: (f) => (["beku", "pesan", "mata", "besar", "napas"].includes(shotDi(f).id) ? 0 : 0.6), lapis: "suasana", volumeDb: -1 },
    { benda: "udara", aset: "angin", pos: (f): V3 => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => 0.4 + 0.15 * Math.sin(f / 31), lapis: "suasana", volumeDb: -1 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
