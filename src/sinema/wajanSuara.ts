// Suara video wajan, dibaca dari adegan yang sama dengan gambarnya. Semburan api dan tutup ada di wajanCerita.ts (`bunyi`), dicampur oleh scripts/campur-sandal.py (CERITA=wajan).
import { Kontak, susunJalur, V3 } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./wajanCerita";
const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!, B = (f: number) => { const s = shotDi(f); return s.benda(f - s.mulai); };
const kontak: Kontak[] = langkahTokoh(C, () => "tanah");
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
const air = (id: string, g: number) => tambah(id, g, { benda: `siram-${id}-${g}`, jenis: "percik", pos: [0.3, 1.1, 0], bahan: "air", massa: 5, kecepatan: 2.4, aset: "tumpah:air", durasi: 20 });
air("gayung", 25); air("masukakal", shot("masukakal").n - 9); air("makintinggi", 46);
tambah("bibir", shot("bibir").n - 8, { benda: "tetes", jenis: "plop", pos: [-0.3, 1.4, 0.5], bahan: "air", massa: 2, kecepatan: 1.6, aset: "plop", durasi: 8 });
tambah("selam", 0, { benda: "masuk", jenis: "plop", pos: [0, 7, 0], bahan: "air", massa: 5, kecepatan: 2.4, aset: "plop", durasi: 8 });
tambah("dasar", 19, { benda: "dasar", jenis: "plop", pos: [0, 0.7, 0.8], bahan: "air", massa: 5, kecepatan: 2.4, aset: "plop", durasi: 8 });
tambah("matikan", 16, { benda: "putaran", jenis: "klik", pos: [0.55, 0.74, 0.1], bahan: "besi", massa: 1.2, kecepatan: 1.4 });
export default susunJalur({
  nama: "wajan", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "api", aset: "api", pos: () => [0.35, 1.2, 0], kuat: (f) => Math.min(1, (B(f)?.api ?? 0) * 0.6), lapis: "foley", volumeDb: -2 },
    { benda: "minyak", aset: "didih", pos: (f): V3 => (B(f)?.dalam ? [0, 0.5, 0] : [0.35, 1, 0]), kuat: (f) => (B(f)?.dalam ? 0.9 : 0), lapis: "foley", volumeDb: -2 },
    { benda: "burung", aset: "burung-sore", pos: (f): V3 => { const k = shotDi(f).kamera(0); return [k.dari[0] + 3, 4, k.dari[2] - 6]; }, kuat: (f) => (B(f)?.dalam ? 0 : ["bibir", "jatuh"].includes(shotDi(f).id) ? 0.1 : 0.5), lapis: "suasana", volumeDb: -1 },
    { benda: "udara", aset: "angin", pos: (f): V3 => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => (B(f)?.dalam ? 0 : 0.4 + 0.15 * Math.sin(f / 31)), lapis: "suasana", volumeDb: -1 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
