// Suara cerita warung, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=warung).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { cerita, dialog, GANTI, KUPAS, malam, orang, QR, shotDi, totalCerita, TUMPAH, W } from "./warungCerita";

const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, { M, K, E } = W;
const kontak: Kontak[] = [], tambah = (f: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: Math.max(0, Math.min(total, Math.round(f))) });
const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const k = orang(f).find((x) => x.id === id)?.kaki[i]; return k ? [k.p[0], k.menapak ? 0 : 0.06, k.p[2]] : [0, 0, 0]; };
for (const s of ["yanti", "eko", "gilang", "lastri"]) kontak.push(...langkahKaki({ benda: s, total, alas: "sandal", kaki: { kiri: telapak(s, 0), kanan: telapak(s, 1) }, tanah: () => ({ y: 0, bahan: "beton" }) }).map((k) => ({ ...k, massa: 1.1 })));
// Sendok dan piring selama warung ramai
const ramai = (f: number) => (f < M["n1"] + 60 && !malam(f)) || (f >= M["n4"] - 5 && f < M["n7"] - 5) || f >= M["y10"] - 5;
for (let f = 6, i = 0; f < total; f += 17 + ((i * 13) % 23), i++) if (ramai(f)) tambah(f, { benda: `sendok-${i % 5}`, jenis: "denting", pos: [-2 + (i % 3) * 0.5, 0.6, 1 + (i % 2)], bahan: "besi", sasaran: "keramik", massa: 0.12, kecepatan: 0.9 });
// Sapu Eko: tiap puncak ayunan
for (let f = M["n3"]; f < E("n3"); f++) { const v = (x: number) => Math.cos(x / 5); if (v(f - 1) < 0 !== v(f) < 0) tambah(f, { benda: "sapu", jenis: "sapu", pos: [0, 0, 0.1], bahan: "kain", massa: 0.9, kecepatan: 1.4, aset: "sapu", durasi: 13 }); }
const letup = (f: number, n: string, aset = "pletup") => tambah(f, { benda: n, jenis: "muncul", pos: kamera(Math.round(f)).ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset, durasi: aset === "pletup" ? 6 : 22 });
letup(K("n2", 6), "kurang"); for (let i = 0; i < 4; i++) letup(M["n4"] - 5 + i * GANTI, `bayar-${i}`, "bip"); letup(M["n5"] - 2, "berhasil", "notif"); letup(K("n5", 6), "kosong", "tolak"); letup(K("n7", 4), "h-1"); letup(K("n7", 7), "h-2"); letup(K("n7", 11), "h-3", "tolak"); letup(K("e2", 1), "t-1"); letup(K("e2", 6), "t-2"); letup(K("n8", 5), "pindai", "bip"); letup(K("n8", 10), "seribu"); letup(M["y6"] - 6, "nama", "notif"); letup(K("n9", 13), "dua"); letup(M["n10"] - 2, "alir"); letup(M["n10"] + 42, "kantong"); letup(K("n11", 6) - 3, "april"); letup(K("n14", 3), "cek"); letup(K("n14", 12), "masuk", "notif");
for (let i = 0; i < 38; i += 2) letup(K("n11", 12) + i * 2, `tempat-${i}`); letup(K("n11", 21), "amal");
tambah(KUPAS, { benda: "stiker", jenis: "kelupas", pos: [QR[0], 0.85, QR[2]], bahan: "kertas", massa: 2.4, kecepatan: 1.8, aset: "sobek", durasi: 40 });
tambah(K("n12", 9), { benda: "stiker-2", jenis: "keluar", pos: [0.8, 0.8, -0.2], bahan: "kertas", massa: 0.8, kecepatan: 1.6 });
tambah(M["e5"] - 2, { benda: "eko-muncul", jenis: "desir", pos: [1.5, 1, 0], bahan: "kain", massa: 1.4, kecepatan: 1.7, aset: "desir", durasi: 18 });
for (let i = 0; i < 8; i++) tambah(TUMPAH + 18 + i * 5, { benda: `lembar-${i}`, jenis: "jatuh", pos: [0.5, 0, 0.2], bahan: "kertas", sasaran: "beton", massa: 0.3, kecepatan: 1.2 });
for (let i = 0; i < 3; i++) tambah(M["n2"] + 6 + i * 16, { benda: `uang-${i}`, jenis: "hitung", pos: [0.2, 0.8, -1.2], bahan: "kertas", massa: 0.5, kecepatan: 1.3 }); tambah(M["y1"] - 14, { benda: "kaleng", jenis: "goyang", pos: [0.1, 0.75, -1.2], bahan: "besi", sasaran: "besi", massa: 0.3, kecepatan: 1.4, aset: "koin", durasi: 24 });
export default susunJalur({
  nama: "warung", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "pembeli", aset: "gumam", pos: () => [-1.8, 1, 1.6], kuat: (f) => (ramai(f) ? 0.55 : 0), lapis: "suasana", volumeDb: -3 },
    { benda: "kuah", aset: "didih", pos: () => [-2, 0.8, -2.8], kuat: (f) => (ramai(f) ? 0.4 : 0), lapis: "foley", volumeDb: -5 },
    { benda: "jalan", aset: "mesin-diesel", pos: (f) => [-16 + ((f * 0.13) % 34), 0.6, 8.4], kuat: (f) => (malam(f) ? 0.08 : 0.32), halangan: () => 0.3, lapis: "suasana", volumeDb: -8 },
    { benda: "malam", aset: "jangkrik", pos: (f) => { const k = kamera(f).pos; return [k[0] - 4, 0.5, k[2] + 2]; }, kuat: (f) => (malam(f) ? 0.5 : 0), lapis: "suasana", volumeDb: -3 },
    { benda: "burung", aset: "burung-sore", pos: () => [5, 3.6, 4], kuat: (f) => (malam(f) ? 0 : ramai(f) ? 0.2 : 0.5), lapis: "suasana", volumeDb: -5 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
