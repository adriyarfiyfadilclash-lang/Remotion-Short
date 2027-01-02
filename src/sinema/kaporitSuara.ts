// Suara video kaporit, dibaca dari adegan yang sama dengan gambarnya. Bom air, peluit, air, dan pancuran ada di kaporitCerita.ts (`bunyi`), dicampur oleh scripts/campur-sandal.py (CERITA=kaporit).
import { Kontak, susunJalur } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./kaporitCerita";
const C = cerita(), total = totalCerita() - 1;
const kontak: Kontak[] = langkahTokoh(C, () => "beton");
export default susunJalur({
  nama: "kaporit", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [], dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
