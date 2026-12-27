// Suara video truk, dibaca dari adegan yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=truk).
import { Kontak, susunJalur, V3 } from "../AudioSystem";
import { langkahTokoh } from "./stikLangkah";
import { cerita, dialog, shotDi, totalCerita } from "./trukCerita";

const C = cerita(), total = totalCerita() - 1, shot = (id: string) => C.find((s) => s.id === id)!, B = (f: number) => { const s = shotDi(f); return s.benda(f - s.mulai); };
const kontak: Kontak[] = langkahTokoh(C, () => "beton");
const tambah = (id: string, g: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: shot(id).mulai + Math.round(g) });
// Tabrakan: frame ketika truk yang melaju berhenti
{ const s = shot("gagal"); let g = 2; while (s.benda(g + 1)!.truk.x - s.benda(g)!.truk.x > 0.02) g++; const pos: V3 = [-1.66, 3, 0.8];
  tambah("gagal", g + 1, { benda: "boks", jenis: "tabrak", pos, bahan: "pelat", sasaran: "besi", massa: 900, kecepatan: 1.4 }); tambah("gagal", g + 2, { benda: "boks-kayu", jenis: "derak", pos, bahan: "kayu", massa: 60, kecepatan: 1.4 }); }
// Klakson dari antrean ketika mobil-mobil berhenti
{ const s = shot("antre"); [0.35, 0.72].forEach((q, i) => tambah("antre", s.n * q, { benda: `klakson-${i}`, jenis: "tekan", pos: [-15.6 - 4 * i, 1, 0], bahan: "besi", massa: 8, kecepatan: 1.5, aset: "klakson", durasi: 19 })); }
tambah("pusing", 34, { benda: "klakson-jauh", jenis: "tekan", pos: [-19, 1, 0], bahan: "besi", massa: 3, kecepatan: 1, aset: "klakson", durasi: 19 });
// Truk digoyang saat ditarik dan didorong
for (const id of ["tarik", "dorong"]) { const s = shot(id); for (let g = 3; g < s.n - 4; g += 14) tambah(id, g, { benda: `goyang-${id}-${g}`, jenis: "derak", pos: [-5.9, 1.4, 0.5], bahan: "kayu", sasaran: "pelat", massa: 14, kecepatan: 0.9 }); }
// Bola: lepas dari bawah bangku lalu menyentuh tanah
{ const s = shot("lepasbola"); let g = 1; while (s.benda(g)!.bola!.pos[0] < -9.2) g++; tambah("lepasbola", g, { benda: "bola", jenis: "lepas", pos: s.benda(g)!.bola!.pos, bahan: "karet", sasaran: "kayu", massa: 1.4, kecepatan: 1.8, aset: "pletup", durasi: 6 }); }
// Panah penjelas
for (const s of C) { const awal = new Set<number>(); for (let g = 0; g < s.n; g++) s.benda(g)?.panah?.forEach((p, i) => { if (p.s > 0.1 && !awal.has(i)) { awal.add(i); tambah(s.id, g, { benda: `panah-${s.id}-${i}`, jenis: "muncul", pos: p.pos, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset: "pletup", durasi: 6 }); } }); }
// Melompat senang: tiap kali kaki kembali ke tanah sudah dibunyikan oleh langkahTokoh; pompa berbunyi tiap ditekan
{ const s = shot("ajak"); for (let g = 2; g < s.n - 1; g++) { const [a, b, c] = [g - 1, g, g + 1].map((x) => s.benda(x)!.pompa!); if (b > 0.9 && b >= a && b > c) tambah("ajak", g, { benda: `pompa-${g}`, jenis: "tekan", pos: [-4.95, 0.4, 2.1], bahan: "plastik", sasaran: "karet", massa: 1.2, kecepatan: 1.6 }); } }
const laju = (f: number) => { const a = B(f), b = B(f + 1); return a && b && shotDi(f) === shotDi(f + 1) ? Math.abs(b.truk.x - a.truk.x) : 0; };
const jepitan = (f: number) => ({ terjepit: 0.5, tarik: 0.75, dorong: 0.9, makin: 1 })[shotDi(f).id] ?? 0;
const kabin = (f: number): V3 => { const x = B(f)?.truk.x ?? 0; return [x + 1.2, 1, 0]; };

export default susunJalur({
  nama: "truk", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "truk", aset: "mesin-diesel", pos: kabin, kuat: (f) => (["datang", "yakin"].includes(shotDi(f).id) ? 0.9 : shotDi(f).id === "gagal" ? (laju(f) > 0.02 ? 1 : 0.35) : shotDi(f).id === "terjepit" ? 1 : ["mundur", "pamit"].includes(shotDi(f).id) ? 0.7 : 0), lapis: "foley", volumeDb: 3 },
    { benda: "roda", aset: "ban-gulir", pos: (f) => [(B(f)?.truk.x ?? 0) - 2, 0, 1], kuat: (f) => Math.min(1, laju(f) * 14), lapis: "foley", volumeDb: 0 },
    { benda: "jepitan", aset: "derit-pegas", pos: () => [-1.66, 3, 0.8], kuat: jepitan, lapis: "foley", volumeDb: 2 },
    { benda: "pentil", aset: "desis-ban", pos: (f) => B(f)?.desis?.pos ?? [-4.6, 0.4, 1], kuat: (f) => { const d = B(f)?.desis?.kuat ?? 0; return d * (["tekan", "buka"].includes(shotDi(f).id) ? 1 : 0.55); }, lapis: "foley", volumeDb: 0 },
    { benda: "kereta", aset: "kereta", pos: (f) => [0, 5, (B(f)?.kereta ?? 0) - 12], kuat: (f) => (B(f)?.kereta === undefined ? 0 : 0.9), lapis: "foley", volumeDb: 4 },
    { benda: "orang", aset: "gumam", pos: () => [-9, 1.4, 2], kuat: (f) => ({ pusing: 0.9, ahli: 1, antre: 0.6, jongkok: 0.55, lepas: 0.9 })[shotDi(f).id] ?? 0.1, lapis: "suasana", volumeDb: 0 },
    { benda: "udara", aset: "angin", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => 0.45 + 0.2 * Math.sin(f / 31), lapis: "suasana", volumeDb: -1 },
    { benda: "burung", aset: "burung-sore", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0] + 3, 4, k.dari[2] - 6]; }, kuat: () => 0.5, lapis: "suasana", volumeDb: -2 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
