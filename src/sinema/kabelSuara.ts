// Suara video kabel, dibaca dari adegan yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=kabel).
import { Kontak, susunJalur, V3 } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./kabelCerita";
const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!, B = (f: number) => { const s = shotDi(f); return s.benda(f - s.mulai); };
const kontak: Kontak[] = langkahTokoh(C, () => "beton");
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
// Dua telapak rapat mendarat: langkah biasa sudah berbunyi, hentakannya ditambah di sini
for (const s of C) s.orang(0).forEach((o0, i) => { if (o0.pos[1] > 0.05) return; for (let g = 1; g < s.n; g++) { const y = (q: number) => Math.min(...s.orang(q)[i].s.kaki.map((k) => k[1])); if (y(g) < 0.012 && y(g - 1) >= 0.012 && s.orang(g)[i].s.kaki.every((k) => k[1] < 0.02)) tambah(s.id, g, { benda: `darat-${s.id}-${i}`, jenis: "injak", pos: s.orang(g)[i].pos as V3, bahan: "karet", sasaran: "beton", massa: s.id === "bruk" ? 6 : 1.4, kecepatan: s.id === "bruk" ? 3 : 1.6 }); } });
tambah("jalan", 12, { benda: "angkot", jenis: "klakson", pos: [1.5, 1, 0.8], bahan: "besi", massa: 2, kecepatan: 2, aset: "klakson", durasi: 18 });
{ const s = shot("roboh"); let g = 0; while (s.benda(g)!.roboh < 0.05) g++; tambah("roboh", g, { benda: "tiang", jenis: "roboh", pos: [2.4, 4, -2], bahan: "kayu", massa: 30, kecepatan: 4, aset: "tiang:roboh", durasi: 44 }); while (!(s.benda(g)!.percik! > 0.5)) g++; for (const d of [0, 9, 20]) tambah("roboh", g + d, { benda: `percik-${d}`, jenis: "percik", pos: [-3.8, 0.1, 2.1], bahan: "besi", massa: 8 - d / 4, kecepatan: 3, aset: "sengat", durasi: 16 }); }
{ const s = shot("ujung"); let g = 0; while (g < s.n - 1 && !(s.benda(g)!.percik! > 0.1)) g++; tambah("ujung", g, { benda: "ujung", jenis: "percik", pos: [-3.8, 0.1, 2.1], bahan: "besi", massa: 7, kecepatan: 3, aset: "sengat", durasi: 16 }); }
// Kilatan: satu sengatan ketika mulai, lalu berulang selama arusnya terlihat
for (const s of C) { let mulai = -1; for (let g = 0; g < s.n; g++) { const a = s.benda(g)?.arus; if (!a) continue; if (mulai < 0) mulai = g; if ((g - mulai) % 22 === 0 && g < s.n - 8) tambah(s.id, g, { benda: `arus-${s.id}-${g}`, jenis: "sengat", pos: [0.4, 1, 1.2], bahan: "besi", massa: a === "mobil" ? 2.5 : g === mulai ? 7 : 4, kecepatan: 2.6, aset: "sengat", durasi: 16 }); } }
tambah("riak", shot("riak").t("n9", 4), { benda: "riak", jenis: "desir", pos: [1, 0, 1], bahan: "air", massa: 5, kecepatan: 2, aset: "desir", durasi: 20 });

export default susunJalur({
  nama: "kabel", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "angkot", aset: "mesin-diesel", pos: (f) => [(B(f)?.angkot ?? 0) - 1.2, 0.7, 0], kuat: (f) => ({ hujan: 0.8, jalan: 0.75, roboh: Math.max(0, 0.7 * (1 - (f - shotDi(f).mulai) / 34)) })[shotDi(f).id] ?? 0, lapis: "foley", volumeDb: 0 },
    { benda: "kabel", aset: "dengung-listrik", pos: () => [-2.4, 1.4, 1.2], kuat: (f) => (["hujan", "jalan", "burung", "telepon", "padam", "masih", "cta"].includes(shotDi(f).id) || (B(f)?.roboh ?? 0) < 1 ? 0 : B(f)?.arus || B(f)?.riak ? 0.9 : 0.45), lapis: "foley", volumeDb: -4 },
    { benda: "api", aset: "api", pos: () => [-1.8, 1.2, 0.6], kuat: (f) => 0.9 * (B(f)?.api ?? 0), lapis: "foley", volumeDb: 0 },
    { benda: "burung", aset: "burung-sore", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0] + 3, 4, k.dari[2] - 6]; }, kuat: (f) => ({ burung: 1, hujan: 0.6, jalan: 0.6, padam: 0.6, masih: 0.7, cta: 0.7 })[shotDi(f).id] ?? 0.2, lapis: "suasana", volumeDb: -1 },
    { benda: "udara", aset: "angin", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => 0.45 + 0.2 * Math.sin(f / 31), lapis: "suasana", volumeDb: -1 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
