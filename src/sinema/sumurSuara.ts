// Suara cerita sumur, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=sumur).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { angkat, babak, BIBIR, cerita, DALAM, dialog, gas, menelepon, nyala, orang, shotDi, tangga, tarikan, tempat, tiup, totalCerita, uUdin, W, X0 } from "./sumurCerita";

const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, { M, K, E } = W;
const kontak: Kontak[] = [], tambah = (f: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: Math.max(0, Math.min(total, Math.round(f))) });
// Langkah: telapak yang benar-benar menapak di halaman
const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const o = tempat(f) === "halaman" && babak(f) === 1 ? orang(f).find((x) => x.id === id) : undefined, k = o?.kaki[i]; return k ? [k.p[0], k.menapak ? 0 : 0.06, k.p[2]] : [0, 0, 0]; };
for (const s of ["jaka", "mbah", "wati"]) kontak.push(...langkahKaki({ benda: s, total, alas: "sandal", kaki: { kiri: telapak(s, 0), kanan: telapak(s, 1) }, tanah: () => ({ y: 0, bahan: "tanah" }) }).map((k) => ({ ...k, massa: s === "jaka" ? 1.6 : 1 })));
// Tangga: tiap anak tangga yang melewati bibir sumur beradu dengan batu, lalu kakinya menyentuh tanah
for (let f = 1; f < total; f++) { const a = tangga(f - 1), b = tangga(f); if (f < E("n1") && Math.floor(a.p[1] / 0.31) !== Math.floor(b.p[1] / 0.31)) tambah(f, { benda: "tangga", jenis: "senggol", pos: [0.5, BIBIR, 0], bahan: "kayu", sasaran: "beton", massa: 2.2, kecepatan: 1.1 }); if (f > E("n1") && a.p[1] > 0.01 && b.p[1] <= 0.01) tambah(f, { benda: "tangga", jenis: "tegak", pos: b.p, bahan: "kayu", sasaran: "tanah", massa: 6, kecepatan: 1.4 }); }
// Pak Udin menuruni tangga: satu bunyi tiap anak tangga; lalu jatuh lemas ke dasar berair
for (let f = M["n2"]; f < K("n2", 9); f++) if (Math.floor(uUdin(f - 1) / 0.3) !== Math.floor(uUdin(f) / 0.3)) tambah(f, { benda: "anak-tangga", jenis: "injak", pos: [X0, uUdin(f), -0.4], bahan: "kayu", sasaran: "karet", massa: 1.6, kecepatan: 1 });
tambah(K("n2", 15) + 17, { benda: "udin", jenis: "jatuh", pos: [X0, DALAM, 0], bahan: "kain", sasaran: "tanah", massa: 45, kecepatan: 1.3 }); tambah(K("n2", 15) + 18, { benda: "genangan", jenis: "percik", pos: [X0, DALAM, 0.2], bahan: "air", massa: 3, kecepatan: 1.6 });
for (let f = 1; f < total; f++) if (nyala(f - 1) > 0.5 && nyala(f) <= 0.5) tambah(f, { benda: "lampu", jenis: "padam", pos: [X0 - 0.4, DALAM, 0], bahan: "kain", massa: 1, kecepatan: 1 });
// Tetes air di dalam sumur
for (const s of C) if (s.id.startsWith("s-")) for (let g = 12; g < s.n - 8; g += 41) tambah(s.mulai + g, { benda: `tetes-${s.id}`, jenis: "tetes", pos: [X0 + 0.3, DALAM, 0], bahan: "air", massa: 0.4, kecepatan: 1.2, aset: "plop", durasi: 10 });
// Kaki Jaka menginjak bibir sumur
tambah(K("n3", 2) + 11, { benda: "jaka-bibir", jenis: "injak", pos: [-0.65, BIBIR, 0.2], bahan: "karet", sasaran: "beton", massa: 2.5, kecepatan: 1.3 });
// Sentakan tali: titik saat tali paling cepat bergeser
for (let i = 0; i < 3; i++) { const f = K("k6", i); tambah(f + 3, { benda: `tali-${i}`, jenis: "sentak", pos: [-1.6, 0.7, 0], bahan: "kain", sasaran: "kayu", massa: 5, kecepatan: 1.6 }); tambah(f + 5, { benda: `ngotot-${i}`, jenis: "mulut", pos: [-1.4, 1.3, 0], bahan: "kain", massa: 1.2, kecepatan: 1.2, aset: `mulut:ngotot-${1 + (i % 2)}`, durasi: 22 }); }
tambah(E("k6") + 24, { benda: "lega", jenis: "mulut", pos: [0.2, 1.2, 1], bahan: "kain", massa: 1, kecepatan: 1, aset: "mulut:lega", durasi: 40 });
// Gambar penjelas yang meletup di layar
const letup = (f: number, n: string) => { const k = kamera(Math.round(f)); tambah(f, { benda: n, jenis: "muncul", pos: k.ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset: "pletup", durasi: 6 }); };
letup(K("n4", 11), "habis"); letup(K("n5", 10), "tidak-kelihatan"); letup(K("n6", 11), "papan"); for (let i = 0; i < 6; i++) letup(K("n6", 11) + 14 + i * 5, `orang-${i}`);
for (let q = 0; q < 2; q++) tambah(M["n7"] - 2 + q * 7, { benda: `hp-${q}`, jenis: "tekan", pos: [-0.5, 1.2, -1], bahan: "plastik", massa: 0.4, kecepatan: 1.2 }); void menelepon;
const dalam = (f: number) => (tempat(f) === "sumur" ? 1 : 0), laju = (f: number) => Math.abs(tarikan(f + 1) - tarikan(f - 1));
export default susunJalur({
  nama: "sumur", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "udara", aset: "angin", pos: (f) => { const k = kamera(f).pos; return [k[0] - 1.5, k[1], k[2] - 1.5]; }, kuat: (f) => (dalam(f) ? 0.12 : 0.28), nada: (f) => (dalam(f) ? 0.7 : 1), lapis: "suasana", volumeDb: 2 },
    { benda: "burung", aset: "burung-sore", pos: (f) => { const k = kamera(f).pos; return [k[0] + 3, 4, k[2] - 6]; }, kuat: (f) => (dalam(f) ? 0 : 0.45), lapis: "suasana", volumeDb: -3 },
    { benda: "jemuran", aset: "kibar", pos: () => [-1, 1.7, -3], kuat: (f) => (dalam(f) ? 0 : 0.25), lapis: "suasana", volumeDb: -4 },
    { benda: "gas", aset: "gelombang", pos: () => [X0, DALAM, 0], kuat: (f) => dalam(f) * gas(f) * 0.5 * (1 - tiup(f)), nada: () => 0.6, lapis: "foley", volumeDb: -4 },
    { benda: "peniup", aset: "kipas", pos: (f) => (dalam(f) ? [X0, 0, 0] : [1.65, 0.4, -0.5]), kuat: (f) => (f < K("n7", 2) || f > E("k6") + 20 ? 0 : 0.8 * tiup(f)), lapis: "foley", volumeDb: 1 },
    { benda: "tali", aset: "derit-pegas", pos: (f) => (dalam(f) ? [X0, 0, 0] : [-0.7, 0.6, 0]), kuat: (f) => Math.min(0.9, laju(f) * 9 + (angkat(f) > 0 && f < E("k6") + 20 ? 0.12 : 0)), nada: () => 0.75, lapis: "foley", volumeDb: -3 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
