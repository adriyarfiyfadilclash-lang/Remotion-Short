// Bunyi klip uji 26.12: langkah, pendaratan, bel, dan tabrakan dibaca dari gerak yang sama dengan gambarnya.
import { Kontak, susunJalur } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, shotDi, TABRAK, totalCerita } from "./gerakCerita";
const C = cerita(), total = totalCerita() - 1, kontak: Kontak[] = langkahTokoh(C, () => "beton");
const tambah = (i: number, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: C[i].mulai + g });
tambah(0, 63, { benda: "jojo", jenis: "jatuh", pos: [1.15, 0, 0], bahan: "beton", massa: 40, kecepatan: 2 });
tambah(1, 108, { benda: "bel", jenis: "klik", pos: [1.9, 1.5, 0], bahan: "besi", massa: 0.4, kecepatan: 1.6 });
tambah(2, TABRAK, { benda: "anton", jenis: "jatuh", pos: [-0.1, 1, 0], bahan: "kayu", massa: 30, kecepatan: 2 });
export default susunJalur({ nama: "gerak", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak, mesin: [], dialog: [] });
export { periksaJalur } from "../AudioSystem";
