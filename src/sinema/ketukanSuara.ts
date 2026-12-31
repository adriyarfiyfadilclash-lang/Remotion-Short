// Suara cerita ketukan, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=ketukan).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { cerita, dialog, diDalam, KETUK, LARI, MESIN, orang, PIPA, SANDAL, siang, shotDi, TABUR, totalCerita, W } from "./ketukanCerita";

const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, { K } = W;
const kontak: Kontak[] = [], tambah = (f: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: Math.max(0, Math.min(total, Math.round(f))) });
const ada = Array.from({ length: total + 1 }, (_, f) => new Map(orang(f).map((o) => [o.id, o])));
/** Telapak menurut gambar; saat tokohnya tidak ada, kaki dianggap diam menempel. */
const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const o = ada[Math.max(0, Math.min(total, Math.round(f)))].get(id), k = o?.kaki[i]; return k && o ? [k.p[0], o.pos[1] + (k.menapak ? 0 : 0.06), k.p[2]] : [0, 0, 0]; };
const langkah = (id: string, alas: "sandal" | "sepatu-formal", bahan: (p: V3) => "keramik" | "tanah" | "beton", massa: number) => kontak.push(...langkahKaki({ benda: id, total, alas, kaki: { kiri: telapak(id, 0), kanan: telapak(id, 1) }, tanah: (p) => ({ y: 0, bahan: bahan(p) }) }).filter((k) => [-2, -1, 0, 1, 2].every((d) => ada[Math.max(0, Math.min(total, k.f + d))].has(id)) && !C.some((s) => Math.abs(s.mulai - k.f) < 2)).map((k) => ({ ...k, massa })));
const letup = (f: number, n: string, aset = "pletup") => tambah(f, { benda: n, jenis: "muncul", pos: kamera(Math.round(f)).ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset, durasi: aset === "pletup" ? 6 : 22 });
const { M, E } = W;
langkah("gatot", "sandal", (p) => (p[0] > 6 ? "beton" : "tanah"), 1.5); langkah("ucok", "sandal", (p) => (p[0] > 6 ? "beton" : "tanah"), 1); langkah("ratna", "sandal", () => "tanah", 0.9);
KETUK.forEach((f, i) => tambah(f + 1, { benda: `debu-${i}`, jenis: "getar", pos: diDalam(f) || shotDi(f).id === "pukulan-air" ? [40.8, 1, -0.8] : [-2.2, 1, 0.1], bahan: "kayu", sasaran: "kayu", massa: 0.7, kecepatan: 1.2 }));
TABUR.forEach((f, i) => { for (let q = 0; q < 5; q++) tambah(f + 9 + q * 3, { benda: `garam-${i}-${q}`, jenis: "jatuh", pos: [-2, 0.2, 0.6], bahan: "tanah", sasaran: "tanah", massa: 0.35, kecepatan: 1.5 }); });
tambah(LARI + 28, { benda: "sandal-1", jenis: "jatuh", pos: SANDAL[0], bahan: "karet", sasaran: "tanah", massa: 1.6, kecepatan: 2 }); tambah(LARI + 34, { benda: "sandal-2", jenis: "jatuh", pos: SANDAL[1], bahan: "karet", sasaran: "tanah", massa: 1.6, kecepatan: 2 });
letup(M["n2"] + 6, "tujuh"); letup(E("n2") - 92, "jam", "bip"); letup(M["n3"] + 8, "ketua"); letup(K("n3", 8), "skor"); letup(K("t1", 8), "batal", "tolak"); letup(M["n7"] + 34, "kartu"); letup(K("n7", 9), "tutup"); letup(K("n9", 2), "isi"); letup(K("n9", 6), "katup", "bip"); letup(K("n9", 9), "jalur"); letup(K("n10", 5) - 2, "cek"); letup(K("n10", 7) - 2, "lari");
export default susunJalur({
  nama: "ketukan", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "malam", aset: "jangkrik", pos: (f) => { const k = kamera(f).pos; return [k[0] - 4, 0.5, k[2] + 2]; }, kuat: (f) => (siang(f) ? 0 : diDalam(f) ? 0.12 : 0.45), lapis: "suasana", volumeDb: -4 },
    { benda: "pagi", aset: "burung-sore", pos: (f) => { const k = kamera(f).pos; return [k[0] + 4, 3, k[2] - 4]; }, kuat: (f) => (siang(f) ? 0.4 : 0), lapis: "suasana", volumeDb: -6 },
    { benda: "mesin-cuci", aset: "dengung-listrik", pos: () => MESIN, kuat: (f) => (f > PIPA && f < E("g8") ? 0.25 : 0), lapis: "suasana", volumeDb: -10 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
