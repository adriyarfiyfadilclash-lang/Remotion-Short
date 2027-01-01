// Suara video petir, dibaca dari adegan yang sama dengan gambarnya. Petir, guntur, hujan, pintu, dan dengung listrik ada di petirCerita.ts (`bunyi`), dicampur oleh scripts/campur-sandal.py (CERITA=petir).
import { Kontak, susunJalur } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./petirCerita";
const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!;
const kontak: Kontak[] = langkahTokoh(C, () => "kayu");
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
tambah("masuk", 15, { benda: "rio", jenis: "jatuh", pos: [0, 0, -0.2], bahan: "kayu", massa: 50, kecepatan: 2.4 });
for (let i = 0; i < 3; i++) tambah("dorong", 8 + i * 15, { benda: `pintu${i}`, jenis: "jatuh", pos: [2.7, 1, -1.5], bahan: "besi", massa: 30, kecepatan: 1.6 });
tambah("jelek", shot("jelek").t("j6", 3) + 20, { benda: "kipas", jenis: "klik", pos: [-0.8, 0.1, 0], bahan: "kayu", massa: 0.6, kecepatan: 1.6 });
export default susunJalur({
  nama: "petir", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [], dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
