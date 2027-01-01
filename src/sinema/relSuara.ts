// Suara video rel, dibaca dari adegan yang sama dengan gambarnya. SFX kereta ada di relCerita.ts (`bunyi`), dicampur oleh scripts/campur-sandal.py (CERITA=rel).
import { Kontak, susunJalur, V3 } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./relCerita";
const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!, B = (f: number) => { const s = shotDi(f); return s.benda(f - s.mulai); };
const kontak: Kontak[] = langkahTokoh(C, () => "tanah");
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
tambah("meluncur", 4, { benda: "mendarat", jenis: "injak", pos: [-6, 0, 5.2], bahan: "karet", sasaran: "beton", massa: 5, kecepatan: 2.6 });
for (const g of [0, 14, 28]) tambah("dorong", shot("dorong").t("d3", 3) + 8 + g, { benda: `seret-${g}`, jenis: "desir", pos: [2.9, 0, 0.5], bahan: "karet", massa: 3, kecepatan: 1.6, aset: "desir", durasi: 14 });
export default susunJalur({
  nama: "rel", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "pikap", aset: "mesin-diesel", pos: (f) => [(B(f)?.pikap ?? 0) - 1.2, 0.7, 0], kuat: (f) => { const s = shotDi(f), g = f - s.mulai; return s.id === "datang" ? 0.8 : s.id === "mati" ? 0.8 * Math.max(0, 1 - Math.max(0, g - 24) / 20) : 0; }, lapis: "foley", volumeDb: 0 },
    { benda: "burung", aset: "burung-sore", pos: (f): V3 => { const k = shotDi(f).kamera(0); return [k.dari[0] + 3, 4, k.dari[2] - 6]; }, kuat: (f) => ({ datang: 0.7, turun: 0.6, peluk: 0.6, selamat: 0.7, kebun: 0.8, kulit: 0.8, mahal: 0.8, petugas: 0.7, cta: 0.7, akhir: 0.8 })[shotDi(f).id] ?? 0.15, lapis: "suasana", volumeDb: -1 },
    { benda: "udara", aset: "angin", pos: (f): V3 => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => (shotDi(f).id === "lapangan" ? 1 : 0.4) + 0.15 * Math.sin(f / 31), lapis: "suasana", volumeDb: -1 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
