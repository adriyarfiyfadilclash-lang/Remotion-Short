// Suara cerita kondangan, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=kondangan).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { AMPLOP, cerita, dialog, FOTO, MASUKTANGAN, LEPAS, LUAR, orang, shotDi, tempat, totalCerita, W } from "./kondanganCerita";

const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, { K } = W;
const kontak: Kontak[] = [], tambah = (f: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: Math.max(0, Math.min(total, Math.round(f))) });
const ada = Array.from({ length: total + 1 }, (_, f) => new Map(orang(f).map((o) => [o.id, o])));
/** Telapak menurut gambar; saat tokohnya tidak ada, kaki dianggap diam menempel. */
const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const o = ada[Math.max(0, Math.min(total, Math.round(f)))].get(id), k = o?.kaki[i]; return k && o ? [k.p[0], o.pos[1] + (k.menapak ? 0 : 0.06), k.p[2]] : [0, 0, 0]; };
const langkah = (id: string, alas: "sandal" | "sepatu-formal", bahan: (p: V3) => "keramik" | "tanah" | "beton", massa: number) => kontak.push(...langkahKaki({ benda: id, total, alas, kaki: { kiri: telapak(id, 0), kanan: telapak(id, 1) }, tanah: (p) => ({ y: 0, bahan: bahan(p) }) }).filter((k) => [-2, -1, 0, 1, 2].every((d) => ada[Math.max(0, Math.min(total, k.f + d))].has(id)) && !C.some((s) => Math.abs(s.mulai - k.f) < 2)).map((k) => ({ ...k, massa })));
const letup = (f: number, n: string, aset = "pletup") => tambah(f, { benda: n, jenis: "muncul", pos: kamera(Math.round(f)).ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset, durasi: aset === "pletup" ? 6 : 22 });
const { M, E } = W;
for (const s of ["burhan", "nisa", "salim", "rahmat"]) langkah(s, "sepatu-formal", (p) => (p[2] > 30 ? "beton" : "keramik"), s === "burhan" ? 1.4 : 1);
for (let i = 0; i < 6; i++) tambah(M["s6"] + 2 + i * 17, { benda: `kotak-${i}`, jenis: "goyang", pos: [-2.9, 0.8, -1.5], bahan: "kertas", sasaran: "kayu", massa: 1.6, kecepatan: 1.7 });
tambah(MASUKTANGAN + 6, { benda: "kotak", jenis: "masuk", pos: [-2.9, 0.98, -1.5], bahan: "kertas", massa: 1.4, kecepatan: 1.4 }); tambah(LEPAS - 2, { benda: "lepas", jenis: "lepas", pos: [-2.9, 1, -1.5], bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset: "plop", durasi: 8 });
tambah(AMPLOP, { benda: "surat", jenis: "buka", pos: [0.4, 0.9, 65.4], bahan: "kertas", massa: 1.2, kecepatan: 1.3 }); tambah(E("b9"), { benda: "surat-2", jenis: "ambil", pos: [-2.8, 0.9, -1], bahan: "kertas", massa: 1.2, kecepatan: 1.3 }); tambah(E("b12") - 2, { benda: "surat-3", jenis: "beri", pos: [-2.9, 0.9, 0.3], bahan: "kertas", massa: 1.2, kecepatan: 1.2 });
letup(LUAR + 4, "waktu"); letup(K("n3", 5), "uang", "koin"); letup(K("n3", 10), "maaf"); letup(M["n5"], "papan-a"); letup(K("n5", 5), "papan-b"); letup(K("n5", 13), "salah", "tolak"); letup(M["n6"], "kursi"); letup(K("n6", 4) - 2, "sembilan"); letup(M["n7"], "kartu"); letup(K("n7", 4), "hati"); letup(K("n7", 12), "hati-2"); letup(FOTO, "bingkai");
const ramai = (f: number) => { const T = tempat(f), id = shotDi(f).id; return T === "luar" ? 0.12 : id === "penuh" || id === "kosong-siapa" ? 0.75 : T === "B" ? 0.5 : f >= LUAR && f > M["n6"] - 10 && f < M["n8"] - 5 ? 0 : 0.07; };
export default susunJalur({
  nama: "kondangan", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "tamu", aset: "gumam", pos: () => [0, 1, 4], kuat: ramai, lapis: "suasana", volumeDb: -3 },
    { benda: "taman", aset: "angin", pos: (f) => { const k = kamera(f).pos; return [k[0] + 3, 2, k[2] - 2]; }, kuat: (f) => (tempat(f) === "luar" ? 0.4 : 0), lapis: "suasana", volumeDb: -6 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
