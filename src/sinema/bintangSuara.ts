// Suara cerita bintang, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=bintang).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { cerita, CIPAK, dialog, KETUKPINTU, NOTIF1, NOTIF2, orang, PINTUBUKA, PK, RJ, shotDi, tempat, TEKAN, TEKAN2, totalCerita, W, waktu } from "./bintangCerita";

const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, { K } = W;
const kontak: Kontak[] = [], tambah = (f: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: Math.max(0, Math.min(total, Math.round(f))) });
const ada = Array.from({ length: total + 1 }, (_, f) => new Map(orang(f).map((o) => [o.id, o])));
/** Telapak menurut gambar; saat tokohnya tidak ada, kaki dianggap diam menempel. */
const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const o = ada[Math.max(0, Math.min(total, Math.round(f)))].get(id), k = o?.kaki[i]; return k && o ? [k.p[0], o.pos[1] + (k.menapak ? 0 : 0.06), k.p[2]] : [0, 0, 0]; };
const langkah = (id: string, alas: "sandal" | "sepatu-formal", bahan: (p: V3) => "keramik" | "tanah" | "beton", massa: number) => kontak.push(...langkahKaki({ benda: id, total, alas, kaki: { kiri: telapak(id, 0), kanan: telapak(id, 1) }, tanah: (p) => ({ y: 0, bahan: bahan(p) }) }).filter((k) => [-2, -1, 0, 1, 2].every((d) => ada[Math.max(0, Math.min(total, k.f + d))].has(id)) && !C.some((s) => Math.abs(s.mulai - k.f) < 2)).map((k) => ({ ...k, massa })));
const letup = (f: number, n: string, aset = "pletup") => tambah(f, { benda: n, jenis: "muncul", pos: kamera(Math.round(f)).ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset, durasi: aset === "pletup" ? 6 : 22 });
const { M, E } = W, bahan = (p: V3): "tanah" | "beton" => (p[0] > RJ - 4 || (p[0] > PK - 2.2 && p[0] < PK + 2.2 && p[2] < 2.4) ? "beton" : "tanah");
langkah("jali", "sepatu-formal", bahan, 1.2);
for (const f of Array.from({ length: 70 }, (_, i) => M["k2"] - 5 + i)) { const q = ada[f].get("kakek"), r = ada[f - 1].get("kakek"); if (q && r) q.kaki.forEach((k, i) => { if (k.menapak && !r.kaki[i]?.menapak) tambah(f, { benda: `kakek-${i}`, jenis: "langkah", pos: k.p, bahan: "karet", sasaran: "beton", massa: 0.8, kecepatan: 1.2 }); }); }
CIPAK().forEach((c, i) => tambah(c.f, { benda: `cipak-${i}`, jenis: "cipak", pos: c.p, bahan: "karet", sasaran: "tanah", massa: 0.8, kecepatan: 1.4 }));
for (const [f, n] of [[NOTIF1, "a"], [NOTIF2, "b"]] as [number, string][]) letup(f, `notif-${n}`, "notif");
for (const [f, n] of [[TEKAN, "a"], [TEKAN2, "b"]] as [number, string][]) letup(f, `tekan-${n}`, "bip");
for (const d of [0, 9, 18]) tambah(KETUKPINTU + d, { benda: `ketuk-${d}`, jenis: "ketuk", pos: [RJ, 1, 0.1], bahan: "kayu", sasaran: "kayu", massa: 3, kecepatan: 2.6 });
tambah(PINTUBUKA, { benda: "pintu", jenis: "buka", pos: [RJ, 1, 0], bahan: "kayu", sasaran: "kayu", massa: 1.6, kecepatan: 1.2 }); tambah(E("k9") + 14, { benda: "kotak", jenis: "buka", pos: [RJ + 0.3, 0.8, 1.6], bahan: "kertas", massa: 1.3, kecepatan: 1.3 });
letup(K("n1", 2), "cap", "tolak"); letup(NOTIF1 + 9, "nilai"); letup(K("n3", 7), "bonus"); letup(K("n3", 18), "terancam", "tolak"); letup(NOTIF2 + 3, "nilai-2"); letup(M["j5"] + 2, "dua"); for (let i = 0; i < 9; i++) letup(M["n6"] + i * 6, `bintang-${i}`); letup(K("n6", 11), "dua-buruk", "tolak"); letup(M["k6"] + 14, "juara", "koin"); letup(K("k7", 0), "lima"); letup(K("n8", 5), "kartu"); letup(K("n8", 8), "satu", "koin"); letup(K("n8", 14), "enam", "tolak"); letup(K("n10", 4) - 2, "hina"); letup(K("n10", 7) - 2, "puji");
export default susunJalur({
  nama: "bintang", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "malam", aset: "jangkrik", pos: (f) => { const k = kamera(f).pos; return [k[0] - 4, 0.5, k[2] + 2]; }, kuat: (f) => (waktu(f) === "malam" ? 0.45 : 0), lapis: "suasana", volumeDb: -4 },
    { benda: "siang", aset: "burung-sore", pos: (f) => { const k = kamera(f).pos; return [k[0] + 4, 3, k[2] - 4]; }, kuat: (f) => (waktu(f) !== "malam" && tempat(f) !== "jalan" ? 0.4 : 0), lapis: "suasana", volumeDb: -6 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
